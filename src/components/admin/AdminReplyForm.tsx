"use client";

import { useActionState, useEffect, useRef } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { replyOrderMessageAction, type AdminReplyState } from "@/app/admin/actions";

const initialState: AdminReplyState = { status: "idle" };

const TEMPLATES = [
  "Bonjour, merci pour votre message. Je vérifie votre dossier et reviens vers vous rapidement.",
  "Votre commande est bien enregistrée. Voici la procédure sécurisée pour finaliser le paiement :",
  "Votre commande est en préparation. Nous vous confirmons le créneau de livraison dès que possible.",
];

export function AdminReplyForm({ orderId, customerName }: { orderId: number; customerName: string }) {
  const [state, formAction, pending] = useActionState(replyOrderMessageAction, initialState);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (state.status === "success" && textareaRef.current) {
      textareaRef.current.value = "";
      textareaRef.current.focus();
    }
  }, [state.status, state.sentAt]);

  return (
    <form action={formAction} className="rounded-2xl border border-sand bg-white p-4 shadow-card sm:p-5">
      <input type="hidden" name="order_id" value={orderId} />
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-[0.82rem] font-bold text-ink">Répondre à {customerName.split(" ")[0] || "au client"}</h3>
        <span className="text-[0.58rem] text-ink-muted">E-mail + messagerie</span>
      </div>

      <div className="hide-scrollbar mt-2.5 flex gap-1.5 overflow-x-auto">
        {TEMPLATES.map((template, index) => (
          <button
            key={template}
            type="button"
            onClick={() => {
              if (!textareaRef.current) return;
              textareaRef.current.value =
                index === 0 ? template : `${template}\n\n`;
              textareaRef.current.focus();
            }}
            className="shrink-0 rounded-full border border-sand bg-ivory px-2.5 py-1 text-[0.58rem] font-semibold text-ink-soft transition hover:border-brand-300 hover:text-brand-700"
          >
            Modèle {index + 1}
          </button>
        ))}
      </div>

      <label htmlFor="admin-reply" className="sr-only">
        Votre réponse
      </label>
      <textarea
        id="admin-reply"
        ref={textareaRef}
        name="body"
        required
        rows={4}
        maxLength={4000}
        placeholder="Écrivez votre réponse au client…"
        className="field mt-3 resize-y text-[0.78rem]"
      />

      {state.message ? (
        <p
          className={`mt-2 flex items-start gap-1.5 rounded-lg p-2.5 text-[0.65rem] ${
            state.status === "success" ? "bg-forest-50 text-forest-700" : "bg-rose-50 text-rose-700"
          }`}
        >
          {state.status === "success" ? <CheckCircle2 className="mt-0.5 size-3.5 shrink-0" /> : null}
          {state.message}
        </p>
      ) : null}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-[0.58rem] leading-relaxed text-ink-muted">
          La réponse est ajoutée à la conversation et envoyée par e-mail au client.
        </p>
        <button type="submit" disabled={pending} className="btn-primary !px-4 !py-2.5 text-xs">
          {pending ? <Loader2 className="size-3.5 animate-spin" /> : <Send className="size-3.5" />}
          {pending ? "Envoi…" : "Envoyer la réponse"}
        </button>
      </div>
    </form>
  );
}
