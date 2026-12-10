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
    default: `${SITE.name} — Bois de chauffage premium en Europe`,
    template: `%s — ${SITE.name}`,
  },
  description: SITE.description,
  keywords: [
    "bois de chauffage",
    "bûches de chêne",
    "granulés de bois",
    "charbon de bois",
    "Paris",
    "France",
    "Europe",
    "poêle à bois",
    "paiement sécurisé",
  ],
  openGraph: {
    title: `${SITE.name} — Le bois de chauffage, version premium`,
    description: SITE.description,
    type: "website",
    locale: "fr_FR",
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
    <html lang="fr" data-scroll-behavior="smooth" className={`${manrope.variable} ${fraunces.variable}`}>
      <body>{children}</body>
    </html>
  );
}
