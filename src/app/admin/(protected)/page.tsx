import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Banknote,
  Clock,
  Flame,
  Package,
  Plus,
  ShoppingBag,
  TrendingUp,
  Users,
} from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import {
  getAdminStats,
  getLowStockProducts,
  getRecentOrders,
  getSalesLast7Days,
  getTopProducts,
} from "@/lib/queries";
import { ORDER_STATUS, PAYMENT_STATUS } from "@/lib/constants";
import { formatDateTime, formatNumber, formatPrice, todayLabel } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await requireAdmin();
  const [stats, sales, recentOrders, lowStock, topProducts] = await Promise.all([
    getAdminStats(),
    getSalesLast7Days(),
    getRecentOrders(6),
    getLowStockProducts(5),
    getTopProducts(5),
  ]);

  const weekTotale = sales.reduce((sum, point) => sum + point.total, 0);
  const maxSale = Math.max(1, ...sales.map((point) => point.total));
  const firstName = session.name.split(" ")[0] || session.name;
  const paidOrders = recentOrders.filter((order) => order.payment_status === "paid").length;

  const kpis = [
    {
      label: "Chiffre d’affaires encaissé",
      value: formatPrice(stats.revenue),
      hint: `${formatNumber(stats.orderCount)} commandes au total`,
      icon: Banknote,
      tone: "bg-brand-50 text-brand-700",
    },
    {
      label: "Ordini en attente",
      value: formatNumber(stats.pendingCount),
      hint: "À confirmer ou préparer",
      icon: Clock,
      tone: "bg-amber-50 text-amber-700",
    },
    {
      label: "Carrello moyen",
      value: formatPrice(Math.round(stats.averageBasket)),
      hint: `${formatNumber(stats.customerCount)} clients distincts`,
      icon: TrendingUp,
      tone: "bg-forest-50 text-forest-700",
    },
    {
      label: "Prodotti actifs",
      value: formatNumber(stats.productCount),
      hint: `${stats.lowStockCount} stock${stats.lowStockCount > 1 ? "s" : ""} faible${stats.lowStockCount > 1 ? "s" : ""}`,
      icon: Package,
      tone: "bg-sky-50 text-sky-700",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-brand-700">
            {todayLabel()}
          </p>
          <h2 className="mt-1 font-display text-[2rem] leading-none tracking-[-0.03em] text-ink sm:text-[2.5rem]">
            Bonjour, {firstName}.
          </h2>
          <p className="mt-2 text-sm text-ink-soft">
            Voici l’état de la maison aujourd’hui. {stats.pendingCount > 0 ? `${stats.pendingCount} commande${stats.pendingCount > 1 ? "s" : ""} attend${stats.pendingCount > 1 ? "ent" : ""} votre attention.` : "Tout est à jour, belle journée !"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/produits/nouveau" className="btn-primary !px-4 !py-2.5 text-xs">
            <Plus className="size-3.5" />
            Nuovo prodotto
          </Link>
          <Link href="/admin/commandes" className="btn-secondary !px-4 !py-2.5 text-xs">
            <ShoppingBag className="size-3.5" />
            Voir les commandes
          </Link>
        </div>
      </div>

      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="rounded-2xl border border-sand bg-white p-4 shadow-card">
            <div className="flex items-start justify-between gap-3">
              <span className={`grid size-9 place-items-center rounded-xl ${kpi.tone}`}>
                <kpi.icon className="size-4.5" />
              </span>
              <ArrowUpRight className="size-4 text-ink-muted/50" />
            </div>
            <p className="mt-3 font-display text-[1.55rem] leading-none tracking-[-0.02em] text-ink">
              {kpi.value}
            </p>
            <p className="mt-1.5 text-[0.68rem] font-semibold text-ink-soft">{kpi.label}</p>
            <p className="mt-0.5 text-[0.62rem] text-ink-muted">{kpi.hint}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.35fr_0.65fr]">
        <section className="rounded-2xl border border-sand bg-white p-5 shadow-card">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[0.6rem] font-bold uppercase tracking-[0.14em] text-ink-muted">7 derniers giorni</p>
              <h3 className="mt-1 font-display text-xl text-ink">Ventes encaissées</h3>
            </div>
            <div className="text-right">
              <p className="font-display text-xl text-ink">{formatPrice(weekTotale)}</p>
              <p className="text-[0.62rem] text-ink-muted">{paidOrders} commande{paidOrders > 1 ? "s" : ""} payée{paidOrders > 1 ? "s" : ""} récemment</p>
            </div>
          </div>

          <div className="mt-5 flex h-48 items-end gap-2 sm:gap-3">
            {sales.map((point) => {
              const height = Math.max(4, Math.round((point.total / maxSale) * 100));
              return (
                <div key={point.day} className="group flex h-full flex-1 flex-col items-center justify-end gap-2">
                  <span className="text-[0.55rem] font-semibold text-ink-muted opacity-0 transition group-hover:opacity-100">
                    {point.total > 0 ? formatNumber(point.total) : "0"}
                  </span>
                  <div className="flex w-full flex-1 items-end">
                    <div
                      className={`w-full rounded-t-lg transition-all duration-500 ${
                        point.total > 0 ? "bg-gradient-to-t from-brand-600 to-brand-400" : "bg-cream"
                      }`}
                      style={{ height: `${height}%` }}
                      title={`${point.label} : ${formatPrice(point.total)}`}
                    />
                  </div>
                  <span className="text-[0.6rem] font-semibold capitalize text-ink-muted">{point.label}</span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-2xl border border-sand bg-white p-5 shadow-card">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[0.6rem] font-bold uppercase tracking-[0.14em] text-ink-muted">À surveiller</p>
              <h3 className="mt-1 font-display text-xl text-ink">Stocks faibles</h3>
            </div>
            <Link href="/admin/produits" className="text-[0.65rem] font-bold text-brand-700 hover:text-brand-800">
              Gérer
            </Link>
          </div>

          <div className="mt-4 space-y-2.5">
            {lowStock.length === 0 ? (
              <p className="rounded-xl bg-forest-50 p-3 text-[0.72rem] text-forest-700">
                Tous les stocks sont confortables. C’est le moment d’en profiter.
              </p>
            ) : (
              lowStock.map((product) => (
                <Link
                  key={product.id}
                  href={`/admin/produits/${product.id}`}
                  className="flex items-center gap-3 rounded-xl border border-sand/70 p-2.5 transition hover:border-brand-300 hover:bg-ivory/60"
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-amber-50 text-amber-700">
                    <AlertTriangle className="size-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[0.72rem] font-bold text-ink">{product.name}</p>
                    <p className="text-[0.6rem] text-ink-muted">{product.category_name}</p>
                  </div>
                  <span className={`text-[0.68rem] font-bold ${product.stock <= 5 ? "text-rose-600" : "text-amber-700"}`}>
                    {product.stock}
                  </span>
                </Link>
              ))
            )}
          </div>
        </section>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.45fr_0.55fr]">
        <section className="overflow-hidden rounded-2xl border border-sand bg-white shadow-card">
          <div className="flex items-center justify-between gap-3 border-b border-sand px-4 py-3.5 sm:px-5">
            <div>
              <p className="text-[0.6rem] font-bold uppercase tracking-[0.14em] text-ink-muted">Activité</p>
              <h3 className="mt-0.5 font-display text-xl text-ink">Ordini récentes</h3>
            </div>
            <Link href="/admin/commandes" className="inline-flex items-center gap-1 text-[0.65rem] font-bold text-brand-700 hover:text-brand-800">
              Tout voir
              <ArrowRight className="size-3" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[42rem] text-left text-[0.72rem]">
              <thead className="bg-ivory/70 text-[0.58rem] uppercase tracking-[0.12em] text-ink-muted">
                <tr>
                  <th className="px-4 py-2.5 font-bold sm:px-5">Riferimento</th>
                  <th className="px-3 py-2.5 font-bold">Cliente</th>
                  <th className="px-3 py-2.5 font-bold">Date</th>
                  <th className="px-3 py-2.5 font-bold">Paiement</th>
                  <th className="px-3 py-2.5 font-bold">Stato</th>
                  <th className="px-4 py-2.5 text-right font-bold sm:px-5">Totale</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand/70">
                {recentOrders.map((order) => (
                  <tr key={order.id} className="transition hover:bg-ivory/50">
                    <td className="px-4 py-3 sm:px-5">
                      <Link href={`/admin/commandes/${order.id}`} className="font-bold text-ink hover:text-brand-700">
                        {order.reference}
                      </Link>
                    </td>
                    <td className="px-3 py-3">
                      <p className="font-semibold text-ink">{order.customer_name}</p>
                      <p className="text-[0.62rem] text-ink-muted">{order.city}</p>
                    </td>
                    <td className="px-3 py-3 text-[0.65rem] text-ink-muted">{formatDateTime(order.created_at)}</td>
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
                    <td className="px-4 py-3 text-right font-bold text-ink sm:px-5">{formatPrice(order.total)}</td>
                  </tr>
                ))}
                {recentOrders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-10 text-center text-ink-muted">
                      Aucune commande pour le moment.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-2xl border border-sand bg-white p-5 shadow-card">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[0.6rem] font-bold uppercase tracking-[0.14em] text-ink-muted">Best-sellers</p>
              <h3 className="mt-1 font-display text-xl text-ink">Top produits</h3>
            </div>
            <Flame className="size-4 text-brand-500" />
          </div>

          <div className="mt-4 space-y-3">
            {topProducts.length === 0 ? (
              <p className="text-[0.72rem] text-ink-muted">Les ventes payées apparaîtront ici.</p>
            ) : (
              topProducts.map((product, index) => (
                <div key={product.name} className="flex items-start gap-3">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-cream text-[0.6rem] font-extrabold text-ink-soft">
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[0.72rem] font-bold text-ink">{product.name}</p>
                    <p className="text-[0.6rem] text-ink-muted">{product.quantity} vendu{product.quantity > 1 ? "s" : ""}</p>
                  </div>
                  <span className="text-[0.65rem] font-bold text-ink-soft">{formatPrice(product.revenue)}</span>
                </div>
              ))
            )}
          </div>

          <div className="mt-5 rounded-xl bg-ink p-3.5 text-white">
            <p className="flex items-center gap-1.5 text-[0.58rem] font-bold uppercase tracking-[0.14em] text-brand-300">
              <Users className="size-3" />
              Clientes
            </p>
            <p className="mt-1 font-display text-2xl">{formatNumber(stats.customerCount)}</p>
            <p className="text-[0.62rem] text-stone-400">clients distincts enregistrés</p>
          </div>
        </section>
      </div>
    </div>
  );
}
