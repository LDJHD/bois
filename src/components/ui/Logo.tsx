"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const NAMES: Record<string, { a: string; mid: string; b: string; tagline: string; aria: string }> = {
  it: { a: "Legna", mid: "&", b: "Fiamma", tagline: "La casa del fuoco · Europa", aria: "Legna & Fiamma - home" },
  fr: { a: "Bois", mid: "&", b: "Flamme", tagline: "La maison du feu · Europe", aria: "Bois & Flamme - accueil" },
  en: { a: "Wood", mid: "&", b: "Flame", tagline: "The home of fire · Europe", aria: "Wood & Flame - home" },
  de: { a: "Holz", mid: "&", b: "Flamme", tagline: "Das Haus des Feuers · Europa", aria: "Holz & Flamme - Startseite" },
  es: { a: "Leña", mid: "&", b: "Llama", tagline: "La casa del fuego · Europa", aria: "Leña & Llama - inicio" },
  pt: { a: "Lenha", mid: "&", b: "Chama", tagline: "A casa do fogo · Europa", aria: "Lenha & Chama - início" },
  nl: { a: "Hout", mid: "&", b: "Vlam", tagline: "Het huis van vuur · Europa", aria: "Hout & Vlam - home" },
  "zh-CN": { a: "木", mid: "&", b: "焰", tagline: "火之居 · 欧洲", aria: "Wood & Flame - home" },
  ru: { a: "Дрова", mid: "&", b: "Пламя", tagline: "Дом огня · Европа", aria: "Wood & Flame - home" },
  ar: { a: "خشب", mid: "&", b: "لهب", tagline: "بيت النار · أوروبا", aria: "Wood & Flame - home" },
};

function readLocale(): string {
  if (typeof document === "undefined") return "it";
  const m = document.cookie.match(/(?:^|; )bf_locale=([^;]+)/);
  const fromCookie = m ? decodeURIComponent(m[1]) : "";
  const v = (fromCookie || localStorage.getItem("bf_locale") || "it").trim();
  return v || "it";
}

export function Logo({ light = false, className }: { light?: boolean; className?: string }) {
  const [locale, setLocale] = useState("it");

  useEffect(() => {
    const sync = () => setLocale(readLocale());
    sync();
    window.addEventListener("bf:locale", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("bf:locale", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const n = NAMES[locale] || NAMES.it;

  return (
    <Link
      href="/"
      className={cn("group inline-flex items-center gap-2.5", className)}
      aria-label={n.aria}
    >
      <span className="relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-[12px] bg-ink shadow-[0_8px_24px_-10px_rgba(234,88,12,0.9)] transition-transform duration-300 group-hover:-rotate-3 sm:size-11 sm:rounded-[14px]">
        <svg viewBox="0 0 40 40" className="size-7 sm:size-8" aria-hidden="true">
          <defs>
            <linearGradient id="logo-flame-gradient" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#fb923c" />
              <stop offset="1" stopColor="#c2410c" />
            </linearGradient>
          </defs>
          <path
            d="M20 4c.6 5.5-5.4 6.8-5.4 13.6 0 4.9 3.5 8.4 8.4 8.4 5.5 0 8.9-3.6 8.9-9 0-4.3-2.1-7.6-4.9-10.3.7 3.5-1.4 5.5-2.8 6.2.7-3.4-1.4-6.2-4.2-8.9Z"
            fill="url(#logo-flame-gradient)"
          />
          <path
            d="M20 16.5c.4 2.8-2.8 3.5-2.8 6.9 0 2.4 1.7 4.1 4.1 4.1 2.7 0 4.5-1.7 4.5-4.5 0-2-1-3.8-2.4-5.2.3 1.7-.7 2.8-1.4 3.1.4-1.7-.7-3.4-2-4.4Z"
            fill="#fff7ed"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-display text-[1rem] font-semibold tracking-[-0.035em] sm:text-[1.38rem]",
            light ? "text-white" : "text-ink",
          )}
        >
          {n.a} <span className="text-brand-600">{n.mid}</span> {n.b}
        </span>
        <span
          className={cn(
            "mt-1 hidden text-[0.54rem] font-bold uppercase tracking-[0.28em] sm:block",
            light ? "text-stone-400" : "text-ink-muted",
          )}
        >
          {n.tagline}
        </span>
      </span>
    </Link>
  );
}
