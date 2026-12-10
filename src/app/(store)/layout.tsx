import { MessageCircle } from "lucide-react";
import { SupportAssistant } from "@/components/assistant/SupportAssistant";
import { CartProvider } from "@/components/cart/CartProvider";
import { GoogleTranslate } from "@/components/i18n/GoogleTranslate";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SITE } from "@/lib/constants";

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      <GoogleTranslate />
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <a
          href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(
            "Bonjour Bois & Flamme, j'aimerais un conseil pour mon bois de chauffage.",
          )}`}
          target="_blank"
          rel="noreferrer"
          className="fixed bottom-5 right-4 z-40 grid size-12 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_12px_30px_-8px_rgba(37,211,102,0.7)] transition hover:scale-105 sm:bottom-7 sm:right-7 sm:size-14"
          aria-label="Discuter sur WhatsApp"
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
