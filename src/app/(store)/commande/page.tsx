import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, ShieldCheck, Truck, Wallet } from "lucide-react";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";

export const metadata: Metadata = {
  title: "Commande sécurisée",
  description: "Finalisez votre commande de bois de chauffage avec paiement en ligne sécurisé.",
};

export default function CheckoutPage() {
  return (
    <section className="container-page py-8 sm:py-10">
      <nav className="flex items-center gap-1.5 text-[0.68rem] font-medium text-ink-muted">
        <Link href="/" className="transition hover:text-brand-700">
          Home
        </Link>
        <ChevronRight className="size-3" />
        <Link href="/panier" className="transition hover:text-brand-700">
          Carrello
        </Link>
        <ChevronRight className="size-3" />
        <span className="text-ink">Commande</span>
      </nav>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Ultimo passaggio</p>
          <h1 className="mt-2 font-display text-[2.2rem] leading-none tracking-[-0.035em] sm:text-[2.8rem]">
            Completa il mio ordine
          </h1>
          <p className="mt-2 max-w-lg text-sm text-ink-soft">
            Consegna rapide, paiement sécurisé et un conseiller disponible si vous hésitez.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { icon: ShieldCheck, label: "Pagamento sicuro" },
            { icon: Truck, label: "Consegna tracciata" },
            { icon: Wallet, label: "Pagamento online o alla consegna" },
          ].map((item) => (
            <span key={item.label} className="inline-flex items-center gap-1.5 rounded-full border border-sand bg-white px-2.5 py-1.5 text-[0.65rem] font-semibold text-ink-soft">
              <item.icon className="size-3.5 text-brand-600" />
              {item.label}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-7">
        <CheckoutForm />
      </div>
    </section>
  );
}
