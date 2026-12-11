"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { AlertCircle, Eye, EyeOff, Loader2, LockKeyhole, LogIn, Mail } from "lucide-react";
import { loginAction, type LoginState } from "@/app/admin/login/actions";

const initialState: LoginState = {};

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, initialState);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={formAction} className="space-y-4">
      {state.error ? (
        <p className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          {state.error}
        </p>
      ) : null}

      <div>
        <label htmlFor="email" className="mb-1.5 block text-[0.72rem] font-semibold text-ink-soft">
          Indirizzo e-mail
        </label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted" />
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="nome@esempio.com"
            className="field !pl-10"
          />
        </div>
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label htmlFor="password" className="text-[0.72rem] font-semibold text-ink-soft">
            Password
          </label>
          <Link href="/contact" className="text-[0.65rem] font-semibold text-brand-700 hover:text-brand-800">
            Serve aiuto?
          </Link>
        </div>
        <div className="relative">
          <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted" />
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="current-password"
            placeholder="••••••••"
            className="field !pl-10 !pr-10"
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            className="absolute right-2.5 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full text-ink-muted transition hover:bg-ivory hover:text-ink"
            aria-label={showPassword ? "Nascondi password" : "Mostra password"}
          >
            {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
      </div>

      <button type="submit" disabled={pending} className="btn-primary w-full !py-3.5">
        <span className="inline-flex items-center">{pending ? <Loader2 className="size-4 animate-spin" /> : <LogIn className="size-4" />}</span>
        <span>{pending ? "Accesso..." : "Accedi alla dashboard"}</span>
      </button>

      <Link href="/" className="flex items-center justify-center gap-1 text-[0.7rem] font-semibold text-ink-muted transition hover:text-brand-700">
        ← Torna al negozio
      </Link>
    </form>
  );
}
