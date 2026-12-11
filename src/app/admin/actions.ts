"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { RowDataPacket } from "mysql2";
import { z } from "zod";
import { destroyAdminSession, getAdminSession } from "@/lib/auth";
import { dbQuery, getPool } from "@/lib/db";
import { SITE } from "@/lib/constants";
import { getOrderById } from "@/lib/queries";
import { sendEmail } from "@/lib/mailer";
import { appendOrderMessage, chatUrl, markOrderMessagesRead } from "@/lib/messages";
import { saveSiteSettings } from "@/lib/settings";
import type { OrderStatus } from "@/lib/types";
import { slugify } from "@/lib/utils";

export type AdminActionState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Record<string, string[]>;
};

export type SettingsFormState = {
  status: "idle" | "success" | "error";
  message?: string;
};

async function requireAdmin() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  return session;
}

const productSchema = z.object({
  id: z.coerce.number().int().positive().optional(),
  name: z.string().trim().min(3, "Il nome deve contenere almeno 3 caratteri.").max(180),
  slug: z.string().trim().max(160).optional(),
  category_id: z.coerce.number().int().positive("Scegli una categoria."),
  short_description: z.string().trim().min(10, "La descrizione breve è troppo corta.").max(500),
  description: z.string().trim().min(30, "La descrizione completa è troppo corta."),
  price: z.coerce.number().int("Il prezzo deve essere un numero intero.").min(1, "Prezzo non valido.").max(100_000_000),
  compare_price: z.coerce.number().int().min(0).max(100_000_000).optional(),
  image: z.string().trim().min(1, "Aggiungi un'immagine principale."),
  gallery: z.array(z.string()).default([]),
  unit: z.string().trim().min(2, "Indica l'unità di vendita.").max(60),
  stock: z.coerce.number().int().min(0).max(1_000_000),
  badge: z.string().trim().max(60).optional(),
  rating: z.coerce.number().min(0).max(5),
  reviews_count: z.coerce.number().int().min(0).max(1_000_000),
  is_featured: z.boolean(),
  is_active: z.boolean(),
  specs: z
    .array(z.object({ label: z.string().trim().max(80), value: z.string().trim().max(160) }))
    .default([]),
});

function parseSpecs(raw: FormDataEntryValue | null) {
  if (typeof raw !== "string" || !raw.trim()) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((entry) => entry && typeof entry === "object")
      .map((entry) => {
        const item = entry as Record<string, unknown>;
        return {
          label: typeof item.label === "string" ? item.label : "",
          value: typeof item.value === "string" ? item.value : "",
        };
      });
  } catch {
    return [];
  }
}

function parseGallery(raw: FormDataEntryValue | null) {
  if (typeof raw !== "string" || !raw.trim()) return [];
  return raw
    .split(/\r?\n|,/)
    .map((entry) => entry.trim())
    .filter(Boolean);
}

export async function saveProductAction(
  _prevState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  await requireAdmin();
  const rawCompare = String(formData.get("compare_price") || "").trim();
  const parsed = productSchema.safeParse({
    id: formData.get("id") ? Number(formData.get("id")) : undefined,
    name: formData.get("name"),
    slug: formData.get("slug"),
    category_id: formData.get("category_id"),
    short_description: formData.get("short_description"),
    description: formData.get("description"),
    price: formData.get("price"),
    compare_price: rawCompare ? rawCompare : undefined,
    image: formData.get("image"),
    gallery: parseGallery(formData.get("gallery")),
    unit: formData.get("unit"),
    stock: formData.get("stock"),
    badge: formData.get("badge"),
    rating: formData.get("rating") || 4.8,
    reviews_count: formData.get("reviews_count") || 0,
    is_featured: formData.get("is_featured") === "on",
    is_active: formData.get("is_active") === "on",
    specs: parseSpecs(formData.get("specs")),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Alcuni campi devono essere corretti.",
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  const data = parsed.data;
  if (!data.image.startsWith("/")) {
    return {
      status: "error",
      message: "L'immagine deve essere un percorso locale che inizia con \"/\".",
      fieldErrors: { image: ["Carica l'immagine o usa un percorso locale."] },
    };
  }
  if (data.compare_price && data.compare_price > 0 && data.compare_price <= data.price) {
    return {
      status: "error",
      message: "Il prezzo barrato deve essere superiore al prezzo di vendita.",
      fieldErrors: { compare_price: ["Il prezzo barrato deve essere superiore al prezzo di vendita."] },
    };
  }

  const category = await dbQuery<Array<{ id: number }>>("SELECT id FROM categories WHERE id = ? LIMIT 1", [
    data.category_id,
  ]);
  if (category.length === 0) {
    return {
      status: "error",
      message: "La categoria selezionata non esiste.",
      fieldErrors: { category_id: ["Categoria non trovata."] },
    };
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
        [
          data.category_id,
          cleanSlug,
          data.name,
          data.short_description,
          data.description,
          data.price,
          comparePrice,
          data.image,
          JSON.stringify(gallery),
          data.unit,
          data.stock,
          data.badge || null,
          data.is_featured ? 1 : 0,
          data.is_active ? 1 : 0,
          data.rating,
          data.reviews_count,
          JSON.stringify(specs),
          data.id,
        ],
      );
    } else {
      await dbQuery(
        `INSERT INTO products
          (category_id, slug, name, short_description, description, price, compare_price,
           image, gallery, unit, stock, badge, is_featured, is_active, rating, reviews_count, specs)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          data.category_id,
          cleanSlug,
          data.name,
          data.short_description,
          data.description,
          data.price,
          comparePrice,
          data.image,
          JSON.stringify(gallery),
          data.unit,
          data.stock,
          data.badge || null,
          data.is_featured ? 1 : 0,
          data.is_active ? 1 : 0,
          data.rating,
          data.reviews_count,
          JSON.stringify(specs),
        ],
      );
    }
  } catch (error) {
    const code = (error as { code?: string })?.code;
    if (code === "ER_DUP_ENTRY") {
      return {
        status: "error",
        message: "Questo slug è già usato da un altro prodotto.",
        fieldErrors: { slug: ["Questo slug è già utilizzato."] },
      };
    }
    console.error("[admin/saveProduct]", error);
    return { status: "error", message: "Impossibile salvare il prodotto. Riprova." };
  }

  revalidatePath("/");
  revalidatePath("/boutique");
  revalidatePath(`/produit/${cleanSlug}`);
  revalidatePath("/admin/produits");
  redirect(
    `/admin/produits?message=${encodeURIComponent(data.id ? "Prodotto aggiornato." : "Prodotto creato.")}`,
  );
}

export async function toggleProductActiveAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const next = formData.get("next") === "1" ? 1 : 0;
  if (!Number.isInteger(id) || id <= 0) return;
  await dbQuery("UPDATE products SET is_active = ? WHERE id = ?", [next, id]);
  revalidatePath("/");
  revalidatePath("/boutique");
  revalidatePath("/admin/produits");
}

export async function deleteProductAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) return;
  await dbQuery("DELETE FROM products WHERE id = ?", [id]);
  revalidatePath("/");
  revalidatePath("/boutique");
  revalidatePath("/admin/produits");
  redirect(`/admin/produits?message=${encodeURIComponent("Prodotto eliminato.")}`);
}

export async function updateOrderStatusAction(
  _prevState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  await requireAdmin();
  const orderId = Number(formData.get("order_id"));
  const nextStatus = String(formData.get("status") || "") as OrderStatus;
  const allowed: OrderStatus[] = ["pending", "processing", "shipped", "delivered", "cancelled"];

  if (!Number.isInteger(orderId) || orderId <= 0 || !allowed.includes(nextStatus)) {
    return { status: "error", message: "Stato o ordine non valido." };
  }

  const connection = await getPool().getConnection();
  try {
    await connection.beginTransaction();
    const [rows] = await connection.query<
      Array<RowDataPacket & { id: number; status: OrderStatus; payment_method: string; payment_status: string }>
    >("SELECT id, status, payment_method, payment_status FROM orders WHERE id = ? FOR UPDATE", [orderId]);

    const order = rows[0];
    if (!order) {
      await connection.rollback();
      return { status: "error", message: "Ordine non trovato." };
    }

    if (nextStatus === "cancelled" && order.status !== "cancelled") {
      const [items] = await connection.query<Array<RowDataPacket & { product_id: number | null; quantity: number }>>(
        "SELECT product_id, quantity FROM order_items WHERE order_id = ?",
        [orderId],
      );
      for (const item of items) {
        if (item.product_id) {
          await connection.execute(
            "UPDATE products SET stock = stock + ? WHERE id = ?",
            [item.quantity, item.product_id],
          );
        }
      }
    }

    const markPaid = nextStatus === "delivered" && order.payment_method === "cod" && order.payment_status !== "paid";
    await connection.execute(
      `UPDATE orders SET
         status = ?,
         payment_status = CASE WHEN ? = 1 THEN 'paid' ELSE payment_status END,
         paid_at = CASE WHEN ? = 1 THEN COALESCE(paid_at, NOW()) ELSE paid_at END,
         payment_ref = CASE WHEN ? = 1 AND (payment_ref IS NULL OR payment_ref = '') THEN ? ELSE payment_ref END
       WHERE id = ?`,
      [nextStatus, markPaid ? 1 : 0, markPaid ? 1 : 0, markPaid ? 1 : 0, `COD-${orderId}`, orderId],
    );

    await connection.commit();
  } catch (error) {
    await connection.rollback();
    console.error("[admin/updateOrderStatus]", error);
    return { status: "error", message: "Impossibile aggiornare l'ordine." };
  } finally {
    connection.release();
  }

  revalidatePath("/admin");
  revalidatePath("/admin/commandes");
  revalidatePath(`/admin/commandes/${orderId}`);
  revalidatePath("/suivi");
  return { status: "success", message: "Stato aggiornato." };
}

export async function markOrderPaidAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const orderId = Number(formData.get("order_id"));
  if (!Number.isInteger(orderId) || orderId <= 0) return;
  await dbQuery(
    `UPDATE orders SET
       payment_status = 'paid',
       paid_at = COALESCE(paid_at, NOW()),
       payment_ref = COALESCE(NULLIF(payment_ref, ''), ?),
       status = CASE WHEN status = 'pending' THEN 'processing' ELSE status END
     WHERE id = ? AND payment_status <> 'paid'`,
    [`MANUAL-${orderId}`, orderId],
  );
  revalidatePath("/admin");
  revalidatePath("/admin/commandes");
  revalidatePath(`/admin/commandes/${orderId}`);
  revalidatePath("/suivi");
}

export type AdminReplyState = {
  status: "idle" | "success" | "error";
  message?: string;
  sentAt?: number;
};

export async function replyOrderMessageAction(
  _prevState: AdminReplyState,
  formData: FormData,
): Promise<AdminReplyState> {
  const session = await requireAdmin();
  const orderId = Number(formData.get("order_id"));
  const body = String(formData.get("body") || "").trim();

  if (!Number.isInteger(orderId) || orderId <= 0) {
    return { status: "error", message: "Conversazione non trovata." };
  }
  if (body.length < 1) {
    return { status: "error", message: "Scrivi un messaggio prima di inviare." };
  }
  if (body.length > 4000) {
    return { status: "error", message: "Il messaggio non deve superare 4.000 caratteri." };
  }

  const order = await getOrderById(orderId);
  if (!order) {
    return { status: "error", message: "Ordine non trovato." };
  }

  await appendOrderMessage({
    orderId,
    sender: "admin",
    authorName: session.name || "Team Legna & Fiamma",
    body,
    isRead: true,
  });
  await markOrderMessagesRead(orderId, "admin");

  if (order.email) {
    const link = chatUrl(order.reference);
    const localeRows = await dbQuery<Array<RowDataPacket & { locale: string | null }>>(
      "SELECT locale FROM orders WHERE id = ? LIMIT 1",
      [orderId],
    );
    const loc = (localeRows[0]?.locale || "it").toLowerCase();
    const mail =
      loc.startsWith("fr")
        ? {
            subject: `Réponse à votre message - commande ${order.reference}`,
            hello: `Bonjour ${order.customer_name.split(" ")[0] || ""},`,
            lead: `L'équipe ${SITE.name} vient de vous répondre dans votre messagerie sécurisée.`,
            reply: "Répondre et consulter l'échange :",
            order: "Commande",
            team: `L'équipe ${SITE.name}`,
          }
        : loc.startsWith("en")
          ? {
              subject: `Reply to your message - order ${order.reference}`,
              hello: `Hello ${order.customer_name.split(" ")[0] || ""},`,
              lead: `The ${SITE.name} team has replied to you in your secure messaging.`,
              reply: "Reply and view the conversation:",
              order: "Order",
              team: `The ${SITE.name} team`,
            }
          : loc.startsWith("de")
            ? {
                subject: `Antwort auf Ihre Nachricht - Bestellung ${order.reference}`,
                hello: `Guten Tag ${order.customer_name.split(" ")[0] || ""},`,
                lead: `Das Team von ${SITE.name} hat Ihnen im sicheren Nachrichtenbereich geantwortet.`,
                reply: "Antworten und Konversation ansehen:",
                order: "Bestellung",
                team: `Ihr ${SITE.name} Team`,
              }
            : {
                subject: `Risposta al tuo messaggio - ordine ${order.reference}`,
                hello: `Ciao ${order.customer_name.split(" ")[0] || ""},`,
                lead: `Il team ${SITE.name} ti ha risposto nella messaggistica sicura.`,
                reply: "Rispondi e consulta la conversazione:",
                order: "Ordine",
                team: `Il team ${SITE.name}`,
              };

    await sendEmail({
      to: order.email,
      subject: mail.subject,
      template: "admin-reply",
      replyTo: SITE.email,
      text: `${mail.hello}

${mail.lead}

« ${body.slice(0, 900)} »

${mail.reply}
${link}

${mail.order}: ${order.reference}
${mail.team}
${SITE.email} · ${SITE.phone}`,
    });
  }

  revalidatePath("/admin/messages");
  revalidatePath(`/admin/messages/${orderId}`);
  revalidatePath(`/admin/commandes/${orderId}`);
  revalidatePath(`/commande/confirmation/${order.reference}/messagerie`);

  return { status: "success", message: "Risposta inviata al cliente.", sentAt: Date.now() };
}

export async function saveSiteSettingsAction(
  _prevState: SettingsFormState,
  formData: FormData,
): Promise<SettingsFormState> {
  await requireAdmin();
  const email = String(formData.get("contact_email") || "").trim();
  const phone = String(formData.get("contact_phone") || "").trim();
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const phoneOk = phone.replace(/\D/g, "").length >= 8;
  if (!emailOk) return { status: "error", message: "Indirizzo email non valido." };
  if (!phoneOk) return { status: "error", message: "Numero di telefono non valido." };

  try {
    await saveSiteSettings({ contactEmail: email, contactPhone: phone });
  } catch (error) {
    console.error("[admin/saveSiteSettings]", error);
    return { status: "error", message: "Impossibile salvare le impostazioni." };
  }

  revalidatePath("/", "layout");
  revalidatePath("/admin/parametres");
  return { status: "success", message: "Impostazioni salvate. Il sito mostrerà i nuovi contatti." };
}
