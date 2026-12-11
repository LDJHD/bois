import "server-only";
import type { RowDataPacket } from "mysql2";
import { dbQuery } from "./db";
import { SITE } from "./constants";

export type SiteSettings = {
  contactEmail: string;
  contactPhone: string;
};

const DEFAULTS: SiteSettings = {
  contactEmail: SITE.email,
  contactPhone: SITE.phone,
};

function normalizePhoneHref(phone: string): string {
  return phone.replace(/[^+\d]/g, "");
}

export async function getSiteSettings(): Promise<SiteSettings> {
  try {
    const rows = await dbQuery<Array<RowDataPacket & { k: string; v: string }>>(
      "SELECT k, v FROM site_settings WHERE k IN ('contact_email','contact_phone')",
    );
    const map = new Map(rows.map((r) => [r.k, r.v]));
    return {
      contactEmail: (map.get("contact_email") || DEFAULTS.contactEmail).trim(),
      contactPhone: (map.get("contact_phone") || DEFAULTS.contactPhone).trim(),
    };
  } catch {
    return DEFAULTS;
  }
}

export async function saveSiteSettings(input: Partial<SiteSettings>): Promise<SiteSettings> {
  const current = await getSiteSettings();
  const next: SiteSettings = {
    contactEmail: (input.contactEmail ?? current.contactEmail).trim(),
    contactPhone: (input.contactPhone ?? current.contactPhone).trim(),
  };
  await dbQuery(
    "INSERT INTO site_settings (k,v) VALUES ('contact_email', ?), ('contact_phone', ?) ON DUPLICATE KEY UPDATE v=VALUES(v)",
    [next.contactEmail, next.contactPhone],
  );
  return next;
}

export function toSiteConfig(settings: SiteSettings) {
  return {
    ...SITE,
    email: settings.contactEmail,
    supportEmail: settings.contactEmail,
    phone: settings.contactPhone,
    phoneHref: normalizePhoneHref(settings.contactPhone),
    whatsapp: normalizePhoneHref(settings.contactPhone).replace(/^\+/, ""),
  };
}
