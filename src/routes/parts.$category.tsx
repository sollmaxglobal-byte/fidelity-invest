import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ChevronDown, SlidersHorizontal, X } from "lucide-react";
import { brandBySlug, brands, categories, categoryBySlug } from "@/data/site";
import { parts } from "@/data/parts";
import { PartCard } from "@/components/store/ProductCard";
import { PageHero } from "@/components/store/PageParts";

export const Route = createFileRoute("/parts/$category")({
  head: ({ params }) => {
    const category = categoryBySlug(params.category);
    return {
      meta: [
        { title: `${category?.name ?? "Outboard Parts"} — Outboard Motors & Boat Parts` },
        {
          name: "description",
          content: category?.description ?? "Shop outboard motor parts at Outboard Motors & Boat Parts.",
        },
      ],
    };
  },
  component: CategoryPage,
});

const priceRanges = [
  { id: "all", label: "All prices" },
  { id: "0-50", label: "Under $50" },
  { id: "50-150", label: "$50 – $150" },
  { id: "150-500", label: "$150 – $500" },
  { id: "500-100000", label: "$500+" },
];

type SortKey = "featured" | "price-asc" | "price-desc" | "name";

function CategoryPage() {
  const { category: slug } = Route.useParams();
  const category = categoryBySlug(slug);
  if (!category) throw notFound();

  const all = useMemo(() => parts.filter((p) => p.category === slug), [slug]);
  const brandOptions = useMemo(
    () => brands.filter((b) => all.some((p) => b.match.includes(p.brand))),
    [all],
  );

  const [brand, setBrand] = useState<string>("all");
  const [range, setRange] = useState<string>("all");
  const [inStock, setInStock] = useState(false);
  const [sort, setSort] = useState<SortKey>("featured");
  const [visible, setVisible] = useState(12);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const filtered = useMemo(() => {
    const selected = brand === "all" ? null : brandBySlug(brand);
    let list = all.filter((p) => (selected ? selected.match.includes(p.brand) : true));
    if (range !== "all") {
      const [min, max] = range.split("-").map(Number);
      list = list.filter((p) => p.price >= min && p.price <= max);
    }
    if (inStock) list = list.filter((p) => p.stock > 0);
    switch (sort) {
      case "price-asc":
        list = [...list].sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        list = [...list].sort((a, b) => b.price - a.price);
        break;
      case "name":
        list = [...list].sort((a, b) => a.name.localeCompare(b.name));
        break;
      default: {
        // Keep each manufacturer's products together instead of mixing brands.
        const rank = (name: string) => {
          const index = brands.findIndex((b) => b.match.includes(name));
          return index === -1 ? brands.length : index;
        };
        list = [...list].sort(
          (a, b) =>
            rank(a.brand) - rank(b.brand) ||
            a.brand.localeCompare(b.brand) ||
            a.name.localeCompare(b.name),
        );
        break;
      }
    }
    return list;
  }, [all, brand, range, inStock, sort]);

  const activeFilters = (brand !== "all" ? 1 : 0) + (range !== "all" ? 1 : 0) + (inStock ? 1 : 0);

  return (
    <div>
      <PageHero
        kicker="Component system"
        title={category.name}
        copy={category.description}
        image={category.image}
        breadcrumbs={[
          { label: "New Outboard Parts", href: "/new-outboard-parts" },
          { label: category.name },
        ]}
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-500">
            {filtered.length} of {all.length} parts
          </span>
          <span className="h-3 w-px bg-white/15" />
          {categories.slice(0, 6).map((c) => (
            <Link
              key={c.slug}
              to="/parts/$category"
              params={{ category: c.slug }}
              className={`border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] transition ${
                c.slug === slug
                  ? "border-cyan/50 bg-cyan/10 text-cyan"
                  : "border-slate-200 text-slate-500 hover:border-slate-300 hover:text-slate-800"
              }`}
            >
              {c.short}
            </Link>
          ))}
        </div>
      </PageHero>

      <section className="mx-auto max-w-[1440px] px-4 py-10 lg:px-8 lg:py-14">
        <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
          <aside className="lg:sticky lg:top-[150px] lg:self-start">
            <button
              type="button"
              onClick={() => setFiltersOpen((v) => !v)}
              className="flex w-full items-center justify-between border border-slate-300 px-4 py-3 font-mono text-[10px] uppercase tracking-[0.16em] text-slate-700 lg:hidden"
            >
              <span className="flex items-center gap-2">
                <SlidersHorizontal className="h-3.5 w-3.5" /> Filters{" "}
                {activeFilters > 0 && `(${activeFilters})`}
              </span>
              <ChevronDown className={`h-4 w-4 transition ${filtersOpen ? "rotate-180" : ""}`} />
            </button>

            <div
              className={`${filtersOpen ? "block" : "hidden"} mt-3 border border-slate-200 bg-white p-4 lg:mt-0 lg:block`}
            >
              <div className="flex items-center justify-between">
                <span className="tech-label">Refine</span>
                {activeFilters > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setBrand("all");
                      setRange("all");
                      setInStock(false);
                    }}
                    className="flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.12em] text-signal"
                  >
                    <X className="h-3 w-3" /> Clear
                  </button>
                )}
              </div>

              <div className="mt-5">
                <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-slate-500">
                  Brand
                </p>
                <div className="mt-2 space-y-1.5">
                  <label className="flex cursor-pointer items-center gap-2 text-[12.5px] text-slate-600">
                    <input
                      type="radio"
                      name="brand"
                      checked={brand === "all"}
                      onChange={() => setBrand("all")}
                      className="accent-[#00D1FF]"
                    />
                    All brands
                  </label>
                  {brandOptions.map((b) => (
                    <label
                      key={b.slug}
                      className="flex cursor-pointer items-center gap-2 text-[12.5px] text-slate-600"
                    >
                      <input
                        type="radio"
                        name="brand"
                        checked={brand === b.slug}
                        onChange={() => setBrand(b.slug)}
                        className="accent-[#00D1FF]"
                      />
                      {b.name}
                    </label>
                  ))}
                </div>
              </div>

              <div className="mt-5 border-t border-slate-200 pt-4">
                <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-slate-500">
                  Price
                </p>
                <div className="mt-2 space-y-1.5">
                  {priceRanges.map((r) => (
                    <label
                      key={r.id}
                      className="flex cursor-pointer items-center gap-2 text-[12.5px] text-slate-600"
                    >
                      <input
                        type="radio"
                        name="range"
                        checked={range === r.id}
                        onChange={() => setRange(r.id)}
                        className="accent-[#00D1FF]"
                      />
                      {r.label}
                    </label>
                  ))}
                </div>
              </div>

              <div className="mt-5 border-t border-slate-200 pt-4">
                <label className="flex cursor-pointer items-center gap-2 text-[12.5px] text-slate-600">
                  <input
                    type="checkbox"
                    checked={inStock}
                    onChange={(e) => setInStock(e.target.checked)}
                    className="accent-[#00D1FF]"
                  />
                  In stock only
                </label>
              </div>
            </div>
          </aside>

          <div>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500">
                Showing {Math.min(visible, filtered.length)} of {filtered.length}
              </p>
              <label className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-slate-500">
                Sort
                <span className="relative">
                  <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value as SortKey)}
                    className="border border-slate-300 bg-transparent py-1.5 pl-2 pr-7 text-[10px] uppercase tracking-[0.12em] text-slate-700 focus:border-cyan focus:outline-none"
                  >
                    <option value="featured">Brand A–Z</option>
                    <option value="price-asc">Price: low to high</option>
                    <option value="price-desc">Price: high to low</option>
                    <option value="name">Name A–Z</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-500" />
                </span>
              </label>
            </div>

            {filtered.length === 0 ? (
              <div className="border border-slate-200 bg-white p-10 text-center">
                <p className="text-sm text-slate-600">No parts match those filters.</p>
                <button
                  type="button"
                  onClick={() => {
                    setBrand("all");
                    setRange("all");
                    setInStock(false);
                  }}
                  className="btn-ghost mt-4"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                  {filtered.slice(0, visible).map((part) => (
                    <PartCard key={part.id} part={part} />
                  ))}
                </div>
                {visible < filtered.length && (
                  <div className="mt-8 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setVisible((v) => v + 12)}
                      className="btn-ghost"
                    >
                      Load more parts ({filtered.length - visible} remaining)
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
