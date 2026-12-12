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
    title: `Ordine ${reference}`,
    description: "Conferma e tracciamento del tuo ordine Legna & Fiamma.",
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
    ? "Il tuo ordine è stato annullato."
    : justPaid || paid
      ? `Grazie ${firstName}, è confermato.`
      : awaitingPayment
        ? `Grazie ${firstName}, manca un passo.`
        : `Grazie ${firstName}, è registrato.`;

  const subtitle = cancelled
    ? "Nessun importo sarà addebitato per questo ordine. Il nostro team resta a disposizione se desideri riordinarlo."
    : justPaid || paid
      ? "Il tuo pagamento è stato ricevuto. Prepariamo il tuo ordine con cura e ti terremo aggiornato fino alla consegna."
      : awaitingPayment
        ? "Il tuo ordine è riservato nel nostro magazzino. Completa il pagamento per avviare la preparazione e la consegna."
        : "Abbiamo ricevuto correttamente il tuo ordine. Un consulente ti chiama per confermare la consegna e il pagamento alla ricezione.";

  const whatsappHref = `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(
    `Buongiorno Legna & Fiamma, vi contatto per il mio ordine ${order.reference}.`,
  )}`;

  return (
    <>
      <div className="border-b border-sand bg-cream/35 print:hidden">
        <div className="container-page flex items-center gap-1.5 py-4 text-[0.68rem] font-medium text-ink-muted">
          <Link href="/" className="transition hover:text-brand-700">
            Home
          </Link>
          <ChevronRight className="size-3" />
          <Link href="/suivi" className="transition hover:text-brand-700">
            Tracciamento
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
                  Ordine {order.reference}
                </p>
                <h1 className="mt-1.5 text-balance font-display text-[2rem] leading-[1.03] tracking-[-0.035em] text-ink sm:text-[2.7rem]">
                  {title}
                </h1>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-soft">{subtitle}</p>
              </div>
            </div>
            <div className="shrink-0 rounded-2xl border border-sand bg-ivory/70 px-4 py-3 text-left sm:text-right">
              <p className="text-[0.6rem] font-bold uppercase tracking-[0.14em] text-ink-muted">
                Totale dell'ordine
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
                <strong>Pagamento confermato.</strong> La tua transazione è stata verificata dal nostro
                gateway di pagamento online. La preparazione del tuo ordine inizia ora.
              </p>
            </div>
          ) : null}

          {justCreated && !justPaid ? (
            <div className="relative mt-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-[0.75rem] text-amber-900">
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <p>
                <strong>Ordine registrato.</strong>{" "}
                {awaitingPayment
                  ? "Completa il pagamento qui sotto per permetterci di preparare la consegna."
                  : "Ti chiamiamo al più presto per confermare la fascia di consegna."}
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
                      Pagamento in attesa di finalizzazione
                    </p>
                    <p className="mt-1 max-w-xl text-[0.7rem] leading-relaxed text-amber-900/90">
                      Il tuo ordine è stato registrato correttamente e riservato. Il server di pagamento non ha
                      risposto: il nostro team è stato avvisato e ti spiega come procedere nella messaggistica
                      sicura. Nessun addebito doppio verrà effettuato.
                    </p>
                  </div>
                </div>
                <Link href={messagingHref} className="btn-primary shrink-0 !px-4 !py-2.5 text-xs">
                  <MessageSquareText className="size-3.5" />
                  Apri la messaggistica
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
                  <p className="eyebrow">Tracciamento</p>
                  <h2 className="mt-1.5 font-display text-[1.55rem] leading-tight text-ink">
                    A che punto è il mio ordine?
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
                      Completa il pagamento
                    </h2>
                    <p className="mt-1 text-[0.76rem] leading-relaxed text-ink-soft">
                      Il tuo ordine è riservato. Paga {formatPrice(order.total)} con carta,
                      Postpay o bonifico per avviare la preparazione. Nessun altro costo verrà aggiunto.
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
                  <p className="eyebrow">Dettaglio</p>
                  <h2 className="mt-1 font-display text-[1.45rem] leading-tight text-ink">
                    Il tuo ordine
                  </h2>
                </div>
                <span className="rounded-full bg-ivory px-2.5 py-1 text-[0.62rem] font-bold text-ink-soft">
                  {itemCount} articol{itemCount > 1 ? "i" : "o"}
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
                  <dt className="text-ink-soft">Subtotale</dt>
                  <dd className="font-semibold text-ink">{formatPrice(order.subtotal)}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-soft">Consegna · {order.city}</dt>
                  <dd className={order.delivery_fee === 0 ? "font-semibold text-forest-700" : "font-semibold text-ink"}>
                    {order.delivery_fee === 0 ? "Gratuita" : formatPrice(order.delivery_fee)}
                  </dd>
                </div>
                <div className="flex items-end justify-between gap-3 border-t border-sand pt-2.5">
                  <dt className="font-bold text-ink">Totale</dt>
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
                  <h2 className="text-[0.82rem] font-bold text-ink">Consegna</h2>
                </div>
                <div className="mt-3 space-y-1 text-[0.75rem] leading-relaxed text-ink-soft">
                  <p className="font-bold text-ink">{order.customer_name}</p>
                  <p>{order.address}</p>
                  <p>{order.city}</p>
                  <p className="flex items-center gap-1.5 pt-1 text-[0.68rem] text-ink-muted">
                    <MapPin className="size-3" />
                    Consegna stimata: <span className="font-semibold text-ink">{eta}</span>
                  </p>
                </div>
                {order.notes ? (
                  <p className="mt-3 rounded-lg bg-ivory px-3 py-2 text-[0.66rem] leading-relaxed text-ink-muted">
                    <span className="font-semibold text-ink-soft">Istruzioni:</span> {order.notes}
                  </p>
                ) : null}
              </section>

              <section className="rounded-2xl border border-sand bg-white p-5 shadow-card">
                <div className="flex items-center gap-2">
                  <Headphones className="size-4 text-brand-600" />
                  <h2 className="text-[0.82rem] font-bold text-ink">Hai bisogno di una mano?</h2>
                </div>
                <p className="mt-3 text-[0.72rem] leading-relaxed text-ink-soft">
                  Una domanda su consegna, legna o pagamento? Rispondiamo in
                  pochi minuti durante gli orari di apertura.
                </p>
                <div className="mt-4 flex flex-col gap-2">
                  <Link
                    href={messagingHref}
                    className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3.5 py-2.5 text-[0.75rem] font-bold text-brand-800 transition hover:bg-brand-100"
                  >
                    <MessageSquareText className="size-3.5" />
                    Scrivi al team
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
                    Scrivi su WhatsApp
                  </a>
                </div>
                <p className="mt-3 text-[0.62rem] text-ink-muted">{SITE.hours}</p>
              </section>
            </div>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-[9.5rem]">
            <section className="rounded-2xl border border-sand bg-white p-5 shadow-card">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-[1.35rem] leading-tight text-ink">Pagamento</h2>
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
                      ? `Confermato il ${formatDateTime(order.paid_at || order.created_at)}`
                      : order.payment_method === "cod"
                        ? "Da pagare in contanti alla ricezione"
                        : awaitingPayment
                          ? "In attesa del tuo pagamento"
                          : "Pagamento in attesa"}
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
                    label={`Paga ${formatPrice(order.total)} ora`}
                  />
                </div>
              ) : null}

              {order.payment_ref ? (
                <p className="mt-3 break-all rounded-lg bg-ivory px-3 py-2 text-[0.6rem] text-ink-muted">
                  <span className="font-semibold text-ink-soft">Riferimento transazione:</span>{" "}
                  {order.payment_ref}
                </p>
              ) : null}

              <div className="mt-4 space-y-2 border-t border-sand pt-4">
                <Link
                  href={`/suivi?ref=${encodeURIComponent(order.reference)}`}
                  className="flex items-center justify-between rounded-xl border border-sand bg-white px-3.5 py-2.5 text-[0.75rem] font-bold text-ink transition hover:border-brand-300 hover:text-brand-700"
                >
                  Traccia il mio ordine
                  <ArrowRight className="size-3.5" />
                </Link>
                <Link
                  href={messagingHref}
                  className="flex items-center justify-between rounded-xl border border-brand-200 bg-brand-50 px-3.5 py-2.5 text-[0.75rem] font-bold text-brand-800 transition hover:border-brand-400 hover:bg-brand-100"
                >
                  <span className="flex items-center gap-1.5">
                    <MessageSquareText className="size-3.5" />
                    Messaggistica sicura
                  </span>
                  <ArrowRight className="size-3.5" />
                </Link>
                <Link
                  href="/boutique"
                  className="flex items-center justify-between rounded-xl border border-sand bg-white px-3.5 py-2.5 text-[0.75rem] font-bold text-ink transition hover:border-brand-300 hover:text-brand-700"
                >
                  Continua lo shopping
                  <ArrowRight className="size-3.5" />
                </Link>
              </div>

              <div className="mt-4 flex items-center justify-center gap-1.5 rounded-xl bg-forest-50 px-3 py-2.5 text-[0.6rem] font-semibold text-forest-700">
                <ShieldCheck className="size-3.5" />
                Pagamento sicuro e verificato
              </div>
            </section>

            <section className="rounded-2xl border border-sand bg-cream/45 p-5">
              <div className="flex items-center gap-2">
                <PackageCheck className="size-4 text-brand-700" />
                <h2 className="text-[0.78rem] font-bold text-ink">E ora?</h2>
              </div>
              <ol className="mt-3 space-y-2.5 text-[0.7rem] leading-relaxed text-ink-soft">
                {[
                  "Confermiamo il tuo ordine e prepariamo la legna.",
                  "Ti chiamiamo prima della partenza per fissare la fascia oraria.",
                  "Ricevi il tuo ordine e goditi la fiamma.",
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
                Casa Legna & Fiamma
              </p>
              <p className="mt-2 font-display text-[1.25rem] leading-tight">
                Un ordine, un vero rapporto.
              </p>
              <p className="mt-1.5 text-[0.68rem] leading-relaxed text-stone-400">
                Conserva il tuo riferimento {order.reference}. Ti verrà richiesto per qualsiasi tracciamento
                o scambio con il nostro team.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
