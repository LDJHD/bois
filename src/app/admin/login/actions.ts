"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createAdminSession, loginAdmin } from "@/lib/auth";

export type LoginState = {
  error?: string;
};

const schema = z.object({
  email: z.string().trim().email("Indirizzo e-mail invalide."),
  password: z.string().min(1, "Mot de passe requis."),
});

export async function loginAction(_prevState: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = schema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Identifiants invalides." };
  }

  let user;
  try {
    user = await loginAdmin(parsed.data.email, parsed.data.password);
  } catch (error) {
    console.error("[admin/login]", error);
    return { error: "Accesso impossible pour le moment. Vérifiez la base de données." };
  }

  if (!user) {
    return { error: "E-mail ou mot de passe incorrect." };
  }

  await createAdminSession(user);
  redirect("/admin");
}
