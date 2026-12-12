import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { loadProductOverrides, type ProductOverride } from "@/lib/admin-store";

/**
 * Product prices, stock and visibility can be changed from /admin. The
 * catalogue itself ships with the app, so the storefront applies those
 * overrides on top of it once they load.
 */
const ProductOverridesContext = createContext<Map<string, ProductOverride>>(new Map());

export function ProductOverridesProvider({ children }: { children: ReactNode }) {
  const [overrides, setOverrides] = useState<Map<string, ProductOverride>>(new Map());

  useEffect(() => {
    let active = true;
    loadProductOverrides()
      .then(({ rows }) => {
        if (!active || rows.length === 0) return;
        setOverrides(new Map(rows.map((row) => [row.product_id, row])));
      })
      .catch(() => {
        // Storefront keeps the catalogue prices when overrides are unavailable.
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <ProductOverridesContext.Provider value={overrides}>
      {children}
    </ProductOverridesContext.Provider>
  );
}

/** Effective price for a product, honouring the admin override when one exists. */
export function useProductOverride(productId: string | undefined): ProductOverride | undefined {
  const overrides = useContext(ProductOverridesContext);
  return productId ? overrides.get(productId) : undefined;
}

/** Every override, for pages that need to filter unpublished catalogue items. */
export function useProductOverrides(): Map<string, ProductOverride> {
  return useContext(ProductOverridesContext);
}

/** Catalogue ids the admin has unpublished or archived. */
export function useHiddenProductIds(): Set<string> {
  const overrides = useContext(ProductOverridesContext);
  return useMemo(
    () =>
      new Set(
        [...overrides.values()]
          .filter((override) => override.hidden)
          .map((override) => override.product_id),
      ),
    [overrides],
  );
}
