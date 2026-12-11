"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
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
type AdminActionState = { status: "idle" | "success" | "error"; message?: string; fieldErrors?: Record<string, string[]> };
import { slugify } from "@/lib/utils";
import type { Category, Product, ProductSpec } from "@/lib/types";

const initialState: AdminActionState = { status: "idle" };

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1 text-[0.65rem] text-rose-600">{message}</p>;
}

export function ProductForm({ product, categories }: { product?: Product; categories: Category[] }) {
  const router = useRouter();
  const [state, setState] = useState<AdminActionState>(initialState);
  const [pending, setPending] = useState(false);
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
      if (!response.ok || !data.url) throw new Error(data.message || "Caricamento impossibile.");
      setImage(data.url);
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "Caricamento impossibile.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  const errorFor = (key: string) => (state.status === "error" ? state.fieldErrors?.[key]?.[0] : undefined);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setState({ status: "idle" });
    const fd = new FormData(e.currentTarget);
    const rawCompare = String(fd.get("compare_price") || "").trim();
    const payload: any = {
      id: fd.get("id") ? Number(fd.get("id")) : undefined,
      name: fd.get("name"),
      slug: fd.get("slug"),
      category_id: Number(fd.get("category_id")),
      short_description: fd.get("short_description"),
      description: fd.get("description"),
      price: Number(fd.get("price")),
      compare_price: rawCompare ? Number(rawCompare) : undefined,
      image: fd.get("image"),
      gallery: galleryItems,
      unit: fd.get("unit"),
      stock: Number(fd.get("stock")),
      badge: fd.get("badge") || undefined,
      rating: Number(fd.get("rating") || 4.8),
      reviews_count: Number(fd.get("reviews_count") || 0),
      is_featured: fd.get("is_featured") === "on",
      is_active: fd.get("is_active") === "on",
      specs: specs.filter((spec) => spec.label && spec.value),
    };
    try {
      const res = await fetch("/api/admin/products", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = (await res.json().catch(() => ({}))) as any;
      if (!res.ok) {
        setState({ status: "error", message: data.message || "Errore durante il salvataggio.", fieldErrors: data.fieldErrors });
      } else {
        setState({ status: "success", message: data.message || "Salvato." });
        router.push("/admin/produits?message=" + encodeURIComponent(data.message || "Prodotto salvato."));
        router.refresh();
      }
    } catch {
      setState({ status: "error", message: "Errore di rete. Riprova." });
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {product ? <input type="hidden" name="id" value={product.id} /> : null}
      <input type="hidden" name="image" value={image} />
      <input type="hidden" name="gallery" value={galleryItems.join("\n")} />
      <input type="hidden" name="specs" value={JSON.stringify(specs.filter((spec) => spec.label && spec.value))} />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link href="/admin/produits" className="inline-flex items-center gap-1 text-[0.68rem] font-bold text-ink-muted transition hover:text-brand-700">
            <ArrowLeft className="size-3.5" />
            Torna ai prodotti
          </Link>
          <p className="mt-2 text-[0.62rem] font-bold uppercase tracking-[0.16em] text-brand-700">
            {product ? "Scheda prodotto" : "Nuovo prodotto"}
          </p>
          <h2 className="mt-1 font-display text-[2rem] leading-none tracking-[-0.03em] text-ink sm:text-[2.5rem]">
            {product ? product.name : "Aggiungi al catalogo"}
          </h2>
          <p className="mt-2 text-sm text-ink-soft">
            {product ? "Aggiorna le informazioni visibili nel negozio." : "Inserisci le informazioni essenziali: potrai modificarle in qualsiasi momento."}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/produits" className="btn-secondary !px-4 !py-2.5 text-xs">
            Annulla
          </Link>
          <button type="submit" disabled={pending} className="btn-primary !px-4 !py-2.5 text-xs">
            <span className="inline-flex items-center transition">{pending ? <Loader2 className="size-3.5 animate-spin" /> : <Save className="size-3.5" />}</span>
            <span className="transition">{pending ? "Salvataggio..." : product ? "Salva" : "Crea prodotto"}</span>
          </button>
        </div>
      </div>

      {state.status === "error" ? (
        <p className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          {state.message || "Alcuni campi devono essere corretti."}
        </p>
      ) : null}

      <div className="grid gap-5 xl:grid-cols-[1.4fr_0.6fr]">
        <div className="space-y-5">
          <section className="rounded-2xl border border-sand bg-white p-5 shadow-card">
            <h3 className="text-sm font-bold text-ink">Informazioni principali</h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="name" className="mb-1.5 block text-[0.7rem] font-semibold text-ink-soft">
                  Nome del prodotto <span className="text-brand-600">*</span>
                </label>
                <input
                  id="name"
                  name="name"
                  value={name}
                  onChange={(event) => onNameChange(event.target.value)}
                  placeholder="Es. Stero di quercia secca 12 mesi"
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
                  placeholder="stero-quercia-secca-12-mesi"
                  className="field font-mono !text-[0.78rem]"
                />
                <p className="mt-1 text-[0.62rem] text-ink-muted">/produit/{slug || "il-tuo-prodotto"}</p>
                <FieldError message={errorFor("slug")} />
              </div>

              <div>
                <label htmlFor="category_id" className="mb-1.5 block text-[0.7rem] font-semibold text-ink-soft">
                  Categoria <span className="text-brand-600">*</span>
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
                  UnitÃ  di vendita <span className="text-brand-600">*</span>
                </label>
                <input
                  id="unit"
                  name="unit"
                  defaultValue={product?.unit || "all'unitÃ "}
                  placeholder="lo stero, il sacco da 15 kgâ€¦"
                  className="field"
                />
                <FieldError message={errorFor("unit")} />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="short_description" className="mb-1.5 block text-[0.7rem] font-semibold text-ink-soft">
                  Descrizione breve <span className="text-brand-600">*</span>
                </label>
                <textarea
                  id="short_description"
                  name="short_description"
                  rows={2}
                  defaultValue={product?.short_description || ""}
                  placeholder="Una frase chiara che riassume il prodotto e il suo principale vantaggio."
                  className="field resize-none"
                />
                <FieldError message={errorFor("short_description")} />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="description" className="mb-1.5 block text-[0.7rem] font-semibold text-ink-soft">
                  Descrizione completa <span className="text-brand-600">*</span>
                </label>
                <textarea
                  id="description"
                  name="description"
                  rows={8}
                  defaultValue={product?.description || ""}
                  placeholder="Descrivi essenza, stagionatura, utilizzo, consigliâ€¦ Separa i paragrafi con una riga vuota."
                  className="field resize-y"
                />
                <FieldError message={errorFor("description")} />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-sand bg-white p-5 shadow-card">
            <h3 className="text-sm font-bold text-ink">Prezzo e stock</h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="price" className="mb-1.5 block text-[0.7rem] font-semibold text-ink-soft">
                  Prezzo di vendita (EUR) <span className="text-brand-600">*</span>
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
                  Prezzo barrato <span className="font-normal text-ink-muted">(facoltativo)</span>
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
                  Stock disponibile <span className="text-brand-600">*</span>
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
                  Badge <span className="font-normal text-ink-muted">(facoltativo)</span>
                </label>
                <input
                  id="badge"
                  name="badge"
                  defaultValue={product?.badge || ""}
                  placeholder="Best-seller, NovitÃ , Ecoâ€¦"
                  className="field"
                />
                <FieldError message={errorFor("badge")} />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-sand bg-white p-5 shadow-card">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-ink">Caratteristiche</h3>
                <p className="mt-0.5 text-[0.65rem] text-ink-muted">Le righe mostrate nella scheda tecnica.</p>
              </div>
              <button
                type="button"
                onClick={() => setSpecs((current) => [...current, { label: "", value: "" }])}
                className="inline-flex items-center gap-1 rounded-full border border-sand bg-white px-2.5 py-1.5 text-[0.65rem] font-bold text-ink-soft transition hover:border-brand-300 hover:text-brand-700"
              >
                <Plus className="size-3" />
                Aggiungi
              </button>
            </div>
            <div className="mt-3 space-y-2">
              {specs.map((spec, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    value={spec.label}
                    onChange={(event) => updateSpec(index, "label", event.target.value)}
                    placeholder="Essenza"
                    aria-label={`Etichetta ${index + 1}`}
                    className="field !py-2 !text-[0.75rem]"
                  />
                  <input
                    value={spec.value}
                    onChange={(event) => updateSpec(index, "value", event.target.value)}
                    placeholder="Quercia"
                    aria-label={`Valore ${index + 1}`}
                    className="field !py-2 !text-[0.75rem]"
                  />
                  <button
                    type="button"
                    onClick={() => setSpecs((current) => current.filter((_, i) => i !== index))}
                    className="grid size-9 shrink-0 place-items-center rounded-lg border border-sand text-ink-muted transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                    aria-label="Elimina questa caratteristica"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              ))}
              {specs.length === 0 ? (
                <p className="rounded-xl bg-ivory p-3 text-[0.7rem] text-ink-muted">
                  Nessuna caratteristica. Aggiungine per rassicurare i tuoi clienti.
                </p>
              ) : null}
            </div>
          </section>

          <section className="rounded-2xl border border-sand bg-white p-5 shadow-card">
            <h3 className="text-sm font-bold text-ink">Immagini</h3>
            <p className="mt-0.5 text-[0.65rem] text-ink-muted">JPG, PNG, WebP o AVIF â€” massimo 6 MB.</p>

            <div className="mt-4 grid gap-4 sm:grid-cols-[9rem_1fr]">
              <div className="relative aspect-[4/5] overflow-hidden rounded-xl border border-sand bg-cream">
                {image ? (
                  <Image src={image} alt="Anteprima del prodotto" fill sizes="144px" className="object-cover" />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-1.5 text-ink-muted">
                    <ImagePlus className="size-6" />
                    <span className="text-[0.6rem] font-semibold">Nessuna immagine</span>
                  </div>
                )}
              </div>
              <div className="space-y-2.5">
                <label htmlFor="image" className="block text-[0.7rem] font-semibold text-ink-soft">
                  Immagine principale <span className="text-brand-600">*</span>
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
                    {uploading ? "Caricamentoâ€¦" : "Carica un'immagine"}
                  </button>
                  {image ? (
                    <button
                      type="button"
                      onClick={() => setImage("")}
                      className="inline-flex items-center gap-1 rounded-full border border-sand px-3 py-2 text-[0.65rem] font-semibold text-ink-muted transition hover:text-rose-600"
                    >
                      <X className="size-3" />
                      Rimuovi
                    </button>
                  ) : null}
                </div>
                {uploadError ? <p className="text-[0.65rem] text-rose-600">{uploadError}</p> : null}
                <p className="text-[0.6rem] text-ink-muted">
                  Puoi anche usare un'immagine esistente: /images/â€¦
                </p>
              </div>
            </div>

            <div className="mt-5">
              <label htmlFor="gallery" className="mb-1.5 block text-[0.7rem] font-semibold text-ink-soft">
                Galleria <span className="font-normal text-ink-muted">(un percorso per riga)</span>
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
                        aria-label={`Rimuovi ${item}`}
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
            <h3 className="text-sm font-bold text-ink">Pubblicazione</h3>
            <div className="mt-3.5 space-y-3">
              <label className="flex items-start gap-2.5 rounded-xl border border-sand p-3">
                <input
                  type="checkbox"
                  name="is_active"
                  defaultChecked={product ? product.is_active : true}
                  className="mt-0.5 size-4 accent-brand-600"
                />
                <span>
                  <span className="block text-[0.72rem] font-bold text-ink">Visibile nel negozio</span>
                  <span className="block text-[0.6rem] text-ink-muted">Deseleziona per nascondere senza eliminare.</span>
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
                    Selezione della casa
                  </span>
                  <span className="block text-[0.6rem] text-ink-muted">In evidenza nella home.</span>
                </span>
              </label>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="rating" className="mb-1 block text-[0.65rem] font-semibold text-ink-soft">
                  Valutazione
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
                  Recensioni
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
              <span className="inline-flex items-center transition">{pending ? <Loader2 className="size-3.5 animate-spin" /> : <Save className="size-3.5" />}</span>
              <span className="transition">{pending ? "Salvataggio..." : product ? "Salva le modifiche" : "Crea prodotto"}</span>
            </button>
          </section>

          {product ? (
            <section className="rounded-2xl border border-sand bg-white p-5 shadow-card">
              <h3 className="text-sm font-bold text-ink">Anteprima rapida</h3>
              <div className="mt-3 flex gap-3">
                <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-cream">
                  {image ? <Image src={image} alt="" fill sizes="56px" className="object-cover" /> : null}
                </div>
                <div className="min-w-0">
                  <p className="line-clamp-2 text-[0.75rem] font-bold text-ink">{name || "Nome del prodotto"}</p>
                  <p className="mt-0.5 text-[0.62rem] text-ink-muted">/{slug || "slug"}</p>
                </div>
              </div>
              <Link
                href={`/produit/${product.slug}`}
                target="_blank"
                className="mt-3 inline-flex items-center gap-1 text-[0.65rem] font-bold text-brand-700 hover:text-brand-800"
              >
                Vedi la scheda pubblica â†’
              </Link>
            </section>
          ) : (
            <section className="rounded-2xl border border-sand bg-cream/60 p-4">
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.12em] text-brand-800">Consiglio</p>
              <p className="mt-1.5 text-[0.72rem] leading-relaxed text-ink-soft">
                Una foto nitida, un prezzo chiaro e una descrizione onesta fanno l&apos;80% della decisione
                d&apos;acquisto. Prenditi il tempo di curare questi tre punti.
              </p>
            </section>
          )}
        </aside>
      </div>

      <div className="flex justify-end gap-2 rounded-2xl border border-sand bg-white p-3.5 shadow-card xl:hidden">
        <Link href="/admin/produits" className="btn-secondary !px-4 !py-2.5 text-xs">
          Annulla
        </Link>
        <button type="submit" disabled={pending} className="btn-primary !px-4 !py-2.5 text-xs">
          <span className="transition">{pending ? "Salvataggio..." : product ? "Salva" : "Crea"}</span>
        </button>
      </div>
    </form>
  );
}

