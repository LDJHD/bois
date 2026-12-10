import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import { ConfirmSubmit } from "@/components/admin/ConfirmSubmit";
import { deleteProductAction, toggleProductActiveAction } from "@/app/admin/actions";
import { getAdminProducts } from "@/lib/queries";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Produits",
};

type SearchParams = { q?: string; message?: string };

export default async function AdminProductsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const query = (params.q || "").trim().toLowerCase();
  const allProducts = await getAdminProducts();
  const products = query
    ? allProducts.filter(
        (product) =>
          product.name.toLowerCase().includes(query) ||
          product.slug.toLowerCase().includes(query) ||
          product.category_name.toLowerCase().includes(query),
      )
    : allProducts;

  const activeCount = allProducts.filter((product) => product.is_active).length;
  const featuredCount = allProducts.filter((product) => product.is_featured).length;
  const lowStockCount = allProducts.filter((product) => product.is_active && product.stock <= 10).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-brand-700">Catalogue</p>
          <h2 className="mt-1 font-display text-[2rem] leading-none tracking-[-0.03em] text-ink sm:text-[2.5rem]">
            Vos produits
          </h2>
          <p className="mt-2 text-sm text-ink-soft">
            Gérez les fiches, les prix et les stocks de la boutique.
          </p>
        </div>
        <Link href="/admin/produits/nouveau" className="btn-primary !px-4 !py-3 text-xs">
          <Plus className="size-4" />
          Ajouter un produit
        </Link>
      </div>

      {params.message ? (
        <p className="flex items-center gap-2 rounded-xl border border-forest-500/20 bg-forest-50 p-3 text-xs font-medium text-forest-700">
          <CheckCircle2 className="size-4 shrink-0" />
          {params.message}
        </p>
      ) : null}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "Produits au total", value: allProducts.length, tone: "text-ink" },
          { label: "Publiés", value: activeCount, tone: "text-forest-700" },
          { label: "Sélection maison", value: featuredCount, tone: "text-brand-700" },
          { label: "Stocks faibles", value: lowStockCount, tone: "text-amber-700" },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl border border-sand bg-white px-4 py-3 shadow-card">
            <p className={`font-display text-2xl leading-none ${stat.tone}`}>{stat.value}</p>
            <p className="mt-1.5 text-[0.62rem] font-semibold uppercase tracking-wide text-ink-muted">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-sand bg-white shadow-card">
        <div className="flex flex-col gap-3 border-b border-sand px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <form action="/admin/produits" method="get" className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-ink-muted" />
            <input
              type="search"
              name="q"
              defaultValue={params.q || ""}
              placeholder="Rechercher un produit…"
              className="h-9 w-full rounded-full border border-sand-dark bg-white pl-8.5 pr-3 text-[0.72rem] outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-500/10"
              aria-label="Rechercher un produit"
            />
          </form>
          <p className="text-[0.65rem] text-ink-muted">
            {products.length} produit{products.length > 1 ? "s" : ""} affiché{products.length > 1 ? "s" : ""}
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[54rem] text-left text-[0.72rem]">
            <thead className="bg-ivory/70 text-[0.58rem] uppercase tracking-[0.12em] text-ink-muted">
              <tr>
                <th className="px-4 py-2.5 font-bold sm:px-5">Produit</th>
                <th className="px-3 py-2.5 font-bold">Catégorie</th>
                <th className="px-3 py-2.5 font-bold">Prix</th>
                <th className="px-3 py-2.5 font-bold">Stock</th>
                <th className="px-3 py-2.5 font-bold">État</th>
                <th className="px-4 py-2.5 text-right font-bold sm:px-5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand/70">
              {products.map((product) => (
                <tr key={product.id} className={`transition hover:bg-ivory/50 ${!product.is_active ? "opacity-65" : ""}`}>
                  <td className="px-4 py-3 sm:px-5">
                    <div className="flex items-center gap-3">
                      <div className="relative size-11 shrink-0 overflow-hidden rounded-lg bg-cream">
                        <Image src={product.image} alt="" fill sizes="44px" className="object-cover" />
                      </div>
                      <div className="min-w-0">
                        <Link href={`/admin/produits/${product.id}`} className="line-clamp-1 font-bold text-ink hover:text-brand-700">
                          {product.name}
                        </Link>
                        <p className="mt-0.5 flex items-center gap-1.5 text-[0.6rem] text-ink-muted">
                          {product.is_featured ? (
                            <span className="inline-flex items-center gap-0.5 text-brand-700">
                              <Star className="size-2.5 fill-current" /> Sélection
                            </span>
                          ) : (
                            <span>#{product.id}</span>
                          )}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-[0.66rem] text-ink-soft">{product.category_name}</td>
                  <td className="px-3 py-3 font-bold text-ink">{formatPrice(product.price)}</td>
                  <td className="px-3 py-3">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[0.6rem] font-bold ${
                        product.stock <= 0
                          ? "bg-rose-50 text-rose-700"
                          : product.stock <= 10
                            ? "bg-amber-50 text-amber-700"
                            : "bg-forest-50 text-forest-700"
                      }`}
                    >
                      {product.stock <= 10 ? <AlertTriangle className="size-2.5" /> : null}
                      {product.stock}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-[0.58rem] font-bold ring-1 ${
                        product.is_active
                          ? "bg-forest-50 text-forest-700 ring-forest-500/20"
                          : "bg-stone-100 text-stone-600 ring-stone-200"
                      }`}
                    >
                      {product.is_active ? "En ligne" : "Masqué"}
                    </span>
                  </td>
                  <td className="px-4 py-3 sm:px-5">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={`/produit/${product.slug}`}
                        target="_blank"
                        className="grid size-8 place-items-center rounded-lg text-ink-muted transition hover:bg-ivory hover:text-ink"
                        title="Voir sur le site"
                        aria-label="Voir sur le site"
                      >
                        <Eye className="size-3.5" />
                      </Link>
                      <Link
                        href={`/admin/produits/${product.id}`}
                        className="grid size-8 place-items-center rounded-lg text-ink-muted transition hover:bg-ivory hover:text-brand-700"
                        title="Modifier"
                        aria-label="Modifier"
                      >
                        <Pencil className="size-3.5" />
                      </Link>
                      <form action={toggleProductActiveAction}>
                        <input type="hidden" name="id" value={product.id} />
                        <input type="hidden" name="next" value={product.is_active ? "0" : "1"} />
                        <button
                          type="submit"
                          className="grid size-8 place-items-center rounded-lg text-ink-muted transition hover:bg-ivory hover:text-amber-700"
                          title={product.is_active ? "Masquer" : "Publier"}
                          aria-label={product.is_active ? "Masquer" : "Publier"}
                        >
                          {product.is_active ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                        </button>
                      </form>
                      <form action={deleteProductAction}>
                        <input type="hidden" name="id" value={product.id} />
                        <ConfirmSubmit
                          message={`Supprimer définitivement « ${product.name} » ? Cette action est irréversible.`}
                          className="grid size-8 place-items-center rounded-lg text-ink-muted transition hover:bg-rose-50 hover:text-rose-600"
                          title="Supprimer"
                          ariaLabel="Supprimer"
                        >
                          <Trash2 className="size-3.5" />
                        </ConfirmSubmit>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
              {products.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center">
                    <p className="text-sm font-semibold text-ink">Aucun produit trouvé.</p>
                    <p className="mt-1 text-[0.7rem] text-ink-muted">Modifiez votre recherche ou créez un nouveau produit.</p>
                    <Link href="/admin/produits/nouveau" className="btn-primary mt-4 !px-4 !py-2.5 text-xs">
                      <Plus className="size-3.5" />
                      Créer un produit
                    </Link>
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
