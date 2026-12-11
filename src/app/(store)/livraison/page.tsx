import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CalendarClock,
  Check,
  ChevronRight,
  Clock,
  MapPin,
  MessageCircle,
  PackageCheck,
  Phone,
  RotateCcw,
  ShieldCheck,
  Truck,
  Wallet,
} from "lucide-react";
import { DELIVERY_CITIES, FREE_DELIVERY_THRESHOLD, SITE } from "@/lib/constants";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Consegna e resi",
  description:
    "Tariffe e tempi di consegna della legna da ardere in Europa. Parigi, Belgio, Svizzera e paesi vicini, con consegna gratuita da 490 €.",
};

export default function DeliveryPage() {
  return (
    <>
      <div className="border-b border-sand bg-cream/35">
        <div className="container-page flex items-center gap-1.5 py-4 text-[0.68rem] font-medium text-ink-muted">
          <Link href="/" className="transition hover:text-brand-700">
            Home
          </Link>
          <ChevronRight className="size-3" />
          <span className="text-ink">Consegna e resi</span>
        </div>
      </div>

      <section className="relative overflow-hidden border-b border-sand bg-gradient-to-b from-cream/70 to-ivory">
        <div className="grain pointer-events-none absolute inset-0 opacity-40" />
        <div className="pointer-events-none absolute -right-24 top-0 size-80 rounded-full bg-brand-100/60 blur-3xl" />
        <div className="container-page relative py-9 lg:py-14">
          <div className="max-w-3xl">
            <p className="eyebrow">Dallo stock alla tua fiammata</p>
            <h1 className="mt-3 text-balance font-display text-[2.6rem] leading-[0.98] tracking-[-0.045em] sm:text-[3.5rem]">
              Consegna
              <span className="italic text-brand-600"> e resi.</span>
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-[0.95rem]">
              Consegniamo la legna noi stessi a Parigi e collaboriamo con trasportatori di
              fiducia in tutta Europa. Una chiamata prima di ogni partenza, un imballaggio
              pulito e una tariffa indicata prima del pagamento.
            </p>
          </div>

          <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Truck, title: "Parigi 24 – 48 h", text: "Ordine entro le 15:00, consegna il giorno dopo." },
              { icon: Wallet, title: "Gratuita da", text: `${formatPrice(FREE_DELIVERY_THRESHOLD)} di acquisto.` },
              { icon: ShieldCheck, title: "Trasporto curato", text: "Legna coperta, fissata e consegnata pulita." },
              { icon: Phone, title: "Chiamata prima della partenza", text: "Concordiamo la fascia oraria con te." },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl border border-sand bg-white p-4 shadow-card">
                <span className="grid size-9 place-items-center rounded-full bg-brand-50 text-brand-700">
                  <item.icon className="size-4" />
                </span>
                <p className="mt-3 text-[0.8rem] font-bold text-ink">{item.title}</p>
                <p className="mt-0.5 text-[0.66rem] leading-relaxed text-ink-muted">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-10 lg:py-14">
        <div className="grid items-start gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:gap-10">
          <div>
            <p className="eyebrow">Zone e tariffe</p>
            <h2 className="mt-2 font-display text-[1.9rem] leading-tight tracking-[-0.025em] sm:text-[2.4rem]">
              Dove consegniamo.
            </h2>
            <p className="mt-2 max-w-xl text-[0.8rem] leading-relaxed text-ink-soft">
              Le tariffe sotto indicate si applicano per ordine, indipendentemente dal numero di
              pallet, escluse le zone molto lontane che richiedono un trasporto dedicato. La
              consegna gratuita si applica da {formatPrice(FREE_DELIVERY_THRESHOLD)} di acquisto.
            </p>

            <div className="mt-5 overflow-hidden rounded-2xl border border-sand bg-white shadow-card">
              <div className="hidden grid-cols-[1.2fr_0.8fr_0.8fr] gap-3 border-b border-sand bg-ivory/70 px-5 py-2.5 text-[0.6rem] font-bold uppercase tracking-[0.12em] text-ink-muted sm:grid">
                <span>Città</span>
                <span>Tempi</span>
                <span className="text-right">Costi</span>
              </div>
              <ul className="divide-y divide-sand/70">
                {DELIVERY_CITIES.map((city) => (
                  <li
                    key={city.name}
                    className="grid grid-cols-[1.2fr_0.8fr_0.8fr] items-center gap-3 px-5 py-3.5"
                  >
                    <span className="flex items-center gap-2 text-[0.78rem] font-bold text-ink">
                      <MapPin className="size-3.5 text-brand-600" />
                      {city.name}
                    </span>
                    <span className="flex items-center gap-1.5 text-[0.68rem] text-ink-soft">
                      <Clock className="size-3 text-ink-muted" />
                      {city.eta}
                    </span>
                    <span className="text-right">
                      <span className="block text-[0.78rem] font-bold text-ink">{formatPrice(city.fee)}</span>
                      <span className="block text-[0.56rem] text-ink-muted">gratuita da {formatPrice(FREE_DELIVERY_THRESHOLD)}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <div className="border-t border-sand bg-forest-50 px-5 py-3 text-[0.68rem] font-semibold text-forest-700">
                <Check className="mr-1.5 inline size-3.5" />
                Consegna gratuita automaticamente oltre {formatPrice(FREE_DELIVERY_THRESHOLD)}.
              </div>
            </div>

            <p className="mt-3 text-[0.65rem] leading-relaxed text-ink-muted">
              La tua città non compare? Scegli « Altra città » al momento dell'ordine oppure
              scrivici: valutiamo ogni richiesta, anche per grandi volumi.
            </p>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-sand bg-white p-5 shadow-card">
              <div className="flex items-center gap-2">
                <PackageCheck className="size-4 text-brand-600" />
                <h2 className="text-[0.82rem] font-bold text-ink">Come funziona</h2>
              </div>
              <ol className="mt-4 space-y-3.5">
                {[
                  { title: "Ordine confermato", text: "Ricevi il riferimento e il riepilogo." },
                  { title: "Preparazione e controllo", text: "La legna viene pesata, controllata e imballata." },
                  { title: "Chiamata per la fascia oraria", text: "Ti chiamiamo per concordare il passaggio." },
                  { title: "Consegna e ricezione", text: "Verifichi i colli insieme al corriere." },
                ].map((step, index) => (
                  <li key={step.title} className="flex gap-3">
                    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand-50 text-[0.6rem] font-extrabold text-brand-700">
                      {index + 1}
                    </span>
                    <div>
                      <p className="text-[0.76rem] font-bold text-ink">{step.title}</p>
                      <p className="mt-0.5 text-[0.66rem] leading-relaxed text-ink-muted">{step.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
              <div className="flex items-center gap-2">
                <CalendarClock className="size-4 text-amber-700" />
                <h2 className="text-[0.8rem] font-bold text-ink">Da prevedere</h2>
              </div>
              <ul className="mt-3 space-y-2 text-[0.68rem] leading-relaxed text-amber-900">
                <li>• Un accesso per il veicolo o un punto di scarico vicino.</li>
                <li>• Uno spazio coperto e ventilato per lo stoccaggio.</li>
                <li>• Una persona presente per verificare e firmare la ricezione.</li>
                <li>• Il riferimento dell'ordine per agevolare la consegna.</li>
              </ul>
            </div>

            <div className="relative overflow-hidden rounded-2xl bg-ink p-5 text-white">
              <div className="grain pointer-events-none absolute inset-0 opacity-30" />
              <div className="relative">
                <p className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-brand-300">
                  Hai un'esigenza particolare?
                </p>
                <p className="mt-2 font-display text-[1.4rem] leading-tight">
                  Consegna pianificata o grandi volumi.
                </p>
                <p className="mt-1.5 text-[0.7rem] leading-relaxed text-stone-400">
                  Per ristoranti, hotel e residenze organizziamo giri regolari a prezzo concordato.
                </p>
                <a
                  href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent("Buongiorno, vorrei un preventivo di consegna per un volume regolare.")}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-primary mt-4 !px-4 !py-2.5 text-xs"
                >
                  <MessageCircle className="size-3.5" />
                  Richiedi un preventivo
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="retours" className="border-y border-sand bg-white">
        <div className="container-page py-10 lg:py-14">
          <div className="grid items-start gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
            <div>
              <p className="eyebrow">Dopo la consegna</p>
              <h2 className="mt-2 text-balance font-display text-[1.9rem] leading-[1.03] tracking-[-0.03em] sm:text-[2.5rem]">
                Resi, cambi
                <span className="block italic text-brand-600">e reclami.</span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                Vogliamo che ogni ordine sia corretto. Se qualcosa non va, dillo subito:
                cerchiamo sempre una soluzione semplice.
              </p>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <a href={`tel:${SITE.phoneHref}`} className="btn-primary !px-4 !py-2.5 text-xs">
                  <Phone className="size-3.5" />
                  Chiamaci
                </a>
                <Link href="/contact" className="btn-secondary !px-4 !py-2.5 text-xs">
                  Modulo di contatto
                  <ArrowRight className="size-3" />
                </Link>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {[
                {
                  icon: RotateCcw,
                  title: "Errore o prodotto non conforme",
                  text: "Avvisaci entro 48 ore con delle foto. Cambiamo o rimborsiamo senza spese se l'errore è nostro.",
                },
                {
                  icon: BadgeCheck,
                  title: "Annullamento prima della partenza",
                  text: "Annullamento gratuito finché l'ordine non ha lasciato il magazzino. Dopo la partenza possono applicarsi spese di trasporto.",
                },
                {
                  icon: Wallet,
                  title: "Rimborso",
                  text: "Con lo stesso metodo di pagamento: carta bancaria o bonifico, oppure contanti in magazzino. Entro 3–7 giorni lavorativi.",
                },
                {
                  icon: ShieldCheck,
                  title: "Legna già utilizzata",
                  text: "La legna conservata all'esterno o parzialmente bruciata non può essere ripresa per motivi igienici e di qualità.",
                },
              ].map((item) => (
                <div key={item.title} className="rounded-2xl border border-sand bg-ivory/55 p-4">
                  <item.icon className="size-4 text-brand-600" />
                  <h3 className="mt-2.5 text-[0.78rem] font-bold text-ink">{item.title}</h3>
                  <p className="mt-1 text-[0.67rem] leading-relaxed text-ink-soft">{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-10 lg:py-14">
        <div className="rounded-2xl border border-sand bg-cream/50 p-6 sm:p-8">
          <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <p className="eyebrow">Pronto a ordinare?</p>
              <h2 className="mt-1.5 font-display text-[1.7rem] leading-tight text-ink sm:text-[2.1rem]">
                La tua legna ti aspetta.
              </h2>
              <p className="mt-1.5 max-w-lg text-[0.8rem] leading-relaxed text-ink-soft">
                Consegna gratuita da {formatPrice(FREE_DELIVERY_THRESHOLD)}. Pagamento sicuro online.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link href="/boutique" className="btn-primary !px-5 !py-3">
                Vedi il negozio
                <ArrowRight className="size-4" />
              </Link>
              <Link href="/suivi" className="btn-secondary !px-5 !py-3">
                Segui un ordine
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
