import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ChevronRight,
  CreditCard,
  Flame,
  HelpCircle,
  MessageCircle,
  PackageCheck,
  Phone,
  Plus,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { SITE } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Domande frequenti",
  description:
    "Tutte le risposte su ordine, pagamento online, consegna, stagionatura della legna e resi da Legna & Fiamma in Europa.",
};

const groups = [
  {
    id: "commande",
    icon: PackageCheck,
    title: "Ordinare",
    items: [
      {
        q: "Serve creare un account per ordinare?",
        a: "No. Scegli i prodotti, inserisci i tuoi dati e conferma. Il riferimento dell'ordine è sufficiente per seguire la consegna dalla pagina Tracciamento. Nessuna password da ricordare.",
      },
      {
        q: "Come posso seguire il mio ordine?",
        a: "Vai alla pagina « Traccia il mio ordine » e inserisci il riferimento che inizia con BF-, ricevuto alla conferma. Vedrai lo stato, il pagamento e gli articoli. Puoi anche scriverci su WhatsApp indicando il tuo numero di telefono.",
      },
      {
        q: "Posso modificare o annullare il mio ordine?",
        a: "Sì, finché l'ordine non è in consegna. Contattaci al più presto per telefono o WhatsApp indicando il riferimento. Se l'ordine è già pagato, procediamo con un rimborso o un credito secondo la tua scelta.",
      },
      {
        q: "Posso ordinare anche se non vivo in una grande città?",
        a: "Sì. Consegniamo in Italia, Francia, Belgio, Svizzera e in tutta Europa. Scegli la tua città nella fase di consegna: tariffa e tempi si aggiornano automaticamente. Per zone molto lontane ti chiamiamo per organizzare il trasporto.",
      },
    ],
  },
  {
    id: "paiement",
    icon: CreditCard,
    title: "Pagamento",
    items: [
      {
        q: "Quali metodi di pagamento accettate?",
        a: "Carta di credito (Visa/Mastercard), PayPal o bonifico bancario. Il pagamento online viene verificato lato server prima della conferma dell'ordine.",
      },
      {
        q: "Il pagamento online è sicuro?",
        a: "Sì. Passi da un modulo di pagamento sicuro: non vediamo mai le tue credenziali bancarie. Dopo il pagamento il nostro server verifica direttamente la transazione e confronta l'importo con il totale dell'ordine.",
      },
      {
        q: "Cosa succede se il pagamento non va a buon fine?",
        a: "Il tuo ordine resta registrato in attesa, senza addebito. Puoi riprovare dalla pagina di conferma o dal tracciamento. Le scorte restano riservate per il tempo necessario a completare il pagamento; dopo un periodo ragionevole possiamo liberare la prenotazione.",
      },
      {
        q: "Il sito è in modalità demo?",
        a: "La versione demo utilizza un pagamento simulato: non viene effettuato alcun addebito reale. Il passaggio in produzione avviene configurando le chiavi del gateway di pagamento e la modalità « live » nelle variabili d'ambiente.",
      },
      {
        q: "Quando viene confermato il mio ordine?",
        a: "Il tuo ordine è confermato quando il pagamento online viene validato. Ricevi un riferimento e puoi seguirne l'avanzamento dalla pagina di tracciamento.",
      },
    ],
  },
  {
    id: "livraison",
    icon: Truck,
    title: "Consegna",
    items: [
      {
        q: "Quali sono i tempi di consegna?",
        a: "Parigi viene consegnata in 24–48 ore lavorative. Lione, Marsiglia, Bordeaux e Lille in 48–72 ore. Bruxelles in 2–4 giorni, Ginevra in 3–5 giorni secondo la rete di trasporto. Per le altre città europee calcola 3–5 giorni lavorativi.",
      },
      {
        q: "La consegna è gratuita?",
        a: "Sì, a partire da 490 € di acquisto la consegna è gratuita nelle città servite. Sotto questa soglia la tariffa dipende dalla città ed è sempre mostrata chiaramente prima del pagamento, senza costi nascosti.",
      },
      {
        q: "Chi consegna e come avviene la ricezione?",
        a: "I nostri corrieri passano dopo una chiamata di conferma. Verifica lo stato degli imballaggi e il numero dei colli insieme al corriere. Per i pallet prevedi un accesso per il veicolo e uno spazio di stoccaggio al riparo.",
      },
      {
        q: "E se sono assente al momento della consegna?",
        a: "Il corriere ti chiama prima di presentarsi. Se sei assente concordiamo un nuovo appuntamento, di solito il giorno lavorativo successivo. Per consegne fuori dalla nostra zona abituale possono applicarsi costi di secondo passaggio.",
      },
    ],
  },
  {
    id: "produits",
    icon: Flame,
    title: "Prodotti e legna",
    items: [
      {
        q: "Perché l'umidità della legna è così importante?",
        a: "La legna umida brucia male: scalda meno, fuma di più e sporca la canna fumaria. Le nostre legne sono stagionate almeno 12 mesi all'aria aperta e controllate sotto il 18% di umidità prima di ogni partenza.",
      },
      {
        q: "Quanta legna devo prevedere?",
        a: "Per un uso occasionale (weekend, serate) calcola 1–2 steri a stagione. Per un riscaldamento regolare a stufa, 3–5 steri. Dicci la superficie e l'uso: affiniamo insieme la quantità.",
      },
      {
        q: "Qual è la differenza tra ceppi, pellet e carbone?",
        a: "I ceppi sono ideali per caminetti e stufe a legna. Il pellet offre alto rendimento e combustione molto pulita su stufe dedicate. Il carbone resta perfetto per il barbecue e alcuni usi tradizionali. Ogni scheda prodotto dettaglia gli utilizzi.",
      },
      {
        q: "La legna è trattata o additivata?",
        a: "No. I nostri ceppi sono 100% naturali, senza additivi né leganti. Il pellet è certificato e prodotto con segatura non trattata. Privilegiamo essenze provenienti da segherie e foreste gestite.",
      },
      {
        q: "Come conservo la legna a casa?",
        a: "Tienila al riparo dalla pioggia ma ventilata, sollevata di qualche centimetro da terra. Non appoggiarla a un muro umido. I pallet sono progettati per restare stabili e puliti.",
      },
    ],
  },
  {
    id: "apres-vente",
    icon: ShieldCheck,
    title: "Assistenza post-vendita",
    items: [
      {
        q: "Cosa fare se un prodotto non corrisponde?",
        a: "Contattaci entro 48 ore dalla ricezione con foto e riferimento dell'ordine. Se l'errore è nostro, organizziamo un cambio o un rimborso senza costi. La legna non può essere resa se è stata conservata all'esterno o parzialmente utilizzata.",
      },
      {
        q: "Fate preventivi per professionisti?",
        a: "Sì: ristoranti, hotel, residenze, enti pubblici. Prepariamo preventivi per volumi regolari, con consegne pianificate e fatturazione. Scrivici dal modulo scegliendo « Preventivo professionale / grandi volumi ».",
      },
      {
        q: "Come posso ottenere una fattura?",
        a: "Indica la tua e-mail al momento dell'ordine: la fattura viene inviata dopo il pagamento. Per una fattura intestata a un'azienda con partita IVA, specificalo nelle note o contattaci.",
      },
      {
        q: "Posso visitare il magazzino prima di acquistare?",
        a: "Sì, su appuntamento a Parigi o nel nostro magazzino. Potrai vedere le essenze disponibili, verificare il calibro e porre tutte le tue domande. Chiamaci il giorno prima per assicurarti la disponibilità di un consulente.",
      },
    ],
  },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: groups.flatMap((group) =>
    group.items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  ),
};

export default function FaqPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      <div className="border-b border-sand bg-cream/35">
        <div className="container-page flex items-center gap-1.5 py-4 text-[0.68rem] font-medium text-ink-muted">
          <Link href="/" className="transition hover:text-brand-700">
            Home
          </Link>
          <ChevronRight className="size-3" />
          <span className="text-ink">Domande frequenti</span>
        </div>
      </div>

      <section className="relative overflow-hidden border-b border-sand bg-gradient-to-b from-cream/70 to-ivory">
        <div className="grain pointer-events-none absolute inset-0 opacity-40" />
        <div className="container-page relative py-9 lg:py-14">
          <div className="max-w-3xl">
            <p className="eyebrow">Ti rispondiamo</p>
            <h1 className="mt-3 text-balance font-display text-[2.6rem] leading-[0.98] tracking-[-0.045em] sm:text-[3.5rem]">
              Domande
              <span className="italic text-brand-600"> frequenti.</span>
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-[0.95rem]">
              Ordine, pagamento, consegna, qualità della legna: tutto ciò che devi sapere prima di
              accendere il tuo primo fuoco con noi.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {[
              { href: "#commande", label: "Ordinare" },
              { href: "#paiement", label: "Pagamento" },
              { href: "#livraison", label: "Consegna" },
              { href: "#produits", label: "Prodotti e legna" },
              { href: "#apres-vente", label: "Assistenza" },
            ].map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="rounded-full border border-sand bg-white px-3.5 py-1.5 text-[0.7rem] font-semibold text-ink-soft transition hover:border-brand-300 hover:text-brand-700"
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-9 lg:py-12">
        <div className="grid items-start gap-8 lg:grid-cols-[1fr_19rem] lg:gap-12">
          <div className="space-y-8">
            {groups.map((group) => (
              <section key={group.id} id={group.id} className="scroll-mt-28">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-9 place-items-center rounded-full bg-brand-50 text-brand-700">
                    <group.icon className="size-4" />
                  </span>
                  <h2 className="font-display text-[1.55rem] leading-tight text-ink">{group.title}</h2>
                </div>

                <div className="mt-3 overflow-hidden rounded-2xl border border-sand bg-white shadow-card">
                  {group.items.map((item) => (
                    <details key={item.q} className="group border-sand [&+details]:border-t">
                      <summary className="flex cursor-pointer list-none items-start justify-between gap-4 px-4 py-3.5 transition hover:bg-ivory/60 sm:px-5 [&::-webkit-details-marker]:hidden">
                        <span className="text-[0.8rem] font-bold leading-snug text-ink">
                          {item.q}
                        </span>
                        <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border border-sand text-ink-muted transition group-open:rotate-45 group-open:border-brand-300 group-open:bg-brand-50 group-open:text-brand-700">
                          <Plus className="size-3.5" />
                        </span>
                      </summary>
                      <div className="px-4 pb-4 text-[0.77rem] leading-relaxed text-ink-soft sm:px-5">
                        {item.a}
                      </div>
                    </details>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <aside className="space-y-4 lg:sticky lg:top-[9.5rem]">
            <div className="relative overflow-hidden rounded-2xl bg-ink p-5 text-white">
              <div className="grain pointer-events-none absolute inset-0 opacity-30" />
              <div className="relative">
                <span className="grid size-10 place-items-center rounded-full bg-white/10 text-brand-300">
                  <HelpCircle className="size-5" />
                </span>
                <h2 className="mt-3 font-display text-[1.4rem] leading-tight">
                  La tua domanda non è qui?
                </h2>
                <p className="mt-1.5 text-[0.72rem] leading-relaxed text-stone-400">
                  Scrivici: un consulente ti risponde di solito entro un'ora durante gli
                  orari di apertura.
                </p>
                <div className="mt-4 flex flex-col gap-2">
                  <a
                    href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent("Ciao, ho una domanda su Legna & Fiamma.")}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-primary !py-2.5 text-xs"
                  >
                    <MessageCircle className="size-3.5" />
                    Scrivi su WhatsApp
                  </a>
                  <a href={`tel:${SITE.phoneHref}`} className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-xs font-bold transition hover:bg-white/10">
                    <Phone className="size-3.5" />
                    {SITE.phone}
                  </a>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-sand bg-white p-5 shadow-card">
              <h2 className="text-[0.8rem] font-bold text-ink">Link utili</h2>
              <div className="mt-3 flex flex-col gap-1">
                {[
                  { href: "/suivi", label: "Traccia il mio ordine" },
                  { href: "/livraison", label: "Zone e tempi di consegna" },
                  { href: "/contact", label: "Contattaci" },
                  { href: "/a-propos", label: "La nostra casa" },
                ].map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="flex items-center justify-between rounded-lg px-2.5 py-2 text-[0.74rem] font-semibold text-ink-soft transition hover:bg-ivory hover:text-brand-700"
                  >
                    {link.label}
                    <ArrowRight className="size-3.5" />
                  </Link>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-sand bg-cream/50 p-5">
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-ink-muted">
                Orari
              </p>
              <p className="mt-1.5 font-display text-lg leading-tight text-ink">{SITE.hours}</p>
              <p className="mt-1 text-[0.66rem] text-ink-muted">WhatsApp 7 giorni su 7 · risposta differita la domenica.</p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
