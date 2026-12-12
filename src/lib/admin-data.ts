import { dbUntyped } from "@/integrations/supabase/untyped";
import { supabase } from "@/integrations/supabase/client";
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
/* Products                                                            */
/* ------------------------------------------------------------------ */

export type ProductType =
  "outboard-motor" | "boat" | "outboard-part" | "boat-part" | "sterndrive-part";

export type ProductStatus = "draft" | "published" | "archived";
export type ProductCta = "add-to-cart" | "quote";
export type ProductImage = { url: string; alt?: string };
export type ProductShipping = {
  warehouse?: string;
  weight?: string;
  dimensions?: string;
  method?: "parcel" | "freight";
};

export type CustomProduct = {
  id: string;
  slug: string;
  name: string;
  brand: string | null;
  model: string | null;
  category: string;
  subcategory: string | null;
  sku: string | null;
  part_number: string | null;
  oem_number: string | null;
  replacement_numbers: string | null;
  product_type: ProductType;
  condition: string | null;
  price: number;
  sale_price: number | null;
  sale_starts_at: string | null;
  sale_ends_at: string | null;
  stock: number;
  description: string | null;
  image: string | null;
  images: ProductImage[];
  details: Record<string, string>;
  shipping: ProductShipping;
  cta: ProductCta;
  status: ProductStatus;
  keep_sold_visible: boolean;
  visible: boolean;
  seo_title: string | null;
  seo_description: string | null;
  previous_slugs: string[];
  related_slugs: string[];
  top_seller: boolean;
  used_inventory: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string | null;
};

export type CustomProductInput = Omit<CustomProduct, "id" | "created_at" | "updated_at">;

export type ProductRedirect = { slug: string; product_id: string };

export function slugifyProduct(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** True when PostgREST reports a column the catalogue migration adds. */
export function isMissingColumn(error: { code?: string; message?: string } | null | undefined) {
  if (!error) return false;
  if (error.code === "42703" || error.code === "PGRST204") return true;
  return /column .* does not exist|could not find the '.*' column/i.test(error.message ?? "");
}

function asRecord(value: unknown): Record<string, string> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>)
      .filter(([, entry]) => entry !== null && entry !== undefined)
      .map(([key, entry]) => [key, String(entry)]),
  );
}

function asImages(value: unknown, image: string | null, name: string): ProductImage[] {
  const list = Array.isArray(value)
    ? value
        .filter((entry): entry is Record<string, unknown> => !!entry && typeof entry === "object")
        .map((entry) => ({ url: String(entry.url ?? ""), alt: String(entry.alt ?? "") }))
        .filter((entry) => entry.url)
    : [];
  if (list.length) return list;
  return image ? [{ url: image, alt: name }] : [];
}

function normaliseProduct(row: Record<string, unknown>): CustomProduct {
  const name = String(row.name ?? "");
  const image = (row.image as string | null) ?? null;
  const status = (row.status as ProductStatus) ?? (row.visible ? "published" : "draft");
  const shipping = (row.shipping ?? {}) as Record<string, unknown>;
  return {
    id: String(row.id),
    slug: String(row.slug ?? ""),
    name,
    brand: (row.brand as string | null) ?? null,
    model: (row.model as string | null) ?? null,
    category: String(row.category ?? "outboard-parts"),
    subcategory: (row.subcategory as string | null) ?? null,
    sku: (row.sku as string | null) ?? null,
    part_number: (row.part_number as string | null) ?? null,
    oem_number: (row.oem_number as string | null) ?? null,
    replacement_numbers: (row.replacement_numbers as string | null) ?? null,
    product_type: (row.product_type as ProductType) ?? "outboard-part",
    condition: (row.condition as string | null) ?? null,
    price: Number(row.price ?? 0),
    sale_price: row.sale_price == null ? null : Number(row.sale_price),
    sale_starts_at: (row.sale_starts_at as string | null) ?? null,
    sale_ends_at: (row.sale_ends_at as string | null) ?? null,
    stock: Number(row.stock ?? 0),
    description: (row.description as string | null) ?? null,
    image,
    images: asImages(row.images, image, name),
    details: asRecord(row.details),
    shipping: {
      warehouse: (shipping.warehouse as string) || undefined,
      weight: (shipping.weight as string) || undefined,
      dimensions: (shipping.dimensions as string) || undefined,
      method:
        shipping.method === "freight"
          ? "freight"
          : shipping.method === "parcel"
            ? "parcel"
            : undefined,
    },
    cta: row.cta === "quote" ? "quote" : "add-to-cart",
    status,
    keep_sold_visible: row.keep_sold_visible !== false,
    visible: row.visible !== false,
    seo_title: (row.seo_title as string | null) ?? null,
    seo_description: (row.seo_description as string | null) ?? null,
    previous_slugs: Array.isArray(row.previous_slugs) ? (row.previous_slugs as string[]) : [],
    related_slugs: Array.isArray(row.related_slugs) ? (row.related_slugs as string[]) : [],
    top_seller: row.top_seller === true,
    used_inventory: row.used_inventory === true,
    sort_order: Number(row.sort_order ?? 0),
    created_at: String(row.created_at ?? new Date().toISOString()),
    updated_at: (row.updated_at as string | null) ?? null,
  };
}

export async function loadCustomProducts(): Promise<CustomProduct[]> {
  const { data, error } = await dbUntyped
    .from("store_products")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return ((data ?? []) as Record<string, unknown>[])
    .map(normaliseProduct)
    .sort((a, b) => a.sort_order - b.sort_order);
}

export async function loadProductRedirects(): Promise<ProductRedirect[]> {
  const { data, error } = await dbUntyped
    .from("store_product_redirects")
    .select("slug, product_id");
  if (error) return [];
  return (data ?? []) as ProductRedirect[];
}

/** Columns the original store_products table always has. */
function basePayload(payload: Record<string, unknown>, withSubcategory: boolean) {
  const base: Record<string, unknown> = {
    slug: payload.slug,
    name: payload.name,
    brand: payload.brand,
    category: payload.category,
    price: payload.price,
    stock: payload.stock,
    sku: payload.sku,
    description: payload.description,
    image: payload.image,
    visible: payload.visible,
  };
  if (withSubcategory) base.subcategory = payload.subcategory;
  return base;
}

export async function saveCustomProduct(
  input: CustomProductInput,
  id?: string,
  previousSlug?: string,
): Promise<{ id: string; setupMissing: boolean }> {
  const slug = input.slug || slugifyProduct(input.name);
  const images = input.images.length
    ? input.images
    : input.image
      ? [{ url: input.image, alt: input.name }]
      : [];
  const previousSlugs = Array.from(
    new Set([
      ...(input.previous_slugs ?? []),
      ...(previousSlug && previousSlug !== slug ? [previousSlug] : []),
    ]),
  );
  const payload: Record<string, unknown> = {
    ...input,
    slug,
    images,
    image: images[0]?.url ?? null,
    previous_slugs: previousSlugs,
    visible: input.status === "published",
    updated_at: new Date().toISOString(),
  };

  let result = id
    ? await dbUntyped.from("store_products").update(payload).eq("id", id).select("id").maybeSingle()
    : await insertProduct(payload);

  let setupMissing = false;
  if (result.error && isMissingColumn(result.error)) {
    setupMissing = true;
    const fallback = basePayload(payload, true);
    result = id
      ? await dbUntyped
          .from("store_products")
          .update(fallback)
          .eq("id", id)
          .select("id")
          .maybeSingle()
      : await insertProduct(fallback);
  }
  if (result.error && isMissingColumn(result.error)) {
    setupMissing = true;
    const fallback = basePayload(payload, false);
    result = id
      ? await dbUntyped
          .from("store_products")
          .update(fallback)
          .eq("id", id)
          .select("id")
          .maybeSingle()
      : await insertProduct(fallback);
  }
  if (result.error) throw new Error(result.error.message);

  const productId = (result.data as { id?: string } | null)?.id ?? id;
  if (!productId) throw new Error("Could not save the product.");
  if (previousSlug && previousSlug !== slug) {
    await recordSlugRedirect(previousSlug, productId);
  }
  return { id: productId, setupMissing };
}

function insertProduct(payload: Record<string, unknown>) {
  return dbUntyped.from("store_products").insert(payload).select("id").single();
}

async function recordSlugRedirect(slug: string, productId: string): Promise<void> {
  await dbUntyped
    .from("store_product_redirects")
    .upsert({ slug, product_id: productId }, { onConflict: "slug" });
}

export async function updateCustomProductStatus(
  product: CustomProduct,
  status: ProductStatus,
): Promise<void> {
  const { error } = await dbUntyped
    .from("store_products")
    .update({
      status,
      visible: status === "published",
      updated_at: new Date().toISOString(),
    })
    .eq("id", product.id);
  if (error && isMissingColumn(error)) {
    // Before the catalogue migration only `visible` exists.
    const { error: fallbackError } = await dbUntyped
      .from("store_products")
      .update({ visible: status === "published" })
      .eq("id", product.id);
    if (fallbackError) throw new Error(fallbackError.message);
    return;
  }
  if (error) throw new Error(error.message);
}

export async function deleteCustomProduct(id: string): Promise<void> {
  const { error } = await dbUntyped.from("store_products").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

/** Uploads a photo to the public product-images bucket and returns its URL. */
export async function uploadProductImage(file: File, folder = "products"): Promise<string> {
  const extension =
    file.name
      .split(".")
      .pop()
      ?.toLowerCase()
      .replace(/[^a-z0-9]/g, "") || "jpg";
  const safeFolder = folder.replace(/[^a-zA-Z0-9-]/g, "") || "products";
  const path = `${safeFolder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extension}`;
  const { error } = await supabase.storage
    .from("product-images")
    .upload(path, file, { cacheControl: "31536000", upsert: false });
  if (error) throw new Error(error.message);
  return supabase.storage.from("product-images").getPublicUrl(path).data.publicUrl;
}
