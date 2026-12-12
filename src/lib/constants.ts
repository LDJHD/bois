import type { OrderStatus, PaymentStatus } from "./types";

export const SITE = {
  name: "Legna & Fiamma",
  shortName: "B&F",
  domain: "bois-et-flamme.com",
  tagline: "Legna da ardere, versione premium.",
  description:
    "Legna secca, pellet premium, carbone e accessori di qualità, consegnati in Italia e in Europa. Pagamento sicuro, consegna tracciata e assistenza clienti dedicata.",
  phone: "+33766976583",
  phoneHref: "+33766976583",
  whatsapp: "33766976583",
  email: "ervironbollino@gmail.com",
  supportEmail: "ervironbollino@gmail.com",
  address: "Via Roma, 00100 Roma",
  hours: "Lun — Sab • 08:00 — 19:00 (CET)",
  facebook: "https://facebook.com",
  instagram: "https://instagram.com",
} as const;

/** Nessuna ordinazione può essere confermata con un totale inferiore a questo importo (esclusa la consegna). */
export const MIN_ORDER_TOTAL = 100;

export const FREE_DELIVERY_THRESHOLD = 490;

/**
 * Per i prodotti il cui prezzo unitario è inferiore a 100 €, impone
 * una quantità minima di 3 o 4 unità nel carrello.
 */
export function getMinimumQuantity(price: number): number {
  if (price >= 100) return 1;
  if (price >= 40) return 2;
  if (price >= 20) return 3;
  return 4;
}

export function minimumQuantityLabel(price: number): string {
  const quantity = getMinimumQuantity(price);
  return quantity > 1 ? `a partire da ${quantity} unità` : "all'unità";
}

export type DeliveryCity = {
  name: string;
  country: string;
  fee: number;
  eta: string;
};

export const DELIVERY_CITIES: DeliveryCity[] = [
  { name: "Milano", country: "Italia", fee: 29, eta: "24 - 48 h" },
  { name: "Roma", country: "Italia", fee: 35, eta: "24 - 48 h" },
  { name: "Torino", country: "Italia", fee: 35, eta: "24 - 72 h" },
  { name: "Bologna", country: "Italia", fee: 35, eta: "24 - 72 h" },
  { name: "Napoli", country: "Italia", fee: 45, eta: "48 - 72 h" },
  { name: "Firenze", country: "Italia", fee: 39, eta: "48 - 72 h" },
  { name: "Verona", country: "Italia", fee: 35, eta: "24 - 72 h" },
  { name: "Brescia", country: "Italia", fee: 35, eta: "24 - 72 h" },
  { name: "Parigi", country: "Francia", fee: 49, eta: "2 - 4 giorni" },
  { name: "Lione", country: "Francia", fee: 49, eta: "2 - 4 giorni" },
  { name: "Marsiglia", country: "Francia", fee: 55, eta: "3 - 5 giorni" },
  { name: "Bruxelles", country: "Belgio", fee: 49, eta: "2 - 4 giorni" },
  { name: "Ginevra", country: "Svizzera", fee: 59, eta: "3 - 5 giorni" },
  { name: "Zurigo", country: "Svizzera", fee: 59, eta: "3 - 5 giorni" },
  { name: "Berlino", country: "Germania", fee: 59, eta: "3 - 5 giorni" },
  { name: "Monaco di Baviera", country: "Germania", fee: 59, eta: "3 - 5 giorni" },
  { name: "Vienna", country: "Austria", fee: 64, eta: "3 - 5 giorni" },
  { name: "Amsterdam", country: "Paesi Bassi", fee: 54, eta: "3 - 5 giorni" },
  { name: "Lussemburgo", country: "Lussemburgo", fee: 49, eta: "2 - 4 giorni" },
  { name: "Londra", country: "Regno Unito", fee: 74, eta: "4 - 6 giorni" },
  { name: "Madrid", country: "Spagna", fee: 69, eta: "4 - 6 giorni" },
  { name: "Altra città (Italia/UE)", country: "Europa", fee: 59, eta: "3 - 6 giorni" },
]

export function getDeliveryFee(city: string, subtotal: number): number {
  if (subtotal >= FREE_DELIVERY_THRESHOLD) return 0;
  return DELIVERY_CITIES.find((item) => item.name === city)?.fee ?? 59;
}

export function getDeliveryEta(city: string): string {
  return DELIVERY_CITIES.find((item) => item.name === city)?.eta ?? "3 - 6 giorni";
}

export function getDeliveryCity(city: string): DeliveryCity | undefined {
  return DELIVERY_CITIES.find((item) => item.name === city);
}

/** Tempo prima dell'apertura del messaggio di riserva per problemi di pagamento (1 minuto). */
export const PAYMENT_FALLBACK_DELAY_MS = Number(
  process.env.NEXT_PUBLIC_PAYMENT_FALLBACK_DELAY_MS || 60_000,
);

export const PAYMENT_ISSUE_NOTICE = {
  title: "Stiamo riscontrando un problema con il server di pagamento.",
  body:
    "Il tuo ordine è stato avviato e preso in carico. Il nostro team è stato avvisato immediatamente. Riceverai un messaggio con le indicazioni per completare il pagamento in sicurezza.",
  reassurance:
    "Nessun addebito doppio verrà effettuato. Il tuo ordine resta riservato e la nostra messaggistica è aperta per assisterti.",
} as const;

export const ORDER_STATUS: Record<
  OrderStatus,
  { label: string; description: string; badge: string; dot: string }
> = {
  pending: {
    label: "In attesa",
    description: "Ordine ricevuto, in attesa di conferma.",
    badge: "bg-amber-50 text-amber-700 ring-amber-200",
    dot: "bg-amber-500",
  },
  processing: {
    label: "In preparazione",
    description: "Il tuo ordine è in preparazione.",
    badge: "bg-sky-50 text-sky-700 ring-sky-200",
    dot: "bg-sky-500",
  },
  shipped: {
    label: "Spedito",
    description: "Il tuo ordine è in viaggio.",
    badge: "bg-violet-50 text-violet-700 ring-violet-200",
    dot: "bg-violet-500",
  },
  delivered: {
    label: "Consegnato",
    description: "Il tuo ordine è stato consegnato.",
    badge: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    dot: "bg-emerald-500",
  },
  cancelled: {
    label: "Annullato",
    description: "Questo ordine è stato annullato.",
    badge: "bg-rose-50 text-rose-700 ring-rose-200",
    dot: "bg-rose-500",
  },
};

export const PAYMENT_STATUS: Record<PaymentStatus, { label: string; badge: string }> = {
  pending: { label: "In attesa", badge: "bg-amber-50 text-amber-700 ring-amber-200" },
  paid: { label: "Pagato", badge: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  failed: { label: "Non riuscito", badge: "bg-rose-50 text-rose-700 ring-rose-200" },
  refunded: { label: "Rimborsato", badge: "bg-stone-100 text-stone-600 ring-stone-200" },
};

export const PAYMENT_METHOD_LABELS = {
  kkiapay: "Pagamento online (carta, Postepay, bonifico)",
  cod: "Pagamento alla consegna",
} as const;

export const SORT_OPTIONS = [
  { value: "featured", label: "Selezioni in evidenza" },
  { value: "price-asc", label: "Prezzo crescente" },
  { value: "price-desc", label: "Prezzo decrescente" },
  { value: "newest", label: "Novità" },
  { value: "rating", label: "Più votati" },
] as const;

export const NAV_LINKS = [
  { href: "/boutique", label: "Tutto il catalogo" },
  { href: "/boutique?categorie=buches", label: "Legna" },
  { href: "/boutique?categorie=granules", label: "Pellet" },
  { href: "/boutique?categorie=charbon", label: "Carbone" },
  { href: "/boutique?categorie=allume-feu", label: "Accendifuoco" },
  { href: "/boutique?categorie=accessoires", label: "Accessori" },
] as const;

export const ORDER_STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
  { value: "pending", label: "In attesa" },
  { value: "processing", label: "In preparazione" },
  { value: "shipped", label: "Spedito" },
  { value: "delivered", label: "Consegnato" },
  { value: "cancelled", label: "Annullato" },
];
