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
    return { ok: false, status: 400, message: "Riferimento o transazione mancanti." };
  }

  const order = await getOrderByReference(trimmedReference);
  if (!order) {
    return { ok: false, status: 404, message: "Ordine non trovato." };
  }
  if (order.payment_method !== "kkiapay") {
    return { ok: false, status: 400, message: "Questo ordine non può essere pagato online." };
  }
  if (order.status === "cancelled") {
    return { ok: false, status: 409, message: "Questo ordine è stato annullato." };
  }
  if (order.payment_status === "paid") {
    return { ok: true, status: 200, message: "Il pagamento è già stato confermato.", reference: order.reference };
  }

  if (!isKkiapayLive() && !trimmedTransaction.startsWith("DEMO-")) {
    return {
      ok: false,
      status: 400,
      message: "In modalità demo sono accettate solo transazioni simulate.",
    };
  }

  const existing = await dbQuery<Array<{ id: number }>>(
    "SELECT id FROM orders WHERE payment_ref = ? AND id <> ? LIMIT 1",
    [trimmedTransaction, order.id],
  );
  if (existing.length > 0) {
    return { ok: false, status: 409, message: "Questa transazione è già associata a un altro ordine." };
  }

  let verification;
  try {
    verification = await verifyKkiapayTransaction(trimmedTransaction);
  } catch {
    return { ok: false, status: 502, message: "Impossibile verificare il pagamento con Kkiapay." };
  }

  if (!verification.success) {
    return {
      ok: false,
      status: 402,
      message: verification.message || "Il pagamento non è stato confermato da Kkiapay.",
    };
  }

  if (!verification.demo) {
    if (verification.amount == null || Math.round(verification.amount) !== order.total) {
      return {
        ok: false,
        status: 402,
        message: "L'importo incassato non corrisponde al totale dell'ordine.",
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

  return { ok: true, status: 200, message: "Pagamento confermato.", reference: order.reference };
}
