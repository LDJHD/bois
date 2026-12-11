"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, LockKeyhole } from "lucide-react";
import { DemoPaymentDialog, type PendingOrder } from "@/components/checkout/DemoPaymentDialog";
import { isKkiapayDemo, startKkiapayPayment, verifyPayment } from "@/lib/kkiapay-client";
import { formatPrice } from "@/lib/utils";

type Props = {
  order: PendingOrder;
  fullWidth?: boolean;
  label?: string;
};

export function PayPendingOrder({ order, fullWidth = false, label }: Props) {
  const router = useRouter();
  const demo = isKkiapayDemo();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function goToSuccess() {
    setDialogOpen(false);
    setBusy(false);
    router.push(`/commande/confirmation/${order.reference}?paiement=succes`);
    router.refresh();
  }

  async function payLive() {
    setBusy(true);
    setError(null);
    try {
      const transactionId = await startKkiapayPayment({
        amount: order.total,
        reference: order.reference,
        name: order.name,
        phone: order.phone,
        email: order.email,
      });
      await verifyPayment(order.reference, transactionId);
      goToSuccess();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Il pagamento non è andato a buon fine.");
      setBusy(false);
    }
  }

  async function payDemo() {
    setBusy(true);
    setError(null);
    try {
      await verifyPayment(order.reference, `DEMO-${Date.now()}`);
      goToSuccess();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "La simulazione del pagamento non è riuscita.");
      setBusy(false);
    }
  }

  function handleClick() {
    setError(null);
    if (demo) {
      setDialogOpen(true);
      return;
    }
    void payLive();
  }

  return (
    <div className={fullWidth ? "w-full" : undefined}>
      <button
        type="button"
        onClick={handleClick}
        disabled={busy}
        className={`btn-primary ${fullWidth ? "w-full" : ""} !py-3.5`}
      >
        <span className="inline-flex items-center">{busy ? <Loader2 className="size-4 animate-spin" /> : <LockKeyhole className="size-4" />}</span>
        <span>{busy ? "Verifica del pagamento..." : label || `Paga ${formatPrice(order.total)}`}</span>
      </button>

      {error ? (
        <p className="mt-2.5 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-[0.7rem] text-rose-700">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          {error}
        </p>
      ) : (
        <p className="mt-2.5 text-center text-[0.64rem] leading-relaxed text-ink-muted">
          {demo
            ? "Modalità demo: il pagamento sarà simulato, senza addebito reale."
            : "Pagamento sicuro - Carta, PayPal o bonifico."}
        </p>
      )}

      {dialogOpen ? (
        <DemoPaymentDialog
          order={order}
          pending={busy}
          error={error}
          onConfirm={payDemo}
          onCancel={() => {
            if (busy) return;
            setDialogOpen(false);
          }}
        />
      ) : null}
    </div>
  );
}
