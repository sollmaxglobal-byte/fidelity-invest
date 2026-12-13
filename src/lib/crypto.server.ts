// Server-only helpers for the crypto payment gateway (NowPayments + sandbox fallback).
// Secrets are injected by the platform at runtime; they are never hardcoded here.

import { createHmac, timingSafeEqual } from "node:crypto";

export type CryptoCurrency = "btc" | "eth" | "sol" | "usdt";

export type CryptoInvoice = {
  id: string;
  /** Base asset the buyer chose: btc, eth, sol or usdt. */
  currency: string;
  /** Network label for multi-chain assets (e.g. TRC20 for USDT). */
  network?: string;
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
/** NOWPayments keeps a payment address payable for 20 minutes. */
const INVOICE_TTL_MS = 20 * 60 * 1000;

/**
 * NOWPayments rejects a bare "usdt" (it needs the network). Each entry is tried in
 * order until the gateway accepts it, so USDT works on whichever chain the merchant
 * has enabled (TRC20 is the cheapest and the default).
 */
const PAY_CURRENCY_CANDIDATES: Record<CryptoCurrency, { code: string; network?: string }[]> = {
  btc: [{ code: "btc" }],
  eth: [{ code: "eth" }],
  sol: [{ code: "sol" }],
  usdt: [
    { code: "usdttrc20", network: "TRC20" },
    { code: "usdterc20", network: "ERC20" },
    { code: "usdtbsc", network: "BSC" },
    { code: "usdtsol", network: "Solana" },
  ],
};

/** Turns a NOWPayments pay_currency code back into the asset + network the UI shows. */
function describePayCurrency(code: string): { currency: string; network?: string } {
  const normalized = code.toLowerCase();
  for (const [asset, options] of Object.entries(PAY_CURRENCY_CANDIDATES)) {
    const match = options.find((option) => option.code === normalized);
    if (match) return { currency: asset, network: match.network };
  }
  return { currency: normalized };
}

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

export type CryptoCredentials = {
  apiKey: string | null;
  ipnSecret: string | null;
  source: "admin" | "env" | "none";
};

/**
 * Credentials the gateway uses. Keys an admin saved in /admin → Gateways win, because a
 * hosted deployment does not always carry the NOWPayments key as an environment variable;
 * the server environment is the fallback.
 */
export async function loadCryptoCredentials(): Promise<CryptoCredentials> {
  let savedKey: string | null = null;
  let savedSecret: string | null = null;
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = supabaseAdmin as any;
    const { data } = await db
      .from("store_crypto_settings")
      .select("nowpayments_api_key,nowpayments_ipn_secret")
      .eq("id", "default")
      .maybeSingle();
    savedKey = typeof data?.nowpayments_api_key === "string" ? data.nowpayments_api_key : null;
    savedSecret =
      typeof data?.nowpayments_ipn_secret === "string" ? data.nowpayments_ipn_secret : null;
  } catch {
    // No service-role access or the settings table is missing — fall back to the environment.
  }

  const apiKey = savedKey?.trim() || process.env.NOWPAYMENTS_API_KEY?.trim() || null;
  const ipnSecret = savedSecret?.trim() || process.env.NOWPAYMENTS_IPN_SECRET?.trim() || null;
  const source: CryptoCredentials["source"] = savedKey?.trim() ? "admin" : apiKey ? "env" : "none";

  return { apiKey, ipnSecret, source };
}

async function fetchWithTimeout(url: string, init: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(url, { ...init, signal: controller.signal });
    // Some hosted runtimes wrap fetch; never let a missing response turn into
    // "Cannot read properties of undefined (reading 'ok')" further down.
    if (!response || typeof response.ok !== "boolean") {
      throw new Error("the server's fetch returned no HTTP response");
    }
    return response;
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
  created_at?: string;
};

function mapLiveStatus(status: string | undefined): CryptoInvoice["status"] {
  const s = (status ?? "").toLowerCase();
  if (s === "finished") return "confirmed";
  if (s === "failed" || s === "expired" || s === "refunded") return "expired";
  if (s === "waiting") return "waiting";
  if (s === "confirming" || s === "confirmed" || s === "sending" || s === "partially_paid") {
    return "confirming";
  }
  return "waiting";
}

type ApiError = { detail: string; code: string; message: string };

/** Pulls the reason out of a NowPayments error body so the buyer sees why it failed. */
async function readApiError(response: Response): Promise<ApiError> {
  let detail = `HTTP ${response.status}`;
  let code = "";
  let message = "";
  try {
    const body = (await response.json()) as { message?: string; error?: string; code?: string };
    code = body?.code ?? "";
    message = body?.message || body?.error || "";
    if (message) detail = `${message} (HTTP ${response.status})`;
  } catch {
    // keep the status code
  }
  return { detail, code, message };
}

/**
 * Creates a live NowPayments invoice.
 *
 * A sandbox (test) invoice is returned ONLY when no API key is configured at all,
 * which is a local-development convenience. Once a live key exists, a failed call
 * throws: it must never hand a buyer a test address to send real money to.
 */
export async function createInvoice(input: {
  orderId: string;
  priceUsd: number;
  currency: CryptoCurrency;
  /** Public URL NOWPayments should POST the IPN to (derived from the buyer's origin). */
  ipnCallbackUrl?: string | null;
}): Promise<CryptoInvoice> {
  const { apiKey } = await loadCryptoCredentials();

  if (!apiKey) {
    return sandboxInvoice(input, sandboxId(input.currency));
  }

  const candidates = PAY_CURRENCY_CANDIDATES[input.currency];
  let lastError: ApiError | null = null;

  for (const candidate of candidates) {
    let response: Response;
    try {
      response = await fetchWithTimeout(`${NOWPAYMENTS_BASE}/payment`, {
        method: "POST",
        headers: {
          "x-api-key": apiKey,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          price_amount: input.priceUsd,
          price_currency: "usd",
          pay_currency: candidate.code,
          order_id: input.orderId,
          order_description: `Order ${input.orderId} payment`,
          ...(input.ipnCallbackUrl ? { ipn_callback_url: input.ipnCallbackUrl } : {}),
        }),
      });
    } catch (error) {
      console.error("[nowpayments] could not reach the API:", error);
      throw new Error(
        "Could not reach NowPayments to create a live invoice. Please try again, or choose another payment method.",
      );
    }

    if (response.ok) {
      const body = (await response.json()) as NowPaymentsCreateResponse;
      if (!body.payment_id || !body.pay_address || !body.pay_amount) {
        console.error("[nowpayments] incomplete response:", body);
        throw new Error(
          "NowPayments returned an incomplete invoice. No payment address was generated — please choose another payment method or contact us.",
        );
      }
      const described = describePayCurrency(body.pay_currency ?? candidate.code);
      return {
        id: String(body.payment_id),
        currency: described.currency,
        network: described.network ?? candidate.network,
        priceUsd: input.priceUsd,
        payAmount: String(body.pay_amount),
        payAddress: body.pay_address,
        status: mapLiveStatus(body.payment_status),
        expiresAt: new Date(Date.now() + INVOICE_TTL_MS).toISOString(),
        sandbox: false,
      };
    }

    const error = await readApiError(response);
    console.error(`[nowpayments] invoice rejected for ${candidate.code}: ${error.detail}`);
    lastError = error;
    // Only a coin/network the merchant has not enabled is worth retrying on another
    // chain; any other rejection (amount too low, bad key) applies to every candidate.
    const retryable =
      response.status === 400 && /not allowed|not enabled|unsupported/i.test(error.message);
    if (!retryable) break;
  }

  if (lastError && /AMOUNT_MINIMAL_ERROR/i.test(lastError.code)) {
    throw new Error(
      `This order total is below the minimum amount NowPayments accepts for ${input.currency.toUpperCase()}. Please choose another payment method or contact us.`,
    );
  }
  throw new Error(
    `NowPayments could not create a live invoice: ${
      lastError?.detail ?? "unknown error"
    }. No payment address was generated — please choose another payment method or contact us.`,
  );
}

export type NowPaymentsKeyCheck = {
  configured: boolean;
  ok: boolean;
  reason: string;
  source: CryptoCredentials["source"];
};

/**
 * Asks NowPayments whether the API key this server holds is actually accepted.
 * A missing or rejected key is why checkout keeps showing a test invoice.
 */
export async function checkNowPaymentsKey(): Promise<NowPaymentsKeyCheck> {
  let credentials: CryptoCredentials;
  try {
    credentials = await loadCryptoCredentials();
  } catch {
    return {
      configured: false,
      ok: false,
      reason: "Could not read the saved NOWPayments keys on this server.",
      source: "none",
    };
  }
  const { apiKey, source } = credentials;
  if (!apiKey) {
    return {
      configured: false,
      ok: false,
      reason:
        "No NOWPayments API key is saved in the admin panel or set on this server, so crypto invoices run in test mode.",
      source,
    };
  }

  try {
    const response = await fetchWithTimeout(`${NOWPAYMENTS_BASE}/merchant/coins`, {
      headers: { "x-api-key": apiKey },
    });
    if (response.ok) {
      return {
        configured: true,
        ok: true,
        reason: "NowPayments accepted this API key",
        source,
      };
    }

    let detail = `HTTP ${response.status}`;
    try {
      const body = (await response.json()) as { message?: string };
      if (body?.message) detail = `${body.message} (HTTP ${response.status})`;
    } catch {
      // keep the status code
    }
    return {
      configured: true,
      ok: false,
      reason: `NowPayments rejected this API key: ${detail}. Check the key, and that this server's IP is allowed for it in NowPayments.`,
      source,
    };
  } catch (error) {
    return {
      configured: true,
      ok: false,
      reason: `Could not reach NowPayments from this server (${
        (error as Error)?.message ?? "request failed"
      }).`,
      source,
    };
  }
}

/**
 * NOWPayments signs IPNs with HMAC-SHA512 over the JSON body with its keys sorted
 * alphabetically, using the IPN secret key from the dashboard.
 */
function sortedJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(sortedJson).join(",")}]`;
  if (value && typeof value === "object") {
    const entries = Object.keys(value as Record<string, unknown>)
      .sort()
      .map(
        (key) => `${JSON.stringify(key)}:${sortedJson((value as Record<string, unknown>)[key])}`,
      );
    return `{${entries.join(",")}}`;
  }
  return JSON.stringify(value);
}

export function verifyIpnSignature(
  payload: unknown,
  signature: string,
  ipnSecret: string,
): boolean {
  if (!signature) return false;
  const expected = createHmac("sha512", ipnSecret).update(sortedJson(payload)).digest("hex");
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(signature.trim().toLowerCase(), "utf8");
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * Marks the matching order as confirmed. Needs a service-role key because the
 * orders table only grants updates to authenticated admins.
 */
async function confirmOrder(orderNumber: string): Promise<boolean> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return false;
  try {
    const response = await fetchWithTimeout(
      `${url}/rest/v1/orders?order_number=eq.${encodeURIComponent(orderNumber)}`,
      {
        method: "PATCH",
        headers: {
          apikey: key,
          authorization: `Bearer ${key}`,
          "content-type": "application/json",
          prefer: "return=minimal",
        },
        body: JSON.stringify({ status: "confirmed", updated_at: new Date().toISOString() }),
      },
    );
    return response.ok;
  } catch {
    return false;
  }
}

/** Handles a NOWPayments IPN: verifies the signature, then confirms paid orders. */
export async function handleIpn(request: Request): Promise<Response> {
  const { ipnSecret } = await loadCryptoCredentials();
  if (!ipnSecret) {
    return Response.json({ ok: false, error: "IPN secret not configured" }, { status: 503 });
  }

  const raw = await request.text();
  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON body" }, { status: 400 });
  }

  const signature = request.headers.get("x-nowpayments-sig") ?? "";
  if (!verifyIpnSignature(payload, signature, ipnSecret)) {
    return Response.json({ ok: false, error: "Invalid signature" }, { status: 401 });
  }

  const status = String(payload.payment_status ?? "").toLowerCase();
  const orderId = payload.order_id ? String(payload.order_id) : "";
  const paid = status === "finished" || status === "confirmed";
  const orderUpdated = paid && orderId ? await confirmOrder(orderId) : false;

  return Response.json({ ok: true, paymentStatus: status, orderId, paid, orderUpdated });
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

  const { apiKey } = await loadCryptoCredentials();
  if (!apiKey) throw new Error("Live crypto payments are not configured");

  const response = await fetchWithTimeout(`${NOWPAYMENTS_BASE}/payment/${encodeURIComponent(id)}`, {
    headers: { "x-api-key": apiKey },
  });
  if (!response.ok) throw new Error(`NowPayments error ${response.status}`);
  const body = (await response.json()) as NowPaymentsStatusResponse;

  // Expiry is anchored to when the invoice was created, so polling never resets it.
  const createdMs = body.created_at ? new Date(body.created_at).getTime() : Date.now();
  const described = describePayCurrency(body.pay_currency ?? "");

  return {
    id,
    currency: described.currency,
    network: described.network,
    priceUsd: Number(body.price_amount ?? 0),
    payAmount: String(body.pay_amount ?? ""),
    payAddress: body.pay_address ?? "",
    status: mapLiveStatus(body.payment_status),
    expiresAt: new Date(
      (Number.isFinite(createdMs) ? createdMs : Date.now()) + INVOICE_TTL_MS,
    ).toISOString(),
    sandbox: false,
  };
}
