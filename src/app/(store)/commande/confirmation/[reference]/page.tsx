import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  Banknote,
  Check,
  ChevronRight,
  CreditCard,
  Headphones,
  MapPin,
  MessageSquareText,
  PackageCheck,
  Phone,
  ReceiptText,
  ShieldCheck,
  WifiOff,
  Smartphone,
  Truck,
} from "lucide-react";
import { PayPendingOrder } from "@/components/checkout/PayPendingOrder";
import { OrderTimeline } from "@/components/orders/OrderTimeline";
import { PrintButton } from "@/components/admin/PrintButton";
import {
  getDeliveryEta,
  ORDER_STATUS,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS,
  SITE,
} from "@/lib/constants";
import { getOrderByReference } from "@/lib/queries";
import { formatDateTime, formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Params = { reference: string };
type SearchParams = { nouveau?: string; paiement?: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { reference } = await params;
  return {
    title: `Commande ${reference}`,
    description: "Confirmation et suivi de votre commande Bois & Flamme.",
    robots: { index: false, follow: false },
  };
}

export default async function ConfirmationPage({
  params,
  searchParams,
}: {
  params: Promise<Params>;
  searchParams: Promise<SearchParams>;
}) {
  const { reference } = await params;
  const query = await searchParams;
  const order = await getOrderByReference(reference);
  if (!order) notFound();

  const paid = order.payment_status === "paid";
  const awaitingPayment =
    order.payment_method === "kkiapay" && !paid && order.status !== "cancelled";
  const cancelled = order.status === "cancelled";
  const firstName = order.customer_name.split(" ").filter(Boolean)[0] || "";
  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const paymentIconNode =
    order.payment_method === "cod" ? (
      <Banknote className="size-4" />
    ) : paid ? (
      <BadgeCheck className="size-4" />
    ) : (
      <CreditCard className="size-4" />
    );
  const status = ORDER_STATUS[order.status];
  const payment = PAYMENT_STATUS[order.payment_status];
  const eta = getDeliveryEta(order.city);
  const justPaid = query.paiement === "succes";
  const justCreated = query.nouveau === "1";
  const paymentIssue = order.payment_issue && !paid && !cancelled;
  const messagingHref = `/commande/confirmation/${order.reference}/messagerie`;

  const title = cancelled
    ? "Votre commande a été annulée."
    : justPaid || paid
      ? `Merci ${firstName}, c’est confirmé.`
      : awaitingPayment
        ? `Merci ${firstName}, il reste une étape.`
        : `Merci ${firstName}, c’est enregistré.`;

  const subtitle = cancelled
    ? "Aucun montant ne sera prélevé pour cette commande. Notre équipe reste disponible si vous souhaitez la repasser."
    : justPaid || paid
      ? "Votre paiement est bien reçu. Nous préparons votre commande avec soin et vous tiendrons informé jusqu’à la livraison."
      : awaitingPayment
        ? "Votre commande est réservée dans notre stock. Finalisez le paiement pour lancer la préparation et la livraison."
        : "Nous avons bien reçu votre commande. Un conseiller vous appelle pour confirmer la livraison et le paiement à la réception.";

  const whatsappHref = `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(
    `Bonjour Bois & Flamme, je vous contacte au sujet de ma commande ${order.reference}.`,
  )}`;

  return (
    <>
      <div className="border-b border-sand bg-cream/35 print:hidden">
        <div className="container-page flex items-center gap-1.5 py-4 text-[0.68rem] font-medium text-ink-muted">
          <Link href="/" className="transition hover:text-brand-700">
            Accueil
          </Link>
          <ChevronRight className="size-3" />
          <Link href="/suivi" className="transition hover:text-brand-700">
            Suivi
          </Link>
          <ChevronRight className="size-3" />
          <span className="text-ink">{order.reference}</span>
        </div>
      </div>

      <section className="container-page py-7 lg:py-10">
        <div className="mb-5 flex flex-wrap items-center justify-end gap-2 print:hidden">
          <PrintButton />
        </div>

        <div className="relative overflow-hidden rounded-[1.9rem] border border-sand bg-white p-6 shadow-card sm:p-8 lg:p-10">
          <div className="pointer-events-none absolute -right-20 -top-24 size-64 rounded-full bg-brand-100/60 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 size-56 rounded-full bg-forest-50 blur-3xl" />
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-4">
              <span
                className={`grid size-14 shrink-0 place-items-center rounded-2xl ${
                  cancelled
                    ? "bg-rose-50 text-rose-600"
                    : paid || justPaid
                      ? "bg-forest-50 text-forest-700"
                      : awaitingPayment
                        ? "bg-amber-50 text-amber-700"
                        : "bg-brand-50 text-brand-700"
                }`}
              >
                {cancelled ? (
                  <AlertCircle className="size-7" />
                ) : paid || justPaid ? (
                  <Check className="size-7" strokeWidth={3} />
                ) : awaitingPayment ? (
                  <CreditCard className="size-7" />
                ) : (
                  <ReceiptText className="size-7" />
                )}
              </span>
              <div>
                <p className="text-[0.64rem] font-bold uppercase tracking-[0.16em] text-brand-700">
                  Commande {order.reference}
                </p>
                <h1 className="mt-1.5 text-balance font-display text-[2rem] leading-[1.03] tracking-[-0.035em] text-ink sm:text-[2.7rem]">
                  {title}
                </h1>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-soft">{subtitle}</p>
              </div>
            </div>
            <div className="shrink-0 rounded-2xl border border-sand bg-ivory/70 px-4 py-3 text-left sm:text-right">
              <p className="text-[0.6rem] font-bold uppercase tracking-[0.14em] text-ink-muted">
                Total de la commande
              </p>
              <p className="mt-1 font-display text-[1.65rem] leading-none text-ink">
                {formatPrice(order.total)}
              </p>
              <p className="mt-1.5 text-[0.62rem] text-ink-muted">{formatDateTime(order.created_at)}</p>
            </div>
          </div>

          {justPaid ? (
            <div className="relative mt-6 flex items-start gap-3 rounded-xl border border-forest-500/20 bg-forest-50 p-3.5 text-[0.75rem] text-forest-700">
              <BadgeCheck className="mt-0.5 size-4 shrink-0" />
              <p>
                <strong>Paiement confirmé.</strong> Votre transaction a été vérifiée par notre
                passerelle de paiement en ligne. La préparation de votre commande démarre maintenant.
              </p>
            </div>
          ) : null}

          {justCreated && !justPaid ? (
            <div className="relative mt-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-[0.75rem] text-amber-900">
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <p>
                <strong>Commande enregistrée.</strong>{" "}
                {awaitingPayment
                  ? "Finalisez le paiement ci-dessous pour que nous préparions votre livraison."
                  : "Nous vous appelons rapidement pour confirmer le créneau de livraison."}
              </p>
            </div>
          ) : null}

          {paymentIssue ? (
            <div className="relative mt-4 rounded-2xl border border-amber-300 bg-amber-50 p-4 sm:p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-amber-700">
                    <WifiOff className="size-4.5" />
                  </span>
                  <div>
                    <p className="text-[0.8rem] font-bold text-amber-900">
                      Paiement en attente de finalisation
                    </p>
                    <p className="mt-1 max-w-xl text-[0.7rem] leading-relaxed text-amber-900/90">
                      Votre commande est bien enregistrée et réservée. Le serveur de paiement n’a pas
                      répondu : notre équipe a été prévenue et vous explique la suite dans la messagerie
                      sécurisée. Aucun double débit ne sera effectué.
                    </p>
                  </div>
                </div>
                <Link href={messagingHref} className="btn-primary shrink-0 !px-4 !py-2.5 text-xs">
                  <MessageSquareText className="size-3.5" />
                  Ouvrir la messagerie
                </Link>
              </div>
            </div>
          ) : null}
        </div>

        <div className="mt-6 grid items-start gap-5 lg:grid-cols-[1fr_22rem] lg:gap-7">
          <div className="space-y-5">
            <section className="rounded-2xl border border-sand bg-white p-5 shadow-card sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="eyebrow">Suivi</p>
                  <h2 className="mt-1.5 font-display text-[1.55rem] leading-tight text-ink">
                    Où en est ma commande ?
                  </h2>
                </div>
                <span className={`hidden rounded-full px-2.5 py-1 text-[0.6rem] font-bold ring-1 sm:inline-flex ${status.badge}`}>
                  {status.label}
                </span>
              </div>
              <div className="mt-4">
                <OrderTimeline order={order} />
              </div>
            </section>

            {awaitingPayment ? (
              <section className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 sm:p-6">
                <div className="flex items-start gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-amber-600">
                    <CreditCard className="size-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="font-display text-[1.35rem] leading-tight text-ink">
                      Finalisez votre paiement
                    </h2>
                    <p className="mt-1 text-[0.76rem] leading-relaxed text-ink-soft">
                      Votre commande est réservée. Réglez {formatPrice(order.total)} par carte,
                      PayPal ou virement pour lancer la préparation. Aucun autre frais ne sera ajouté.
                    </p>
                    <div className="mt-4 max-w-xs">
                      <PayPendingOrder
                        order={{
                          reference: order.reference,
                          total: order.total,
                          name: order.customer_name,
                          phone: order.phone,
                          email: order.email,
                        }}
                        fullWidth
                      />
                    </div>
                  </div>
                </div>
              </section>
            ) : null}

            <section className="overflow-hidden rounded-2xl border border-sand bg-white shadow-card">
              <div className="flex items-center justify-between gap-3 border-b border-sand px-5 py-4 sm:px-6">
                <div>
                  <p className="eyebrow">Détail</p>
                  <h2 className="mt-1 font-display text-[1.45rem] leading-tight text-ink">
                    Votre commande
                  </h2>
                </div>
                <span className="rounded-full bg-ivory px-2.5 py-1 text-[0.62rem] font-bold text-ink-soft">
                  {itemCount} article{itemCount > 1 ? "s" : ""}
                </span>
              </div>

              <ul className="divide-y divide-sand/70">
                {order.items.map((item) => (
                  <li key={item.id} className="flex items-center gap-3 px-5 py-3.5 sm:px-6">
                    <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-cream">
                      <Image
                        src={item.image}
                        alt={item.product_name}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-[0.8rem] font-bold leading-snug text-ink">
                        {item.product_name}
                      </p>
                      <p className="mt-0.5 text-[0.65rem] text-ink-muted">
                        {item.unit} · {formatPrice(item.unit_price)} × {item.quantity}
                      </p>
                    </div>
                    <span className="shrink-0 text-[0.8rem] font-bold text-ink">
                      {formatPrice(item.total)}
                    </span>
                  </li>
                ))}
              </ul>

              <dl className="space-y-2 border-t border-sand bg-ivory/45 px-5 py-4 text-[0.8rem] sm:px-6">
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-soft">Sous-total</dt>
                  <dd className="font-semibold text-ink">{formatPrice(order.subtotal)}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-soft">Livraison · {order.city}</dt>
                  <dd className={order.delivery_fee === 0 ? "font-semibold text-forest-700" : "font-semibold text-ink"}>
                    {order.delivery_fee === 0 ? "Offerte" : formatPrice(order.delivery_fee)}
                  </dd>
                </div>
                <div className="flex items-end justify-between gap-3 border-t border-sand pt-2.5">
                  <dt className="font-bold text-ink">Total</dt>
                  <dd className="font-display text-[1.5rem] leading-none text-ink">
                    {formatPrice(order.total)}
                  </dd>
                </div>
              </dl>
            </section>

            <div className="grid gap-4 sm:grid-cols-2">
              <section className="rounded-2xl border border-sand bg-white p-5 shadow-card">
                <div className="flex items-center gap-2">
                  <Truck className="size-4 text-brand-600" />
                  <h2 className="text-[0.82rem] font-bold text-ink">Livraison</h2>
                </div>
                <div className="mt-3 space-y-1 text-[0.75rem] leading-relaxed text-ink-soft">
                  <p className="font-bold text-ink">{order.customer_name}</p>
                  <p>{order.address}</p>
                  <p>{order.city}</p>
                  <p className="flex items-center gap-1.5 pt-1 text-[0.68rem] text-ink-muted">
                    <MapPin className="size-3" />
                    Délai estimé : <span className="font-semibold text-ink">{eta}</span>
                  </p>
                </div>
                {order.notes ? (
                  <p className="mt-3 rounded-lg bg-ivory px-3 py-2 text-[0.66rem] leading-relaxed text-ink-muted">
                    <span className="font-semibold text-ink-soft">Instructions :</span> {order.notes}
                  </p>
                ) : null}
              </section>

              <section className="rounded-2xl border border-sand bg-white p-5 shadow-card">
                <div className="flex items-center gap-2">
                  <Headphones className="size-4 text-brand-600" />
                  <h2 className="text-[0.82rem] font-bold text-ink">Besoin d’un coup de main ?</h2>
                </div>
                <p className="mt-3 text-[0.72rem] leading-relaxed text-ink-soft">
                  Une question sur la livraison, le bois ou le paiement ? Nous répondons en
                  quelques minutes pendant les heures d’ouverture.
                </p>
                <div className="mt-4 flex flex-col gap-2">
                  <Link
                    href={messagingHref}
                    className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3.5 py-2.5 text-[0.75rem] font-bold text-brand-800 transition hover:bg-brand-100"
                  >
                    <MessageSquareText className="size-3.5" />
                    Écrire à l’équipe
                  </Link>
                  <a href={`tel:${SITE.phoneHref}`} className="btn-secondary !justify-start !px-3.5 !py-2.5 text-[0.75rem]">
                    <Phone className="size-3.5" />
                    {SITE.phone}
                  </a>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-forest-50 px-3.5 py-2.5 text-[0.75rem] font-bold text-forest-700 transition hover:bg-forest-500 hover:text-white"
                  >
                    <Smartphone className="size-3.5" />
                    Écrire sur WhatsApp
                  </a>
                </div>
                <p className="mt-3 text-[0.62rem] text-ink-muted">{SITE.hours}</p>
              </section>
            </div>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-[9.5rem]">
            <section className="rounded-2xl border border-sand bg-white p-5 shadow-card">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-[1.35rem] leading-tight text-ink">Paiement</h2>
                <span className={`rounded-full px-2.5 py-1 text-[0.58rem] font-bold ring-1 ${payment.badge}`}>
                  {payment.label}
                </span>
              </div>

              <div className="mt-4 flex items-center gap-3 rounded-xl bg-ivory px-3.5 py-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-brand-700">
                  {paymentIconNode}
                </span>
                <div className="min-w-0">
                  <p className="text-[0.72rem] font-bold text-ink">
                    {PAYMENT_METHOD_LABELS[order.payment_method]}
                  </p>
                  <p className="mt-0.5 text-[0.62rem] text-ink-muted">
                    {paid
                      ? `Confirmé le ${formatDateTime(order.paid_at || order.created_at)}`
                      : order.payment_method === "cod"
                        ? "À régler en espèces à la réception"
                        : awaitingPayment
                          ? "En attente de votre paiement"
                          : "Paiement en attente"}
                  </p>
                </div>
              </div>

              {awaitingPayment ? (
                <div className="mt-3">
                  <PayPendingOrder
                    order={{
                      reference: order.reference,
                      total: order.total,
                      name: order.customer_name,
                      phone: order.phone,
                      email: order.email,
                    }}
                    fullWidth
                    label={`Payer ${formatPrice(order.total)} maintenant`}
                  />
                </div>
              ) : null}

              {order.payment_ref ? (
                <p className="mt-3 break-all rounded-lg bg-ivory px-3 py-2 text-[0.6rem] text-ink-muted">
                  <span className="font-semibold text-ink-soft">Référence transaction :</span>{" "}
                  {order.payment_ref}
                </p>
              ) : null}

              <div className="mt-4 space-y-2 border-t border-sand pt-4">
                <Link
                  href={`/suivi?ref=${encodeURIComponent(order.reference)}`}
                  className="flex items-center justify-between rounded-xl border border-sand bg-white px-3.5 py-2.5 text-[0.75rem] font-bold text-ink transition hover:border-brand-300 hover:text-brand-700"
                >
                  Suivre ma commande
                  <ArrowRight className="size-3.5" />
                </Link>
                <Link
                  href={messagingHref}
                  className="flex items-center justify-between rounded-xl border border-brand-200 bg-brand-50 px-3.5 py-2.5 text-[0.75rem] font-bold text-brand-800 transition hover:border-brand-400 hover:bg-brand-100"
                >
                  <span className="flex items-center gap-1.5">
                    <MessageSquareText className="size-3.5" />
                    Messagerie sécurisée
                  </span>
                  <ArrowRight className="size-3.5" />
                </Link>
                <Link
                  href="/boutique"
                  className="flex items-center justify-between rounded-xl border border-sand bg-white px-3.5 py-2.5 text-[0.75rem] font-bold text-ink transition hover:border-brand-300 hover:text-brand-700"
                >
                  Continuer mes achats
                  <ArrowRight className="size-3.5" />
                </Link>
              </div>

              <div className="mt-4 flex items-center justify-center gap-1.5 rounded-xl bg-forest-50 px-3 py-2.5 text-[0.6rem] font-semibold text-forest-700">
                <ShieldCheck className="size-3.5" />
                Paiement sécurisé et vérifié
              </div>
            </section>

            <section className="rounded-2xl border border-sand bg-cream/45 p-5">
              <div className="flex items-center gap-2">
                <PackageCheck className="size-4 text-brand-700" />
                <h2 className="text-[0.78rem] font-bold text-ink">Et maintenant ?</h2>
              </div>
              <ol className="mt-3 space-y-2.5 text-[0.7rem] leading-relaxed text-ink-soft">
                {[
                  "Nous confirmons votre commande et préparons le bois.",
                  "Nous vous appelons avant le départ pour caler le créneau.",
                  "Vous recevez votre commande et profitez de la flamme.",
                ].map((text, index) => (
                  <li key={text} className="flex gap-2.5">
                    <span className="grid size-5 shrink-0 place-items-center rounded-full bg-white text-[0.58rem] font-extrabold text-brand-700 ring-1 ring-sand">
                      {index + 1}
                    </span>
                    {text}
                  </li>
                ))}
              </ol>
            </section>

            <div className="rounded-2xl bg-ink p-5 text-white">
              <p className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-brand-300">
                Maison Bois & Flamme
              </p>
              <p className="mt-2 font-display text-[1.25rem] leading-tight">
                Une commande, une vraie relation.
              </p>
              <p className="mt-1.5 text-[0.68rem] leading-relaxed text-stone-400">
                Conservez votre référence {order.reference}. Elle vous sera demandée pour tout suivi
                ou échange avec notre équipe.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
