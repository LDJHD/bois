"use client";

import { useEffect } from "react";

type GoogleTranslateWindow = Window & {
  googleTranslateElementInit?: () => void;
  google?: {
    translate?: {
      TranslateElement?: new (
        options: Record<string, unknown>,
        elementId: string,
      ) => unknown;
    };
  };
};

const SCRIPT_ID = "bf-google-translate-script";
const ELEMENT_ID = "bf-google-translate-element";

function getSelectedLocale(): string {
  if (typeof document === "undefined") return "it";
  const friendly = document.cookie.match(/(?:^|;\s*)bf_locale=([^;]+)/);
  if (friendly) return decodeURIComponent(friendly[1]).toLowerCase();
  const match = document.cookie.match(/(?:^|;\s*)googtrans=([^;]+)/);
  if (match) {
    const value = decodeURIComponent(match[1]).split("/").filter(Boolean).pop()?.toLowerCase();
    return value || "it";
  }
  return "it";
}

function ensureDefaultItalian() {
  if (typeof document === "undefined") return "it";
  const friendly = document.cookie.match(/(?:^|;\s*)bf_locale=([^;]+)/);
  const trans = document.cookie.match(/(?:^|;\s*)googtrans=([^;]+)/);
  if (!friendly && !trans) {
    document.cookie = `bf_locale=it; path=/; max-age=31536000; samesite=lax`;
    document.cookie = `googtrans=/fr/it; path=/; max-age=31536000; samesite=lax`;
    return "it";
  }
  return getSelectedLocale();
}

function hasTranslatedLocale(): boolean {
  const locale = ensureDefaultItalian();
  return Boolean(locale && locale !== "fr");
}

function hideGoogleBar() {
  document.body.style.top = "0px";
  const selectors = [
    ".goog-te-banner-frame",
    "iframe.goog-te-banner-frame",
    ".goog-te-balloon-frame",
    "#goog-gt-tt",
    ".goog-tooltip",
  ];
  selectors.forEach((selector) => {
    document.querySelectorAll<HTMLElement>(selector).forEach((el) => {
      el.style.setProperty("display", "none", "important");
      el.style.setProperty("visibility", "hidden", "important");
    });
  });
}

/**
 * Charge le moteur de traduction uniquement lorsqu'une langue autre que le
 * français est sélectionnée. Le sélecteur de langue pose le cookie googtrans
 * puis recharge la page : la traduction est ainsi disponible sur tout le site,
 * y compris les pages produit et le tunnel de commande.
 */
export function GoogleTranslate() {
  useEffect(() => {
    if (!hasTranslatedLocale()) return;

    hideGoogleBar();
    const observer = new MutationObserver(() => hideGoogleBar());
    observer.observe(document.documentElement, { childList: true, subtree: true });

    if (document.getElementById(SCRIPT_ID)) return () => observer.disconnect();

    let container = document.getElementById(ELEMENT_ID);
    if (!container) {
      container = document.createElement("div");
      container.id = ELEMENT_ID;
      container.style.display = "none";
      container.setAttribute("aria-hidden", "true");
      document.body.appendChild(container);
    }

    const w = window as GoogleTranslateWindow;
    w.googleTranslateElementInit = () => {
      const TranslateElement = w.google?.translate?.TranslateElement;
      if (!TranslateElement) return;
      new TranslateElement(
        {
          pageLanguage: "fr",
          includedLanguages: "fr,en,it,pt,de,es,nl,zh-CN,ru,ar,he",
          autoDisplay: false,
          multilanguagePage: false,
        },
        ELEMENT_ID,
      );

      const match = document.cookie.match(/(?:^|;\s*)googtrans=([^;]+)/);
      const target = decodeURIComponent(match?.[1] || "")
        .split("/")
        .filter(Boolean)
        .pop();
      if (target && target.toLowerCase() !== "fr") {
        const apply = () => {
          const combo = document.querySelector<HTMLSelectElement>(".goog-te-combo");
          if (!combo) return false;
          if (combo.value !== target) {
            combo.value = target;
            combo.dispatchEvent(new Event("change"));
          }
          hideGoogleBar();
          return true;
        };
        let tries = 0;
        const timer = window.setInterval(() => {
          tries += 1;
          if (apply() || tries > 20) window.clearInterval(timer);
        }, 250);
        apply();
      }

      hideGoogleBar();
    };

    const script = document.createElement("script");
    script.id = SCRIPT_ID;
    script.async = true;
    script.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
    document.body.appendChild(script);

    return () => {
      observer.disconnect();
      if (!window.location.pathname.startsWith("/admin")) return;
      script.remove();
      delete w.googleTranslateElementInit;
    };
  }, []);

  return null;
}
