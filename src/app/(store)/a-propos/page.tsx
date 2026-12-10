import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  ChevronRight,
  Flame,
  HeartHandshake,
  Leaf,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { SITE } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Notre maison",
  description:
    "L’histoire de Bois & Flamme, maison européenne du bois de chauffage premium : séchage lent, essences tracées et livraison soignée en Europe.",
};

const values = [
  {
    icon: Leaf,
    title: "Le bois avant tout",
    text: "Des essences sélectionnées pour leur densité et leur combustion, issues de scieries et de forêts gérées.",
  },
  {
    icon: ShieldCheck,
    title: "La preuve, pas la promesse",
    text: "Humidité, calibre et propreté sont contrôlés lot par lot. Ce que vous commandez est ce que vous brûlez.",
  },
  {
    icon: HeartHandshake,
    title: "Une relation directe",
    text: "Pas de plateforme anonyme : une équipe européenne, joignable, qui connaît ses clients et ses livreurs.",
  },
  {
    icon: Truck,
    title: "Le dernier kilomètre",
    text: "Nous organisons la livraison dans toute l’Europe, avec un appel systématique avant chaque départ.",
  },
];

const timeline = [
  {
    year: "2019",
    title: "Les premières bûches",
    text: "Tout commence dans un atelier partagé, avec une remorque, une scie et quelques voisins qui cherchent un bois vraiment sec.",
  },
  {
    year: "2021",
    title: "L’atelier de séchage",
    text: "Nous installons notre aire de séchage couverte pour laisser le temps faire son travail : minimum douze mois à l’air libre.",
  },
  {
    year: "2023",
    title: "Pellet & poêles",
    text: "La maison élargit sa sélection aux granulés certifiés et aux équipements de chauffage choisis avec des installateurs.",
  },
  {
    year: "2026",
    title: "La boutique en ligne",
    text: "Bois & Flamme ouvre sa boutique digitale : stock en temps réel, paiement en ligne sécurisé et suivi de commande transparent.",
  },
];

export default function AboutPage() {
  return (
    <>
      <div className="border-b border-sand bg-cream/35">
        <div className="container-page flex items-center gap-1.5 py-4 text-[0.68rem] font-medium text-ink-muted">
          <Link href="/" className="transition hover:text-brand-700">
            Home
          </Link>
          <ChevronRight className="size-3" />
          <span className="text-ink">Notre maison</span>
        </div>
      </div>

      <section className="relative overflow-hidden">
        <div className="grain pointer-events-none absolute inset-0 opacity-40" />
        <div className="container-page relative grid items-center gap-10 py-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16 lg:py-16">
          <div>
            <p className="eyebrow">La casa del fuoco · Europe</p>
            <h1 className="mt-3 text-balance font-display text-[2.7rem] leading-[0.98] tracking-[-0.045em] sm:text-[3.6rem] lg:text-[4.1rem]">
              Le feu, sans
              <span className="block italic text-brand-600">compromis.</span>
            </h1>
            <p className="mt-5 max-w-xl text-[0.95rem] leading-relaxed text-ink-soft sm:text-base">
              Bois & Flamme est une maison européenne née d’une conviction simple : un bon feu
              commence par un bon bois. Séché avec patience, contrôlé avec rigueur, livré avec soin.
            </p>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink-soft">
              Nous nous appuyons sur des essences sélectionnées, des scieries et des forêts gérées,
              et nous assurons la fin de chaîne avec des contrôles humides rigoureux.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/boutique" className="btn-primary !px-5 !py-3">
                Scopri nos sélections
                <ArrowRight className="size-4" />
              </Link>
              <a href={`tel:${SITE.phoneHref}`} className="btn-secondary !px-5 !py-3">
                <Phone className="size-4 text-brand-600" />
                {SITE.phone}
              </a>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[33rem]">
            <div className="relative aspect-[4/4.4] overflow-hidden rounded-[2rem] border border-sand shadow-soft">
              <Image
                src="/images/hero-alt.jpg"
                alt="Réserve de bois de chauffage dans un intérieur chaleureux"
                fill
                priority
                sizes="(max-width: 1024px) 92vw, 44vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/35 via-transparent to-transparent" />
            </div>
            <div className="absolute -bottom-5 left-4 right-4 rounded-2xl border border-sand bg-white p-4 shadow-xl sm:left-auto sm:w-64">
              <p className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-brand-700">
                Notre engagement
              </p>
              <p className="mt-1.5 font-display text-xl leading-tight text-ink">
                Moins de 18 % di umidità, à chaque départ.
              </p>
              <p className="mt-1 text-[0.65rem] text-ink-muted">Mesuré au humidimètre, pas à l’œil.</p>
            </div>
            <div className="absolute -right-2 -top-4 hidden rounded-2xl border border-sand bg-white px-4 py-3 shadow-lg sm:block">
              <p className="flex items-center gap-1.5 text-[0.6rem] font-bold uppercase tracking-wide text-ink-muted">
                <MapPin className="size-3 text-brand-600" />
                Paris
              </p>
              <p className="mt-0.5 font-display text-lg text-ink">75011 — France</p>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page pb-12">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-sand bg-sand lg:grid-cols-4">
          {[
            { value: "500+", label: "foyers livrés" },
            { value: "12 mois", label: "di stagionatura minima" },
            { value: "5 familles", label: "de produits" },
            { value: "4,9/5", label: "valutazione media" },
          ].map((stat) => (
            <div key={stat.label} className="bg-white px-4 py-5 text-center">
              <p className="font-display text-[1.75rem] leading-none text-ink">{stat.value}</p>
              <p className="mt-1.5 text-[0.64rem] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-sand bg-white">
        <div className="container-page py-12 lg:py-16">
          <div className="max-w-2xl">
            <p className="eyebrow">Ce qui nous guide</p>
            <h2 className="mt-2 text-balance font-display text-[2rem] leading-[1.03] tracking-[-0.03em] sm:text-[2.8rem]">
              Quatre exigences, une seule flamme.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft">
              Nous ne cherchons pas à vendre le plus de bois possible. Nous cherchons à ce que
              chaque commande mérite d’être recommandée.
            </p>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((value) => (
              <div key={value.title} className="rounded-2xl border border-sand bg-ivory/55 p-5">
                <span className="grid size-10 place-items-center rounded-full bg-white text-brand-700 shadow-sm">
                  <value.icon className="size-4.5" />
                </span>
                <h3 className="mt-4 text-[0.9rem] font-bold text-ink">{value.title}</h3>
                <p className="mt-1.5 text-[0.72rem] leading-relaxed text-ink-soft">{value.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-12 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div>
            <p className="eyebrow">La nostra storia</p>
            <h2 className="mt-2 text-balance font-display text-[2rem] leading-[1.03] tracking-[-0.03em] sm:text-[2.7rem]">
              Une maison,<br />
              <span className="italic text-brand-600">des saisons.</span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-ink-soft">
              Nous avons appris le métier sur le terrain, au contact des scieries, des livreurs et
              des clients. Chaque année nous a rendus plus exigeants sur la qualité du bois et la
              clarté du service.
            </p>
            <div className="relative mt-7 aspect-[4/3] overflow-hidden rounded-2xl border border-sand shadow-card">
              <Image
                src="/images/ambiance.jpg"
                alt="Ambiance chaleureuse autour d’un feu de bois"
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
              />
            </div>
          </div>

          <ol className="relative space-y-6 before:absolute before:bottom-4 before:left-[1.15rem] before:top-4 before:w-px before:bg-sand">
            {timeline.map((item) => (
              <li key={item.year} className="relative flex gap-4">
                <span className="relative z-10 grid size-10 shrink-0 place-items-center rounded-full border border-sand bg-white text-[0.62rem] font-extrabold text-brand-700 shadow-sm">
                  {item.year}
                </span>
                <div className="rounded-2xl border border-sand bg-white p-4 shadow-card">
                  <h3 className="text-[0.9rem] font-bold text-ink">{item.title}</h3>
                  <p className="mt-1 text-[0.74rem] leading-relaxed text-ink-soft">{item.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-y border-sand bg-cream/45">
        <div className="container-page grid gap-8 py-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-14 lg:py-16">
          <div>
            <p className="eyebrow">Notre méthode</p>
            <h2 className="mt-2 text-balance font-display text-[1.95rem] leading-[1.03] tracking-[-0.03em] sm:text-[2.5rem]">
              Du billot à votre flambée.
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-ink-soft">
              Rien de magique, beaucoup de méthode. Le bois ne se force pas : il se prépare.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                { icon: BadgeCheck, title: "Sélection", text: "Essence, calibre et provenance vérifiés à l’achat." },
                { icon: Leaf, title: "Séchage", text: "Au moins 12 mois à l’air libre, sous abri ventilé." },
                { icon: ShieldCheck, title: "Contrôle", text: "Humidité et propreté mesurées avant chaque lot." },
                { icon: Sparkles, title: "Consegna", text: "Conditionnement propre et appel avant départ." },
              ].map((item) => (
                <div key={item.title} className="flex gap-3 rounded-xl border border-sand bg-white p-3.5">
                  <item.icon className="mt-0.5 size-4 shrink-0 text-brand-600" />
                  <div>
                    <p className="text-[0.76rem] font-bold text-ink">{item.title}</p>
                    <p className="mt-0.5 text-[0.66rem] leading-relaxed text-ink-muted">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative aspect-[4/3] overflow-hidden rounded-[1.8rem] border border-sand shadow-soft">
            <Image
              src="/images/detail-buches.jpg"
              alt="Legna da ardere empilées, prêtes à être livrées"
              fill
              sizes="(max-width: 1024px) 100vw, 48vw"
              className="object-cover"
            />
            <div className="absolute inset-x-4 bottom-4 rounded-xl border border-white/30 bg-white/90 p-3.5 backdrop-blur">
              <p className="flex items-center gap-2 text-[0.72rem] font-bold text-ink">
                <Flame className="size-4 text-brand-600" />
                « Un bois sec, c’est 30 % de chaleur en plus. »
              </p>
              <p className="mt-1 text-[0.62rem] text-ink-muted">
                L’adage de la maison, répété à chaque livraison.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-12 lg:py-16">
        <div className="relative overflow-hidden rounded-[2rem] bg-ink px-6 py-9 text-white sm:px-10 sm:py-12">
          <div className="grain pointer-events-none absolute inset-0 opacity-30" />
          <div className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-brand-600/20 blur-3xl" />
          <div className="relative grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div>
              <p className="eyebrow !text-brand-300">Faisons connaissance</p>
              <h2 className="mt-2 max-w-xl text-balance font-display text-[2rem] leading-[1.03] tracking-[-0.03em] sm:text-[2.7rem]">
                Une question avant de commander ?
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-stone-300">
                Dites-nous comment vous chauffez, nous vous dirons quel bois choisir. Appel,
                WhatsApp ou passage à l’atelier.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 lg:justify-end">
              <Link href="/contact" className="btn-primary !px-5 !py-3">
                Nous contacter
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/livraison"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10"
              >
                <Truck className="size-4 text-brand-300" />
                Zone di consegna
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
