import { createServerFn } from "@tanstack/react-start";

const CURRENCIES = ["btc", "eth", "sol", "usdt"] as const;
type CurrencyId = (typeof CURRENCIES)[number];

/** Creates a NowPayments (or sandbox) crypto invoice for an order. */
export const createCryptoInvoice = createServerFn({ method: "POST" })
  .inputValidator((data: { orderId: string; priceUsd: number; currency: string }) => {
    if (typeof data.orderId !== "string" || data.orderId.length < 1 || data.orderId.length > 80)
      throw new Error("Invalid order id");
    if (
      typeof data.priceUsd !== "number" ||
      !Number.isFinite(data.priceUsd) ||
      data.priceUsd < 1 ||
      data.priceUsd > 1000000
    )
      throw new Error("Invalid price");
    if (!CURRENCIES.includes(data.currency as CurrencyId)) throw new Error("Unsupported currency");
    return data as { orderId: string; priceUsd: number; currency: CurrencyId };
  })
  .handler(async ({ data }) => {
    const { createInvoice } = await import("@/lib/crypto.server");
    try {
      return {
        invoice: await createInvoice({
          orderId: data.orderId,
          priceUsd: data.priceUsd,
          currency: data.currency,
        }),
        error: null,
      };
    } catch (error) {
      // Return the reason as data: a thrown server-fn error can be sanitised in
      // production, and the buyer must know the live invoice was not created.
      return {
        invoice: null,
        error: (error as Error)?.message || "Could not create the crypto invoice",
      };
    }
  });

/** Polls the current status of a crypto invoice. */
export const checkCryptoInvoice = createServerFn({ method: "POST" })
  .inputValidator((data: { id: string }) => {
    if (typeof data.id !== "string" || data.id.length < 1 || data.id.length > 120)
      throw new Error("Invalid invoice id");
    return data;
  })
  .handler(async ({ data }) => {
    const { getInvoiceStatus } = await import("@/lib/crypto.server");
    return getInvoiceStatus(data.id);
  });
