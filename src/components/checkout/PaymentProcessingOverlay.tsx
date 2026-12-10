"use client";

import { Check, CreditCard, Flame, Loader2, LockKeyhole, ShieldCheck } from "lucide-react";
import { formatPrice } from "@/lib/utils";

export function PaymentProcessingOverlay({
  reference,
  total,
  progress,
  secondsLeft,
}: {
  reference: string;
  total: number;
  progress: number;
  secondsLeft: number;
}) {
  return (
    <div className="fixed inset-0 z-[95] flex items-center justify-center overflow-y-auto bg-ink/80 p-4 backdrop-blur-md">
      <div className="animate-fade-up relative w-full max-w-lg overflow-hidden rounded-[1.8rem] border border-white/10 bg-ivory shadow-2xl">
        <div className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-10 size-48 rounded-full bg-forest-500/15 blur-3xl" />

        <div className="relative px-6 pb-6 pt-7 sm:px-8 sm:pt-9">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-2xl bg-ink text-brand-400 shadow-lg">
              <Flame className="size-5" />
            </span>
            <div>
              <p className="text-[0.6rem] font-bold uppercase tracking-[0.18em] text-brand-700">
                Paiement sécurisé
              </p>
              <p className="font-display text-xl leading-tight text-ink">Connexion au serveur…</p>
            </div>
          </div>

          <div className="mt-7 rounded-2xl border border-sand bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                  Commande
                </p>
                <p className="mt-0.5 font-mono text-sm font-bold text-ink">{reference}</p>
              </div>
              <div className="text-right">
                <p className="text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                  Montant
                </p>
                <p className="font-display text-2xl leading-none text-ink">{formatPrice(total)}</p>
              </div>
            </div>

            <div className="mt-5">
              <div className="flex items-center justify-between text-[0.66rem] font-semibold text-ink-soft">
                <span className="flex items-center gap-1.5">
                  <Loader2 className="size-3.5 animate-spin text-brand-600" />
                  Vérification de la passerelle bancaire
                </span>
                <span className="tabular-nums text-brand-700">{Math.round(progress)} %</span>
              </div>
              <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-cream">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-brand-400 via-brand-500 to-brand-700 transition-all duration-1000 ease-linear"
                  style={{ width: `${Math.min(100, Math.max(2, progress))}%` }}
                />
              </div>
              <p className="mt-2 flex items-center justify-between text-[0.62rem] text-ink-muted">
                <span>Merci de ne pas fermer cette page.</span>
                <span className="tabular-nums">
                  {secondsLeft > 0 ? `${secondsLeft} s restantes` : "Dernières vérifications…"}
                </span>
              </p>
            </div>
          </div>

          <ol className="mt-6 space-y-3">
            {[
              { icon: Check, label: "Commande enregistrée", text: "Votre panier est réservé.", done: true },
              {
                icon: CreditCard,
                label: "Connexion au serveur de paiement",
                text: "Établissement d’une session chiffrée.",
                done: false,
                active: true,
              },
              {
                icon: ShieldCheck,
                label: "Confirmation sécurisée",
                text: "Nous vérifions la transaction côté serveur.",
                done: false,
              },
            ].map((step) => (
              <li key={step.label} className="flex gap-3">
                <span
                  className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-full ${
                    step.done
                      ? "bg-forest-500 text-white"
                      : step.active
                        ? "bg-brand-50 text-brand-700 ring-2 ring-brand-500/20"
                        : "border border-sand bg-white text-ink-muted"
                  }`}
                >
                  {step.active ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <step.icon className="size-3.5" />
                  )}
                </span>
                <div>
                  <p className={`text-[0.75rem] font-bold ${step.done || step.active ? "text-ink" : "text-ink-muted"}`}>
                    {step.label}
                  </p>
                  <p className="text-[0.64rem] leading-relaxed text-ink-muted">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>

          <p className="mt-6 flex items-start gap-2 rounded-xl bg-cream/70 p-3 text-[0.64rem] leading-relaxed text-ink-soft">
            <LockKeyhole className="mt-0.5 size-3.5 shrink-0 text-forest-700" />
            Si le serveur de paiement ne répond pas, votre commande reste enregistrée et notre équipe
            vous contacte automatiquement avec la marche à suivre.
          </p>
        </div>
      </div>
    </div>
  );
}
