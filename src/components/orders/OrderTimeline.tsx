import { BadgeCheck, Check, ClipboardList, PackageCheck, Truck, XCircle } from "lucide-react";
import { ORDER_STATUS } from "@/lib/constants";
import type { Order } from "@/lib/types";
import { cn, formatDateTime } from "@/lib/utils";

const STEPS = [
  {
    key: "pending",
    label: "Ordine ricevuto",
    text: "Abbiamo registrato correttamente il tuo ordine.",
    icon: ClipboardList,
  },
  {
    key: "processing",
    label: "In preparazione",
    text: "La tua legna viene controllata, pesata e imballata.",
    icon: PackageCheck,
  },
  {
    key: "shipped",
    label: "Spedito",
    text: "Il tuo ordine è in viaggio verso di te.",
    icon: Truck,
  },
  {
    key: "delivered",
    label: "Consegnato",
    text: "Il tuo ordine è arrivato. Buona fiammata!",
    icon: BadgeCheck,
  },
] as const;

const PROGRESS: Record<Order["status"], number> = {
  pending: 0,
  processing: 1,
  shipped: 2,
  delivered: 3,
  cancelled: -1,
};

export function OrderTimeline({ order, compact = false }: { order: Order; compact?: boolean }) {
  const status = ORDER_STATUS[order.status];
  const current = PROGRESS[order.status];

  if (order.status === "cancelled") {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-rose-600">
            <XCircle className="size-5" />
          </span>
          <div>
            <span className={cn("inline-flex rounded-full px-2.5 py-1 text-[0.62rem] font-bold ring-1", status.badge)}>
              {status.label}
            </span>
            <p className="mt-2 text-sm font-bold text-ink">Questo ordine è stato annullato.</p>
            <p className="mt-1 text-[0.72rem] leading-relaxed text-ink-soft">
              Se non sei stato tu ad annullare, contattaci: verifichiamo la
              situazione e possiamo ricreare il tuo ordine in pochi minuti.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.62rem] font-bold ring-1", status.badge)}>
          <span className={cn("size-1.5 rounded-full", status.dot)} />
          {status.label}
        </span>
        <p className="text-[0.64rem] text-ink-muted">Aggiornato il {formatDateTime(order.updated_at)}</p>
      </div>

      <ol className="relative mt-4 space-y-4 before:absolute before:bottom-3 before:left-[0.95rem] before:top-3 before:w-px before:bg-sand">
        {STEPS.map((step, index) => {
          const done = index < current || order.status === "delivered";
          const active = index === current && order.status !== "delivered";
          const Icon = step.icon;
          return (
            <li key={step.key} className="relative flex gap-3">
              <span
                className={cn(
                  "relative z-10 grid size-8 shrink-0 place-items-center rounded-full border-2 bg-white transition",
                  done
                    ? "border-forest-500 bg-forest-500 text-white"
                    : active
                      ? "border-brand-500 text-brand-700 shadow-[0_0_0_4px_rgba(249,115,22,0.12)]"
                      : "border-sand-dark text-ink-muted",
                )}
              >
                {done ? <Check className="size-3.5" strokeWidth={3} /> : <Icon className="size-3.5" />}
              </span>
              <div className={cn("min-w-0 flex-1 pt-0.5", !done && !active && "opacity-65")}>
                <div className="flex flex-wrap items-center gap-2">
                  <p className={cn("text-[0.8rem] font-bold", active ? "text-brand-800" : "text-ink")}>
                    {step.label}
                  </p>
                  {active ? (
                    <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[0.55rem] font-bold uppercase tracking-wide text-brand-700">
                      In corso
                    </span>
                  ) : null}
                </div>
                {!compact ? (
                  <p className="mt-0.5 text-[0.68rem] leading-relaxed text-ink-muted">{step.text}</p>
                ) : null}
                {index === 0 ? (
                  <p className="mt-0.5 text-[0.62rem] text-ink-muted">{formatDateTime(order.created_at)}</p>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
