import Link from "next/link";
import { ArrowRight, Flame, PackageSearch, Search } from "lucide-react";

export function NotFoundContent({ standalone = false }: { standalone?: boolean }) {
  return (
    <section
      className={`relative overflow-hidden ${standalone ? "flex min-h-screen items-center bg-ivory" : "py-16 lg:py-24"}`}
    >
      <div className="grain pointer-events-none absolute inset-0 opacity-50" />
      <div className="pointer-events-none absolute -left-32 top-0 size-96 rounded-full bg-brand-100/70 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-0 size-80 rounded-full bg-forest-50 blur-3xl" />

      <div className="container-page relative">
        <div className="mx-auto max-w-xl text-center">
          <p className="font-display text-[6.5rem] leading-none tracking-[-0.06em] text-sand-dark sm:text-[9rem]">
            404
          </p>
          <span className="mx-auto -mt-4 grid size-14 place-items-center rounded-full bg-white text-brand-600 shadow-card">
            <Flame className="size-6" />
          </span>
          <h1 className="mt-5 text-balance font-display text-[2.1rem] leading-[1.02] tracking-[-0.035em] sm:text-[2.8rem]">
            Questa pagina è andata
            <span className="italic text-brand-600"> in fumo.</span>
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-soft">
            Il link potrebbe essere vecchio oppure la pagina è stata spostata. Ritrova la tua legna,
            il tuo ordine o la nostra casa dai collegamenti qui sotto.
          </p>

          <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row">
            <Link href="/" className="btn-primary !px-5 !py-3">
              Torna alla home
              <ArrowRight className="size-4" />
            </Link>
            <Link href="/boutique" className="btn-secondary !px-5 !py-3">
              <Search className="size-4 text-brand-600" />
              Esplora il negozio
            </Link>
          </div>

          <div className="mt-8 grid gap-2 sm:grid-cols-3">
            {[
              { href: "/boutique", label: "Catalogo", text: "Tutti i prodotti" },
              { href: "/suivi", label: "Tracciamento", text: "Il mio ordine" },
              { href: "/contact", label: "Contatti", text: "Parla con una persona" },
            ].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-xl border border-sand bg-white px-3.5 py-3 text-left transition hover:border-brand-300 hover:shadow-sm"
              >
                <span className="flex items-center gap-1.5 text-[0.72rem] font-bold text-ink">
                  <PackageSearch className="size-3.5 text-brand-600" />
                  {link.label}
                </span>
                <span className="mt-0.5 block text-[0.62rem] text-ink-muted">{link.text}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
