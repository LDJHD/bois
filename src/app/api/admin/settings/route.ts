import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { saveSiteSettings } from "@/lib/settings";
import { revalidatePath } from "next/cache";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ message: "Non autenticato." }, { status: 401 });
  }

  let body: { email?: string; phone?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Richiesta non valida." }, { status: 400 });
  }

  const email = String(body.email || "").trim();
  const phone = String(body.phone || "").trim();
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const phoneOk = phone.replace(/\D/g, "").length >= 8;
  if (!emailOk) return NextResponse.json({ message: "Indirizzo email non valido." }, { status: 400 });
  if (!phoneOk) return NextResponse.json({ message: "Numero di telefono non valido." }, { status: 400 });

  try {
    await saveSiteSettings({ contactEmail: email, contactPhone: phone });
  } catch (error) {
    console.error("[api/admin/settings]", error);
    return NextResponse.json({ message: "Impossibile salvare le impostazioni." }, { status: 500 });
  }

  revalidatePath("/", "layout");
  revalidatePath("/admin/parametres");
  return NextResponse.json({ ok: true, message: "Impostazioni salvate. Il sito mostrerà i nuovi contatti." });
}
