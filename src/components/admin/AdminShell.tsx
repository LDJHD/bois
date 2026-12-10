"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  Flame,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  Package,
  Settings,
  ShoppingBag,
  Store,
  X,
} from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { logoutAction } from "@/app/admin/actions";
import { cn, getInitials } from "@/lib/utils";

const navItems = [
  { href: "/admin", label: "Tableau de bord", icon: LayoutDashboard, exact: true },
  { href: "/admin/commandes", label: "Commandes", icon: ShoppingBag },
  { href: "/admin/messages", label: "Messagerie", icon: MessageSquareText },
  { href: "/admin/produits", label: "Produits", icon: Package },
  { href: "/admin/parametres", label: "Paramètres", icon: Settings },
];

const titles: Record<string, string> = {
  "/admin": "Tableau de bord",
  "/admin/commandes": "Commandes",
  "/admin/messages": "Messagerie client",
  "/admin/produits": "Produits",
  "/admin/parametres": "Paramètres",
};

function isActive(pathname: string, href: string, exact = false) {
  if (exact) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function currentTitle(pathname: string) {
  if (pathname.startsWith("/admin/commandes/")) return "Détail de la commande";
  if (pathname.startsWith("/admin/messages/")) return "Conversation client";
  if (pathname.startsWith("/admin/produits/nouveau")) return "Nouveau produit";
  if (pathname.startsWith("/admin/produits/")) return "Modifier le produit";
  return titles[pathname] || "Administration";
}

export function AdminShell({
  user,
  unreadMessages = 0,
  children,
}: {
  user: { name: string; email: string; role: string };
  unreadMessages?: number;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const sidebar = (
    <div className="flex h-full flex-col bg-ink text-stone-300">
      <div className="flex items-center justify-between px-5 py-5">
        <Logo light />
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="grid size-8 place-items-center rounded-full border border-white/10 text-stone-300 lg:hidden"
          aria-label="Fermer le menu"
        >
          <X className="size-4" />
        </button>
      </div>

      <div className="mx-4 rounded-xl border border-white/10 bg-gradient-to-br from-brand-600/20 to-transparent p-3">
        <p className="flex items-center gap-1.5 text-[0.6rem] font-bold uppercase tracking-[0.14em] text-brand-300">
          <Flame className="size-3" />
          Espace gestion
        </p>
        <p className="mt-1 text-[0.72rem] leading-snug text-stone-300">
          Paris · saison {new Date().getFullYear()}
        </p>
      </div>

      <nav className="mt-6 flex-1 space-y-1 px-3">
        <p className="px-2 pb-2 text-[0.56rem] font-bold uppercase tracking-[0.18em] text-stone-500">Pilotage</p>
        {navItems.map((item) => {
          const active = isActive(pathname, item.href, item.exact);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-[0.8rem] font-semibold transition",
                active
                  ? "bg-white/10 text-white shadow-inner"
                  : "text-stone-400 hover:bg-white/5 hover:text-white",
              )}
            >
              <item.icon className={cn("size-4", active ? "text-brand-400" : "text-stone-500")} />
              {item.label}
              <span className="ml-auto flex items-center gap-1.5">
                {item.href === "/admin/messages" && unreadMessages > 0 ? (
                  <span className="grid min-w-[1.15rem] place-items-center rounded-full bg-brand-500 px-1 text-[0.52rem] font-extrabold leading-[1.15rem] text-white">
                    {unreadMessages > 99 ? "99+" : unreadMessages}
                  </span>
                ) : null}
                {active ? <span className="size-1.5 rounded-full bg-brand-500" /> : null}
              </span>
            </Link>
          );
        })}

        <p className="px-2 pb-2 pt-5 text-[0.56rem] font-bold uppercase tracking-[0.18em] text-stone-500">Boutique</p>
        <Link
          href="/"
          target="_blank"
          onClick={() => setOpen(false)}
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[0.8rem] font-semibold text-stone-400 transition hover:bg-white/5 hover:text-white"
        >
          <Store className="size-4 text-stone-500" />
          Voir la boutique
          <ArrowUpRight className="ml-auto size-3.5" />
        </Link>
        <Link
          href="/admin/produits/nouveau"
          onClick={() => setOpen(false)}
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[0.8rem] font-semibold text-stone-400 transition hover:bg-white/5 hover:text-white"
        >
          <Package className="size-4 text-stone-500" />
          Ajouter un produit
          <span className="ml-auto rounded-full bg-brand-600 px-1.5 text-[0.55rem] font-bold text-white">+</span>
        </Link>
      </nav>

      <div className="border-t border-white/10 p-3">
        <div className="flex items-center gap-2.5 rounded-xl bg-white/[0.04] p-2.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-600 text-[0.65rem] font-extrabold text-white">
            {getInitials(user.name) || "BF"}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[0.74rem] font-bold text-white">{user.name}</p>
            <p className="truncate text-[0.62rem] text-stone-400">
              {user.role === "owner" ? "Propriétaire" : "Gestionnaire"}
            </p>
          </div>
          <form action={logoutAction}>
            <button
              type="submit"
              className="grid size-8 place-items-center rounded-lg text-stone-400 transition hover:bg-rose-500/15 hover:text-rose-300"
              aria-label="Se déconnecter"
              title="Se déconnecter"
            >
              <LogOut className="size-4" />
            </button>
          </form>
        </div>
        <p className="mt-2 text-center text-[0.55rem] text-stone-600">Bois & Flamme · console v1.0</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f7f3ec]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[15.5rem] lg:block">{sidebar}</aside>

      {open ? (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="absolute inset-0 animate-fade-in bg-ink/60 backdrop-blur-sm"
            aria-label="Fermer le menu"
          />
          <div className="animate-slide-in-left absolute inset-y-0 left-0 w-[85%] max-w-[17rem]">{sidebar}</div>
        </div>
      ) : null}

      <div className="lg:pl-[15.5rem]">
        <header className="sticky top-0 z-30 border-b border-sand/80 bg-ivory/90 backdrop-blur-md">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="grid size-9 place-items-center rounded-full border border-sand bg-white text-ink lg:hidden"
              aria-label="Ouvrir le menu"
            >
              <Menu className="size-4" />
            </button>
            <div className="min-w-0">
              <p className="text-[0.56rem] font-bold uppercase tracking-[0.16em] text-ink-muted">Administration</p>
              <h1 className="truncate text-[0.95rem] font-bold text-ink">{currentTitle(pathname)}</h1>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <Link
                href="/"
                target="_blank"
                className="hidden items-center gap-1.5 rounded-full border border-sand bg-white px-3 py-2 text-[0.7rem] font-semibold text-ink-soft transition hover:border-brand-300 hover:text-brand-700 sm:inline-flex"
              >
                <Store className="size-3.5" />
                Boutique
                <ArrowUpRight className="size-3" />
              </Link>
              <span className="grid size-9 place-items-center rounded-full bg-ink text-[0.62rem] font-extrabold text-white">
                {getInitials(user.name) || "BF"}
              </span>
            </div>
          </div>
        </header>

        <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
