import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { warehouses, whatsappHref, type Warehouse } from "@/data/site";
import {
  defaultSettings,
  discountIsLive,
  loadCustomProducts,
  loadDiscounts,
  loadSettings,
  type CustomProduct,
  type Discount,
  type StoreSettings,
} from "@/lib/admin-data";

type SiteContent = {
  settings: StoreSettings;
  discounts: Discount[];
  products: CustomProduct[];
  refresh: () => void;
};

const SiteContentContext = createContext<SiteContent>({
  settings: defaultSettings,
  discounts: [],
  products: [],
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
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    let active = true;
    Promise.all([loadSettings(), loadDiscounts(), loadCustomProducts()])
      .then(([nextSettings, nextDiscounts, nextProducts]) => {
        if (!active) return;
        setSettings(nextSettings);
        setDiscounts(nextDiscounts);
        setProducts(nextProducts);
      })
      .catch(() => {
        /* keep the defaults */
      });
    return () => {
      active = false;
    };
  }, [nonce]);

  const value = useMemo<SiteContent>(
    () => ({ settings, discounts, products, refresh: () => setNonce((n) => n + 1) }),
    [settings, discounts, products],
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

/** Products added from the admin panel, visible ones only. */
export function useCustomProducts(): CustomProduct[] {
  const { products } = useContext(SiteContentContext);
  return useMemo(() => products.filter((product) => product.visible), [products]);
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
