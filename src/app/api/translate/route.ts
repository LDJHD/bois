import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { dbQuery } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_TARGETS = new Set([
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

const SOURCE = "it";
const MAX_TEXTS = 200;
const MAX_TEXT_LENGTH = 1200;
const MAX_TOTAL_LENGTH = 24000;
const CHUNK_SIZE = 50;
const CHUNK_CHARS = 3000;
const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36";

function sha256(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

function toPlainString(value: unknown): string {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) {
    const parts = value.map((item) => toPlainString(item)).filter(Boolean);
    return parts.join("");
  }
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    if (typeof record.translatedText === "string") return record.translatedText;
    if (typeof record.translation === "string") return record.translation;
    if (typeof record.text === "string") return record.text;
  }
  return "";
}

async function translateChunk(chunk: string[], target: string): Promise<string[]> {
  const query = chunk.map((text) => `q=${encodeURIComponent(text)}`).join("&");
  const url = `https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=${SOURCE}&tl=${encodeURIComponent(target)}&${query}`;

  try {
    const response = await fetch(url, {
      headers: { "User-Agent": USER_AGENT, Accept: "application/json,text/plain,*/*" },
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
    });
    if (response.ok) {
      const data = (await response.json()) as unknown;
      if (Array.isArray(data)) {
        return chunk.map((source, index) => {
          const translated = toPlainString(data[index]).trim();
          return translated || source;
        });
      }
      const single = toPlainString(data).trim();
      if (single && chunk.length === 1) return [single];
    }
  } catch {
    // Fall through to the secondary provider.
  }

  // Secondary provider: translate.google.com dictionary client.
  try {
    const response = await fetch(
      `https://translate.google.com/translate_a/single?client=dict-chrome-ex&sl=${SOURCE}&tl=${encodeURIComponent(target)}&dt=t&${query}`,
      {
        headers: { "User-Agent": USER_AGENT, Accept: "application/json,text/plain,*/*" },
        cache: "no-store",
        signal: AbortSignal.timeout(12000),
      },
    );
    if (response.ok) {
      const data = (await response.json()) as unknown;
      const segments = Array.isArray(data) ? (data[0] as unknown) : null;
      if (Array.isArray(segments)) {
        const translated = segments.map((segment) => toPlainString(segment)).join("").trim();
        if (translated && chunk.length === 1) return [translated];
      }
    }
  } catch {
    // Fall through to MyMemory.
  }

  // Tertiary provider: MyMemory (free, rate limited but reliable for short texts).
  const fallback: string[] = [];
  for (const source of chunk) {
    try {
      const response = await fetch(
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(source)}&langpair=${SOURCE}|${encodeURIComponent(target)}&de=ervironbollino%40gmail.com`,
        {
          headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
          cache: "no-store",
          signal: AbortSignal.timeout(10000),
        },
      );
      if (!response.ok) {
        fallback.push(source);
        continue;
      }
      const data = (await response.json()) as {
        responseData?: { translatedText?: string };
      };
      const translated = data.responseData?.translatedText?.trim();
      fallback.push(translated && translated.toUpperCase() !== source.toUpperCase() ? translated : source);
    } catch {
      fallback.push(source);
    }
  }
  return fallback;
}

async function translateTexts(texts: string[], target: string): Promise<string[]> {
  const results: string[] = [];
  let chunk: string[] = [];
  let chunkChars = 0;

  const flush = async () => {
    if (chunk.length === 0) return;
    const translated = await translateChunk(chunk, target);
    results.push(...translated);
    chunk = [];
    chunkChars = 0;
  };

  for (const text of texts) {
    const size = encodeURIComponent(text).length;
    if (chunk.length >= CHUNK_SIZE || (chunk.length > 0 && chunkChars + size > CHUNK_CHARS)) {
      await flush();
    }
    chunk.push(text);
    chunkChars += size;
  }
  await flush();
  return results;
}

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const body = (payload ?? {}) as { target?: unknown; texts?: unknown };
  const target = typeof body.target === "string" ? body.target : "";
  const rawTexts = Array.isArray(body.texts) ? body.texts : null;

  if (!ALLOWED_TARGETS.has(target)) {
    return NextResponse.json({ error: "unsupported_target" }, { status: 400 });
  }
  if (!rawTexts) {
    return NextResponse.json({ error: "missing_texts" }, { status: 400 });
  }
  if (rawTexts.length > MAX_TEXTS) {
    return NextResponse.json({ error: "too_many_texts" }, { status: 413 });
  }

  const unique: string[] = [];
  const seen = new Set<string>();
  let totalLength = 0;

  for (const value of rawTexts) {
    if (typeof value !== "string") continue;
    const text = value.trim();
    if (!text || text.length > MAX_TEXT_LENGTH) continue;
    if (seen.has(text)) continue;
    seen.add(text);
    totalLength += text.length;
    if (totalLength > MAX_TOTAL_LENGTH) break;
    unique.push(text);
  }

  if (unique.length === 0) {
    return NextResponse.json({ translations: {} });
  }

  const hashes = unique.map(sha256);
  let cachedRows: Array<{ source_hash: string; translated_text: string }> = [];

  try {
    const placeholders = hashes.map(() => "?").join(",");
    cachedRows = await dbQuery<Array<{ source_hash: string; translated_text: string }>>(
      `SELECT source_hash, translated_text FROM translations WHERE target = ? AND source_hash IN (${placeholders})`,
      [target, ...hashes],
    );
  } catch {
    cachedRows = [];
  }

  const cache = new Map<string, string>();
  for (const row of cachedRows) cache.set(row.source_hash, row.translated_text);

  const missing = unique.filter((text) => !cache.has(sha256(text)));
  const translatedMissing = missing.length > 0 ? await translateTexts(missing, target) : [];

  const rowsToStore: Array<{ hash: string; source: string; translated: string }> = [];

  missing.forEach((text, index) => {
    const translated = translatedMissing[index] ?? text;
    const hash = sha256(text);
    cache.set(hash, translated);
    if (translated !== text) rowsToStore.push({ hash, source: text, translated });
  });

  if (rowsToStore.length > 0) {
    try {
      const values = rowsToStore.map(() => "(?, ?, ?, ?)").join(",");
      const params = rowsToStore.flatMap((row) => [
        target,
        row.hash,
        row.source,
        row.translated,
      ]);
      await dbQuery(
        `INSERT INTO translations (target, source_hash, source_text, translated_text) VALUES ${values}
         ON DUPLICATE KEY UPDATE translated_text = VALUES(translated_text)`,
        params,
      );
    } catch {
      // Cache write failures must never break page rendering.
    }
  }

  const translations: Record<string, string> = {};
  for (const text of unique) {
    translations[text] = cache.get(sha256(text)) ?? text;
  }

  return NextResponse.json(
    { translations },
    {
      headers: {
        "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
      },
    },
  );
}
