import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Check, Minus, Plus, ShieldCheck, Truck } from "lucide-react";
import { Breadcrumbs } from "@/components/store/PageParts";
import { customProductAsPart } from "@/components/store/CustomProductsStrip";
import { categoryBySlug } from "@/data/site";
import { subcategoryLabelFor } from "@/data/catalog";
import { useCart } from "@/lib/store";
import { useCurrency } from "@/lib/currency";
import type { CustomProduct } from "@/lib/admin-data";

/** Detail page for a product added from /admin → New products. */
export function CustomProductView({ product }: { product: CustomProduct }) {
  const { addPart } = useCart();
  const { format: money } = useCurrency();
  const [qty, setQty] = useState(1);
  const inStock = product.stock > 0;
  const category = categoryBySlug(product.category);
  const subcategoryLabel = subcategoryLabelFor(product.category, product.subcategory);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 lg:px-8 lg:py-12">
      <Breadcrumbs
        items={[
          { label: "Product", href: "/" },
          ...(category ? [{ label: category.name, href: `/parts/${category.slug}` }] : []),
          ...(category && product.subcategory
            ? [
                {
                  label: subcategoryLabel || product.subcategory,
                  href: `/parts/${category.slug}?sub=${product.subcategory}`,
                },
              ]
            : []),
          { label: product.name },
        ]}
      />

      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              className="h-full max-h-[520px] w-full object-contain p-6"
            />
          ) : (
            <div className="grid h-[320px] place-items-center bg-slate-50 font-mono text-[10px] uppercase tracking-[0.2em] text-slate-400">
              No image
            </div>
          )}
        </div>

        <div>
          <span className="tech-label">{product.brand || "Outboard parts"}</span>
          <h1 className="mt-2 font-display text-[clamp(1.8rem,3.4vw,2.6rem)] leading-tight">
            {product.name}
          </h1>
          {product.sku && (
            <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-slate-500">
              SKU {product.sku}
            </p>
          )}
          {(category || subcategoryLabel) && (
            <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-slate-500">
              {[category?.name, subcategoryLabel].filter(Boolean).join(" · ")}
            </p>
          )}

          <p className="mt-4 font-display text-3xl">{money(Number(product.price))}</p>
          <p
            className={`mt-2 inline-flex items-center gap-1.5 border px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em] ${
              inStock
                ? "border-cyan/40 bg-cyan/5 text-cyan"
                : "border-amber-300 bg-amber-50 text-amber-700"
            }`}
          >
            <Check className="h-3 w-3" /> {inStock ? `${product.stock} in stock` : "Out of stock"}
          </p>

          {product.description && (
            <p className="mt-5 whitespace-pre-line text-[14px] leading-relaxed text-slate-600">
              {product.description}
            </p>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="flex items-center border border-slate-300">
              <button
                type="button"
                onClick={() => setQty(Math.max(1, qty - 1))}
                className="grid h-11 w-11 place-items-center text-slate-600 hover:text-slate-900"
                aria-label="Decrease quantity"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-10 text-center font-mono text-sm">{qty}</span>
              <button
                type="button"
                onClick={() => setQty(qty + 1)}
                className="grid h-11 w-11 place-items-center text-slate-600 hover:text-slate-900"
                aria-label="Increase quantity"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
            <button
              type="button"
              disabled={!inStock}
              onClick={() => addPart(customProductAsPart(product), qty)}
              className="btn-signal disabled:cursor-not-allowed disabled:opacity-50"
            >
              Add to cart
            </button>
          </div>

          <div className="mt-6 grid gap-2 border-t border-slate-200 pt-5 text-[12.5px] text-slate-600 sm:grid-cols-2">
            <p className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-cyan" /> Ships from our US &amp; AU warehouses
            </p>
            <p className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-cyan" /> Fitment checked before dispatch
            </p>
          </div>

          <Link to="/contact" className="mt-6 inline-block text-[12.5px] font-semibold text-cyan">
            Not sure it fits? Ask our team →
          </Link>
        </div>
      </div>
    </div>
  );
}
