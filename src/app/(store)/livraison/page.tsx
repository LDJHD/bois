import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CalendarClock,
  Check,
  ChevronRight,
  Clock,
  MapPin,
  MessageCircle,
  PackageCheck,
  Phone,
  RotateCcw,
  ShieldCheck,
  Truck,
  Wallet,
} from "lucide-react";
import { DELIVERY_CITIES, FREE_DELIVERY_THRESHOLD, SITE } from "@/lib/constants";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Livraison & retours",
  description:
    "Tarifs et délais de livraison du bois de chauffage en Europe. Paris, Belgique, Suisse et pays voisins, avec livraison offerte dès 490 €.",
};

export default function DeliveryPage() {
  return (
    <>
      <div className="border-b border-sand bg-cream/35">
        <div className="container-page flex items-center gap-1.5 py-4 text-[0.68rem] font-medium text-ink-muted">
          <Link href="/" className="transition hover:text-brand-700">
            Accueil
          </Link>
          <ChevronRight className="size-3" />
          <span className="text-ink">Livraison & retours</span>
        </div>
      </div>

      <section className="relative overflow-hidden border-b border-sand bg-gradient-to-b from-cream/70 to-ivory">
        <div className="grain pointer-events-none absolute inset-0 opacity-40" />
        <div className="pointer-events-none absolute -right-24 top-0 size-80 rounded-full bg-brand-100/60 blur-3xl" />
        <div className="container-page relative py-9 lg:py-14">
          <div className="max-w-3xl">
            <p className="eyebrow">Du stock à votre flambée</p>
            <h1 className="mt-3 text-balance font-display text-[2.6rem] leading-[0.98] tracking-[-0.045em] sm:text-[3.5rem]">
              Livraison
              <span className="italic text-brand-600"> & retours.</span>
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-[0.95rem]">
              Nous livrons le bois nous-mêmes à Paris et travaillons avec des transporteurs de
              confiance pour toute l’Europe. Un appel avant chaque départ, un emballage propre, et un
              tarif affiché avant le paiement.
            </p>
          </div>

          <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Truck, title: "Paris 24 – 48 h", text: "Commande avant 15 h, livraison le lendemain." },
              { icon: Wallet, title: "Offerte dès", text: formatPrice(FREE_DELIVERY_THRESHOLD) + " d’achat." },
              { icon: ShieldCheck, title: "Transport soigné", text: "Bois couvert, arrimé et livré propre." },
              { icon: Phone, title: "Appel avant départ", text: "Nous calons le créneau avec vous." },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl border border-sand bg-white p-4 shadow-card">
                <span className="grid size-9 place-items-center rounded-full bg-brand-50 text-brand-700">
                  <item.icon className="size-4" />
                </span>
                <p className="mt-3 text-[0.8rem] font-bold text-ink">{item.title}</p>
                <p className="mt-0.5 text-[0.66rem] leading-relaxed text-ink-muted">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-10 lg:py-14">
        <div className="grid items-start gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:gap-10">
          <div>
            <p className="eyebrow">Zones & tarifs</p>
            <h2 className="mt-2 font-display text-[1.9rem] leading-tight tracking-[-0.025em] sm:text-[2.4rem]">
              Où nous livrons.
            </h2>
            <p className="mt-2 max-w-xl text-[0.8rem] leading-relaxed text-ink-soft">
              Les tarifs ci-dessous s’appliquent par commande, quel que soit le nombre de palettes,
              hors zones très éloignées nécessitant un transport dédié. La livraison offerte
              s’applique dès {formatPrice(FREE_DELIVERY_THRESHOLD)} d’achat.
            </p>

            <div className="mt-5 overflow-hidden rounded-2xl border border-sand bg-white shadow-card">
              <div className="hidden grid-cols-[1.2fr_0.8fr_0.8fr] gap-3 border-b border-sand bg-ivory/70 px-5 py-2.5 text-[0.6rem] font-bold uppercase tracking-[0.12em] text-ink-muted sm:grid">
                <span>Ville</span>
                <span>Délai</span>
                <span className="text-right">Frais</span>
              </div>
              <ul className="divide-y divide-sand/70">
                {DELIVERY_CITIES.map((city) => (
                  <li
                    key={city.name}
                    className="grid grid-cols-[1.2fr_0.8fr_0.8fr] items-center gap-3 px-5 py-3.5"
                  >
                    <span className="flex items-center gap-2 text-[0.78rem] font-bold text-ink">
                      <MapPin className="size-3.5 text-brand-600" />
                      {city.name}
                    </span>
                    <span className="flex items-center gap-1.5 text-[0.68rem] text-ink-soft">
                      <Clock className="size-3 text-ink-muted" />
                      {city.eta}
                    </span>
                    <span className="text-right">
                      <span className="block text-[0.78rem] font-bold text-ink">{formatPrice(city.fee)}</span>
                      <span className="block text-[0.56rem] text-ink-muted">offert dès {formatPrice(FREE_DELIVERY_THRESHOLD)}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <div className="border-t border-sand bg-forest-50 px-5 py-3 text-[0.68rem] font-semibold text-forest-700">
                <Check className="mr-1.5 inline size-3.5" />
                Livraison offerte automatiquement au-delà de {formatPrice(FREE_DELIVERY_THRESHOLD)}.
              </div>
            </div>

            <p className="mt-3 text-[0.65rem] leading-relaxed text-ink-muted">
              Votre ville n’apparaît pas ? Choisissez « Autre ville » au moment de commander ou
              écrivez-nous : nous étudions chaque demande, y compris pour les gros volumes.
            </p>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-sand bg-white p-5 shadow-card">
              <div className="flex items-center gap-2">
                <PackageCheck className="size-4 text-brand-600" />
                <h2 className="text-[0.82rem] font-bold text-ink">Comment ça se passe</h2>
              </div>
              <ol className="mt-4 space-y-3.5">
                {[
                  { title: "Commande confirmée", text: "Vous recevez votre référence et le récapitulatif." },
                  { title: "Préparation & contrôle", text: "Le bois est pesé, contrôlé et emballé." },
                  { title: "Appel de créneau", text: "Nous vous appelons pour convenir du passage." },
                  { title: "Livraison & réception", text: "Vous vérifiez les colis avec le livreur." },
                ].map((step, index) => (
                  <li key={step.title} className="flex gap-3">
                    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand-50 text-[0.6rem] font-extrabold text-brand-700">
                      {index + 1}
                    </span>
                    <div>
                      <p className="text-[0.76rem] font-bold text-ink">{step.title}</p>
                      <p className="mt-0.5 text-[0.66rem] leading-relaxed text-ink-muted">{step.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
              <div className="flex items-center gap-2">
                <CalendarClock className="size-4 text-amber-700" />
                <h2 className="text-[0.8rem] font-bold text-ink">À prévoir</h2>
              </div>
              <ul className="mt-3 space-y-2 text-[0.68rem] leading-relaxed text-amber-900">
                <li>• Un accès véhicule ou un point de dépose proche.</li>
                <li>• Un emplacement abrité et ventilé pour le stockage.</li>
                <li>• Une personne présente pour vérifier et signer la réception.</li>
                <li>• Votre référence de commande pour faciliter la remise.</li>
              </ul>
            </div>

            <div className="relative overflow-hidden rounded-2xl bg-ink p-5 text-white">
              <div className="grain pointer-events-none absolute inset-0 opacity-30" />
              <div className="relative">
                <p className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-brand-300">
                  Un besoin particulier ?
                </p>
                <p className="mt-2 font-display text-[1.4rem] leading-tight">
                  Livraison planifiée ou gros volume.
                </p>
                <p className="mt-1.5 text-[0.7rem] leading-relaxed text-stone-400">
                  Pour les restaurants, hôtels et résidences, nous organisons des tournées
                  régulières à prix négocié.
                </p>
                <a
                  href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent("Bonjour, je souhaite un devis livraison pour un volume régulier.")}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-primary mt-4 !px-4 !py-2.5 text-xs"
                >
                  <MessageCircle className="size-3.5" />
                  Demander un devis
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="retours" className="border-y border-sand bg-white">
        <div className="container-page py-10 lg:py-14">
          <div className="grid items-start gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
            <div>
              <p className="eyebrow">Après la livraison</p>
              <h2 className="mt-2 text-balance font-display text-[1.9rem] leading-[1.03] tracking-[-0.03em] sm:text-[2.5rem]">
                Retours, échanges
                <span className="block italic text-brand-600">& réclamations.</span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                Nous voulons que chaque commande soit juste. Si quelque chose ne va pas, dites-le
                nous rapidement : nous cherchons toujours une solution simple.
              </p>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <a href={`tel:${SITE.phoneHref}`} className="btn-primary !px-4 !py-2.5 text-xs">
                  <Phone className="size-3.5" />
                  Nous appeler
                </a>
                <Link href="/contact" className="btn-secondary !px-4 !py-2.5 text-xs">
                  Formulaire de contact
                  <ArrowRight className="size-3" />
                </Link>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {[
                {
                  icon: RotateCcw,
                  title: "Erreur ou produit non conforme",
                  text: "Prévenez-nous dans les 48 h avec des photos. Nous échangeons ou remboursons sans frais si l’erreur vient de nous.",
                },
                {
                  icon: BadgeCheck,
                  title: "Annulation avant départ",
                  text: "Annulation gratuite tant que la commande n’a pas quitté l’atelier. Après départ, des frais de transport peuvent s’appliquer.",
                },
                {
                  icon: Wallet,
                  title: "Remboursement",
                  text: "Par le même moyen de paiement : carte bancaire ou virement, ou espèces à l’atelier. Sous 3 à 7 jours ouvrés.",
                },
                {
                  icon: ShieldCheck,
                  title: "Bois déjà utilisé",
                  text: "Le bois stocké dehors ou partiellement brûlé ne peut pas être repris pour des raisons d’hygiène et de qualité.",
                },
              ].map((item) => (
                <div key={item.title} className="rounded-2xl border border-sand bg-ivory/55 p-4">
                  <item.icon className="size-4 text-brand-600" />
                  <h3 className="mt-2.5 text-[0.78rem] font-bold text-ink">{item.title}</h3>
                  <p className="mt-1 text-[0.67rem] leading-relaxed text-ink-soft">{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-10 lg:py-14">
        <div className="rounded-2xl border border-sand bg-cream/50 p-6 sm:p-8">
          <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <p className="eyebrow">Prêt à commander ?</p>
              <h2 className="mt-1.5 font-display text-[1.7rem] leading-tight text-ink sm:text-[2.1rem]">
                Votre bois vous attend.
              </h2>
              <p className="mt-1.5 max-w-lg text-[0.8rem] leading-relaxed text-ink-soft">
                Livraison offerte dès {formatPrice(FREE_DELIVERY_THRESHOLD)}. Paiement sécurisé en
                ligne.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link href="/boutique" className="btn-primary !px-5 !py-3">
                Voir la boutique
                <ArrowRight className="size-4" />
              </Link>
              <Link href="/suivi" className="btn-secondary !px-5 !py-3">
                Suivre une commande
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
