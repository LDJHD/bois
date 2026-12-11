import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { Check, ShieldCheck } from "lucide-react";
import { LoginForm } from "@/components/admin/LoginForm";
import { Logo } from "@/components/ui/Logo";
import { getAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Area amministratore",
  description: "Accesso sicuro all'area di gestione Legna & Fiamma.",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session) redirect("/admin");

  return (
    <main className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
      <div className="relative hidden overflow-hidden bg-ink p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <Image
          src="/images/hero-alt.jpg"
          alt="Interno accogliente con riserva di legna"
          fill
          priority
          sizes="55vw"
          className="object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-ink/85 via-ink/65 to-brand-900/60" />
        <div className="grain absolute inset-0 opacity-30" />
        <div className="relative">
          <Logo light />
        </div>
        <div className="relative max-w-md">
          <p className="text-[0.65rem] font-bold uppercase tracking-[0.2em] text-brand-300">
            Area di gestione
          </p>
          <h1 className="mt-3 font-display text-[2.9rem] leading-[1.02] tracking-[-0.03em]">
            La casa, dietro le quinte.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-stone-300">
            Segui gli ordini, aggiorna gli stock e fai vivere il catalogo. Un&apos;interfaccia
            pensata per andare veloce, senza perdere il filo.
          </p>
          <ul className="mt-6 space-y-2.5 text-[0.78rem] text-stone-200">
            {["Ordini e pagamenti centralizzati", "Stock e schede prodotto in tempo reale", "Accesso riservato, sessione protetta"].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <span className="grid size-5 place-items-center rounded-full bg-brand-600 text-white">
                  <Check className="size-3" strokeWidth={3} />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative flex items-center gap-2 text-[0.65rem] text-stone-400">
          <ShieldCheck className="size-3.5 text-forest-500" />
          Accesso protetto · Legna & Fiamma · {new Date().getFullYear()}
        </div>
      </div>

      <div className="relative flex items-center justify-center bg-ivory px-5 py-10 sm:px-10">
        <div className="grain pointer-events-none absolute inset-0 opacity-40" />
        <div className="relative w-full max-w-sm">
          <div className="mb-6 lg:hidden">
            <Logo />
          </div>
          <p className="eyebrow">Amministrazione</p>
          <h2 className="mt-2 font-display text-[2.2rem] leading-none tracking-[-0.03em] text-ink">
            Bentornato.
          </h2>
          <p className="mt-2 text-sm text-ink-soft">
            Accedi per gestire il negozio, gli ordini e i prodotti.
          </p>
          <div className="mt-6 rounded-2xl border border-sand bg-white p-5 shadow-card sm:p-6">
            <LoginForm />
          </div>
        </div>
      </div>
    </main>
  );
}
