"use client";

import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Mail,
  MessageSquareText,
  ShieldCheck,
  WifiOff,
} from "lucide-react";
import { PAYMENT_ISSUE_NOTICE, SITE } from "@/lib/constants";
import { formatPrice } from "@/lib/utils";

export function PaymentIssueNotice({
  reference,
  total,
  email,
  chatHref,
}: {
  reference: string;
  total: number;
  email?: string | null;
  chatHref?: string;
}) {
  return (
    <div className="mx-auto max-w-2xl">
      <div className="relative overflow-hidden rounded-[1.8rem] border border-amber-200 bg-white shadow-card">
        <div className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-amber-100/70 blur-3xl" />
        <div className="relative p-6 sm:p-8">
          <div className="flex items-start gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-amber-50 text-amber-700 ring-1 ring-amber-200">
              <WifiOff className="size-6" />
            </span>
            <div>
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-amber-700">
                Commande {reference} · {formatPrice(total)}
              </p>
              <h2 className="mt-1.5 font-display text-[1.75rem] leading-tight text-ink sm:text-[2.1rem]">
                {PAYMENT_ISSUE_NOTICE.title}
              </h2>
            </div>
          </div>

          <div className="mt-5 space-y-3 text-[0.82rem] leading-relaxed text-ink-soft">
            <p>
              <strong className="text-ink">Votre commande a bien été lancée et prise en compte.</strong>{" "}
              {PAYMENT_ISSUE_NOTICE.body}
            </p>
            <p className="rounded-xl border border-forest-500/15 bg-forest-50 px-4 py-3 text-[0.76rem] text-forest-700">
              {PAYMENT_ISSUE_NOTICE.reassurance}
            </p>
          </div>

          <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
            <div className="rounded-xl border border-sand bg-ivory/70 p-3.5">
              <p className="flex items-center gap-1.5 text-[0.6rem] font-bold uppercase tracking-[0.12em] text-ink-muted">
                <Mail className="size-3.5 text-brand-600" />
                Message envoyé à
              </p>
              <p className="mt-1 truncate text-[0.78rem] font-bold text-ink">
                {email || "l’adresse indiquée dans votre commande"}
              </p>
              <p className="mt-0.5 text-[0.62rem] text-ink-muted">
                Expéditeur : {SITE.email} · {SITE.domain}
              </p>
            </div>
            <div className="rounded-xl border border-sand bg-ivory/70 p-3.5">
              <p className="flex items-center gap-1.5 text-[0.6rem] font-bold uppercase tracking-[0.12em] text-ink-muted">
                <Clock className="size-3.5 text-brand-600" />
                Délai de réponse
              </p>
              <p className="mt-1 text-[0.78rem] font-bold text-ink">Moins de 24 h ouvrées</p>
              <p className="mt-0.5 text-[0.62rem] text-ink-muted">Lun – Sam · 8h à 19h (CET)</p>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
            <Link href={chatHref || `/commande/confirmation/${reference}/messagerie`} className="btn-primary flex-1 !py-3.5">
              <MessageSquareText className="size-4" />
              Ouvrir ma messagerie sécurisée
              <ArrowRight className="size-4" />
            </Link>
            <Link href={`/commande/confirmation/${reference}`} className="btn-secondary flex-1 !py-3.5">
              Voir ma commande
            </Link>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[0.64rem] text-ink-muted">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="size-3.5 text-forest-500" />
              Commande enregistrée et stock réservé
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="size-3.5 text-forest-500" />
              Aucun double débit
            </span>
            <span className="flex items-center gap-1.5">
              <Mail className="size-3.5 text-brand-600" />
              {SITE.email}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
