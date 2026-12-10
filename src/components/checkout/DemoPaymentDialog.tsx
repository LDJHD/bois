"use client";

import { useState } from "react";
import {
  CreditCard,
  FlaskConical,
  Landmark,
  Loader2,
  LockKeyhole,
  ShieldCheck,
  Wallet,
  X,
} from "lucide-react";
import { formatPrice } from "@/lib/utils";

export type PendingOrder = {
  reference: string;
  total: number;
  name: string;
  phone: string;
  email?: string | null;
};

const METHODS = [
  { id: "card", label: "Carte bancaire", icon: CreditCard },
  { id: "paypal", label: "PayPal", icon: Wallet },
  { id: "transfer", label: "Virement", icon: Landmark },
] as const;

export function DemoPaymentDialog({
  order,
  pending,
  error,
  onConfirm,
  onCancel,
}: {
  order: PendingOrder;
  pending: boolean;
  error?: string | null;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const [method, setMethod] = useState<(typeof METHODS)[number]["id"]>("card");

  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center bg-ink/60 p-0 backdrop-blur-sm sm:items-center sm:p-5">
      <div className="animate-fade-up max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-[1.6rem] bg-white shadow-2xl sm:rounded-[1.6rem]">
        <div className="flex items-start justify-between gap-4 border-b border-sand px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-ink text-brand-400">
              <CreditCard className="size-5" />
            </span>
            <div>
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-brand-700">
                Paiement sécurisé
              </p>
              <p className="font-display text-lg leading-tight text-ink">Carte & portefeuilles</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={pending}
            className="grid size-8 place-items-center rounded-full text-ink-muted transition hover:bg-ivory hover:text-ink disabled:opacity-40"
            aria-label="Fermer"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="px-5 py-4">
          <div className="flex items-center justify-between rounded-xl bg-ivory px-4 py-3">
            <div>
              <p className="text-[0.62rem] text-ink-muted">Montant à payer</p>
              <p className="font-display text-2xl text-ink">{formatPrice(order.total)}</p>
            </div>
            <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[0.58rem] font-bold uppercase tracking-wide text-brand-800">
              Démonstration
            </span>
          </div>

          <p className="mt-3 text-[0.68rem] leading-relaxed text-ink-muted">
            Commande <span className="font-bold text-ink">{order.reference}</span> · {order.name}
          </p>

          <div className="mt-4">
            <p className="text-[0.62rem] font-bold uppercase tracking-[0.12em] text-ink-muted">
              Choisir un moyen de paiement
            </p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {METHODS.map((item) => {
                const Icon = item.icon;
                const active = method === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setMethod(item.id)}
                    className={`flex flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-[0.64rem] font-bold transition ${
                      active
                        ? "border-brand-500 bg-brand-50 text-brand-800"
                        : "border-sand bg-white text-ink-soft hover:border-brand-300"
                    }`}
                  >
                    <Icon className="size-4" />
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 flex gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-[0.66rem] leading-relaxed text-amber-900">
            <FlaskConical className="mt-0.5 size-3.5 shrink-0" />
            <p>
              Mode démonstration : aucun débit réel ne sera effectué. Validez pour simuler un
              paiement réussi.
            </p>
          </div>

          {error ? <p className="mt-3 text-xs font-medium text-rose-600">{error}</p> : null}
        </div>

        <div className="border-t border-sand bg-ivory/60 px-5 py-4">
          <button
            type="button"
            onClick={onConfirm}
            disabled={pending}
            className="btn-primary w-full !py-3"
          >
            {pending ? <Loader2 className="size-4 animate-spin" /> : <LockKeyhole className="size-4" />}
            {pending ? "Vérification du paiement…" : `Confirmer ${formatPrice(order.total)}`}
          </button>
          <p className="mt-2.5 flex items-center justify-center gap-1.5 text-[0.6rem] text-ink-muted">
            <ShieldCheck className="size-3 text-forest-500" />
            Vérification serveur sécurisée · Paiement protégé
          </p>
        </div>
      </div>
    </div>
  );
}
