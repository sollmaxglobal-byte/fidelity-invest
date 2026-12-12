import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import {
  boatPartCategories,
  boatParts,
  boatPartsInCategory,
} from "@/data/boatParts";
import { PartCard } from "@/components/store/ProductCard";
import { CategoryIcon } from "@/components/store/Brand";
import { PageHero } from "@/components/store/PageParts";
import { useProductsOfType } from "@/lib/site-content";
import { useHiddenProductIds } from "@/lib/product-overrides";
import { customAsPart } from "@/lib/product-catalog";

export const Route = createFileRoute("/boat-parts")({
  head: () => ({
    meta: [
      { title: "Boat Parts, Accessories & Trailer Parts | outboardmotorsandboatparts" },
      {
        name: "description",
        content:
          "Boat parts fitted to the boat: deck & hull hardware, boat seating, bilge & plumbing, marine electronics, anchoring & docking and boat trailer parts. SKU, part number and technical specifications on every listing.",
      },
    ],
  }),
  component: BoatPartsPage,
});

function BoatPartsPage() {
  const custom = useProductsOfType("boat-part");
  const hidden = useHiddenProductIds();
  const visibleBoatParts = boatParts.filter((part) => !hidden.has(part.id));

  return (
    <div>
      <PageHero
        kicker="Components fitted to the boat"
        title={
          <>
            Boat parts, accessories
            <br />& trailer parts
          </>
        }
        copy="Hardware, seating, pumps, electronics, anchoring and trailer components for the boat itself. Every listing carries a warehouse SKU and manufacturer part number, with dimensions, voltage, flow rate or trailer fitment where it matters."
        breadcrumbs={[{ label: "Boat Parts" }]}
        image="/boat-parts/deck-hull-hardware.svg"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-500">
            {visibleBoatParts.length + custom.length} boat parts · {boatPartCategories.length}{" "}
            categories
          </span>
          <span className="h-3 w-px bg-white/15" />
          {boatPartCategories.map((category) => (
            <a
              key={category.slug}
              href={`#${category.slug}`}
              className="border border-slate-200 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-slate-500 transition hover:border-slate-300 hover:text-slate-800"
            >
              {category.short} ·{" "}
              {visibleBoatParts.filter((part) => part.category === category.slug).length +
                custom.filter((product) => product.category === category.slug).length}
            </a>
          ))}
        </div>
      </PageHero>

      <section className="mx-auto max-w-[1440px] px-4 py-12 lg:px-8 lg:py-16">
        <div className="space-y-14">
          {boatPartCategories.map((category) => {
            const items = [
              ...boatPartsInCategory(category.slug).filter((part) => !hidden.has(part.id)),
              ...custom.filter((product) => product.category === category.slug).map(customAsPart),
            ];
            return (
              <section key={category.slug} id={category.slug} className="scroll-mt-[160px]">
                <div className="mb-5 flex flex-col gap-3 border-b border-slate-200 pb-3 sm:flex-row sm:items-end sm:justify-between">
                  <div className="flex items-start gap-3">
                    <span className="grid h-11 w-11 shrink-0 place-items-center border border-slate-200 text-slate-500">
                      <CategoryIcon name={category.icon} className="h-5 w-5" />
                    </span>
                    <div>
                      <h2 className="font-display text-[clamp(1.35rem,2.4vw,1.9rem)] leading-tight">
                        {category.name}
                      </h2>
                      <p className="mt-1 text-[13px] text-slate-600">{category.description}</p>
                      <p className="mt-1 font-mono text-[9.5px] uppercase tracking-[0.12em] text-slate-400">
                        {category.includes}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500">
                    {items.length} parts
                  </span>
                </div>

                {items.length === 0 ? (
                  <p className="border border-dashed border-slate-200 px-4 py-8 text-center text-[13px] text-slate-500">
                    No listings in this category yet.{" "}
                    <Link
                      to="/product-request"
                      search={{ type: "Boat Part / Accessory" }}
                      className="font-semibold text-cyan hover:underline"
                    >
                      Request a boat part
                    </Link>
                  </p>
                ) : (
                  <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
                    {items.map((part) => (
                      <PartCard key={part.id} part={part} />
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>

        <div className="mt-14 grid gap-4 border border-slate-200 bg-white p-6 md:grid-cols-2">
          <div>
            <span className="tech-label">Looking for engine components?</span>
            <h2 className="mt-2 font-display text-xl leading-tight">
              Outboard engine parts live in their own catalog
            </h2>
            <p className="mt-2 text-[13px] leading-relaxed text-slate-600">
              Powerheads, gearcases, cooling, ignition and fuel-system components stay in Shop
              Outboard Parts, organised by manufacturer and engine system.
            </p>
            <Link
              to="/new-outboard-parts"
              className="mt-4 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-cyan"
            >
              Shop outboard parts <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div>
            <span className="tech-label">Sterndrive & inboard</span>
            <h2 className="mt-2 font-display text-xl leading-tight">
              MerCruiser, OMC and Volvo Penta parts
            </h2>
            <p className="mt-2 text-[13px] leading-relaxed text-slate-600">
              Sterndrive and inboard engine components remain on their dedicated page, separate from
              boat hardware and accessories.
            </p>
            <Link
              to="/sterndrive-inboard-engine-parts"
              className="mt-4 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-cyan"
            >
              Sterndrive & inboard parts <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
