import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { checkNowPaymentsKey, loadCryptoCredentials } from "./crypto.server";

/** Admin-only read/save of the NOWPayments keys. Values never leave the server unmasked. */

export type CryptoSettingsView = {
  apiKeySaved: boolean;
  apiKeyHint: string | null;
  ipnSecretSaved: boolean;
  source: "admin" | "env" | "none";
  keyCheck: { configured: boolean; ok: boolean; reason: string; source: string };
};

/** The view must always carry a key check: the admin panel reads it after saving. */
async function safeKeyCheck(): Promise<CryptoSettingsView["keyCheck"]> {
  try {
    return await checkNowPaymentsKey();
  } catch (error) {
    return {
      configured: false,
      ok: false,
      reason: `Could not verify the key: ${(error as Error)?.message ?? "unknown error"}`,
      source: "none",
    };
  }
}

async function currentView(): Promise<CryptoSettingsView> {
  const credentials = await loadCryptoCredentials();
  return {
    apiKeySaved: Boolean(credentials.apiKey),
    apiKeyHint: credentials.apiKey ? `…${credentials.apiKey.slice(-4)}` : null,
    ipnSecretSaved: Boolean(credentials.ipnSecret),
    source: credentials.source,
    keyCheck: await safeKeyCheck(),
  };
}

/** Trims a pasted key; an over-long value is almost certainly not a key. */
function cleanKey(value: unknown, label: string): string | null {
  if (typeof value !== "string") return null;
  const next = value.trim();
  if (next.length > 200) throw new Error(`That ${label} is too long — paste only the key itself.`);
  return next || null;
}

export const getCryptoSettings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!isAdmin) throw new Error("Forbidden");
    return currentView();
  });

export const saveCryptoSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { apiKey?: string; ipnSecret?: string }) => input)
  .handler(async ({ data, context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!isAdmin) throw new Error("Forbidden");

    const patch: Record<string, string | null | undefined> = {};
    if (data.apiKey !== undefined) patch.nowpayments_api_key = cleanKey(data.apiKey, "API key");
    if (data.ipnSecret !== undefined)
      patch.nowpayments_ipn_secret = cleanKey(data.ipnSecret, "IPN secret");
    const fields = Object.keys(patch);
    if (fields.length === 0) return currentView();

    try {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const db = supabaseAdmin as any;
      const { error } = await db
        .from("store_crypto_settings")
        .upsert({ id: "default", ...patch, updated_at: new Date().toISOString() });
      if (error) throw new Error(error.message);
    } catch (error) {
      throw new Error(
        `Could not save the keys: ${(error as Error).message}. This server needs SUPABASE_SERVICE_ROLE_KEY to store them.`,
      );
    }

    return currentView();
  });
