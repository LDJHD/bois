import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Banknote,
  CheckCheck,
  CreditCard,
  Mail,
  MapPin,
  MessageSquareText,
  Phone,
  ReceiptText,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { AdminReplyForm } from "@/components/admin/AdminReplyForm";
import { markOrderPaidAction } from "@/app/admin/actions";
import { PAYMENT_METHOD_LABELS, PAYMENT_STATUS, ORDER_STATUS, SITE } from "@/lib/constants";
import { getOrderMessages, markOrderMessagesRead } from "@/lib/messages";
import { getOrderById } from "@/lib/queries";
import { formatDateTime, formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Params = { orderId: string };

export const metadata: Metadata = {
  title: "Conversazione cliente",
};

function messageTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("it-IT", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export default async function AdminConversationPage({ params }: { params: Promise<Params> }) {
  const { orderId: raw } = await params;
  const orderId = Number(raw);
  if (!Number.isInteger(orderId) || orderId <= 0) notFound();

  const order = await getOrderById(orderId);
  if (!order) notFound();

  const messages = await getOrderMessages(orderId);
  await markOrderMessagesRead(orderId, "admin");

  const unread = messages.filter((message) => !message.is_read && message.sender === "client").length;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            href="/admin/messages"
            className="inline-flex items-center gap-1 text-[0.68rem] font-bold text-ink-muted transition hover:text-brand-700"
          >
            <ArrowLeft className="size-3.5" />
            Torna alla messaggistica
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-2.5">
            <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-brand-700">Conversazione</p>
            <span className={`inline-flex rounded-full px-2 py-0.5 text-[0.58rem] font-bold ring-1 ${ORDER_STATUS[order.status].badge}`}>
              {ORDER_STATUS[order.status].label}
            </span>
            <span className={`inline-flex rounded-full px-2 py-0.5 text-[0.58rem] font-bold ring-1 ${PAYMENT_STATUS[order.payment_status].badge}`}>
              {PAYMENT_STATUS[order.payment_status].label}
            </span>
            {order.payment_issue ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[0.58rem] font-bold text-rose-700 ring-1 ring-rose-200">
                <AlertCircle className="size-2.5" />
                Pagamento da completare
              </span>
            ) : null}
          </div>
          <h2 className="mt-1 font-display text-[1.9rem] leading-none tracking-[-0.03em] text-ink sm:text-[2.3rem]">
            {order.customer_name}
          </h2>
          <p className="mt-1.5 text-sm text-ink-soft">
            Ordine {order.reference} · {order.city} · {formatPrice(order.total)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href={`mailto:${order.email || SITE.email}?subject=${encodeURIComponent(`Ordine ${order.reference}`)}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-sand bg-white px-3 py-2 text-[0.68rem] font-semibold text-ink-soft transition hover:border-brand-300 hover:text-brand-700"
          >
            <Mail className="size-3.5" />
            E-mail
          </a>
          <a
            href={`tel:${order.phone.replace(/\s/g, "")}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-sand bg-white px-3 py-2 text-[0.68rem] font-semibold text-ink-soft transition hover:border-brand-300 hover:text-brand-700"
          >
            <Phone className="size-3.5" />
            Chiama
          </a>
          <Link
            href={`/admin/commandes/${order.id}`}
            className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-2 text-[0.68rem] font-semibold text-white transition hover:bg-brand-600"
          >
            Vedi ordine
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-[1fr_20rem]">
        <div className="space-y-4">
          <section className="overflow-hidden rounded-2xl border border-sand bg-white shadow-card">
            <div className="flex items-center justify-between gap-3 border-b border-sand bg-ivory/60 px-4 py-3 sm:px-5">
              <div className="flex items-center gap-2.5">
                <span className="grid size-9 place-items-center rounded-full bg-ink text-white">
                  <MessageSquareText className="size-4" />
                </span>
                <div>
                  <p className="text-[0.8rem] font-bold text-ink">Conversazione</p>
                  <p className="text-[0.6rem] text-ink-muted">
                    {messages.length} messaggi{messages.length === 1 ? "o" : ""}
                    {unread > 0 ? ` · ${unread} non lett${unread === 1 ? "o" : "i"} prima dell'apertura` : " · aggiornato"}
                  </p>
                </div>
              </div>
              <span className="flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[0.56rem] font-bold text-forest-700 ring-1 ring-sand">
                <ShieldCheck className="size-3" />
                Sicuro
              </span>
            </div>

            <div className="max-h-[32rem] space-y-3 overflow-y-auto p-4 sm:p-5">
              {messages.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="text-[0.82rem] font-bold text-ink">Nessun messaggio per il momento.</p>
                  <p className="mx-auto mt-1 max-w-sm text-[0.7rem] leading-relaxed text-ink-muted">
                    Scrivi al cliente qui sotto. La tua risposta sarà visibile nella sua messaggistica e inviata
                    via e-mail.
                  </p>
                </div>
              ) : null}

              {messages.map((message) => {
                if (message.sender === "system") {
                  return (
                    <div
                      key={message.id}
                      className="mx-auto flex max-w-[96%] items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-[0.7rem] leading-relaxed text-amber-900"
                    >
                      <ShieldAlert className="mt-0.5 size-4 shrink-0 text-amber-700" />
                      <div>
                        <p className="font-bold">{message.author_name || "Sistema"}</p>
                        <p className="mt-1 whitespace-pre-line">{message.body}</p>
                        <p className="mt-1.5 text-[0.56rem] text-amber-700/80">{messageTime(message.created_at)}</p>
                      </div>
                    </div>
                  );
                }

                const mine = message.sender === "admin";
                return (
                  <div key={message.id} className={`flex items-end gap-2 ${mine ? "flex-row-reverse" : "flex-row"}`}>
                    <span
                      className={`grid size-7 shrink-0 place-items-center rounded-full text-[0.5rem] font-extrabold text-white ${
                        mine ? "bg-brand-600" : "bg-ink"
                      }`}
                      aria-hidden="true"
                    >
                      {mine ? "BF" : order.customer_name.slice(0, 2).toUpperCase()}
                    </span>
                    <div className={`max-w-[85%] ${mine ? "text-right" : "text-left"}`}>
                      <div
                        className={`inline-block rounded-2xl px-3.5 py-2.5 text-left text-[0.76rem] leading-relaxed shadow-sm ${
                          mine
                            ? "rounded-br-md bg-gradient-to-br from-brand-600 to-brand-700 text-white"
                            : "rounded-bl-md border border-sand bg-white text-ink-soft"
                        }`}
                      >
                        {!mine ? (
                          <p className="mb-0.5 text-[0.56rem] font-bold uppercase tracking-wide text-brand-700">
                            {message.author_name || order.customer_name}
                          </p>
                        ) : null}
                        <p className="whitespace-pre-line">{message.body}</p>
                      </div>
                      <p className={`mt-1 flex items-center gap-1 text-[0.54rem] text-ink-muted ${mine ? "justify-end" : "justify-start"}`}>
                        {messageTime(message.created_at)}
                        {mine ? <CheckCheck className="size-3 text-forest-500" /> : null}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <AdminReplyForm orderId={order.id} customerName={order.customer_name} />
        </div>

        <aside className="space-y-4">
          {order.payment_issue ? (
            <section className="rounded-2xl border border-rose-200 bg-rose-50 p-4">
              <p className="flex items-center gap-1.5 text-[0.6rem] font-bold uppercase tracking-[0.12em] text-rose-800">
                <AlertCircle className="size-3.5" />
                Pagamento da completare
              </p>
              <p className="mt-1.5 text-[0.7rem] leading-relaxed text-rose-900">
                Il server di pagamento non ha risposto per questo ordine. Il cliente è stato informato e
                invitato a usare la messaggistica. Spiegagli la procedura sicura, poi segna l&apos;ordine
                come pagato una volta ricevuto il pagamento.
              </p>
              {order.payment_issue_at ? (
                <p className="mt-2 text-[0.6rem] text-rose-700/80">
                  Segnalato il {formatDateTime(order.payment_issue_at)}
                </p>
              ) : null}
            </section>
          ) : null}

          <section className="rounded-2xl border border-sand bg-white p-4 shadow-card">
            <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
              <ReceiptText className="size-4 text-brand-600" />
              Ordine
            </h3>
            <div className="mt-3 space-y-2 text-[0.68rem]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-ink-muted">Riferimento</span>
                <span className="font-bold text-ink">{order.reference}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-ink-muted">Articoli</span>
                <span className="font-semibold text-ink">{order.items.length} riga{order.items.length === 1 ? "" : "he"}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-ink-muted">Subtotale</span>
                <span className="font-semibold text-ink">{formatPrice(order.subtotal)}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-ink-muted">Consegna</span>
                <span className="font-semibold text-ink">
                  {order.delivery_fee === 0 ? "Offerta" : formatPrice(order.delivery_fee)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-sand pt-2">
                <span className="font-bold text-ink">Totale</span>
                <span className="font-display text-lg text-ink">{formatPrice(order.total)}</span>
              </div>
            </div>

            <div className="mt-3 flex items-start gap-2 rounded-xl bg-ivory px-3 py-2.5 text-[0.65rem] text-ink-soft">
              <CreditCard className="mt-0.5 size-3.5 shrink-0 text-brand-600" />
              <span>
                {PAYMENT_METHOD_LABELS[order.payment_method]}
                <br />
                <span className="text-[0.6rem] text-ink-muted">
                  Stato: {PAYMENT_STATUS[order.payment_status].label}
                  {order.payment_ref ? ` · ${order.payment_ref}` : ""}
                </span>
              </span>
            </div>

            {order.payment_status !== "paid" && order.status !== "cancelled" ? (
              <form action={markOrderPaidAction} className="mt-3">
                <input type="hidden" name="order_id" value={order.id} />
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-forest-500 px-3 py-2 text-[0.65rem] font-bold text-white transition hover:bg-forest-700"
                >
                  <Banknote className="size-3.5" />
                  Segna come pagato
                </button>
              </form>
            ) : null}
          </section>

          <section className="rounded-2xl border border-sand bg-white p-4 shadow-card">
            <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
              <MapPin className="size-4 text-brand-600" />
              Contatti
            </h3>
            <div className="mt-2.5 space-y-1.5 text-[0.68rem] text-ink-soft">
              <p className="font-bold text-ink">{order.customer_name}</p>
              <p>{order.address}</p>
              <p>{order.city}</p>
              {order.email ? (
                <a href={`mailto:${order.email}`} className="flex items-center gap-1.5 transition hover:text-brand-700">
                  <Mail className="size-3.5 text-ink-muted" />
                  {order.email}
                </a>
              ) : null}
              <a href={`tel:${order.phone.replace(/\s/g, "")}`} className="flex items-center gap-1.5 transition hover:text-brand-700">
                <Phone className="size-3.5 text-ink-muted" />
                {order.phone}
              </a>
            </div>
            <p className="mt-2.5 text-[0.6rem] text-ink-muted">Ordine effettuato il {formatDateTime(order.created_at)}</p>
          </section>
        </aside>
      </div>
    </div>
  );
}
