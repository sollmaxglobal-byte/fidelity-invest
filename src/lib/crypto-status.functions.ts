import { createServerFn } from "@tanstack/react-start";

/** Reports whether the automatic crypto gateway has live API credentials. */
export const getCryptoGatewayStatus = createServerFn({ method: "GET" }).handler(async () => {
  const { checkNowPaymentsKey } = await import("@/lib/crypto.server");
  const keyCheck = await checkNowPaymentsKey();
  // "Live" means NowPayments actually accepted the key — a key that is merely
  // present but rejected must not be shown as connected.
  return { live: keyCheck.ok, keyCheck };
});
