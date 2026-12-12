import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Check, FileText, Minus, Plus, ShieldCheck, Truck } from "lucide-react";
import { Breadcrumbs } from "@/components/store/PageParts";
import { PartCard } from "@/components/store/ProductCard";
import { useCart } from "@/lib/store";
import { useCurrency } from "@/lib/currency";
import { useSalePrice } from "@/lib/promotions";
import { PriceTag } from "@/components/store/PriceTag";
import { useRelatedProducts } from "@/lib/site-content";
import {
  customAsPart,
  effectivePrice,
  isPublished,
  productCategoryLabel,
  productConditionNotes,
  productImages,
  productPath,
  productShippingSummary,
  productSpecRows,
  productTypeLabel,
  saleIsActive,
  subcategoryLabel,
} from "@/lib/product-catalog";
import type { CustomProduct } from "@/lib/admin-data";

/** Detail page for a product added or edited in /admin → Products. */
export function CustomProductView({ product }: { product: CustomProduct }) {
  const { addPart } = useCart();
  const { format: money } = useCurrency();
  const images = productImages(product);
  const [activeImage, setActiveImage] = useState(0);
  const maxQty = Math.max(1, product.stock);
  const [qty, setQty] = useState(1);
  const inStock = product.stock > 0;
  const sale = saleIsActive(product);
  const price = effectivePrice(product);
  const { selling, original, percent } = useSalePrice(price, sale ? product.price : null);
  const categoryLabel = productCategoryLabel(product);
  const subLabel = subcategoryLabel(product.product_type, product.category, product.subcategory);
  const related = useRelatedProducts(product.related_slugs);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const title = product.seo_title?.trim() || `${product.name} — outboardmotorsandboatparts`;
    document.title = title;
    let description = document.querySelector('meta[name="description"]');
    if (!description) {
      description = document.createElement("meta");
      description.setAttribute("name", "description");
      document.head.appendChild(description);
    }
    description.setAttribute(
      "content",
      product.seo_description?.trim() ||
        product.description?.trim() ||
        `${product.name} at outboardmotorsandboatparts.`,
    );
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", `${window.location.origin}${productPath(product)}`);
  }, [product]);

  const specs = productSpecRows(product);
  const condition = productConditionNotes(product);
  const shipping = productShippingSummary(product);

  const breadcrumbHref =
    product.product_type === "outboard-part"
      ? `/parts/${product.category}`
      : product.product_type === "boat"
        ? `/boats?type=${product.category}`
        : product.product_type === "boat-part"
          ? `/boat-parts#${product.category}`
          : product.product_type === "sterndrive-part"
            ? "/sterndrive-inboard-engine-parts"
            : product.condition?.toLowerCase() === "new"
              ? "/new-outboards"
              : "/used-outboard-engines";

  const tabs: { label: string; content: React.ReactNode }[] = [];
  if (product.description) {
    tabs.push({
      label: "Description",
      content: <p className="whitespace-pre-line">{product.description}</p>,
    });
  }
  if (specs.length) {
    tabs.push({
      label:
        product.product_type === "outboard-motor"
          ? "Engine at a Glance"
          : product.product_type === "boat"
            ? "Boat details"
            : "Specifications",
      content: (
        <table className="spec-table w-full">
          <tbody>
            {specs.map(([label, value]) => (
              <tr key={label}>
                <td>{label}</td>
                <td className="text-slate-800">{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ),
    });
  }
  if (condition.length) {
    tabs.push({
      label: "Condition",
      content: (
        <dl className="space-y-3">
          {condition.map(([label, value]) => (
            <div key={label}>
              <dt className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-slate-500">
                {label}
              </dt>
              <dd className="mt-1 whitespace-pre-line">{value}</dd>
            </div>
          ))}
        </dl>
      ),
    });
  }
  if (shipping.length) {
    tabs.push({
      label: "Shipping",
      content: (
        <dl className="space-y-3">
          {shipping.map(([label, value]) => (
            <div key={label}>
              <dt className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-slate-500">
                {label}
              </dt>
              <dd className="mt-1">{value}</dd>
            </div>
          ))}
          <p>
            Ships from our {product.shipping.warehouse?.toUpperCase() ?? "US & AU"} warehouse.
            Oversized items may travel by freight; we confirm any difference before charging.
          </p>
        </dl>
      ),
    });
  }
  if (product.details?.warrantyTerms) {
    tabs.push({
      label: "Warranty",
      content: <p className="whitespace-pre-line">{product.details.warrantyTerms}</p>,
    });
  }

  const [activeTab, setActiveTab] = useState(0);

  const quoteDetails = `Quote request for ${product.name}${
    product.sku ? ` (SKU ${product.sku})` : ""
  }: ${productPath(product)}`;

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 lg:px-8 lg:py-12">
      <Breadcrumbs
        items={[
          { label: productTypeLabel(product.product_type), href: breadcrumbHref },
          ...(categoryLabel ? [{ label: categoryLabel, href: breadcrumbHref }] : []),
          { label: product.name },
        ]}
      />

      {!isPublished(product) && (
        <p className="mt-4 border border-amber-300 bg-amber-50 px-3 py-2 font-mono text-[9.5px] uppercase tracking-[0.14em] text-amber-800">
          Preview — this product is not published
        </p>
      )}

      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        <div>
          <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-white">
            {images.length ? (
              <img
                src={images[activeImage]?.url}
                alt={images[activeImage]?.alt || product.name}
                className="h-full max-h-[560px] w-full object-contain p-4"
              />
            ) : (
              <div className="grid h-[320px] place-items-center bg-slate-50 font-mono text-[10px] uppercase tracking-[0.2em] text-slate-400">
                No image
              </div>
            )}
            {(sale || percent > 0) && (
              <span className="absolute left-3 top-3 rounded bg-signal px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-white">
                Sale −{percent}%
              </span>
            )}
          </div>
          {images.length > 1 && (
            <div className="mt-2 grid grid-cols-5 gap-2">
              {images.map((image, index) => (
                <button
                  key={`${image.url}-${index}`}
                  type="button"
                  onClick={() => setActiveImage(index)}
                  className={`overflow-hidden border transition ${
                    index === activeImage
                      ? "border-cyan"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                  aria-label={`View photo ${index + 1}`}
                >
                  <img
                    src={image.url}
                    alt={image.alt || ""}
                    loading="lazy"
                    className="aspect-square w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <span className="tech-label">
            {product.brand || productTypeLabel(product.product_type)}
          </span>
          <h1 className="mt-2 font-display text-[clamp(1.8rem,3.4vw,2.6rem)] leading-tight">
            {product.name}
          </h1>
          <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-slate-500">
            {[
              product.sku && `SKU ${product.sku}`,
              product.part_number && `P/N ${product.part_number}`,
              product.condition,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
          <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-slate-500">
            {[categoryLabel, subLabel].filter(Boolean).join(" · ")}
          </p>

          <div className="mt-4 flex flex-wrap items-end gap-3">
            <PriceTag size="hero" selling={selling} original={original} percent={percent} />
          </div>
          <p
            className={`mt-2 inline-flex items-center gap-1.5 border px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em] ${
              inStock
                ? "border-cyan/40 bg-cyan/5 text-cyan"
                : "border-amber-300 bg-amber-50 text-amber-700"
            }`}
          >
            <Check className="h-3 w-3" /> {inStock ? `${product.stock} in stock` : "Sold out"}
          </p>

          {product.description && (
            <p className="mt-5 whitespace-pre-line text-[14px] leading-relaxed text-slate-600">
              {product.description}
            </p>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {product.cta === "quote" ? (
              <Link
                to="/product-request"
                search={{ type: productTypeLabel(product.product_type), details: quoteDetails }}
                className="btn-signal inline-flex items-center gap-2"
              >
                <FileText className="h-4 w-4" /> Request a quote
              </Link>
            ) : (
              <>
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
                    onClick={() => setQty(Math.min(maxQty, qty + 1))}
                    className="grid h-11 w-11 place-items-center text-slate-600 hover:text-slate-900"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
                <button
                  type="button"
                  disabled={!inStock}
                  onClick={() => addPart({ ...customAsPart(product), price: selling }, qty)}
                  className="btn-signal disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Add to cart · {money(selling * qty)}
                </button>
              </>
            )}
          </div>

          {!inStock && (
            <p className="mt-2 text-[12.5px] text-slate-500">
              This item is sold out.{" "}
              <Link
                to="/product-request"
                search={{ type: productTypeLabel(product.product_type), details: quoteDetails }}
                className="font-semibold text-cyan"
              >
                Ask us to source one
              </Link>
              .
            </p>
          )}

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

      {tabs.length > 0 && (
        <div className="mt-10 border-t border-slate-200 pt-5">
          <div className="flex flex-wrap gap-1">
            {tabs.map((tab, index) => (
              <button
                key={tab.label}
                type="button"
                onClick={() => setActiveTab(index)}
                className={`border px-3 py-2 font-mono text-[9.5px] uppercase tracking-[0.14em] transition ${
                  index === activeTab
                    ? "border-cyan/50 bg-cyan/10 text-cyan"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <div className="mt-4 text-[13.5px] leading-relaxed text-slate-600">
            {tabs[Math.min(activeTab, tabs.length - 1)]?.content}
          </div>
        </div>
      )}

      {related.length > 0 && (
        <section className="mt-14">
          <div className="mb-4 flex items-end justify-between">
            <div>
              <span className="tech-label">Related products</span>
              <h2 className="mt-1 font-display text-2xl">You may also need</h2>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {related.map((entry) => (
              <PartCard key={entry.id} part={customAsPart(entry)} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
