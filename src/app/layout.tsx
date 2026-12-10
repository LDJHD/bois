import type { Metadata, Viewport } from "next";
import { Fraunces, Manrope } from "next/font/google";
import { SITE } from "@/lib/constants";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: {
    default: `${SITE.name} — Legna da ardere premium in Europa`,
    template: `%s — ${SITE.name}`,
  },
  description: "Legna da ardere premium, pellet e accessori. Consegna in Italia e in Europa, ordine minimo 100 € e assistenza dedicata.",
  keywords: [
    "legna da ardere",
    "legna di faggio",
    "legna di quercia",
    "pellet",
    "carbone",
    "Italia",
    "Europa",
    "stufa a legna",
    "consegna legna",
  ],
  openGraph: {
    title: `${SITE.name} — Legna da ardere, versione premium`,
    description: "Legna da ardere premium, pellet e accessori. Consegna in Italia e in Europa.",
    type: "website",
    locale: "it_IT",
    siteName: SITE.name,
    images: [{ url: "/images/hero.jpg", width: 1200, height: 1600, alt: SITE.name }],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1b1917",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it" data-scroll-behavior="smooth" suppressHydrationWarning className={`${manrope.variable} ${fraunces.variable}`}>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
