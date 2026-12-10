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
      el.style.display = "none";
      el.style.visibility = "hidden";
    });
  });
}

export function GoogleTranslate() {
  useEffect(() => {
    const locale = ensureDefaultItalian();
    if (!locale || locale === "fr") return;

    // First visit: cookie just set but Google Translate needs a full reload to apply it reliably.
    const bootKey = "bf_gt_booted";
    const alreadyTranslated =
      document.documentElement.classList.contains("translated-ltr") ||
      document.documentElement.classList.contains("translated-rtl");
    if (!sessionStorage.getItem(bootKey) && !alreadyTranslated) {
      sessionStorage.setItem(bootKey, "1");
      window.location.reload();
      return;
    }
    sessionStorage.setItem(bootKey, "1");

    const w = window as GoogleTranslateWindow;

    const boot = () => {
      if (!w.google?.translate?.TranslateElement) return;
      const mount = document.getElementById(ELEMENT_ID);
      if (!mount || mount.childElementCount > 0) return;
      new w.google.translate.TranslateElement(
        {
          pageLanguage: "fr",
          includedLanguages: "fr,en,it,pt,de,es,nl,zh-CN,ru,ar,he",
          autoDisplay: false,
        },
        ELEMENT_ID,
      );
      // Nudge translation when combo is present but page not translated yet.
      window.setTimeout(() => {
        const combo = document.querySelector<HTMLSelectElement>(".goog-te-combo");
        if (combo && combo.value && !alreadyTranslated) {
          combo.dispatchEvent(new Event("change"));
        }
      }, 800);
    };

    w.googleTranslateElementInit = () => {
      boot();
      const observer = new MutationObserver(hideGoogleBar);
      observer.observe(document.documentElement, { childList: true, subtree: true });
      hideGoogleBar();
      window.setTimeout(hideGoogleBar, 250);
      window.setTimeout(hideGoogleBar, 1200);
      window.setTimeout(() => observer.disconnect(), 4000);
    };

    if (!document.getElementById(ELEMENT_ID)) {
      const host = document.createElement("div");
      host.id = ELEMENT_ID;
      host.style.position = "absolute";
      host.style.left = "-9999px";
      host.style.width = "1px";
      host.style.height = "1px";
      host.style.overflow = "hidden";
      document.body.appendChild(host);
    }

    hideGoogleBar();

    if (w.google?.translate?.TranslateElement) {
      boot();
      return;
    }

    const existing = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener("load", boot, { once: true });
      return;
    }

    const script = document.createElement("script");
    script.id = SCRIPT_ID;
    script.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
    script.async = true;
    document.body.appendChild(script);

    return () => {
      script.remove();
      delete w.googleTranslateElementInit;
    };
  }, []);

  return null;
}
