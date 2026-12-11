import "server-only";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { dbQuery, getPool } from "./db";
import { PAYMENT_ISSUE_NOTICE, SITE } from "./constants";
import { getSiteSettings, toSiteConfig } from "./settings";
import { sendEmail } from "./mailer";
import { getOrderByReference } from "./queries";
import type { AdminConversation, OrderMessage, OrderMessageSender } from "./types";

type MessageRow = RowDataPacket & Omit<OrderMessage, "is_read"> & { is_read: number | boolean };

function normalizeMessage(row: MessageRow): OrderMessage {
  return { ...(row as unknown as Omit<OrderMessage, "is_read">), is_read: Boolean(row.is_read) };
}

export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
}

export function chatUrl(reference: string): string {
  return `${siteUrl()}/commande/confirmation/${encodeURIComponent(reference)}/messagerie`;
}

export async function getOrderMessages(orderId: number, limit = 200): Promise<OrderMessage[]> {
  const rows = await dbQuery<MessageRow[]>(
    `SELECT * FROM order_messages WHERE order_id = ? ORDER BY id ASC LIMIT ${Math.max(1, Math.min(500, limit))}`,
    [orderId],
  );
  return rows.map(normalizeMessage);
}

export async function getOrderMessagesByReference(reference: string): Promise<OrderMessage[]> {
  const rows = await dbQuery<MessageRow[]>(
    `SELECT m.* FROM order_messages m
     JOIN orders o ON o.id = m.order_id
     WHERE o.reference = ? ORDER BY m.id ASC LIMIT 500`,
    [reference],
  );
  return rows.map(normalizeMessage);
}

export async function appendOrderMessage(input: {
  orderId: number;
  sender: OrderMessageSender;
  authorName?: string | null;
  body: string;
  isRead?: boolean;
}): Promise<number> {
  const result = await dbQuery<ResultSetHeader>(
    `INSERT INTO order_messages (order_id, sender, author_name, body, is_read)
     VALUES (?, ?, ?, ?, ?)`,
    [
      input.orderId,
      input.sender,
      input.authorName?.slice(0, 160) || null,
      input.body.trim().slice(0, 4000),
      input.isRead ? 1 : 0,
    ],
  );
  return result.insertId;
}

export async function markOrderMessagesRead(orderId: number, reader: "admin" | "client"): Promise<void> {
  const senders = reader === "admin" ? "('client','system')" : "('admin')";
  await dbQuery(
    `UPDATE order_messages SET is_read = 1 WHERE order_id = ? AND sender IN ${senders} AND is_read = 0`,
    [orderId],
  );
}

export async function getUnreadAdminMessagesCount(): Promise<number> {
  const rows = await dbQuery<Array<RowDataPacket & { total: number }>>(
    "SELECT COUNT(*) AS total FROM order_messages WHERE sender IN ('client','system') AND is_read = 0",
  );
  return Number(rows[0]?.total || 0);
}

export async function getAdminConversations(): Promise<AdminConversation[]> {
  const rows = await dbQuery<
    Array<
      RowDataPacket & {
        order_id: number;
        reference: string;
        customer_name: string;
        email: string | null;
        phone: string;
        city: string;
        total: number;
        payment_status: AdminConversation["payment_status"];
        payment_issue: number | boolean;
        last_message: string | null;
        last_message_at: string | null;
        last_sender: OrderMessageSender | null;
        unread_count: number;
        message_count: number;
      }
    >
  >(
    `SELECT
       o.id AS order_id,
       o.reference,
       o.customer_name,
       o.email,
       o.phone,
       o.city,
       o.total,
       o.payment_status,
       o.payment_issue,
       (SELECT m.body FROM order_messages m WHERE m.order_id = o.id ORDER BY m.id DESC LIMIT 1) AS last_message,
       (SELECT m.created_at FROM order_messages m WHERE m.order_id = o.id ORDER BY m.id DESC LIMIT 1) AS last_message_at,
       (SELECT m.sender FROM order_messages m WHERE m.order_id = o.id ORDER BY m.id DESC LIMIT 1) AS last_sender,
       (SELECT COUNT(*) FROM order_messages m WHERE m.order_id = o.id AND m.sender IN ('client','system') AND m.is_read = 0) AS unread_count,
       (SELECT COUNT(*) FROM order_messages m WHERE m.order_id = o.id) AS message_count
     FROM orders o
     WHERE o.payment_issue = 1
        OR EXISTS (SELECT 1 FROM order_messages m WHERE m.order_id = o.id)
     ORDER BY COALESCE(
       (SELECT MAX(m.created_at) FROM order_messages m WHERE m.order_id = o.id),
       o.created_at
     ) DESC
     LIMIT 150`,
  );

  return rows.map((row) => ({
    ...row,
    total: Number(row.total),
    payment_issue: Boolean(row.payment_issue),
    unread_count: Number(row.unread_count),
    message_count: Number(row.message_count),
  }));
}

/**
 * Registra la difficoltà di pagamento, deposita il messaggio nella messaggistica
 * del cliente e avvisa il cliente + l'amministrazione via e-mail. Idempotente.
 */
type PaymentIssueLocale = "it" | "fr" | "en" | "de";

function paymentIssueCopy(locale?: string) {
  const l = (locale || "it").toLowerCase();
  const lang: PaymentIssueLocale = l.startsWith("fr") ? "fr" : l.startsWith("en") ? "en" : l.startsWith("de") ? "de" : "it";
  const copy: Record<PaymentIssueLocale, { title: string; body: string; reassurance: string; subject: string; hello: (name: string) => string; order: string; amount: string; address: string; included: string; reply: string; also: string; team: string; system: (ref: string, email: string) => string; notFound: string; notifyFail: string }> = {
    it: {
      title: "Ordine registrato — pagamento da finalizzare",
      body: "Il server di pagamento non ha risposto in tempo. Il tuo ordine è stato comunque avviato e registrato correttamente. Nessun importo è stato addebitato due volte.",
      reassurance: "Il nostro team ti contatterà rapidamente con una procedura di pagamento sicura. Puoi rispondere direttamente da questo messaggio o via e-mail.",
      subject: "Ordine {ref} registrato — finalizzazione pagamento",
      hello: (name) => `Ciao ${name || ""},`,
      order: "Il tuo ordine",
      amount: "Importo da pagare",
      address: "Indirizzo di consegna",
      included: "consegna inclusa",
      reply: "Per risponderci direttamente, apri la messaggistica sicura:",
      also: `Puoi anche rispondere a questa e-mail o chiamarci al ${SITE.phone}.`,
      team: `Il team ${SITE.name}`,
      system: (ref, email) => `Il tuo ordine è stato avviato e registrato. I nostri team sono stati avvisati immediatamente. Riceverai un messaggio con la procedura sicura per finalizzare il pagamento.\n\nIl tuo ordine ${ref} è registrato. Il nostro team ti contatterà all’indirizzo ${email} con la procedura da seguire. Puoi anche scriverci dalla messaggistica sicura del sito.`,
      notFound: "Ordine non trovato.",
      notifyFail: "L’ordine è registrato, ma la notifica non è stata inviata.",
    },
    fr: {
      title: "Commande enregistrée — paiement à finaliser",
      body: "Le serveur de paiement n'a pas répondu à temps. Votre commande a tout de même été lancée et enregistrée correctement. Aucun montant n'a été débité deux fois.",
      reassurance: "Notre équipe vous contactera rapidement avec une procédure de paiement sécurisée. Vous pouvez répondre directement à ce message ou par e-mail.",
      subject: "Commande {ref} bien enregistrée — suite du paiement",
      hello: (name) => `Bonjour ${name || ""},`,
      order: "Votre commande",
      amount: "Montant à régler",
      address: "Adresse de livraison",
      included: "livraison incluse",
      reply: "Pour nous répondre directement, ouvrez votre messagerie sécurisée :",
      also: `Vous pouvez aussi répondre à cet e-mail ou nous joindre au ${SITE.phone}.`,
      team: `L’équipe ${SITE.name}`,
      system: (ref, email) => `Votre commande ${ref} est enregistrée. Notre équipe vous contactera à l'adresse ${email} avec la procédure à suivre. Vous pouvez aussi nous écrire depuis la messagerie sécurisée du site.`,
      notFound: "Commande introuvable.",
      notifyFail: "La commande est enregistrée, mais la notification n'a pas pu être envoyée.",
    },
    en: {
      title: "Order registered — payment to finalize",
      body: "The payment server did not respond in time. Your order was still started and registered successfully. No amount was charged twice.",
      reassurance: "Our team will contact you quickly with a secure payment procedure. You can reply directly from this message or by email.",
      subject: "Order {ref} registered — payment follow-up",
      hello: (name) => `Hello ${name || ""},`,
      order: "Your order",
      amount: "Amount due",
      address: "Delivery address",
      included: "delivery included",
      reply: "To reply directly, open your secure messaging:",
      also: `You can also reply to this email or call us at ${SITE.phone}.`,
      team: `The ${SITE.name} team`,
      system: (ref, email) => `Your order was started and registered. Our team has been notified immediately. You will receive a message with the secure procedure to finalize payment.\n\nYour order ${ref} is registered. Our team will contact you at ${email} with the next steps. You can also write to us from the secure messaging on the site.`,
      notFound: "Order not found.",
      notifyFail: "The order is registered, but the notification could not be sent.",
    },
    de: {
      title: "Bestellung registriert — Zahlung abschließen",
      body: "Der Zahlungsserver hat nicht rechtzeitig geantwortet. Ihre Bestellung wurde trotzdem gestartet und erfolgreich registriert. Es wurde kein Betrag doppelt belastet.",
      reassurance: "Unser Team meldet sich schnell mit einem sicheren Zahlungsablauf. Sie können direkt hier oder per E-Mail antworten.",
      subject: "Bestellung {ref} registriert — Zahlungsabschluss",
      hello: (name) => `Guten Tag ${name || ""},`,
      order: "Ihre Bestellung",
      amount: "Zu zahlender Betrag",
      address: "Lieferadresse",
      included: "einschließlich Lieferung",
      reply: "Um direkt zu antworten, öffnen Sie Ihre sichere Nachrichtenfunktion:",
      also: `Sie können auch auf diese E-Mail antworten oder uns unter ${SITE.phone} anrufen.`,
      team: `Ihr ${SITE.name} Team`,
      system: (ref, email) => `Ihre Bestellung wurde gestartet und registriert. Unser Team wurde sofort informiert. Sie erhalten eine Nachricht mit dem sicheren Ablauf zur Zahlungsfinalisierung.\n\nIhre Bestellung ${ref} ist registriert. Unser Team kontaktiert Sie unter ${email} mit den nächsten Schritten. Sie können uns auch über die sichere Nachrichtenfunktion auf der Website schreiben.`,
      notFound: "Bestellung nicht gefunden.",
      notifyFail: "Die Bestellung ist registriert, aber die Benachrichtigung konnte nicht gesendet werden.",
    },
  };
  return { lang, ...copy[lang] };
}

export async function registerPaymentIssue(reference: string, locale?: string): Promise<{
  ok: boolean;
  reference: string;
  message: string;
  email: string | null;
  chatUrl: string;
}> {
  let t = paymentIssueCopy(locale);
  const connection = await getPool().getConnection();
  let orderId = 0;
  let firstRegistration = false;
  try {
    await connection.beginTransaction();
    const [rows] = await connection.query<
      Array<
        RowDataPacket & {
          id: number;
          reference: string;
          email: string | null;
          customer_name: string;
          payment_issue: number;
          payment_status: string;
          locale: string | null;
        }
      >
    >("SELECT id, reference, email, customer_name, payment_issue, payment_status, locale FROM orders WHERE reference = ? LIMIT 1 FOR UPDATE", [
      reference.trim(),
    ]);

    const order = rows[0];
    if (!order) {
      await connection.rollback();
      return { ok: false, reference, message: t.notFound, email: null, chatUrl: "" };
    }
    t = paymentIssueCopy(locale || order.locale || "it");

    orderId = order.id;
    if (!order.payment_issue) {
      firstRegistration = true;
      await connection.execute(
        "UPDATE orders SET payment_issue = 1, payment_issue_at = NOW() WHERE id = ?",
        [orderId],
      );

      const [existing] = await connection.query<Array<RowDataPacket & { id: number }>>(
        "SELECT id FROM order_messages WHERE order_id = ? AND sender = 'system' LIMIT 1",
        [orderId],
      );
      if (existing.length === 0) {
        await connection.execute(
          `INSERT INTO order_messages (order_id, sender, author_name, body, is_read)
           VALUES (?, 'system', 'Servizio Legna & Fiamma', ?, 0)`,
          [
            orderId,
            t.system(order.reference, order.email || (t.lang === "fr" ? "indicata nella tua richiesta" : "indicata nel tuo ordine")),
          ],
        );
      }
    }

    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }

  const order = await getOrderByReference(reference);
  if (!order) {
    return { ok: false, reference, message: t.notFound, email: null, chatUrl: "" };
  }

  const link = chatUrl(order.reference);
  const clientEmail = order.email;

  if (!firstRegistration) {
    return {
      ok: true,
      reference: order.reference,
      message: t.body,
      email: clientEmail,
      chatUrl: link,
    };
  }

  if (clientEmail) {
    const text = `${t.hello(order.customer_name.split(" ")[0] || "")}

${t.title}

${t.body}

${t.order}: ${order.reference}
${t.amount}: ${order.total} € (${t.included})
${t.address}: ${order.address}, ${order.city}

${t.reassurance}

${t.reply}
${link}

${t.also}

${t.team}
${SITE.email}`;

    await sendEmail({
      to: clientEmail,
      subject: t.subject.replace("{ref}", order.reference),
      text,
      template: "payment-issue-client",
      replyTo: SITE.email,
    });
  }

  const site = toSiteConfig(await getSiteSettings());
  const adminEmail = site.email || process.env.ADMIN_EMAIL || SITE.email;
  const adminLink = `${siteUrl()}/admin/messages/${order.id}`;
  await sendEmail({
    to: adminEmail,
    subject: `[Azione richiesta] Pagamento da finalizzare — ${order.reference}`,
    template: "payment-issue-admin",
    text: `Nuovo ordine da finalizzare manualmente.

Riferimento: ${order.reference}
Cliente: ${order.customer_name}
E-mail: ${order.email || "non indicata"}
Telefono: ${order.phone}
Consegna: ${order.address}, ${order.city}
Totale: ${order.total} € (di cui consegna ${order.delivery_fee} €)
Articoli: ${order.items.map((item) => `${item.product_name} × ${item.quantity}`).join(", ")}

Il server di pagamento non ha risposto. Il cliente è stato informato e invitato a usare la messaggistica del sito.
Rispondi al cliente: ${adminLink}
Lingua cliente: ${t.lang}`,
  });

  return {
    ok: true,
    reference: order.reference,
    message: t.body,
    email: clientEmail,
    chatUrl: link,
  };
}
