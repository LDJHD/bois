"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Globe2 } from "lucide-react";
import { cn } from "@/lib/utils";

export const LANGUAGES = [
  { code: "it", label: "Italiano", short: "IT" },
  { code: "fr", label: "Français", short: "FR" },
  { code: "en", label: "English", short: "EN" },
  { code: "pt", label: "Português", short: "PT" },
  { code: "de", label: "Deutsch", short: "DE" },
  { code: "es", label: "Español", short: "ES" },
  { code: "nl", label: "Nederlands", short: "NL" },
  { code: "zh-CN", label: "中文", short: "中文" },
  { code: "ru", label: "Русский", short: "RU" },
  { code: "ar", label: "العربية", short: "AR" },
  { code: "he", label: "עברית", short: "HE" },
] as const;

type Locale = (typeof LANGUAGES)[number]["code"];

const SUPPORTED = new Set<string>(LANGUAGES.map((language) => language.code));

function normalizeLocale(value: string | undefined | null): Locale {
  if (!value) return "it";
  const lower = value.toLowerCase();
  if (lower === "zh" || lower === "zh-cn" || lower === "zh-hans") return "zh-CN";
  const exact = LANGUAGES.find((language) => language.code.toLowerCase() === lower);
  return exact?.code ?? (SUPPORTED.has(value) ? (value as Locale) : "it");
}

function readLocale(): Locale {
  if (typeof document === "undefined") return "it";
  const match = document.cookie.match(/(?:^|;\s*)googtrans=([^;]+)/);
  const friendly = document.cookie.match(/(?:^|;\s*)bf_locale=([^;]+)/);
  if (match) {
    const raw = decodeURIComponent(match[1]);
    return normalizeLocale(raw.split("/").filter(Boolean).pop());
  }
  if (friendly) return normalizeLocale(decodeURIComponent(friendly[1]));
  return "it";
}

function writeCookie(name: string, value: string, maxAge: number) {
  document.cookie = `${name}=${value}; path=/; max-age=${maxAge}; samesite=lax`;
}

function clearCookie(name: string) {
  document.cookie = `${name}=; max-age=0; path=/`;
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
}

function Flag({ code, className }: { code: Locale; className?: string }) {
  const common = {
    viewBox: "0 0 21 14",
    className: cn("h-3.5 w-5 shrink-0 overflow-hidden rounded-[3px] shadow-sm ring-1 ring-black/10", className),
    "aria-hidden": "true" as const,
  };

  switch (code) {
    case "fr":
      return (
        <svg {...common}>
          <rect width="21" height="14" fill="#fff" />
          <rect width="7" height="14" fill="#0055A4" />
          <rect x="14" width="7" height="14" fill="#EF4135" />
        </svg>
      );
    case "en":
      return (
        <svg {...common}>
          <rect width="21" height="14" fill="#012169" />
          <path d="M0 0 21 14M21 0 0 14" stroke="#fff" strokeWidth="3.2" />
          <path d="M0 0 21 14M21 0 0 14" stroke="#C8102E" strokeWidth="1.5" />
          <path d="M10.5 0v14M0 7h21" stroke="#fff" strokeWidth="4.8" />
          <path d="M10.5 0v14M0 7h21" stroke="#C8102E" strokeWidth="2.8" />
        </svg>
      );
    case "it":
      return (
        <svg {...common}>
          <rect width="21" height="14" fill="#fff" />
          <rect width="7" height="14" fill="#009246" />
          <rect x="14" width="7" height="14" fill="#CE2B37" />
        </svg>
      );
    case "pt":
      return (
        <svg {...common}>
          <rect width="21" height="14" fill="#046A38" />
          <rect width="8.4" height="14" fill="#DA291C" />
          <circle cx="8.4" cy="7" r="4.5" fill="#FFD100" />
          <circle cx="8.4" cy="7" r="2.9" fill="#DA291C" />
          <rect x="7.8" y="4.9" width="1.2" height="4.2" rx="0.6" fill="#fff" />
        </svg>
      );
    case "de":
      return (
        <svg {...common}>
          <rect width="21" height="4.67" fill="#111" />
          <rect y="4.67" width="21" height="4.67" fill="#DD0000" />
          <rect y="9.34" width="21" height="4.66" fill="#FFCE00" />
        </svg>
      );
    case "es":
      return (
        <svg {...common}>
          <rect width="21" height="14" fill="#AA151B" />
          <rect y="3.5" width="21" height="7" fill="#F1BF00" />
        </svg>
      );
    case "nl":
      return (
        <svg {...common}>
          <rect width="21" height="4.67" fill="#AE1C28" />
          <rect y="4.67" width="21" height="4.67" fill="#fff" />
          <rect y="9.34" width="21" height="4.66" fill="#21468B" />
        </svg>
      );
    case "zh-CN":
      return (
        <svg {...common}>
          <rect width="21" height="14" fill="#DE2910" />
          <path d="m4 2 .8 1.7 1.8.2-1.3 1.2.4 1.8L4 6l-1.7.9.4-1.8-1.3-1.2 1.8-.2Z" fill="#FFDE00" />
          <circle cx="8.2" cy="2.3" r="0.55" fill="#FFDE00" />
          <circle cx="9.7" cy="3.7" r="0.55" fill="#FFDE00" />
          <circle cx="9.7" cy="5.7" r="0.55" fill="#FFDE00" />
          <circle cx="8.2" cy="7.1" r="0.55" fill="#FFDE00" />
        </svg>
      );
    case "ru":
      return (
        <svg {...common}>
          <rect width="21" height="14" fill="#fff" />
          <rect y="4.67" width="21" height="4.67" fill="#0039A6" />
          <rect y="9.34" width="21" height="4.66" fill="#D52B1E" />
        </svg>
      );
    case "ar":
      return (
        <svg {...common}>
          <rect width="21" height="14" fill="#165D31" />
          <path
            d="M12.2 4.2a2.8 2.8 0 1 0 0 5.6 2.2 2.2 0 1 1 0-5.6Z"
            fill="#fff"
          />
          <path d="m14.3 6.2.7.5-.3.8-.7-.5-.7.5.3-.8-.7-.5h.9l.2-.8.3.8Z" fill="#fff" />
        </svg>
      );
    case "he":
      return (
        <svg {...common}>
          <rect width="21" height="14" fill="#fff" />
          <rect y="1.5" width="21" height="2" fill="#0038B8" />
          <rect y="10.5" width="21" height="2" fill="#0038B8" />
          <path
            d="m10.5 4.2 2.2 3.8h-4.4l2.2-3.8Zm0 5.6-2.2-3.8h4.4l-2.2 3.8Z"
            fill="none"
            stroke="#0038B8"
            strokeWidth=".7"
          />
        </svg>
      );
  }
}

export function LanguageSwitcher({
  className,
  tone = "light",
  showLabel = false,
  align = "right",
}: {
  className?: string;
  tone?: "light" | "dark";
  showLabel?: boolean;
  align?: "left" | "right";
}) {
  const [locale, setLocale] = useState<Locale>("it");
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // La langue est stockée dans un cookie : lecture après montage pour éviter un mismatch d’hydratation.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLocale(readLocale());
  }, []);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function change(next: Locale) {
    if (next === "fr") {
      clearCookie("googtrans");
    } else {
      writeCookie("googtrans", `/fr/${next}`, 31536000);
    }
    writeCookie("bf_locale", next, 31536000);
    window.location.reload();
  }

  const current = LANGUAGES.find((language) => language.code === locale) ?? LANGUAGES[0];
  const labels: Record<Locale, { choose: string; title: string; note: string; aria: string }> = {
    it: { choose: "Scegli una lingua", title: "Traduci la pagina", note: "Traduzione automatica · la scelta viene memorizzata.", aria: "Lingue disponibili" },
    fr: { choose: "Choisir une langue", title: "Traduire la page", note: "Traduction automatique · le choix est mémorisé.", aria: "Langues disponibles" },
    en: { choose: "Choose a language", title: "Translate this page", note: "Automatic translation · your choice is saved.", aria: "Available languages" },
    pt: { choose: "Escolher um idioma", title: "Traduzir a página", note: "Tradução automática · a escolha é memorizada.", aria: "Idiomas disponíveis" },
    de: { choose: "Sprache wählen", title: "Seite übersetzen", note: "Automatische Übersetzung · Ihre Auswahl wird gespeichert.", aria: "Verfügbare Sprachen" },
    es: { choose: "Elegir un idioma", title: "Traducir la página", note: "Traducción automática · tu elección se guarda.", aria: "Idiomas disponibles" },
    nl: { choose: "Kies een taal", title: "Pagina vertalen", note: "Automatische vertaling · uw keuze wordt onthouden.", aria: "Beschikbare talen" },
    "zh-CN": { choose: "选择语言", title: "翻译此页面", note: "自动翻译 · 将记住您的选择。", aria: "可用语言" },
    ru: { choose: "Выберите язык", title: "Перевести страницу", note: "Автоматический перевод · выбор сохраняется.", aria: "Доступные языки" },
    ar: { choose: "اختر لغة", title: "ترجمة الصفحة", note: "ترجمة تلقائية · سيتم حفظ اختيارك.", aria: "اللغات المتاحة" },
    he: { choose: "בחר שפה", title: "תרגם את הדף", note: "תרגום אוטומטי · הבחירה נשמרת.", aria: "שפות זמינות" },
  };
  const ui = labels[locale] ?? labels.it;

  return (
    <div ref={rootRef} className={cn("notranslate relative", className)} translate="no">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${current.label}. ${ui.choose}`}
        className={cn(
          "inline-flex w-full items-center gap-2 rounded-full border px-2.5 py-1.5 text-[0.68rem] font-bold transition",
          tone === "dark"
            ? "border-white/20 bg-white/5 text-stone-200 hover:border-white/35 hover:text-white"
            : "border-sand bg-white/85 text-ink-soft hover:border-brand-300 hover:text-ink",
        )}
      >
        <Globe2 className={cn("size-3.5 shrink-0", tone === "dark" ? "text-brand-400" : "text-brand-600")} />
        <Flag code={locale} />
        <span className={cn("whitespace-nowrap", showLabel ? "inline" : "hidden sm:inline")}>
          {showLabel ? current.label : current.short}
        </span>
        <ChevronDown className={cn("size-3 shrink-0 transition", open ? "rotate-180" : "")} />
      </button>

      {open ? (
        <div
          role="listbox"
          aria-label={ui.aria}
          className={cn(
            "absolute z-[90] mt-2 w-56 overflow-hidden rounded-2xl border border-sand bg-white p-1.5 shadow-[0_24px_60px_-18px_rgba(27,25,23,0.35)]",
            align === "right" ? "right-0" : "left-0",
          )}
        >
          <p className="px-2.5 pb-1.5 pt-1 text-[0.58rem] font-bold uppercase tracking-[0.16em] text-ink-muted">
            {ui.title}
          </p>
          {LANGUAGES.map((language) => {
            const active = language.code === locale;
            return (
              <button
                key={language.code}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => change(language.code)}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[0.78rem] font-semibold transition",
                  active ? "bg-brand-50 text-brand-900" : "text-ink-soft hover:bg-ivory hover:text-ink",
                )}
              >
                <Flag code={language.code} />
                <span className="min-w-0 flex-1 truncate">{language.label}</span>
                {active ? <Check className="size-3.5 shrink-0 text-brand-600" strokeWidth={3} /> : null}
              </button>
            );
          })}
          <p className="mt-1 border-t border-sand/70 px-2.5 pb-1 pt-2 text-[0.56rem] leading-relaxed text-ink-muted">
            {ui.note}
          </p>
        </div>
      ) : null}
    </div>
  );
}
