"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { RowDataPacket } from "mysql2";
import { z } from "zod";
import { requireAdmin, destroyAdminSession } from "@/lib/auth";
import { dbQuery, getPool } from "@/lib/db";
import { sendEmail } from "@/lib/mailer";
import { appendOrderMessage, chatUrl, markOrderMessagesRead } from "@/lib/messages";
import { getOrderById } from "@/lib/queries";
import { SITE } from "@/lib/constants";
import { slugify } from "@/lib/utils";
import type { OrderStatus } from "@/lib/types";

export type ProductFormState = {
  status: "idle" | "error";
  message?: string;
  fieldErrors?: Record<string, string[]>;
};

export type AdminActionState = {
  status: "idle" | "success" | "error";
  message?: string;
};

const productSchema = z.object({
  id: z.coerce.number().int().positive().optional(),
  name: z.string().trim().min(3, "Le nom doit contenir au moins 3 caractères.").max(180),
  slug: z.string().trim().max(160).optional(),
  category_id: z.coerce.number().int().positive("Choisissez une catégorie."),
  short_description: z.string().trim().min(10, "La description courte est trop courte.").max(500),
  description: z.string().trim().min(30, "La description complète est trop courte."),
  price: z.coerce.number().int("Le prix doit être un entier.").min(1, "Prix invalide.").max(100_000_000),
  compare_price: z.coerce.number().int().min(0).max(100_000_000).optional(),
  image: z.string().trim().min(1, "Ajoutez une image principale."),
  gallery: z.array(z.string()).default([]),
  unit: z.string().trim().min(2, "Indiquez l’unité de vente.").max(60),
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
      .filter((item) => item && typeof item === "object" && item.label && item.value)
      .map((item) => ({ label: String(item.label), value: String(item.value) }))
      .slice(0, 20);
  } catch {
    return [];
  }
}

export async function saveProductAction(
  _prevState: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  await requireAdmin();

  const rawId = formData.get("id");
  const rawCompare = formData.get("compare_price");
  const parsed = productSchema.safeParse({
    id: rawId ? Number(rawId) : undefined,
    name: formData.get("name"),
    slug: formData.get("slug"),
    category_id: formData.get("category_id"),
    short_description: formData.get("short_description"),
    description: formData.get("description"),
    price: formData.get("price"),
    compare_price: rawCompare ? rawCompare : undefined,
    image: formData.get("image"),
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
      message: "Certains champs doivent être corrigés.",
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  const data = parsed.data;
  if (!data.image.startsWith("/")) {
    return {
      status: "error",
      message: "L’image doit être un chemin local commençant par « / ».",
      fieldErrors: { image: ["Téléversez l’image ou utilisez un chemin local."] },
    };
  }
  if (data.compare_price && data.compare_price > 0 && data.compare_price <= data.price) {
    return {
      status: "error",
      message: "Le prix barré doit être supérieur au prix de vente.",
      fieldErrors: { compare_price: ["Le prix barré doit être supérieur au prix de vente."] },
    };
  }

  const category = await dbQuery<Array<{ id: number }>>("SELECT id FROM categories WHERE id = ? LIMIT 1", [
    data.category_id,
  ]);
  if (category.length === 0) {
    return {
      status: "error",
      message: "La catégorie sélectionnée n’existe pas.",
      fieldErrors: { category_id: ["Catégorie introuvable."] },
    };
  }

  const cleanSlug = slugify(data.slug || data.name) || `produit-${Date.now()}`;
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
        message: "Ce slug est déjà utilisé par un autre produit.",
        fieldErrors: { slug: ["Ce slug est déjà utilisé."] },
      };
    }
    console.error("[admin/saveProduct]", error);
    return { status: "error", message: "Impossible d’enregistrer le produit. Réessayez." };
  }

  revalidatePath("/");
  revalidatePath("/boutique");
  revalidatePath(`/produit/${cleanSlug}`);
  revalidatePath("/admin/produits");
  redirect(
    `/admin/produits?message=${encodeURIComponent(data.id ? "Produit mis à jour." : "Produit enregistré.")}`,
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
  redirect(`/admin/produits?message=${encodeURIComponent("Produit supprimé.")}`);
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
    return { status: "error", message: "Statut ou commande invalide." };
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
      return { status: "error", message: "Commande introuvable." };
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
    return { status: "error", message: "Impossible de mettre à jour la commande." };
  } finally {
    connection.release();
  }

  revalidatePath("/admin");
  revalidatePath("/admin/commandes");
  revalidatePath(`/admin/commandes/${orderId}`);
  revalidatePath("/suivi");
  return { status: "success", message: "Statut mis à jour." };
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
    return { status: "error", message: "Conversation introuvable." };
  }
  if (body.length < 1) {
    return { status: "error", message: "Écrivez un message avant d’envoyer." };
  }
  if (body.length > 4000) {
    return { status: "error", message: "Le message ne doit pas dépasser 4 000 caractères." };
  }

  const order = await getOrderById(orderId);
  if (!order) {
    return { status: "error", message: "Commande introuvable." };
  }

  await appendOrderMessage({
    orderId,
    sender: "admin",
    authorName: session.name || "Équipe Bois & Flamme",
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
            subject: `Réponse à votre message — commande ${order.reference}`,
            hello: `Bonjour ${order.customer_name.split(" ")[0] || ""},`,
            lead: `L’équipe ${SITE.name} vient de vous répondre dans votre messagerie sécurisée.`,
            reply: "Répondre et consulter l’échange :",
            order: "Commande",
            team: `L’équipe ${SITE.name}`,
          }
        : loc.startsWith("en")
          ? {
              subject: `Reply to your message — order ${order.reference}`,
              hello: `Hello ${order.customer_name.split(" ")[0] || ""},`,
              lead: `The ${SITE.name} team has replied to you in your secure messaging.`,
              reply: "Reply and view the conversation:",
              order: "Order",
              team: `The ${SITE.name} team`,
            }
          : loc.startsWith("de")
            ? {
                subject: `Antwort auf Ihre Nachricht — Bestellung ${order.reference}`,
                hello: `Guten Tag ${order.customer_name.split(" ")[0] || ""},`,
                lead: `Das Team von ${SITE.name} hat Ihnen im sicheren Nachrichtenbereich geantwortet.`,
                reply: "Antworten und Konversation ansehen:",
                order: "Bestellung",
                team: `Ihr ${SITE.name} Team`,
              }
            : {
                subject: `Risposta al tuo messaggio — ordine ${order.reference}`,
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

  return { status: "success", message: "Réponse envoyée au client.", sentAt: Date.now() };
}

export async function logoutAction(): Promise<void> {
  await destroyAdminSession();
  redirect("/admin/login");
}
