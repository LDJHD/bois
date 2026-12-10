import { NextResponse } from "next/server";
import { z } from "zod";
import { DELIVERY_CITIES } from "@/lib/constants";
import { createPendingOrder, OrderError } from "@/lib/orders";

export const dynamic = "force-dynamic";

const customerSchema = z.object({
  name: z.string().trim().min(3, "Indiquez votre nom complet.").max(160),
  email: z
    .string()
    .trim()
    .email("Indirizzo e-mail invalide.")
    .max(190)
    .optional()
    .nullable()
    .or(z.literal("")),
  phone: z
    .string()
    .trim()
    .min(8, "Numéro de téléphone invalide.")
    .max(40)
    .regex(/^[+0-9 ().-]+$/, "Numéro de téléphone invalide."),
  city: z.string().trim().refine((value) => DELIVERY_CITIES.some((city) => city.name === value), {
    message: "Città di consegna non desservie.",
  }),
  address: z.string().trim().min(6, "Adresse trop courte.").max(400),
  notes: z.string().trim().max(500).optional().nullable(),
});

const orderSchema = z.object({
  customer: customerSchema,
  items: z
    .array(
      z.object({
        productId: z.number().int().positive(),
        quantity: z.number().int().min(1).max(99),
      }),
    )
    .min(1, "Le panier est vide.")
    .max(30),
  paymentMethod: z.enum(["kkiapay", "cod"]),
  locale: z.string().trim().max(10).optional(),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Requête invalide." }, { status: 400 });
  }

  const parsed = orderSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      { message: firstIssue?.message || "Vérifiez les informations de votre commande." },
      { status: 400 },
    );
  }

  try {
    const order = await createPendingOrder({
      customer: {
        ...parsed.data.customer,
        email: parsed.data.customer.email || null,
        notes: parsed.data.customer.notes || null,
      },
      items: parsed.data.items,
      paymentMethod: parsed.data.paymentMethod,
      locale: parsed.data.locale || "it",
    });

    return NextResponse.json(
      {
        reference: order.reference,
        subtotal: order.subtotal,
        deliveryFee: order.deliveryFee,
        total: order.total,
        paymentMethod: order.paymentMethod,
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof OrderError) {
      return NextResponse.json({ message: error.message }, { status: error.status });
    }
    console.error("[api/orders]", error);
    return NextResponse.json(
      { message: "Impossible d’enregistrer la commande pour le moment. Réessayez dans un instant." },
      { status: 500 },
    );
  }
}
