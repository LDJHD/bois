import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Flame, PackageCheck } from "lucide-react";
import { AddToCartButton } from "@/components/product/AddToCartButton";
import { Rating } from "@/components/ui/Rating";
import { getMinimumQuantity } from "@/lib/constants";
import { discountPercent, formatPrice } from "@/lib/utils";
import type { Product } from "@/lib/types";

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const discount = discountPercent(product.price, product.compare_price);
  const outOfStock = product.stock <= 0;
  const minimum = getMinimumQuantity(product.price);

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-[1.35rem] border border-sand/80 bg-white shadow-[0_1px_2px_rgba(39,30,22,0.03),0_22px_48px_-38px_rgba(39,30,22,0.5)] transition duration-300 hover:-translate-y-1 hover:border-sand-dark hover:shadow-[0_24px_50px_-30px_rgba(39,30,22,0.38)]">
      <div className="relative">
        <Link
          href={`/produit/${product.slug}`}
          className="relative block aspect-[4/5] overflow-hidden bg-cream"
          aria-label={product.name}
        >
          <Image
            src={product.image}
            alt={product.name}
            fill
            priority={priority}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className={`object-cover transition duration-700 group-hover:scale-[1.045] ${outOfStock ? "opacity-60 grayscale-[35%]" : ""}`}
          />
          <span className="absolute inset-0 bg-gradient-to-t from-ink/25 via-transparent to-transparent opacity-0 transition duration-300 group-hover:opacity-100" />
        </Link>

        <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <div className="flex flex-col items-start gap-1.5">
            {product.badge ? (
              <span className="rounded-full bg-ink/90 px-2.5 py-1 text-[0.6rem] font-bold uppercase tracking-[0.1em] text-white backdrop-blur">
                {product.badge}
              </span>
            ) : null}
            {discount ? (
              <span className="rounded-full bg-brand-600 px-2.5 py-1 text-[0.62rem] font-extrabold text-white shadow-sm">
                −{discount} %
              </span>
            ) : null}
          </div>
          {!outOfStock ? (
            <div className="pointer-events-auto">
              <AddToCartButton product={product} variant="icon" />
            </div>
          ) : (
            <span className="rounded-full bg-white/90 px-2.5 py-1 text-[0.6rem] font-bold uppercase tracking-wide text-ink-soft backdrop-blur">
              Épuisé
            </span>
          )}
        </div>

        {product.stock > 0 && product.stock <= 10 ? (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-white/92 px-2.5 py-1 text-[0.62rem] font-bold text-brand-800 shadow-sm backdrop-blur">
            <Flame className="size-3 text-brand-600" />
            Plus que {product.stock} en stock
          </span>
        ) : null}
        {product.stock > 10 ? (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-white/88 px-2.5 py-1 text-[0.62rem] font-semibold text-forest-700 shadow-sm backdrop-blur">
            <PackageCheck className="size-3" />
            Disponibile
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <Link
          href={`/boutique?categorie=${product.category_slug}`}
          className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-ink-muted transition hover:text-brand-700"
        >
          {product.category_name}
        </Link>
        <Link href={`/produit/${product.slug}`} className="mt-1.5 block">
          <h3 className="line-clamp-2 min-h-[2.5rem] text-[0.95rem] font-bold leading-snug text-ink transition group-hover:text-brand-800">
            {product.name}
          </h3>
        </Link>
        <div className="mt-2">
          <Rating value={product.rating} count={product.reviews_count} size="xs" />
        </div>
        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <div>
            <p className="font-display text-[1.22rem] font-semibold leading-none tracking-[-0.02em] text-ink">
              {formatPrice(product.price)}
            </p>
            <p className="mt-1 text-[0.68rem] text-ink-muted">
              {product.compare_price ? (
                <span className="mr-1.5 line-through">{formatPrice(product.compare_price)}</span>
              ) : null}
              {minimum > 1 ? `da ${minimum} unités · ` : ""}
              {product.unit}
            </p>
          </div>
          <Link
            href={`/produit/${product.slug}`}
            aria-label={`Voir ${product.name}`}
            className="grid size-8 shrink-0 place-items-center rounded-full border border-sand text-ink-muted transition group-hover:border-brand-500 group-hover:bg-brand-600 group-hover:text-white"
          >
            <ArrowUpRight className="size-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
