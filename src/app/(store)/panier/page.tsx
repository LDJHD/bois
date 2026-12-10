import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { CartView } from "@/components/cart/CartView";

export const metadata: Metadata = {
  title: "Il mio carrello",
  description: "Retrouvez votre sélection de bois de chauffage et finalisez votre commande.",
};

export default function CartPage() {
  return (
    <section className="container-page py-8 sm:py-10">
      <nav className="flex items-center gap-1.5 text-[0.68rem] font-medium text-ink-muted">
        <Link href="/" className="transition hover:text-brand-700">
          Home
        </Link>
        <ChevronRight className="size-3" />
        <span className="text-ink">Carrello</span>
      </nav>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Votre sélection</p>
          <h1 className="mt-2 font-display text-[2.2rem] leading-none tracking-[-0.035em] sm:text-[2.8rem]">
            Il mio carrello
          </h1>
        </div>
        <p className="text-[0.72rem] text-ink-muted">Prezzo en euros · TVA incluse</p>
      </div>
      <div className="mt-7">
        <CartView />
      </div>
    </section>
  );
}
