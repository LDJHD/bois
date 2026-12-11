import { NextResponse } from "next/server";
import { z } from "zod";
import { answerAssistant, type AssistantTurn } from "@/lib/assistant";

export const dynamic = "force-dynamic";

const schema = z.object({
  locale: z.string().trim().max(10).optional(),
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(1500),
      }),
    )
    .min(1)
    .max(12),
});

const buckets = new Map<string, { count: number; resetAt: number }>();

function rateLimited(key: string): boolean {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + 60_000 });
    return false;
  }
  bucket.count += 1;
  return bucket.count > 30;
}

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-nf-client-connection-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "local";

  if (rateLimited(ip)) {
    return NextResponse.json(
      { message: "Troppe domande inviate. Attendi un minuto prima di riprovare." },
      { status: 429 },
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ message: "Richiesta non valida." }, { status: 400 });
  }

  const parsed = schema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ message: "Messaggio non valido." }, { status: 400 });
  }

  try {
    const result = await answerAssistant(parsed.data.messages as AssistantTurn[], parsed.data.locale);
    return NextResponse.json(result);
  } catch (error) {
    console.error("[assistant] erreur", error);
    return NextResponse.json(
      { message: "L’assistente è momentaneamente non disponibile. Scrivici a contact@bois-et-flamme.com." },
      { status: 500 },
    );
  }
}
