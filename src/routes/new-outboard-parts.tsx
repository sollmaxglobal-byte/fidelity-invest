import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Mail, Phone } from "lucide-react";
import { brands, categories, storeInfo } from "@/data/site";
import { categoryCount, partsOfBrand, subcategoriesFor, totalProducts } from "@/data/catalog";
import { CategoryIcon } from "@/components/store/Brand";
import { PageHero, Prose } from "@/components/store/PageParts";

export const Route = createFileRoute("/new-outboard-parts")({
  head: () => ({
    meta: [
      { title: "New Outboard Motor Parts — OEM & Aftermarket | Outboard Motors & Boat Parts" },
      {
        name: "description",
        content:
          "Shop new outboard motor parts by manufacturer and component system. Mercury, Yamaha, Johnson/Evinrude, Honda, Suzuki, Chrysler/Force and Nissan/Tohatsu.",
      },
    ],
  }),
  component: NewPartsPage,
});

function NewPartsPage() {
  return (
    <div>
      <PageHero
        kicker="OEM & aftermarket replacement parts"
        title={
          <>
            New outboard
            <br />
            motor parts
          </>
        }
        copy="Find the right parts. Get back on the water. Choose your engine manufacturer below to shop our selection of new outboard replacement parts."
        breadcrumbs={[{ label: "New Outboard Parts" }]}
        image="https://cdn11.bigcommerce.com/s-twxpu5v/images/stencil/original/image-manager/fgfgfg.png?t=1755199935"
      />

      <section className="mx-auto max-w-[1440px] px-4 py-14 lg:px-8 lg:py-20">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <span className="tech-label">Manufacturer index · 01</span>
            <h2 className="mt-2 font-display text-[clamp(1.7rem,3vw,2.6rem)]">
              Shop parts by manufacturer
            </h2>
          </div>
          <span className="hidden font-mono text-[10px] uppercase tracking-[0.18em] text-slate-400 sm:block">
            {brands.length} brands · {totalProducts.toLocaleString("en-US")} catalogued parts
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-5">
          {brands.map((brand) => (
            <Link
              key={brand.slug}
              to="/brands/$brand"
              params={{ brand: brand.slug }}
              className="group flex flex-col border border-slate-200 bg-white transition hover:border-cyan/40"
            >
              <div className="aspect-[4/3] overflow-hidden bg-white/[0.02]">
                <img
                  src={brand.image}
                  alt={brand.name}
                  loading="lazy"
                  className="h-full w-full object-contain p-3 transition duration-500 group-hover:scale-105"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between border-t border-slate-200 p-3">
                <span className="text-[12.5px] font-medium leading-tight text-slate-800">
                  {brand.name}
                </span>
                <span className="mt-1 font-mono text-[9px] uppercase tracking-[0.12em] text-slate-400">
                  {partsOfBrand(brand.slug).length} parts
                </span>
                <span className="mt-2 flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.14em] text-cyan">
                  Shop parts{" "}
                  <ArrowRight className="h-3 w-3 transition group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-8 flex flex-col gap-3 border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[13px] text-slate-600">
            <span className="font-semibold text-slate-900">Need help finding the right part?</span>{" "}
            Our team identifies parts by manufacturer, model and serial number.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={storeInfo.phoneHref}
              className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-cyan"
            >
              <Phone className="h-3.5 w-3.5" /> {storeInfo.phone}
            </a>
            <a
              href={`mailto:${storeInfo.email}`}
              className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-cyan"
            >
              <Mail className="h-3.5 w-3.5" /> Email us
            </a>
          </div>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 py-14 lg:px-8 lg:py-20">
          <div className="mb-8">
            <span className="tech-label">Component systems · 02</span>
            <h2 className="mt-2 font-display text-[clamp(1.7rem,3vw,2.6rem)]">Browse by system</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c) => {
              const count = categoryCount(c.slug);
              return (
                <Link
                  key={c.slug}
                  to="/parts/$category"
                  params={{ category: c.slug }}
                  className="group flex items-center gap-4 border border-slate-200 bg-white p-4 transition hover:border-cyan/40"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center border border-slate-200 text-slate-500 transition group-hover:border-cyan/40 group-hover:text-cyan">
                    <CategoryIcon name={c.icon} className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13.5px] font-medium text-slate-800">{c.name}</span>
                    <span className="mt-0.5 block font-mono text-[9px] uppercase tracking-[0.14em] text-slate-400">
                      {count} parts · {subcategoriesFor(c.slug).length} sub-categories
                    </span>
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-cyan" />
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 py-14 lg:px-8 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_0.6fr]">
          <div>
            <span className="tech-label">Technical notes · 03</span>
            <h2 className="mt-2 font-display text-[clamp(1.7rem,3vw,2.4rem)]">
              OEM & aftermarket replacement parts
            </h2>
            <Prose>
              <p>
                Outboard Motors & Boat Parts offers a wide selection of new outboard engine parts for
                maintenance, repair and rebuilds. Browse the manufacturer categories above for
                powerhead parts, gearcases, cooling-system components, fuel-system parts, ignition
                components, oiling-system parts, tilt-and-trim components, propellers and hub kits.
              </p>
              <p>
                We carry quality aftermarket replacement parts from brands such as Sierra, Pro
                Marine and Red Rhino, along with select OEM parts from Mercury, Suzuki, Honda and
                BRP. Availability and compatibility depend on the engine model.
              </p>
              <p>
                Not sure which part fits? Our team in Scottsville, Kentucky can help identify parts
                using your engine manufacturer, model number and serial number. Marine Parts
                Warehouse has served boat owners for more than 50 years.
              </p>
            </Prose>
          </div>
          <div className="border border-slate-200 bg-white p-6">
            <span className="tech-label">Looking for used?</span>
            <h3 className="mt-2 font-display text-2xl leading-tight">Hard-to-find inventory</h3>
            <p className="mt-3 text-[13px] leading-relaxed text-slate-500">
              Our used inventory includes parts that are not individually listed online. Tell us
              what you need and we will check availability.
            </p>
            <Link to="/used-outboard-parts-request" className="btn-signal mt-5 w-full">
              Submit a parts request
            </Link>
            <Link to="/used-outboard-engines" className="btn-ghost mt-2 w-full">
              Shop used engines
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
