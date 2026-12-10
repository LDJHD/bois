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
  city: "Paris",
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
        setIssueError(data.message || "La notification n’a pas pu être envoyée, mais votre commande est bien enregistrée.");
      } else {
        setIssueEmail(data.email || null);
        setIssueChatUrl(data.chatUrl || null);
      }
    } catch {
      setIssueError(
        "La notification n’a pas pu être envoyée, mais votre commande est bien enregistrée. Notre équipe vous contacte.",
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
    if (form.name.trim().length < 3) next.name = "Indiquez votre nom complet.";
    if (form.phone.replace(/\D/g, "").length < 8) next.phone = "Entrez un numéro de téléphone valide.";
    if (!form.email.trim()) {
      next.email = "L’e-mail est nécessaire pour recevoir la confirmation et la procédure de paiement.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = "Cette adresse e-mail semble invalide.";
    }
    if (form.address.trim().length < 6) next.address = "Précisez votre adresse (numéro, rue, repère).";
    if (belowMinimum) {
      next.order = `Le montant minimum d’une commande est de ${formatPrice(MIN_ORDER_TOTAL)}. Ajoutez encore ${formatPrice(missingForMinimum)}.`;
    }
    if (!terms) next.terms = "Vous devez accepter les conditions de vente.";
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
    if (!response.ok) throw new Error(data.message || "Impossible d’enregistrer votre commande.");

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
      setServerError("Votre panier est vide. Ajoutez au moins un produit avant de commander.");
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
      setServerError(error instanceof Error ? error.message : "Une erreur est survenue. Réessayez.");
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
        <h2 className="mt-4 font-display text-2xl text-ink">Votre panier est vide</h2>
        <p className="mt-2 text-sm text-ink-soft">
          Ajoutez des produits avant de passer commande. Votre panier vous suivra jusqu’au paiement.
        </p>
        <Link href="/boutique" className="btn-primary mt-5 !px-5 !py-3 text-sm">
          Retour à la boutique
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
          <h2 className="mt-4 font-display text-2xl text-ink">Connexion sécurisée en cours…</h2>
          <p className="mt-2 text-sm text-ink-soft">
            Nous établissons la session de paiement pour la commande {order.reference}.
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
            Paiement protégé et vérifié côté serveur
          </span>
          <span className="hidden h-3 w-px bg-sand sm:block" />
          <span>Référence à conserver : {order.reference}</span>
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
            Panier
          </li>
          <ChevronRight className="size-3" />
          <li className="flex items-center gap-1.5 text-brand-700">
            <span className="grid size-5 place-items-center rounded-full bg-brand-600 text-[0.6rem] text-white">2</span>
            Coordonnées, livraison & paiement
          </li>
          <ChevronRight className="size-3" />
          <li className="flex items-center gap-1.5">
            <span className="grid size-5 place-items-center rounded-full border border-sand-dark bg-white text-[0.6rem]">3</span>
            Confirmation
          </li>
        </ol>

        {belowMinimum ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-[0.75rem] text-amber-900">
            <p className="flex items-center gap-2">
              <AlertCircle className="size-4 shrink-0" />
              Commande minimum : {formatPrice(MIN_ORDER_TOTAL)}. Il manque {formatPrice(missingForMinimum)}.
            </p>
            <Link href="/boutique" className="font-bold underline">
              Compléter mon panier
            </Link>
          </div>
        ) : null}

        <section className="rounded-2xl border border-sand bg-white p-5 shadow-card sm:p-6">
          <div className="flex items-center gap-2.5">
            <span className="grid size-8 place-items-center rounded-full bg-brand-50 text-brand-700">
              <span className="text-[0.7rem] font-extrabold">1</span>
            </span>
            <div>
              <h2 className="text-base font-bold text-ink">Vos coordonnées</h2>
              <p className="text-[0.68rem] text-ink-muted">Pour vous joindre et vous envoyer le suivi.</p>
            </div>
          </div>

          <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className="mb-1.5 block text-[0.7rem] font-semibold text-ink-soft">
                Nom complet <span className="text-brand-600">*</span>
              </label>
              <input
                id="name"
                name="name"
                autoComplete="name"
                value={form.name}
                onChange={(event) => update("name", event.target.value)}
                placeholder="Camille Laurent"
                className="field"
              />
              {errors.name ? <p className="mt-1 text-[0.65rem] text-rose-600">{errors.name}</p> : null}
            </div>
            <div>
              <label htmlFor="phone" className="mb-1.5 block text-[0.7rem] font-semibold text-ink-soft">
                Téléphone / WhatsApp <span className="text-brand-600">*</span>
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                value={form.phone}
                onChange={(event) => update("phone", event.target.value)}
                placeholder="+33 6 12 34 56 78"
                className="field"
              />
              {errors.phone ? <p className="mt-1 text-[0.65rem] text-rose-600">{errors.phone}</p> : null}
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="email" className="mb-1.5 block text-[0.7rem] font-semibold text-ink-soft">
                E-mail <span className="text-brand-600">*</span>{" "}
                <span className="font-normal text-ink-muted">(confirmation, facture et procédure de paiement)</span>
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={(event) => update("email", event.target.value)}
                placeholder="vous@exemple.eu"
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
              <h2 className="text-base font-bold text-ink">Livraison</h2>
              <p className="text-[0.68rem] text-ink-muted">
                Nous livrons en France, Allemagne, Autriche, Suisse, Belgique et dans toute l’Europe.
              </p>
            </div>
          </div>

          <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
            <div>
              <label htmlFor="city" className="mb-1.5 block text-[0.7rem] font-semibold text-ink-soft">
                Destination <span className="text-brand-600">*</span>
              </label>
              <select
                id="city"
                name="city"
                value={form.city}
                onChange={(event) => update("city", event.target.value)}
                className="field cursor-pointer"
              >
                {DELIVERY_CITIES.map((city) => (
                  <option key={city.name} value={city.name}>
                    {city.name} ({city.country}) — {formatPrice(city.fee)} · {city.eta}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-end">
              <div className="flex w-full items-center gap-2 rounded-xl bg-ivory px-3.5 py-2.5 text-[0.7rem] text-ink-soft">
                <Truck className="size-4 shrink-0 text-brand-600" />
                Délai estimé : <span className="font-bold text-ink">{eta}</span>
              </div>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="address" className="mb-1.5 block text-[0.7rem] font-semibold text-ink-soft">
                Adresse complète <span className="text-brand-600">*</span>
              </label>
              <input
                id="address"
                name="address"
                autoComplete="street-address"
                value={form.address}
                onChange={(event) => update("address", event.target.value)}
                placeholder="Quartier, rue, immeuble, code postal, point de repère…"
                className="field"
              />
              {errors.address ? <p className="mt-1 text-[0.65rem] text-rose-600">{errors.address}</p> : null}
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="notes" className="mb-1.5 block text-[0.7rem] font-semibold text-ink-soft">
                Instructions de livraison <span className="font-normal text-ink-muted">(facultatif)</span>
              </label>
              <textarea
                id="notes"
                name="notes"
                rows={2}
                value={form.notes}
                onChange={(event) => update("notes", event.target.value)}
                placeholder="Ex. appeler avant de livrer, portail bleu, après 16 h…"
                className="field resize-none"
              />
            </div>
          </div>
          <p className="mt-3 rounded-xl bg-cream/60 px-3.5 py-2.5 text-[0.66rem] leading-relaxed text-ink-soft">
            Les frais de livraison sont calculés automatiquement selon la destination choisie et
            ajoutés au total avant paiement. Livraison offerte dès {formatPrice(FREE_DELIVERY_THRESHOLD)}.
          </p>
        </section>

        <section className="rounded-2xl border border-sand bg-white p-5 shadow-card sm:p-6">
          <div className="flex items-center gap-2.5">
            <span className="grid size-8 place-items-center rounded-full bg-brand-50 text-brand-700">
              <Wallet className="size-4" />
            </span>
            <div>
              <h2 className="text-base font-bold text-ink">Paiement sécurisé</h2>
              <p className="text-[0.68rem] text-ink-muted">Carte bancaire, PayPal ou virement instantané.</p>
            </div>
          </div>

          <div className="mt-4">
            <div className="flex items-start gap-3 rounded-xl border border-brand-500 bg-brand-50/50 p-3.5 ring-2 ring-brand-500/10">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-ink text-white">
                <CreditCard className="size-4" />
              </span>
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[0.82rem] font-bold text-ink">Paiement en ligne sécurisé</span>
                  <span className="rounded-full bg-forest-50 px-2 py-0.5 text-[0.55rem] font-bold uppercase tracking-wide text-forest-700">
                    Vérifié
                  </span>
                  {demo ? (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[0.55rem] font-bold uppercase tracking-wide text-amber-800">
                      Démo
                    </span>
                  ) : null}
                </div>
                <p className="mt-0.5 text-[0.68rem] leading-relaxed text-ink-muted">
                  Votre commande est préparée dès confirmation du paiement. La connexion est chiffrée
                  et vérifiée côté serveur.
                </p>
              </div>
              <span className="mt-1 grid size-4 shrink-0 place-items-center rounded-full border border-brand-600 bg-brand-600">
                <Check className="size-2.5 text-white" strokeWidth={4} />
              </span>
            </div>
          </div>

          <p className="mt-3 rounded-xl border border-sand bg-ivory/70 px-3.5 py-2.5 text-[0.66rem] leading-relaxed text-ink-soft">
            Après validation, la connexion au serveur de paiement peut prendre jusqu’à{" "}
            <strong className="text-ink">1 minute</strong>. Si le serveur ne répond pas, votre commande
            reste enregistrée et notre équipe vous envoie immédiatement la procédure à suivre.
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
            J’accepte les{" "}
            <Link href="/faq" className="font-bold text-brand-700 underline">
              conditions de vente
            </Link>{" "}
            et la politique de confidentialité. Je confirme que mes coordonnées sont exactes.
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
          {submitting ? <Loader2 className="size-4 animate-spin" /> : <LockKeyhole className="size-4" />}
          {submitting ? "Enregistrement…" : belowMinimum ? `Minimum ${formatPrice(MIN_ORDER_TOTAL)}` : "Commander et payer"}
        </button>

        <Link href="/panier" className="inline-flex items-center gap-1.5 text-[0.72rem] font-bold text-ink-soft transition hover:text-brand-700">
          <ArrowLeft className="size-3.5" />
          Retour au panier
        </Link>
      </form>

      <aside className="lg:sticky lg:top-[9.5rem]">
        <div className="rounded-2xl border border-sand bg-white p-5 shadow-card">
          <h2 className="font-display text-[1.45rem] text-ink">Votre commande</h2>
          <p className="mt-0.5 text-[0.68rem] text-ink-muted">
            {count} article{count > 1 ? "s" : ""} · {form.city}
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
              <dt className="text-ink-soft">Sous-total</dt>
              <dd className="font-semibold text-ink">{formatPrice(subtotal)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-ink-soft">Livraison · {form.city}</dt>
              <dd className={delivery === 0 ? "font-semibold text-forest-700" : "font-semibold text-ink"}>
                {delivery === 0 ? "Offerte" : formatPrice(delivery)}
              </dd>
            </div>
            {promotion !== null ? (
              <p className="rounded-lg bg-brand-50 px-2.5 py-1.5 text-[0.62rem] font-semibold text-brand-800">
                {promotion === 0
                  ? "Livraison offerte débloquée."
                  : `Plus que ${formatPrice(promotion)} pour la livraison offerte.`}
              </p>
            ) : null}
            {belowMinimum ? (
              <p className="rounded-lg bg-amber-50 px-2.5 py-1.5 text-[0.62rem] font-semibold text-amber-900">
                Commande minimum : {formatPrice(MIN_ORDER_TOTAL)} · il manque {formatPrice(missingForMinimum)}.
              </p>
            ) : null}
          </dl>

          <div className="mt-3 flex items-end justify-between border-t border-sand pt-3.5">
            <span className="text-[0.78rem] font-bold text-ink">Total</span>
            <span className="font-display text-[1.7rem] leading-none text-ink">{formatPrice(total)}</span>
          </div>

          <button
            type="submit"
            form="checkout-form"
            disabled={submitting || belowMinimum}
            className="btn-primary mt-4 hidden w-full !py-3.5 lg:inline-flex"
          >
            {submitting ? <Loader2 className="size-4 animate-spin" /> : <LockKeyhole className="size-4" />}
            {submitting ? "Enregistrement…" : belowMinimum ? `Minimum ${formatPrice(MIN_ORDER_TOTAL)}` : "Commander et payer"}
          </button>
          {belowMinimum ? (
            <Link href="/boutique" className="mt-2 flex items-center justify-center gap-1.5 text-[0.68rem] font-bold text-brand-700 hover:text-brand-800">
              Compléter mon panier
              <ArrowRight className="size-3.5" />
            </Link>
          ) : null}

          <div className="mt-4 flex items-center justify-center gap-1.5 rounded-xl bg-ivory px-3 py-2.5 text-[0.62rem] font-semibold text-ink-muted">
            <ShieldCheck className="size-3.5 text-forest-500" />
            Paiement sécurisé
            <span className="mx-1 h-3 w-px bg-sand-dark" />
            <CreditCard className="size-3.5" />
            Carte · PayPal
          </div>

          <ul className="mt-4 space-y-2 text-[0.68rem] text-ink-soft">
            <li className="flex items-center gap-2">
              <Check className="size-3.5 text-forest-500" />
              Livraison estimée : {eta}
            </li>
            <li className="flex items-center gap-2">
              <Check className="size-3.5 text-forest-500" />
              Un appel de confirmation si besoin
            </li>
            <li className="flex items-center gap-2">
              <Check className="size-3.5 text-forest-500" />
              Facture et suivi envoyés par e-mail
            </li>
            <li className="flex items-center gap-2">
              <Check className="size-3.5 text-forest-500" />
              Messagerie sécurisée après commande
            </li>
          </ul>
        </div>
      </aside>
    </div>
  );
}
