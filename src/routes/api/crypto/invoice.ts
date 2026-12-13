import { createFileRoute } from "@tanstack/react-router";

const CURRENCIES = ["btc", "eth", "sol", "usdt"] as const;
type CurrencyId = (typeof CURRENCIES)[number];

const badRequest = (error: string) => Response.json({ invoice: null, error }, { status: 400 });

/** Creates a live NowPayments crypto invoice for an order. */
export const Route = createFileRoute("/api/crypto/invoice")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: { orderId?: unknown; priceUsd?: unknown; currency?: unknown; origin?: unknown };
        try {
          body = await request.json();
        } catch {
          return badRequest("Invalid request");
        }

        const { orderId, priceUsd, currency } = body;

        // The buyer's own origin is the only URL NOWPayments can reach back on, so the
        // IPN lands on this deployment without any dashboard configuration.
        const originCandidate =
          typeof body.origin === "string" && /^https?:\/\//i.test(body.origin)
            ? body.origin
            : new URL(request.url).origin;
        const ipnCallbackUrl = `${originCandidate.replace(/\/+$/, "")}/api/nowpayments/ipn`;
        if (typeof orderId !== "string" || orderId.length < 1 || orderId.length > 80)
          return badRequest("Invalid order id");
        if (
          typeof priceUsd !== "number" ||
          !Number.isFinite(priceUsd) ||
          priceUsd < 1 ||
          priceUsd > 1000000
        )
          return badRequest("Invalid price");
        if (!CURRENCIES.includes(currency as CurrencyId)) return badRequest("Unsupported currency");

        const { createInvoice } = await import("@/lib/crypto.server");
        try {
          const invoice = await createInvoice({
            orderId,
            priceUsd,
            currency: currency as CurrencyId,
            ipnCallbackUrl,
          });
          return Response.json({ invoice, error: null });
        } catch (error) {
          // Return the reason as data: the buyer must know the live invoice was not created.
          return Response.json({
            invoice: null,
            error: (error as Error)?.message || "Could not create the crypto invoice",
          });
        }
      },
    },
  },
});
