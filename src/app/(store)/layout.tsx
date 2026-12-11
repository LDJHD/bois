import { MessageCircle } from "lucide-react";
import { SupportAssistant } from "@/components/assistant/SupportAssistant";
import { CartProvider } from "@/components/cart/CartProvider";
import { SiteTranslator } from "@/components/i18n/SiteTranslator";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { getSiteSettings, toSiteConfig } from "@/lib/settings";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSiteSettings();
  const site = toSiteConfig(settings);
  return (
    <CartProvider>
      <SiteTranslator />
      <div className="flex min-h-screen flex-col overflow-x-clip">
        <Header contactPhone={site.phone} contactPhoneHref={site.phoneHref} contactEmail={site.email} />
        <main className="min-w-0 flex-1 overflow-x-clip">{children}</main>
        <Footer contactPhone={site.phone} contactPhoneHref={site.phoneHref} contactEmail={site.email} whatsapp={site.whatsapp} address={site.address} />
        <a
          href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(
            "Ciao Legna & Fiamma, vorrei un consiglio per la mia legna da ardere.",
          )}`}
          target="_blank"
          rel="noreferrer"
          className="fixed bottom-5 right-4 z-40 grid size-12 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_12px_30px_-8px_rgba(37,211,102,0.7)] transition hover:scale-105 sm:bottom-7 sm:right-7 sm:size-14"
          aria-label="Chatta su WhatsApp"
        >
          <MessageCircle className="size-6 sm:size-7" />
          <span className="absolute -right-0.5 -top-0.5 flex size-3">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-white opacity-70" />
            <span className="relative inline-flex size-3 rounded-full border-2 border-[#25D366] bg-white" />
          </span>
        </a>
        <SupportAssistant />
      </div>
    </CartProvider>
  );
}
