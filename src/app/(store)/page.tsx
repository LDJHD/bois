import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Check,
  ChevronRight,
  CreditCard,
  Flame,
  Leaf,
  PackageCheck,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from "lucide-react";
import { ProductCard } from "@/components/product/ProductCard";
import { TestimonialsSlider } from "@/components/testimonials/TestimonialsSlider";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getCategories, getFeaturedProducts } from "@/lib/queries";
import { DELIVERY_CITIES, FREE_DELIVERY_THRESHOLD, MIN_ORDER_TOTAL, SITE } from "@/lib/constants";
import { TESTIMONIALS } from "@/lib/testimonials";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Legna da ardere premium consegnata in Europa",
  description:
    "Bûches séchées, granulés DINplus, charbon de bois et poêles sélectionnés avec soin. Consegna 24 – 48 h à Paris et dans toute l’Europe. Pagamento sicuro en ligne.",
};

const trustItems = [
  { icon: Truck, title: "Consegna Europe", text: "Costi selon la destination" },
  { icon: Leaf, title: "Legna secca contrôlé", text: "Moins de 18 % di umidità" },
  { icon: ShieldCheck, title: "Pagamento sicuro", text: "Carte · PayPal · virement" },
  { icon: Phone, title: "Consulenza umana", text: "Lun – Sam · 8h à 19h" },
];

const steps = [
  {
    number: "01",
    title: "Scegli il tuo fuoco",
    text: "Bûches, granulés, charbon ou poêle : chaque produit est sélectionné pour sa qualité de combustion.",
  },
  {
    number: "02",
    title: "Ordina in 2 minuti",
    text: "Ajoutez au panier, renseignez votre adresse et réglez en ligne de façon sécurisée.",
  },
  {
    number: "03",
    title: "Ricevi e accendi",
    text: "Nous livrons à Paris sous 24 – 48 h et en Europe en 3 à 5 giorni. Il ne reste qu’à craquer l’allumette.",
  },
];

const stats = [
  { value: "500+", label: "foyers livrés" },
  { value: "12 mois", label: "di stagionatura minima" },
  { value: "< 18 %", label: "di umidità" },
  { value: "4,9/5", label: "valutazione media" },
];

export default async function HomePage() {
  const [categories, featured] = await Promise.all([getCategories(), getFeaturedProducts(8)]);
  const heroProduct = featured.find((product) => product.slug === "stere-chene-seche-12-mois") ?? featured[0];
  const heroPrice = heroProduct?.price ?? 69;
  const remaining = Math.max(0, FREE_DELIVERY_THRESHOLD - heroPrice);
  const parisFee = DELIVERY_CITIES.find((city) => city.name === "Paris")?.fee ?? 29;

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-b from-cream/90 via-ivory to-ivory">
        <div className="grain pointer-events-none absolute inset-0 opacity-50" />
        <div className="pointer-events-none absolute -left-40 top-20 size-[30rem] rounded-full bg-brand-200/25 blur-3xl" />
        <div className="pointer-events-none absolute -right-40 bottom-0 size-[28rem] rounded-full bg-forest-500/10 blur-3xl" />

        <div className="container-page relative grid items-center gap-12 pb-14 pt-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16 lg:pb-20 lg:pt-20">
          <div className="animate-fade-up">
            <p className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white/80 px-3.5 py-1.5 text-[0.66rem] font-bold uppercase tracking-[0.16em] text-brand-800 shadow-sm backdrop-blur">
              <Flame className="size-3.5 text-brand-600" />
              La casa del fuoco · Europe
            </p>
            <h1 className="mt-5 text-balance font-display text-[2.7rem] leading-[0.98] tracking-[-0.045em] text-ink sm:text-[3.6rem] lg:text-[4.35rem]">
              Il calore giusto,
              <br />
              <span className="relative inline-block italic text-brand-600">
                una legna che dura.
                <svg
                  viewBox="0 0 300 12"
                  className="absolute -bottom-2 left-0 h-2 w-full text-brand-300"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path d="M2 8c60-6 120-6 180-3 40 2 70 3 116-1" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                </svg>
              </span>
            </h1>
            <p className="mt-6 max-w-lg text-[0.97rem] leading-relaxed text-ink-soft sm:text-[1.05rem]">
              Legna essiccata lentamente, pellet certificati e attrezzature scelte per
              durare. Consegnati in Italia e in tutta Europa, da {formatPrice(MIN_ORDER_TOTAL)} de
              commande. Le spese di consegna sono calcolate in base alla destinazione.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link href="/boutique" className="btn-primary group !px-6 !py-3.5">
                Scopri la boutique
                <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
              </Link>
              <Link href="/suivi" className="btn-secondary !px-6 !py-3.5">
                <PackageCheck className="size-4 text-brand-600" />
                Traccia il mio ordine
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
              <div className="flex items-center gap-2.5">
                <div className="flex -space-x-2">
                  {["CH", "RA", "EK"].map((initials, index) => (
                    <span
                      key={initials}
                      className={`grid size-8 place-items-center rounded-full border-2 border-ivory text-[0.58rem] font-extrabold text-white ${
                        ["bg-brand-600", "bg-forest-500", "bg-ink"][index]
                      }`}
                    >
                      {initials}
                    </span>
                  ))}
                </div>
                <div>
                  <span className="flex items-center gap-0.5 text-amber-400">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <Star key={index} className="size-3 fill-current" />
                    ))}
                  </span>
                  <p className="mt-0.5 text-[0.68rem] font-semibold text-ink-soft">
                    4,9/5 · 500+ clienti soddisfatti
                  </p>
                </div>
              </div>
              <span className="hidden h-8 w-px bg-sand sm:block" />
              <p className="flex items-center gap-2 text-[0.72rem] font-semibold text-ink-soft">
                <BadgeCheck className="size-4 text-forest-500" />
                Legna 100% naturale, senza additivi
              </p>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[34rem] lg:max-w-none">
            <div className="relative aspect-[4/4.65] overflow-hidden rounded-[2.2rem] border border-white/70 bg-sand shadow-[0_40px_90px_-40px_rgba(39,30,22,0.55)] sm:aspect-[4/4.35]">
              <Image
                src="/images/hero.jpg"
                alt="Réserve de bûches de bois aux côtés d’un poêle à bois"
                fill
                priority
                sizes="(max-width: 1024px) 92vw, 46vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/5 to-transparent" />

              <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-3">
                <span className="rounded-full bg-white/90 px-3 py-1.5 text-[0.62rem] font-bold uppercase tracking-[0.14em] text-ink shadow-sm backdrop-blur">
                  Selezione di stagione
                </span>
                <span className="flex items-center gap-1.5 rounded-full bg-forest-500 px-3 py-1.5 text-[0.62rem] font-bold text-white shadow-sm">
                  <span className="size-1.5 rounded-full bg-white/90" />
                  Disponibile
                </span>
              </div>

              <div className="absolute inset-x-4 bottom-4 rounded-[1.35rem] border border-white/25 bg-white/92 p-4 shadow-xl backdrop-blur-md sm:inset-x-5 sm:bottom-5 sm:p-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-brand-700">
                      Il nostro bestseller
                    </p>
                    <p className="mt-1 font-display text-xl leading-tight text-ink sm:text-[1.4rem]">
                      {heroProduct?.name ?? "Chêne séché 12 mois"}
                    </p>
                    <p className="mt-1 text-[0.7rem] text-ink-muted">
                      {heroProduct?.unit ?? "1 stère"} · pronta da ardere
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-display text-xl font-semibold text-ink sm:text-2xl">
                      {formatPrice(heroPrice)}
                    </p>
                    {heroProduct?.compare_price ? (
                      <p className="text-[0.62rem] text-ink-muted line-through">
                        {formatPrice(heroProduct.compare_price)}
                      </p>
                    ) : null}
                  </div>
                </div>
                <Link
                  href={heroProduct ? `/produit/${heroProduct.slug}` : "/boutique"}
                  className="mt-3.5 flex items-center justify-between rounded-xl bg-ink px-4 py-2.5 text-[0.78rem] font-bold text-white transition hover:bg-brand-600"
                >
                  Vedi il prodotto
                  <ArrowRight className="size-4" />
                </Link>
              </div>
            </div>

            <div className="absolute -left-3 top-[38%] hidden w-[10.5rem] rounded-2xl border border-sand bg-white/95 p-3.5 shadow-xl backdrop-blur sm:block lg:-left-8">
              <span className="grid size-8 place-items-center rounded-full bg-brand-50 text-brand-700">
                <Truck className="size-4" />
              </span>
              <p className="mt-2 text-[0.66rem] font-bold uppercase tracking-wide text-ink-muted">
                Consegna Paris
              </p>
              <p className="font-display text-lg leading-tight text-ink">In 24–48 h</p>
              <p className="mt-0.5 text-[0.62rem] text-ink-muted">Dès {formatPrice(parisFee)}</p>
            </div>

            <div className="absolute -right-2 bottom-[22%] hidden rounded-2xl border border-sand bg-white/95 px-4 py-3 shadow-xl backdrop-blur md:block lg:-right-6">
              <p className="text-[0.62rem] font-bold uppercase tracking-wide text-ink-muted">Offerta da</p>
              <p className="font-display text-lg text-ink">{formatPrice(FREE_DELIVERY_THRESHOLD)}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page relative z-10 -mt-2 pb-14">
        <div className="grid overflow-hidden rounded-2xl border border-sand bg-white shadow-soft sm:grid-cols-2 lg:grid-cols-4">
          {trustItems.map((item, index) => (
            <div
              key={item.title}
              className={`flex items-center gap-3 px-5 py-4.5 ${
                index > 0 ? "border-t border-sand sm:border-l sm:border-t-0" : ""
              } ${index === 2 ? "sm:border-t lg:border-t-0" : ""} ${index === 3 ? "sm:border-t lg:border-t-0" : ""}`}
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700">
                <item.icon className="size-4.5" />
              </span>
              <div>
                <p className="text-[0.8rem] font-bold text-ink">{item.title}</p>
                <p className="text-[0.68rem] text-ink-muted">{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page pb-16 lg:pb-20">
        <SectionHeading
          eyebrow="Explorer par usage"
          title="Scegli il tuo fuoco."
          description="Cinq familles de produits, une même exigence : un combustible propre, sec et régulier."
          href="/boutique"
          hrefLabel="Tutto il catalogo"
        />

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category, index) => {
            const large = index === 0;
            return (
              <Link
                key={category.id}
                href={`/boutique?categorie=${category.slug}`}
                className={`group relative overflow-hidden rounded-[1.4rem] border border-sand bg-ink text-white shadow-card transition hover:-translate-y-0.5 hover:shadow-soft ${
                  large ? "sm:col-span-2 lg:row-span-2" : ""
                }`}
              >
                <div className={large ? "relative aspect-[16/10] sm:aspect-auto sm:min-h-[26rem] lg:h-full" : "relative aspect-[16/10]"}>
                  <Image
                    src={category.image}
                    alt={category.name}
                    fill
                    sizes={large ? "(max-width: 1024px) 100vw, 50vw" : "(max-width: 1024px) 50vw, 25vw"}
                    className="object-cover opacity-85 transition duration-700 group-hover:scale-[1.05] group-hover:opacity-100"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/30 to-ink/5" />
                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <span className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-brand-300">
                      {category.product_count ?? 0} référence{(category.product_count ?? 0) > 1 ? "s" : ""}
                    </span>
                    <h3 className={`mt-1 font-display leading-[1.05] ${large ? "text-3xl sm:text-4xl" : "text-[1.35rem]"}`}>
                      {category.name}
                    </h3>
                    <p className={`mt-1.5 text-stone-300 ${large ? "max-w-sm text-sm" : "line-clamp-1 text-[0.72rem]"}`}>
                      {category.description}
                    </p>
                    <span className="mt-3 inline-flex items-center gap-1.5 text-[0.72rem] font-bold text-white">
                      Scopri
                      <span className="grid size-6 place-items-center rounded-full border border-white/25 transition group-hover:translate-x-0.5 group-hover:border-brand-400 group-hover:bg-brand-600">
                        <ArrowRight className="size-3" />
                      </span>
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="relative overflow-hidden bg-cream/55 py-16 lg:py-20">
        <div className="grain pointer-events-none absolute inset-0 opacity-40" />
        <div className="container-page relative">
          <SectionHeading
            eyebrow="Les favoris de la maison"
            title="Ce qui crépite le plus."
            description="Les références que nos clients commandent et recommandent le plus souvent."
            href="/boutique"
            hrefLabel="Voir les 14 produits"
          />
          <div className="mt-8 grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-4">
            {featured.map((product, index) => (
              <ProductCard key={product.id} product={product} priority={index < 2} />
            ))}
          </div>
          <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-sand bg-white px-5 py-4 sm:flex-row">
            <p className="flex items-center gap-2.5 text-sm text-ink-soft">
              <span className="grid size-8 place-items-center rounded-full bg-brand-50 text-brand-700">
                <Sparkles className="size-4" />
              </span>
              Besoin d’un conseil pour choisir ? Nous répondons en quelques minutes.
            </p>
            <a
              href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent("Bonjour Bois & Flamme, j’aimerais un conseil pour choisir mon bois.")}`}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary shrink-0 !px-5 !py-2.5 text-xs"
            >
              Parler à un conseiller
              <ArrowRight className="size-3.5" />
            </a>
          </div>
        </div>
      </section>

      <section className="container-page py-16 lg:py-20">
        <div className="relative overflow-hidden rounded-[2rem] bg-ink text-white shadow-soft">
          <Image
            src="/images/promo.jpg"
            alt="Flambée généreuse dans une cheminée"
            fill
            sizes="100vw"
            className="object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/90 to-ink/45" />
          <div className="relative grid gap-10 p-6 sm:p-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:p-14">
            <div>
              <p className="eyebrow !text-brand-300">L’offre de la maison</p>
              <h2 className="mt-3 max-w-xl text-balance font-display text-[2.1rem] leading-[1.02] tracking-[-0.03em] sm:text-[2.9rem]">
                Faites le plein de chaleur,
                <span className="italic text-brand-300"> on s’occupe du reste.</span>
              </h2>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-stone-300">
                Consegna gratuita da {formatPrice(FREE_DELIVERY_THRESHOLD)} d’achat, partout en
                Europe. Un stock d’avance, c’est l’assurance de soirées sans mauvaise surprise.
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Link href="/boutique" className="btn-primary !px-6 !py-3.5">
                  Composer mon stock
                  <ArrowRight className="size-4" />
                </Link>
                <Link
                  href="/livraison"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-bold text-white backdrop-blur transition hover:bg-white/10"
                >
                  <Truck className="size-4 text-brand-300" />
                  Voir les zones de livraison
                </Link>
              </div>
              <p className="mt-4 text-[0.7rem] text-stone-400">
                Il vous manque {formatPrice(remaining)} pour bénéficier de la livraison offerte.
              </p>
            </div>

            <div className="grid gap-3">
              {[
                { icon: Leaf, title: "Un bois vraiment sec", text: "Contrôlé à moins de 18 % di umidità avant chaque départ." },
                { icon: CreditCard, title: "Payez en toute sécurité", text: "Carte bancaire, PayPal ou virement, avec confirmation immédiate." },
                { icon: BadgeCheck, title: "Le prix juste, sans surprise", text: "Consegna calculée à la commande. Aucun frais caché." },
              ].map((item) => (
                <div key={item.title} className="flex gap-3.5 rounded-2xl border border-white/10 bg-white/[0.07] p-4 backdrop-blur">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-600/90 text-white">
                    <item.icon className="size-4" />
                  </span>
                  <div>
                    <p className="text-[0.82rem] font-bold">{item.title}</p>
                    <p className="mt-0.5 text-[0.7rem] leading-relaxed text-stone-300">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="container-page pb-16 lg:pb-24">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="relative">
            <div className="relative aspect-[4/3.5] overflow-hidden rounded-[1.8rem] border border-sand shadow-soft">
              <Image
                src="/images/hero-alt.jpg"
                alt="Réserve de bois intégrée dans un intérieur chaleureux"
                fill
                sizes="(max-width: 1024px) 100vw, 48vw"
                className="object-cover"
              />
            </div>
            <div className="absolute -bottom-5 left-5 right-5 rounded-2xl border border-sand bg-white p-4 shadow-xl sm:left-8 sm:right-auto sm:w-64">
              <p className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-brand-700">
                Le saviez-vous ?
              </p>
              <p className="mt-1.5 font-display text-xl leading-tight text-ink">
                Un bois sec chauffe jusqu’à 30 % de plus.
              </p>
              <p className="mt-1 text-[0.68rem] text-ink-muted">Et encrasse moins votre conduit.</p>
            </div>
          </div>

          <div>
            <p className="eyebrow">La maison Bois & Flamme</p>
            <h2 className="mt-3 text-balance font-display text-[2.2rem] leading-[1.03] tracking-[-0.03em] sm:text-[3rem]">
              Le feu, sans
              <span className="italic text-brand-600"> compromis.</span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-ink-soft sm:text-[0.95rem]">
              Nous sommes une maison européenne, née entre les ateliers de menuiserie et les
              cheminées de famille. Bois & Flamme est né d’une conviction simple : un bon feu
              commence par un bon bois, séché avec patience et livré avec soin.
            </p>
            <ul className="mt-6 space-y-3.5">
              {[
                "Séchage lent à l’air libre, jamais forcé au four.",
                "Essences tracées, issues de scieries et de forêts gérées.",
                "Contrôle de l’humidité et du calibre avant chaque livraison.",
                "Emballage propre, prêt à stocker, sans poussière inutile.",
              ].map((item) => (
                <li key={item} className="flex items-start gap-3 text-[0.85rem] text-ink-soft">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-forest-50 text-forest-700">
                    <Check className="size-3" strokeWidth={3} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/a-propos" className="btn-secondary !px-5 !py-3">
                La nostra storia
                <ArrowRight className="size-4" />
              </Link>
              <a href={`tel:${SITE.phoneHref}`} className="inline-flex items-center gap-2 px-2 py-3 text-sm font-bold text-ink transition hover:text-brand-700">
                <Phone className="size-4 text-brand-600" />
                {SITE.phone}
              </a>
            </div>
          </div>
        </div>

        <div className="mt-16 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-sand bg-sand lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-white px-5 py-6 text-center">
              <p className="font-display text-[1.9rem] leading-none text-ink">{stat.value}</p>
              <p className="mt-2 text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="relative overflow-hidden bg-ink py-16 text-white lg:py-20">
        <div className="grain pointer-events-none absolute inset-0 opacity-30" />
        <div className="container-page relative">
          <SectionHeading
            eyebrow="Simple comme un feu"
            title="Trois étapes, zéro friction."
            description="De la première bûche à la dernière braise, nous avons pensé chaque détail."
            align="center"
            light
          />
          <div className="relative mt-10 grid gap-4 md:grid-cols-3">
            <div className="absolute left-[16%] right-[16%] top-8 hidden h-px bg-gradient-to-r from-transparent via-white/20 to-transparent md:block" />
            {steps.map((step) => (
              <div key={step.number} className="relative rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur">
                <span className="font-display text-3xl text-brand-400">{step.number}</span>
                <h3 className="mt-3 text-lg font-bold">{step.title}</h3>
                <p className="mt-2 text-[0.8rem] leading-relaxed text-stone-300">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-16 lg:py-20">
        <SectionHeading
          eyebrow="Plus de 100 recensioni verificate"
          title="Des foyers, des histoires."
          description="Clientes de France, d’Allemagne, d’Autriche, de Suisse, du Royaume-Uni, du Canada et de Chine : plus de 100 témoignages, dans leur langue d’origine."
          align="center"
        />
        <div className="mt-6 flex flex-wrap justify-center gap-1.5">
          {["France", "Allemagne", "Autriche", "Suisse", "Royaume-Uni", "Canada", "Chine", "Belgique"].map(
            (country) => (
              <span
                key={country}
                className="rounded-full border border-sand bg-white px-2.5 py-1 text-[0.6rem] font-bold text-ink-muted"
              >
                {country}
              </span>
            ),
          )}
        </div>
        <div className="mt-7">
          <TestimonialsSlider testimonials={TESTIMONIALS} />
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[0.68rem] font-semibold text-ink-soft">
          <span className="flex items-center gap-1.5">
            <span className="flex items-center gap-0.5 text-amber-400">
              {Array.from({ length: 5 }).map((_, index) => (
                <Star key={index} className="size-3 fill-current" />
              ))}
            </span>
            4,9/5 sur plus de 500 commandes
          </span>
          <span className="flex items-center gap-1.5">
            <BadgeCheck className="size-3.5 text-forest-500" />
            Avis clients collectés après livraison
          </span>
        </div>
      </section>

      <section className="container-page pb-16 lg:pb-24">
        <div className="grid gap-7 rounded-[1.8rem] border border-sand bg-white p-5 shadow-card sm:p-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-center lg:gap-12">
          <div>
            <p className="eyebrow">Consegna</p>
            <h2 className="mt-2 font-display text-[1.9rem] leading-tight tracking-[-0.02em] sm:text-[2.35rem]">
              Nous livrons près de chez vous.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft">
              Paris, Lyon, Marseille, Bordeaux, Bruxelles, Genève… et partout en Europe sur
              rendez-vous. Consegna gratuita da {formatPrice(FREE_DELIVERY_THRESHOLD)}.
            </p>
            <Link href="/livraison" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-brand-700 transition hover:text-brand-800">
              Voir tous les tarifs et délais
              <ChevronRight className="size-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {DELIVERY_CITIES.slice(0, 6).map((city) => (
              <div key={city.name} className="rounded-xl border border-sand bg-ivory/70 px-3.5 py-3">
                <p className="text-[0.78rem] font-bold text-ink">{city.name}</p>
                <p className="mt-0.5 text-[0.64rem] text-ink-muted">
                  {formatPrice(city.fee)} · {city.eta}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
