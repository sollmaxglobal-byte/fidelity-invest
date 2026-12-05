import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { brandBySlug, categories, storeInfo } from "@/data/site";
import { parts } from "@/data/parts";
import { CategoryIcon } from "@/components/store/Brand";
import { PageHero, Prose } from "@/components/store/PageParts";

export const Route = createFileRoute("/brands/$brand")({
  head: ({ params }) => {
    const brand = brandBySlug(params.brand);
    return {
      meta: [
        { title: `${brand?.name ?? "Outboard"} Parts — Outboard Motors & Boat Parts` },
        {
          name: "description",
          content: brand?.blurb ?? "Shop outboard motor parts by manufacturer at Outboard Motors & Boat Parts.",
        },
      ],
    };
  },
  component: BrandPage,
});

function BrandPage() {
  const { brand: slug } = Route.useParams();
  const brand = brandBySlug(slug);
  if (!brand) throw notFound();

  const copy: Record<string, string> = {
    "mercury-mariner":
      "Keep your Mercury or Mariner outboard running strong with OEM and premium aftermarket parts from Outboard Motors & Boat Parts. This category includes parts for older 2-stroke engines as well as modern 4-stroke engines.",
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
            const count = parts.filter((p) => p.category === c.slug).length;
            return (
              <Link
                key={c.slug}
                to="/parts/$category"
                params={{ category: c.slug }}
                className="group relative overflow-hidden border border-white/10 bg-[#0c1218] transition hover:border-cyan/40"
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
                  <CategoryIcon name={c.icon} className="h-4 w-4 shrink-0 text-white/40" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="border-t border-white/10 bg-[#0c1218]">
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
            <div className="border border-white/10 bg-[#0a0e12] p-6">
              <span className="tech-label">Fitment support</span>
              <h3 className="mt-2 font-display text-xl leading-tight">Not sure of the year?</h3>
              <p className="mt-3 text-[13px] leading-relaxed text-white/50">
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
