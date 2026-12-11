import { NextResponse } from "next/server";
import { z } from "zod";
import { registerPaymentIssue } from "@/lib/messages";

export const dynamic = "force-dynamic";

const schema = z.object({
  reference: z.string().trim().min(3).max(32),
  locale: z.string().trim().max(10).optional(),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ reference: string }> },
) {
  const { reference } = await params;
  let body: unknown = {};
  try {
    body = await request.json();
  } catch {
    // Il corpo è opzionale: il riferimento nell'URL è sufficiente.
  }

  const parsed = schema.safeParse({
    reference: (body as { reference?: string })?.reference || reference,
    locale: (body as { locale?: string })?.locale,
  });
  if (!parsed.success) {
    return NextResponse.json({ message: "Riferimento ordine non valido." }, { status: 400 });
  }

  try {
    const result = await registerPaymentIssue(parsed.data.reference, parsed.data.locale);
    if (!result.ok) {
      return NextResponse.json({ message: result.message }, { status: 404 });
    }
    return NextResponse.json(result);
  } catch (error) {
    console.error("[api/payment-issue]", error);
    return NextResponse.json(
      { message: "L'ordine è registrato, ma la notifica non è stata inviata." },
      { status: 500 },
    );
  }
}
