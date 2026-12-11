export type KkiapayVerification = {
  success: boolean;
  amount: number | null;
  status: string;
  demo: boolean;
  raw?: unknown;
  message?: string;
};

export function isKkiapayLive(): boolean {
  return process.env.KKIAPAY_MODE === "live";
}

export function isKkiapayConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_KKIAPAY_PUBLIC_KEY &&
      process.env.KKIAPAY_PRIVATE_KEY &&
      process.env.KKIAPAY_SECRET_KEY,
  );
}

/**
 * Verifica una transazione lato server (obbligatorio per evitare la frode).
 * Documentazione : POST /api/v1/transactions/status
 */
export async function verifyKkiapayTransaction(transactionId: string): Promise<KkiapayVerification> {
  if (!isKkiapayLive()) {
    return {
      success: true,
      amount: null,
      status: "SUCCESS",
      demo: true,
      message: "Pagamento simulato in modalità dimostrazione.",
    };
  }

  if (!isKkiapayConfigured()) {
    return {
      success: false,
      amount: null,
      status: "NOT_CONFIGURED",
      demo: false,
      message: "Le chiavi Kkiapay non sono configurate.",
    };
  }

  const baseUrl =
    process.env.NEXT_PUBLIC_KKIAPAY_SANDBOX === "true"
      ? "https://api-sandbox.kkiapay.me"
      : "https://api.kkiapay.me";

  try {
    const response = await fetch(`${baseUrl}/api/v1/transactions/status`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.NEXT_PUBLIC_KKIAPAY_PUBLIC_KEY || "",
        "x-private-key": process.env.KKIAPAY_PRIVATE_KEY || "",
        "x-secret-key": process.env.KKIAPAY_SECRET_KEY || "",
      },
      body: JSON.stringify({ transactionId }),
      signal: AbortSignal.timeout(15_000),
      cache: "no-store",
    });

    const data = (await response.json().catch(() => ({}))) as {
      status?: string;
      amount?: number;
      reason?: string;
    };

    if (!response.ok) {
      return {
        success: false,
        amount: null,
        status: data.status || `HTTP_${response.status}`,
        demo: false,
        raw: data,
        message: data.reason || "Transaction introuvable.",
      };
    }

    return {
      success: data.status === "SUCCESS",
      amount: typeof data.amount === "number" ? data.amount : null,
      status: data.status || "UNKNOWN",
      demo: false,
      raw: data,
    };
  } catch (error) {
    return {
      success: false,
      amount: null,
      status: "NETWORK_ERROR",
      demo: false,
      message: error instanceof Error ? error.message : "Erreur de vérification Kkiapay.",
    };
  }
}
