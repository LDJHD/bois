import "server-only";
import { dbQuery } from "./db";
import { isKkiapayLive, verifyKkiapayTransaction } from "./kkiapay";
import { getOrderByReference } from "./queries";

export type PaymentConfirmation = {
  ok: boolean;
  status: number;
  message: string;
  reference?: string;
};

export async function confirmKkiapayPayment(
  reference: string,
  transactionId: string,
): Promise<PaymentConfirmation> {
  const trimmedReference = reference.trim();
  const trimmedTransaction = transactionId.trim();

  if (!trimmedReference || !trimmedTransaction) {
    return { ok: false, status: 400, message: "Référence ou transaction manquante." };
  }

  const order = await getOrderByReference(trimmedReference);
  if (!order) {
    return { ok: false, status: 404, message: "Commande introuvable." };
  }
  if (order.payment_method !== "kkiapay") {
    return { ok: false, status: 400, message: "Cette commande ne peut pas être payée en ligne." };
  }
  if (order.status === "cancelled") {
    return { ok: false, status: 409, message: "Cette commande a été annulée." };
  }
  if (order.payment_status === "paid") {
    return { ok: true, status: 200, message: "Le paiement a déjà été confirmé.", reference: order.reference };
  }

  if (!isKkiapayLive() && !trimmedTransaction.startsWith("DEMO-")) {
    return {
      ok: false,
      status: 400,
      message: "En mode démonstration, seules les transactions simulées sont acceptées.",
    };
  }

  const existing = await dbQuery<Array<{ id: number }>>(
    "SELECT id FROM orders WHERE payment_ref = ? AND id <> ? LIMIT 1",
    [trimmedTransaction, order.id],
  );
  if (existing.length > 0) {
    return { ok: false, status: 409, message: "Cette transaction est déjà rattachée à une autre commande." };
  }

  let verification;
  try {
    verification = await verifyKkiapayTransaction(trimmedTransaction);
  } catch {
    return { ok: false, status: 502, message: "Impossible de vérifier le paiement auprès de Kkiapay." };
  }

  if (!verification.success) {
    return {
      ok: false,
      status: 402,
      message: verification.message || "Le paiement n’a pas été confirmé par Kkiapay.",
    };
  }

  if (!verification.demo) {
    if (verification.amount == null || Math.round(verification.amount) !== order.total) {
      return {
        ok: false,
        status: 402,
        message: "Le montant encaissé ne correspond pas au total de la commande.",
      };
    }
  }

  await dbQuery(
    `UPDATE orders
     SET payment_status = 'paid',
         payment_ref = ?,
         paid_at = COALESCE(paid_at, NOW()),
         status = CASE WHEN status = 'pending' THEN 'processing' ELSE status END
     WHERE id = ? AND payment_status <> 'paid'`,
    [trimmedTransaction.slice(0, 120), order.id],
  );

  return { ok: true, status: 200, message: "Paiement confirmé.", reference: order.reference };
}
