import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ChevronDown, Truck } from "lucide-react";
import { engines } from "@/data/engines";
import { EngineCard } from "@/components/store/ProductCard";
import { PageHero } from "@/components/store/PageParts";
import { useProductsOfType } from "@/lib/site-content";
import { useHiddenProductIds } from "@/lib/product-overrides";
import { customAsEngine } from "@/lib/product-catalog";

export const Route = createFileRoute("/used-outboard-engines")({
  head: () => ({
    meta: [
      { title: "Used Outboard Motors & Engines for Sale — outboardmotorsandboatparts" },
      {
        name: "description",
        content:
          "Inspected used Yamaha, Mercury, Suzuki, Johnson & Evinrude and Honda outboard motors. Photos, compression readings and specifications.",
      },
    ],
  }),
  component: UsedEnginesPage,
});

const shaftLabel = (value: string) => {
  const inches = value.replace(" Inches", '"');
  const name = value.startsWith("15") ? "Short" : value.startsWith("20") ? "Long" : "XL";
  return `${inches} (${name})`;
};

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { id: string; label: string }[];
}) {
  return (
    <label className="relative w-full sm:w-auto">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border border-slate-300 bg-transparent py-2 pl-3 pr-8 font-mono text-[10px] uppercase tracking-[0.14em] text-slate-700 focus:border-cyan focus:outline-none sm:w-auto"
        aria-label={`Filter by ${label}`}
      >
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
    </label>
  );
}

const hpBands = [
  { id: "all", label: "All horsepower" },
  { id: "0-50", label: "Under 50 HP" },
  { id: "50-115", label: "50 – 115 HP" },
  { id: "115-200", label: "115 – 200 HP" },
  { id: "200-400", label: "200 HP & up" },
];

const strokeOptions = [
  { id: "all", label: "All strokes" },
  { id: "2-Stroke", label: "2-stroke" },
  { id: "4-Stroke", label: "4-stroke" },
];

function UsedEnginesPage() {
  const [brand, setBrand] = useState("all");
  const [band, setBand] = useState("all");
  const [stroke, setStroke] = useState("all");
  const [year, setYear] = useState("all");
  const [shaft, setShaft] = useState("all");
  const [sort, setSort] = useState("featured");
  const customMotors = useProductsOfType("outboard-motor");
  const hidden = useHiddenProductIds();
  const allEngines = useMemo(
    () =>
      [
        ...engines,
        ...customMotors
          .filter((product) => product.condition?.toLowerCase() !== "new")
          .map(customAsEngine),
      ].filter((engine) => !hidden.has(engine.id)),
    [customMotors, hidden],
  );

  const brandOptions = useMemo(
    () => [
      { id: "all", label: "All brands" },
      ...Array.from(new Set(allEngines.map((e) => e.brand))).map((b) => ({ id: b, label: b })),
    ],
    [allEngines],
  );

  const yearOptions = useMemo(() => {
    const years = Array.from(new Set(allEngines.map((e) => e.year).filter((y) => y > 0))).sort(
      (a, b) => b - a,
    );
    return [
      { id: "all", label: "All years" },
      { id: "new", label: "New (no year)" },
      ...years.map((y) => ({ id: String(y), label: String(y) })),
    ];
  }, [allEngines]);

  const shaftOptions = useMemo(
    () => [
      { id: "all", label: "All lengths" },
      ...Array.from(new Set(allEngines.map((e) => e.shaft).filter(Boolean)))
        .sort((a, b) => parseInt(a, 10) - parseInt(b, 10))
        .map((s) => ({ id: s, label: shaftLabel(s) })),
    ],
    [allEngines],
  );

  const list = useMemo(() => {
    let out = allEngines.filter((e) => (brand === "all" ? true : e.brand === brand));
    if (band !== "all") {
      const [min, max] = band.split("-").map(Number);
      out = out.filter((e) => e.hp >= min && e.hp <= max);
    }
    if (stroke !== "all")
      out = out.filter((e) => e.stroke.toLowerCase().includes(stroke.toLowerCase()));
    if (shaft !== "all") out = out.filter((e) => e.shaft === shaft);
    if (year !== "all")
      out = out.filter((e) => (year === "new" ? e.year === 0 : e.year === Number(year)));
    if (sort === "price-asc") out = [...out].sort((a, b) => a.price - b.price);
    if (sort === "price-desc") out = [...out].sort((a, b) => b.price - a.price);
    if (sort === "hp-desc") out = [...out].sort((a, b) => b.hp - a.hp);
    if (sort === "year-desc") out = [...out].sort((a, b) => b.year - a.year);
    return out;
  }, [allEngines, brand, band, stroke, shaft, year, sort]);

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
        image={allEngines[0]?.images[0]}
      >
        <div className="flex flex-wrap items-center gap-3">
          <Link to="/used-outboard-parts-request" className="btn-signal">
            Request a used part
          </Link>
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-500">
            {allEngines.length} engines in stock · sold as-is
          </span>
        </div>
      </PageHero>

      <section className="mx-auto max-w-[1440px] px-4 py-10 lg:px-8 lg:py-14">
        <div className="mb-6 flex flex-col gap-3 border-b border-slate-200 pb-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
            <FilterSelect label="brand" value={brand} onChange={setBrand} options={brandOptions} />
            <FilterSelect label="horsepower" value={band} onChange={setBand} options={hpBands} />
            <FilterSelect
              label="stroke"
              value={stroke}
              onChange={setStroke}
              options={strokeOptions}
            />
            <FilterSelect
              label="model year"
              value={year}
              onChange={setYear}
              options={yearOptions}
            />
            <FilterSelect
              label="shaft length"
              value={shaft}
              onChange={setShaft}
              options={shaftOptions}
            />
          </div>

          <div className="flex items-center gap-4">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500">
              {list.length} of {allEngines.length} items
            </span>
            <label className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-slate-500">
              Sort
              <span className="relative">
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="border border-slate-300 bg-transparent py-1.5 pl-2 pr-7 text-[10px] uppercase tracking-[0.12em] text-slate-700 focus:border-cyan focus:outline-none"
                >
                  <option value="featured">Featured</option>
                  <option value="price-asc">Price: low to high</option>
                  <option value="price-desc">Price: high to low</option>
                  <option value="hp-desc">Horsepower</option>
                  <option value="year-desc">Newest year</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-500" />
              </span>
            </label>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
          {list.map((engine) => (
            <EngineCard key={engine.id} engine={engine} />
          ))}
        </div>

        <div className="mt-12 grid gap-4 border border-slate-200 bg-white p-6 md:grid-cols-3">
          <div>
            <Truck className="h-5 w-5 text-cyan" />
            <h3 className="mt-3 font-display text-base">Freight</h3>
            <p className="mt-2 text-[12.5px] leading-relaxed text-slate-500">
              Shipping is available from Scottsville, Kentucky. Contact our team for a freight quote
              to your ZIP code.
            </p>
          </div>
          <div>
            <h3 className="font-display text-base">Sold as-is</h3>
            <p className="mt-2 text-[12.5px] leading-relaxed text-slate-500">
              Used outboard motors are sold as-is with no returns under our used-engine policy.
              Review photos, compression readings and running videos before purchase.
            </p>
          </div>
          <div>
            <h3 className="font-display text-base">Trade-ins accepted</h3>
            <p className="mt-2 text-[12.5px] leading-relaxed text-slate-500">
              We accept trade-ins. Contact our team for an evaluation and shipping instructions.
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
