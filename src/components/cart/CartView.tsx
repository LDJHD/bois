"use client";

import Image from "next/image";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Check,
  CreditCard,
  Flame,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
} from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { FREE_DELIVERY_THRESHOLD, MIN_ORDER_TOTAL, getDeliveryFee, getMinimumQuantity } from "@/lib/constants";
import { formatPrice } from "@/lib/utils";

export function CartView() {
  const { items, subtotal, hydrated, updateQuantity, removeItem, count } = useCart();

  if (!hydrated) {
    return (
      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-3">
          {[1, 2].map((item) => (
            <div key={item} className="h-32 animate-pulse rounded-2xl border border-sand bg-white" />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-2xl border border-sand bg-white" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center rounded-[1.8rem] border border-sand bg-white px-6 py-14 text-center shadow-card">
        <span className="grid size-16 place-items-center rounded-full bg-cream text-brand-700">
          <ShoppingBag className="size-8" />
        </span>
        <h2 className="mt-5 font-display text-[1.9rem] leading-tight text-ink">Il tuo carrello è vuoto.</h2>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-ink-soft">
          Manca solo un po' di legna perché la fiamma parta. Sfoglia le nostre selezioni e
          componi la tua scorta in anticipo.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link href="/boutique" className="btn-primary !px-5 !py-3 text-sm">
            Esplora il negozio
            <ArrowRight className="size-4" />
          </Link>
          <Link href="/boutique?categorie=buches" className="btn-secondary !px-5 !py-3 text-sm">
            Vedi i ceppi
          </Link>
        </div>
        <div className="mt-8 grid w-full grid-cols-3 gap-2 border-t border-sand pt-6 text-center">
          {[
            { icon: Truck, label: "Consegna 24 h" },
            { icon: ShieldCheck, label: "Pagamento sicuro" },
            { icon: Flame, label: "Legna secca controllata" },
          ].map((item) => (
            <div key={item.label} className="flex flex-col items-center gap-1.5">
              <item.icon className="size-4 text-brand-600" />
              <span className="text-[0.62rem] font-semibold text-ink-muted">{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const delivery = getDeliveryFee("Paris", subtotal);
  const total = subtotal + delivery;
  const remaining = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);
  const progress = Math.min(100, Math.round((subtotal / FREE_DELIVERY_THRESHOLD) * 100));
  const belowMinimum = subtotal < MIN_ORDER_TOTAL;
  const missingForMinimum = Math.max(0, MIN_ORDER_TOTAL - subtotal);

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_22.5rem] lg:gap-8">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-ink">
            {count} articol{count > 1 ? "i" : "o"} nel tuo carrello
          </h2>
          <Link href="/boutique" className="text-[0.72rem] font-bold text-brand-700 transition hover:text-brand-800">
            Continua lo shopping →
          </Link>
        </div>

        <div className="overflow-hidden rounded-2xl border border-sand bg-white shadow-card">
          {items.map((item) => {
            const minimum = Math.max(item.minQuantity || 1, getMinimumQuantity(item.price));
            return (
              <div
                key={item.productId}
                className="grid grid-cols-[4.5rem_1fr] gap-3.5 border-b border-sand/70 p-3.5 last:border-0 sm:grid-cols-[5.5rem_1fr_auto] sm:items-center sm:gap-5 sm:p-4"
              >
                <Link
                  href={`/produit/${item.slug}`}
                  className="relative aspect-square overflow-hidden rounded-xl bg-cream"
                >
                  <Image src={item.image} alt={item.name} fill sizes="96px" className="object-cover" />
                </Link>
                <div className="min-w-0">
                  <Link href={`/produit/${item.slug}`} className="text-[0.85rem] font-bold leading-snug text-ink transition hover:text-brand-700">
                    {item.name}
                  </Link>
                  <p className="mt-1 text-[0.68rem] text-ink-muted">
                    {formatPrice(item.price)} · {item.unit}
                    {minimum > 1 ? ` · a partire da ${minimum} unità` : ""}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-3 sm:hidden">
                    <QuantityStepper
                      value={item.quantity}
                      onChange={(next) => updateQuantity(item.productId, next)}
                      min={minimum}
                      max={Math.max(minimum, item.stock)}
                      size="sm"
                    />
                    <span className="text-[0.8rem] font-bold text-ink">{formatPrice(item.price * item.quantity)}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.productId)}
                    className="mt-2.5 inline-flex items-center gap-1 text-[0.65rem] font-semibold text-ink-muted transition hover:text-rose-600"
                  >
                    <Trash2 className="size-3" />
                    Rimuovi
                  </button>
                </div>
                <div className="hidden flex-col items-end gap-3 sm:flex">
                  <p className="font-display text-lg leading-none text-ink">{formatPrice(item.price * item.quantity)}</p>
                  <QuantityStepper
                    value={item.quantity}
                    onChange={(next) => updateQuantity(item.productId, next)}
                    min={minimum}
                    max={Math.max(minimum, item.stock)}
                    size="sm"
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="rounded-2xl border border-sand bg-white p-4">
          <div className="flex items-center justify-between gap-3">
            <p className="flex items-center gap-2 text-[0.75rem] font-bold text-ink">
              <Truck className="size-4 text-brand-600" />
              {remaining > 0 ? `Ancora ${formatPrice(remaining)} per la consegna gratuita` : "Consegna gratuita sbloccata!"}
            </p>
            <span className="text-[0.65rem] font-bold text-brand-700">{progress}%</span>
          </div>
          <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-cream">
            <div className="h-full rounded-full bg-gradient-to-r from-brand-400 to-brand-600 transition-all duration-500" style={{ width: `${progress}%` }} />
          </div>
          <p className="mt-2 text-[0.65rem] text-ink-muted">
            {remaining > 0
              ? `Soglia di consegna gratuita: ${formatPrice(FREE_DELIVERY_THRESHOLD)} a Parigi e dintorni.`
              : "Il tuo ordine viene consegnato gratuitamente a Parigi e dintorni."}
          </p>
        </div>
      </div>

      <aside className="lg:sticky lg:top-[9.5rem]">
        <div className="rounded-2xl border border-sand bg-white p-5 shadow-card">
          <h2 className="font-display text-[1.45rem] text-ink">Riepilogo</h2>
          <dl className="mt-4 space-y-2.5 text-[0.8rem]">
            <div className="flex justify-between gap-3">
              <dt className="text-ink-soft">Subtotale</dt>
              <dd className="font-semibold text-ink">{formatPrice(subtotal)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-ink-soft">Consegna (Parigi)</dt>
              <dd className={delivery === 0 ? "font-semibold text-forest-700" : "font-semibold text-ink"}>
                {delivery === 0 ? "Gratuita" : formatPrice(delivery)}
              </dd>
            </div>
            <div className="flex justify-between gap-3 border-t border-sand pt-2.5 text-[0.72rem]">
              <dt className="text-ink-muted">Costi definitivi</dt>
              <dd className="text-ink-muted">in base alla destinazione</dd>
            </div>
          </dl>

          {belowMinimum ? (
            <p className="mt-3 flex items-start gap-1.5 rounded-lg bg-amber-50 px-3 py-2 text-[0.66rem] leading-relaxed text-amber-900">
              <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
              Ordine minimo: {formatPrice(MIN_ORDER_TOTAL)}. Mancano {formatPrice(missingForMinimum)}.
            </p>
          ) : null}

          <div className="mt-4 flex items-end justify-between border-t border-sand pt-4">
            <span className="text-[0.78rem] font-bold text-ink">Totale stimato</span>
            <span className="font-display text-[1.6rem] leading-none text-ink">{formatPrice(total)}</span>
          </div>

          {belowMinimum ? (
            <button
              type="button"
              disabled
              className="btn-primary mt-5 w-full cursor-not-allowed !py-3.5 opacity-50"
            >
              Minimo {formatPrice(MIN_ORDER_TOTAL)}
            </button>
          ) : (
            <Link href="/commande" className="btn-primary mt-5 w-full !py-3.5">
              Effettua l'ordine
              <ArrowRight className="size-4" />
            </Link>
          )}
          {belowMinimum ? (
            <Link
              href="/boutique"
              className="mt-2 flex items-center justify-center gap-1 text-[0.68rem] font-bold text-brand-700 hover:text-brand-800"
            >
              Completa il carrello
              <ArrowRight className="size-3.5" />
            </Link>
          ) : null}

          <ul className="mt-4 space-y-2 text-[0.68rem] text-ink-soft">
            <li className="flex items-center gap-2">
              <Check className="size-3.5 text-forest-500" />
              Pagamento sicuro con carta, PayPal o bonifico
            </li>
            <li className="flex items-center gap-2">
              <Check className="size-3.5 text-forest-500" />
              Consegna tracciata in tutta Europa
            </li>
            <li className="flex items-center gap-2">
              <Check className="size-3.5 text-forest-500" />
              Un consulente disponibile prima e dopo l'acquisto
            </li>
          </ul>

          <div className="mt-4 flex items-center justify-center gap-1.5 rounded-xl bg-ivory px-3 py-2.5 text-[0.62rem] font-semibold text-ink-muted">
            <ShieldCheck className="size-3.5 text-forest-500" />
            Pagamento sicuro
            <span className="mx-1 h-3 w-px bg-sand-dark" />
            <CreditCard className="size-3.5" />
            Carta · PayPal
          </div>
        </div>
      </aside>
    </div>
  );
}
