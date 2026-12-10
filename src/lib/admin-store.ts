import { dbUntyped } from "@/integrations/supabase/untyped";
import { paymentMethods } from "@/data/paymentMethods";

/** Data layer for the store admin: product overrides + checkout payment gateways. */

export type ProductKind = "part" | "engine" | "boat";

export type ProductOverride = {
  product_id: string;
  kind: ProductKind;
  price: number | null;
  stock: number | null;
  hidden: boolean;
  updated_at: string;
};

export type GatewayKind = "manual" | "automatic";
export type GatewayRegion = "USA" | "AU" | "Both";

export type Gateway = {
  id: string;
  label: string;
  region: GatewayRegion;
  note: string | null;
  kind: GatewayKind;
  enabled: boolean;
  details: string | null;
  sort_order: number;
};

export type StoreResult<T> = { rows: T[]; setupMissing: boolean; error: string | null };

/**
 * True when the admin tables have not been created in this Supabase project yet
 * (PostgREST reports a missing relation / schema cache entry).
 */
export function isSetupMissing(error: { code?: string; message?: string } | null | undefined) {
  if (!error) return false;
  if (error.code === "PGRST205" || error.code === "42P01" || error.code === "PGRST202") return true;
  return /could not find the table|does not exist|schema cache/i.test(error.message ?? "");
}

/** Gateways shown at checkout before the admin table exists. */
export function fallbackGateways(): Gateway[] {
  return paymentMethods.map((method, index) => ({
    id: method.id,
    label: method.label,
    region: method.region,
    note: method.note,
    kind: method.id === "crypto" ? "automatic" : "manual",
    enabled: true,
    details: null,
    sort_order: index + 1,
  }));
}

export async function loadProductOverrides(): Promise<StoreResult<ProductOverride>> {
  const { data, error } = await dbUntyped
    .from("store_product_overrides")
    .select("*")
    .order("updated_at", { ascending: false });

  if (error) {
    return {
      rows: [],
      setupMissing: isSetupMissing(error),
      error: isSetupMissing(error) ? null : (error.message as string),
    };
  }
  return { rows: (data ?? []) as ProductOverride[], setupMissing: false, error: null };
}

export async function saveProductOverride(input: {
  product_id: string;
  kind: ProductKind;
  price: number | null;
  stock: number | null;
  hidden: boolean;
}): Promise<{ error: string | null; setupMissing: boolean }> {
  const { error } = await dbUntyped.from("store_product_overrides").upsert(
    {
      ...input,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "product_id" },
  );
  if (error) {
    return {
      error: isSetupMissing(error) ? null : (error.message as string),
      setupMissing: isSetupMissing(error),
    };
  }
  return { error: null, setupMissing: false };
}

export async function deleteProductOverride(productId: string): Promise<{ error: string | null }> {
  const { error } = await dbUntyped
    .from("store_product_overrides")
    .delete()
    .eq("product_id", productId);
  return { error: error ? (error.message as string) : null };
}

export async function loadGateways(): Promise<StoreResult<Gateway>> {
  const { data, error } = await dbUntyped
    .from("store_payment_gateways")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error) {
    if (isSetupMissing(error)) return { rows: fallbackGateways(), setupMissing: true, error: null };
    return { rows: fallbackGateways(), setupMissing: false, error: error.message as string };
  }
  const rows = (data ?? []) as Gateway[];
  // An empty table means the seed was not run — show the store's defaults instead.
  return { rows: rows.length ? rows : fallbackGateways(), setupMissing: false, error: null };
}

export async function saveGateway(gateway: Gateway): Promise<{ error: string | null }> {
  const { error } = await dbUntyped
    .from("store_payment_gateways")
    .upsert({ ...gateway, updated_at: new Date().toISOString() }, { onConflict: "id" });
  return { error: error ? (error.message as string) : null };
}

export async function deleteGateway(id: string): Promise<{ error: string | null }> {
  const { error } = await dbUntyped.from("store_payment_gateways").delete().eq("id", id);
  return { error: error ? (error.message as string) : null };
}
