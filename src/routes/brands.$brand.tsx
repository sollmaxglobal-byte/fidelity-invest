import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import { brandBySlug, categories, storeInfo } from "@/data/site";
import { partsOfBrand } from "@/data/catalog";
import { CategoryIcon } from "@/components/store/Brand";
import { PartCard } from "@/components/store/ProductCard";
import { PageHero, Prose } from "@/components/store/PageParts";
import { useCustomProducts } from "@/lib/site-content";
import { useHiddenProductIds } from "@/lib/product-overrides";
import { customAsPart } from "@/lib/product-catalog";

export const Route = createFileRoute("/brands/$brand")({
  head: ({ params }) => {
    const brand = brandBySlug(params.brand);
    return {
      meta: [
        { title: `${brand?.name ?? "Outboard"} Parts — outboardmotorsandboatparts` },
        {
          name: "description",
          content:
            brand?.blurb ??
            "Shop outboard motor parts by manufacturer at outboardmotorsandboatparts.",
        },
      ],
    };
  },
  component: BrandPage,
});

function BrandPage() {
  const { brand: slug } = Route.useParams();
  const brand = brandBySlug(slug);
  const [visible, setVisible] = useState(12);
  const customProducts = useCustomProducts();
  const hidden = useHiddenProductIds();
  const brandParts = useMemo(() => {
    if (!brand) return [];
    const name = brand.name.toLowerCase();
    const extra = customProducts
      .filter((product) => {
        const value = (product.brand ?? "").toLowerCase();
        if (!value) return false;
        return (
          value.includes(name) ||
          name.includes(value) ||
          brand.match.some(
            (entry) => entry.toLowerCase() === value || entry.toLowerCase().includes(value),
          )
        );
      })
      .map(customAsPart);
    return [...partsOfBrand(slug), ...extra].filter((part) => !hidden.has(part.id));
  }, [brand, customProducts, slug, hidden]);
  if (!brand) throw notFound();

  const copy: Record<string, string> = {
    "mercury-mariner":
      "Keep your Mercury or Mariner outboard running strong with OEM and premium aftermarket parts from outboardmotorsandboatparts. This category includes parts for older 2-stroke engines as well as modern 4-stroke engines.",
    "johnson-evinrude":
      "Keep your Johnson or Evinrude outboard on the water with ignition, cooling, fuel and gearcase components sourced from specialist OMC inventory.",
    yamaha:
      "Yamaha outboards reward clean fuel, cool water and correct ignition. Shop replacement components for two- and four-stroke Yamaha engines.",
    "chrysler-force":
      "Chrysler and Force outboards are older platforms that demand exact-fit parts. We source hard-to-find components from specialist inventory.",
    honda:
      "Honda Marine four-stroke engines are durable and precise. Browse service components, cooling parts and replacement hardware.",
    suzuki:
      "Suzuki DF series outboards are engineered for efficiency. Shop replacement parts for maintenance, cooling, fuel and ignition systems.",
    "nissan-tohatsu":
      "Nissan and Tohatsu portable and mid-range outboards share a deep parts commonality. Browse replacement components for both.",
    mercruiser:
      "MerCruiser Alpha and Bravo sterndrives demand correct gear ratios and seals. Shop upper and lower unit components, cooling and ignition parts.",
    omc: "OMC Cobra and Stringer sterndrives remain serviceable with the right parts. Browse replacement components for both platforms.",
    "volvo-penta":
      "Volvo Penta sterndrive and inboard engines need precise service parts. Browse cooling, fuel and driveline components.",
  };

  return (
    <div>
      <PageHero
        kicker={brand.family === "sterndrive" ? "Sterndrive & inboard" : "Outboard manufacturer"}
        title={`${brand.name} parts`}
        copy={brand.blurb}
        breadcrumbs={[
          {
            label: brand.family === "sterndrive" ? "Sterndrive Parts" : "New Outboard Parts",
            href:
              brand.family === "sterndrive"
                ? "/sterndrive-inboard-engine-parts"
                : "/new-outboard-parts",
          },
          { label: brand.name },
        ]}
        image={brand.image}
      />

      <section className="mx-auto max-w-[1440px] px-4 py-14 lg:px-8 lg:py-20">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <span className="tech-label">System index</span>
            <h2 className="mt-2 font-display text-[clamp(1.6rem,3vw,2.4rem)]">
              Shop {brand.name} by component
            </h2>
          </div>
          <a
            href={storeInfo.phoneHref}
            className="hidden font-mono text-[10px] uppercase tracking-[0.16em] text-cyan sm:block"
          >
            Parts help · {storeInfo.phone}
          </a>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((c) => {
            const count = brandParts.filter((p) => p.category === c.slug).length;
            return (
              <Link
                key={c.slug}
                to="/parts/$category"
                params={{ category: c.slug }}
                className="group relative overflow-hidden border border-slate-200 bg-white transition hover:border-cyan/40"
              >
                <div className="aspect-[16/9] overflow-hidden">
                  <img
                    src={c.image}
                    alt={c.name}
                    loading="lazy"
                    className="h-full w-full object-cover opacity-60 transition duration-700 group-hover:scale-105 group-hover:opacity-85"
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-[#080d12] via-[#080d12]/40 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3">
                  <div>
                    <p className="font-mono text-[8.5px] uppercase tracking-[0.16em] text-cyan/80">
                      {count} parts
                    </p>
                    <h3 className="mt-1 font-display text-[13px] leading-tight text-white">
                      {c.name}
                    </h3>
                  </div>
                  <CategoryIcon name={c.icon} className="h-4 w-4 shrink-0 text-white/60" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-[1440px] px-4 py-14 lg:px-8 lg:py-20">
          <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="tech-label">{brand.name} catalog</span>
              <h2 className="mt-2 font-display text-[clamp(1.6rem,3vw,2.4rem)]">
                {brand.name} products
              </h2>
            </div>
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500">
              {brandParts.length} parts · {brand.name} only
            </span>
          </div>

          {brandParts.length === 0 ? (
            <div className="border border-slate-200 bg-white p-10 text-center">
              <p className="text-sm text-slate-600">
                {brand.name} parts are quoted on request. Send us your model and serial number.
              </p>
              <Link to="/used-outboard-parts-request" className="btn-signal mt-4">
                Request a part
              </Link>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
                {brandParts.slice(0, visible).map((part) => (
                  <PartCard key={part.id} part={part} />
                ))}
              </div>
              {visible < brandParts.length && (
                <div className="mt-8 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setVisible((v) => v + 12)}
                    className="btn-ghost"
                  >
                    Load more {brand.name} parts ({brandParts.length - visible} remaining)
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 py-14 lg:px-8 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-[1.4fr_0.6fr]">
            <div>
              <span className="tech-label">Manufacturer notes</span>
              <h2 className="mt-2 font-display text-[clamp(1.6rem,3vw,2.3rem)]">
                {brand.name} engine parts
              </h2>
              <Prose>
                <p>{copy[brand.slug] ?? brand.blurb}</p>
                <p>
                  Categories include powerheads and short blocks, gearcases and rebuild kits,
                  cooling components, electrical parts, fuel and intake systems, ignition
                  components, oiling systems, mid-section and tilt/trim assemblies, propellers and
                  hub kits, maintenance kits, and steering and control hardware.
                </p>
                <p>
                  Need help confirming fitment? Use our year guide or contact our customer service
                  team with your engine's model and serial number.
                </p>
              </Prose>
            </div>
            <div className="border border-slate-200 bg-white p-6">
              <span className="tech-label">Fitment support</span>
              <h3 className="mt-2 font-display text-xl leading-tight">Not sure of the year?</h3>
              <p className="mt-3 text-[13px] leading-relaxed text-slate-500">
                Our year guide maps serial-number ranges to model years for every major
                manufacturer.
              </p>
              <Link to="/year-guide" className="btn-ghost mt-4 w-full">
                Open year guide
              </Link>
              <Link to="/used-outboard-parts-request" className="btn-signal mt-2 w-full">
                Request a used part
              </Link>
              <Link
                to="/parts/$category"
                params={{ category: "maintenance" }}
                className="mt-4 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-cyan"
              >
                Shop maintenance <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
