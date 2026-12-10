"use client";

import { useState } from "react";
import { Info } from "lucide-react";
import { AddToCartButton } from "@/components/product/AddToCartButton";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { FREE_DELIVERY_THRESHOLD, MIN_ORDER_TOTAL, getMinimumQuantity } from "@/lib/constants";
import { formatPrice } from "@/lib/utils";
import type { Product } from "@/lib/types";

export function ProductPurchase({ product }: { product: Product }) {
  const minimum = getMinimumQuantity(product.price);
  const [quantity, setQuantity] = useState(minimum);
  const max = Math.max(minimum, Math.min(20, product.stock));

  return (
    <div className="mt-7 space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <QuantityStepper
          value={quantity}
          onChange={setQuantity}
          min={minimum}
          max={max}
          disabled={product.stock <= 0}
        />
        <span className="text-xs text-ink-muted">
          {product.stock > 0 ? `${product.stock} en stock` : "Produit momentanément épuisé"}
        </span>
      </div>
      {minimum > 1 ? (
        <p className="rounded-xl border border-brand-200 bg-brand-50 px-3.5 py-2.5 text-[0.7rem] font-semibold text-brand-800">
          Ce produit est vendu à partir de {minimum} unités pour garantir un conditionnement soigné.
        </p>
      ) : null}
      <AddToCartButton product={product} quantity={quantity} />
      <p className="flex items-start gap-2 rounded-xl bg-cream/70 px-3.5 py-3 text-[0.72rem] leading-relaxed text-ink-soft">
        <Info className="mt-0.5 size-3.5 shrink-0 text-brand-700" />
        Commande minimum {formatPrice(MIN_ORDER_TOTAL)}. Frais de livraison selon la destination,
        offerts dès {formatPrice(FREE_DELIVERY_THRESHOLD)}. Paiement sécurisé par carte, PayPal ou
        virement.
      </p>
    </div>
  );
}
