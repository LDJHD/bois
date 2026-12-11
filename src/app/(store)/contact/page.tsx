import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ChevronRight,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Truck,
} from "lucide-react";
import { ContactForm } from "@/components/contact/ContactForm";
import { SITE } from "@/lib/constants";
import { getSiteSettings, toSiteConfig } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Contatti",
  description:
    "Contatta il team Legna & Fiamma: consulenza sulla legna, assistenza ordine, consegna e preventivi. Telefono, WhatsApp ed e-mail.",
};

export default async function ContactPage() {
  const site = toSiteConfig(await getSiteSettings());
  const channels = [
    {
      icon: MessageCircle,
      title: "WhatsApp",
      text: "Il modo più rapido per un consiglio o una foto della tua installazione.",
      action: "Apri WhatsApp",
      href: `https://wa.me/${site.whatsapp}`,
      accent: true,
    },
    {
      icon: Phone,
      title: "Telefono",
      text: "Una persona reale risponde durante gli orari di apertura.",
      action: site.phone,
      href: `tel:${site.phoneHref}`,
    },
    {
      icon: Mail,
      title: "E-mail",
      text: "Per preventivi, fatture e richieste dettagliate.",
      action: site.email,
      href: `mailto:${site.email}`,
    },
  ];

  return (
    <>
      <div className="border-b border-sand bg-cream/35">
        <div className="container-page flex items-center gap-1.5 py-4 text-[0.68rem] font-medium text-ink-muted">
          <Link href="/" className="transition hover:text-brand-700">Home</Link>
          <ChevronRight className="size-3" />
          <span className="text-ink">Contatto</span>
        </div>
      </div>

      <section className="relative overflow-hidden">
        <div className="grain pointer-events-none absolute inset-0 opacity-40" />
        <div className="pointer-events-none absolute -left-32 top-10 size-80 rounded-full bg-brand-100/60 blur-3xl" />
        <div className="container-page relative py-9 lg:py-14">
          <div className="max-w-3xl">
            <p className="eyebrow">Assistenza clienti</p>
            <h1 className="mt-3 text-balance font-display text-[2.6rem] leading-[0.98] tracking-[-0.045em] sm:text-[3.5rem]">
              Una domanda?
              <span className="italic text-brand-600"> Parliamone.</span>
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-[0.95rem]">
              Consiglio per scegliere la tua legna, assistenza ordine, richiesta di preventivo o semplice curiosità:
              il nostro team ti risponde con piacere. Nessun robot, nessuna attesa inutile.
            </p>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {channels.map((channel) => (
              <a
                key={channel.title}
                href={channel.href}
                target={channel.href.startsWith("http") ? "_blank" : undefined}
                rel={channel.href.startsWith("http") ? "noreferrer" : undefined}
                className={`group rounded-[1.75rem] border p-5 transition hover:-translate-y-0.5 hover:shadow-soft ${channel.accent ? "border-brand-200 bg-brand-50/60" : "border-sand bg-white"}`}
              >
                <span className={`grid size-11 place-items-center rounded-2xl ${channel.accent ? "bg-brand-600 text-white" : "bg-ivory text-brand-700"}`}>
                  <channel.icon className="size-5" />
                </span>
                <p className="mt-4 font-display text-2xl text-ink">{channel.title}</p>
                <p className="mt-2 text-[0.78rem] leading-relaxed text-ink-soft">{channel.text}</p>
                <span className="mt-4 inline-flex items-center gap-2 text-[0.72rem] font-bold text-brand-700">
                  {channel.action}
                  <ArrowRight className="size-3.5 transition group-hover:translate-x-1" />
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page pb-14 lg:pb-20">
        <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
          <div className="space-y-4">
            <div className="rounded-[2rem] border border-sand bg-white p-6 shadow-card sm:p-7">
              <p className="eyebrow">Informazioni utili</p>
              <div className="mt-5 space-y-4">
                <div className="flex gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-ivory text-brand-700"><MapPin className="size-4" /></span>
                  <div>
                    <p className="text-[0.68rem] font-bold uppercase tracking-[0.12em] text-ink-muted">Indirizzo</p>
                    <p className="mt-1 text-[0.84rem] font-semibold text-ink">{SITE.address}</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-ivory text-brand-700"><Clock className="size-4" /></span>
                  <div>
                    <p className="text-[0.68rem] font-bold uppercase tracking-[0.12em] text-ink-muted">Orari</p>
                    <p className="mt-1 text-[0.84rem] font-semibold text-ink">{SITE.hours}</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-ivory text-brand-700"><Truck className="size-4" /></span>
                  <div>
                    <p className="text-[0.68rem] font-bold uppercase tracking-[0.12em] text-ink-muted">Consegna</p>
                    <p className="mt-1 text-[0.84rem] font-semibold text-ink">Italia ed Europa, costo calcolato in base alla destinazione.</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-ivory text-brand-700"><Navigation className="size-4" /></span>
                  <div>
                    <p className="text-[0.68rem] font-bold uppercase tracking-[0.12em] text-ink-muted">Telefono</p>
                    <a href={`tel:${site.phoneHref}`} className="mt-1 block text-[0.84rem] font-semibold text-ink hover:text-brand-700">{site.phone}</a>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-[2rem] border border-brand-100 bg-brand-50/50 p-6">
              <p className="font-display text-2xl text-ink">Risposta rapida</p>
              <p className="mt-2 text-[0.8rem] leading-relaxed text-ink-soft">
                Per una richiesta urgente (consegna, disponibilità, ordine), WhatsApp è il canale più veloce.
              </p>
              <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noreferrer" className="btn-primary mt-4">
                Contattaci su WhatsApp
                <ArrowRight className="size-4" />
              </a>
            </div>
          </div>

          <ContactForm />
        </div>
      </section>
    </>
  );
}
