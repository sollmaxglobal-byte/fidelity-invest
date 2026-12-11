import { dbUntyped } from "@/integrations/supabase/untyped";
import { storeInfo, warehouses } from "@/data/site";

/* ------------------------------------------------------------------ */
/* Site settings                                                       */
/* ------------------------------------------------------------------ */

export type StoreSettings = {
  store_name: string | null;
  contact_email: string | null;
  sales_email: string | null;
  phone: string | null;
  address: string | null;
  hours: string | null;
  address_au: string | null;
  phone_au: string | null;
  whatsapp_au: string | null;
  address_us: string | null;
  phone_us: string | null;
  whatsapp_us: string | null;
  announcement: string | null;
  announcement_enabled: boolean;
  tawk_property_id: string | null;
  tawk_widget_id: string | null;
  live_chat_enabled: boolean;
};

const auWarehouse = warehouses.find((warehouse) => warehouse.id === "au");
const usWarehouse = warehouses.find((warehouse) => warehouse.id === "us");

export const defaultSettings: StoreSettings = {
  store_name: storeInfo.name,
  contact_email: storeInfo.email,
  sales_email: storeInfo.email,
  phone: storeInfo.phone,
  address: storeInfo.address,
  hours: storeInfo.hours,
  address_au: auWarehouse?.address ?? null,
  phone_au: auWarehouse?.phone ?? null,
  whatsapp_au: auWarehouse?.whatsapp ?? null,
  address_us: usWarehouse?.address ?? null,
  phone_us: usWarehouse?.phone ?? null,
  whatsapp_us: usWarehouse?.whatsapp ?? null,
  announcement: "",
  announcement_enabled: false,
  tawk_property_id: "6b15b793809e483cac5b2b1e",
  tawk_widget_id: "1k96da6an",
  live_chat_enabled: true,
};

export async function loadSettings(): Promise<StoreSettings> {
  const { data, error } = await dbUntyped
    .from("store_settings")
    .select("*")
    .eq("id", "default")
    .maybeSingle();
  if (error || !data) return defaultSettings;
  // Empty columns fall back to the built-in defaults instead of blanking the store.
  const defined = Object.fromEntries(
    Object.entries(data).filter(([, value]) => value !== null && value !== undefined),
  );
  return { ...defaultSettings, ...defined } as StoreSettings;
}

export async function saveSettings(patch: Partial<StoreSettings>): Promise<void> {
  const { error } = await dbUntyped
    .from("store_settings")
    .upsert({ id: "default", ...patch, updated_at: new Date().toISOString() });
  if (error) throw new Error(error.message);
}

/* ------------------------------------------------------------------ */
/* Contact messages                                                    */
/* ------------------------------------------------------------------ */

export type ContactMessage = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  status: "new" | "read" | "archived";
  created_at: string;
};

export async function submitContactMessage(input: {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
}): Promise<void> {
  const { error } = await dbUntyped.from("contact_messages").insert({
    name: input.name,
    email: input.email,
    phone: input.phone || null,
    subject: input.subject,
    message: input.message,
  });
  if (error) throw new Error(error.message);
}

export async function loadMessages(): Promise<ContactMessage[]> {
  const { data, error } = await dbUntyped
    .from("contact_messages")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as ContactMessage[];
}

export async function setMessageStatus(
  id: string,
  status: ContactMessage["status"],
): Promise<void> {
  const { error } = await dbUntyped.from("contact_messages").update({ status }).eq("id", id);
  if (error) throw new Error(error.message);
}

export async function deleteMessage(id: string): Promise<void> {
  const { error } = await dbUntyped.from("contact_messages").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

/* ------------------------------------------------------------------ */
/* Discounts                                                           */
/* ------------------------------------------------------------------ */

export type Discount = {
  id: string;
  code: string;
  label: string;
  kind: "percent" | "fixed";
  value: number;
  active: boolean;
  show_on_home: boolean;
  ends_at: string | null;
  created_at: string;
};

export type DiscountInput = {
  code: string;
  label: string;
  kind: "percent" | "fixed";
  value: number;
  active: boolean;
  show_on_home: boolean;
  ends_at: string | null;
};

export function discountIsLive(discount: Discount, now = Date.now()): boolean {
  if (!discount.active) return false;
  if (discount.ends_at && new Date(discount.ends_at).getTime() <= now) return false;
  return true;
}

export async function loadDiscounts(): Promise<Discount[]> {
  const { data, error } = await dbUntyped
    .from("store_discounts")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as Discount[];
}

export async function saveDiscount(input: DiscountInput, id?: string): Promise<void> {
  const payload = { ...input, code: input.code.trim().toUpperCase() };
  const { error } = id
    ? await dbUntyped.from("store_discounts").update(payload).eq("id", id)
    : await dbUntyped.from("store_discounts").insert(payload);
  if (error) throw new Error(error.message);
}

export async function deleteDiscount(id: string): Promise<void> {
  const { error } = await dbUntyped.from("store_discounts").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

/* ------------------------------------------------------------------ */
/* Custom products                                                     */
/* ------------------------------------------------------------------ */

export type CustomProduct = {
  id: string;
  slug: string;
  name: string;
  brand: string | null;
  category: string;
  subcategory: string | null;
  price: number;
  stock: number;
  sku: string | null;
  description: string | null;
  image: string | null;
  visible: boolean;
  created_at: string;
};

export type CustomProductInput = Omit<CustomProduct, "id" | "created_at">;

export function slugifyProduct(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export async function loadCustomProducts(): Promise<CustomProduct[]> {
  const { data, error } = await dbUntyped
    .from("store_products")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as CustomProduct[];
}

export async function saveCustomProduct(input: CustomProductInput, id?: string): Promise<void> {
  const payload = { ...input, slug: input.slug || slugifyProduct(input.name) };
  const { error } = id
    ? await dbUntyped.from("store_products").update(payload).eq("id", id)
    : await dbUntyped.from("store_products").insert(payload);
  if (error) throw new Error(error.message);
}

export async function deleteCustomProduct(id: string): Promise<void> {
  const { error } = await dbUntyped.from("store_products").delete().eq("id", id);
  if (error) throw new Error(error.message);
}
