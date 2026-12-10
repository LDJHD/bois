"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCheck,
  Headset,
  Loader2,
  LockKeyhole,
  MessageSquareText,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { Order, OrderMessage } from "@/lib/types";
import { cn, getInitials } from "@/lib/utils";

const QUICK_REPLIES = [
  "Je souhaite finaliser mon paiement.",
  "Quel est le délai de livraison ?",
  "Puis-je modifier mon adresse ?",
  "Comment suivre ma commande ?",
];

function timeLabel(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

type ChatOrder = Pick<
  Order,
  "reference" | "customer_name" | "city" | "total" | "payment_status" | "payment_issue" | "created_at"
>;

export function OrderChat({
  order,
  initialMessages,
}: {
  order: ChatOrder;
  initialMessages: OrderMessage[];
}) {
  const [messages, setMessages] = useState<OrderMessage[]>(initialMessages);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);

  useEffect(() => {
    const bottom = bottomRef.current;
    if (!bottom) return;
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    bottom.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length]);

  useEffect(() => {
    let cancelled = false;
    async function poll() {
      try {
        setRefreshing(true);
        const response = await fetch(`/api/messages?reference=${encodeURIComponent(order.reference)}`, {
          cache: "no-store",
        });
        if (!response.ok) return;
        const data = (await response.json()) as { messages?: OrderMessage[] };
        if (!cancelled && Array.isArray(data.messages)) {
          setMessages(data.messages);
        }
      } catch {
        // Silencieux : la messagerie reste utilisable avec les messages déjà chargés.
      } finally {
        if (!cancelled) setRefreshing(false);
      }
    }
    const timer = window.setInterval(poll, 20_000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [order.reference]);

  async function send(body: string) {
    const value = body.trim();
    if (!value || sending) return;
    setSending(true);
    setError(null);
    const tempId = -Date.now();
    const optimistic: OrderMessage = {
      id: tempId,
      order_id: 0,
      sender: "client",
      author_name: order.customer_name,
      body: value,
      is_read: false,
      created_at: new Date().toISOString(),
    };
    setMessages((current) => [...current, optimistic]);
    setText("");
    try {
      const response = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reference: order.reference, body: value }),
      });
      const data = (await response.json().catch(() => ({}))) as { message?: OrderMessage | string };
      if (!response.ok) {
        throw new Error(typeof data.message === "string" ? data.message : "Impossible d’envoyer le message.");
      }
      const saved = data.message as OrderMessage;
      setMessages((current) => current.map((item) => (item.id === tempId ? saved : item)));
    } catch (caught) {
      setMessages((current) => current.filter((item) => item.id !== tempId));
      setText(value);
      setError(caught instanceof Error ? caught.message : "Impossible d’envoyer le message.");
    } finally {
      setSending(false);
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void send(text);
  }

  const statusBanner = order.payment_issue
    ? {
        tone: "border-amber-200 bg-amber-50 text-amber-900",
        icon: AlertCircle,
        title: "Paiement en cours de finalisation",
        text: "Votre commande est bien enregistrée. Un conseiller suit votre dossier et vous répond ici avec la procédure sécurisée.",
      }
    : order.payment_status === "paid"
      ? {
          tone: "border-forest-500/20 bg-forest-50 text-forest-700",
          icon: ShieldCheck,
          title: "Paiement confirmé",
          text: "Merci ! Votre commande est en préparation. Cette messagerie reste ouverte pour toute question.",
        }
      : {
          tone: "border-sky-200 bg-sky-50 text-sky-900",
          icon: MessageSquareText,
          title: "Commande enregistrée",
          text: "Notre équipe peut répondre à vos questions sur la livraison, le paiement ou le contenu de votre commande.",
        };

  const StatusIcon = statusBanner.icon;

  return (
    <div className="overflow-hidden rounded-2xl border border-sand bg-white shadow-card">
      <div className="flex items-center gap-3 border-b border-sand bg-ivory/60 px-4 py-3.5 sm:px-5">
        <span className="relative grid size-10 shrink-0 place-items-center rounded-full bg-ink text-white">
          <Headset className="size-4.5" />
          <span className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-white bg-forest-500" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[0.82rem] font-bold text-ink">Messagerie Bois &amp; Flamme</p>
          <p className="flex items-center gap-1 text-[0.62rem] text-ink-muted">
            <LockKeyhole className="size-2.5" />
            Échange sécurisé · réponse sous 24 h ouvrées
          </p>
        </div>
        <span className="flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[0.58rem] font-bold text-ink-muted ring-1 ring-sand">
          {refreshing ? (
            <Loader2 className="size-3 animate-spin text-brand-600" />
          ) : (
            <span className="size-1.5 rounded-full bg-forest-500" />
          )}
          En ligne
        </span>
      </div>

      <div className={cn("flex items-start gap-2.5 border-b px-4 py-3 text-[0.7rem] sm:px-5", statusBanner.tone)}>
        <StatusIcon className="mt-0.5 size-4 shrink-0" />
        <p>
          <strong>{statusBanner.title}.</strong> {statusBanner.text}
        </p>
      </div>

      <div className="max-h-[28rem] min-h-[18rem] space-y-3 overflow-y-auto bg-[radial-gradient(circle_at_top,rgba(249,115,22,0.05),transparent_55%)] p-4 sm:p-5">
        {messages.length === 0 ? (
          <div className="flex h-full min-h-[16rem] flex-col items-center justify-center text-center">
            <span className="grid size-12 place-items-center rounded-full bg-brand-50 text-brand-700">
              <Sparkles className="size-5" />
            </span>
            <p className="mt-3 text-[0.85rem] font-bold text-ink">Dites-nous comment nous pouvons vous aider.</p>
            <p className="mt-1 max-w-sm text-[0.7rem] leading-relaxed text-ink-muted">
              Un membre de l’équipe lit chaque message. Vous pouvez aussi choisir une question rapide ci-dessous.
            </p>
          </div>
        ) : null}

        {messages.map((message) => {
          if (message.sender === "system") {
            return (
              <div
                key={message.id}
                className="mx-auto flex max-w-[95%] items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-[0.72rem] leading-relaxed text-amber-900"
              >
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-amber-700" />
                <div>
                  <p className="font-bold">{message.author_name || "Service Bois & Flamme"}</p>
                  <p className="mt-1 whitespace-pre-line">{message.body}</p>
                  <p className="mt-1.5 text-[0.58rem] text-amber-700/80">{timeLabel(message.created_at)}</p>
                </div>
              </div>
            );
          }

          const mine = message.sender === "client";
          return (
            <div key={message.id} className={cn("flex items-end gap-2", mine ? "flex-row-reverse" : "flex-row")}>
              <span
                className={cn(
                  "grid size-7 shrink-0 place-items-center rounded-full text-[0.52rem] font-extrabold text-white",
                  mine ? "bg-brand-600" : "bg-ink",
                )}
                aria-hidden="true"
              >
                {mine ? getInitials(order.customer_name) : "BF"}
              </span>
              <div className={cn("max-w-[82%] sm:max-w-[75%]", mine ? "text-right" : "text-left")}>
                <div
                  className={cn(
                    "inline-block rounded-2xl px-3.5 py-2.5 text-left text-[0.78rem] leading-relaxed shadow-sm",
                    mine
                      ? "rounded-br-md bg-gradient-to-br from-brand-600 to-brand-700 text-white"
                      : "rounded-bl-md border border-sand bg-white text-ink-soft",
                  )}
                >
                  {!mine ? (
                    <p className="mb-0.5 text-[0.58rem] font-bold uppercase tracking-wide text-brand-700">
                      {message.author_name || "Équipe Bois & Flamme"}
                    </p>
                  ) : null}
                  <p className="whitespace-pre-line">{message.body}</p>
                </div>
                <p className={cn("mt-1 flex items-center gap-1 text-[0.55rem] text-ink-muted", mine ? "justify-end" : "justify-start")}>
                  {timeLabel(message.created_at)}
                  {mine ? <CheckCheck className={cn("size-3", message.is_read ? "text-forest-500" : "text-ink-muted")} /> : null}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      <div className="border-t border-sand bg-white p-3.5 sm:p-4">
        <div className="hide-scrollbar mb-2.5 flex gap-1.5 overflow-x-auto">
          {QUICK_REPLIES.map((reply) => (
            <button
              key={reply}
              type="button"
              onClick={() => setText(reply)}
              className="shrink-0 rounded-full border border-sand bg-ivory px-3 py-1.5 text-[0.62rem] font-semibold text-ink-soft transition hover:border-brand-300 hover:text-brand-700"
            >
              {reply}
            </button>
          ))}
        </div>

        {error ? (
          <p className="mb-2 flex items-start gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[0.65rem] text-rose-700">
            <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
            {error}
          </p>
        ) : null}

        <form onSubmit={handleSubmit} className="flex items-end gap-2">
          <label htmlFor="chat-message" className="sr-only">
            Votre message
          </label>
          <textarea
            id="chat-message"
            rows={1}
            value={text}
            maxLength={2000}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                void send(text);
              }
            }}
            placeholder="Écrivez votre message…"
            className="field min-h-[2.85rem] max-h-32 flex-1 resize-none !py-2.5 text-[0.8rem]"
          />
          <button
            type="submit"
            disabled={sending || !text.trim()}
            className="grid size-11 shrink-0 place-items-center rounded-full bg-ink text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Envoyer le message"
          >
            {sending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
          </button>
        </form>
        <p className="mt-2 text-center text-[0.56rem] text-ink-muted">
          Ne partagez jamais vos coordonnées bancaires dans la messagerie. Notre équipe ne les demande jamais.
        </p>
      </div>
    </div>
  );
}
