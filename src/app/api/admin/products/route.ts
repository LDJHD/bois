import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { dbQuery } from "@/lib/db";
import { slugify } from "@/lib/utils";

export const dynamic = "force-dynamic";

const productSchema = z.object({
  id: z.coerce.number().int().positive().optional(),
  name: z.string().trim().min(3).max(180),
  slug: z.string().trim().max(160).optional(),
  category_id: z.coerce.number().int().positive(),
  short_description: z.string().trim().min(10).max(500),
  description: z.string().trim().min(30),
  price: z.coerce.number().int().min(1).max(100_000_000),
  compare_price: z.coerce.number().int().min(0).max(100_000_000).optional(),
  image: z.string().trim().min(1),
  gallery: z.array(z.string()).default([]),
  unit: z.string().trim().min(2).max(60),
  stock: z.coerce.number().int().min(0).max(1_000_000),
  badge: z.string().trim().max(60).optional(),
  rating: z.coerce.number().min(0).max(5),
  reviews_count: z.coerce.number().int().min(0).max(1_000_000),
  is_featured: z.boolean(),
  is_active: z.boolean(),
  specs: z.array(z.object({ label: z.string().trim().max(80), value: z.string().trim().max(160) })).default([]),
});

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ message: "Non autenticato." }, { status: 401 });

  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ message: "Richiesta non valida." }, { status: 400 }); }

  const parsed = productSchema.safeParse(body);
  if (!parsed.success) {
    const flat = parsed.error.flatten();
    return NextResponse.json({ message: "Alcuni campi devono essere corretti.", fieldErrors: flat.fieldErrors }, { status: 400 });
  }

  const data = parsed.data;
  if (!data.image.startsWith("/")) {
    return NextResponse.json({ message: "L'immagine deve essere un percorso locale che inizia con \"/\".", fieldErrors: { image: ["Carica l'immagine o usa un percorso locale."] } }, { status: 400 });
  }
  if (data.compare_price && data.compare_price > 0 && data.compare_price <= data.price) {
    return NextResponse.json({ message: "Il prezzo barrato deve essere superiore al prezzo di vendita.", fieldErrors: { compare_price: ["Il prezzo barrato deve essere superiore al prezzo di vendita."] } }, { status: 400 });
  }

  const category = await dbQuery<Array<{ id: number }>>("SELECT id FROM categories WHERE id = ? LIMIT 1", [data.category_id]);
  if (category.length === 0) {
    return NextResponse.json({ message: "La categoria selezionata non esiste.", fieldErrors: { category_id: ["Categoria non trovata."] } }, { status: 400 });
  }

  const cleanSlug = slugify(data.slug || data.name) || `prodotto-${Date.now()}`;
  const gallery = Array.from(new Set([data.image, ...(data.gallery || [])].filter(Boolean))).slice(0, 8);
  const specs = data.specs.filter((spec) => spec.label && spec.value);
  const comparePrice = data.compare_price && data.compare_price > 0 ? data.compare_price : null;

  try {
    if (data.id) {
      await dbQuery(
        `UPDATE products SET
           category_id = ?, slug = ?, name = ?, short_description = ?, description = ?,
           price = ?, compare_price = ?, image = ?, gallery = ?, unit = ?, stock = ?,
           badge = ?, is_featured = ?, is_active = ?, rating = ?, reviews_count = ?, specs = ?
         WHERE id = ?`,
        [data.category_id, cleanSlug, data.name, data.short_description, data.description, data.price, comparePrice, data.image, JSON.stringify(gallery), data.unit, data.stock, data.badge || null, data.is_featured ? 1 : 0, data.is_active ? 1 : 0, data.rating, data.reviews_count, JSON.stringify(specs), data.id],
      );
    } else {
      await dbQuery(
        `INSERT INTO products
          (category_id, slug, name, short_description, description, price, compare_price,
           image, gallery, unit, stock, badge, is_featured, is_active, rating, reviews_count, specs)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [data.category_id, cleanSlug, data.name, data.short_description, data.description, data.price, comparePrice, data.image, JSON.stringify(gallery), data.unit, data.stock, data.badge || null, data.is_featured ? 1 : 0, data.is_active ? 1 : 0, data.rating, data.reviews_count, JSON.stringify(specs)],
      );
    }
  } catch (error) {
    const code = (error as { code?: string })?.code;
    if (code === "ER_DUP_ENTRY") {
      return NextResponse.json({ message: "Questo slug è già usato da un altro prodotto.", fieldErrors: { slug: ["Questo slug è già utilizzato."] } }, { status: 400 });
    }
    console.error("[api/admin/products]", error);
    return NextResponse.json({ message: "Impossibile salvare il prodotto. Riprova." }, { status: 500 });
  }

  revalidatePath("/");
  revalidatePath("/boutique");
  revalidatePath(`/produit/${cleanSlug}`);
  revalidatePath("/admin/produits");

  return NextResponse.json({ ok: true, slug: cleanSlug, message: data.id ? "Prodotto aggiornato." : "Prodotto creato." });
}
