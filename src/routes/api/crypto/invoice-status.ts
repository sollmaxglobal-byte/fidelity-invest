import { createFileRoute } from "@tanstack/react-router";

/** Reads the current status of a crypto invoice, live or sandbox. */
export const Route = createFileRoute("/api/crypto/invoice-status")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: { id?: unknown };
        try {
          body = await request.json();
        } catch {
          return Response.json({ error: "Invalid request" }, { status: 400 });
        }

        const { id } = body;
        if (typeof id !== "string" || id.length < 1 || id.length > 120)
          return Response.json({ error: "Invalid invoice id" }, { status: 400 });

        const { getInvoiceStatus } = await import("@/lib/crypto.server");
        try {
          return Response.json(await getInvoiceStatus(id));
        } catch (error) {
          return Response.json(
            { error: (error as Error)?.message || "Could not read the invoice" },
            { status: 502 },
          );
        }
      },
    },
  },
});
