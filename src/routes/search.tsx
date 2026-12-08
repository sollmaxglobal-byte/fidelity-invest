import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { Search as SearchIcon } from "lucide-react";
import { parts } from "@/data/parts";
import { engines } from "@/data/engines";
import { PartCard, EngineCard } from "@/components/store/ProductCard";
import { Breadcrumbs } from "@/components/store/PageParts";

export const Route = createFileRoute("/search")({
  validateSearch: (search: Record<string, unknown>) => ({
    q: typeof search.q === "string" ? search.q : "",
  }),
  head: () => ({
    meta: [{ title: "Search the catalog — Outboard Motors & Boat Parts" }],
  }),
  component: SearchPage,
});

function SearchPage() {
  const { q } = Route.useSearch();
  const term = q.trim().toLowerCase();

  const partResults = useMemo(
    () =>
      term.length < 2
        ? []
        : parts.filter(
            (p) =>
              p.name.toLowerCase().includes(term) ||
              p.sku.toLowerCase().includes(term) ||
              p.brand.toLowerCase().includes(term) ||
              p.category.includes(term),
          ),
    [term],
  );

  const engineResults = useMemo(
    () =>
      term.length < 2
        ? []
        : engines.filter(
            (e) => e.title.toLowerCase().includes(term) || e.brand.toLowerCase().includes(term),
          ),
    [term],
  );

  const total = partResults.length + engineResults.length;

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 lg:px-8 lg:py-12">
      <Breadcrumbs items={[{ label: "Search" }]} />

      <div className="mt-6 flex items-center gap-3">
        <SearchIcon className="h-5 w-5 text-cyan" />
        <span className="tech-label">Catalog search</span>
      </div>
      <h1 className="mt-2 font-display text-[clamp(1.8rem,3.4vw,2.8rem)] leading-none">
        {term ? `“${q}”` : "Search the catalog"}
      </h1>
      <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500">
        {term ? `${total} results` : "Enter a part number, SKU, brand or engine"}
      </p>

      {term.length >= 2 && total === 0 && (
        <div className="mt-8 border border-slate-200 bg-white p-10 text-center">
          <p className="text-sm text-slate-600">No catalog match for that term.</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link to="/new-outboard-parts" className="btn-ghost">
              Browse all parts
            </Link>
            <Link to="/used-outboard-parts-request" className="btn-signal">
              Request a used part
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
