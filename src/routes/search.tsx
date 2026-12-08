import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { Search as SearchIcon } from "lucide-react";
import { parts } from "@/data/parts";
import { engines } from "@/data/engines";
import { PartCard, EngineCard } from "@/components/store/ProductCard";
import { Breadcrumbs } from "@/components/store/PageParts";
import { CatalogSearchForm } from "@/components/store/SearchBar";

export const Route = createFileRoute("/search")({
  validateSearch: (search: Record<string, unknown>) => ({
    q: search.q == null ? "" : String(search.q),
    hp: search.hp == null ? "" : String(search.hp),
    brand: search.brand == null ? "" : String(search.brand),
  }),
  head: () => ({
    meta: [{ title: "Search the catalog — Outboard Motors & Boat Parts" }],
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

  const partResults = useMemo(
    () =>
      term.length < 2 && !brandTerm
        ? []
        : parts.filter((p) => {
            const haystack = `${p.name} ${p.sku} ${p.brand} ${p.category}`.toLowerCase();
            return (term.length < 2 || haystack.includes(term)) && matchesBrand(p.brand, brandTerm);
          }),
    [term, brandTerm],
  );

  const engineResults = useMemo(
    () =>
      term.length < 2 && !brandTerm && !hpValue
        ? []
        : engines.filter((e) => {
            const haystack = `${e.title} ${e.brand}`.toLowerCase();
            const matchesTerm = term.length < 2 || haystack.includes(term);
            const matchesHp = !hpValue || Math.round(Number(e.hp)) === Math.round(hpValue);
            return matchesTerm && matchesHp && matchesBrand(e.brand, brandTerm);
          }),
    [term, brandTerm, hpValue],
  );

  const total = partResults.length + engineResults.length;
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
      <p className="mt-3 text-[13px] text-slate-500">Use the filters to narrow your results.</p>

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
        <section className="mt-10">
          <div className="mb-4 flex items-center gap-3">
            <span className="tech-label">Parts</span>
            <span className="h-px flex-1 bg-slate-200" />
            <span className="font-mono text-[10px] text-slate-400">{partResults.length}</span>
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
            {partResults.slice(0, 24).map((p) => (
              <PartCard key={p.id} part={p} />
            ))}
          </div>
          {partResults.length > 24 && (
            <p className="mt-4 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-slate-500">
              Showing first 24 of {partResults.length} matches
            </p>
          )}
        </section>
      )}

      {engineResults.length > 0 && (
        <section className="mt-12">
          <div className="mb-4 flex items-center gap-3">
            <span className="tech-label">Used engines</span>
            <span className="h-px flex-1 bg-slate-200" />
            <span className="font-mono text-[10px] text-slate-400">{engineResults.length}</span>
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
            {engineResults.map((e) => (
              <EngineCard key={e.id} engine={e} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
