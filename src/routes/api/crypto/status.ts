import { createFileRoute } from "@tanstack/react-router";

/**
 * Reports whether the automatic crypto gateway has live API credentials.
 * Served as a plain route (not a server function) so it also works behind
 * proxies that block the server-function RPC path.
 */
export const Route = createFileRoute("/api/crypto/status")({
  server: {
    handlers: {
      GET: async () => {
        const { checkNowPaymentsKey } = await import("@/lib/crypto.server");
        const keyCheck = await checkNowPaymentsKey();
        // "Live" means NowPayments actually accepted the key — a key that is merely
        // present but rejected must not be shown as connected.
        return Response.json({ live: keyCheck.ok, keyCheck });
      },
    },
  },
});
