import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Clock,
  Headset,
  LockKeyhole,
  MapPin,
  ReceiptText,
  ShieldCheck,
} from "lucide-react";
import { OrderChat } from "@/components/messages/OrderChat";
import { PAYMENT_STATUS, SITE } from "@/lib/constants";
import { getOrderMessagesByReference, markOrderMessagesRead } from "@/lib/messages";
import { getOrderByReference } from "@/lib/queries";
import { formatDateTime, formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Params = { reference: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { reference } = await params;
  return {
    title: `Messaggi · Commande ${reference}`,
    description: "Échangez avec l’équipe Bois & Flamme au sujet de votre commande.",
    robots: { index: false, follow: false },
  };
}

export default async function OrderMessagingPage({ params }: { params: Promise<Params> }) {
  const { reference } = await params;
  const order = await getOrderByReference(reference);
  if (!order) notFound();

  const messages = await getOrderMessagesByReference(order.reference);
  await markOrderMessagesRead(order.id, "client");

  return (
    <>
      <div className="border-b border-sand bg-cream/35">
        <div className="container-page flex items-center gap-1.5 py-4 text-[0.68rem] font-medium text-ink-muted">
          <Link href="/" className="transition hover:text-brand-700">
            Home
          </Link>
          <ChevronRight className="size-3" />
          <Link href={`/commande/confirmation/${order.reference}`} className="transition hover:text-brand-700">
            Commande {order.reference}
          </Link>
          <ChevronRight className="size-3" />
          <span className="text-ink">Messaggi</span>
        </div>
      </div>

      <section className="container-page py-8 lg:py-12">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Assistenza clienti</p>
            <h1 className="mt-2 text-balance font-display text-[2.2rem] leading-[1.02] tracking-[-0.035em] sm:text-[3rem]">
              Parlons de votre
              <span className="italic text-brand-600"> commande.</span>
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-soft">
              Bonjour {order.customer_name.split(" ")[0] || ""}, cet espace est réservé à votre commande{" "}
              <strong className="text-ink">{order.reference}</strong>. Notre équipe vous répond ici, par
              e-mail et par téléphone si besoin.
            </p>
          </div>
          <Link
            href={`/commande/confirmation/${order.reference}`}
            className="btn-secondary shrink-0 !px-4 !py-2.5 text-xs"
          >
            <ArrowLeft className="size-3.5" />
            Voir ma commande
          </Link>
        </div>

        <div className="mt-7 grid items-start gap-5 lg:grid-cols-[1fr_20rem] lg:gap-7">
          <OrderChat
            order={{
              reference: order.reference,
              customer_name: order.customer_name,
              city: order.city,
              total: order.total,
              payment_status: order.payment_status,
              payment_issue: order.payment_issue,
              created_at: order.created_at,
            }}
            initialMessages={messages}
          />

          <aside className="space-y-4 lg:sticky lg:top-[9.5rem]">
            <section className="rounded-2xl border border-sand bg-white p-5 shadow-card">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-[1.3rem] leading-tight text-ink">Votre dossier</h2>
                <span
                  className={`rounded-full px-2.5 py-1 text-[0.56rem] font-bold ring-1 ${PAYMENT_STATUS[order.payment_status].badge}`}
                >
                  {PAYMENT_STATUS[order.payment_status].label}
                </span>
              </div>

              <dl className="mt-4 space-y-2.5 text-[0.72rem]">
                <div className="flex items-start justify-between gap-3">
                  <dt className="flex items-center gap-1.5 text-ink-muted">
                    <ReceiptText className="size-3.5" />
                    Riferimento
                  </dt>
                  <dd className="text-right font-bold text-ink">{order.reference}</dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="flex items-center gap-1.5 text-ink-muted">
                    <MapPin className="size-3.5" />
                    Consegna
                  </dt>
                  <dd className="text-right font-semibold text-ink">{order.city}</dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="flex items-center gap-1.5 text-ink-muted">
                    <Clock className="size-3.5" />
                    Commande
                  </dt>
                  <dd className="text-right font-semibold text-ink">{formatDateTime(order.created_at)}</dd>
                </div>
              </dl>

              <div className="mt-4 flex items-end justify-between border-t border-sand pt-3.5">
                <span className="text-[0.72rem] font-bold text-ink">Totale</span>
                <span className="font-display text-[1.5rem] leading-none text-ink">{formatPrice(order.total)}</span>
              </div>

              <Link
                href={`/suivi?ref=${encodeURIComponent(order.reference)}`}
                className="mt-4 flex items-center justify-between rounded-xl border border-sand bg-white px-3.5 py-2.5 text-[0.72rem] font-bold text-ink transition hover:border-brand-300 hover:text-brand-700"
              >
                Traccia il mio ordine
                <ArrowRight className="size-3.5" />
              </Link>
            </section>

            <section className="rounded-2xl border border-forest-500/20 bg-forest-50 p-5">
              <div className="flex items-center gap-2 text-forest-700">
                <ShieldCheck className="size-4" />
                <h2 className="text-[0.78rem] font-bold">Un échange protégé</h2>
              </div>
              <ul className="mt-3 space-y-2 text-[0.66rem] leading-relaxed text-forest-700/90">
                <li className="flex items-start gap-2">
                  <LockKeyhole className="mt-0.5 size-3 shrink-0" />
                  L’accès se fait uniquement avec le lien de votre commande.
                </li>
                <li className="flex items-start gap-2">
                  <Headset className="mt-0.5 size-3 shrink-0" />
                  Un conseiller humain lit et répond à chaque message.
                </li>
                <li className="flex items-start gap-2">
                  <ShieldCheck className="mt-0.5 size-3 shrink-0" />
                  Nous ne demandons jamais vos données bancaires ici.
                </li>
              </ul>
            </section>

            <div className="rounded-2xl bg-ink p-5 text-white">
              <p className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-brand-300">Besoin immédiat</p>
              <p className="mt-2 font-display text-[1.2rem] leading-tight">Notre équipe est joignable.</p>
              <p className="mt-1.5 text-[0.66rem] leading-relaxed text-stone-400">{SITE.hours}</p>
              <a
                href={`tel:${SITE.phoneHref}`}
                className="mt-3 inline-flex items-center gap-1.5 text-[0.72rem] font-bold text-white transition hover:text-brand-300"
              >
                {SITE.phone}
                <ArrowRight className="size-3.5" />
              </a>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
