"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createAdminSession, loginAdmin } from "@/lib/auth";

export type LoginState = {
  error?: string;
};

const schema = z.object({
  email: z.string().trim().email("Indirizzo e-mail non valido."),
  password: z.string().min(1, "La password è obbligatoria."),
});

export async function loginAction(_prevState: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = schema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Credenziali non valide." };
  }

  let user;
  try {
    user = await loginAdmin(parsed.data.email, parsed.data.password);
  } catch (error) {
    console.error("[admin/login]", error);
    return { error: "Accesso impossibile al momento. Verifica il database." };
  }

  if (!user) {
    return { error: "E-mail o password non corretti." };
  }

  await createAdminSession(user);
  redirect("/admin");
}
