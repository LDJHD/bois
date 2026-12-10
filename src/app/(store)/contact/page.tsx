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

export const metadata: Metadata = {
  title: "Nous contacter",
  description:
    "Contattoez l’équipe Bois & Flamme à Paris : conseil bois, suivi de commande, livraison et devis professionnels. Telefono, WhatsApp et e-mail.",
};

const channels = [
  {
    icon: MessageCircle,
    title: "WhatsApp",
    text: "Le plus rapide pour un conseil ou une photo de votre installation.",
    action: "Ouvrir WhatsApp",
    href: `https://wa.me/${SITE.whatsapp}`,
    accent: true,
  },
  {
    icon: Phone,
    title: "Telefono",
    text: "Un humain répond pendant les heures d’ouverture.",
    action: SITE.phone,
    href: `tel:${SITE.phoneHref}`,
  },
  {
    icon: Mail,
    title: "E-mail",
    text: "Pour les devis, factures et demandes détaillées.",
    action: SITE.email,
    href: `mailto:${SITE.email}`,
  },
];

export default function ContattoPage() {
  return (
    <>
      <div className="border-b border-sand bg-cream/35">
        <div className="container-page flex items-center gap-1.5 py-4 text-[0.68rem] font-medium text-ink-muted">
          <Link href="/" className="transition hover:text-brand-700">
            Home
          </Link>
          <ChevronRight className="size-3" />
          <span className="text-ink">Contatto</span>
        </div>
      </div>

      <section className="relative overflow-hidden">
        <div className="grain pointer-events-none absolute inset-0 opacity-40" />
        <div className="pointer-events-none absolute -left-32 top-10 size-80 rounded-full bg-brand-100/60 blur-3xl" />
        <div className="container-page relative py-9 lg:py-14">
          <div className="max-w-3xl">
            <p className="eyebrow">Assistenza clienti · Paris</p>
            <h1 className="mt-3 text-balance font-display text-[2.6rem] leading-[0.98] tracking-[-0.045em] sm:text-[3.5rem]">
              Une question ?
              <span className="italic text-brand-600"> Parlons feu.</span>
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-[0.95rem]">
              Conseil pour choisir votre bois, suivi de commande, demande de devis ou simple
              curiosité : notre équipe vous répond avec plaisir. Sans robot, sans file d’attente.
            </p>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {channels.map((channel) => (
              <a
                key={channel.title}
                href={channel.href}
                target={channel.href.startsWith("http") ? "_blank" : undefined}
                rel={channel.href.startsWith("http") ? "noreferrer" : undefined}
                className={`group rounded-2xl border p-5 shadow-card transition hover:-translate-y-0.5 ${
                  channel.accent
                    ? "border-forest-500/20 bg-forest-500 text-white hover:bg-forest-700"
                    : "border-sand bg-white hover:border-brand-300"
                }`}
              >
                <span
                  className={`grid size-10 place-items-center rounded-full ${
                    channel.accent ? "bg-white/15 text-white" : "bg-brand-50 text-brand-700"
                  }`}
                >
                  <channel.icon className="size-5" />
                </span>
                <h2 className={`mt-4 text-[0.88rem] font-bold ${channel.accent ? "text-white" : "text-ink"}`}>
                  {channel.title}
                </h2>
                <p className={`mt-1 text-[0.7rem] leading-relaxed ${channel.accent ? "text-white/80" : "text-ink-soft"}`}>
                  {channel.text}
                </p>
                <span
                  className={`mt-4 inline-flex items-center gap-1.5 text-[0.72rem] font-bold transition group-hover:gap-2.5 ${
                    channel.accent ? "text-white" : "text-brand-700"
                  }`}
                >
                  {channel.action}
                  <ArrowRight className="size-3.5" />
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page pb-12 lg:pb-16">
        <div className="grid items-start gap-5 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8">
          <ContactForm />

          <div className="space-y-4">
            <section className="rounded-2xl border border-sand bg-white p-5 shadow-card">
              <h2 className="font-display text-[1.4rem] leading-tight text-ink">L’atelier</h2>
              <p className="mt-1.5 text-[0.74rem] leading-relaxed text-ink-soft">
                Venez voir et toucher le bois avant de commander. Nous vous recevons sur
                rendez-vous pour vous conseiller.
              </p>

              <ul className="mt-4 space-y-3 text-[0.76rem]">
                <li className="flex items-start gap-3">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700">
                    <MapPin className="size-4" />
                  </span>
                  <div>
                    <p className="font-bold text-ink">{SITE.address}</p>
                    <p className="text-[0.66rem] text-ink-muted">12 rue des Artisans, 75011 Paris</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700">
                    <Clock className="size-4" />
                  </span>
                  <div>
                    <p className="font-bold text-ink">{SITE.hours}</p>
                    <p className="text-[0.66rem] text-ink-muted">Dimanche fermé · WhatsApp 7j/7</p>
                  </div>
                </li>
              </ul>

              <div className="relative mt-5 overflow-hidden rounded-xl border border-sand bg-cream">
                <div className="grain absolute inset-0 opacity-60" />
                <div className="relative flex min-h-[11rem] flex-col items-center justify-center p-5 text-center">
                  <span className="grid size-11 place-items-center rounded-full bg-white text-brand-700 shadow-sm">
                    <Navigation className="size-5" />
                  </span>
                  <p className="mt-3 font-display text-xl text-ink">Paris 75011 — France</p>
                  <p className="mt-1 max-w-[14rem] text-[0.66rem] leading-relaxed text-ink-muted">
                    Repère : au cœur du 11e arrondissement. Appelez-nous, nous vous guidons.
                  </p>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Paris France 75011")}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-secondary mt-3 !px-3.5 !py-2 text-[0.66rem]"
                  >
                    Ouvrir dans Maps
                    <ArrowRight className="size-3" />
                  </a>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-sand bg-cream/50 p-5">
              <div className="flex items-center gap-2">
                <Truck className="size-4 text-brand-700" />
                <h2 className="text-[0.8rem] font-bold text-ink">Vous cherchez une livraison ?</h2>
              </div>
              <p className="mt-2 text-[0.72rem] leading-relaxed text-ink-soft">
                Tarifs, délais et politique de retour sont détaillés sur notre page livraison.
              </p>
              <Link href="/livraison" className="mt-3 inline-flex items-center gap-1.5 text-[0.74rem] font-bold text-brand-700 transition hover:text-brand-800">
                Voir les zones et tarifs
                <ArrowRight className="size-3.5" />
              </Link>
            </section>
          </div>
        </div>
      </section>
    </>
  );
}
