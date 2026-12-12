import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { ArrowRight, Ship, Truck } from "lucide-react";
import { boats, boatCategories, boatCategoryBySlug } from "@/data/boats";
import { BoatCard } from "@/components/store/BoatCard";
import { BoatShowcaseSlider } from "@/components/store/BoatShowcaseSlider";
import { Breadcrumbs } from "@/components/store/PageParts";
import { useProductsOfType } from "@/lib/site-content";
import { useHiddenProductIds } from "@/lib/product-overrides";
import { customAsBoat } from "@/lib/product-catalog";

export const Route = createFileRoute("/boats/")({
  validateSearch: (
    search: Record<string, unknown>,
  ): { type?: string; condition?: "new" | "used" } => ({
    type:
      typeof search.type === "string" && boatCategoryBySlug(search.type) ? search.type : undefined,
    condition:
      search.condition === "new" || search.condition === "used" ? search.condition : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Boats for Sale — New & Used Complete Boats | outboardmotorsandboatparts" },
      {
        name: "description",
        content:
          "New and used complete boats: fishing boats, center consoles, pontoons, bowriders, jon boats, inflatables and cabin cruisers. Hull, engine, trailer and pickup or freight details on every listing.",
      },
    ],
  }),
  component: BoatsPage,
});

const conditionOptions = [
  { id: undefined, label: "All boats" },
  { id: "new" as const, label: "New" },
  { id: "used" as const, label: "Used" },
];

function BoatsPage() {
  const { type, condition } = Route.useSearch();
  const activeCategory = type ? boatCategoryBySlug(type) : undefined;
  const customBoats = useProductsOfType("boat");
  const hidden = useHiddenProductIds();

  const allBoats = useMemo(
    () => [...boats, ...customBoats.map(customAsBoat)].filter((boat) => !hidden.has(boat.id)),
    [customBoats, hidden],
  );

  const list = useMemo(
    () =>
      allBoats.filter(
        (boat) => (!type || boat.category === type) && (!condition || boat.condition === condition),
      ),
    [allBoats, type, condition],
  );

  const requestDetails = activeCategory
    ? `Looking for a complete boat in ${activeCategory.label}.`
    : "Looking for a complete boat.";

  return (
    <div>
      <section className="relative overflow-hidden border-b border-slate-200 bg-slate-50">
        <div className="blueprint-grid-fine absolute inset-0 opacity-60" />
        <div className="relative mx-auto max-w-[1440px] px-4 py-8 lg:px-8 lg:py-12">
          <Breadcrumbs items={[{ label: "Boats" }]} />
          <div className="mt-5 grid gap-7 lg:grid-cols-[0.92fr_1.08fr] lg:items-center lg:gap-10">
            <div>
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-cyan/60" />
                <span className="tech-label">New &amp; used complete boats</span>
              </div>
              <h1 className="mt-3 font-display text-[clamp(2rem,4.4vw,3.4rem)] leading-tight">
                Boats for sale
              </h1>
              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-slate-600">
                Fishing boats, center consoles, pontoons, bowriders, jon boats, inflatables and
                cabin cruisers — each listing shows hull material, length, beam, passenger capacity,
                engine and trailer details, plus pickup or freight availability.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  to="/product-request"
                  search={{ type: "Complete Boat", details: requestDetails }}
                  className="btn-signal"
                >
                  Request a Boat <ArrowRight className="h-4 w-4" />
                </Link>
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-500">
                  {allBoats.length} boats listed · pickup &amp; freight
                </span>
              </div>
            </div>
            <BoatShowcaseSlider />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 py-10 lg:px-8 lg:py-14">
        <div className="mb-6 flex flex-col gap-4 border-b border-slate-200 pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-slate-500">
              Type
            </span>
            <Link
              to="/boats"
              search={{ type: undefined, condition }}
              className={`border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] transition ${
                activeCategory === undefined
                  ? "border-cyan/50 bg-cyan/10 text-cyan"
                  : "border-slate-200 text-slate-500 hover:border-slate-300 hover:text-slate-800"
              }`}
            >
              All types · {allBoats.length}
            </Link>
            {boatCategories.map((category) => {
              const count = allBoats.filter((boat) => boat.category === category.slug).length;
              const active = activeCategory?.slug === category.slug;
              return count > 0 ? (
                <Link
                  key={category.slug}
                  to="/boats"
                  search={{ type: category.slug, condition }}
                  className={`border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] transition ${
                    active
                      ? "border-cyan/50 bg-cyan/10 text-cyan"
                      : "border-slate-200 text-slate-500 hover:border-slate-300 hover:text-slate-800"
                  }`}
                >
                  {category.label} · {count}
                </Link>
              ) : (
                <span
                  key={category.slug}
                  className="border border-dashed border-slate-200 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-slate-400"
                  title="No listings in this category yet"
                >
                  {category.label} · 0
                </span>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-slate-500">
              Condition
            </span>
            {conditionOptions.map((option) => (
              <Link
                key={option.label}
                to="/boats"
                search={{ type, condition: option.id }}
                className={`border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] transition ${
                  condition === option.id
                    ? "border-cyan/50 bg-cyan/10 text-cyan"
                    : "border-slate-200 text-slate-500 hover:border-slate-300 hover:text-slate-800"
                }`}
              >
                {option.label}
              </Link>
            ))}
            <span className="ml-auto font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500">
              {list.length} of {allBoats.length} boats
            </span>
          </div>
        </div>

        {list.length === 0 ? (
          <div className="border border-slate-200 bg-white px-6 py-14 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-cyan/40 text-cyan">
              <Ship className="h-6 w-6" />
            </span>
            <h2 className="mt-5 font-display text-2xl">
              No boats listed{activeCategory ? ` in ${activeCategory.label}` : ""} yet
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-600">
              Tell us the type, length and budget you are after and our team will source a boat,
              quote freight and send photos before you commit.
            </p>
            <Link
              to="/product-request"
              search={{ type: "Complete Boat", details: requestDetails }}
              className="btn-signal mt-6 inline-flex"
            >
              Request a Boat <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((boat) => (
              <BoatCard key={boat.id} boat={boat} />
            ))}
          </div>
        )}

        <div className="mt-12 border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-2">
            <Truck className="h-4 w-4 text-cyan" />
            <span className="tech-label">What every listing includes</span>
          </div>
          <div className="mt-4 grid gap-x-6 gap-y-2 text-[12.5px] text-slate-600 sm:grid-cols-2 lg:grid-cols-4">
            {[
              "Brand, model & year",
              "Hull material",
              "Length & beam",
              "Passenger capacity",
              "Engine included (make, HP, hours)",
              "Trailer included",
              "Pickup or freight availability",
              "Condition — new or used",
            ].map((item) => (
              <span key={item} className="flex items-start gap-2">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-cyan" />
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
