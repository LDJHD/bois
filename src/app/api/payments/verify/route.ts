import { NextResponse } from "next/server";
import { z } from "zod";
import { confirmKkiapayPayment } from "@/lib/payments";

export const dynamic = "force-dynamic";

const schema = z.object({
  reference: z.string().trim().min(3).max(32),
  transactionId: z.string().trim().min(3).max(160),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Richiesta non valida." }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: "Riferimento o transazione non valida." }, { status: 400 });
  }

  try {
    const result = await confirmKkiapayPayment(parsed.data.reference, parsed.data.transactionId);
    return NextResponse.json(
      { ok: result.ok, message: result.message, reference: result.reference },
      { status: result.status },
    );
  } catch (error) {
    console.error("[api/payments/verify]", error);
    return NextResponse.json({ message: "Errore durante la verifica del pagamento." }, { status: 500 });
  }
}
