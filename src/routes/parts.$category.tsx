import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ChevronDown, SlidersHorizontal, X } from "lucide-react";
import { brandBySlug, brands, categoryBySlug } from "@/data/site";
import { brandGroups, partsInCategory, subcategoryOptions } from "@/data/catalog";
import { PartCard } from "@/components/store/ProductCard";
import { PageHero } from "@/components/store/PageParts";
import { useProductsOfType } from "@/lib/site-content";
import { useHiddenProductIds } from "@/lib/product-overrides";
import { customAsCatalogPart } from "@/lib/product-catalog";

/** "Mercury" (admin) and "Mercury & Mariner" (catalogue) are the same manufacturer. */
function brandMatches(value: string, brand: { name: string; match: string[] }) {
  const partBrand = value.toLowerCase();
  return (
    brand.match.some(
      (entry) => entry.toLowerCase().includes(partBrand) || partBrand.includes(entry.toLowerCase()),
    ) || partBrand.includes(brand.name.toLowerCase())
  );
}

export const Route = createFileRoute("/parts/$category")({
  validateSearch: (search: Record<string, unknown>): { sub?: string } => ({
    sub: typeof search.sub === "string" && search.sub ? search.sub : undefined,
  }),
  head: ({ params }) => {
    const category = categoryBySlug(params.category);
    return {
      meta: [
        { title: `${category?.name ?? "Outboard Parts"} — outboardmotorsandboatparts` },
        {
          name: "description",
          content:
            category?.description ?? "Shop outboard motor parts at outboardmotorsandboatparts.",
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

const PAGE_SIZE = 6;

function CategoryPage() {
  const { category: slug } = Route.useParams();
  const { sub } = Route.useSearch();
  const category = categoryBySlug(slug);
  if (!category) throw notFound();

  const hidden = useHiddenProductIds();
  const customProducts = useProductsOfType("outboard-part");
  const custom = useMemo(
    () => customProducts.filter((product) => product.category === slug),
    [customProducts, slug],
  );
  const all = useMemo(
    () =>
      [...partsInCategory(slug), ...custom.map(customAsCatalogPart)].filter(
        (part) => !hidden.has(part.id),
      ),
    [slug, custom, hidden],
  );
  const subs = useMemo(
    () =>
      subcategoryOptions(slug)
        .map((option) => ({
          ...option,
          count: all.filter((part) => part.subcategory === option.slug).length,
        }))
        .filter((option) => option.count > 0),
    [slug, all],
  );
  const activeSub = sub && subs.some((entry) => entry.slug === sub) ? sub : "";

  const brandOptions = useMemo(
    () => brands.filter((item) => all.some((part) => brandMatches(part.brand, item))),
    [all],
  );

  const [brand, setBrand] = useState("all");
  const [range, setRange] = useState("all");
  const [inStock, setInStock] = useState(false);
  const [sort, setSort] = useState<SortKey>("featured");
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const filtered = useMemo(() => {
    const selected = brand === "all" ? null : brandBySlug(brand);
    let list = activeSub ? all.filter((part) => part.subcategory === activeSub) : all;
    if (selected) list = list.filter((part) => brandMatches(part.brand, selected));
    if (range !== "all") {
      const [min, max] = range.split("-").map(Number);
      list = list.filter((part) => part.price >= min && part.price <= max);
    }
    if (inStock) list = list.filter((part) => part.stock > 0);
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
      default:
        list = [...list].sort(
          (a, b) => a.brand.localeCompare(b.brand) || a.name.localeCompare(b.name),
        );
        break;
    }
    return list;
  }, [all, activeSub, brand, range, inStock, sort]);

  const groups = useMemo(() => brandGroups(filtered), [filtered]);
  const shown = Math.min(filtered.length, groups.length * visible);
  const activeFilters = (brand !== "all" ? 1 : 0) + (range !== "all" ? 1 : 0) + (inStock ? 1 : 0);

  const navigate = useNavigate();
  const selectSub = (value: string) => {
    setVisible(PAGE_SIZE);
    navigate({
      to: "/parts/$category",
      params: { category: slug },
      search: { sub: value || undefined },
    });
  };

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
          <Link
            to="/parts/$category"
            params={{ category: slug }}
            search={{ sub: undefined }}
            className={`border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] transition ${
              activeSub === ""
                ? "border-cyan/50 bg-cyan/10 text-cyan"
                : "border-slate-200 text-slate-500 hover:border-slate-300 hover:text-slate-800"
            }`}
          >
            All systems
          </Link>
          {subs.map((entry) => (
            <Link
              key={entry.slug}
              to="/parts/$category"
              params={{ category: slug }}
              search={{ sub: entry.slug }}
              className={`border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] transition ${
                activeSub === entry.slug
                  ? "border-cyan/50 bg-cyan/10 text-cyan"
                  : "border-slate-200 text-slate-500 hover:border-slate-300 hover:text-slate-800"
              }`}
            >
              {entry.label} · {entry.count}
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
                <SlidersHorizontal className="h-3.5 w-3.5" /> Filters
                {activeFilters > 0 ? ` (${activeFilters})` : ""}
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
                  Sub-category
                </p>
                <div className="mt-2 space-y-1.5">
                  <label className="flex cursor-pointer items-center gap-2 text-[12.5px] text-slate-600">
                    <input
                      type="radio"
                      name="sub"
                      checked={activeSub === ""}
                      onChange={() => selectSub("")}
                      className="accent-[#00D1FF]"
                    />
                    All sub-categories
                  </label>
                  {subs.map((entry) => (
                    <label
                      key={entry.slug}
                      className="flex cursor-pointer items-center gap-2 text-[12.5px] text-slate-600"
                    >
                      <input
                        type="radio"
                        name="sub"
                        checked={activeSub === entry.slug}
                        onChange={() => selectSub(entry.slug)}
                        className="accent-[#00D1FF]"
                      />
                      <span className="min-w-0 flex-1">{entry.label}</span>
                      <span className="font-mono text-[9px] text-slate-400">{entry.count}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="mt-5 border-t border-slate-200 pt-4">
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
                  {brandOptions.map((entry) => (
                    <label
                      key={entry.slug}
                      className="flex cursor-pointer items-center gap-2 text-[12.5px] text-slate-600"
                    >
                      <input
                        type="radio"
                        name="brand"
                        checked={brand === entry.slug}
                        onChange={() => setBrand(entry.slug)}
                        className="accent-[#00D1FF]"
                      />
                      {entry.name}
                    </label>
                  ))}
                </div>
              </div>

              <div className="mt-5 border-t border-slate-200 pt-4">
                <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-slate-500">
                  Price
                </p>
                <div className="mt-2 space-y-1.5">
                  {priceRanges.map((option) => (
                    <label
                      key={option.id}
                      className="flex cursor-pointer items-center gap-2 text-[12.5px] text-slate-600"
                    >
                      <input
                        type="radio"
                        name="range"
                        checked={range === option.id}
                        onChange={() => setRange(option.id)}
                        className="accent-[#00D1FF]"
                      />
                      {option.label}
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
                Showing {shown} of {filtered.length}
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
                    selectSub("");
                  }}
                  className="btn-ghost mt-4"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <>
                <div className="space-y-10">
                  {groups.map((group) => (
                    <section key={group.brand}>
                      <div className="mb-3 flex flex-wrap items-center gap-3 border-b border-slate-200 pb-2">
                        <h2 className="font-display text-[16px] font-semibold text-slate-900">
                          {group.brand}
                        </h2>
                        <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-slate-400">
                          {group.items.length} parts
                        </span>
                        <Link
                          to="/brands/$brand"
                          params={{
                            brand:
                              brands.find((entry) => entry.name === group.brand)?.slug ??
                              "mercury-mariner",
                          }}
                          className="ml-auto font-mono text-[9px] uppercase tracking-[0.12em] text-cyan"
                        >
                          {group.brand} overview
                        </Link>
                      </div>
                      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                        {group.items.slice(0, visible).map((part) => (
                          <PartCard key={part.id} part={part} />
                        ))}
                      </div>
                    </section>
                  ))}
                </div>
                {shown < filtered.length && (
                  <div className="mt-8 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setVisible((v) => v + PAGE_SIZE)}
                      className="btn-ghost"
                    >
                      Load more parts ({filtered.length - shown} remaining)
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
