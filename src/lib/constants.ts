import type { OrderStatus, PaymentStatus } from "./types";

export const SITE = {
  name: "Bois & Flamme",
  shortName: "B&F",
  domain: "bois-et-flamme.com",
  tagline: "Legna da ardere, versione premium.",
  description:
    "Legna secca, pellet premium, carbone e accessori di qualità, consegnati in Italia e in Europa. Pagamento sicuro, consegna tracciata e assistenza clienti dedicata.",
  phone: "+33 1 84 80 12 34",
  phoneHref: "+33184801234",
  whatsapp: "33184801234",
  email: "contact@bois-et-flamme.com",
  supportEmail: "contact@bois-et-flamme.com",
  address: "12 rue des Artisans, 75011 Paris — France",
  hours: "Lun — Sab • 08:00 — 19:00 (CET)",
  facebook: "https://facebook.com",
  instagram: "https://instagram.com",
} as const;

/** Aucune commande ne peut être validée en dessous de ce montant (hors livraison). */
export const MIN_ORDER_TOTAL = 100;

export const FREE_DELIVERY_THRESHOLD = 490;

/**
 * Pour les produits dont l'unité coûte moins de 100 €, nous imposons un
 * conditionnement minimum de 3 ou 4 unités au panier.
 */
export function getMinimumQuantity(price: number): number {
  if (price >= 100) return 1;
  if (price >= 40) return 2;
  if (price >= 20) return 3;
  return 4;
}

export function minimumQuantityLabel(price: number): string {
  const quantity = getMinimumQuantity(price);
  return quantity > 1 ? `À partir de ${quantity} unités` : "À l’unité";
}

export type DeliveryCity = {
  name: string;
  country: string;
  fee: number;
  eta: string;
};

export const DELIVERY_CITIES: DeliveryCity[] = [
  { name: "Paris", country: "France", fee: 29, eta: "24 – 48 h" },
  { name: "Lyon", country: "France", fee: 39, eta: "48 h" },
  { name: "Marseille", country: "France", fee: 39, eta: "48 – 72 h" },
  { name: "Bordeaux", country: "France", fee: 39, eta: "48 – 72 h" },
  { name: "Lille", country: "France", fee: 35, eta: "48 h" },
  { name: "Bruxelles", country: "Belgique", fee: 49, eta: "2 – 4 giorni" },
  { name: "Genève", country: "Suisse", fee: 59, eta: "3 – 5 giorni" },
  { name: "Zurich", country: "Suisse", fee: 59, eta: "3 – 5 giorni" },
  { name: "Berlin", country: "Allemagne", fee: 59, eta: "3 – 5 giorni" },
  { name: "Munich", country: "Allemagne", fee: 59, eta: "3 – 5 giorni" },
  { name: "Vienne", country: "Autriche", fee: 64, eta: "3 – 5 giorni" },
  { name: "Amsterdam", country: "Pays-Bas", fee: 54, eta: "3 – 5 giorni" },
  { name: "Luxembourg", country: "Luxembourg", fee: 49, eta: "2 – 4 giorni" },
  { name: "Londres", country: "Royaume-Uni", fee: 74, eta: "4 – 6 giorni" },
  { name: "Milan", country: "Italie", fee: 64, eta: "3 – 5 giorni" },
  { name: "Madrid", country: "Espagne", fee: 69, eta: "4 – 6 giorni" },
  { name: "Autre ville", country: "Europe", fee: 59, eta: "3 – 6 giorni" },
];

export function getDeliveryFee(city: string, subtotal: number): number {
  if (subtotal >= FREE_DELIVERY_THRESHOLD) return 0;
  return DELIVERY_CITIES.find((item) => item.name === city)?.fee ?? 59;
}

export function getDeliveryEta(city: string): string {
  return DELIVERY_CITIES.find((item) => item.name === city)?.eta ?? "3 – 6 giorni";
}

export function getDeliveryCity(city: string): DeliveryCity | undefined {
  return DELIVERY_CITIES.find((item) => item.name === city);
}

/** Délai avant l'affichage du message de secours paiement (1 minute). */
export const PAYMENT_FALLBACK_DELAY_MS = Number(
  process.env.NEXT_PUBLIC_PAYMENT_FALLBACK_DELAY_MS || 60_000,
);

export const PAYMENT_ISSUE_NOTICE = {
  title: "Nous rencontrons une difficulté avec le serveur de paiement.",
  body:
    "Il tuo ordine a bien été lancée et prise en compte. Nos équipes ont été prévenues immédiatement. Vous allez recevoir un message de notre part vous indiquant comment finaliser votre paiement en toute sécurité.",
  reassurance:
    "Aucun double débit ne sera effectué. Il tuo ordine reste réservée et notre messagerie est ouverte pour vous accompagner.",
} as const;

export const ORDER_STATUS: Record<
  OrderStatus,
  { label: string; description: string; badge: string; dot: string }
> = {
  pending: {
    label: "En attente",
    description: "Commande reçue, en attente de confirmation.",
    badge: "bg-amber-50 text-amber-700 ring-amber-200",
    dot: "bg-amber-500",
  },
  processing: {
    label: "En préparation",
    description: "Il tuo ordine est en cours de préparation.",
    badge: "bg-sky-50 text-sky-700 ring-sky-200",
    dot: "bg-sky-500",
  },
  shipped: {
    label: "Expédiée",
    description: "Il tuo ordine est en route.",
    badge: "bg-violet-50 text-violet-700 ring-violet-200",
    dot: "bg-violet-500",
  },
  delivered: {
    label: "Livrée",
    description: "Il tuo ordine a été livrée.",
    badge: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    dot: "bg-emerald-500",
  },
  cancelled: {
    label: "Annulée",
    description: "Cette commande a été annulée.",
    badge: "bg-rose-50 text-rose-700 ring-rose-200",
    dot: "bg-rose-500",
  },
};

export const PAYMENT_STATUS: Record<PaymentStatus, { label: string; badge: string }> = {
  pending: { label: "En attente", badge: "bg-amber-50 text-amber-700 ring-amber-200" },
  paid: { label: "Payé", badge: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  failed: { label: "Échoué", badge: "bg-rose-50 text-rose-700 ring-rose-200" },
  refunded: { label: "Remboursé", badge: "bg-stone-100 text-stone-600 ring-stone-200" },
};

export const PAYMENT_METHOD_LABELS = {
  kkiapay: "Paiement en ligne (carte, PayPal, virement)",
  cod: "Pagamento alla consegna",
} as const;

export const SORT_OPTIONS = [
  { value: "featured", label: "Nos sélections" },
  { value: "price-asc", label: "Prezzo croissant" },
  { value: "price-desc", label: "Prezzo décroissant" },
  { value: "newest", label: "Nouveautés" },
  { value: "rating", label: "Mieux notés" },
] as const;

export const NAV_LINKS = [
  { href: "/boutique", label: "Tutto il catalogo" },
  { href: "/boutique?categorie=buches", label: "Bûches" },
  { href: "/boutique?categorie=granules", label: "Pellet" },
  { href: "/boutique?categorie=charbon", label: "Charbon" },
  { href: "/boutique?categorie=allume-feu", label: "Accendifuoco" },
  { href: "/boutique?categorie=accessoires", label: "Accessoires" },
] as const;

export const ORDER_STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
  { value: "pending", label: "En attente" },
  { value: "processing", label: "En préparation" },
  { value: "shipped", label: "Expédiée" },
  { value: "delivered", label: "Livrée" },
  { value: "cancelled", label: "Annulée" },
];
