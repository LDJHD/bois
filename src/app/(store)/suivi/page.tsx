import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  Banknote,
  ChevronRight,
  CreditCard,
  Headphones,
  MapPin,
  MessageCircle,
  MessageSquareText,
  PackageCheck,
  Phone,
  Search,
  ShieldCheck,
  Truck,
  WifiOff,
} from "lucide-react";
import { PayPendingOrder } from "@/components/checkout/PayPendingOrder";
import { OrderTimeline } from "@/components/orders/OrderTimeline";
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

export const metadata: Metadata = {
  title: "Traccia il mio ordine",
  description:
    "Segui l'avanzamento del tuo ordine di legna da ardere con il tuo riferimento Legna & Fiamma.",
};

type SearchParams = { ref?: string | string[] };

const DEMO_REFERENCES = [
  { reference: "BF-2026-DEMO3", label: "Pagamento in attesa" },
  { reference: "BF-2026-DEMO4", label: "In consegna" },
  { reference: "BF-2026-DEMO1", label: "Consegnata" },
];

export default async function TrackingPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const query = await searchParams;
  const raw = typeof query.ref === "string" ? query.ref : "";
  const reference = raw.trim().toUpperCase();
  const order = reference ? await getOrderByReference(reference) : null;
  const searched = reference.length > 0;
  const itemCount = order ? order.items.reduce((sum, item) => sum + item.quantity, 0) : 0;
  const awaitingPayment =
    order?.payment_method === "kkiapay" &&
    order.payment_status !== "paid" &&
    order.status !== "cancelled";
  const PaymentIcon =
    order?.payment_method === "cod" ? Banknote : order?.payment_status === "paid" ? BadgeCheck : CreditCard;
  const paymentIssue =
    Boolean(order?.payment_issue) && order?.payment_status !== "paid" && order?.status !== "cancelled";
  const messagingHref = order
    ? `/commande/confirmation/${order.reference}/messagerie`
    : "/contact";

  return (
    <>
      <section className="relative overflow-hidden border-b border-sand bg-gradient-to-b from-cream/80 to-ivory">
        <div className="grain pointer-events-none absolute inset-0 opacity-45" />
        <div className="pointer-events-none absolute -right-24 top-0 size-80 rounded-full bg-brand-200/30 blur-3xl" />
        <div className="container-page relative py-8 sm:py-10 lg:py-14">
          <nav className="flex items-center gap-1.5 text-[0.68rem] font-medium text-ink-muted">
            <Link href="/" className="transition hover:text-brand-700">
              Home
            </Link>
            <ChevronRight className="size-3" />
            <span className="text-ink">Tracciamento ordine</span>
          </nav>

          <div className="mt-5 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-end lg:gap-14">
            <div>
              <p className="eyebrow">Assistenza clienti</p>
              <h1 className="mt-2 text-balance font-display text-[2.5rem] leading-[0.98] tracking-[-0.04em] sm:text-[3.4rem]">
                Segui il
                <span className="italic text-brand-600"> tuo ordine.</span>
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink-soft sm:text-[0.95rem]">
                Inserisci il riferimento ricevuto con il tuo ordine per conoscerne lo stato, il
                pagamento e la fascia di consegna. Non serve un account.
              </p>
            </div>

            <form
              action="/suivi"
              method="get"
              className="rounded-2xl border border-sand bg-white p-4 shadow-card sm:p-5"
            >
              <label htmlFor="ref" className="block text-[0.68rem] font-bold uppercase tracking-[0.12em] text-ink-muted">
                Riferimento ordine
              </label>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted" />
                  <input
                    id="ref"
                    name="ref"
                    required
                    defaultValue={reference}
                    placeholder="BF-2026-XXXXXX"
                    autoComplete="off"
                    spellCheck={false}
                    className="field !pl-10 uppercase"
                  />
                </div>
                <button type="submit" className="btn-primary shrink-0 !py-3">
                  Segui
                  <ArrowRight className="size-4" />
                </button>
              </div>
              <p className="mt-2.5 flex items-center gap-1.5 text-[0.64rem] text-ink-muted">
                <ShieldCheck className="size-3.5 text-forest-500" />
                Il tuo riferimento compare nell'e-mail e nella pagina di conferma.
              </p>
            </form>
          </div>
        </div>
      </section>

      <section className="container-page py-8 lg:py-11">
        {searched && !order ? (
          <div className="mx-auto mb-6 max-w-2xl rounded-2xl border border-rose-200 bg-rose-50 p-5 text-center">
            <span className="mx-auto grid size-11 place-items-center rounded-full bg-white text-rose-600">
              <AlertCircle className="size-5" />
            </span>
            <h2 className="mt-3 font-display text-xl text-ink">Nessun ordine trovato.</h2>
            <p className="mt-1.5 text-[0.78rem] leading-relaxed text-ink-soft">
              Il riferimento <span className="font-bold text-ink">{reference}</span> non corrisponde a
              nessun ordine. Controlla lettere e numeri, oppure contattaci: lo ritroviamo con il
              tuo numero di telefono.
            </p>
            <div className="mt-4 flex flex-col justify-center gap-2 sm:flex-row">
              <a
                href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(
                  `Buongiorno, non trovo il mio ordine ${reference}. Potete aiutarmi?`,
                )}`}
                target="_blank"
                rel="noreferrer"
                className="btn-primary !px-4 !py-2.5 text-xs"
              >
                <MessageCircle className="size-3.5" />
                Contatta il servizio clienti
              </a>
              <Link href="/suivi" className="btn-secondary !px-4 !py-2.5 text-xs">
                Riprova
              </Link>
            </div>
          </div>
        ) : null}

        {order ? (
          <div className="grid items-start gap-5 lg:grid-cols-[1fr_22rem] lg:gap-7">
            <div className="space-y-5">
              <section className="rounded-2xl border border-sand bg-white p-5 shadow-card sm:p-6">
                <div className="flex flex-col gap-3 border-b border-sand pb-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-brand-700">
                      Ordine {order.reference}
                    </p>
                    <h2 className="mt-1 font-display text-[1.7rem] leading-tight text-ink">
                      Ciao {order.customer_name.split(" ")[0]},
                    </h2>
                    <p className="mt-1 text-[0.72rem] text-ink-muted">
                      Effettuato il {formatDateTime(order.created_at)} · {itemCount} articol
                      {itemCount > 1 ? "i" : "o"}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-[0.6rem] font-bold ring-1 ${ORDER_STATUS[order.status].badge}`}>
                      {ORDER_STATUS[order.status].label}
                    </span>
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-[0.6rem] font-bold ring-1 ${PAYMENT_STATUS[order.payment_status].badge}`}>
                      {PAYMENT_STATUS[order.payment_status].label}
                    </span>
                  </div>
                </div>

                <div className="mt-5">
                  <OrderTimeline order={order} />
                </div>
              </section>

              {paymentIssue ? (
                <section className="rounded-2xl border border-amber-300 bg-amber-50 p-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3">
                      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-amber-700">
                        <WifiOff className="size-5" />
                      </span>
                      <div>
                        <h2 className="font-display text-[1.25rem] leading-tight text-ink">
                          Pagamento in attesa di finalizzazione
                        </h2>
                        <p className="mt-1 max-w-md text-[0.72rem] leading-relaxed text-ink-soft">
                          Il tuo ordine è stato registrato correttamente. Il nostro team è stato avvisato e ti
                          spiega come procedere nella messaggistica sicura. Nessun addebito doppio.
                        </p>
                      </div>
                    </div>
                    <Link href={messagingHref} className="btn-primary shrink-0 !px-4 !py-2.5 text-xs">
                      <MessageSquareText className="size-3.5" />
                      Apri la messaggistica
                    </Link>
                  </div>
                </section>
              ) : null}

              {awaitingPayment ? (
                <section className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 sm:p-6">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3">
                      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-amber-600">
                        <CreditCard className="size-5" />
                      </span>
                      <div>
                        <h2 className="font-display text-[1.25rem] leading-tight text-ink">
                          Pagamento in attesa
                        </h2>
                        <p className="mt-1 max-w-md text-[0.72rem] leading-relaxed text-ink-soft">
                          Il tuo ordine è riservato. Paga {formatPrice(order.total)} per
                          permetterci di preparare la consegna.
                        </p>
                      </div>
                    </div>
                    <div className="w-full shrink-0 sm:max-w-[15rem]">
                      <PayPendingOrder
                        order={{
                          reference: order.reference,
                          total: order.total,
                          name: order.customer_name,
                          phone: order.phone,
                          email: order.email,
                        }}
                        fullWidth
                        label="Paga ora"
                      />
                    </div>
                  </div>
                </section>
              ) : null}

              <section className="overflow-hidden rounded-2xl border border-sand bg-white shadow-card">
                <div className="flex items-center justify-between gap-3 border-b border-sand px-5 py-4">
                  <h2 className="font-display text-[1.4rem] leading-tight text-ink">Articoli ordinati</h2>
                  <Link
                    href={`/commande/confirmation/${order.reference}`}
                    className="text-[0.7rem] font-bold text-brand-700 transition hover:text-brand-800"
                  >
                    Vedi la conferma
                  </Link>
                </div>
                <ul className="divide-y divide-sand/70">
                  {order.items.map((item) => (
                    <li key={item.id} className="flex items-center gap-3 px-5 py-3.5">
                      <div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-cream">
                        <Image src={item.image} alt={item.product_name} fill sizes="48px" className="object-cover" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-1 text-[0.76rem] font-bold text-ink">{item.product_name}</p>
                        <p className="text-[0.62rem] text-ink-muted">
                          {item.quantity} × {formatPrice(item.unit_price)}
                        </p>
                      </div>
                      <span className="text-[0.76rem] font-bold text-ink">{formatPrice(item.total)}</span>
                    </li>
                  ))}
                </ul>
                <dl className="space-y-1.5 border-t border-sand bg-ivory/45 px-5 py-3.5 text-[0.75rem]">
                  <div className="flex justify-between gap-3">
                    <dt className="text-ink-soft">Subtotale</dt>
                    <dd className="font-semibold text-ink">{formatPrice(order.subtotal)}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-ink-soft">Consegna · {order.city}</dt>
                    <dd className="font-semibold text-ink">
                      {order.delivery_fee === 0 ? "Gratuita" : formatPrice(order.delivery_fee)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3 border-t border-sand pt-2 text-[0.82rem]">
                    <dt className="font-bold text-ink">Totale</dt>
                    <dd className="font-display text-lg text-ink">{formatPrice(order.total)}</dd>
                  </div>
                </dl>
              </section>

              <div className="grid gap-4 sm:grid-cols-2">
                <section className="rounded-2xl border border-sand bg-white p-5 shadow-card">
                  <div className="flex items-center gap-2">
                    <Truck className="size-4 text-brand-600" />
                    <h2 className="text-[0.8rem] font-bold text-ink">Indirizzo di consegna</h2>
                  </div>
                  <div className="mt-3 space-y-1 text-[0.73rem] leading-relaxed text-ink-soft">
                    <p className="font-bold text-ink">{order.customer_name}</p>
                    <p>{order.address}</p>
                    <p>{order.city}</p>
                    <p className="flex items-center gap-1.5 pt-1 text-[0.66rem] text-ink-muted">
                      <MapPin className="size-3" />
                      Consegna stimata: <span className="font-semibold text-ink">{getDeliveryEta(order.city)}</span>
                    </p>
                  </div>
                </section>

                <section className="rounded-2xl border border-sand bg-white p-5 shadow-card">
                  <div className="flex items-center gap-2">
                    <Headphones className="size-4 text-brand-600" />
                    <h2 className="text-[0.8rem] font-bold text-ink">Hai una domanda?</h2>
                  </div>
                  <p className="mt-2.5 text-[0.7rem] leading-relaxed text-ink-soft">
                    Il nostro team può verificare una fascia oraria, modificare un indirizzo o consigliarti.
                  </p>
                  <div className="mt-3 grid gap-2">
                    <Link href={messagingHref} className="inline-flex items-center gap-2 text-[0.74rem] font-bold text-brand-700 transition hover:text-brand-800">
                      <MessageSquareText className="size-3.5" />
                      Messaggistica sicura
                    </Link>
                    <a href={`tel:${SITE.phoneHref}`} className="inline-flex items-center gap-2 text-[0.74rem] font-bold text-ink transition hover:text-brand-700">
                      <Phone className="size-3.5 text-brand-600" />
                      {SITE.phone}
                    </a>
                    <a
                      href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(
                        `Buongiorno, vi contatto per il mio ordine ${order.reference}.`,
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 text-[0.74rem] font-bold text-forest-700 transition hover:text-forest-500"
                    >
                      <MessageCircle className="size-3.5" />
                      WhatsApp
                    </a>
                  </div>
                </section>
              </div>
            </div>

            <aside className="space-y-4 lg:sticky lg:top-[9.5rem]">
              <section className="rounded-2xl border border-sand bg-white p-5 shadow-card">
                <h2 className="font-display text-[1.3rem] leading-tight text-ink">Riepilogo</h2>
                <div className="mt-3 space-y-2 text-[0.75rem]">
                  <p className="flex justify-between gap-3">
                    <span className="text-ink-soft">Riferimento</span>
                    <span className="font-bold text-ink">{order.reference}</span>
                  </p>
                  <p className="flex justify-between gap-3">
                    <span className="text-ink-soft">Effettuato il</span>
                    <span className="font-semibold text-ink">{formatDateTime(order.created_at)}</span>
                  </p>
                  <p className="flex justify-between gap-3">
                    <span className="text-ink-soft">Pagamento</span>
                    <span className="font-semibold text-ink">{PAYMENT_METHOD_LABELS[order.payment_method]}</span>
                  </p>
                </div>

                <div className="mt-4 flex items-start gap-3 rounded-xl bg-ivory px-3.5 py-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-brand-700">
                    <PaymentIcon className="size-4" />
                  </span>
                  <div>
                    <p className="text-[0.7rem] font-bold text-ink">
                      {order.payment_status === "paid"
                        ? "Pagamento confermato"
                        : order.payment_method === "cod"
                          ? "Pagamento alla consegna"
                          : "Pagamento in attesa"}
                    </p>
                    <p className="mt-0.5 text-[0.62rem] leading-relaxed text-ink-muted">
                      {order.payment_status === "paid"
                        ? `il ${formatDateTime(order.paid_at || order.created_at)}`
                        : order.payment_method === "cod"
                          ? "Prepara l'importo esatto per il corriere."
                          : "Completa online per accelerare la preparazione."}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-end justify-between border-t border-sand pt-3.5">
                  <span className="text-[0.76rem] font-bold text-ink">Totale</span>
                  <span className="font-display text-[1.6rem] leading-none text-ink">{formatPrice(order.total)}</span>
                </div>

                <Link
                  href={`/commande/confirmation/${order.reference}`}
                  className="btn-secondary mt-4 w-full !py-3 text-[0.8rem]"
                >
                  Apri il mio ordine
                  <ArrowRight className="size-3.5" />
                </Link>
                <Link
                  href="/boutique"
                  className="mt-2 flex w-full items-center justify-center rounded-full px-3 py-2.5 text-[0.75rem] font-bold text-ink-soft transition hover:bg-ivory hover:text-brand-700"
                >
                  Continua lo shopping
                </Link>
              </section>

              <div className="rounded-2xl border border-sand bg-cream/45 p-5">
                <div className="flex items-center gap-2">
                  <PackageCheck className="size-4 text-brand-700" />
                  <h2 className="text-[0.76rem] font-bold text-ink">Consegna tracciata</h2>
                </div>
                <p className="mt-2 text-[0.68rem] leading-relaxed text-ink-soft">
                  Ti chiamiamo sistematicamente prima della partenza dell'ordine. Tieni il telefono
                  a portata di mano.
                </p>
              </div>
            </aside>
          </div>
        ) : null}

        {!order ? (
          <div className="mt-8 grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                {
                  icon: Search,
                  title: "Il tuo riferimento",
                  text: "Inizia con BF- e compare nella conferma dell'ordine.",
                },
                {
                  icon: PackageCheck,
                  title: "Stato in tempo reale",
                  text: "Preparazione, spedizione, consegna: ogni fase è visibile.",
                },
                {
                  icon: CreditCard,
                  title: "Pagamento nello stesso posto",
                  text: "Un ordine in attesa può essere pagato dal tracciamento.",
                },
                {
                  icon: Headphones,
                  title: "Una persona al telefono",
                  text: `${SITE.hours}. Chiamata o WhatsApp, senza robot.`,
                },
              ].map((item) => (
                <div key={item.title} className="rounded-2xl border border-sand bg-white p-5 shadow-card">
                  <span className="grid size-9 place-items-center rounded-full bg-brand-50 text-brand-700">
                    <item.icon className="size-4" />
                  </span>
                  <h2 className="mt-3 text-[0.82rem] font-bold text-ink">{item.title}</h2>
                  <p className="mt-1 text-[0.7rem] leading-relaxed text-ink-soft">{item.text}</p>
                </div>
              ))}
            </div>

            <div className="space-y-3">
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
                <p className="flex items-center gap-2 text-[0.6rem] font-bold uppercase tracking-[0.14em] text-amber-800">
                  <ShieldCheck className="size-3.5" />
                  Modalità demo
                </p>
                <p className="mt-2 text-[0.74rem] leading-relaxed text-amber-900">
                  Il sito viene fornito con ordini di test. Prova un riferimento per scoprire
                  il tracciamento e il pagamento:
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {DEMO_REFERENCES.map((item) => (
                    <Link
                      key={item.reference}
                      href={`/suivi?ref=${item.reference}`}
                      className="group rounded-xl border border-amber-300/70 bg-white/80 px-3 py-2 transition hover:border-amber-500 hover:bg-white"
                    >
                      <span className="block text-[0.66rem] font-extrabold text-ink">{item.reference}</span>
                      <span className="block text-[0.56rem] text-amber-800">{item.label}</span>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="relative overflow-hidden rounded-2xl border border-sand bg-ink p-5 text-white">
                <Image
                  src="/images/detail-feu.jpg"
                  alt=""
                  fill
                  sizes="(max-width: 1024px) 100vw, 38vw"
                  className="object-cover opacity-25"
                />
                <div className="relative">
                  <p className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-brand-300">
                    Hai bisogno di aiuto?
                  </p>
                  <p className="mt-2 font-display text-[1.5rem] leading-tight">
                    Ritroveremo il tuo ordine insieme.
                  </p>
                  <p className="mt-1.5 text-[0.7rem] leading-relaxed text-stone-300">
                    Basta un numero di telefono. Il nostro team risponde {SITE.hours.toLowerCase()}.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <a href={`tel:${SITE.phoneHref}`} className="btn-primary !px-4 !py-2.5 text-xs">
                      <Phone className="size-3.5" />
                      Chiama
                    </a>
                    <a
                      href={`https://wa.me/${SITE.whatsapp}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-bold transition hover:bg-white/20"
                    >
                      <MessageCircle className="size-3.5" />
                      WhatsApp
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </section>
    </>
  );
}
