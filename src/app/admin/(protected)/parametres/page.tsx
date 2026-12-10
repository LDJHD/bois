import type { Metadata } from "next";
import Link from "next/link";
import {
  BadgeCheck,
  CreditCard,
  Database,
  ExternalLink,
  KeyRound,
  MapPin,
  Phone,
  ShieldCheck,
  Store,
  Truck,
} from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { DELIVERY_CITIES, FREE_DELIVERY_THRESHOLD, SITE } from "@/lib/constants";
import { isKkiapayLive } from "@/lib/kkiapay";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Impostazioni",
};

export default async function SettingsPage() {
  const session = await requireAdmin();
  const live = isKkiapayLive();
  const publicKeyConfigured = Boolean(process.env.NEXT_PUBLIC_KKIAPAY_PUBLIC_KEY);
  const privateKeyConfigured = Boolean(process.env.KKIAPAY_PRIVATE_KEY && process.env.KKIAPAY_SECRET_KEY);

  return (
    <div className="space-y-5">
      <div>
        <p className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-brand-700">Configuration</p>
        <h2 className="mt-1 font-display text-[1.9rem] leading-tight text-ink">Impostazioni de la maison</h2>
        <p className="mt-1 max-w-2xl text-[0.78rem] leading-relaxed text-ink-soft">
          Vue d’ensemble de la boutique et de ses intégrations. Les réglages sensibles se modifient
          dans le fichier <code className="rounded bg-ivory px-1.5 py-0.5 text-[0.7rem]">.env.local</code>{" "}
          puis redémarrent le serveur.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-sand bg-white p-5 shadow-card">
          <div className="flex items-center gap-2">
            <Store className="size-4 text-brand-600" />
            <h3 className="text-[0.85rem] font-bold text-ink">Negozio</h3>
          </div>
          <dl className="mt-4 space-y-2.5 text-[0.76rem]">
            {[
              { label: "Nom", value: SITE.name },
              { label: "Slogan", value: SITE.tagline },
              { label: "Adresse", value: SITE.address },
              { label: "Telefono", value: SITE.phone },
              { label: "E-mail", value: SITE.email },
              { label: "Horaires", value: SITE.hours },
            ].map((item) => (
              <div key={item.label} className="flex justify-between gap-4 border-b border-sand/60 pb-2 last:border-0 last:pb-0">
                <dt className="shrink-0 text-ink-muted">{item.label}</dt>
                <dd className="text-right font-semibold text-ink">{item.value}</dd>
              </div>
            ))}
          </dl>
          <Link
            href="/contact"
            target="_blank"
            className="mt-4 inline-flex items-center gap-1.5 text-[0.72rem] font-bold text-brand-700 transition hover:text-brand-800"
          >
            Voir la page contact
            <ExternalLink className="size-3" />
          </Link>
        </section>

        <section className="rounded-2xl border border-sand bg-white p-5 shadow-card">
          <div className="flex items-center gap-2">
            <CreditCard className="size-4 text-brand-600" />
            <h3 className="text-[0.85rem] font-bold text-ink">Paiement en ligne</h3>
          </div>
          <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-ivory px-3.5 py-3">
            <div>
              <p className="text-[0.66rem] text-ink-muted">Mode actif</p>
              <p className="mt-0.5 text-[0.9rem] font-bold text-ink">
                {live ? "Production (live)" : "Démonstration"}
              </p>
            </div>
            <span
              className={`rounded-full px-2.5 py-1 text-[0.58rem] font-bold ring-1 ${
                live
                  ? "bg-forest-50 text-forest-700 ring-forest-500/20"
                  : "bg-amber-50 text-amber-700 ring-amber-200"
              }`}
            >
              {live ? "Réel" : "Simulé"}
            </span>
          </div>
          <ul className="mt-4 space-y-2 text-[0.72rem]">
            <li className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-ink-soft">
                <KeyRound className="size-3.5 text-ink-muted" />
                Clé publique
              </span>
              <Status ok={publicKeyConfigured} />
            </li>
            <li className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-ink-soft">
                <ShieldCheck className="size-3.5 text-ink-muted" />
                Clés serveur
              </span>
              <Status ok={privateKeyConfigured} />
            </li>
            <li className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-ink-soft">
                <BadgeCheck className="size-3.5 text-ink-muted" />
                Vérification montant
              </span>
              <span className="rounded-full bg-forest-50 px-2 py-0.5 text-[0.58rem] font-bold text-forest-700">
                Active
              </span>
            </li>
          </ul>
          <p className="mt-4 rounded-lg bg-ivory px-3 py-2 text-[0.65rem] leading-relaxed text-ink-muted">
            {live
              ? "Les paiements réels sont vérifiés côté serveur avant validation."
              : "Le paiement est simulé. Renseignez les clés du prestataire et passez au mode live pour encaisser réellement."}
          </p>
        </section>

        <section className="rounded-2xl border border-sand bg-white p-5 shadow-card">
          <div className="flex items-center gap-2">
            <Truck className="size-4 text-brand-600" />
            <h3 className="text-[0.85rem] font-bold text-ink">Consegna</h3>
          </div>
          <p className="mt-2 text-[0.7rem] text-ink-muted">
            Offerte da <span className="font-bold text-ink">{formatPrice(FREE_DELIVERY_THRESHOLD)}</span> d’achat.
          </p>
          <ul className="mt-3 divide-y divide-sand/60 text-[0.72rem]">
            {DELIVERY_CITIES.map((city) => (
              <li key={city.name} className="flex items-center justify-between gap-3 py-2">
                <span className="flex items-center gap-2 text-ink-soft">
                  <MapPin className="size-3 text-brand-400" />
                  {city.name}
                </span>
                <span className="text-right">
                  <span className="block font-semibold text-ink">{formatPrice(city.fee)}</span>
                  <span className="block text-[0.58rem] text-ink-muted">{city.eta}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[0.62rem] leading-relaxed text-ink-muted">
            Modifiable dans <code className="rounded bg-ivory px-1 py-0.5">src/lib/constants.ts</code>.
          </p>
        </section>

        <div className="space-y-4">
          <section className="rounded-2xl border border-sand bg-white p-5 shadow-card">
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-brand-600" />
              <h3 className="text-[0.85rem] font-bold text-ink">Compte administrateur</h3>
            </div>
            <div className="mt-3 flex items-center gap-3 rounded-xl bg-ivory px-3.5 py-3">
              <span className="grid size-9 place-items-center rounded-full bg-brand-600 text-[0.65rem] font-extrabold text-white">
                {session.name.slice(0, 2).toUpperCase()}
              </span>
              <div className="min-w-0">
                <p className="truncate text-[0.78rem] font-bold text-ink">{session.name}</p>
                <p className="truncate text-[0.64rem] text-ink-muted">{session.email}</p>
              </div>
              <span className="ml-auto rounded-full bg-white px-2 py-0.5 text-[0.55rem] font-bold uppercase tracking-wide text-brand-700">
                {session.role === "owner" ? "Propriétaire" : "Gestionnaire"}
              </span>
            </div>
            <p className="mt-3 text-[0.65rem] leading-relaxed text-ink-muted">
              Session signée JWT stockée dans un cookie HTTP-only. Le mot de passe est haché avec
              bcrypt. Changez le mot de passe et <code className="rounded bg-ivory px-1 py-0.5">AUTH_SECRET</code>{" "}
              avant la mise en production.
            </p>
          </section>

          <section className="rounded-2xl border border-sand bg-white p-5 shadow-card">
            <div className="flex items-center gap-2">
              <Database className="size-4 text-brand-600" />
              <h3 className="text-[0.85rem] font-bold text-ink">Environnement</h3>
            </div>
            <dl className="mt-3 space-y-2 text-[0.7rem]">
              {[
                { label: "Base de données", value: `${process.env.DB_NAME || "bois_flamme"} · ${process.env.DB_HOST || "127.0.0.1"}:${process.env.DB_PORT || "3306"}` },
                { label: "URL publique", value: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000" },
                { label: "Uploads", value: "public/images/uploads" },
              ].map((item) => (
                <div key={item.label} className="flex justify-between gap-4 border-b border-sand/60 pb-2 last:border-0 last:pb-0">
                  <dt className="shrink-0 text-ink-muted">{item.label}</dt>
                  <dd className="break-all text-right font-semibold text-ink">{item.value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-3 flex items-center gap-2 rounded-lg bg-forest-50 px-3 py-2 text-[0.65rem] font-semibold text-forest-700">
              <Phone className="size-3.5" />
              Assistenza clienti : {SITE.phone}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function Status({ ok }: { ok: boolean }) {
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-[0.58rem] font-bold ${
        ok ? "bg-forest-50 text-forest-700" : "bg-amber-50 text-amber-700"
      }`}
    >
      {ok ? "Configurée" : "Non configurée"}
    </span>
  );
}
