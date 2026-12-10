import { createServerFn } from "@tanstack/react-start";

/** Reports whether the automatic crypto gateway has live API credentials. */
export const getCryptoGatewayStatus = createServerFn({ method: "GET" }).handler(async () => {
  const { isLiveCryptoConfigured } = await import("@/lib/crypto.server");
  return { live: isLiveCryptoConfigured() };
});
