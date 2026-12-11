import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BadgeCheck,
  ChevronRight,
  CreditCard,
  Flame,
  Leaf,
  MessageCircle,
  PackageCheck,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductPurchase } from "@/components/product/ProductPurchase";
import { Rating } from "@/components/ui/Rating";
import { getProductBySlug, getRelatedProducts } from "@/lib/queries";
import { SITE } from "@/lib/constants";
import { discountPercent, formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Params = { slug: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Prodotto non trovato" };
  return {
    title: product.name,
    description: product.short_description,
    openGraph: {
      title: product.name,
      description: product.short_description,
      images: [{ url: product.image, alt: product.name }],
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const related = await getRelatedProducts(product.category_id, product.id, 4);
  const discount = discountPercent(product.price, product.compare_price);
  const outOfStock = product.stock <= 0;
  const paragraphs = product.description.split(/\n{2,}/).filter(Boolean);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.short_description,
    image: [product.image],
    sku: `BF-${product.id}`,
    category: product.category_name,
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: product.rating,
      reviewCount: product.reviews_count,
    },
    offers: {
      "@type": "Offer",
      priceCurrency: "EUR",
      price: product.price,
      availability: outOfStock ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
      url: `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/produit/${product.slug}`,
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="border-b border-sand bg-cream/35">
        <div className="container-page flex items-center gap-1.5 py-4 text-[0.68rem] font-medium text-ink-muted">
          <Link href="/" className="transition hover:text-brand-700">
            Home
          </Link>
          <ChevronRight className="size-3" />
          <Link href="/boutique" className="transition hover:text-brand-700">
            Negozio
          </Link>
          <ChevronRight className="size-3" />
          <Link href={`/boutique?categorie=${product.category_slug}`} className="transition hover:text-brand-700">
            {product.category_name}
          </Link>
          <ChevronRight className="size-3" />
          <span className="line-clamp-1 text-ink">{product.name}</span>
        </div>
      </div>

      <section className="container-page py-8 lg:py-12">
        <div className="grid gap-8 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14">
          <div>
            <ProductGallery images={product.gallery} name={product.name} badge={product.badge} />
          </div>

          <div className="lg:pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/boutique?categorie=${product.category_slug}`}
                className="text-[0.66rem] font-bold uppercase tracking-[0.14em] text-brand-700 transition hover:text-brand-800"
              >
                {product.category_name}
              </Link>
              {product.is_featured ? (
                <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[0.58rem] font-bold uppercase tracking-wide text-brand-800">
                   Selezione della casa
                </span>
              ) : null}
            </div>
            <h1 className="mt-2 text-balance font-display text-[2.1rem] leading-[1.04] tracking-[-0.035em] text-ink sm:text-[2.8rem]">
              {product.name}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-4">
              <Rating value={product.rating} count={product.reviews_count} size="md" />
              <span className="h-4 w-px bg-sand-dark" />
              <span className={`inline-flex items-center gap-1.5 text-[0.72rem] font-semibold ${outOfStock ? "text-rose-600" : "text-forest-700"}`}>
                <span className={`size-1.5 rounded-full ${outOfStock ? "bg-rose-500" : "bg-forest-500"}`} />
                {outOfStock ? "Momentaneamente esaurito" : `Disponibile · spedito entro 24 h`}
              </span>
            </div>

            <p className="mt-4 text-[0.92rem] leading-relaxed text-ink-soft">{product.short_description}</p>

            <div className="mt-6 flex flex-wrap items-end gap-3 border-y border-sand py-5">
              <p className="font-display text-[2.15rem] leading-none tracking-[-0.03em] text-ink">
                {formatPrice(product.price)}
              </p>
              <div className="pb-0.5">
                {product.compare_price ? (
                  <p className="text-sm text-ink-muted line-through">{formatPrice(product.compare_price)}</p>
                ) : null}
                <p className="text-[0.7rem] text-ink-muted">{product.unit}</p>
              </div>
              {discount ? (
                <span className="mb-1 rounded-full bg-brand-600 px-2.5 py-1 text-[0.65rem] font-extrabold text-white">
                  Risparmia {discount} %
                </span>
              ) : null}
            </div>

            <ProductPurchase product={product} />

            <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
              <div className="flex gap-3 rounded-xl border border-sand bg-white p-3.5">
                <Truck className="mt-0.5 size-4.5 shrink-0 text-brand-600" />
                <div>
                  <p className="text-[0.75rem] font-bold text-ink">Consegna tracciata</p>
                  <p className="text-[0.66rem] leading-relaxed text-ink-muted">Parigi 24 – 48 h · resto d'Europa 3 – 5 gg.</p>
                </div>
              </div>
              <div className="flex gap-3 rounded-xl border border-sand bg-white p-3.5">
                <ShieldCheck className="mt-0.5 size-4.5 shrink-0 text-forest-500" />
                <div>
                  <p className="text-[0.75rem] font-bold text-ink">Pagamento protetto</p>
                  <p className="text-[0.66rem] leading-relaxed text-ink-muted">Carta di credito, PayPal o bonifico sicuro.</p>
                </div>
              </div>
              <div className="flex gap-3 rounded-xl border border-sand bg-white p-3.5">
                <PackageCheck className="mt-0.5 size-4.5 shrink-0 text-brand-600" />
                <div>
                  <p className="text-[0.75rem] font-bold text-ink">Confezionato con cura</p>
                  <p className="text-[0.66rem] leading-relaxed text-ink-muted">Pronto da conservare, senza polvere inutile.</p>
                </div>
              </div>
              <div className="flex gap-3 rounded-xl border border-sand bg-white p-3.5">
                <Leaf className="mt-0.5 size-4.5 shrink-0 text-forest-500" />
                <div>
                  <p className="text-[0.75rem] font-bold text-ink">Legna controllata</p>
                  <p className="text-[0.66rem] leading-relaxed text-ink-muted">Umidità e calibro verificati prima della partenza.</p>
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-2 rounded-xl bg-cream/65 px-4 py-3.5 text-[0.72rem] sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-center gap-2 text-ink-soft">
                <MessageCircle className="size-4 text-brand-700" />
                Hai una domanda su questo prodotto?
              </p>
              <a
                href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(`Ciao, sono interessato a ${product.name}.`)}`}
                target="_blank"
                rel="noreferrer"
                className="font-bold text-brand-700 transition hover:text-brand-800"
              >
                Scrivi su WhatsApp →
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-sand bg-white">
        <div className="container-page grid gap-10 py-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 lg:py-16">
          <div>
            <p className="eyebrow">Dettagli del prodotto</p>
            <h2 className="mt-2 font-display text-[1.8rem] leading-tight tracking-[-0.02em] sm:text-[2.2rem]">
              Il dettaglio che fa la differenza.
            </h2>
            <div className="mt-5 space-y-4 text-[0.88rem] leading-relaxed text-ink-soft">
              {paragraphs.map((paragraph) => (
                <p key={paragraph.slice(0, 40)}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              {[
                { icon: Flame, title: "Bella fiamma", text: "Una combustione stabile e regolare." },
                { icon: ShieldCheck, title: "Qualità seguita", text: "Ogni lotto è controllato prima della consegna." },
                { icon: BadgeCheck, title: "Consulenza inclusa", text: "Ti aiutiamo a iniziare nel modo giusto." },
              ].map((item) => (
                <div key={item.title} className="rounded-xl border border-sand bg-ivory/60 p-3.5">
                  <item.icon className="size-4 text-brand-600" />
                  <p className="mt-2 text-[0.75rem] font-bold text-ink">{item.title}</p>
                  <p className="mt-0.5 text-[0.65rem] leading-relaxed text-ink-muted">{item.text}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <p className="eyebrow">Scheda tecnica</p>
            <h2 className="mt-2 font-display text-[1.8rem] leading-tight tracking-[-0.02em] sm:text-[2.2rem]">
              Tutto da sapere.
            </h2>
            <dl className="mt-5 overflow-hidden rounded-2xl border border-sand">
              {product.specs.map((spec, index) => (
                <div
                  key={`${spec.label}-${index}`}
                  className={`grid grid-cols-[1fr_1.2fr] gap-3 px-4 py-3 text-[0.78rem] ${
                    index % 2 === 0 ? "bg-ivory/70" : "bg-white"
                  }`}
                >
                  <dt className="font-semibold text-ink-muted">{spec.label}</dt>
                  <dd className="font-semibold text-ink">{spec.value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-4 flex items-center gap-2 rounded-xl bg-forest-50 p-3.5 text-[0.7rem] text-forest-700">
              <CreditCard className="size-4 shrink-0" />
              Prezzo visualizzato in euro, IVA inclusa. Pagamento sicuro.
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 ? (
        <section className="container-page py-12 lg:py-16">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Da completare</p>
              <h2 className="mt-2 font-display text-[1.8rem] leading-tight tracking-[-0.02em] sm:text-[2.2rem]">
                Della stessa famiglia.
              </h2>
            </div>
            <Link href={`/boutique?categorie=${product.category_slug}`} className="hidden text-sm font-bold text-brand-700 transition hover:text-brand-800 sm:block">
              Vedi la categoria →
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : (
        <div className="container-page py-8">
          <Image
            src="/images/detail-feu.jpg"
            alt=""
            width={1200}
            height={300}
            className="h-36 w-full rounded-2xl object-cover opacity-80"
          />
        </div>
      )}
    </>
  );
}
