import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Banknote,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  Mail,
  MapPin,
  MessageCircle,
  MessageSquareText,
  Phone,
  ReceiptText,
  ShieldCheck,
  Truck,
  UserRound,
  XCircle,
} from "lucide-react";
import { OrderStatusForm } from "@/components/admin/OrderStatusForm";
import { PrintButton } from "@/components/admin/PrintButton";
import { ConfirmSubmit } from "@/components/admin/ConfirmSubmit";
import { markOrderPaidAction } from "@/app/admin/actions";
import { getOrderById } from "@/lib/queries";
import { ORDER_STATUS, PAYMENT_METHOD_LABELS, PAYMENT_STATUS, SITE } from "@/lib/constants";
import { formatDateTime, formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dettaglio ordine",
};

const timeline = [
  { key: "pending", label: "Ordine ricevuto", text: "Abbiamo ricevuto correttamente l'ordine." },
  { key: "processing", label: "In preparazione", text: "I prodotti vengono controllati e imballati." },
  { key: "shipped", label: "Spedito", text: "Il pacco è stato affidato al corriere." },
  { key: "delivered", label: "Consegnato", text: "L'ordine è arrivato a destinazione." },
];

export default async function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const orderId = Number(id);
  if (!Number.isInteger(orderId) || orderId <= 0) notFound();

  const order = await getOrderById(orderId);
  if (!order) notFound();

  const currentIndex = timeline.findIndex((step) => step.key === order.status);
  const cancelled = order.status === "cancelled";

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link href="/admin/commandes" className="inline-flex items-center gap-1 text-[0.68rem] font-bold text-ink-muted transition hover:text-brand-700">
            <ArrowLeft className="size-3.5" />
            Torna agli ordini
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-2.5">
            <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-brand-700">Ordine</p>
            <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[0.58rem] font-bold ring-1 ${ORDER_STATUS[order.status].badge}`}>
              <span className={`size-1.5 rounded-full ${ORDER_STATUS[order.status].dot}`} />
              {ORDER_STATUS[order.status].label}
            </span>
            <span className={`inline-flex rounded-full px-2 py-0.5 text-[0.58rem] font-bold ring-1 ${PAYMENT_STATUS[order.payment_status].badge}`}>
              {PAYMENT_STATUS[order.payment_status].label}
            </span>
          </div>
          <h2 className="mt-1 font-display text-[2rem] leading-none tracking-[-0.03em] text-ink sm:text-[2.5rem]">
            {order.reference}
          </h2>
          <p className="mt-2 text-sm text-ink-soft">
            Creato il {formatDateTime(order.created_at)} · {order.items.length} riga{order.items.length === 1 ? "" : "he"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <PrintButton />
          <Link
            href={`/admin/commandes/${order.id}/recu`}
            className="inline-flex items-center gap-1.5 rounded-full border border-sand bg-white px-3 py-2 text-[0.68rem] font-semibold text-ink-soft transition hover:border-brand-300 hover:text-brand-700"
          >
            <ReceiptText className="size-3.5" />
            Ricevuta PDF
          </Link>
          <Link
            href={`/admin/messages/${order.id}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-2 text-[0.68rem] font-semibold text-brand-800 transition hover:border-brand-400"
          >
            <MessageSquareText className="size-3.5" />
            Messaggi
          </Link>
          <Link
            href={`/suivi?ref=${order.reference}`}
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-full border border-sand bg-white px-3 py-2 text-[0.68rem] font-semibold text-ink-soft transition hover:border-brand-300 hover:text-brand-700"
          >
            Vista cliente
          </Link>
        </div>
      </div>

      {cancelled ? (
        <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-700">
          <XCircle className="mt-0.5 size-4 shrink-0" />
          <div>
            <p className="font-bold">Ordine annullato</p>
            <p className="mt-0.5 text-[0.68rem]">Gli articoli sono stati rimessi in stock. Puoi contattare il cliente per proporre un&apos;alternativa.</p>
          </div>
        </div>
      ) : null}

      {order.payment_issue && order.payment_status !== "paid" ? (
        <div className="flex flex-col gap-3 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 size-4 shrink-0 text-amber-700" />
            <div>
              <p className="font-bold">Il server di pagamento non ha risposto.</p>
              <p className="mt-0.5 text-[0.68rem]">
                Il cliente è stato avvisato e può comunicare tramite la messaggistica sicura. Rispondigli, poi incassa o segna l&apos;ordine come pagato.
              </p>
            </div>
          </div>
          <Link
            href={`/admin/messages/${order.id}`}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-amber-700 px-3.5 py-2 text-[0.66rem] font-bold text-white transition hover:bg-amber-800"
          >
            <MessageSquareText className="size-3.5" />
            Apri la conversazione
          </Link>
        </div>
      ) : null}

      <div className="grid gap-4 xl:grid-cols-[1.4fr_0.6fr]">
        <div className="space-y-4">
          <section className="overflow-hidden rounded-2xl border border-sand bg-white shadow-card">
            <div className="flex items-center justify-between gap-3 border-b border-sand px-4 py-3.5 sm:px-5">
              <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
                <ReceiptText className="size-4 text-brand-600" />
                Articoli ordinati
              </h3>
              <span className="text-[0.62rem] text-ink-muted">{formatPrice(order.total)}</span>
            </div>
            <div className="divide-y divide-sand/70">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center gap-3.5 px-4 py-3.5 sm:px-5">
                  <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-cream">
                    <Image src={item.image} alt="" fill sizes="56px" className="object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-[0.8rem] font-bold text-ink">{item.product_name}</p>
                    <p className="mt-0.5 text-[0.65rem] text-ink-muted">
                      {formatPrice(item.unit_price)} × {item.quantity} · {item.unit}
                    </p>
                  </div>
                  <p className="text-[0.8rem] font-bold text-ink">{formatPrice(item.total)}</p>
                </div>
              ))}
            </div>
            <dl className="space-y-2 border-t border-sand bg-ivory/50 px-4 py-4 text-[0.75rem] sm:px-5">
              <div className="flex justify-between gap-3">
                <dt className="text-ink-soft">Subtotale</dt>
                <dd className="font-semibold text-ink">{formatPrice(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-soft">Consegna · {order.city}</dt>
                <dd className={order.delivery_fee === 0 ? "font-semibold text-forest-700" : "font-semibold text-ink"}>
                  {order.delivery_fee === 0 ? "Offerta" : formatPrice(order.delivery_fee)}
                </dd>
              </div>
              <div className="flex justify-between gap-3 border-t border-sand pt-2">
                <dt className="font-bold text-ink">Totale</dt>
                <dd className="font-display text-xl font-semibold text-ink">{formatPrice(order.total)}</dd>
              </div>
            </dl>
          </section>

          <div className="grid gap-4 sm:grid-cols-2">
            <section className="rounded-2xl border border-sand bg-white p-4 shadow-card">
              <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
                <UserRound className="size-4 text-brand-600" />
                Cliente
              </h3>
              <p className="mt-3 text-[0.82rem] font-bold text-ink">{order.customer_name}</p>
              <div className="mt-2 space-y-1.5 text-[0.7rem] text-ink-soft">
                <a href={`tel:${order.phone.replace(/\s/g, "")}`} className="flex items-center gap-2 transition hover:text-brand-700">
                  <Phone className="size-3.5 text-ink-muted" />
                  {order.phone}
                </a>
                {order.email ? (
                  <a href={`mailto:${order.email}`} className="flex items-center gap-2 transition hover:text-brand-700">
                    <Mail className="size-3.5 text-ink-muted" />
                    {order.email}
                  </a>
                ) : null}
                <p className="flex items-start gap-2">
                  <MapPin className="mt-0.5 size-3.5 shrink-0 text-ink-muted" />
                  {order.address}, {order.city}
                </p>
              </div>
              <div className="mt-3 flex gap-2">
                <a
                  href={`https://wa.me/${order.phone.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#25D366] px-3 py-2 text-[0.65rem] font-bold text-white transition hover:brightness-95"
                >
                  <MessageCircle className="size-3.5" />
                  WhatsApp
                </a>
                <a
                  href={`tel:${order.phone.replace(/\s/g, "")}`}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-sand px-3 py-2 text-[0.65rem] font-bold text-ink-soft transition hover:border-brand-300 hover:text-brand-700"
                >
                  <Phone className="size-3.5" />
                  Chiama
                </a>
              </div>
            </section>

            <section className="rounded-2xl border border-sand bg-white p-4 shadow-card">
              <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
                <CreditCard className="size-4 text-brand-600" />
                Pagamento
              </h3>
              <div className="mt-3 space-y-2 text-[0.7rem]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-ink-muted">Metodo</span>
                  <span className="font-semibold text-ink">{PAYMENT_METHOD_LABELS[order.payment_method]}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-ink-muted">Stato</span>
                  <span className={`rounded-full px-2 py-0.5 text-[0.58rem] font-bold ring-1 ${PAYMENT_STATUS[order.payment_status].badge}`}>
                    {PAYMENT_STATUS[order.payment_status].label}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-ink-muted">Riferimento</span>
                  <span className="font-mono text-[0.65rem] font-semibold text-ink">{order.payment_ref || "—"}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-ink-muted">Incassato il</span>
                  <span className="font-semibold text-ink">{order.paid_at ? formatDateTime(order.paid_at) : "—"}</span>
                </div>
              </div>

              {order.payment_status !== "paid" && order.status !== "cancelled" ? (
                <form action={markOrderPaidAction} className="mt-3">
                  <input type="hidden" name="order_id" value={order.id} />
                  <ConfirmSubmit
                    message={`Segnare l'ordine ${order.reference} come pagato? Verifica di aver ricevuto il pagamento.`}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-forest-500 px-3 py-2 text-[0.65rem] font-bold text-white transition hover:bg-forest-700"
                  >
                    <Banknote className="size-3.5" />
                    Segna come pagato
                  </ConfirmSubmit>
                </form>
              ) : order.payment_status === "paid" ? (
                <p className="mt-3 flex items-center gap-1.5 rounded-lg bg-forest-50 p-2.5 text-[0.65rem] font-semibold text-forest-700">
                  <CheckCircle2 className="size-3.5" />
                  Pagamento confermato
                </p>
              ) : null}

              <p className="mt-3 flex items-center gap-1.5 text-[0.58rem] text-ink-muted">
                <ShieldCheck className="size-3 text-forest-500" />
                I pagamenti online sono verificati lato server.
              </p>
            </section>
          </div>

          {order.notes ? (
            <section className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
              <p className="text-[0.6rem] font-bold uppercase tracking-[0.12em] text-amber-800">Istruzioni del cliente</p>
              <p className="mt-1.5 text-[0.75rem] leading-relaxed text-amber-900">{order.notes}</p>
            </section>
          ) : null}
        </div>

        <aside className="space-y-4">
          <section className="rounded-2xl border border-sand bg-white p-4 shadow-card">
            <h3 className="text-sm font-bold text-ink">Stato dell&apos;ordine</h3>
            <div className="mt-3">
              <OrderStatusForm orderId={order.id} current={order.status} />
            </div>
          </section>

          <section className="rounded-2xl border border-sand bg-white p-4 shadow-card">
            <h3 className="text-sm font-bold text-ink">Avanzamento</h3>
            <ol className="mt-3.5 space-y-0">
              {timeline.map((step, index) => {
                const done = !cancelled && currentIndex >= index;
                const current = !cancelled && currentIndex === index;
                const last = index === timeline.length - 1;
                return (
                  <li key={step.key} className="relative flex gap-3 pb-4 last:pb-0">
                    {!last ? (
                      <span
                        className={`absolute left-[0.62rem] top-6 h-full w-px ${done && currentIndex > index ? "bg-forest-500" : "bg-sand"}`}
                      />
                    ) : null}
                    <span
                      className={`relative z-10 mt-0.5 grid size-5 shrink-0 place-items-center rounded-full ${
                        done ? "bg-forest-500 text-white" : "border border-sand bg-white text-ink-muted"
                      }`}
                    >
                      {done ? <Check className="size-3" strokeWidth={3} /> : <span className="size-1.5 rounded-full bg-sand-dark" />}
                    </span>
                    <div>
                      <p className={`text-[0.72rem] font-bold ${done ? "text-ink" : "text-ink-muted"}`}>
                        {step.label}
                        {current ? <span className="ml-1.5 rounded-full bg-brand-50 px-1.5 py-0.5 text-[0.52rem] font-bold uppercase tracking-wide text-brand-800">Attuale</span> : null}
                      </p>
                      <p className="mt-0.5 text-[0.62rem] leading-relaxed text-ink-muted">{step.text}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
            {cancelled ? (
              <p className="mt-3 flex items-center gap-2 rounded-lg bg-rose-50 p-2.5 text-[0.65rem] font-semibold text-rose-700">
                <XCircle className="size-3.5" />
                Ordine annullato
              </p>
            ) : null}
          </section>

          <section className="rounded-2xl border border-sand bg-cream/60 p-4">
            <p className="flex items-center gap-1.5 text-[0.6rem] font-bold uppercase tracking-[0.12em] text-brand-800">
              <Truck className="size-3" />
              Consegna
            </p>
            <p className="mt-1.5 text-[0.72rem] font-bold text-ink">{order.city}</p>
            <p className="mt-0.5 text-[0.66rem] leading-relaxed text-ink-soft">{order.address}</p>
            <div className="mt-2.5 flex items-center gap-1.5 text-[0.62rem] text-ink-muted">
              <Clock className="size-3" />
              Aggiornato: {formatDateTime(order.updated_at)}
            </div>
            <a href={`tel:${SITE.phoneHref}`} className="mt-3 inline-flex items-center gap-1 text-[0.65rem] font-bold text-brand-700 hover:text-brand-800">
              <Phone className="size-3" />
              Supporto: {SITE.phone}
            </a>
          </section>
        </aside>
      </div>
    </div>
  );
}
