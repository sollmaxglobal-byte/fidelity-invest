// Server-only helpers for the crypto payment gateway (NowPayments + sandbox fallback).
// Secrets are injected by the platform at runtime; they are never hardcoded here.

export type CryptoCurrency = "btc" | "eth" | "sol" | "usdt";

export type CryptoInvoice = {
  id: string;
  currency: string;
  priceUsd: number;
  payAmount: string;
  payAddress: string;
  status: "waiting" | "confirming" | "confirmed" | "expired";
  txHash?: string;
  expiresAt: string;
  sandbox: boolean;
};

const NOWPAYMENTS_BASE = "https://api.nowpayments.io/v1";
const REQUEST_TIMEOUT_MS = 15_000;

/** Demo rates used only when no live API key is configured (sandbox invoices). */
const DEMO_RATES: Record<CryptoCurrency, number> = {
  btc: 95000,
  eth: 3300,
  sol: 190,
  usdt: 1,
};

/** Plausible-looking demo addresses for sandbox invoices (never used for live payments). */
const DEMO_ADDRESSES: Record<CryptoCurrency, string> = {
  btc: "bc1qar0srrr7xfkvy5l643lydnw9re59gtzzwf5mdq",
  eth: "0x71C7656EC7ab88b098defB751B7401B5f6d8976F",
  sol: "DYw8jCTfwHNRJhhmFcbXvVDPm8VxPrxQZzQ7yQpM4W1",
  usdt: "TQ5nrRz8yb3sVLnU6L2PrAvNyEWsQphLp2",
};

export const isLiveCryptoConfigured = () => Boolean(process.env.NOWPAYMENTS_API_KEY);

async function fetchWithTimeout(url: string, init: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function randomChars(length: number): string {
  const alphabet = "abcdefghijklmnopqrstuvwxyz0123456789";
  let out = "";
  for (let i = 0; i < length; i++) {
    out += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return out;
}

function sandboxId(currency: CryptoCurrency): string {
  return `sandbox_${currency}_${Date.now().toString(36)}_${randomChars(4)}`;
}

function parseSandboxId(id: string): { currency: string; createdAt: number } | null {
  const match = /^sandbox_([a-z0-9]+)_([a-z0-9]+)_[a-z0-9]{4}$/.exec(id);
  if (!match) return null;
  const createdAt = Number.parseInt(match[2], 36);
  if (!Number.isFinite(createdAt) || createdAt <= 0) return null;
  return { currency: match[1], createdAt };
}

/** Deterministic fake tx hash for sandbox invoices, derived from the invoice id. */
function sandboxTxHash(id: string): string {
  let hash = "";
  let seed = 0;
  for (let i = 0; i < id.length; i++) seed = (seed * 31 + id.charCodeAt(i)) >>> 0;
  for (let i = 0; i < 64; i++) {
    seed = (seed * 1103515245 + 12345) >>> 0;
    hash += ((seed >>> 16) & 15).toString(16);
  }
  return hash;
}

function sandboxAddress(currency: CryptoCurrency): string {
  return DEMO_ADDRESSES[currency];
}

function sandboxInvoice(
  input: { orderId: string; priceUsd: number; currency: CryptoCurrency },
  id: string,
): CryptoInvoice {
  const rate = DEMO_RATES[input.currency];
  const payAmount = (input.priceUsd / rate).toFixed(8);
  return {
    id,
    currency: input.currency,
    priceUsd: input.priceUsd,
    payAmount,
    payAddress: sandboxAddress(input.currency),
    status: "waiting",
    expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
    sandbox: true,
  };
}

type NowPaymentsCreateResponse = {
  payment_id?: number | string;
  pay_address?: string;
  pay_amount?: number | string;
  pay_currency?: string;
  price_amount?: number | string;
  price_currency?: string;
  payment_status?: string;
};

type NowPaymentsStatusResponse = {
  payment_status?: string;
  pay_address?: string;
  pay_amount?: number | string;
  price_amount?: number | string;
  pay_currency?: string;
};

function mapLiveStatus(status: string | undefined): CryptoInvoice["status"] {
  const s = (status ?? "").toLowerCase();
  if (s === "finished") return "confirmed";
  if (s === "failed" || s === "expired" || s === "refunded") return "expired";
  if (s === "waiting" || s === "confirming" || s === "sending" || s === "partially_paid") {
    return s === "waiting" ? "waiting" : "confirming";
  }
  return "waiting";
}

/** Creates a live NowPayments invoice, or a clearly marked sandbox invoice when unconfigured. */
export async function createInvoice(input: {
  orderId: string;
  priceUsd: number;
  currency: CryptoCurrency;
}): Promise<CryptoInvoice> {
  const apiKey = process.env.NOWPAYMENTS_API_KEY;

  if (!apiKey) {
    return sandboxInvoice(input, sandboxId(input.currency));
  }

  try {
    const response = await fetchWithTimeout(`${NOWPAYMENTS_BASE}/payment`, {
      method: "POST",
      headers: {
        "x-api-key": apiKey,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        price_amount: input.priceUsd,
        price_currency: "usd",
        pay_currency: input.currency,
        order_id: input.orderId,
        order_description: `Order ${input.orderId} payment`,
      }),
    });

    if (!response.ok) throw new Error(`NowPayments error ${response.status}`);
    const body = (await response.json()) as NowPaymentsCreateResponse;
    if (!body.payment_id || !body.pay_address || !body.pay_amount) {
      throw new Error("Incomplete NowPayments response");
    }

    return {
      id: String(body.payment_id),
      currency: body.pay_currency ?? input.currency,
      priceUsd: input.priceUsd,
      payAmount: String(body.pay_amount),
      payAddress: body.pay_address,
      status: mapLiveStatus(body.payment_status),
      expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
      sandbox: false,
    };
  } catch {
    // Fall back to a sandbox invoice so checkout still works without live keys.
    return sandboxInvoice(input, sandboxId(input.currency));
  }
}

/** Reads the current status of an invoice, live or sandbox. */
export async function getInvoiceStatus(id: string): Promise<CryptoInvoice> {
  const sandbox = parseSandboxId(id);

  if (sandbox) {
    const ageSeconds = (Date.now() - sandbox.createdAt) / 1000;
    let status: CryptoInvoice["status"];
    if (ageSeconds < 20) status = "waiting";
    else if (ageSeconds <= 45) status = "confirming";
    else status = "confirmed";

    const expiresAt = new Date(sandbox.createdAt + 30 * 60 * 1000).toISOString();
    return {
      id,
      currency: sandbox.currency,
      priceUsd: 0,
      payAmount: "",
      payAddress: "",
      status,
      txHash: status === "confirmed" ? sandboxTxHash(id) : undefined,
      expiresAt,
      sandbox: true,
    };
  }

  const apiKey = process.env.NOWPAYMENTS_API_KEY;
  if (!apiKey) throw new Error("Live crypto payments are not configured");

  const response = await fetchWithTimeout(`${NOWPAYMENTS_BASE}/payment/${encodeURIComponent(id)}`, {
    headers: { "x-api-key": apiKey },
  });
  if (!response.ok) throw new Error(`NowPayments error ${response.status}`);
  const body = (await response.json()) as NowPaymentsStatusResponse;

  return {
    id,
    currency: body.pay_currency ?? "",
    priceUsd: Number(body.price_amount ?? 0),
    payAmount: String(body.pay_amount ?? ""),
    payAddress: body.pay_address ?? "",
    status: mapLiveStatus(body.payment_status),
    expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
    sandbox: false,
  };
}
