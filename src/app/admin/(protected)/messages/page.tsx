import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCheck,
  Inbox,
  MessageSquareText,
  ShieldAlert,
} from "lucide-react";
import { getAdminConversations, getUnreadAdminMessagesCount } from "@/lib/messages";
import { PAYMENT_STATUS } from "@/lib/constants";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Messaggi clienti",
};

function whenLabel(value: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  const now = new Date();
  const sameDay = date.toDateString() === now.toDateString();
  return new Intl.DateTimeFormat("it-IT", {
    day: "2-digit",
    month: "short",
    ...(sameDay ? { hour: "2-digit", minute: "2-digit" } : {}),
  }).format(date);
}

export default async function AdminMessagesPage() {
  const [conversations, unread] = await Promise.all([
    getAdminConversations(),
    getUnreadAdminMessagesCount(),
  ]);

  const issues = conversations.filter((conversation) => conversation.payment_issue).length;

  return (
    <div className="space-y-5">
      <div>
        <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-brand-700">Assistenza clienti</p>
        <h2 className="mt-1 font-display text-[2rem] leading-none tracking-[-0.03em] text-ink sm:text-[2.5rem]">
          Messaggi clienti
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-ink-soft">
          Tutte le conversazioni legate agli ordini, inclusi i casi di pagamento da completare.
          Rispondi direttamente qui: il cliente riceverà il tuo messaggio sul sito e via e-mail.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-sand bg-white p-4 shadow-card">
          <p className="flex items-center gap-1.5 text-[0.6rem] font-bold uppercase tracking-[0.12em] text-ink-muted">
            <MessageSquareText className="size-3.5 text-brand-600" />
            Conversazioni
          </p>
          <p className="mt-1.5 font-display text-2xl leading-none text-ink">{conversations.length}</p>
        </div>
        <div className={`rounded-2xl border p-4 shadow-card ${unread > 0 ? "border-amber-200 bg-amber-50" : "border-sand bg-white"}`}>
          <p className="flex items-center gap-1.5 text-[0.6rem] font-bold uppercase tracking-[0.12em] text-ink-muted">
            <Inbox className="size-3.5 text-amber-600" />
            Messaggi non letti
          </p>
          <p className={`mt-1.5 font-display text-2xl leading-none ${unread > 0 ? "text-amber-800" : "text-ink"}`}>
            {unread}
          </p>
        </div>
        <div className={`rounded-2xl border p-4 shadow-card ${issues > 0 ? "border-rose-200 bg-rose-50" : "border-sand bg-white"}`}>
          <p className="flex items-center gap-1.5 text-[0.6rem] font-bold uppercase tracking-[0.12em] text-ink-muted">
            <ShieldAlert className="size-3.5 text-rose-600" />
            Pagamenti da completare
          </p>
          <p className={`mt-1.5 font-display text-2xl leading-none ${issues > 0 ? "text-rose-700" : "text-ink"}`}>
            {issues}
          </p>
        </div>
      </div>

      {conversations.length === 0 ? (
        <div className="rounded-2xl border border-sand bg-white p-10 text-center shadow-card">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-cream text-brand-700">
            <Inbox className="size-5" />
          </span>
          <h3 className="mt-3 font-display text-xl text-ink">Nessuna conversazione per il momento.</h3>
          <p className="mx-auto mt-1.5 max-w-md text-[0.78rem] leading-relaxed text-ink-soft">
            Le conversazioni appariranno qui quando un cliente scrive dalla sua messaggistica o quando un pagamento
            richiede un intervento del team.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-sand bg-white shadow-card">
          <div className="hidden grid-cols-[1.2fr_1fr_0.7fr_0.55fr_auto] gap-3 border-b border-sand bg-ivory/60 px-4 py-2.5 text-[0.56rem] font-bold uppercase tracking-[0.12em] text-ink-muted lg:grid">
            <span>Cliente / ordine</span>
            <span>Ultimo messaggio</span>
            <span>Pagamento</span>
            <span className="text-right">Importo</span>
            <span className="w-16 text-right">Azione</span>
          </div>

          <ul className="divide-y divide-sand/70">
            {conversations.map((conversation) => (
              <li key={conversation.order_id}>
                <Link
                  href={`/admin/messages/${conversation.order_id}`}
                  className="group grid gap-2 px-4 py-3.5 transition hover:bg-ivory/70 lg:grid-cols-[1.2fr_1fr_0.7fr_0.55fr_auto] lg:items-center lg:gap-3"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="relative grid size-9 shrink-0 place-items-center rounded-full bg-ink text-[0.58rem] font-extrabold text-white">
                      {conversation.customer_name
                        .split(" ")
                        .filter(Boolean)
                        .slice(0, 2)
                        .map((part) => part[0])
                        .join("")
                        .toUpperCase()}
                      {conversation.unread_count > 0 ? (
                        <span className="absolute -right-1 -top-1 grid min-w-[1.05rem] place-items-center rounded-full border-2 border-white bg-brand-500 px-1 text-[0.5rem] font-extrabold text-white">
                          {conversation.unread_count}
                        </span>
                      ) : null}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[0.78rem] font-bold text-ink">{conversation.customer_name}</p>
                      <p className="truncate text-[0.62rem] text-ink-muted">
                        {conversation.reference} · {conversation.city}
                      </p>
                    </div>
                  </div>

                  <div className="min-w-0">
                    <p className="line-clamp-1 text-[0.7rem] text-ink-soft">
                      {conversation.last_message ? (
                        <>
                          {conversation.last_sender === "admin" ? (
                            <span className="font-semibold text-brand-700">Tu: </span>
                          ) : conversation.last_sender === "system" ? (
                            <span className="font-semibold text-amber-700">Sistema: </span>
                          ) : null}
                          {conversation.last_message}
                        </>
                      ) : (
                        <span className="italic text-ink-muted">Nessun messaggio</span>
                      )}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 text-[0.58rem] text-ink-muted">
                      {conversation.last_sender === "admin" ? <CheckCheck className="size-3 text-forest-500" /> : null}
                      {whenLabel(conversation.last_message_at)}
                      {conversation.unread_count > 0 ? (
                        <span className="ml-1 rounded-full bg-brand-50 px-1.5 py-0.5 text-[0.52rem] font-bold text-brand-800">
                          {conversation.unread_count} non lett{conversation.unread_count === 1 ? "o" : "i"}
                        </span>
                      ) : null}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className={`inline-flex rounded-full px-2 py-0.5 text-[0.54rem] font-bold ring-1 ${PAYMENT_STATUS[conversation.payment_status].badge}`}>
                      {PAYMENT_STATUS[conversation.payment_status].label}
                    </span>
                    {conversation.payment_issue ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[0.54rem] font-bold text-rose-700 ring-1 ring-rose-200">
                        <AlertCircle className="size-2.5" />
                        Da completare
                      </span>
                    ) : null}
                  </div>

                  <p className="text-[0.74rem] font-bold text-ink lg:text-right">{formatPrice(conversation.total)}</p>

                  <span className="inline-flex items-center gap-1 text-[0.62rem] font-bold text-brand-700 lg:justify-end">
                    Apri
                    <ArrowRight className="size-3 transition group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
