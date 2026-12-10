import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight, ExternalLink, ImageIcon, Type } from "lucide-react";

export const metadata: Metadata = {
  title: "Crédits & remerciements",
  description:
    "Crédits photographiques, polices et licences utilisées pour la boutique Bois & Flamme.",
};

const pexels = [
  { id: "10759626", label: "Réserve de bois et poêle", file: "/images/hero.jpg" },
  { id: "11664583", label: "Intérieur chaleureux", file: "/images/hero-alt.jpg" },
  { id: "5551175", label: "Flambée de cheminée", file: "/images/promo.jpg" },
  { id: "6832351", label: "Ambiance feu de bois", file: "/images/ambiance.jpg" },
  { id: "9952631", label: "Détail de bûches", file: "/images/detail-buches.jpg" },
  { id: "5551173", label: "Feu vif", file: "/images/detail-feu.jpg" },
  { id: "8914490", label: "Cendres et braises", file: "/images/detail-cendre.jpg" },
  { id: "11483251", label: "Granulés de bois", file: "/images/detail-pellets.jpg" },
  { id: "5803416", label: "Bûches de hêtre", file: "/images/product-buches-hetre.jpg" },
  { id: "19757403", label: "Granulés premium", file: "/images/product-granules.jpg" },
  { id: "266455", label: "Charbon de bois", file: "/images/product-charbon-25.jpg" },
  { id: "8021316", label: "Charbon en sac", file: "/images/product-charbon.jpg" },
  { id: "34176198", label: "Allume-feu naturels", file: "/images/product-allume-feu.jpg" },
  { id: "8721217", label: "Poêle à bois", file: "/images/product-poele.jpg" },
  { id: "4148362", label: "Bûches de chêne", file: "/images/product-buches-chene.jpg" },
  { id: "10004391", label: "Bois de teck", file: "/images/product-buches-teck.jpg" },
  { id: "7883964", label: "Eucalyptus", file: "/images/product-eucalyptus.jpg" },
  { id: "1998499", label: "Hache fendoir", file: "/images/product-hache.jpg" },
  { id: "8951846", label: "Poêle vintage", file: "/images/product-poele-vintage.jpg" },
  { id: "5582212", label: "Bois d’allumage", file: "/images/product-allumage.jpg" },
];

export default function CreditsPage() {
  return (
    <>
      <div className="border-b border-sand bg-cream/35">
        <div className="container-page flex items-center gap-1.5 py-4 text-[0.68rem] font-medium text-ink-muted">
          <Link href="/" className="transition hover:text-brand-700">
            Accueil
          </Link>
          <ChevronRight className="size-3" />
          <span className="text-ink">Crédits</span>
        </div>
      </div>

      <section className="container-page py-9 lg:py-12">
        <div className="max-w-3xl">
          <p className="eyebrow">Derrière les images</p>
          <h1 className="mt-3 text-balance font-display text-[2.5rem] leading-[0.99] tracking-[-0.04em] sm:text-[3.3rem]">
            Crédits &
            <span className="italic text-brand-600"> remerciements.</span>
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-ink-soft">
            Les photographies de la boutique proviennent de banques d’images libres. Merci aux
            photographes et aux projets qui les rendent disponibles. Les images sont recadrées pour
            l’affichage, sans altérer leur sens.
          </p>
        </div>

        <div className="mt-8 rounded-2xl border border-sand bg-white p-5 shadow-card sm:p-6">
          <div className="flex items-center gap-2">
            <ImageIcon className="size-4 text-brand-600" />
            <h2 className="text-[0.9rem] font-bold text-ink">Wikimedia Commons</h2>
          </div>
          <div className="mt-4 grid gap-5 sm:grid-cols-[10rem_1fr] sm:items-center">
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-sand bg-cream">
              <Image
                src="/images/product-buches-compressees.jpg"
                alt="Bûches compressées issues de biomasse"
                fill
                sizes="160px"
                className="object-cover"
              />
            </div>
            <div>
              <p className="text-[0.82rem] font-bold text-ink">
                Compressed wood briquettes from bush biomass Namibia
              </p>
              <p className="mt-1 text-[0.72rem] leading-relaxed text-ink-soft">
                Auteur : Deutsche Gesellschaft für Internationale Zusammenarbeit (GIZ) — Bush
                Control and Biomass Utilisation Project.
              </p>
              <p className="mt-1.5 text-[0.68rem] text-ink-muted">
                Licence{" "}
                <a
                  href="https://creativecommons.org/licenses/by-sa/4.0/"
                  target="_blank"
                  rel="noreferrer"
                  className="font-bold text-brand-700 underline"
                >
                  CC BY-SA 4.0
                </a>
                . Image recadrée pour la fiche produit.
              </p>
              <a
                href="https://commons.wikimedia.org/wiki/File:Compressed_wood_briquettes_from_bush_biomass_Namibia.jpg"
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 text-[0.72rem] font-bold text-brand-700 transition hover:text-brand-800"
              >
                Voir le fichier original
                <ExternalLink className="size-3" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-[1.6rem] leading-tight text-ink">Pexels</h2>
              <p className="mt-1 text-[0.72rem] text-ink-soft">
                Utilisées selon la licence Pexels, qui autorise l’usage commercial.
              </p>
            </div>
            <a
              href="https://www.pexels.com/license/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-[0.72rem] font-bold text-brand-700 transition hover:text-brand-800"
            >
              Lire la licence
              <ExternalLink className="size-3" />
            </a>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {pexels.map((photo) => (
              <a
                key={`${photo.id}-${photo.file}`}
                href={`https://www.pexels.com/photo/${photo.id}/`}
                target="_blank"
                rel="noreferrer"
                className="group overflow-hidden rounded-xl border border-sand bg-white transition hover:border-brand-300 hover:shadow-sm"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-cream">
                  <Image
                    src={photo.file}
                    alt={photo.label}
                    fill
                    sizes="(max-width: 640px) 100vw, 25vw"
                    className="object-cover transition duration-500 group-hover:scale-[1.04]"
                  />
                </div>
                <div className="flex items-center justify-between gap-2 px-3 py-2.5">
                  <span className="text-[0.66rem] font-semibold text-ink">{photo.label}</span>
                  <span className="text-[0.58rem] font-bold text-ink-muted">#{photo.id}</span>
                </div>
              </a>
            ))}
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-sand bg-white p-5 shadow-card">
            <div className="flex items-center gap-2">
              <Type className="size-4 text-brand-600" />
              <h2 className="text-[0.85rem] font-bold text-ink">Polices</h2>
            </div>
            <ul className="mt-3 space-y-2 text-[0.72rem] leading-relaxed text-ink-soft">
              <li>
                <strong className="text-ink">Fraunces</strong> — Undercase Type, SIL Open Font
                License 1.1.
              </li>
              <li>
                <strong className="text-ink">Manrope</strong> — Mikhail Sharanda, SIL Open Font
                License 1.1.
              </li>
            </ul>
            <p className="mt-3 text-[0.66rem] text-ink-muted">
              Chargées et auto-hébergées via <code className="rounded bg-ivory px-1 py-0.5">next/font/google</code>.
            </p>
          </div>

          <div className="rounded-2xl border border-sand bg-white p-5 shadow-card">
            <h2 className="text-[0.85rem] font-bold text-ink">Icônes & logiciels</h2>
            <p className="mt-2.5 text-[0.72rem] leading-relaxed text-ink-soft">
              Icônes <strong className="text-ink">Lucide</strong> (licence ISC). Site construit avec
              Next.js, React, Tailwind CSS, MySQL/MariaDB, <code className="rounded bg-ivory px-1 py-0.5">mysql2</code>,{" "}
              <code className="rounded bg-ivory px-1 py-0.5">jose</code>,{" "}
              <code className="rounded bg-ivory px-1 py-0.5">bcryptjs</code> et{" "}
              <code className="rounded bg-ivory px-1 py-0.5">zod</code>.
            </p>
            <p className="mt-3 text-[0.66rem] text-ink-muted">
              Les marques et noms cités appartiennent à leurs propriétaires respectifs.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
