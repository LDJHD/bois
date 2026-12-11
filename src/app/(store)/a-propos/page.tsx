import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  ChevronRight,
  Flame,
  HeartHandshake,
  Leaf,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { SITE } from "@/lib/constants";

export const metadata: Metadata = {
  title: "La nostra casa",
  description:
    "La storia di Legna & Fiamma, casa europea della legna da ardere premium: stagionatura lenta, essenze tracciate e consegna curata in Europa.",
};

const values = [
  {
    icon: Leaf,
    title: "Prima la legna",
    text: "Essenze selezionate per densità e combustione, provenienti da segherie e foreste gestite.",
  },
  {
    icon: ShieldCheck,
    title: "Fatti, non promesse",
    text: "Umidità, calibro e pulizia sono controllati lotto per lotto. Ciò che ordini è ciò che bruci.",
  },
  {
    icon: HeartHandshake,
    title: "Un rapporto diretto",
    text: "Nessuna piattaforma anonima: un team europeo, raggiungibile, che conosce i suoi clienti e i suoi corrieri.",
  },
  {
    icon: Truck,
    title: "L'ultimo miglio",
    text: "Organizziamo la consegna in tutta Europa, con una chiamata sistematica prima di ogni partenza.",
  },
];

const timeline = [
  {
    year: "2019",
    title: "I primi ceppi",
    text: "Tutto nasce in un laboratorio condiviso, con un rimorchio, una sega e qualche vicino in cerca di legna davvero secca.",
  },
  {
    year: "2021",
    title: "L'area di stagionatura",
    text: "Installiamo la nostra area di stagionatura coperta per lasciare al tempo il compito suo: almeno dodici mesi all'aria aperta.",
  },
  {
    year: "2023",
    title: "Pellet e stufe",
    text: "La casa amplia la selezione con pellet certificati e apparecchi di riscaldamento scelti insieme agli installatori.",
  },
  {
    year: "2026",
    title: "Il negozio online",
    text: "Legna & Fiamma apre il suo negozio digitale: stock in tempo reale, pagamento online sicuro e tracciamento trasparente.",
  },
];

export default function AboutPage() {
  return (
    <>
      <div className="border-b border-sand bg-cream/35">
        <div className="container-page flex items-center gap-1.5 py-4 text-[0.68rem] font-medium text-ink-muted">
          <Link href="/" className="transition hover:text-brand-700">
            Home
          </Link>
          <ChevronRight className="size-3" />
          <span className="text-ink">La nostra casa</span>
        </div>
      </div>

      <section className="relative overflow-hidden">
        <div className="grain pointer-events-none absolute inset-0 opacity-40" />
        <div className="container-page relative grid items-center gap-10 py-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16 lg:py-16">
          <div>
            <p className="eyebrow">La casa del fuoco · Europa</p>
            <h1 className="mt-3 text-balance font-display text-[2.7rem] leading-[0.98] tracking-[-0.045em] sm:text-[3.6rem] lg:text-[4.1rem]">
              Il fuoco, senza
              <span className="block italic text-brand-600">compromessi.</span>
            </h1>
            <p className="mt-5 max-w-xl text-[0.95rem] leading-relaxed text-ink-soft sm:text-base">
              Legna & Fiamma è una casa europea nata da una convinzione semplice: un buon fuoco
              comincia da una buona legna. Stagionata con pazienza, controllata con rigore, consegnata con cura.
            </p>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink-soft">
              Ci basiamo su essenze selezionate, segherie e foreste gestite, e curiamo la fine
              della filiera con rigorosi controlli dell'umidità.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/boutique" className="btn-primary !px-5 !py-3">
                Scopri le nostre selezioni
                <ArrowRight className="size-4" />
              </Link>
              <a href={`tel:${SITE.phoneHref}`} className="btn-secondary !px-5 !py-3">
                <Phone className="size-4 text-brand-600" />
                {SITE.phone}
              </a>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[33rem]">
            <div className="relative aspect-[4/4.4] overflow-hidden rounded-[2rem] border border-sand shadow-soft">
              <Image
                src="/images/hero-alt.jpg"
                alt="Scorta di legna da ardere in un interno accogliente"
                fill
                priority
                sizes="(max-width: 1024px) 92vw, 44vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/35 via-transparent to-transparent" />
            </div>
            <div className="absolute -bottom-5 left-4 right-4 rounded-2xl border border-sand bg-white p-4 shadow-xl sm:left-auto sm:w-64">
              <p className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-brand-700">
                Il nostro impegno
              </p>
              <p className="mt-1.5 font-display text-xl leading-tight text-ink">
                Meno del 18% di umidità, a ogni partenza.
              </p>
              <p className="mt-1 text-[0.65rem] text-ink-muted">Misurata con l'igrometro, non a occhio.</p>
            </div>
            <div className="absolute -right-2 -top-4 hidden rounded-2xl border border-sand bg-white px-4 py-3 shadow-lg sm:block">
              <p className="flex items-center gap-1.5 text-[0.6rem] font-bold uppercase tracking-wide text-ink-muted">
                <MapPin className="size-3 text-brand-600" />
                Parigi
              </p>
              <p className="mt-0.5 font-display text-lg text-ink">75011 — Francia</p>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page pb-12">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-sand bg-sand lg:grid-cols-4">
          {[
            { value: "500+", label: "famiglie servite" },
            { value: "12 mesi", label: "di stagionatura minima" },
            { value: "5 famiglie", label: "di prodotti" },
            { value: "4,9/5", label: "valutazione media" },
          ].map((stat) => (
            <div key={stat.label} className="bg-white px-4 py-5 text-center">
              <p className="font-display text-[1.75rem] leading-none text-ink">{stat.value}</p>
              <p className="mt-1.5 text-[0.64rem] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-sand bg-white">
        <div className="container-page py-12 lg:py-16">
          <div className="max-w-2xl">
            <p className="eyebrow">Ciò che ci guida</p>
            <h2 className="mt-2 text-balance font-display text-[2rem] leading-[1.03] tracking-[-0.03em] sm:text-[2.8rem]">
              Quattro esigenze, un'unica fiamma.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft">
              Non cerchiamo di vendere quanta più legna possibile. Cerchiamo che ogni ordine
              meriti di essere consigliato.
            </p>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((value) => (
              <div key={value.title} className="rounded-2xl border border-sand bg-ivory/55 p-5">
                <span className="grid size-10 place-items-center rounded-full bg-white text-brand-700 shadow-sm">
                  <value.icon className="size-4.5" />
                </span>
                <h3 className="mt-4 text-[0.9rem] font-bold text-ink">{value.title}</h3>
                <p className="mt-1.5 text-[0.72rem] leading-relaxed text-ink-soft">{value.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-12 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div>
            <p className="eyebrow">La nostra storia</p>
            <h2 className="mt-2 text-balance font-display text-[2rem] leading-[1.03] tracking-[-0.03em] sm:text-[2.7rem]">
              Una casa,<br />
              <span className="italic text-brand-600">delle stagioni.</span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-ink-soft">
              Abbiamo imparato il mestiere sul campo, a contatto con le segherie, i corrieri e
              i clienti. Ogni anno ci ha resi più esigenti sulla qualità della legna e sulla
              chiarezza del servizio.
            </p>
            <div className="relative mt-7 aspect-[4/3] overflow-hidden rounded-2xl border border-sand shadow-card">
              <Image
                src="/images/ambiance.jpg"
                alt="Atmosfera accogliente attorno a un fuoco di legna"
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
              />
            </div>
          </div>

          <ol className="relative space-y-6 before:absolute before:bottom-4 before:left-[1.15rem] before:top-4 before:w-px before:bg-sand">
            {timeline.map((item) => (
              <li key={item.year} className="relative flex gap-4">
                <span className="relative z-10 grid size-10 shrink-0 place-items-center rounded-full border border-sand bg-white text-[0.62rem] font-extrabold text-brand-700 shadow-sm">
                  {item.year}
                </span>
                <div className="rounded-2xl border border-sand bg-white p-4 shadow-card">
                  <h3 className="text-[0.9rem] font-bold text-ink">{item.title}</h3>
                  <p className="mt-1 text-[0.74rem] leading-relaxed text-ink-soft">{item.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-y border-sand bg-cream/45">
        <div className="container-page grid gap-8 py-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-14 lg:py-16">
          <div>
            <p className="eyebrow">Il nostro metodo</p>
            <h2 className="mt-2 text-balance font-display text-[1.95rem] leading-[1.03] tracking-[-0.03em] sm:text-[2.5rem]">
              Dal tronco alla tua fiammata.
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-ink-soft">
              Niente di magico, molta metodo. La legna non si forza: si prepara.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                { icon: BadgeCheck, title: "Selezione", text: "Essenza, calibro e provenienza verificati all'acquisto." },
                { icon: Leaf, title: "Stagionatura", text: "Almeno 12 mesi all'aria aperta, sotto una tettoia ventilata." },
                { icon: ShieldCheck, title: "Controllo", text: "Umidità e pulizia misurate prima di ogni lotto." },
                { icon: Sparkles, title: "Consegna", text: "Imballaggio pulito e chiamata prima della partenza." },
              ].map((item) => (
                <div key={item.title} className="flex gap-3 rounded-xl border border-sand bg-white p-3.5">
                  <item.icon className="mt-0.5 size-4 shrink-0 text-brand-600" />
                  <div>
                    <p className="text-[0.76rem] font-bold text-ink">{item.title}</p>
                    <p className="mt-0.5 text-[0.66rem] leading-relaxed text-ink-muted">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative aspect-[4/3] overflow-hidden rounded-[1.8rem] border border-sand shadow-soft">
            <Image
              src="/images/detail-buches.jpg"
              alt="Legna da ardere accatastata, pronta per la consegna"
              fill
              sizes="(max-width: 1024px) 100vw, 48vw"
              className="object-cover"
            />
            <div className="absolute inset-x-4 bottom-4 rounded-xl border border-white/30 bg-white/90 p-3.5 backdrop-blur">
              <p className="flex items-center gap-2 text-[0.72rem] font-bold text-ink">
                <Flame className="size-4 text-brand-600" />
                « Una legna secca è il 30% di calore in più. »
              </p>
              <p className="mt-1 text-[0.62rem] text-ink-muted">
                Il detto di casa, ripetuto a ogni consegna.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-12 lg:py-16">
        <div className="relative overflow-hidden rounded-[2rem] bg-ink px-6 py-9 text-white sm:px-10 sm:py-12">
          <div className="grain pointer-events-none absolute inset-0 opacity-30" />
          <div className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-brand-600/20 blur-3xl" />
          <div className="relative grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div>
              <p className="eyebrow !text-brand-300">Conosciamoci</p>
              <h2 className="mt-2 max-w-xl text-balance font-display text-[2rem] leading-[1.03] tracking-[-0.03em] sm:text-[2.7rem]">
                Una domanda prima di ordinare?
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-stone-300">
                Dicci come riscaldi e ti diremo quale legna scegliere. Chiamata,
                WhatsApp o visita in laboratorio.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 lg:justify-end">
              <Link href="/contact" className="btn-primary !px-5 !py-3">
                Contattaci
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/livraison"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10"
              >
                <Truck className="size-4 text-brand-300" />
                Zone di consegna
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
