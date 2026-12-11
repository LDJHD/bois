"use client";

export type KkiapayClientePayment = {
  amount: number;
  reference: string;
  name: string;
  email?: string | null;
  phone: string;
};

let scriptPromise: Promise<void> | null = null;

export function isKkiapayDemo(): boolean {
  return (process.env.NEXT_PUBLIC_KKIAPAY_MODE || "demo") !== "live";
}

function loadKkiapayScript(): Promise<void> {
  if (typeof window === "undefined") return Promise.reject(new Error("Browser non disponibile."));
  if (window.openKkiapayWidget) return Promise.resolve();
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[src="https://cdn.kkiapay.me/k.js"]');
    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () => reject(new Error("Impossibile caricare Kkiapay.")));
      return;
    }
    const script = document.createElement("script");
    script.src = "https://cdn.kkiapay.me/k.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Impossibile caricare il modulo di pagamento Kkiapay."));
    document.body.appendChild(script);
  });

  return scriptPromise;
}

export async function startKkiapayPayment(payment: KkiapayClientePayment): Promise<string> {
  const publicKey = process.env.NEXT_PUBLIC_KKIAPAY_PUBLIC_KEY;
  if (!publicKey) throw new Error("La chiave pubblica Kkiapay non è configurata.");
  await loadKkiapayScript();

  return new Promise<string>((resolve, reject) => {
    let settled = false;

    const cleanup = () => {
      window.removeKkiapayListener?.("success", onSuccess);
      window.removeKkiapayListener?.("failed", onFailed);
      window.removeKkiapayListener?.("closed", onClosed);
    };

    const settle = (callback: () => void) => {
      if (settled) return;
      settled = true;
      cleanup();
      callback();
    };

    function onSuccess(response: { transactionId?: string }) {
      const transactionId = response?.transactionId;
      if (!transactionId) {
        settle(() => reject(new Error("Il pagamento non ha restituito un riferimento di transazione.")));
        return;
      }
      settle(() => resolve(transactionId));
    }

    function onFailed() {
      settle(() => reject(new Error("Il pagamento non è riuscito. Puoi riprovare dal tracciamento del tuo ordine.")));
    }

    function onClosed() {
      settle(() => reject(new Error("Il pagamento è stato interrotto. Il tuo ordine resta registrato in attesa.")));
    }

    window.addKkiapayListener?.("success", onSuccess);
    window.addKkiapayListener?.("failed", onFailed);
    window.addKkiapayListener?.("closed", onClosed);

    try {
      window.openKkiapayWidget?.({
        amount: payment.amount,
        key: publicKey,
        sandbox: process.env.NEXT_PUBLIC_KKIAPAY_SANDBOX === "true",
        phone: payment.phone,
        name: payment.name,
        email: payment.email || undefined,
        data: JSON.stringify({ reference: payment.reference }),
        position: "center",
      });
    } catch {
      settle(() => reject(new Error("Impossibile aprire il modulo di pagamento Kkiapay.")));
    }
  });
}

export async function verifyPayment(reference: string, transactionId: string): Promise<void> {
  const response = await fetch("/api/payments/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ reference, transactionId }),
  });
  const data = (await response.json().catch(() => ({}))) as { message?: string };
  if (!response.ok) throw new Error(data.message || "La verifica del pagamento non è riuscita.");
}
