import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Search, X } from "lucide-react";
import { catalog, totalProducts } from "@/data/catalog";
import { categories } from "@/data/site";
import { engines } from "@/data/engines";
import { useCurrency } from "@/lib/currency";
import { promotionPrice } from "@/lib/promotions";
import { useActiveDiscount, useCustomProducts } from "@/lib/site-content";
import { useHiddenProductIds } from "@/lib/product-overrides";
import { customAsPart, productMatchesQuery } from "@/lib/product-catalog";

const MAX_PER_GROUP = 5;

/** Result price with the running promotion applied. */
function RowPrice({ price, salePrice = null }: { price: number; salePrice?: number | null }) {
  const { format: money } = useCurrency();
  const discount = useActiveDiscount();
  const own = salePrice !== null && salePrice > price ? salePrice : null;
  const applied = own === null ? promotionPrice(price, discount) : null;
  const original = own ?? applied?.original ?? null;
  return (
    <span className="flex shrink-0 flex-col items-end font-mono text-[11px]">
      <span className="text-slate-800">{money(applied?.price ?? price)}</span>
      {original !== null && (
        <span className="text-[10px] text-slate-400 line-through">{money(original)}</span>
      )}
    </span>
  );
}

/** Full-screen omni-search: queries every part, engine and brand on the site. */
export function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => inputRef.current?.focus(), 40);
      return () => clearTimeout(timer);
    }
    setQ("");
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  const term = q.trim().toLowerCase();
  const hidden = useHiddenProductIds();

  const matches = useMemo(() => {
    if (term.length < 2) return [];
    return catalog.filter(
      (part) =>
        !hidden.has(part.id) &&
        `${part.name} ${part.sku} ${part.brand} ${part.subcategoryLabel}`
          .toLowerCase()
          .includes(term),
    );
  }, [term, hidden]);

  const groups = useMemo(() => {
    const buckets = new Map<string, typeof matches>();
    for (const part of matches) {
      const bucket = buckets.get(part.category) ?? [];
      bucket.push(part);
      buckets.set(part.category, bucket);
    }
    return categories
      .filter((category) => buckets.has(category.slug))
      .map((category) => ({ category, items: buckets.get(category.slug) ?? [] }));
  }, [matches]);

  const engineMatches = useMemo(() => {
    if (term.length < 2) return [];
    return engines
      .filter(
        (engine) =>
          !hidden.has(engine.id) && `${engine.title} ${engine.brand}`.toLowerCase().includes(term),
      )
      .slice(0, 4);
  }, [term, hidden]);

  const categoryMatches = useMemo(() => {
    if (term.length < 2) return [];
    return categories.filter((category) =>
      `${category.name} ${category.description}`.toLowerCase().includes(term),
    );
  }, [term]);

  const customProducts = useCustomProducts();
  const customMatches = useMemo(() => {
    if (term.length < 2) return [];
    return customProducts.filter((product) => productMatchesQuery(product, term)).slice(0, 5);
  }, [customProducts, term]);

  if (!open) return null;

  const submit = () => {
    if (!q.trim()) return;
    onClose();
    navigate({ to: "/search", search: { q: q.trim(), hp: "", brand: "" } });
  };

  return (
    <div className="fixed inset-0 z-[90] flex flex-col bg-white/98 backdrop-blur-sm">
      <div className="border-b border-slate-200">
        <div className="mx-auto flex max-w-[1200px] items-center gap-3 px-4 py-4 lg:px-8">
          <Search className="h-5 w-5 shrink-0 text-cyan" />
          <input
            ref={inputRef}
            value={q}
            onChange={(event) => setQ(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") submit();
            }}
            tabIndex={1}
            type="search"
            aria-label="Search every product on the site"
            placeholder="Search 7,000+ parts, engines, brands, OEM or part numbers…"
            className="h-11 min-w-0 flex-1 border-0 bg-transparent text-[15px] text-slate-800 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={submit}
            className="btn-signal hidden h-10 px-4 sm:inline-flex"
          >
            Search
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto max-w-[1200px] px-4 py-6 lg:px-8">
          {term.length < 2 ? (
            <div>
              <span className="tech-label">Search the full inventory</span>
              <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-slate-500">
                Every part, used engine and brand in the catalogue is indexed. Type a part name, an
                OEM number, a brand or a component system.
              </p>
              <div className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {categories.map((category) => (
                  <Link
                    key={category.slug}
                    to="/parts/$category"
                    params={{ category: category.slug }}
                    onClick={onClose}
                    className="flex items-center justify-between gap-3 border border-slate-200 px-3 py-2.5 text-[12.5px] text-slate-700 transition hover:border-cyan/40 hover:text-cyan"
                  >
                    {category.name}
                    <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                  </Link>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-8">
              {matches.length === 0 && engineMatches.length === 0 && customMatches.length === 0 && (
                <div className="border border-slate-200 p-8 text-center">
                  <p className="text-sm text-slate-600">
                    No products match “{q.trim()}”. Try a part number, a brand or a system name.
                  </p>
                  <Link to="/product-request" onClick={onClose} className="btn-ghost mt-4">
                    Request this part
                  </Link>
                </div>
              )}

              {categoryMatches.length > 0 && (
                <div>
                  <span className="tech-label">Component systems</span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {categoryMatches.map((category) => (
                      <Link
                        key={category.slug}
                        to="/parts/$category"
                        params={{ category: category.slug }}
                        onClick={onClose}
                        className="border border-slate-200 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-slate-600 transition hover:border-cyan/40 hover:text-cyan"
                      >
                        {category.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {groups.map(({ category, items }) => (
                <section key={category.slug}>
                  <div className="flex items-center gap-3">
                    <Link
                      to="/parts/$category"
                      params={{ category: category.slug }}
                      onClick={onClose}
                      className="tech-label transition hover:text-cyan"
                    >
                      {category.name}
                    </Link>
                    <span className="h-px flex-1 bg-slate-200" />
                    <span className="font-mono text-[10px] text-slate-400">{items.length}</span>
                  </div>
                  <div className="mt-2 divide-y divide-slate-100">
                    {items.slice(0, MAX_PER_GROUP).map((part) => (
                      <Link
                        key={part.id}
                        to="/product/$slug"
                        params={{ slug: part.id }}
                        onClick={onClose}
                        className="flex items-center gap-3 py-2.5 transition hover:text-cyan"
                      >
                        <img
                          src={part.image}
                          alt=""
                          className="h-10 w-10 shrink-0 border border-slate-200 object-cover"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13px] text-slate-700">
                            {part.name}
                          </span>
                          <span className="mt-0.5 block font-mono text-[9px] uppercase tracking-[0.1em] text-slate-400">
                            {part.brand} · {part.subcategoryLabel} · {part.sku}
                          </span>
                        </span>
                        <RowPrice price={part.price} salePrice={part.salePrice ?? null} />
                      </Link>
                    ))}
                  </div>
                  {items.length > MAX_PER_GROUP && (
                    <Link
                      to="/parts/$category"
                      params={{ category: category.slug }}
                      search={{ sub: undefined }}
                      onClick={onClose}
                      className="mt-2 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-cyan"
                    >
                      View all {items.length} in {category.short}
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  )}
                </section>
              ))}

              {customMatches.length > 0 && (
                <section>
                  <div className="flex items-center gap-3">
                    <span className="tech-label">Warehouse listings</span>
                    <span className="h-px flex-1 bg-slate-200" />
                  </div>
                  <div className="mt-2 divide-y divide-slate-100">
                    {customMatches.map((product) => {
                      const part = customAsPart(product);
                      return (
                        <Link
                          key={product.id}
                          to="/product/$slug"
                          params={{ slug: product.slug }}
                          onClick={onClose}
                          className="flex items-center gap-3 py-2.5 transition hover:text-cyan"
                        >
                          <img
                            src={part.image}
                            alt=""
                            className="h-10 w-10 shrink-0 border border-slate-200 object-cover"
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[13px] text-slate-700">
                              {product.name}
                            </span>
                            <span className="mt-0.5 block font-mono text-[9px] uppercase tracking-[0.1em] text-slate-400">
                              {[
                                product.brand,
                                product.sku && `SKU ${product.sku}`,
                                product.part_number && `P/N ${product.part_number}`,
                              ]
                                .filter(Boolean)
                                .join(" · ")}
                            </span>
                          </span>
                          <RowPrice price={part.price} salePrice={part.salePrice ?? null} />
                        </Link>
                      );
                    })}
                  </div>
                </section>
              )}

              {engineMatches.length > 0 && (
                <section>
                  <div className="flex items-center gap-3">
                    <span className="tech-label">Used engines</span>
                    <span className="h-px flex-1 bg-slate-200" />
                  </div>
                  <div className="mt-2 divide-y divide-slate-100">
                    {engineMatches.map((engine) => (
                      <Link
                        key={engine.id}
                        to="/product/$slug"
                        params={{ slug: `engine-${engine.slug}` }}
                        onClick={onClose}
                        className="flex items-center gap-3 py-2.5 transition hover:text-cyan"
                      >
                        <img
                          src={engine.images[0]}
                          alt=""
                          className="h-10 w-10 shrink-0 border border-slate-200 object-cover"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13px] text-slate-700">
                            {engine.title}
                          </span>
                          <span className="mt-0.5 block font-mono text-[9px] uppercase tracking-[0.1em] text-slate-400">
                            {engine.brand} · {engine.hp} HP · {engine.year}
                          </span>
                        </span>
                        <RowPrice price={engine.price} salePrice={engine.salePrice ?? null} />
                      </Link>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 font-mono text-[9.5px] uppercase tracking-[0.14em] text-slate-400 lg:px-8">
          <span>
            Scanning {totalProducts.toLocaleString("en-US")} products across {categories.length}{" "}
            systems
          </span>
          <span className="ml-auto">
            {term.length < 2
              ? "Type at least 2 characters"
              : `${matches.length + engineMatches.length + customMatches.length} matches`}
          </span>
        </div>
      </div>
    </div>
  );
}
