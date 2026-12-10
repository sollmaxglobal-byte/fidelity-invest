import { createFileRoute } from "@tanstack/react-router";

/**
 * NOWPayments IPN (push notification) receiver.
 * Point the IPN callback URL in the NOWPayments dashboard at /api/nowpayments/ipn.
 * Every notification is authenticated with the IPN secret key.
 */
export const Route = createFileRoute("/api/nowpayments/ipn")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { handleIpn } = await import("@/lib/crypto.server");
        return handleIpn(request);
      },
    },
  },
});
