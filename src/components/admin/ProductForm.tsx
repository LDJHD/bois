"use client";

import { useActionState, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ImagePlus,
  Loader2,
  Plus,
  Save,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { saveProductAction, type ProductFormState } from "@/app/admin/actions";
import { slugify } from "@/lib/utils";
import type { Category, Product, ProductSpec } from "@/lib/types";

const initialState: ProductFormState = { status: "idle" };

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1 text-[0.65rem] text-rose-600">{message}</p>;
}

export function ProductForm({ product, categories }: { product?: Product; categories: Category[] }) {
  const [state, formAction, pending] = useActionState(saveProductAction, initialState);
  const [image, setImage] = useState(product?.image || "");
  const [gallery, setGallery] = useState((product?.gallery || []).join("\n"));
  const [specs, setSpecs] = useState<ProductSpec[]>(
    product?.specs?.length ? product.specs : [{ label: "", value: "" }],
  );
  const [name, setName] = useState(product?.name || "");
  const [slug, setSlug] = useState(product?.slug || "");
  const [slugTouched, setSlugTouched] = useState(Boolean(product?.slug));
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const galleryItems = Array.from(
    new Set(
      gallery
        .split(/[\n,]/)
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  );

  function onNameChange(value: string) {
    setName(value);
    if (!slugTouched) setSlug(slugify(value));
  }

  function updateSpec(index: number, key: keyof ProductSpec, value: string) {
    setSpecs((current) => current.map((spec, i) => (i === index ? { ...spec, [key]: value } : spec)));
  }

  async function onUpload(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    try {
      const body = new FormData();
      body.append("file", file);
      const response = await fetch("/api/admin/upload", { method: "POST", body });
      const data = (await response.json().catch(() => ({}))) as { url?: string; message?: string };
      if (!response.ok || !data.url) throw new Error(data.message || "Téléversement impossible.");
      setImage(data.url);
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "Téléversement impossible.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  const errorFor = (key: string) => (state.status === "error" ? state.fieldErrors?.[key]?.[0] : undefined);

  return (
    <form action={formAction} className="space-y-5">
      {product ? <input type="hidden" name="id" value={product.id} /> : null}
      <input type="hidden" name="image" value={image} />
      <input type="hidden" name="gallery" value={galleryItems.join("\n")} />
      <input type="hidden" name="specs" value={JSON.stringify(specs.filter((spec) => spec.label && spec.value))} />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link href="/admin/produits" className="inline-flex items-center gap-1 text-[0.68rem] font-bold text-ink-muted transition hover:text-brand-700">
            <ArrowLeft className="size-3.5" />
            Retour aux produits
          </Link>
          <p className="mt-2 text-[0.62rem] font-bold uppercase tracking-[0.16em] text-brand-700">
            {product ? "Fiche produit" : "Nouveau produit"}
          </p>
          <h2 className="mt-1 font-display text-[2rem] leading-none tracking-[-0.03em] text-ink sm:text-[2.5rem]">
            {product ? product.name : "Ajouter au catalogue"}
          </h2>
          <p className="mt-2 text-sm text-ink-soft">
            {product ? "Mettez à jour les informations visibles sur la boutique." : "Renseignez les informations essentielles, vous pourrez les modifier à tout moment."}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/produits" className="btn-secondary !px-4 !py-2.5 text-xs">
            Annuler
          </Link>
          <button type="submit" disabled={pending} className="btn-primary !px-4 !py-2.5 text-xs">
            {pending ? <Loader2 className="size-3.5 animate-spin" /> : <Save className="size-3.5" />}
            {pending ? "Enregistrement…" : product ? "Enregistrer" : "Créer le produit"}
          </button>
        </div>
      </div>

      {state.status === "error" ? (
        <p className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          {state.message || "Certains champs doivent être corrigés."}
        </p>
      ) : null}

      <div className="grid gap-5 xl:grid-cols-[1.4fr_0.6fr]">
        <div className="space-y-5">
          <section className="rounded-2xl border border-sand bg-white p-5 shadow-card">
            <h3 className="text-sm font-bold text-ink">Informations principales</h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="name" className="mb-1.5 block text-[0.7rem] font-semibold text-ink-soft">
                  Nom du produit <span className="text-brand-600">*</span>
                </label>
                <input
                  id="name"
                  name="name"
                  value={name}
                  onChange={(event) => onNameChange(event.target.value)}
                  placeholder="Ex. Stère de chêne séché 12 mois"
                  className="field"
                />
                <FieldError message={errorFor("name")} />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="slug" className="mb-1.5 block text-[0.7rem] font-semibold text-ink-soft">
                  Slug URL
                </label>
                <input
                  id="slug"
                  name="slug"
                  value={slug}
                  onChange={(event) => {
                    setSlug(event.target.value);
                    setSlugTouched(true);
                  }}
                  placeholder="stere-chene-seche-12-mois"
                  className="field font-mono !text-[0.78rem]"
                />
                <p className="mt-1 text-[0.62rem] text-ink-muted">/produit/{slug || "votre-produit"}</p>
                <FieldError message={errorFor("slug")} />
              </div>

              <div>
                <label htmlFor="category_id" className="mb-1.5 block text-[0.7rem] font-semibold text-ink-soft">
                  Catégorie <span className="text-brand-600">*</span>
                </label>
                <select
                  id="category_id"
                  name="category_id"
                  defaultValue={product?.category_id || categories[0]?.id}
                  className="field cursor-pointer"
                >
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
                <FieldError message={errorFor("category_id")} />
              </div>

              <div>
                <label htmlFor="unit" className="mb-1.5 block text-[0.7rem] font-semibold text-ink-soft">
                  Unité de vente <span className="text-brand-600">*</span>
                </label>
                <input
                  id="unit"
                  name="unit"
                  defaultValue={product?.unit || "l’unité"}
                  placeholder="le stère, le sac de 15 kg…"
                  className="field"
                />
                <FieldError message={errorFor("unit")} />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="short_description" className="mb-1.5 block text-[0.7rem] font-semibold text-ink-soft">
                  Description courte <span className="text-brand-600">*</span>
                </label>
                <textarea
                  id="short_description"
                  name="short_description"
                  rows={2}
                  defaultValue={product?.short_description || ""}
                  placeholder="Une phrase claire qui résume le produit et son bénéfice principal."
                  className="field resize-none"
                />
                <FieldError message={errorFor("short_description")} />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="description" className="mb-1.5 block text-[0.7rem] font-semibold text-ink-soft">
                  Description complète <span className="text-brand-600">*</span>
                </label>
                <textarea
                  id="description"
                  name="description"
                  rows={8}
                  defaultValue={product?.description || ""}
                  placeholder="Détaillez l’essence, le séchage, l’usage, les conseils… Séparez les paragraphes par une ligne vide."
                  className="field resize-y"
                />
                <FieldError message={errorFor("description")} />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-sand bg-white p-5 shadow-card">
            <h3 className="text-sm font-bold text-ink">Prix & stock</h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="price" className="mb-1.5 block text-[0.7rem] font-semibold text-ink-soft">
                  Prix de vente (EUR) <span className="text-brand-600">*</span>
                </label>
                <input
                  id="price"
                  name="price"
                  type="number"
                  min={0}
                  step={1}
                  defaultValue={product?.price ?? ""}
                  placeholder="69"
                  className="field"
                />
                <FieldError message={errorFor("price")} />
              </div>
              <div>
                <label htmlFor="compare_price" className="mb-1.5 block text-[0.7rem] font-semibold text-ink-soft">
                  Prix barré <span className="font-normal text-ink-muted">(facultatif)</span>
                </label>
                <input
                  id="compare_price"
                  name="compare_price"
                  type="number"
                  min={0}
                  step={1}
                  defaultValue={product?.compare_price ?? ""}
                  placeholder="79"
                  className="field"
                />
                <FieldError message={errorFor("compare_price")} />
              </div>
              <div>
                <label htmlFor="stock" className="mb-1.5 block text-[0.7rem] font-semibold text-ink-soft">
                  Stock disponible <span className="text-brand-600">*</span>
                </label>
                <input
                  id="stock"
                  name="stock"
                  type="number"
                  min={0}
                  defaultValue={product?.stock ?? 0}
                  className="field"
                />
                <FieldError message={errorFor("stock")} />
              </div>
              <div>
                <label htmlFor="badge" className="mb-1.5 block text-[0.7rem] font-semibold text-ink-soft">
                  Badge <span className="font-normal text-ink-muted">(facultatif)</span>
                </label>
                <input
                  id="badge"
                  name="badge"
                  defaultValue={product?.badge || ""}
                  placeholder="Best-seller, Nouveau, Éco…"
                  className="field"
                />
                <FieldError message={errorFor("badge")} />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-sand bg-white p-5 shadow-card">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-ink">Caractéristiques</h3>
                <p className="mt-0.5 text-[0.65rem] text-ink-muted">Les lignes affichées dans la fiche technique.</p>
              </div>
              <button
                type="button"
                onClick={() => setSpecs((current) => [...current, { label: "", value: "" }])}
                className="inline-flex items-center gap-1 rounded-full border border-sand bg-white px-2.5 py-1.5 text-[0.65rem] font-bold text-ink-soft transition hover:border-brand-300 hover:text-brand-700"
              >
                <Plus className="size-3" />
                Ajouter
              </button>
            </div>
            <div className="mt-3 space-y-2">
              {specs.map((spec, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    value={spec.label}
                    onChange={(event) => updateSpec(index, "label", event.target.value)}
                    placeholder="Essence"
                    aria-label={`Libellé ${index + 1}`}
                    className="field !py-2 !text-[0.75rem]"
                  />
                  <input
                    value={spec.value}
                    onChange={(event) => updateSpec(index, "value", event.target.value)}
                    placeholder="Chêne"
                    aria-label={`Valeur ${index + 1}`}
                    className="field !py-2 !text-[0.75rem]"
                  />
                  <button
                    type="button"
                    onClick={() => setSpecs((current) => current.filter((_, i) => i !== index))}
                    className="grid size-9 shrink-0 place-items-center rounded-lg border border-sand text-ink-muted transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                    aria-label="Supprimer cette caractéristique"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              ))}
              {specs.length === 0 ? (
                <p className="rounded-xl bg-ivory p-3 text-[0.7rem] text-ink-muted">
                  Aucune caractéristique. Ajoutez-en pour rassurer vos clients.
                </p>
              ) : null}
            </div>
          </section>

          <section className="rounded-2xl border border-sand bg-white p-5 shadow-card">
            <h3 className="text-sm font-bold text-ink">Visuels</h3>
            <p className="mt-0.5 text-[0.65rem] text-ink-muted">JPG, PNG, WebP ou AVIF · 6 Mo maximum.</p>

            <div className="mt-4 grid gap-4 sm:grid-cols-[9rem_1fr]">
              <div className="relative aspect-[4/5] overflow-hidden rounded-xl border border-sand bg-cream">
                {image ? (
                  <Image src={image} alt="Aperçu du produit" fill sizes="144px" className="object-cover" />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-1.5 text-ink-muted">
                    <ImagePlus className="size-6" />
                    <span className="text-[0.6rem] font-semibold">Aucune image</span>
                  </div>
                )}
              </div>
              <div className="space-y-2.5">
                <label htmlFor="image" className="block text-[0.7rem] font-semibold text-ink-soft">
                  Image principale <span className="text-brand-600">*</span>
                </label>
                <input
                  id="image"
                  value={image}
                  onChange={(event) => setImage(event.target.value)}
                  placeholder="/images/product-buches-chene.jpg"
                  className="field font-mono !text-[0.7rem]"
                />
                <FieldError message={errorFor("image")} />
                <div className="flex flex-wrap gap-2">
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    className="sr-only"
                    onChange={(event) => onUpload(event.target.files?.[0])}
                  />
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    disabled={uploading}
                    className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-2 text-[0.65rem] font-bold text-white transition hover:bg-brand-600 disabled:opacity-60"
                  >
                    {uploading ? <Loader2 className="size-3 animate-spin" /> : <Upload className="size-3" />}
                    {uploading ? "Téléversement…" : "Téléverser une image"}
                  </button>
                  {image ? (
                    <button
                      type="button"
                      onClick={() => setImage("")}
                      className="inline-flex items-center gap-1 rounded-full border border-sand px-3 py-2 text-[0.65rem] font-semibold text-ink-muted transition hover:text-rose-600"
                    >
                      <X className="size-3" />
                      Retirer
                    </button>
                  ) : null}
                </div>
                {uploadError ? <p className="text-[0.65rem] text-rose-600">{uploadError}</p> : null}
                <p className="text-[0.6rem] text-ink-muted">
                  Vous pouvez aussi utiliser une image existante : /images/…
                </p>
              </div>
            </div>

            <div className="mt-5">
              <label htmlFor="gallery" className="mb-1.5 block text-[0.7rem] font-semibold text-ink-soft">
                Galerie <span className="font-normal text-ink-muted">(un chemin par ligne)</span>
              </label>
              <textarea
                id="gallery"
                value={gallery}
                onChange={(event) => setGallery(event.target.value)}
                rows={3}
                placeholder={"/images/detail-buches.jpg\n/images/detail-feu.jpg"}
                className="field resize-y font-mono !text-[0.7rem]"
              />
              {galleryItems.length > 0 ? (
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {galleryItems.map((item) => (
                    <span key={item} className="inline-flex max-w-full items-center gap-1 rounded-full bg-ivory px-2.5 py-1 text-[0.6rem] text-ink-soft">
                      <span className="truncate">{item}</span>
                      <button
                        type="button"
                        onClick={() => setGallery(galleryItems.filter((value) => value !== item).join("\n"))}
                        className="text-ink-muted hover:text-rose-600"
                        aria-label={`Retirer ${item}`}
                      >
                        <X className="size-2.5" />
                      </button>
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
          </section>
        </div>

        <aside className="space-y-5">
          <section className="rounded-2xl border border-sand bg-white p-5 shadow-card">
            <h3 className="text-sm font-bold text-ink">Publication</h3>
            <div className="mt-3.5 space-y-3">
              <label className="flex items-start gap-2.5 rounded-xl border border-sand p-3">
                <input
                  type="checkbox"
                  name="is_active"
                  defaultChecked={product ? product.is_active : true}
                  className="mt-0.5 size-4 accent-brand-600"
                />
                <span>
                  <span className="block text-[0.72rem] font-bold text-ink">Visible sur la boutique</span>
                  <span className="block text-[0.6rem] text-ink-muted">Décochez pour masquer sans supprimer.</span>
                </span>
              </label>
              <label className="flex items-start gap-2.5 rounded-xl border border-sand p-3">
                <input
                  type="checkbox"
                  name="is_featured"
                  defaultChecked={product?.is_featured || false}
                  className="mt-0.5 size-4 accent-brand-600"
                />
                <span>
                  <span className="flex items-center gap-1 text-[0.72rem] font-bold text-ink">
                    <Sparkles className="size-3 text-brand-600" />
                    Sélection de la maison
                  </span>
                  <span className="block text-[0.6rem] text-ink-muted">Mis en avant sur l’accueil.</span>
                </span>
              </label>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="rating" className="mb-1 block text-[0.65rem] font-semibold text-ink-soft">
                  Note
                </label>
                <input
                  id="rating"
                  name="rating"
                  type="number"
                  min={0}
                  max={5}
                  step={0.1}
                  defaultValue={product?.rating ?? 4.8}
                  className="field !py-2 !text-[0.75rem]"
                />
                <FieldError message={errorFor("rating")} />
              </div>
              <div>
                <label htmlFor="reviews_count" className="mb-1 block text-[0.65rem] font-semibold text-ink-soft">
                  Avis
                </label>
                <input
                  id="reviews_count"
                  name="reviews_count"
                  type="number"
                  min={0}
                  defaultValue={product?.reviews_count ?? 0}
                  className="field !py-2 !text-[0.75rem]"
                />
                <FieldError message={errorFor("reviews_count")} />
              </div>
            </div>

            <button type="submit" disabled={pending} className="btn-primary mt-4 w-full !py-3 text-xs">
              {pending ? <Loader2 className="size-3.5 animate-spin" /> : <Save className="size-3.5" />}
              {pending ? "Enregistrement…" : product ? "Enregistrer les modifications" : "Créer le produit"}
            </button>
          </section>

          {product ? (
            <section className="rounded-2xl border border-sand bg-white p-5 shadow-card">
              <h3 className="text-sm font-bold text-ink">Aperçu rapide</h3>
              <div className="mt-3 flex gap-3">
                <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-cream">
                  {image ? <Image src={image} alt="" fill sizes="56px" className="object-cover" /> : null}
                </div>
                <div className="min-w-0">
                  <p className="line-clamp-2 text-[0.75rem] font-bold text-ink">{name || "Nom du produit"}</p>
                  <p className="mt-0.5 text-[0.62rem] text-ink-muted">/{slug || "slug"}</p>
                </div>
              </div>
              <Link
                href={`/produit/${product.slug}`}
                target="_blank"
                className="mt-3 inline-flex items-center gap-1 text-[0.65rem] font-bold text-brand-700 hover:text-brand-800"
              >
                Voir la fiche publique →
              </Link>
            </section>
          ) : (
            <section className="rounded-2xl border border-sand bg-cream/60 p-4">
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.12em] text-brand-800">Conseil</p>
              <p className="mt-1.5 text-[0.72rem] leading-relaxed text-ink-soft">
                Une photo nette, un prix clair et une description honnête font 80 % de la décision
                d’achat. Prenez le temps de soigner ces trois points.
              </p>
            </section>
          )}
        </aside>
      </div>

      <div className="flex justify-end gap-2 rounded-2xl border border-sand bg-white p-3.5 shadow-card xl:hidden">
        <Link href="/admin/produits" className="btn-secondary !px-4 !py-2.5 text-xs">
          Annuler
        </Link>
        <button type="submit" disabled={pending} className="btn-primary !px-4 !py-2.5 text-xs">
          {pending ? <Loader2 className="size-3.5 animate-spin" /> : <Save className="size-3.5" />}
          {product ? "Enregistrer" : "Créer"}
        </button>
      </div>
    </form>
  );
}
