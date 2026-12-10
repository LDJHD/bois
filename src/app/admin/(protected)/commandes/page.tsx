import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Banknote, Clock, Search, ShoppingBag } from "lucide-react";
import { getOrdersForAdmin } from "@/lib/queries";
import { ORDER_STATUS, ORDER_STATUS_OPTIONS, PAYMENT_STATUS } from "@/lib/constants";
import { formatDateTime, formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Commandes",
};

type SearchParams = {
  statut?: string;
  paiement?: string;
  q?: string;
};

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const status = params.statut || "all";
  const payment = params.paiement || "all";
  const query = (params.q || "").trim().toLowerCase();

  const allOrders = await getOrdersForAdmin();
  const orders = allOrders.filter((order) => {
    if (status !== "all" && order.status !== status) return false;
    if (payment !== "all" && order.payment_status !== payment) return false;
    if (query) {
      const haystack = `${order.reference} ${order.customer_name} ${order.phone} ${order.city}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });

  const paidRevenue = allOrders
    .filter((order) => order.payment_status === "paid")
    .reduce((sum, order) => sum + order.total, 0);
  const pendingCount = allOrders.filter((order) => order.status === "pending").length;
  const averageBasket = allOrders.length > 0 ? Math.round(allOrders.reduce((sum, order) => sum + order.total, 0) / allOrders.length) : 0;

  function href(overrides: Record<string, string | undefined>) {
    const merged: Record<string, string | undefined> = {
      statut: status !== "all" ? status : undefined,
      paiement: payment !== "all" ? payment : undefined,
      q: query || undefined,
      ...overrides,
    };
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(merged)) {
      if (value) search.set(key, value);
    }
    const value = search.toString();
    return value ? `/admin/commandes?${value}` : "/admin/commandes";
  }

  const statusCounts = allOrders.reduce<Record<string, number>>((acc, order) => {
    acc[order.status] = (acc[order.status] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-brand-700">Ventes</p>
          <h2 className="mt-1 font-display text-[2rem] leading-none tracking-[-0.03em] text-ink sm:text-[2.5rem]">
            Commandes
          </h2>
          <p className="mt-2 text-sm text-ink-soft">
            Suivez les paiements, préparez les livraisons et gardez le contact client.
          </p>
        </div>
        <div className="rounded-xl border border-sand bg-white px-4 py-2.5 shadow-card">
          <p className="text-[0.58rem] font-bold uppercase tracking-[0.12em] text-ink-muted">Encaissé</p>
          <p className="font-display text-lg leading-tight text-ink">{formatPrice(paidRevenue)}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "Toutes les commandes", value: allOrders.length, tone: "text-ink" },
          { label: "En attente", value: pendingCount, tone: "text-amber-700" },
          { label: "Payées", value: allOrders.filter((order) => order.payment_status === "paid").length, tone: "text-forest-700" },
          { label: "Panier moyen", value: formatPrice(averageBasket), tone: "text-brand-700" },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl border border-sand bg-white px-4 py-3 shadow-card">
            <p className={`font-display leading-none ${typeof stat.value === "number" ? "text-2xl" : "text-[1.15rem]"} ${stat.tone}`}>
              {stat.value}
            </p>
            <p className="mt-1.5 text-[0.62rem] font-semibold uppercase tracking-wide text-ink-muted">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-sand bg-white shadow-card">
        <div className="border-b border-sand px-4 py-3.5 sm:px-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="hide-scrollbar flex gap-1.5 overflow-x-auto">
              <Link
                href={href({ statut: undefined })}
                className={`whitespace-nowrap rounded-full px-3 py-1.5 text-[0.68rem] font-bold transition ${
                  status === "all" ? "bg-ink text-white" : "bg-ivory text-ink-soft hover:text-ink"
                }`}
              >
                Toutes ({allOrders.length})
              </Link>
              {ORDER_STATUS_OPTIONS.map((option) => (
                <Link
                  key={option.value}
                  href={href({ statut: option.value })}
                  className={`whitespace-nowrap rounded-full px-3 py-1.5 text-[0.68rem] font-bold transition ${
                    status === option.value ? "bg-ink text-white" : "bg-ivory text-ink-soft hover:text-ink"
                  }`}
                >
                  {option.label} ({statusCounts[option.value] || 0})
                </Link>
              ))}
            </div>
            <form action="/admin/commandes" method="get" className="relative w-full max-w-xs">
              {status !== "all" ? <input type="hidden" name="statut" value={status} /> : null}
              {payment !== "all" ? <input type="hidden" name="paiement" value={payment} /> : null}
              <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-ink-muted" />
              <input
                type="search"
                name="q"
                defaultValue={params.q || ""}
                placeholder="Référence, client, téléphone…"
                className="h-9 w-full rounded-full border border-sand-dark bg-white pl-8.5 pr-3 text-[0.72rem] outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-500/10"
                aria-label="Rechercher une commande"
              />
            </form>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2 text-[0.62rem]">
            <span className="font-semibold text-ink-muted">Paiement :</span>
            {[
              { value: "all", label: "Tous" },
              { value: "paid", label: "Payés" },
              { value: "pending", label: "En attente" },
              { value: "failed", label: "Échoués" },
            ].map((option) => (
              <Link
                key={option.value}
                href={href({ paiement: option.value === "all" ? undefined : option.value })}
                className={`rounded-full px-2.5 py-1 font-semibold transition ${
                  payment === option.value ? "bg-brand-50 text-brand-800 ring-1 ring-brand-200" : "text-ink-muted hover:text-ink"
                }`}
              >
                {option.label}
              </Link>
            ))}
            {query ? (
              <Link href={href({ q: undefined })} className="ml-auto font-bold text-brand-700 hover:text-brand-800">
                Effacer « {params.q} »
              </Link>
            ) : null}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[52rem] text-left text-[0.72rem]">
            <thead className="bg-ivory/70 text-[0.58rem] uppercase tracking-[0.12em] text-ink-muted">
              <tr>
                <th className="px-4 py-2.5 font-bold sm:px-5">Référence</th>
                <th className="px-3 py-2.5 font-bold">Client</th>
                <th className="px-3 py-2.5 font-bold">Date</th>
                <th className="px-3 py-2.5 font-bold">Total</th>
                <th className="px-3 py-2.5 font-bold">Paiement</th>
                <th className="px-3 py-2.5 font-bold">Statut</th>
                <th className="px-4 py-2.5 text-right font-bold sm:px-5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-sand/70">
              {orders.map((order) => (
                <tr key={order.id} className="transition hover:bg-ivory/50">
                  <td className="px-4 py-3 sm:px-5">
                    <Link href={`/admin/commandes/${order.id}`} className="font-bold text-ink hover:text-brand-700">
                      {order.reference}
                    </Link>
                    <p className="mt-0.5 text-[0.58rem] text-ink-muted">
                      {order.payment_method === "kkiapay" ? "Paiement en ligne" : "Paiement à la livraison"}
                    </p>
                  </td>
                  <td className="px-3 py-3">
                    <p className="font-semibold text-ink">{order.customer_name}</p>
                    <p className="text-[0.6rem] text-ink-muted">
                      {order.phone} · {order.city}
                    </p>
                  </td>
                  <td className="px-3 py-3 text-[0.65rem] text-ink-muted">{formatDateTime(order.created_at)}</td>
                  <td className="px-3 py-3 font-bold text-ink">{formatPrice(order.total)}</td>
                  <td className="px-3 py-3">
                    <span className={`inline-flex rounded-full px-2 py-0.5 text-[0.58rem] font-bold ring-1 ${PAYMENT_STATUS[order.payment_status].badge}`}>
                      {PAYMENT_STATUS[order.payment_status].label}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[0.58rem] font-bold ring-1 ${ORDER_STATUS[order.status].badge}`}>
                      <span className={`size-1.5 rounded-full ${ORDER_STATUS[order.status].dot}`} />
                      {ORDER_STATUS[order.status].label}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right sm:px-5">
                    <Link
                      href={`/admin/commandes/${order.id}`}
                      className="inline-flex items-center gap-1 rounded-full border border-sand px-2.5 py-1.5 text-[0.62rem] font-bold text-ink-soft transition hover:border-brand-300 hover:text-brand-700"
                    >
                      Ouvrir
                      <ArrowRight className="size-3" />
                    </Link>
                  </td>
                </tr>
              ))}
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center">
                    <span className="mx-auto grid size-12 place-items-center rounded-full bg-cream text-brand-700">
                      <ShoppingBag className="size-6" />
                    </span>
                    <p className="mt-3 text-sm font-semibold text-ink">Aucune commande ne correspond.</p>
                    <p className="mt-1 text-[0.7rem] text-ink-muted">Essayez un autre filtre ou une autre recherche.</p>
                    <Link href="/admin/commandes" className="mt-4 inline-flex text-[0.7rem] font-bold text-brand-700 hover:text-brand-800">
                      Réinitialiser les filtres
                    </Link>
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-sand px-4 py-3 text-[0.62rem] text-ink-muted sm:px-5">
          <span>{orders.length} commande{orders.length > 1 ? "s" : ""} affichée{orders.length > 1 ? "s" : ""}</span>
          <span className="flex items-center gap-3">
            <span className="flex items-center gap-1"><Clock className="size-3" /> {pendingCount} en attente</span>
            <span className="flex items-center gap-1"><Banknote className="size-3" /> {formatPrice(paidRevenue)} encaissés</span>
          </span>
        </div>
      </div>
    </div>
  );
}
