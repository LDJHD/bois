import { NextResponse } from "next/server";
import { confirmKkiapayPayment } from "@/lib/payments";

export const dynamic = "force-dynamic";

type UnknownRecord = Record<string, unknown>;

function asRecord(value: unknown): UnknownRecord {
  return value && typeof value === "object" ? (value as UnknownRecord) : {};
}

function firstString(...values: unknown[]): string | null {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return null;
}

function extractMetadata(data: UnknownRecord): UnknownRecord {
  const raw = data.data ?? data.metadata ?? data.meta;
  if (typeof raw === "string") {
    try {
      return asRecord(JSON.parse(raw));
    } catch {
      return {};
    }
  }
  return asRecord(raw);
}

/**
 * Webhook Kkiapay. Kkiapay n'envoie pas tougiorni la référence de commande :
 * on la retrouve dans les métadonnées du widget (`data`) ou dans le payload.
 * Le paiement est systématiquement revérifié côté serveur avant d'être validé.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ received: true, ignored: true });
  }

  const payload = asRecord(body);
  const data = asRecord(payload.data);
  const metadata = extractMetadata(data);
  const transaction = asRecord(data.transaction);

  const reference = firstString(
    payload.reference,
    data.reference,
    metadata.reference,
    payload.orderReference,
  );
  const transactionId = firstString(
    payload.transactionId,
    payload.transaction_id,
    data.transactionId,
    data.transaction_id,
    transaction.transactionId,
    transaction.id,
    data.id,
  );

  if (!reference || !transactionId) {
    console.warn("[webhook kkiapay] référence ou transaction absente", JSON.stringify(body).slice(0, 500));
    return NextResponse.json({ received: true, ignored: true });
  }

  try {
    const result = await confirmKkiapayPayment(reference, transactionId);
    return NextResponse.json(
      { received: true, ok: result.ok, message: result.message },
      { status: result.ok ? 200 : result.status >= 500 ? 500 : 200 },
    );
  } catch (error) {
    console.error("[webhook kkiapay]", error);
    return NextResponse.json({ received: true, ok: false }, { status: 200 });
  }
}
