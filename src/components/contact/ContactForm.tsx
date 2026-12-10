"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, Mail, MessageCircle, Send } from "lucide-react";
import { SITE } from "@/lib/constants";

const SUBJECTS = [
  "Conseil pour choisir mon bois",
  "Question sur une commande",
  "Consegna & délais",
  "Devis professionnel / gros volume",
  "Indietro ou échange",
  "Autre demande",
];

type FormState = {
  name: string;
  contact: string;
  subject: string;
  message: string;
};

const initialForm: FormState = {
  name: "",
  contact: "",
  subject: SUBJECTS[0],
  message: "",
};

export function ContactForm() {
  const [form, setForm] = useState<FormState>(initialForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setSent(false);
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function messageBody() {
    return [
      `Bonjour Bois & Flamme,`,
      "",
      form.message.trim(),
      "",
      `— ${form.name.trim()}`,
      form.contact.trim() ? `Contatto : ${form.contact.trim()}` : "",
    ]
      .filter((line) => line !== null)
      .join("\n");
  }

  function validate() {
    const next: Record<string, string> = {};
    if (form.name.trim().length < 2) next.name = "Indiquez votre nom.";
    if (form.contact.trim().length < 6) next.contact = "Un téléphone ou un e-mail nous permet de vous répondre.";
    if (form.message.trim().length < 10) next.message = "Décrivez votre demande en quelques mots.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validate()) return;
    const text = `${form.subject}\n\n${messageBody()}`;
    window.open(
      `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer",
    );
    setSent(true);
  }

  const mailtoHref = `mailto:${SITE.email}?subject=${encodeURIComponent(
    form.subject || "Demande depuis le site",
  )}&body=${encodeURIComponent(messageBody())}`;

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl border border-sand bg-white p-5 shadow-card sm:p-6">
      <div>
        <p className="eyebrow">Écrivez-nous</p>
        <h2 className="mt-1.5 font-display text-[1.65rem] leading-tight text-ink">
          Parlons de votre feu.
        </h2>
        <p className="mt-1.5 text-[0.75rem] leading-relaxed text-ink-soft">
          Remplissez ce formulaire : il prépare votre message. Vous choisissez ensuite de l’envoyer
          par WhatsApp ou par e-mail.
        </p>
      </div>

      <div className="mt-5 grid gap-3.5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="mb-1.5 block text-[0.7rem] font-semibold text-ink-soft">
            Votre nom <span className="text-brand-600">*</span>
          </label>
          <input
            id="contact-name"
            value={form.name}
            onChange={(event) => update("name", event.target.value)}
            placeholder="Camille Laurent"
            autoComplete="name"
            className="field"
          />
          {errors.name ? <p className="mt-1 text-[0.65rem] text-rose-600">{errors.name}</p> : null}
        </div>
        <div>
          <label htmlFor="contact-detail" className="mb-1.5 block text-[0.7rem] font-semibold text-ink-soft">
            Telefono ou e-mail <span className="text-brand-600">*</span>
          </label>
          <input
            id="contact-detail"
            value={form.contact}
            onChange={(event) => update("contact", event.target.value)}
            placeholder="+33 6 12 34 56 78"
            autoComplete="tel"
            className="field"
          />
          {errors.contact ? <p className="mt-1 text-[0.65rem] text-rose-600">{errors.contact}</p> : null}
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="contact-subject" className="mb-1.5 block text-[0.7rem] font-semibold text-ink-soft">
            Oggetto
          </label>
          <select
            id="contact-subject"
            value={form.subject}
            onChange={(event) => update("subject", event.target.value)}
            className="field cursor-pointer"
          >
            {SUBJECTS.map((subject) => (
              <option key={subject} value={subject}>
                {subject}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="contact-message" className="mb-1.5 block text-[0.7rem] font-semibold text-ink-soft">
            Il tuo messaggio <span className="text-brand-600">*</span>
          </label>
          <textarea
            id="contact-message"
            rows={5}
            value={form.message}
            onChange={(event) => update("message", event.target.value)}
            placeholder="Bonjour, je chauffe un salon de 35 m² avec un poêle à bois et je cherche une palette de bûches sèches…"
            className="field resize-none"
          />
          {errors.message ? <p className="mt-1 text-[0.65rem] text-rose-600">{errors.message}</p> : null}
        </div>
      </div>

      {sent ? (
        <p className="mt-4 flex items-start gap-2 rounded-xl border border-forest-500/20 bg-forest-50 p-3.5 text-[0.72rem] text-forest-700">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
          Il tuo messaggio est prêt. Si WhatsApp ne s’est pas ouvert, utilisez le bouton e-mail
          ci-dessous.
        </p>
      ) : null}

      <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
        <button type="submit" className="btn-primary flex-1 !py-3">
          <MessageCircle className="size-4" />
          Invia sur WhatsApp
        </button>
        <a href={mailtoHref} className="btn-secondary flex-1 !py-3">
          <Mail className="size-4 text-brand-600" />
          Invia par e-mail
        </a>
      </div>

      <p className="mt-3 flex items-center justify-center gap-1.5 text-[0.62rem] text-ink-muted">
        <Send className="size-3" />
        Réponse sous 1 jour ouvré · {SITE.hours}
      </p>
      {!sent && Object.keys(errors).length > 0 ? (
        <p className="mt-2 flex items-center justify-center gap-1.5 text-[0.62rem] text-rose-600">
          <AlertCircle className="size-3" />
          Vérifiez les champs signalés.
        </p>
      ) : null}
    </form>
  );
}
