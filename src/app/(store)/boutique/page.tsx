import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Flame,
  PackageSearch,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { ProductCard } from "@/components/product/ProductCard";
import { SortSelect } from "@/components/product/SortSelect";
import { getCategories, getProducts } from "@/lib/queries";
import { formatNumber, formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "La boutique — bûches, granulés, charbon & poêles",
  description:
    "Parcourez tous nos bois de chauffage, granulés, charbons, allume-feu et accessoires. Prix en euros, livraison en Europe, paiement sécurisé en ligne.",
};

type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function toInt(value: string | string[] | undefined): number | undefined {
  const raw = first(value);
  if (!raw) return undefined;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
}

const priceBands = [
  { label: "Moins de 20 €", min: undefined, max: 20 },
  { label: "20 – 100 €", min: 20, max: 100 },
  { label: "100 – 500 €", min: 100, max: 500 },
  { label: "Plus de 500 €", min: 500, max: undefined },
];

export default async function ShopPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const category = first(sp.categorie) || "";
  const q = (first(sp.q) || "").trim();
  const sort = first(sp.tri) || "featured";
  const min = toInt(sp.min);
  const max = toInt(sp.max);
  const inStock = first(sp.stock) === "1";
  const page = toInt(sp.page) || 1;

  const [categories, result] = await Promise.all([
    getCategories(),
    getProducts({ category: category || undefined, q: q || undefined, sort, min, max, inStock, page, pageSize: 12 }),
  ]);

  const activeCategory = categories.find((item) => item.slug === category);
  const totalProducts = categories.reduce((sum, item) => sum + (item.product_count ?? 0), 0);

  function buildHref(overrides: Record<string, string | number | undefined | null>): string {
    const params = new URLSearchParams();
    const current: Record<string, string> = {};
    if (category) current.categorie = category;
    if (q) current.q = q;
    if (sort && sort !== "featured") current.tri = sort;
    if (min) current.min = String(min);
    if (max) current.max = String(max);
    if (inStock) current.stock = "1";
    if (page > 1) current.page = String(page);
    const merged = { ...current, ...overrides };
    for (const [key, value] of Object.entries(merged)) {
      if (value === undefined || value === null || value === "") continue;
      params.set(key, String(value));
    }
    const query = params.toString();
    return query ? `/boutique?${query}` : "/boutique";
  }

  const title = activeCategory ? activeCategory.name : q ? `Résultats pour « ${q} »` : "Tout le catalogue";
  const activeFilters = [
    activeCategory
      ? { label: activeCategory.name, href: buildHref({ categorie: undefined, page: undefined }) }
      : null,
    q ? { label: `« ${q} »`, href: buildHref({ q: undefined, page: undefined }) } : null,
    min || max
      ? {
          label: `${min ? `dès ${formatPrice(min)}` : ""}${min && max ? " · " : ""}${max ? `jusqu’à ${formatPrice(max)}` : ""}`,
          href: buildHref({ min: undefined, max: undefined, page: undefined }),
        }
      : null,
    inStock ? { label: "En stock", href: buildHref({ stock: undefined, page: undefined }) } : null,
  ].filter(Boolean) as Array<{ label: string; href: string }>;

  const filterPanel = (
    <div className="space-y-6">
      <div>
        <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-ink-muted">Catégories</p>
        <nav className="mt-2.5 flex flex-col">
          <Link
            href={buildHref({ categorie: undefined, page: undefined })}
            className={`flex items-center justify-between rounded-lg px-2.5 py-2 text-[0.82rem] font-semibold transition ${
              !activeCategory ? "bg-ink text-white" : "text-ink-soft hover:bg-ivory hover:text-ink"
            }`}
          >
            Toutes les références
            <span className={`text-[0.65rem] ${!activeCategory ? "text-white/60" : "text-ink-muted"}`}>
              {totalProducts}
            </span>
          </Link>
          {categories.map((item) => {
            const active = activeCategory?.slug === item.slug;
            return (
              <Link
                key={item.id}
                href={buildHref({ categorie: item.slug, page: undefined })}
                className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-[0.82rem] font-semibold transition ${
                  active ? "bg-ink text-white" : "text-ink-soft hover:bg-ivory hover:text-ink"
                }`}
              >
                <span className="flex items-center gap-2">
                  {active ? <Flame className="size-3.5 text-brand-400" /> : null}
                  {item.name}
                </span>
                <span className={`text-[0.65rem] ${active ? "text-white/60" : "text-ink-muted"}`}>
                  {item.product_count ?? 0}
                </span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-sand pt-5">
        <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-ink-muted">Budget</p>
        <div className="mt-2.5 flex flex-col gap-1">
          {priceBands.map((band) => {
            const active = min === band.min && max === band.max;
            return (
              <Link
                key={band.label}
                href={buildHref({ min: band.min, max: band.max, page: undefined })}
                className={`rounded-lg px-2.5 py-1.5 text-[0.78rem] font-medium transition ${
                  active ? "bg-brand-50 text-brand-800" : "text-ink-soft hover:bg-ivory hover:text-ink"
                }`}
              >
                {band.label}
              </Link>
            );
          })}
        </div>
        <form action="/boutique" method="get" className="mt-3 flex items-center gap-2">
          {category ? <input type="hidden" name="categorie" value={category} /> : null}
          {q ? <input type="hidden" name="q" value={q} /> : null}
          {sort !== "featured" ? <input type="hidden" name="tri" value={sort} /> : null}
          <input
            type="number"
            name="min"
            min={0}
            step={1}
            defaultValue={min}
            placeholder="Min"
            aria-label="Prix minimum"
            className="h-9 w-full min-w-0 rounded-lg border border-sand-dark bg-white px-2.5 text-[0.75rem] outline-none focus:border-brand-400"
          />
          <span className="text-ink-muted">—</span>
          <input
            type="number"
            name="max"
            min={0}
            step={1}
            defaultValue={max}
            placeholder="Max"
            aria-label="Prix maximum"
            className="h-9 w-full min-w-0 rounded-lg border border-sand-dark bg-white px-2.5 text-[0.75rem] outline-none focus:border-brand-400"
          />
          <button type="submit" className="grid size-9 shrink-0 place-items-center rounded-lg bg-ink text-white transition hover:bg-brand-600" aria-label="Appliquer le budget">
            <ChevronRight className="size-4" />
          </button>
        </form>
      </div>

      <div className="border-t border-sand pt-5">
        <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-ink-muted">Disponibilité</p>
        <Link
          href={buildHref({ stock: inStock ? undefined : "1", page: undefined })}
          className="mt-2.5 flex items-center justify-between rounded-lg px-2.5 py-2 text-[0.8rem] font-semibold text-ink-soft transition hover:bg-ivory hover:text-ink"
        >
          En stock uniquement
          <span
            className={`relative h-5 w-9 rounded-full transition ${inStock ? "bg-brand-600" : "bg-sand-dark"}`}
            aria-hidden="true"
          >
            <span
              className={`absolute top-0.5 size-4 rounded-full bg-white shadow-sm transition ${inStock ? "left-[1.1rem]" : "left-0.5"}`}
            />
          </span>
        </Link>
      </div>

      <div className="rounded-xl bg-cream/70 p-4">
        <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-brand-800">Besoin d’aide ?</p>
        <p className="mt-1.5 font-display text-lg leading-tight text-ink">Un doute sur la quantité ?</p>
        <p className="mt-1 text-[0.7rem] leading-relaxed text-ink-soft">
          Dites-nous quelle surface vous chauffez, nous calculons le stock qu’il vous faut.
        </p>
        <Link href="/contact" className="mt-3 inline-flex items-center gap-1 text-[0.72rem] font-bold text-brand-700 hover:text-brand-800">
          Nous écrire
          <ChevronRight className="size-3.5" />
        </Link>
      </div>
    </div>
  );

  return (
    <>
      <section className="relative overflow-hidden border-b border-sand bg-cream/60">
        <div className="grain pointer-events-none absolute inset-0 opacity-40" />
        <div className="container-page relative py-9 sm:py-12">
          <nav className="flex items-center gap-1.5 text-[0.68rem] font-medium text-ink-muted">
            <Link href="/" className="transition hover:text-brand-700">
              Accueil
            </Link>
            <ChevronRight className="size-3" />
            <span className="text-ink">Boutique</span>
            {activeCategory ? (
              <>
                <ChevronRight className="size-3" />
                <span className="text-ink">{activeCategory.name}</span>
              </>
            ) : null}
          </nav>
          <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">Le catalogue</p>
              <h1 className="mt-2 font-display text-[2.2rem] leading-none tracking-[-0.035em] sm:text-[3rem]">
                {title}
              </h1>
              <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-ink-soft">
                {activeCategory?.description ||
                  "Du bois sec prêt à brûler aux poêles qui transforment votre salon. Tout est sélectionné, contrôlé et livré par nos soins."}
              </p>
            </div>
            <p className="shrink-0 rounded-full border border-sand bg-white px-3.5 py-1.5 text-[0.7rem] font-semibold text-ink-soft">
              {formatNumber(result.total)} référence{result.total > 1 ? "s" : ""} · {result.pages} page{result.pages > 1 ? "s" : ""}
            </p>
          </div>
        </div>
      </section>

      <section className="container-page py-8 lg:py-10">
        <div className="grid gap-7 lg:grid-cols-[15.5rem_1fr] lg:gap-9">
          <aside className="hidden lg:block">
            <div className="sticky top-[9.5rem] rounded-2xl border border-sand bg-white p-4 shadow-card">{filterPanel}</div>
          </aside>

          <div>
            <details className="mb-4 rounded-2xl border border-sand bg-white p-3 lg:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-bold text-ink">
                <span className="flex items-center gap-2">
                  <SlidersHorizontal className="size-4 text-brand-600" />
                  Filtrer le catalogue
                </span>
                <span className="text-[0.68rem] font-medium text-ink-muted">
                  {activeFilters.length ? `${activeFilters.length} filtre${activeFilters.length > 1 ? "s" : ""}` : "Aucun filtre"}
                </span>
              </summary>
              <div className="mt-4 border-t border-sand pt-4">{filterPanel}</div>
            </details>

            <div className="flex flex-col gap-4 border-b border-sand pb-4 sm:flex-row sm:items-center sm:justify-between">
              <form action="/boutique" method="get" className="relative w-full max-w-md">
                {category ? <input type="hidden" name="categorie" value={category} /> : null}
                {sort !== "featured" ? <input type="hidden" name="tri" value={sort} /> : null}
                {min ? <input type="hidden" name="min" value={min} /> : null}
                {max ? <input type="hidden" name="max" value={max} /> : null}
                {inStock ? <input type="hidden" name="stock" value="1" /> : null}
                <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted" />
                <input
                  type="search"
                  name="q"
                  defaultValue={q}
                  placeholder="Rechercher un produit, une essence…"
                  aria-label="Rechercher dans la boutique"
                  className="h-10 w-full rounded-full border border-sand-dark bg-white pl-10 pr-20 text-[0.8rem] text-ink outline-none transition placeholder:text-ink-muted focus:border-brand-400 focus:ring-4 focus:ring-brand-500/10"
                />
                <button type="submit" className="absolute right-1 top-1 h-8 rounded-full bg-ink px-3 text-[0.7rem] font-bold text-white transition hover:bg-brand-600">
                  Chercher
                </button>
              </form>
              <div className="flex items-center justify-between gap-3 sm:justify-end">
                <span className="text-[0.7rem] text-ink-muted">
                  Affichage {(result.page - 1) * 12 + (result.items.length ? 1 : 0)}–
                  {(result.page - 1) * 12 + result.items.length} sur {formatNumber(result.total)}
                </span>
                <SortSelect value={sort} />
              </div>
            </div>

            {activeFilters.length > 0 ? (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {activeFilters.map((filter) => (
                  <Link
                    key={filter.label}
                    href={filter.href}
                    className="inline-flex items-center gap-1.5 rounded-full border border-sand bg-white px-2.5 py-1 text-[0.68rem] font-semibold text-ink-soft transition hover:border-brand-300 hover:text-brand-800"
                  >
                    {filter.label}
                    <X className="size-3" />
                  </Link>
                ))}
                <Link href="/boutique" className="text-[0.68rem] font-bold text-brand-700 hover:text-brand-800">
                  Tout effacer
                </Link>
              </div>
            ) : null}

            {result.items.length > 0 ? (
              <div className="mt-5 grid grid-cols-2 gap-3.5 sm:gap-4 xl:grid-cols-4">
                {result.items.map((product, index) => (
                  <ProductCard key={product.id} product={product} priority={index < 2} />
                ))}
              </div>
            ) : (
              <div className="mt-7 flex flex-col items-center rounded-2xl border border-dashed border-sand-dark bg-white px-6 py-16 text-center">
                <span className="grid size-14 place-items-center rounded-full bg-cream text-brand-700">
                  <PackageSearch className="size-7" />
                </span>
                <h2 className="mt-4 font-display text-2xl text-ink">Aucun produit ne correspond</h2>
                <p className="mt-2 max-w-sm text-sm text-ink-soft">
                  Essayez avec un autre mot-clé, une autre catégorie ou élargissez votre budget.
                </p>
                <Link href="/boutique" className="btn-primary mt-6 !px-5 !py-3 text-sm">
                  Réinitialiser les filtres
                </Link>
              </div>
            )}

            {result.pages > 1 ? (
              <nav className="mt-9 flex items-center justify-center gap-1.5" aria-label="Pagination">
                <Link
                  href={buildHref({ page: Math.max(1, result.page - 1) })}
                  aria-disabled={result.page === 1}
                  className={`grid size-9 place-items-center rounded-full border border-sand bg-white text-ink-soft transition hover:border-brand-300 hover:text-brand-700 ${
                    result.page === 1 ? "pointer-events-none opacity-40" : ""
                  }`}
                  aria-label="Page précédente"
                >
                  <ChevronLeft className="size-4" />
                </Link>
                {Array.from({ length: result.pages }).map((_, index) => {
                  const pageNumber = index + 1;
                  if (result.pages > 7 && Math.abs(pageNumber - result.page) > 2 && pageNumber !== 1 && pageNumber !== result.pages) {
                    return pageNumber === 2 || pageNumber === result.pages - 1 ? (
                      <span key={pageNumber} className="px-1 text-xs text-ink-muted">
                        …
                      </span>
                    ) : null;
                  }
                  return (
                    <Link
                      key={pageNumber}
                      href={buildHref({ page: pageNumber })}
                      className={`grid size-9 place-items-center rounded-full text-[0.75rem] font-bold transition ${
                        pageNumber === result.page
                          ? "bg-ink text-white"
                          : "border border-sand bg-white text-ink-soft hover:border-brand-300 hover:text-brand-700"
                      }`}
                      aria-current={pageNumber === result.page ? "page" : undefined}
                    >
                      {pageNumber}
                    </Link>
                  );
                })}
                <Link
                  href={buildHref({ page: Math.min(result.pages, result.page + 1) })}
                  aria-disabled={result.page === result.pages}
                  className={`grid size-9 place-items-center rounded-full border border-sand bg-white text-ink-soft transition hover:border-brand-300 hover:text-brand-700 ${
                    result.page === result.pages ? "pointer-events-none opacity-40" : ""
                  }`}
                  aria-label="Page suivante"
                >
                  <ChevronRight className="size-4" />
                </Link>
              </nav>
            ) : null}

            <div className="mt-10 overflow-hidden rounded-2xl bg-ink text-white">
              <div className="relative grid gap-4 p-6 sm:grid-cols-[1fr_auto] sm:items-center">
                <Image
                  src="/images/detail-buches.jpg"
                  alt=""
                  width={220}
                  height={140}
                  className="pointer-events-none absolute -right-4 -top-6 hidden h-40 w-56 rounded-2xl object-cover opacity-20 sm:block"
                />
                <div className="relative">
                  <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-brand-300">Conseil de la maison</p>
                  <p className="mt-1 font-display text-xl leading-tight sm:text-2xl">
                    Un stère bien stocké, c’est une saison de flambées réussies.
                  </p>
                  <p className="mt-1.5 text-[0.75rem] text-stone-300">
                    Empilez sur une palette, à l’abri de la pluie, en laissant l’air circuler.
                  </p>
                </div>
                <Link href="/faq" className="relative inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-[0.72rem] font-bold transition hover:bg-white/20">
                  Nos conseils
                  <ChevronRight className="size-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
