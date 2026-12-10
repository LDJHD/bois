import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ChevronRight,
  CreditCard,
  Flame,
  HelpCircle,
  MessageCircle,
  PackageCheck,
  Phone,
  Plus,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { SITE } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Domande frequenti",
  description:
    "Toutes les réponses sur la commande, le paiement en ligne, la livraison, le séchage du bois et les retours chez Bois & Flamme en Europe.",
};

const groups = [
  {
    id: "commande",
    icon: PackageCheck,
    title: "Commander",
    items: [
      {
        q: "Faut-il créer un compte pour commander ?",
        a: "Non. Choisissez vos produits, renseignez vos coordonnées et validez. Votre référence de commande suffit ensuite pour suivre la livraison depuis la page Suivi. Aucun mot de passe à retenir.",
      },
      {
        q: "Comment suivre ma commande ?",
        a: "Rendez-vous sur la page « Traccia il mio ordine » et saisissez la référence commençant par BF- reçue à la confirmation. Vous verrez le statut, le paiement et les articles. Vous pouvez aussi nous écrire sur WhatsApp avec votre numéro de téléphone.",
      },
      {
        q: "Puis-je modifier ou annuler ma commande ?",
        a: "Oui, tant que la commande n’est pas en cours de livraison. Contattoez-nous au plus vite par téléphone ou WhatsApp en indiquant votre référence. Si la commande est déjà payée, nous procédons à un remboursement ou à un avoir selon votre choix.",
      },
      {
        q: "Puis-je commander sans être dans une grande ville ?",
        a: "Oui. Nous livrons en France, Belgique, Suisse et dans toute l’Europe. Choisissez votre ville à l’étape livraison : le tarif et le délai s’affichent automatiquement. Pour les zones très éloignées, nous vous appelons pour organiser le transport.",
      },
    ],
  },
  {
    id: "paiement",
    icon: CreditCard,
    title: "Paiement",
    items: [
      {
        q: "Quels moyens de paiement acceptez-vous ?",
        a: "Carte bancaire (Visa/Mastercard), PayPal ou virement bancaire. Le paiement en ligne est vérifié côté serveur avant validation de la commande.",
      },
      {
        q: "Le paiement en ligne est-il sécurisé ?",
        a: "Oui. Vous passez par un module sécurisé de paiement en ligne : nous ne voyons jamais vos identifiants bancaires. Après le paiement, notre serveur vérifie directement la transaction et compare le montant au total de la commande.",
      },
      {
        q: "Que se passe-t-il si le paiement échoue ?",
        a: "Il tuo ordine reste enregistrée en attente, sans débit. Vous pouvez réessayer depuis la page de confirmation ou la page de suivi. Le stock est réservé le temps de finaliser le paiement ; passé un délai raisonnable, nous pouvons libérer la réservation.",
      },
      {
        q: "Le site est-il en mode démonstration ?",
        a: "La version de démonstration utilise un paiement simulé : aucun débit réel n’est effectué. Le passage en production se fait en configurant les clés de la passerelle de paiement et le mode « live » dans les variables d’environnement.",
      },
      {
        q: "Quand ma commande est-elle confirmée ?",
        a: "Il tuo ordine est confirmée da que le paiement en ligne est validé. Vous recevez une référence de commande et pouvez suivre son avancement depuis la page de suivi.",
      },
    ],
  },
  {
    id: "livraison",
    icon: Truck,
    title: "Consegna",
    items: [
      {
        q: "Quels sont les délais de livraison ?",
        a: "Paris est livré sous 24 – 48 h ouvrées. Lyon, Marseille, Bordeaux et Lille sous 48 – 72 h. Bruxelles sous 2 – 4 giorni, Genève sous 3 – 5 giorni selon le réseau de transport. Pour toute autre ville européenne, comptez 3 à 5 giorni lavorativi selon le transport.",
      },
      {
        q: "La livraison est-elle offerte ?",
        a: "Oui, da 490 € d’achat, la livraison est offerte dans les villes desservies. En dessous, le tarif dépend de la ville et s’affiche clairement avant le paiement, sans frais caché.",
      },
      {
        q: "Qui livre et comment se passe la réception ?",
        a: "Nos livreurs passent chez vous après un appel de confirmation. Vérifiez l’état des emballages et le nombre de colis avec le livreur. Pour les palettes, prévoyez un accès véhicule et un emplacement de stockage abrité.",
      },
      {
        q: "Et si je suis absent au moment de la livraison ?",
        a: "Le livreur vous appelle avant de se présenter. Si vous êtes absent, nous convenons d’un nouveau créneau, généralement le jour ouvré suivant. Des frais de représentation peuvent s’appliquer pour les livraisons hors de notre zone habituelle.",
      },
    ],
  },
  {
    id: "produits",
    icon: Flame,
    title: "Prodotti & bois",
    items: [
      {
        q: "Pourquoi l’humidité du bois est-elle si importante ?",
        a: "Un bois humide brûle mal : il chauffe moins, fume davantage et encrasse le conduit. Nos bois sont séchés au moins 12 mois à l’air libre et contrôlés sous 18 % d’humidité avant chaque départ.",
      },
      {
        q: "Quelle quantité de bois prévoir ?",
        a: "Pour un usage occasionnel (week-end, soirées), comptez 1 à 2 stères par saison. Pour un chauffage régulier au poêle, 3 à 5 stères. Dites-nous la surface et l’usage : nous affinons ensemble.",
      },
      {
        q: "Quelle différence entre bûches, granulés et charbon ?",
        a: "Les bûches conviennent aux cheminées et poêles à bois. Les granulés offrent un rendement élevé et une combustion très propre sur poêle dédié. Le charbon reste idéal pour le barbecue et certains usages traditionnels. Chaque fiche produit détaille les usages.",
      },
      {
        q: "Le bois est-il traité ou additionné ?",
        a: "Non. Nos bûches sont 100 % naturelles, sans additif ni liant. Les granulés sont certifiés et fabriqués à partir de sciure non traitée. Nous privilégions des essences issues de scieries et de forêts gérées.",
      },
      {
        q: "Comment stocker mon bois chez moi ?",
        a: "Gardez-le à l’abri de la pluie mais ventilé, surélevé de quelques centimètres du sol. Ne le stockez pas contre un mur humide. Les palettes sont conçues pour rester stables et propres.",
      },
    ],
  },
  {
    id: "apres-vente",
    icon: ShieldCheck,
    title: "Après-vente",
    items: [
      {
        q: "Que faire si un produit ne correspond pas ?",
        a: "Contattoez-nous dans les 48 h après réception avec des photos et votre référence. Si l’erreur vient de nous, nous organisons un échange ou un remboursement sans frais. Le bois ne peut pas être retourné s’il a été stocké dehors ou partiellement utilisé.",
      },
      {
        q: "Proposez-vous des devis pour les professionnels ?",
        a: "Oui : restaurants, hôtels, résidences, collectivités. Nous établissons des devis pour des volumes réguliers, avec livraisons planifiées et facturation. Écrivez-nous via le formulaire en choisissant « Devis professionnel / gros volume ».",
      },
      {
        q: "Comment obtenir une facture ?",
        a: "Indiquez votre e-mail au moment de la commande : la facture vous est envoyée après paiement. Pour une facture au nom d’une entreprise avec RCCM/IFU, précisez-le dans les notes ou contactez-nous.",
      },
      {
        q: "Puis-je visiter l’atelier avant d’acheter ?",
        a: "Oui, sur rendez-vous à Paris ou dans notre atelier. Vous pourrez voir les essences disponibles, vérifier le calibre et poser toutes vos questions. Appelez-nous la veille pour être sûr qu’un conseiller soit disponible.",
      },
    ],
  },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: groups.flatMap((group) =>
    group.items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  ),
};

export default function FaqPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      <div className="border-b border-sand bg-cream/35">
        <div className="container-page flex items-center gap-1.5 py-4 text-[0.68rem] font-medium text-ink-muted">
          <Link href="/" className="transition hover:text-brand-700">
            Home
          </Link>
          <ChevronRight className="size-3" />
          <span className="text-ink">Domande frequenti</span>
        </div>
      </div>

      <section className="relative overflow-hidden border-b border-sand bg-gradient-to-b from-cream/70 to-ivory">
        <div className="grain pointer-events-none absolute inset-0 opacity-40" />
        <div className="container-page relative py-9 lg:py-14">
          <div className="max-w-3xl">
            <p className="eyebrow">On vous répond</p>
            <h1 className="mt-3 text-balance font-display text-[2.6rem] leading-[0.98] tracking-[-0.045em] sm:text-[3.5rem]">
              Questions
              <span className="italic text-brand-600"> fréquentes.</span>
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-[0.95rem]">
              Commande, paiement, livraison, qualité du bois : tout ce qu’il faut savoir avant de
              faire votre première flambée avec nous.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {[
              { href: "#commande", label: "Commander" },
              { href: "#paiement", label: "Paiement" },
              { href: "#livraison", label: "Consegna" },
              { href: "#produits", label: "Prodotti & bois" },
              { href: "#apres-vente", label: "Après-vente" },
            ].map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="rounded-full border border-sand bg-white px-3.5 py-1.5 text-[0.7rem] font-semibold text-ink-soft transition hover:border-brand-300 hover:text-brand-700"
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-9 lg:py-12">
        <div className="grid items-start gap-8 lg:grid-cols-[1fr_19rem] lg:gap-12">
          <div className="space-y-8">
            {groups.map((group) => (
              <section key={group.id} id={group.id} className="scroll-mt-28">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-9 place-items-center rounded-full bg-brand-50 text-brand-700">
                    <group.icon className="size-4" />
                  </span>
                  <h2 className="font-display text-[1.55rem] leading-tight text-ink">{group.title}</h2>
                </div>

                <div className="mt-3 overflow-hidden rounded-2xl border border-sand bg-white shadow-card">
                  {group.items.map((item) => (
                    <details key={item.q} className="group border-sand [&+details]:border-t">
                      <summary className="flex cursor-pointer list-none items-start justify-between gap-4 px-4 py-3.5 transition hover:bg-ivory/60 sm:px-5 [&::-webkit-details-marker]:hidden">
                        <span className="text-[0.8rem] font-bold leading-snug text-ink">
                          {item.q}
                        </span>
                        <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border border-sand text-ink-muted transition group-open:rotate-45 group-open:border-brand-300 group-open:bg-brand-50 group-open:text-brand-700">
                          <Plus className="size-3.5" />
                        </span>
                      </summary>
                      <div className="px-4 pb-4 text-[0.77rem] leading-relaxed text-ink-soft sm:px-5">
                        {item.a}
                      </div>
                    </details>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <aside className="space-y-4 lg:sticky lg:top-[9.5rem]">
            <div className="relative overflow-hidden rounded-2xl bg-ink p-5 text-white">
              <div className="grain pointer-events-none absolute inset-0 opacity-30" />
              <div className="relative">
                <span className="grid size-10 place-items-center rounded-full bg-white/10 text-brand-300">
                  <HelpCircle className="size-5" />
                </span>
                <h2 className="mt-3 font-display text-[1.4rem] leading-tight">
                  Votre question n’est pas là ?
                </h2>
                <p className="mt-1.5 text-[0.72rem] leading-relaxed text-stone-400">
                  Écrivez-nous : un conseiller vous répond en général sous une heure pendant les
                  heures d’ouverture.
                </p>
                <div className="mt-4 flex flex-col gap-2">
                  <a
                    href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent("Bonjour, j’ai une question sur Bois & Flamme.")}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-primary !py-2.5 text-xs"
                  >
                    <MessageCircle className="size-3.5" />
                    Écrire sur WhatsApp
                  </a>
                  <a href={`tel:${SITE.phoneHref}`} className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-xs font-bold transition hover:bg-white/10">
                    <Phone className="size-3.5" />
                    {SITE.phone}
                  </a>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-sand bg-white p-5 shadow-card">
              <h2 className="text-[0.8rem] font-bold text-ink">Liens utiles</h2>
              <div className="mt-3 flex flex-col gap-1">
                {[
                  { href: "/suivi", label: "Traccia il mio ordine" },
                  { href: "/livraison", label: "Zones & délais de livraison" },
                  { href: "/contact", label: "Nous contacter" },
                  { href: "/a-propos", label: "Notre maison" },
                ].map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="flex items-center justify-between rounded-lg px-2.5 py-2 text-[0.74rem] font-semibold text-ink-soft transition hover:bg-ivory hover:text-brand-700"
                  >
                    {link.label}
                    <ArrowRight className="size-3.5" />
                  </Link>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-sand bg-cream/50 p-5">
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-ink-muted">
                Horaires
              </p>
              <p className="mt-1.5 font-display text-lg leading-tight text-ink">{SITE.hours}</p>
              <p className="mt-1 text-[0.66rem] text-ink-muted">WhatsApp 7j/7 · réponse différée le dimanche.</p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
