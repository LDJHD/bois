import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getOrderById } from "@/lib/queries";
import { formatDateTime, formatPrice } from "@/lib/utils";
import { PrintButton } from "@/components/admin/PrintButton";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Ricevuta ordine",
};

export default async function OrderReceiptPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const orderId = Number(id);
  if (!Number.isInteger(orderId) || orderId <= 0) notFound();

  const order = await getOrderById(orderId);
  if (!order) notFound();

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <div className="flex items-center justify-between gap-3 print:hidden">
        <Link href={`/admin/commandes/${order.id}`} className="inline-flex items-center gap-1.5 text-[0.72rem] font-bold text-ink-muted hover:text-brand-700">
          <ArrowLeft className="size-3.5" />
          Torna all&apos;ordine
        </Link>
        <div className="flex items-center gap-2">
          <PrintButton />
        </div>
      </div>

      <div className="rounded-2xl border border-sand bg-white p-6 shadow-card print:border-0 print:p-0 print:shadow-none sm:p-8">
        <div className="flex flex-col gap-4 border-b border-sand pb-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-[0.62rem] font-bold uppercase tracking-[0.18em] text-brand-700">Legna &amp; Fiamma</p>
            <h1 className="mt-2 font-display text-3xl text-ink">Ricevuta ordine</h1>
            <p className="mt-2 text-sm text-ink-soft">Riferimento: <span className="font-bold text-ink">{order.reference}</span></p>
            <p className="mt-1 text-sm text-ink-soft">Data: {formatDateTime(order.created_at)}</p>
          </div>
          <div className="rounded-xl bg-ivory px-4 py-3 text-sm">
            <p className="text-[0.62rem] font-bold uppercase tracking-[0.12em] text-ink-muted">Stato</p>
            <p className="mt-1 font-semibold text-ink">{order.status}</p>
            <p className="mt-2 text-[0.62rem] font-bold uppercase tracking-[0.12em] text-ink-muted">Pagamento</p>
            <p className="mt-1 font-semibold text-ink">{order.payment_status}</p>
          </div>
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-ink-muted">Cliente</p>
            <div className="mt-2 space-y-1 text-sm text-ink-soft">
              <p className="font-semibold text-ink">{order.customer_name}</p>
              <p>{order.email || "Email non indicata"}</p>
              <p>{order.phone}</p>
            </div>
          </div>
          <div>
            <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-ink-muted">Consegna</p>
            <div className="mt-2 space-y-1 text-sm text-ink-soft">
              <p>{order.address}</p>
              <p>{order.city}</p>
              {order.notes ? <p className="pt-1 text-[0.75rem]">Note: {order.notes}</p> : null}
            </div>
          </div>
        </div>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-sand text-left text-[0.68rem] uppercase tracking-[0.1em] text-ink-muted">
                <th className="py-2 pr-3 font-bold">Prodotto</th>
                <th className="py-2 pr-3 font-bold">Prezzo</th>
                <th className="py-2 pr-3 font-bold">Qtà</th>
                <th className="py-2 text-right font-bold">Totale</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item) => (
                <tr key={item.id} className="border-b border-sand/70 align-top">
                  <td className="py-3 pr-3">
                    <p className="font-semibold text-ink">{item.product_name}</p>
                    <p className="text-[0.72rem] text-ink-muted">{item.unit}</p>
                  </td>
                  <td className="py-3 pr-3 text-ink-soft">{formatPrice(item.unit_price)}</td>
                  <td className="py-3 pr-3 text-ink-soft">{item.quantity}</td>
                  <td className="py-3 text-right font-semibold text-ink">{formatPrice(item.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-5 ml-auto max-w-xs space-y-2 text-sm">
          <div className="flex items-center justify-between gap-4">
            <span className="text-ink-muted">Subtotale</span>
            <span className="font-semibold text-ink">{formatPrice(order.subtotal)}</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-ink-muted">Consegna</span>
            <span className="font-semibold text-ink">{order.delivery_fee > 0 ? formatPrice(order.delivery_fee) : "Inclusa"}</span>
          </div>
          <div className="flex items-center justify-between gap-4 border-t border-sand pt-2 text-base">
            <span className="font-bold text-ink">Totale</span>
            <span className="font-extrabold text-brand-700">{formatPrice(order.total)}</span>
          </div>
        </div>

        <div className="mt-8 border-t border-sand pt-4 text-[0.72rem] text-ink-muted">
          <p>Legna &amp; Fiamma — Ricevuta generata dall&apos;area amministrazione.</p>
          <p className="mt-1">Per salvare in PDF: clicca “Stampa” e scegli “Salva come PDF”.</p>
        </div>
      </div>
    </div>
  );
}
