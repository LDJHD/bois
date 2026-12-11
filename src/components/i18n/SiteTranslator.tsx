"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const TRANSLATABLE_LOCALES = new Set([
  "fr",
  "en",
  "pt",
  "de",
  "es",
  "nl",
  "zh-CN",
  "ru",
  "ar",
  "he",
]);

const ATTRIBUTES = ["placeholder", "aria-label", "title", "alt"] as const;
const EXCLUDED_SELECTOR =
  "script, style, noscript, textarea, code, pre, [translate='no'], .notranslate, .goog-te-banner-frame";
const CACHE_PREFIX = "bf_tr_v1_";

type TextMemory = { source: string; applied: string };

const textMemory = new WeakMap<Text, TextMemory>();
const attrMemory = new WeakMap<Element, Map<string, TextMemory>>();
const memoryCache = new Map<string, string>();
const loadedCaches = new Set<string>();

let titleMemory: TextMemory | null = null;

function readLocale(): string {
  if (typeof document === "undefined") return "it";
  const friendly = document.cookie.match(/(?:^|;\s*)bf_locale=([^;]+)/);
  if (friendly) return decodeURIComponent(friendly[1]).toLowerCase();
  const legacy = document.cookie.match(/(?:^|;\s*)googtrans=([^;]+)/);
  if (legacy) {
    const value = decodeURIComponent(legacy[1]).split("/").filter(Boolean).pop();
    return (value || "it").toLowerCase();
  }
  return "it";
}

function normalizeLocale(value: string): string {
  const lower = value.toLowerCase();
  if (lower === "zh" || lower === "zh-cn" || lower === "zh-hans") return "zh-CN";
  return lower;
}

function isExcluded(element: Element | null): boolean {
  let node: Element | null = element;
  while (node) {
    if (node.matches(EXCLUDED_SELECTOR)) return true;
    node = node.parentElement;
  }
  return false;
}

function splitWhitespace(value: string) {
  const leading = value.match(/^\s*/)?.[0] ?? "";
  const trailing = value.match(/\s*$/)?.[0] ?? "";
  const core = value.slice(leading.length, value.length - trailing.length);
  return { leading, core, trailing };
}

function hasLetters(value: string) {
  return /\p{L}/u.test(value);
}

function loadCache(target: string) {
  if (loadedCaches.has(target)) return;
  loadedCaches.add(target);
  try {
    const raw = sessionStorage.getItem(CACHE_PREFIX + target);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    for (const [source, translated] of Object.entries(parsed)) {
      if (typeof translated === "string") {
        memoryCache.set(`${target}:${source}`, translated);
      }
    }
  } catch {
    // Ignore corrupt cache.
  }
}

function persistCache(target: string) {
  try {
    const prefix = `${target}:`;
    const entries: Record<string, string> = {};
    let count = 0;
    for (const [key, value] of memoryCache) {
      if (!key.startsWith(prefix)) continue;
      entries[key.slice(prefix.length)] = value;
      count += 1;
      if (count >= 900) break;
    }
    sessionStorage.setItem(CACHE_PREFIX + target, JSON.stringify(entries));
  } catch {
    // Storage can be full or unavailable.
  }
}

async function translateBatch(target: string, texts: string[]): Promise<void> {
  const CHUNK = 90;
  for (let index = 0; index < texts.length; index += CHUNK) {
    const chunk = texts.slice(index, index + CHUNK);
    try {
      const response = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target, texts: chunk }),
      });
      if (!response.ok) continue;
      const data = (await response.json()) as { translations?: Record<string, unknown> };
      const translations = data.translations ?? {};
      for (const [source, translated] of Object.entries(translations)) {
        if (typeof translated !== "string") continue;
        memoryCache.set(`${target}:${source}`, translated);
      }
    } catch {
      // Network failure: keep original text, retry on a later pass.
    }
  }
  persistCache(target);
}

async function collectAndApply(target: string): Promise<boolean> {
  if (typeof document === "undefined" || !document.body) return false;

  const textItems: Array<{
    node: Text;
    source: string;
    leading: string;
    trailing: string;
  }> = [];
  const attrItems: Array<{
    element: Element;
    attribute: (typeof ATTRIBUTES)[number];
    source: string;
    current: string;
  }> = [];
  const pending = new Set<string>();

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    const parent = node.parentElement;
    if (!parent || isExcluded(parent)) continue;
    const value = node.nodeValue ?? "";
    const { leading, core, trailing } = splitWhitespace(value);
    if (core.length < 2 || !hasLetters(core)) continue;
    const memory = textMemory.get(node);
    if (memory && memory.applied === value) continue;
    textItems.push({ node, source: core, leading, trailing });
    pending.add(core);
  }

  document.body
    .querySelectorAll("[placeholder], [aria-label], [title], [alt]")
    .forEach((element) => {
      if (isExcluded(element)) return;
      for (const attribute of ATTRIBUTES) {
        if (!element.hasAttribute(attribute)) continue;
        const current = element.getAttribute(attribute) ?? "";
        const source = current.trim();
        if (source.length < 2 || !hasLetters(source)) continue;
        const memory = attrMemory.get(element)?.get(attribute);
        if (memory && memory.applied === current) continue;
        attrItems.push({ element, attribute, source, current });
        pending.add(source);
      }
    });

  const title = document.title.trim();
  const titleChanged = !titleMemory || titleMemory.applied !== document.title;
  if (title && hasLetters(title) && titleChanged) pending.add(title);

  if (pending.size === 0) return false;

  const texts = Array.from(pending).filter((text) => !memoryCache.has(`${target}:${text}`));
  if (texts.length > 0) await translateBatch(target, texts);

  for (const item of textItems) {
    const translated = memoryCache.get(`${target}:${item.source}`);
    if (!translated || translated === item.source) continue;
    const value = `${item.leading}${translated}${item.trailing}`;
    item.node.nodeValue = value;
    textMemory.set(item.node, { source: item.source, applied: value });
  }

  for (const item of attrItems) {
    const translated = memoryCache.get(`${target}:${item.source}`);
    if (!translated || translated === item.source) continue;
    item.element.setAttribute(item.attribute, translated);
    const memory = attrMemory.get(item.element) ?? new Map<string, TextMemory>();
    memory.set(item.attribute, { source: item.source, applied: translated });
    attrMemory.set(item.element, memory);
  }

  const translatedTitle = memoryCache.get(`${target}:${title}`);
  if (translatedTitle && translatedTitle !== title) {
    document.title = translatedTitle;
    titleMemory = { source: title, applied: translatedTitle };
  }

  return true;
}

export function SiteTranslator() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === "undefined") return;
    const locale = normalizeLocale(readLocale());
    if (!TRANSLATABLE_LOCALES.has(locale)) return;
    if (pathname.startsWith("/admin")) return;

    loadCache(locale);

    let disposed = false;
    let running = false;
    let queued = false;
    let debounceTimer: number | undefined;

    const run = async () => {
      if (disposed) return;
      if (running) {
        queued = true;
        return;
      }
      running = true;
      try {
        await collectAndApply(locale);
      } finally {
        running = false;
        if (queued && !disposed) {
          queued = false;
          schedule(180);
        }
      }
    };

    const schedule = (delay = 320) => {
      if (disposed) return;
      window.clearTimeout(debounceTimer);
      debounceTimer = window.setTimeout(() => void run(), delay);
    };

    document.documentElement.lang = locale;
    void run();

    const observer = new MutationObserver(() => schedule());
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    const lateOne = window.setTimeout(() => void run(), 900);
    const lateTwo = window.setTimeout(() => void run(), 2200);

    return () => {
      disposed = true;
      observer.disconnect();
      window.clearTimeout(debounceTimer);
      window.clearTimeout(lateOne);
      window.clearTimeout(lateTwo);
    };
  }, [pathname]);

  return null;
}
