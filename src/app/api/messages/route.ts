import { NextResponse } from "next/server";
import { z } from "zod";
import { appendOrderMessage, getOrderMessagesByReference, markOrderMessagesRead } from "@/lib/messages";
import { getOrderByReference } from "@/lib/queries";

export const dynamic = "force-dynamic";

const referenceSchema = z.string().trim().min(3).max(32);
const postSchema = z.object({
  reference: referenceSchema,
  body: z.string().trim().min(1, "Scrivi un messaggio.").max(2000, "Messaggio troppo lungo (max 2000 caratteri)."),
});

const buckets = new Map<string, { count: number; resetAt: number }>();

function rateLimited(reference: string): boolean {
  const now = Date.now();
  const bucket = buckets.get(reference);
  if (!bucket || bucket.resetAt < now) {
    buckets.set(reference, { count: 1, resetAt: now + 60_000 });
    return false;
  }
  bucket.count += 1;
  return bucket.count > 12;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const reference = url.searchParams.get("reference") || "";
  const parsed = referenceSchema.safeParse(reference);
  if (!parsed.success) {
    return NextResponse.json({ message: "Riferimento non valido." }, { status: 400 });
  }

  const order = await getOrderByReference(parsed.data);
  if (!order) {
    return NextResponse.json({ message: "Ordine non trovato." }, { status: 404 });
  }

  const messages = await getOrderMessagesByReference(order.reference);
  await markOrderMessagesRead(order.id, "client");

  return NextResponse.json({
    order: {
      reference: order.reference,
      customer_name: order.customer_name,
      email: order.email,
      city: order.city,
      total: order.total,
      status: order.status,
      payment_status: order.payment_status,
      payment_issue: order.payment_issue,
      created_at: order.created_at,
    },
    messages: messages.map((message) => ({ ...message, is_read: true })),
  });
}

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ message: "Richiesta non valida." }, { status: 400 });
  }

  const parsed = postSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.issues[0]?.message || "Messaggio non valido." },
      { status: 400 },
    );
  }

  if (rateLimited(parsed.data.reference)) {
    return NextResponse.json(
      { message: "Troppi messaggi inviati. Attendi un minuto prima di riprovare." },
      { status: 429 },
    );
  }

  const order = await getOrderByReference(parsed.data.reference);
  if (!order) {
    return NextResponse.json({ message: "Ordine non trovato." }, { status: 404 });
  }

  const id = await appendOrderMessage({
    orderId: order.id,
    sender: "client",
    authorName: order.customer_name,
    body: parsed.data.body,
    isRead: false,
  });

  return NextResponse.json(
    {
      ok: true,
      message: {
        id,
        order_id: order.id,
        sender: "client",
        author_name: order.customer_name,
        body: parsed.data.body,
        is_read: false,
        created_at: new Date().toISOString(),
      },
    },
    { status: 201 },
  );
}
