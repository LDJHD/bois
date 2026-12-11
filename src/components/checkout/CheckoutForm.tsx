"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  CreditCard,
  Loader2,
  LockKeyhole,
  PackageCheck,
  ShieldCheck,
  Truck,
  Wallet,
} from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { PaymentIssueNotice } from "@/components/checkout/PaymentIssueNotice";
import { PaymentProcessingOverlay } from "@/components/checkout/PaymentProcessingOverlay";
import type { PendingOrder } from "@/components/checkout/DemoPaymentDialog";
import {
  DELIVERY_CITIES,
  FREE_DELIVERY_THRESHOLD,
  MIN_ORDER_TOTAL,
  PAYMENT_FALLBACK_DELAY_MS,
  getDeliveryEta,
  getDeliveryFee,
  getMinimumQuantity,
} from "@/lib/constants";
import { isKkiapayDemo } from "@/lib/kkiapay-client";
import { formatPrice } from "@/lib/utils";

type FormState = {
  name: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  notes: string;
  payment: "kkiapay";
};

const initialForm: FormState = {
  name: "",
  phone: "",
  email: "",
  city: "Roma",
  address: "",
  notes: "",
  payment: "kkiapay",
};

type OrderResponse = {
  reference: string;
  total: number;
  subtotal: number;
  deliveryFee: number;
  message?: string;
};

type IssueResponse = {
  ok?: boolean;
  email?: string | null;
  chatUrl?: string;
  message?: string;
};

export function CheckoutForm() {
  const { items, subtotal, hydrated, clearCart } = useCart();
  const [form, setForm] = useState<FormState>(initialForm);
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [order, setOrder] = useState<PendingOrder | null>(null);
  const [phase, setPhase] = useState<"idle" | "processing" | "notice">("idle");
  const [elapsed, setElapsed] = useState(0);
  const [issueEmail, setIssueEmail] = useState<string | null>(null);
  const [issueChatUrl, setIssueChatUrl] = useState<string | null>(null);
  const [issueError, setIssueError] = useState<string | null>(null);
  const startedAtRef = useRef(0);

  const demo = isKkiapayDemo();
  const delivery = getDeliveryFee(form.city, subtotal);
  const total = subtotal + delivery;
  const eta = getDeliveryEta(form.city);
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const belowMinimum = subtotal < MIN_ORDER_TOTAL;
  const missingForMinimum = Math.max(0, MIN_ORDER_TOTAL - subtotal);
  const fallbackDelay = Math.max(5_000, PAYMENT_FALLBACK_DELAY_MS);
  const progress = Math.min(100, (elapsed / fallbackDelay) * 100);
  const secondsLeft = Math.max(0, Math.ceil((fallbackDelay - elapsed) / 1000));

  const promotion = useMemo(() => {
    if (subtotal <= 0) return null;
    const remaining = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);
    return remaining > 0 ? remaining : 0;
  }, [subtotal]);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  const finalizeIssue = useCallback(async (reference: string) => {
    try {
      const locale = typeof document !== "undefined" ? (document.cookie.match(/(?:^|;\s*)bf_locale=([^;]+)/)?.[1] || "it") : "it";
      const response = await fetch(`/api/orders/${encodeURIComponent(reference)}/payment-issue`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reference, locale: decodeURIComponent(locale) }),
      });
      const data = (await response.json().catch(() => ({}))) as IssueResponse;
      if (!response.ok) {
        setIssueError(data.message || "La notifica non è stata inviata, ma il tuo ordine è stato registrato.");
      } else {
        setIssueEmail(data.email || null);
        setIssueChatUrl(data.chatUrl || null);
      }
    } catch {
      setIssueError(
        "La notifica non è stata inviata, ma il tuo ordine è stato registrato. Il nostro team ti contatterà.",
      );
    } finally {
      setPhase("notice");
    }
  }, []);

  useEffect(() => {
    if (phase !== "processing" || !order) return;
    const started = startedAtRef.current || Date.now();
    startedAtRef.current = started;
    let finished = false;
    const tick = () => {
      const ms = Date.now() - started;
      setElapsed(Math.min(ms, fallbackDelay));
      if (!finished && ms >= fallbackDelay) {
        finished = true;
        window.clearInterval(timer);
        void finalizeIssue(order.reference);
      }
    };
    const timer = window.setInterval(tick, 500);
    tick();
    return () => window.clearInterval(timer);
  }, [phase, order, fallbackDelay, finalizeIssue]);

  function validate(): boolean {
    const next: Record<string, string> = {};
    if (form.name.trim().length < 3) next.name = "Inserisci il tuo nome completo.";
    if (form.phone.replace(/\D/g, "").length < 8) next.phone = "Inserisci un numero di telefono valido.";
    if (!form.email.trim()) {
      next.email = "L'e-mail è necessaria per ricevere la conferma e la procedura di pagamento.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = "Questo indirizzo e-mail non sembra valido.";
    }
    if (form.address.trim().length < 6) next.address = "Indica il tuo indirizzo (numero, via, riferimento).";
    if (belowMinimum) {
      next.order = `L'importo minimo di un ordine è ${formatPrice(MIN_ORDER_TOTAL)}. Aggiungi ancora ${formatPrice(missingForMinimum)}.`;
    }
    if (!terms) next.terms = "Devi accettare le condizioni di vendita.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function createOrder(): Promise<PendingOrder> {
    const locale = typeof document !== "undefined" ? (document.cookie.match(/(?:^|;\s*)bf_locale=([^;]+)/)?.[1] || "it") : "it";
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customer: {
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          city: form.city,
          address: form.address.trim(),
          notes: form.notes.trim() || null,
        },
        items: items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
        paymentMethod: form.payment,
        locale: decodeURIComponent(locale),
      }),
    });

    const data = (await response.json().catch(() => ({}))) as OrderResponse;
    if (!response.ok) throw new Error(data.message || "Impossibile registrare il tuo ordine.");

    return {
      reference: data.reference,
      total: data.total,
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
    };
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError(null);
    if (!hydrated) return;
    if (items.length === 0) {
      setServerError("Il tuo carrello è vuoto. Aggiungi almeno un prodotto prima di ordinare.");
      return;
    }
    if (!validate()) return;

    setSubmitting(true);
    try {
      const created = await createOrder();
      setOrder(created);
      setPhase("processing");
      setElapsed(0);
      setIssueError(null);
      startedAtRef.current = Date.now();
      clearCart();
    } catch (error) {
      setServerError(error instanceof Error ? error.message : "Si è verificato un errore. Riprova.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!hydrated) {
    return (
      <div className="grid gap-6 lg:grid-cols-[1fr_23rem]">
        <div className="h-96 animate-pulse rounded-2xl border border-sand bg-white" />
        <div className="h-80 animate-pulse rounded-2xl border border-sand bg-white" />
      </div>
    );
  }

  if (items.length === 0 && !order) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-sand bg-white p-8 text-center shadow-card">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-cream text-brand-700">
          <PackageCheck className="size-7" />
        </span>
        <h2 className="mt-4 font-display text-2xl text-ink">Il tuo carrello è vuoto</h2>
        <p className="mt-2 text-sm text-ink-soft">
          Aggiungi prodotti prima di procedere all'ordine. Il tuo carrello ti seguirà fino al pagamento.
        </p>
        <Link href="/boutique" className="btn-primary mt-5 !px-5 !py-3 text-sm">
          Torna al negozio
        </Link>
      </div>
    );
  }

  if (order && phase === "processing") {
    return (
      <>
        <PaymentProcessingOverlay
          reference={order.reference}
          total={order.total}
          progress={progress}
          secondsLeft={secondsLeft}
        />
        <div className="mx-auto max-w-lg rounded-2xl border border-sand bg-white p-8 text-center shadow-card">
          <Loader2 className="mx-auto size-8 animate-spin text-brand-600" />
          <h2 className="mt-4 font-display text-2xl text-ink">Accesso sicuro in corso…</h2>
          <p className="mt-2 text-sm text-ink-soft">
            Stiamo creando la sessione di pagamento per l'ordine {order.reference}.
          </p>
        </div>
      </>
    );
  }

  if (order && (phase === "notice" || items.length === 0)) {
    return (
      <div className="space-y-4">
        <PaymentIssueNotice
          reference={order.reference}
          total={order.total}
          email={issueEmail || order.email}
          chatHref={issueChatUrl || undefined}
        />
        {issueError ? (
          <p className="mx-auto flex max-w-2xl items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-[0.7rem] text-amber-900">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            {issueError}
          </p>
        ) : null}
        <div className="mx-auto flex max-w-2xl flex-col gap-2 rounded-2xl border border-sand bg-white p-4 text-center text-[0.7rem] text-ink-muted sm:flex-row sm:items-center sm:justify-center">
          <span className="flex items-center justify-center gap-1.5">
            <ShieldCheck className="size-3.5 text-forest-500" />
            Pagamento protetto e verificato lato server
          </span>
          <span className="hidden h-3 w-px bg-sand sm:block" />
          <span>Riferimento da conservare: {order.reference}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_23rem] lg:gap-8">
      <form id="checkout-form" onSubmit={handleSubmit} className="space-y-4">
        <ol className="hidden items-center gap-2 text-[0.68rem] font-semibold text-ink-muted sm:flex">
          <li className="flex items-center gap-1.5 text-forest-700">
            <span className="grid size-5 place-items-center rounded-full bg-forest-500 text-white">
              <Check className="size-3" />
            </span>
            Carrello
          </li>
          <ChevronRight className="size-3" />
          <li className="flex items-center gap-1.5 text-brand-700">
            <span className="grid size-5 place-items-center rounded-full bg-brand-600 text-[0.6rem] text-white">2</span>
            Dati, consegna e pagamento
          </li>
          <ChevronRight className="size-3" />
          <li className="flex items-center gap-1.5">
            <span className="grid size-5 place-items-center rounded-full border border-sand-dark bg-white text-[0.6rem]">3</span>
            Conferma
          </li>
        </ol>

        {belowMinimum ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-[0.75rem] text-amber-900">
            <p className="flex items-center gap-2">
              <AlertCircle className="size-4 shrink-0" />
              Ordine minimo: {formatPrice(MIN_ORDER_TOTAL)}. Mancano {formatPrice(missingForMinimum)}.
            </p>
            <Link href="/boutique" className="font-bold underline">
              Completa il carrello
            </Link>
          </div>
        ) : null}

        <section className="rounded-2xl border border-sand bg-white p-5 shadow-card sm:p-6">
          <div className="flex items-center gap-2.5">
            <span className="grid size-8 place-items-center rounded-full bg-brand-50 text-brand-700">
              <span className="text-[0.7rem] font-extrabold">1</span>
            </span>
            <div>
              <h2 className="text-base font-bold text-ink">I tuoi dati</h2>
              <p className="text-[0.68rem] text-ink-muted">Per contattarti e inviarti il tracciamento.</p>
            </div>
          </div>

          <div className="mt-4 grid min-w-0 gap-3.5 sm:grid-cols-2">
            <div className="min-w-0">
              <label htmlFor="name" className="mb-1.5 block text-[0.7rem] font-semibold text-ink-soft">
                Nome completo <span className="text-brand-600">*</span>
              </label>
              <input
                id="name"
                name="name"
                autoComplete="name"
                value={form.name}
                onChange={(event) => update("name", event.target.value)}
                placeholder="Mario Rossi"
                className="field"
              />
              {errors.name ? <p className="mt-1 text-[0.65rem] text-rose-600">{errors.name}</p> : null}
            </div>
            <div className="min-w-0">
              <label htmlFor="phone" className="mb-1.5 block text-[0.7rem] font-semibold text-ink-soft">
                Telefono / WhatsApp <span className="text-brand-600">*</span>
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                value={form.phone}
                onChange={(event) => update("phone", event.target.value)}
                placeholder="+39 333 123 4567"
                className="field"
              />
              {errors.phone ? <p className="mt-1 text-[0.65rem] text-rose-600">{errors.phone}</p> : null}
            </div>
            <div className="min-w-0 sm:col-span-2">
              <label htmlFor="email" className="mb-1.5 block text-[0.7rem] font-semibold text-ink-soft">
                E-mail <span className="text-brand-600">*</span>{" "}
                <span className="font-normal text-ink-muted">(conferma, fattura e procedura di pagamento)</span>
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={(event) => update("email", event.target.value)}
              placeholder="tu@esempio.eu"
                className="field"
              />
              {errors.email ? <p className="mt-1 text-[0.65rem] text-rose-600">{errors.email}</p> : null}
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-sand bg-white p-5 shadow-card sm:p-6">
          <div className="flex items-center gap-2.5">
            <span className="grid size-8 place-items-center rounded-full bg-brand-50 text-brand-700">
              <Truck className="size-4" />
            </span>
            <div>
              <h2 className="text-base font-bold text-ink">Consegna</h2>
              <p className="text-[0.68rem] text-ink-muted">
                Consegniamo in Francia, Germania, Austria, Svizzera, Belgio e in tutta Europa.
              </p>
            </div>
          </div>

          <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
            <div>
              <label htmlFor="city" className="mb-1.5 block text-[0.7rem] font-semibold text-ink-soft">
                Città di consegna <span className="text-brand-600">*</span>
              </label>
              <input
                id="city"
                name="city"
                list="delivery-city-options"
                value={form.city}
                onChange={(event) => update("city", event.target.value)}
                placeholder="Es. Roma, Milano, Parigi..."
                className="field"
                autoComplete="address-level2"
              />
              <datalist id="delivery-city-options">
                {DELIVERY_CITIES.map((city) => (
                  <option key={city.name} value={city.name}>
                    {city.name} ({city.country}) - {formatPrice(city.fee)} · {city.eta}
                  </option>
                ))}
              </datalist>
              <p className="mt-1 text-[0.62rem] text-ink-muted">Puoi scegliere un suggerimento o scrivere liberamente la tua città.</p>
            </div>
            <div className="flex items-end">
              <div className="flex w-full items-center gap-2 rounded-xl bg-ivory px-3.5 py-2.5 text-[0.7rem] text-ink-soft">
                <Truck className="size-4 shrink-0 text-brand-600" />
                Consegna stimata: <span className="font-bold text-ink">{eta}</span>
              </div>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="address" className="mb-1.5 block text-[0.7rem] font-semibold text-ink-soft">
                Indirizzo completo <span className="text-brand-600">*</span>
              </label>
              <input
                id="address"
                name="address"
                autoComplete="street-address"
                value={form.address}
                onChange={(event) => update("address", event.target.value)}
                placeholder="Quartiere, via, edificio, codice postale, punto di riferimento…"
                className="field"
              />
              {errors.address ? <p className="mt-1 text-[0.65rem] text-rose-600">{errors.address}</p> : null}
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="notes" className="mb-1.5 block text-[0.7rem] font-semibold text-ink-soft">
                Istruzioni per la consegna <span className="font-normal text-ink-muted">(facoltativo)</span>
              </label>
              <textarea
                id="notes"
                name="notes"
                rows={2}
                value={form.notes}
                onChange={(event) => update("notes", event.target.value)}
                placeholder="Es. chiamare prima di consegnare, cancello blu, dopo le 16…"
                className="field resize-none"
              />
            </div>
          </div>
          <p className="mt-3 rounded-xl bg-cream/60 px-3.5 py-2.5 text-[0.66rem] leading-relaxed text-ink-soft">
            Le spese di consegna sono calcolate automaticamente in base alla destinazione scelta e
            aggiunti al totale prima del pagamento. Consegna gratuita da {formatPrice(FREE_DELIVERY_THRESHOLD)}.
          </p>
        </section>

        <section className="rounded-2xl border border-sand bg-white p-5 shadow-card sm:p-6">
          <div className="flex items-center gap-2.5">
            <span className="grid size-8 place-items-center rounded-full bg-brand-50 text-brand-700">
              <Wallet className="size-4" />
            </span>
            <div>
              <h2 className="text-base font-bold text-ink">Pagamento sicuro</h2>
              <p className="text-[0.68rem] text-ink-muted">Carta di credito, PayPal o bonifico istantaneo.</p>
            </div>
          </div>

          <div className="mt-4">
            <div className="flex items-start gap-3 rounded-xl border border-brand-500 bg-brand-50/50 p-3.5 ring-2 ring-brand-500/10">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-ink text-white">
                <CreditCard className="size-4" />
              </span>
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[0.82rem] font-bold text-ink">Pagamento online sicuro</span>
                  <span className="rounded-full bg-forest-50 px-2 py-0.5 text-[0.55rem] font-bold uppercase tracking-wide text-forest-700">
                    Verificato
                  </span>
                  {demo ? (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[0.55rem] font-bold uppercase tracking-wide text-amber-800">
                      Demo
                    </span>
                  ) : null}
                </div>
                <p className="mt-0.5 text-[0.68rem] leading-relaxed text-ink-muted">
                  Il tuo ordine viene preparato dopo la conferma del pagamento. La connessione è crittografata
                  e verificata lato server.
                </p>
              </div>
              <span className="mt-1 grid size-4 shrink-0 place-items-center rounded-full border border-brand-600 bg-brand-600">
                <Check className="size-2.5 text-white" strokeWidth={4} />
              </span>
            </div>
          </div>

          <p className="mt-3 rounded-xl border border-sand bg-ivory/70 px-3.5 py-2.5 text-[0.66rem] leading-relaxed text-ink-soft">
            Dopo la conferma, la connessione al server di pagamento può richiedere fino a{" "}
            <strong className="text-ink">1 minuto</strong>. Se il server non risponde, il tuo ordine
            resta registrato e il nostro team ti invia subito la procedura da seguire.
          </p>
        </section>

        <label className="flex items-start gap-2.5 rounded-xl border border-sand bg-white p-4 text-[0.72rem] leading-relaxed text-ink-soft">
          <input
            type="checkbox"
            checked={terms}
            onChange={(event) => {
              setTerms(event.target.checked);
              setErrors((current) => {
                const next = { ...current };
                delete next.terms;
                return next;
              });
            }}
            className="mt-0.5 size-4 shrink-0 accent-brand-600"
          />
          <span>
            Accetto le{" "}
            <Link href="/faq" className="font-bold text-brand-700 underline">
              condizioni di vendita
            </Link>{" "}
            e l'informativa sulla privacy. Confermo che i miei dati sono corretti.
          </span>
        </label>
        {errors.terms ? <p className="text-[0.65rem] text-rose-600">{errors.terms}</p> : null}

        {serverError || errors.order ? (
          <p className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-700">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            {serverError || errors.order}
          </p>
        ) : null}

        <button type="submit" disabled={submitting || belowMinimum} className="btn-primary w-full !py-3.5 lg:hidden">
          <span className="inline-flex items-center">{submitting ? <Loader2 className="size-4 animate-spin" /> : <LockKeyhole className="size-4" />}</span>
          <span suppressHydrationWarning>{submitting ? "Salvataggio…" : belowMinimum ? `Minimo ${formatPrice(MIN_ORDER_TOTAL)}` : "Ordina e paga"}</span>
        </button>

        <Link href="/panier" className="inline-flex items-center gap-1.5 text-[0.72rem] font-bold text-ink-soft transition hover:text-brand-700">
          <ArrowLeft className="size-3.5" />
          Torna al carrello
        </Link>
      </form>

      <aside className="lg:sticky lg:top-[9.5rem]">
        <div className="rounded-2xl border border-sand bg-white p-5 shadow-card">
          <h2 className="font-display text-[1.45rem] text-ink">Il tuo ordine</h2>
          <p className="mt-0.5 text-[0.68rem] text-ink-muted">
            {count} articol{count === 1 ? "o" : "i"} · {form.city}
          </p>

          <ul className="mt-4 max-h-72 space-y-3 overflow-y-auto pr-0.5">
            {items.map((item) => {
              const minimum = item.minQuantity ?? getMinimumQuantity(item.price);
              return (
                <li key={item.productId} className="flex items-center gap-3">
                  <div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-cream">
                    <Image src={item.image} alt={item.name} fill sizes="48px" className="object-cover" />
                    <span className="absolute -right-1 -top-1 grid size-4.5 place-items-center rounded-full bg-ink text-[0.55rem] font-bold text-white">
                      {item.quantity}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-[0.72rem] font-semibold text-ink">{item.name}</p>
                    <p className="text-[0.62rem] text-ink-muted">
                      {item.unit}
                      {minimum > 1 ? ` · min. ${minimum}` : ""}
                    </p>
                  </div>
                  <span className="text-[0.72rem] font-bold text-ink">{formatPrice(item.price * item.quantity)}</span>
                </li>
              );
            })}
          </ul>

          <dl className="mt-4 space-y-2 border-t border-sand pt-4 text-[0.78rem]">
            <div className="flex justify-between gap-3">
              <dt className="text-ink-soft">Subtotale</dt>
              <dd className="font-semibold text-ink">{formatPrice(subtotal)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-ink-soft">Consegna · {form.city}</dt>
              <dd className={delivery === 0 ? "font-semibold text-forest-700" : "font-semibold text-ink"}>
                {delivery === 0 ? "Gratuita" : formatPrice(delivery)}
              </dd>
            </div>
            {promotion !== null ? (
              <p className="rounded-lg bg-brand-50 px-2.5 py-1.5 text-[0.62rem] font-semibold text-brand-800">
                {promotion === 0
                  ? "Consegna gratuita sbloccata."
                  : `Ancora ${formatPrice(promotion)} per la consegna gratuita.`}
              </p>
            ) : null}
            {belowMinimum ? (
              <p className="rounded-lg bg-amber-50 px-2.5 py-1.5 text-[0.62rem] font-semibold text-amber-900">
                Ordine minimo: {formatPrice(MIN_ORDER_TOTAL)} · mancano {formatPrice(missingForMinimum)}.
              </p>
            ) : null}
          </dl>

          <div className="mt-3 flex items-end justify-between border-t border-sand pt-3.5">
            <span className="text-[0.78rem] font-bold text-ink">Totale</span>
            <span className="font-display text-[1.7rem] leading-none text-ink">{formatPrice(total)}</span>
          </div>

          <button
            type="submit"
            form="checkout-form"
            disabled={submitting || belowMinimum}
            className="btn-primary mt-4 hidden w-full !py-3.5 lg:inline-flex"
          >
            {submitting ? <Loader2 className="size-4 animate-spin" /> : <LockKeyhole className="size-4" />}
            {submitting ? "Salvataggio…" : belowMinimum ? `Minimo ${formatPrice(MIN_ORDER_TOTAL)}` : "Ordina e paga"}
          </button>
          {belowMinimum ? (
            <Link href="/boutique" className="mt-2 flex items-center justify-center gap-1.5 text-[0.68rem] font-bold text-brand-700 hover:text-brand-800">
              Completa il carrello
              <ArrowRight className="size-3.5" />
            </Link>
          ) : null}

          <div className="mt-4 flex items-center justify-center gap-1.5 rounded-xl bg-ivory px-3 py-2.5 text-[0.62rem] font-semibold text-ink-muted">
            <ShieldCheck className="size-3.5 text-forest-500" />
            Pagamento sicuro
            <span className="mx-1 h-3 w-px bg-sand-dark" />
            <CreditCard className="size-3.5" />
            Carte · PayPal
          </div>

          <ul className="mt-4 space-y-2 text-[0.68rem] text-ink-soft">
            <li className="flex items-center gap-2">
              <Check className="size-3.5 text-forest-500" />
              Consegna stimata: {eta}
            </li>
            <li className="flex items-center gap-2">
              <Check className="size-3.5 text-forest-500" />
              Una chiamata di conferma se necessario
            </li>
            <li className="flex items-center gap-2">
              <Check className="size-3.5 text-forest-500" />
              Fattura e tracciamento inviati via e-mail
            </li>
            <li className="flex items-center gap-2">
              <Check className="size-3.5 text-forest-500" />
              Messaggistica sicura dopo l'ordine
            </li>
          </ul>
        </div>
      </aside>
    </div>
  );
}
