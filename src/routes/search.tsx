import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { Search as SearchIcon } from "lucide-react";
import { catalog, totalProducts } from "@/data/catalog";
import { categories } from "@/data/site";
import { engines } from "@/data/engines";
import { PartCard, EngineCard } from "@/components/store/ProductCard";
import { Breadcrumbs } from "@/components/store/PageParts";
import { CatalogSearchForm } from "@/components/store/SearchBar";
import { useCustomProducts } from "@/lib/site-content";
import { useHiddenProductIds } from "@/lib/product-overrides";
import { customAsPart, productMatchesQuery } from "@/lib/product-catalog";

export const Route = createFileRoute("/search")({
  validateSearch: (search: Record<string, unknown>) => ({
    q: search.q == null ? "" : String(search.q),
    hp: search.hp == null ? "" : String(search.hp),
    brand: search.brand == null ? "" : String(search.brand),
  }),
  head: () => ({
    meta: [{ title: "Search the catalog — outboardmotorsandboatparts" }],
  }),
  component: SearchPage,
});

/** "Mercury & Mariner" in the catalog matches the "Mercury" manufacturer filter. */
function matchesBrand(value: string, wanted: string) {
  if (!wanted) return true;
  const brandName = value.toLowerCase();
  const filter = wanted.toLowerCase();
  return brandName.includes(filter) || filter.includes(brandName);
}

function SearchPage() {
  const { q, hp, brand } = Route.useSearch();
  const term = q.trim().toLowerCase();
  const hpValue = Number(hp) || 0;
  const brandTerm = brand.trim();

  const hidden = useHiddenProductIds();

  const partResults = useMemo(() => {
    if (term.length < 2 && !brandTerm) return [];
    return catalog.filter((part) => {
      if (hidden.has(part.id)) return false;
      const haystack =
        `${part.name} ${part.sku} ${part.brand} ${part.subcategoryLabel} ${part.category}`.toLowerCase();
      return (term.length < 2 || haystack.includes(term)) && matchesBrand(part.brand, brandTerm);
    });
  }, [term, brandTerm, hidden]);

  const partGroups = useMemo(() => {
    const buckets = new Map<string, typeof partResults>();
    for (const part of partResults) {
      const bucket = buckets.get(part.category) ?? [];
      bucket.push(part);
      buckets.set(part.category, bucket);
    }
    return categories
      .filter((category) => buckets.has(category.slug))
      .map((category) => ({ category, items: buckets.get(category.slug) ?? [] }));
  }, [partResults]);

  const engineResults = useMemo(() => {
    if (term.length < 2 && !brandTerm && !hpValue) return [];
    return engines.filter((engine) => {
      if (hidden.has(engine.id)) return false;
      const haystack = `${engine.title} ${engine.brand}`.toLowerCase();
      const matchesTerm = term.length < 2 || haystack.includes(term);
      const matchesHp = !hpValue || Math.round(Number(engine.hp)) === Math.round(hpValue);
      return matchesTerm && matchesHp && matchesBrand(engine.brand, brandTerm);
    });
  }, [term, brandTerm, hpValue, hidden]);

  const customProducts = useCustomProducts();
  const customResults = useMemo(() => {
    if (term.length < 2 && !brandTerm) return [];
    return customProducts.filter((product) => {
      const matchesTerm = term.length < 2 || productMatchesQuery(product, term);
      const productBrand = (product.brand ?? "").toLowerCase();
      const matchesBrandFilter =
        !brandTerm ||
        productBrand.includes(brandTerm.toLowerCase()) ||
        brandTerm.toLowerCase().includes(productBrand);
      return matchesTerm && matchesBrandFilter;
    });
  }, [customProducts, term, brandTerm]);

  const total = partResults.length + engineResults.length + customResults.length;
  const hasQuery = term.length >= 2 || Boolean(brandTerm) || Boolean(hpValue);
  const heading = term ? `Search results for “${q}”` : "Search results";

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 lg:px-8 lg:py-12">
      <Breadcrumbs items={[{ label: "Search" }]} />

      <div className="mt-6 flex items-center gap-3">
        <SearchIcon className="h-5 w-5 text-cyan" />
        <span className="tech-label">Catalog search</span>
      </div>
      <h1 className="mt-2 font-display text-[clamp(1.8rem,3.4vw,2.8rem)] leading-none">
        {hasQuery ? heading : "Search the catalog"}
      </h1>
      <p className="mt-3 text-[13px] text-slate-500">
        {totalProducts.toLocaleString("en-US")} products across {categories.length} systems — every
        part, engine and brand is searchable.
      </p>

      <CatalogSearchForm initialQ={q} initialHp={hp} initialBrand={brand} className="mt-5" />

      <div className="mt-6 flex flex-wrap items-center gap-3 border-b border-slate-200 pb-3">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500">
          {hasQuery ? `${total} products found` : "Enter a part number, SKU, brand or engine"}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {brandTerm && (
            <span className="rounded-full border border-slate-200 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.08em] text-slate-500">
              {brandTerm}
            </span>
          )}
          {hpValue > 0 && (
            <span className="rounded-full border border-slate-200 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.08em] text-slate-500">
              {hpValue} HP
            </span>
          )}
        </div>
        {hasQuery && (
          <Link
            to="/search"
            search={{ q: "", hp: "", brand: "" }}
            className="ml-auto text-[12px] font-semibold text-cyan hover:underline"
          >
            Reset
          </Link>
        )}
      </div>

      {hasQuery && total === 0 && (
        <div className="mt-8 border border-slate-200 bg-white p-10 text-center">
          <p className="text-sm text-slate-600">
            No products match your filters. Try widening your search or request a quote and
            we&apos;ll source it for you.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link to="/product-request" className="btn-signal">
              Request a quote
            </Link>
            <Link to="/new-outboard-parts" className="btn-ghost">
              Browse all parts
            </Link>
          </div>
        </div>
      )}

      {partResults.length > 0 && (
        <div className="mt-8 space-y-10">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500">
            {partResults.length} of {totalProducts.toLocaleString("en-US")} products match
          </p>
          {partGroups.map(({ category, items }) => (
            <section key={category.slug}>
              <div className="mb-4 flex items-center gap-3">
                <Link
                  to="/parts/$category"
                  params={{ category: category.slug }}
                  className="tech-label transition hover:text-cyan"
                >
                  {category.name}
                </Link>
                <span className="h-px flex-1 bg-slate-200" />
                <span className="font-mono text-[10px] text-slate-400">{items.length}</span>
              </div>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
                {items.slice(0, 8).map((part) => (
                  <PartCard key={part.id} part={part} />
                ))}
              </div>
              {items.length > 8 && (
                <Link
                  to="/parts/$category"
                  params={{ category: category.slug }}
                  search={{ sub: undefined }}
                  className="mt-3 inline-flex font-mono text-[10px] uppercase tracking-[0.12em] text-cyan"
                >
                  View all {items.length} in {category.short} →
                </Link>
              )}
            </section>
          ))}
        </div>
      )}

      {engineResults.length > 0 && (
        <section className="mt-12">
          <div className="mb-4 flex items-center gap-3">
            <span className="tech-label">Used engines</span>
            <span className="h-px flex-1 bg-slate-200" />
            <span className="font-mono text-[10px] text-slate-400">{engineResults.length}</span>
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
            {engineResults.map((engine) => (
              <EngineCard key={engine.id} engine={engine} />
            ))}
          </div>
        </section>
      )}

      {customResults.length > 0 && (
        <section className="mt-12">
          <div className="mb-4 flex items-center gap-3">
            <span className="tech-label">Warehouse listings</span>
            <span className="h-px flex-1 bg-slate-200" />
            <span className="font-mono text-[10px] text-slate-400">{customResults.length}</span>
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
            {customResults.slice(0, 12).map((product) => (
              <PartCard key={product.id} part={customAsPart(product)} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
