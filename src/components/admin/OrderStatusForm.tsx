"use client";

import { useActionState } from "react";
import { CheckCircle2, Loader2, Save } from "lucide-react";
import { updateOrderStatusAction, type AdminActionState } from "@/app/admin/actions";
import { ORDER_STATUS_OPTIONS } from "@/lib/constants";
import type { OrderStatus } from "@/lib/types";

const initialState: AdminActionState = { status: "idle" };

export function OrderStatusForm({ orderId, current }: { orderId: number; current: OrderStatus }) {
  const [state, formAction, pending] = useActionState(updateOrderStatusAction, initialState);

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="order_id" value={orderId} />
      <div>
        <label htmlFor="status" className="mb-1.5 block text-[0.68rem] font-semibold text-ink-soft">
          Nuovo stato
        </label>
        <select id="status" name="status" defaultValue={current} className="field cursor-pointer !py-2.5 !text-[0.78rem]">
          {ORDER_STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
      <button type="submit" disabled={pending} className="btn-primary w-full !py-2.5 text-xs">
        <span className="inline-flex items-center">{pending ? <Loader2 className="size-3.5 animate-spin" /> : <Save className="size-3.5" />}</span>
        <span>{pending ? "Aggiornamento..." : "Aggiorna"}</span>
      </button>
      {state.message ? (
        <p
          className={`flex items-start gap-1.5 rounded-lg p-2.5 text-[0.65rem] ${
            state.status === "success"
              ? "bg-forest-50 text-forest-700"
              : "bg-rose-50 text-rose-700"
          }`}
        >
          {state.status === "success" ? <CheckCircle2 className="mt-0.5 size-3.5 shrink-0" /> : null}
          {state.message}
        </p>
      ) : null}
      <p className="text-[0.6rem] leading-relaxed text-ink-muted">
        Passare un ordine a «Consegnata» incassa automaticamente un pagamento in contrassegno.
        Annullare un ordine rimette gli articoli in stock.
      </p>
    </form>
  );
}
