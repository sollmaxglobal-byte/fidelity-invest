import { createServerFn } from "@tanstack/react-start";

/** Reports whether the automatic crypto gateway has live API credentials. */
export const getCryptoGatewayStatus = createServerFn({ method: "GET" }).handler(async () => {
  const { isLiveCryptoConfigured, checkNowPaymentsKey } = await import("@/lib/crypto.server");
  return { live: isLiveCryptoConfigured(), keyCheck: await checkNowPaymentsKey() };
});
