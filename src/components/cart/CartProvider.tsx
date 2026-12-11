"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { Check, ShoppingBag, X } from "lucide-react";
import { getMinimumQuantity } from "@/lib/constants";
import type { CartItem } from "@/lib/types";

const STORAGE_KEY = "bois-flamme-cart-v1";

type AddPayload = Omit<CartItem, "quantity">;

type CartContextValue = {
  items: CartItem[];
  count: number;
  subtotal: number;
  hydrated: boolean;
  addItem: (item: AddPayload, quantity?: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  removeItem: (productId: number) => void;
  clearCart: () => void;
  notify: (message: string) => void;
};

const CartContext = createContext<CartContextValue | null>(null);

function readStoredCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && typeof item.productId === "number" && typeof item.quantity === "number")
      .map((item) => {
        const price = Number(item.price);
        const minimum = Math.max(Number(item.minQuantity) || getMinimumQuantity(price), 1);
        return {
          productId: Number(item.productId),
          slug: String(item.slug),
          name: String(item.name),
          price,
          image: String(item.image),
          unit: String(item.unit || "l’unité"),
          quantity: Math.max(minimum, Math.min(Number(item.stock || 99), Number(item.quantity))),
          stock: Number(item.stock || 99),
          minQuantity: minimum,
        };
      });
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [toast, setToast] = useState<{ message: string; tone: "success" | "error" } | null>(null);

  useEffect(() => {
    // Lecture de localStorage volontairement après le montage pour éviter un mismatch d’hydratation.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setItems(readStoredCart());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, hydrated]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const notify = useCallback((message: string) => {
    setToast({ message, tone: "success" });
  }, []);

  const addItem = useCallback(
    (item: AddPayload, quantity = 1) => {
      if (item.stock <= 0) {
        setToast({ message: "Questo prodotto è momentaneamente esaurito.", tone: "error" });
        return;
      }
      const minimum = Math.max(getMinimumQuantity(item.price), item.minQuantity || 1);
      const safeQuantity = Math.max(minimum, quantity);
      setItems((current) => {
        const existing = current.find((entry) => entry.productId === item.productId);
        if (existing) {
          const nextQuantity = Math.min(item.stock, existing.quantity + safeQuantity);
          if (nextQuantity === existing.quantity) {
            setToast({
              message: `Quantità massima raggiunta per ${item.name}.`,
              tone: "error",
            });
            return current;
          }
          setToast({
            message: `${item.name} aggiunto al carrello (${nextQuantity}).`,
            tone: "success",
          });
          return current.map((entry) =>
            entry.productId === item.productId ? { ...entry, quantity: nextQuantity, stock: item.stock } : entry,
          );
        }
        const nextQuantity = Math.min(item.stock, safeQuantity);
        setToast({
          message:
            minimum > 1
              ? `${item.name} aggiunto al carrello (minimo ${minimum} unità).`
              : `${item.name} aggiunto al carrello.`,
          tone: "success",
        });
        return [...current, { ...item, quantity: nextQuantity, minQuantity: minimum }];
      });
    },
    [],
  );

  const updateQuantity = useCallback((productId: number, quantity: number) => {
    setItems((current) =>
      current
        .map((entry) => {
          if (entry.productId !== productId) return entry;
          const minimum = Math.max(entry.minQuantity || 1, getMinimumQuantity(entry.price));
          return { ...entry, quantity: Math.max(minimum, Math.min(entry.stock, quantity)) };
        })
        .filter((entry) => entry.quantity > 0),
    );
  }, []);

  const removeItem = useCallback((productId: number) => {
    setItems((current) => current.filter((entry) => entry.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const value = useMemo<CartContextValue>(() => {
    const count = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    return {
      items,
      count,
      subtotal,
      hydrated,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      notify,
    };
  }, [items, hydrated, addItem, updateQuantity, removeItem, clearCart, notify]);

  return (
    <CartContext.Provider value={value}>
      {children}
      {toast ? (
        <div className="fixed inset-x-4 bottom-5 z-[100] flex justify-center sm:inset-x-auto sm:right-6 sm:bottom-6 sm:justify-end">
          <div
            className={`animate-toast-in flex w-full max-w-sm items-start gap-3 rounded-2xl border p-4 shadow-2xl ${
              toast.tone === "success"
                ? "border-forest-500/20 bg-white text-ink"
                : "border-rose-200 bg-white text-ink"
            }`}
            role="status"
          >
            <span
              className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-full ${
                toast.tone === "success" ? "bg-forest-50 text-forest-700" : "bg-rose-50 text-rose-600"
              }`}
            >
              {toast.tone === "success" ? <Check className="size-4" /> : <X className="size-4" />}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold leading-snug">{toast.message}</p>
              {toast.tone === "success" ? (
                <Link
                  href="/panier"
                  className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-brand-700 hover:text-brand-800"
                  onClick={() => setToast(null)}
                >
                  <ShoppingBag className="size-3.5" />
                  Vedi il mio carrello
                </Link>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="rounded-full p-1 text-ink-muted transition hover:bg-stone-100 hover:text-ink"
              aria-label="Chiudi la notification"
            >
              <X className="size-3.5" />
            </button>
          </div>
        </div>
      ) : null}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart deve essere usato dentro un CartProvider.");
  return context;
}
