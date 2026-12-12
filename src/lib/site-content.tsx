import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { warehouses, whatsappHref, type Warehouse } from "@/data/site";
import {
  defaultSettings,
  discountIsLive,
  loadCustomProducts,
  loadDiscounts,
  loadProductRedirects,
  loadSettings,
  type CustomProduct,
  type Discount,
  type ProductRedirect,
  type ProductType,
  type StoreSettings,
} from "@/lib/admin-data";
import { isListed, isPublished } from "@/lib/product-catalog";

type SiteContent = {
  settings: StoreSettings;
  discounts: Discount[];
  products: CustomProduct[];
  redirects: ProductRedirect[];
  refresh: () => void;
};

const SiteContentContext = createContext<SiteContent>({
  settings: defaultSettings,
  discounts: [],
  products: [],
  redirects: [],
  refresh: () => {},
});

/**
 * Loads the storefront content an administrator edits from /admin: site
 * settings, promotions and the products added by hand. Falls back to the
 * built-in defaults if the tables are unreachable, so the shop never blanks out.
 */
export function SiteContentProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<StoreSettings>(defaultSettings);
  const [discounts, setDiscounts] = useState<Discount[]>([]);
  const [products, setProducts] = useState<CustomProduct[]>([]);
  const [redirects, setRedirects] = useState<ProductRedirect[]>([]);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    let active = true;
    Promise.all([loadSettings(), loadDiscounts(), loadCustomProducts(), loadProductRedirects()])
      .then(([nextSettings, nextDiscounts, nextProducts, nextRedirects]) => {
        if (!active) return;
        setSettings(nextSettings);
        setDiscounts(nextDiscounts);
        setProducts(nextProducts);
        setRedirects(nextRedirects);
      })
      .catch(() => {
        /* keep the defaults */
      });
    return () => {
      active = false;
    };
  }, [nonce]);

  const value = useMemo<SiteContent>(
    () => ({
      settings,
      discounts,
      products,
      redirects,
      refresh: () => setNonce((n) => n + 1),
    }),
    [settings, discounts, products, redirects],
  );

  return <SiteContentContext.Provider value={value}>{children}</SiteContentContext.Provider>;
}

export function useSiteContent() {
  return useContext(SiteContentContext);
}

export function useSiteSettings() {
  return useContext(SiteContentContext).settings;
}

/** The promotion the admin flagged to appear on the homepage, if it is still running. */
export function useHomeDiscount(): Discount | null {
  const { discounts } = useContext(SiteContentContext);
  return useMemo(
    () => discounts.find((discount) => discount.show_on_home && discountIsLive(discount)) ?? null,
    [discounts],
  );
}

/**
 * The promotion running in /admin → Discounts that storefront prices reflect.
 * The homepage promotion wins when several are live.
 */
export function useActiveDiscount(): Discount | null {
  const { discounts } = useContext(SiteContentContext);
  return useMemo(
    () =>
      discounts.find((discount) => discount.show_on_home && discountIsLive(discount)) ??
      discounts.find(discountIsLive) ??
      null,
    [discounts],
  );
}

/** Products added from the admin panel that should appear in public listings. */
export function useCustomProducts(): CustomProduct[] {
  const { products } = useContext(SiteContentContext);
  return useMemo(() => products.filter(isListed), [products]);
}

/** Every product the signed-in user can see — admins also get drafts and archives. */
export function useAllCustomProducts(): CustomProduct[] {
  return useContext(SiteContentContext).products;
}

export function useProductsOfType(type: ProductType): CustomProduct[] {
  const products = useCustomProducts();
  return useMemo(
    () => products.filter((product) => product.product_type === type),
    [products, type],
  );
}

export function useTopSellerProducts(): CustomProduct[] {
  const products = useCustomProducts();
  return useMemo(() => products.filter((product) => product.top_seller), [products]);
}

export function useUsedInventoryProducts(): CustomProduct[] {
  const products = useCustomProducts();
  return useMemo(() => products.filter((product) => product.used_inventory), [products]);
}

export function useCustomProductBySlug(slug: string): {
  product: CustomProduct | undefined;
  redirectedFrom: string | null;
} {
  const { products, redirects } = useContext(SiteContentContext);
  return useMemo(() => {
    const direct = products.find((product) => product.slug === slug);
    if (direct) return { product: direct, redirectedFrom: null };
    const redirect = redirects.find((entry) => entry.slug === slug);
    if (!redirect) return { product: undefined, redirectedFrom: null };
    const target = products.find((product) => product.id === redirect.product_id);
    return { product: target, redirectedFrom: target ? slug : null };
  }, [products, redirects, slug]);
}

export function useRelatedProducts(slugs: string[]): CustomProduct[] {
  const products = useCustomProducts();
  return useMemo(() => {
    const wanted = slugs.map((slug) => slug.toLowerCase());
    return products.filter((product) => wanted.includes(product.slug.toLowerCase()));
  }, [products, slugs]);
}

/** Published products only — used for sitemap and counts. */
export function usePublishedProducts(): CustomProduct[] {
  const { products } = useContext(SiteContentContext);
  return useMemo(() => products.filter(isPublished), [products]);
}

function onlyDigits(value: string): string {
  return value.replace(/[^\d]/g, "");
}

/**
 * Warehouse details with the admin panel's Australia / United States edits
 * applied. Phone, WhatsApp and map links are rebuilt from the edited values.
 */
export function useWarehouses(): Warehouse[] {
  const settings = useSiteSettings();
  const { address_au, phone_au, whatsapp_au, address_us, phone_us, whatsapp_us } = settings;
  return useMemo(() => {
    const overrides: Record<
      string,
      { address: string | null; phone: string | null; whatsapp: string | null }
    > = {
      au: { address: address_au, phone: phone_au, whatsapp: whatsapp_au },
      us: { address: address_us, phone: phone_us, whatsapp: whatsapp_us },
    };
    return warehouses.map((warehouse) => {
      const override = overrides[warehouse.id];
      if (!override) return warehouse;
      const address = override.address?.trim() || warehouse.address;
      const phone = override.phone?.trim() || warehouse.phone;
      const whatsapp = override.whatsapp?.trim() || warehouse.whatsapp;
      const phoneDigits = onlyDigits(phone);
      const whatsappDigits = onlyDigits(whatsapp);
      return {
        ...warehouse,
        address,
        phone,
        phoneHref: phoneDigits ? `tel:+${phoneDigits}` : warehouse.phoneHref,
        whatsapp,
        whatsappHref: whatsappDigits ? whatsappHref(whatsappDigits) : warehouse.whatsappHref,
        mapUrl:
          address !== warehouse.address
            ? `https://maps.google.com/?q=${encodeURIComponent(address)}`
            : warehouse.mapUrl,
      };
    });
  }, [address_au, phone_au, whatsapp_au, address_us, phone_us, whatsapp_us]);
}
