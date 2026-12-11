"use client";

import { useState } from "react";

type SettingsFormState = {
  status: "idle" | "success" | "error";
  message?: string;
};

export function SiteSettingsForm({ email, phone }: { email: string; phone: string }) {
  const [state, setState] = useState<SettingsFormState>({ status: "idle" });
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setState({ status: "idle" });
    const form = e.currentTarget;
    const fd = new FormData(form);
    const payload = {
      email: String(fd.get("contact_email") || ""),
      phone: String(fd.get("contact_phone") || ""),
    };
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string };
      if (!res.ok) {
        setState({ status: "error", message: data.message || "Errore durante il salvataggio." });
      } else {
        setState({ status: "success", message: data.message || "Impostazioni salvate." });
      }
    } catch {
      setState({ status: "error", message: "Errore di rete. Riprova." });
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label className="block text-[0.68rem] font-bold text-ink" htmlFor="contact_email">Email di contatto (sito + notifiche admin)</label>
        <input id="contact_email" name="contact_email" type="email" defaultValue={email} required className="input mt-1.5" />
        <p className="mt-1 text-[0.62rem] text-ink-muted">Questa email verrà mostrata sul sito e riceverà le notifiche automatiche (pagamento/ordini) per l&apos;admin.</p>
      </div>
      <div>
        <label className="block text-[0.68rem] font-bold text-ink" htmlFor="contact_phone">Numero di telefono (sito)</label>
        <input id="contact_phone" name="contact_phone" type="tel" defaultValue={phone} required className="input mt-1.5" />
        <p className="mt-1 text-[0.62rem] text-ink-muted">Questo numero verrà mostrato sul sito (header, footer, contatto, WhatsApp).</p>
      </div>
      {state.message ? (
        <p className={`rounded-lg px-3 py-2 text-[0.7rem] ${state.status === "success" ? "bg-forest-50 text-forest-700" : "bg-rose-50 text-rose-700"}`}>
          {state.message}
        </p>
      ) : null}
      <button type="submit" className="btn-primary !px-5 !py-2.5 text-[0.78rem]" disabled={pending}>
        {pending ? "Salvataggio..." : "Salva impostazioni"}
      </button>
    </form>
  );
}
