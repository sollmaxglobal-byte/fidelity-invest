import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ChevronDown, Truck } from "lucide-react";
import { engines } from "@/data/engines";
import { EngineCard } from "@/components/store/ProductCard";
import { PageHero } from "@/components/store/PageParts";

export const Route = createFileRoute("/used-outboard-engines")({
  head: () => ({
    meta: [
      { title: "Used Outboard Motors & Engines for Sale — Outboard Motors & Boat Parts" },
      {
        name: "description",
        content:
          "Inspected used Yamaha, Mercury, Suzuki, Johnson & Evinrude and Honda outboard motors. Photos, compression readings and specifications.",
      },
    ],
  }),
  component: UsedEnginesPage,
});

const hpBands = [
  { id: "all", label: "All horsepower" },
  { id: "0-50", label: "Under 50 HP" },
  { id: "50-115", label: "50 – 115 HP" },
  { id: "115-200", label: "115 – 200 HP" },
  { id: "200-400", label: "200 HP & up" },
];

function UsedEnginesPage() {
  const [brand, setBrand] = useState("all");
  const [band, setBand] = useState("all");
  const [sort, setSort] = useState("featured");

  const brands = useMemo(() => Array.from(new Set(engines.map((e) => e.brand))), []);

  const list = useMemo(() => {
    let out = engines.filter((e) => (brand === "all" ? true : e.brand === brand));
    if (band !== "all") {
      const [min, max] = band.split("-").map(Number);
      out = out.filter((e) => e.hp >= min && e.hp <= max);
    }
    if (sort === "price-asc") out = [...out].sort((a, b) => a.price - b.price);
    if (sort === "price-desc") out = [...out].sort((a, b) => b.price - a.price);
    if (sort === "hp-desc") out = [...out].sort((a, b) => b.hp - a.hp);
    if (sort === "year-desc") out = [...out].sort((a, b) => b.year - a.year);
    return out;
  }, [brand, band, sort]);

  return (
    <div>
      <PageHero
        kicker="Inspected & pre-owned outboards"
        title={
          <>
            Used outboard motors
            <br />& engines for sale
          </>
        }
        copy="Explore our current selection of inspected used Yamaha, Mercury, Suzuki, Johnson & Evinrude and Honda outboard motors. View detailed photos, compression readings, engine specifications and running videos when available."
        breadcrumbs={[{ label: "Used Outboard Engines" }]}
        image={engines[0]?.images[0]}
      >
        <div className="flex flex-wrap items-center gap-3">
          <Link to="/used-outboard-parts-request" className="btn-signal">
            Request a used part
          </Link>
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/40">
            {engines.length} engines in stock · sold as-is
          </span>
        </div>
      </PageHero>

      <section className="mx-auto max-w-[1440px] px-4 py-10 lg:px-8 lg:py-14">
        <div className="mb-6 flex flex-col gap-3 border-b border-white/10 pb-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <label className="relative">
              <select
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="border border-white/15 bg-transparent py-2 pl-3 pr-8 font-mono text-[10px] uppercase tracking-[0.14em] text-white/70 focus:border-cyan focus:outline-none"
                aria-label="Filter by brand"
              >
                <option value="all">All brands</option>
                {brands.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/40" />
            </label>
            <label className="relative">
              <select
                value={band}
                onChange={(e) => setBand(e.target.value)}
                className="border border-white/15 bg-transparent py-2 pl-3 pr-8 font-mono text-[10px] uppercase tracking-[0.14em] text-white/70 focus:border-cyan focus:outline-none"
                aria-label="Filter by horsepower"
              >
                {hpBands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/40" />
            </label>
          </div>

          <div className="flex items-center gap-4">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/35">
              {list.length} of {engines.length} items
            </span>
            <label className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-white/40">
              Sort
              <span className="relative">
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="border border-white/15 bg-transparent py-1.5 pl-2 pr-7 text-[10px] uppercase tracking-[0.12em] text-white/75 focus:border-cyan focus:outline-none"
                >
                  <option value="featured">Featured</option>
                  <option value="price-asc">Price: low to high</option>
                  <option value="price-desc">Price: high to low</option>
                  <option value="hp-desc">Horsepower</option>
                  <option value="year-desc">Newest year</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-white/40" />
              </span>
            </label>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
          {list.map((engine) => (
            <EngineCard key={engine.id} engine={engine} />
          ))}
        </div>

        <div className="mt-12 grid gap-4 border border-white/10 bg-[#0c1218] p-6 md:grid-cols-3">
          <div>
            <Truck className="h-5 w-5 text-cyan" />
            <h3 className="mt-3 font-display text-base">Freight & local pickup</h3>
            <p className="mt-2 text-[12.5px] leading-relaxed text-white/50">
              Shipping is available from Scottsville, Kentucky. Contact our team for a freight quote
              to your ZIP code. Local pickup is welcome.
            </p>
          </div>
          <div>
            <h3 className="font-display text-base">Sold as-is</h3>
            <p className="mt-2 text-[12.5px] leading-relaxed text-white/50">
              Used outboard motors are sold as-is with no returns under our used-engine policy.
              Review photos, compression readings and running videos before purchase.
            </p>
          </div>
          <div>
            <h3 className="font-display text-base">Trade-ins accepted</h3>
            <p className="mt-2 text-[12.5px] leading-relaxed text-white/50">
              We accept trades on local pickups only. Bring your engine to our Kentucky location for
              evaluation.
            </p>
            <Link
              to="/contact"
              className="mt-3 inline-block font-mono text-[10px] uppercase tracking-[0.16em] text-cyan"
            >
              Ask about a trade →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
