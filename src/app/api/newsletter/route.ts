import { NextResponse } from "next/server";
import { z } from "zod";
import { dbQuery } from "@/lib/db";

export const dynamic = "force-dynamic";

const schema = z.object({
  email: z.string().trim().email("Indirizzo e-mail non valido.").max(190),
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
    return NextResponse.json({ message: "Inserisci un indirizzo e-mail valido." }, { status: 400 });
  }

  try {
    await dbQuery("INSERT IGNORE INTO newsletter_subscribers (email) VALUES (?)", [
      parsed.data.email.toLowerCase(),
    ]);
    return NextResponse.json({
      message: "Grazie! Riceverai le nostre prossime offerte stagionali.",
    });
  } catch (error) {
    console.error("[api/newsletter]", error);
    return NextResponse.json(
      { message: "Iscrizione non possibile al momento. Riprova più tardi." },
      { status: 500 },
    );
  }
}
