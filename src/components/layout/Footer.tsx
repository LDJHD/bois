import Link from "next/link";
import {
  ArrowUpRight,
  Clock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { LanguageSwitcher } from "@/components/i18n/LanguageSwitcher";
import { NewsletterForm } from "@/components/layout/NewsletterForm";
import { MIN_ORDER_TOTAL, SITE } from "@/lib/constants";

const shopLinks = [
  { href: "/boutique", label: "Tout le catalogue" },
  { href: "/boutique?categorie=buches", label: "Bûches de bois" },
  { href: "/boutique?categorie=granules", label: "Granulés & pellets" },
  { href: "/boutique?categorie=charbon", label: "Charbon de bois" },
  { href: "/boutique?categorie=allume-feu", label: "Allume-feu" },
  { href: "/boutique?categorie=accessoires", label: "Poêles & accessoires" },
];

const houseLinks = [
  { href: "/a-propos", label: "Notre maison" },
  { href: "/livraison", label: "Livraison & retours" },
  { href: "/faq", label: "Questions fréquentes" },
  { href: "/contact", label: "Nous contacter" },
  { href: "/suivi", label: "Suivre une commande" },
  { href: "/admin/login", label: "Espace administrateur" },
];

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-ink text-stone-300">
      <div className="grain absolute inset-0 opacity-40" />
      <div className="absolute -left-24 top-0 size-80 rounded-full bg-brand-600/10 blur-3xl" />
      <div className="absolute -right-24 bottom-0 size-80 rounded-full bg-brand-500/10 blur-3xl" />

      <div className="container-page relative">
        <div className="grid gap-10 border-b border-white/10 py-12 lg:grid-cols-[1.15fr_1fr_1fr_1.2fr] lg:gap-12 lg:py-16">
          <div>
            <Logo light />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-stone-400">
              Des bois sélectionnés avec soin, séchés lentement et livrés rapidement. Pour des
              flambées généreuses, propres et sans mauvaise surprise.
            </p>
            <div className="mt-6 flex gap-2">
              <a
                href={SITE.facebook}
                target="_blank"
                rel="noreferrer"
                className="grid size-9 place-items-center rounded-full border border-white/10 bg-white/5 transition hover:border-brand-500/50 hover:bg-brand-600 hover:text-white"
                aria-label="Facebook"
              >
                <FacebookIcon className="size-4" />
              </a>
              <a
                href={SITE.instagram}
                target="_blank"
                rel="noreferrer"
                className="grid size-9 place-items-center rounded-full border border-white/10 bg-white/5 transition hover:border-brand-500/50 hover:bg-brand-600 hover:text-white"
                aria-label="Instagram"
              >
                <InstagramIcon className="size-4" />
              </a>
              <a
                href={`https://wa.me/${SITE.whatsapp}`}
                target="_blank"
                rel="noreferrer"
                className="grid size-9 place-items-center rounded-full border border-white/10 bg-white/5 transition hover:border-brand-500/50 hover:bg-brand-600 hover:text-white"
                aria-label="WhatsApp"
              >
                <Smartphone className="size-4" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-[0.68rem] font-bold uppercase tracking-[0.2em] text-brand-300">Boutique</h3>
            <ul className="mt-5 space-y-3">
              {shopLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-1 text-sm text-stone-400 transition hover:text-white"
                  >
                    {link.label}
                    <ArrowUpRight className="size-3 -translate-x-1 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[0.68rem] font-bold uppercase tracking-[0.2em] text-brand-300">La maison</h3>
            <ul className="mt-5 space-y-3">
              {houseLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-1 text-sm text-stone-400 transition hover:text-white"
                  >
                    {link.label}
                    <ArrowUpRight className="size-3 -translate-x-1 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[0.68rem] font-bold uppercase tracking-[0.2em] text-brand-300">Parlons feu</h3>
            <ul className="mt-5 space-y-3 text-sm text-stone-400">
              <li className="flex items-start gap-2.5" translate="no">
                <MapPin className="mt-0.5 size-4 shrink-0 text-brand-400" />
                {SITE.address}
              </li>
              <li className="flex items-start gap-2.5" translate="no">
                <Phone className="mt-0.5 size-4 shrink-0 text-brand-400" />
                <a href={`tel:${SITE.phoneHref}`} className="transition hover:text-white">
                  {SITE.phone}
                </a>
              </li>
              <li className="flex items-start gap-2.5" translate="no">
                <Mail className="mt-0.5 size-4 shrink-0 text-brand-400" />
                <a href={`mailto:${SITE.email}`} className="transition hover:text-white">
                  {SITE.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 size-4 shrink-0 text-brand-400" />
                {SITE.hours}
              </li>
            </ul>
            <div className="mt-5 flex flex-wrap gap-1.5">
              {["Visa", "Mastercard", "PayPal", "Apple Pay"].map((payment) => (
                <span
                  key={payment}
                  className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1.5 text-[0.62rem] font-bold uppercase tracking-wide text-stone-300"
                >
                  {payment}
                </span>
              ))}
            </div>
            <p className="mt-3 text-[0.62rem] leading-relaxed text-stone-500">
              Commande minimum {MIN_ORDER_TOTAL} € · frais de livraison selon la destination ·
              livraison offerte dès 490 €.
            </p>
          </div>
        </div>

        <div className="grid gap-6 py-10 lg:grid-cols-[1fr_1.2fr] lg:items-center lg:gap-14">
          <div>
            <p className="text-[0.68rem] font-bold uppercase tracking-[0.2em] text-brand-300">La lettre du feu</p>
            <h3 className="mt-2 font-display text-2xl text-white sm:text-3xl">
              Des offres saisonnières, jamais du spam.
            </h3>
            <p className="mt-2 text-sm text-stone-400">
              Conseils de chauffage, arrivages de bois et ventes privées, une fois par mois.
            </p>
          </div>
          <NewsletterForm />
        </div>

        <div className="flex flex-col gap-4 border-t border-white/10 py-6 text-xs text-stone-500 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} <span translate="no" className="notranslate">{SITE.name}</span>. Tous
            droits réservés.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="size-3.5 text-forest-500" />
              Paiement sécurisé
            </span>
            <LanguageSwitcher tone="dark" />
            <Link href="/faq" className="transition hover:text-stone-300">
              Mentions légales
            </Link>
            <Link href="/faq" className="transition hover:text-stone-300">
              Confidentialité
            </Link>
            <Link href="/credits" className="transition hover:text-stone-300">
              Crédits photos
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.52 1.49-3.91 3.77-3.91 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56v1.9h2.78l-.44 2.91h-2.34V22c4.78-.76 8.44-4.92 8.44-9.94Z" />
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}
