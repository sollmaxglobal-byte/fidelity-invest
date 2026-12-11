import { Sparkles } from "lucide-react";
import { PartCard } from "@/components/store/ProductCard";
import type { Part } from "@/data/parts";
import { useCustomProducts } from "@/lib/site-content";
import type { CustomProduct } from "@/lib/admin-data";

/** Maps a product added in /admin onto the shape the storefront cards render. */
export function customProductAsPart(product: CustomProduct): Part {
  return {
    id: product.slug,
    name: product.name,
    brand: product.brand || "Other",
    price: Number(product.price),
    image: product.image || "",
    category: product.category,
    sku: product.sku || product.slug.toUpperCase(),
    weight: 0,
    stock: product.stock,
    oem: false,
  };
}

/** Homepage strip listing the products an administrator added by hand. */
export function CustomProductsStrip() {
  const products = useCustomProducts();
  if (products.length === 0) return null;

  return (
    <section className="mx-auto max-w-[1440px] px-4 py-14 lg:px-8 lg:py-20">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="tech-label flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-cyan" /> Just added
          </span>
          <h2 className="mt-2 font-display text-[clamp(1.6rem,3vw,2.3rem)]">
            New in the warehouse
          </h2>
        </div>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {products.slice(0, 8).map((product) => (
          <PartCard key={product.id} part={customProductAsPart(product)} />
        ))}
      </div>
    </section>
  );
}
