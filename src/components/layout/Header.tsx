"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronRight,
  Menu,
  MessageCircle,
  Phone,
  Search,
  ShoppingBag,
  Truck,
  UserRound,
  X,
} from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { LanguageSwitcher } from "@/components/i18n/LanguageSwitcher";
import { useCart } from "@/components/cart/CartProvider";
import { MIN_ORDER_TOTAL, NAV_LINKS, SITE } from "@/lib/constants";
import { cn, formatPrice } from "@/lib/utils";

const searchCategories = [
  { value: "", label: "Tutto il catalogo" },
  { value: "buches", label: "Legna" },
  { value: "granules", label: "Pellet" },
  { value: "charbon", label: "Carbone" },
  { value: "allume-feu", label: "Accendifuoco" },
  { value: "accessoires", label: "Accessori" },
];

function SearchForm({ mobile = false }: { mobile?: boolean }) {
  return (
    <form
      action="/boutique"
      method="get"
      className={cn(
        "flex w-full items-center rounded-full border border-sand-dark bg-white p-1 pl-2 shadow-[0_4px_20px_-16px_rgba(0,0,0,0.4)] transition focus-within:border-brand-400 focus-within:ring-4 focus-within:ring-brand-500/10",
        mobile ? "h-11" : "h-12",
      )}
    >
      <select
        name="categorie"
        aria-label="Categoria"
        className="hidden max-w-[8.5rem] cursor-pointer border-0 bg-transparent px-2 text-[0.78rem] font-semibold text-ink-soft outline-none md:block"
        defaultValue=""
      >
        {searchCategories.map((category) => (
          <option key={category.value} value={category.value}>
            {category.label}
          </option>
        ))}
      </select>
      <span className="mx-1 hidden h-5 w-px bg-sand md:block" />
      <input
        type="search"
        name="q"
        placeholder="Legna di quercia, pellet, stufe..."
        className="h-full min-w-0 flex-1 border-0 bg-transparent px-2 text-sm text-ink outline-none placeholder:text-ink-muted"
      />
      <button
        type="submit"
        aria-label="Cerca"
        className="grid size-9 shrink-0 place-items-center rounded-full bg-ink text-white transition hover:bg-brand-600"
      >
        <Search className="size-4" />
      </button>
    </form>
  );
}

type HeaderProps = { contactPhone?: string; contactPhoneHref?: string; contactEmail?: string };

export function Header({ contactPhone = SITE.phone, contactPhoneHref = SITE.phoneHref }: HeaderProps) {
  const { count, subtotal, hydrated } = useCart();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  return (
    <>
      <div className="bg-ink text-stone-300">
        <div className="container-page flex h-9 items-center justify-between gap-4 text-[0.7rem] sm:text-[0.74rem]">
          <p className="flex items-center gap-2 truncate">
            <Truck className="size-3.5 shrink-0 text-brand-400" />
            <span className="truncate">
              Consegna in Europa - spese in base alla destinazione - ordine da {formatPrice(MIN_ORDER_TOTAL)}
            </span>
          </p>
          <div className="hidden items-center gap-4 sm:flex">
            <LanguageSwitcher tone="dark" />
            <span className="h-4 w-px bg-white/15" />
            <Link href="/suivi" className="transition hover:text-white">
              Traccia il mio ordine
            </Link>
            <a href={`tel:${SITE.phoneHref}`} className="flex items-center gap-1.5 transition hover:text-white" translate="no">
              <Phone className="size-3.5 text-brand-400" />
              {contactPhone}
            </a>
          </div>
        </div>
      </div>

      <div className="sticky top-0 z-50 border-b border-sand/80 bg-ivory/95 backdrop-blur-md">
        <div className="container-page">
          <div className="flex h-[4.3rem] items-center gap-2 sm:h-20 sm:gap-5">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="grid size-10 shrink-0 place-items-center rounded-full border border-sand bg-white text-ink transition hover:border-brand-300 hover:text-brand-700 lg:hidden"
              aria-label="Apri il menu"
            >
              <Menu className="size-5" />
            </button>

            <Logo className="shrink-0" />

            <div className="mx-auto hidden w-full max-w-2xl lg:block">
              <SearchForm />
            </div>

            <div className="ml-auto flex min-w-0 shrink items-center gap-1 sm:gap-2.5">
              <LanguageSwitcher className="shrink-0 sm:hidden [&>button]:!px-2 [&>button]:!py-1" />
              <Link
                href="/admin"
                className="hidden size-10 place-items-center rounded-full text-ink-soft transition hover:bg-white hover:text-ink md:grid"
                title="Area amministratore"
                aria-label="Area amministratore"
              >
                <UserRound className="size-5" />
              </Link>
              <a
                href={`tel:${SITE.phoneHref}`}
                className="hidden size-10 place-items-center rounded-full text-ink-soft transition hover:bg-white hover:text-ink sm:grid"
                aria-label="Chiama il negozio"
              >
                <Phone className="size-5" />
              </a>
              <Link
                href="/panier"
                className="group flex shrink-0 items-center gap-2 rounded-full border border-sand bg-white p-1 transition hover:border-brand-300 hover:shadow-sm sm:py-1.5 sm:pl-2 sm:pr-3"
                aria-label="Vedi il carrello"
              >
                <span className="relative grid size-8 place-items-center rounded-full bg-ink text-white transition group-hover:bg-brand-600">
                  <ShoppingBag className="size-4" />
                  {hydrated && count > 0 ? (
                    <span className="absolute -right-1 -top-1 grid min-w-[1.1rem] place-items-center rounded-full border-2 border-white bg-brand-500 px-1 text-[0.58rem] font-extrabold leading-[0.95rem] text-white">
                      {count}
                    </span>
                  ) : null}
                </span>
                <span className="hidden text-left sm:block">
                  <span className="block text-[0.6rem] font-semibold uppercase tracking-wider text-ink-muted">
                    Il mio carrello
                  </span>
                  <span className="block text-[0.78rem] font-bold text-ink">
                    {hydrated && count > 0 ? formatPrice(subtotal) : "Vuoto"}
                  </span>
                </span>
              </Link>
            </div>
          </div>

          <div className="pb-3 lg:hidden">
            <SearchForm mobile />
          </div>
        </div>

        <div className="hidden border-t border-sand/70 bg-white/60 lg:block">
          <div className="container-page flex h-11 items-center justify-between gap-4">
            <nav className="hide-scrollbar flex items-center gap-6 overflow-x-auto">
              {NAV_LINKS.map((link, index) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "whitespace-nowrap text-[0.78rem] font-semibold transition hover:text-brand-700",
                    index === 0 ? "text-brand-700" : "text-ink-soft",
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
            <div className="flex shrink-0 items-center gap-1.5 text-[0.72rem] font-medium text-ink-muted">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-forest-500 opacity-60" />
                <span className="relative inline-flex size-2 rounded-full bg-forest-500" />
              </span>
          Consegna in Europa · spese in base alla destinazione
            </div>
          </div>
        </div>
      </div>

      {open ? (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <button
            type="button"
            className="absolute inset-0 animate-fade-in bg-ink/55 backdrop-blur-sm"
            aria-label="Chiudi il menu"
            onClick={() => setOpen(false)}
          />
          <aside className="animate-slide-in-left absolute inset-y-0 left-0 flex w-[89%] max-w-sm flex-col bg-ivory shadow-2xl">
            <div className="flex items-center justify-between border-b border-sand px-5 py-4">
              <Logo />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="grid size-9 place-items-center rounded-full border border-sand bg-white text-ink"
                aria-label="Chiudi"
              >
                <X className="size-4.5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-5">
              <SearchForm mobile />
              <p className="mt-6 text-[0.65rem] font-bold uppercase tracking-[0.18em] text-ink-muted">
                Esplora il negozio
              </p>
              <nav className="mt-3 flex flex-col">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between border-b border-sand/60 py-3 text-[0.92rem] font-semibold text-ink transition hover:text-brand-700"
                  >
                    {link.label}
                    <ChevronRight className="size-4 text-ink-muted" />
                  </Link>
                ))}
              </nav>

              <p className="mt-6 text-[0.65rem] font-bold uppercase tracking-[0.18em] text-ink-muted">
                Lingua
              </p>
              <div className="mt-3">
                <LanguageSwitcher showLabel className="w-full" />
              </div>

              <p className="mt-6 text-[0.65rem] font-bold uppercase tracking-[0.18em] text-ink-muted">
                Il mio account
              </p>
              <div className="mt-3 grid gap-2">
                <Link
                  href="/suivi"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 rounded-xl border border-sand bg-white px-4 py-3 text-sm font-semibold"
                >
                  <Truck className="size-4 text-brand-600" />
                  Traccia il mio ordine
                </Link>
                <Link
                  href="/admin"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 rounded-xl border border-sand bg-white px-4 py-3 text-sm font-semibold"
                >
                  <UserRound className="size-4 text-brand-600" />
                  Area amministratore
                </Link>
              </div>

              <div className="mt-6 rounded-2xl bg-ink p-4 text-white">
                <p className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-brand-300">
                  Hai bisogno di un consiglio?
                </p>
                <p className="mt-2 font-display text-xl">Scegliamo la legna insieme a te.</p>
                <div className="mt-4 flex gap-2">
                  <a href={`tel:${SITE.phoneHref}`} className="btn-primary flex-1 !px-3 !py-2.5 text-xs">
                    <Phone className="size-3.5" /> Chiama
                  </a>
                  <a
                    href={`https://wa.me/${SITE.whatsapp}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-2.5 text-xs font-bold transition hover:bg-white/20"
                  >
                    <MessageCircle className="size-3.5" /> WhatsApp
                  </a>
                </div>
              </div>
            </div>
          </aside>
        </div>
      ) : null}
    </>
  );
}
