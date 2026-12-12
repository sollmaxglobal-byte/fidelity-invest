import { useMemo } from "react";
import type { Discount } from "@/lib/admin-data";
import { useActiveDiscount } from "@/lib/site-content";

/** A product price once the promotion running in /admin → Discounts is applied. */
export type PromotionPrice = {
  /** Regular price the product sells for without the promotion. */
  original: number;
  /** What the customer pays while the promotion runs. */
  price: number;
  /** Whole-percent saving shown next to the price. */
  percent: number;
  promotion: Discount;
};

/** Applies a percent or fixed-amount promotion to one product price. */
export function promotionPrice(regular: number, promotion: Discount | null): PromotionPrice | null {
  if (!promotion || !(regular > 0)) return null;
  const value = Number(promotion.value);
  if (!Number.isFinite(value) || value <= 0) return null;
  const raw =
    promotion.kind === "percent" ? regular * (1 - Math.min(value, 100) / 100) : regular - value;
  const price = Math.round(Math.max(0, raw) * 100) / 100;
  if (price >= regular) return null;
  return {
    original: regular,
    price,
    percent: Math.round(((regular - price) / regular) * 100),
    promotion,
  };
}

/**
 * Selling price, struck-through regular price and saving for a product.
 * A product's own sale price wins over the running promotion so a discount is
 * never applied twice.
 */
export function useSalePrice(price: number, ownSalePrice: number | null = null) {
  const promotion = useActiveDiscount();
  return useMemo(() => {
    if (ownSalePrice !== null && ownSalePrice > price) {
      return {
        selling: price,
        original: ownSalePrice,
        percent: Math.round(((ownSalePrice - price) / ownSalePrice) * 100),
      };
    }
    const applied = promotionPrice(price, promotion);
    return {
      selling: applied?.price ?? price,
      original: applied?.original ?? null,
      percent: applied?.percent ?? 0,
    };
  }, [price, ownSalePrice, promotion]);
}
