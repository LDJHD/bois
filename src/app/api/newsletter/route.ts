import { NextResponse } from "next/server";
import { z } from "zod";
import { dbQuery } from "@/lib/db";

export const dynamic = "force-dynamic";

const schema = z.object({
  email: z.string().trim().email("Indirizzo e-mail invalide.").max(190),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Requête invalide." }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: "Veuillez saisir une adresse e-mail valide." }, { status: 400 });
  }

  try {
    await dbQuery("INSERT IGNORE INTO newsletter_subscribers (email) VALUES (?)", [
      parsed.data.email.toLowerCase(),
    ]);
    return NextResponse.json({
      message: "Grazie ! Vous recevrez nos prochaines offres saisonnières.",
    });
  } catch (error) {
    console.error("[api/newsletter]", error);
    return NextResponse.json(
      { message: "Inscription impossible pour le moment. Réessayez plus tard." },
      { status: 500 },
    );
  }
}
