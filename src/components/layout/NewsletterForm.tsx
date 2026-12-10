"use client";

import { useState } from "react";
import { ArrowRight, Check, Loader2 } from "lucide-react";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim()) return;
    setState("loading");
    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await response.json()) as { message?: string };
      if (!response.ok) throw new Error(data.message || "Inscription impossible.");
      setState("success");
      setMessage(data.message || "Grazie ! Vous êtes bien inscrit·e.");
      setEmail("");
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "Si è verificato un errore.");
    }
  }

  if (state === "success") {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-forest-500/30 bg-forest-500/10 p-4 text-sm text-forest-50">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-forest-500 text-white">
          <Check className="size-4" />
        </span>
        <p>{message}</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="w-full">
      <div className="flex flex-col gap-2 rounded-2xl border border-white/10 bg-white/5 p-2 sm:flex-row">
        <input
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="votre@email.com"
          aria-label="Votre adresse e-mail"
          className="h-11 min-w-0 flex-1 rounded-xl border-0 bg-transparent px-3 text-sm text-white outline-none placeholder:text-stone-500"
        />
        <button
          type="submit"
          disabled={state === "loading"}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 text-sm font-bold text-white transition hover:bg-brand-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {state === "loading" ? <Loader2 className="size-4 animate-spin" /> : <ArrowRight className="size-4" />}
          Je m&apos;inscris
        </button>
      </div>
      {state === "error" ? <p className="mt-2 text-xs text-rose-300">{message}</p> : null}
      <p className="mt-2 text-[0.68rem] text-stone-500">
        En vous inscrivant, vous acceptez de recevoir nos e-mails. Désinscription en un clic.
      </p>
    </form>
  );
}
