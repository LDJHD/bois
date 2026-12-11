"use client";

import { useState } from "react";
import { Check, Plus, ShoppingBag } from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { getMinimumQuantity } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { Product } from "@/lib/types";

type CartProduct = Pick<Product, "id" | "slug" | "name" | "price" | "image" | "unit" | "stock">;

export function AddToCartButton({
  product,
  quantity = 1,
  variant = "full",
  className,
  label = "Aggiungi al carrello",
}: {
  product: CartProduct;
  quantity?: number;
  variant?: "full" | "icon" | "compact";
  className?: string;
  label?: string;
}) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  const outOfStock = product.stock <= 0;
  const minimum = getMinimumQuantity(product.price);

  function handleAdd() {
    if (outOfStock) return;
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        price: product.price,
        image: product.image,
        unit: product.unit,
        stock: product.stock,
        minQuantity: minimum,
      },
      Math.max(minimum, quantity),
    );
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  }

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={handleAdd}
        disabled={outOfStock}
        aria-label={outOfStock ? "Prodotto esaurito" : `Aggiungi ${product.name} al carrello`}
        className={cn(
          "grid size-10 place-items-center rounded-full border border-sand-dark bg-white text-ink shadow-sm transition hover:border-brand-400 hover:bg-brand-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-40",
          added && "border-forest-500 bg-forest-500 text-white",
          className,
        )}
      >
        {added ? <Check className="size-4" /> : <Plus className="size-4.5" />}
      </button>
    );
  }

  if (variant === "compact") {
    return (
      <button
        type="button"
        onClick={handleAdd}
        disabled={outOfStock}
        className={cn(
          "inline-flex items-center justify-center gap-1.5 rounded-full bg-ink px-3.5 py-2 text-[0.72rem] font-bold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-40",
          className,
        )}
      >
        {added ? <Check className="size-3.5" /> : <Plus className="size-3.5" />}
        {outOfStock ? "Esaurito" : added ? "Aggiunto" : "Aggiungi"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleAdd}
      disabled={outOfStock}
      className={cn("btn-primary w-full", className)}
    >
      {outOfStock ? (
        <>
          <ShoppingBag className="size-4" /> Momentaneamente esaurito
        </>
      ) : added ? (
        <>
          <Check className="size-4" /> Aggiunto al carrello
        </>
      ) : (
        <>
          <ShoppingBag className="size-4" /> {label}
        </>
      )}
    </button>
  );
}
