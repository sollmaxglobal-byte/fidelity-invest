import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, ChevronDown, MapPin } from "lucide-react";
import { parts } from "@/data/parts";
import { engines } from "@/data/engines";
import { promos } from "@/data/site";
import { PartCard, EngineCard } from "@/components/store/ProductCard";
import { PhoneChannels } from "@/components/store/PhoneChannels";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Outboard Motors & Boat Parts — Outboard Motor Parts & Marine Engines Since 1970" },
      {
        name: "description",
        content:
          "Shop new, used and remanufactured outboard motor parts, used outboard engines and new Suzuki outboards. Family owned in Scottsville, Kentucky since 1970.",
      },
    ],
  }),
  component: HomePage,
});

const years = Array.from({ length: 57 }, (_, i) => 2026 - i);
const hpOptions = [
  "2.5",
  "4",
  "5",
  "6",
  "8",
  "9.9",
  "15",
  "20",
  "25",
  "30",
  "40",
  "50",
  "60",
  "70",
  "75",
  "90",
  "115",
  "130",
  "150",
  "175",
  "200",
  "225",
  "250",
  "300",
  "350",
];

function HomePage() {
  return (
    <div>
      <Hero />
      <TickerStrip />
      <CategoryGrid />
      <StorySection />
      <TopSellers />
      <PromoGrid />
      <UsedEngineStrip />
    </div>
  );
}

function Hero() {
  const [year, setYear] = useState("");
  const [brand, setBrand] = useState("");
  const [hp, setHp] = useState("");
  const navigate = useNavigate();

  const findParts = () => {
    const slugMap: Record<string, string> = {
      "Mercury / Mariner": "mercury-mariner",
      "Johnson / Evinrude": "johnson-evinrude",
      Yamaha: "yamaha",
      Suzuki: "suzuki",
      Honda: "honda",
      "Chrysler / Force": "chrysler-force",
      "Nissan / Tohatsu": "nissan-tohatsu",
    };
    if (brand) {
      navigate({ to: "/brands/$brand", params: { brand: slugMap[brand] ?? "mercury-mariner" } });
      return;
    }
    navigate({ to: "/new-outboard-parts" });
  };

  return (
    <section className="relative overflow-hidden bg-[#1d3557]">
      <div className="absolute inset-0">
        <img
          src="https://cdn11.bigcommerce.com/s-twxpu5v/product_images/uploaded_images/istockphoto-658325786-170667a.jpeg"
          alt=""
          className="h-full w-full object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#1d3557] via-[#1d3557]/92 to-[#1d689e]/70" />
      </div>

      <div className="relative mx-auto grid max-w-[1440px] gap-10 px-4 pb-14 pt-14 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:px-8 lg:pb-20 lg:pt-20">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[11px] font-medium text-white/90">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" /> OEM &amp; aftermarket replacement
            parts
          </span>

          <h1 className="mt-5 font-display text-[clamp(2.2rem,5.4vw,4.4rem)] leading-[1.05] tracking-[-0.02em] text-white">
            New &amp; used outboard motors, boats &amp; marine parts
          </h1>

          <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-white/75">
            Browse new, used, and reconditioned outboard motors, complete boats, and marine parts.
            Need a specific model or a hard-to-find component? Send us the details and we&apos;ll
            check availability.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link to="/new-outboard-parts" className="btn-signal">
              Shop outboard parts <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/used-outboard-engines"
              className="inline-flex items-center gap-2 rounded-lg border border-white/50 px-5 py-[0.8rem] text-[13.5px] font-semibold text-white transition hover:bg-white/10"
            >
              Browse used engines
            </Link>
          </div>

          <div className="mt-8 grid max-w-md grid-cols-3 gap-4 border-t border-white/20 pt-5">
            {[
              ["1970", "Family owned"],
              ["10k+", "Parts in catalog"],
              ["Worldwide", "Freight shipping"],
            ].map(([k, v]) => (
              <div key={v}>
                <p className="text-lg font-bold text-white sm:text-xl">{k}</p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.1em] text-white/60">{v}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-white/20 bg-white p-5 shadow-2xl shadow-slate-900/20 sm:p-6">
          <p className="text-[15px] font-semibold text-slate-900">Find parts for your engine</p>
          <p className="mt-1 text-[13px] text-slate-500">
            Select your engine to filter compatible components.
          </p>

          <div className="mt-5 space-y-3">
            <SelectField
              label="Year"
              value={year}
              onChange={setYear}
              options={years.map(String)}
              placeholder="Engine year"
            />
            <SelectField
              label="Brand"
              value={brand}
              onChange={setBrand}
              options={[
                "Mercury / Mariner",
                "Johnson / Evinrude",
                "Yamaha",
                "Suzuki",
                "Honda",
                "Chrysler / Force",
                "Nissan / Tohatsu",
              ]}
              placeholder="Manufacturer"
            />
            <SelectField
              label="Horsepower"
              value={hp}
              onChange={setHp}
              options={hpOptions.map((h) => `${h} HP`)}
              placeholder="Horsepower"
            />
          </div>

          <button type="button" onClick={findParts} className="btn-signal mt-5 w-full">
            Find my parts <ArrowRight className="h-4 w-4" />
          </button>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
            <PhoneChannels textClassName="text-[11px]" />
            <span className="flex items-center gap-1.5 text-[11px] text-slate-500">
              <MapPin className="h-3 w-3" /> AU &amp; US warehouses
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  placeholder: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">
        {label}
      </span>
      <span className="relative block">
        <select value={value} onChange={(e) => onChange(e.target.value)} className="field pr-9">
          <option value="">{placeholder}</option>
          {options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      </span>
    </label>
  );
}

function TickerStrip() {
  const items = [
    "Family business since 1970",
    "OEM & aftermarket parts",
    "Used outboards inspected",
    "Authorized Suzuki dealer",
    "Worldwide freight",
    "10,000+ SKUs",
  ];
  return (
    <div className="overflow-hidden border-b border-slate-200 bg-white">
      <div className="marquee-track flex w-max items-center gap-10 py-3">
        {[...items, ...items, ...items, ...items].map((item, i) => (
          <span
            key={i}
            className="flex items-center gap-10 text-[11px] font-medium uppercase tracking-[0.12em] text-slate-500"
          >
            {item}
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
          </span>
        ))}
      </div>
    </div>
  );
}

function CategoryGrid() {
  const cards = [
    {
      name: "Outboard Parts",
      href: "/new-outboard-parts",
      image:
        "https://cdn11.bigcommerce.com/s-twxpu5v/images/stencil/original/image-manager/fgfgfg.png?t=1755199935",
      note: "OEM & aftermarket",
      span: "lg:col-span-2",
    },
    {
      name: "Used Outboards",
      href: "/used-outboard-engines",
      image:
        "https://cdn11.bigcommerce.com/s-twxpu5v/images/stencil/original/image-manager/4r4r4r4r4r4r4r4.jpg?t=1755201859",
      note: "18 inspected engines",
      span: "",
    },
    {
      name: "Sterndrive Parts",
      href: "/sterndrive-inboard-engine-parts",
      image:
        "https://cdn11.bigcommerce.com/s-twxpu5v/images/stencil/original/image-manager/ddddddddddd.png?t=1755200085",
      note: "MerCruiser · OMC · Volvo",
      span: "",
    },
    {
      name: "New Suzuki Outboards",
      href: "/new-outboard-motors",
      image:
        "https://cdn11.bigcommerce.com/s-twxpu5v/images/stencil/original/image-manager/twin-suzuki-outboards-on-blue.png?t=1794500369",
      note: "Authorized dealer",
      span: "lg:col-span-2",
    },
    {
      name: "Used Outboard Parts Request",
      href: "/used-outboard-parts-request",
      image:
        "https://cdn11.bigcommerce.com/s-twxpu5v/images/stencil/original/image-manager/marine-outboard-component-trio.png?t=1794590188",
      note: "Hard-to-find inventory",
      span: "lg:col-span-2",
    },
  ];

  return (
    <section className="mx-auto max-w-[1440px] px-4 py-14 lg:px-8 lg:py-20">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="mb-3 flex items-center gap-3">
            <span className="h-px w-8 bg-cyan/60" />
            <span className="tech-label">Shop by department</span>
          </div>
          <h2 className="font-display text-[clamp(1.8rem,3.4vw,2.7rem)] leading-tight">
            Shop marine parts &amp; motors
          </h2>
        </div>
        <p className="max-w-sm text-[13.5px] leading-relaxed text-slate-500">
          Four entry points into the warehouse: new components, inspected used engines, sterndrive
          parts and new Suzuki power.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <Link
            key={card.name}
            to={card.href}
            className={`group overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-slate-900/5 ${card.span}`}
          >
            <div className="relative aspect-[16/11] overflow-hidden bg-slate-100">
              <img
                src={card.image}
                alt={card.name}
                className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
              />
            </div>
            <div className="flex items-center justify-between gap-3 bg-[#1d689e] p-4">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.1em] text-white/70">
                  {card.note}
                </p>
                <h3 className="mt-1 text-[16px] font-semibold leading-tight text-white">
                  {card.name}
                </h3>
              </div>
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/15 text-white transition group-hover:bg-primary group-hover:text-primary-foreground">
                <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

function StorySection() {
  return (
    <section className="border-y border-slate-200 bg-slate-50">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-4 py-14 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:px-8 lg:py-20">
        <div className="relative">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <img
              src="https://cdn11.bigcommerce.com/s-twxpu5v/images/stencil/original/image-manager/marine-outboard-component-trio.png?t=1794590188"
              alt="Outboard lower unit, propeller and power trim components"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
          <div className="absolute -bottom-5 right-4 hidden rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-lg shadow-slate-900/5 sm:block">
            <p className="text-3xl font-bold text-cyan">54</p>
            <p className="text-[10px] uppercase tracking-[0.1em] text-slate-500">Years in service</p>
          </div>
        </div>

        <div>
          <div className="mb-3 flex items-center gap-3">
            <span className="h-px w-8 bg-cyan/60" />
            <span className="tech-label">The warehouse</span>
          </div>
          <h2 className="font-display text-[clamp(1.7rem,3.2vw,2.6rem)] leading-tight">
            Outboard motor parts &amp; marine engines
          </h2>
          <p className="mt-5 text-[15px] leading-relaxed text-slate-600">
            Marine Parts Warehouse has served boat owners and marine repair shops since 1970. Our
            family-operated business offers new, used and remanufactured outboard motor parts —
            including powerheads, lower units and engine repair components.
          </p>
          <p className="mt-4 text-[15px] leading-relaxed text-slate-600">
            We also offer used outboard motors, new Suzuki outboards and sterndrive parts to help
            keep you on the water.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/faq" className="btn-ghost">
              Read more <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/used-outboard-parts-request" className="btn-signal">
              Request a used part
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function TopSellers() {
  const chosen = [
    parts.find((p) => p.id === "p7134"),
    parts.find((p) => p.id === "p7140"),
    parts.find((p) => p.id === "p7333"),
    parts.find((p) => p.id === "p7401"),
  ].filter(Boolean);
  const list = chosen.length === 4 ? chosen : parts.slice(0, 4);

  return (
    <section className="mx-auto max-w-[1440px] px-4 py-14 lg:px-8 lg:py-20">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="mb-3 flex items-center gap-3">
            <span className="h-px w-8 bg-cyan/60" />
            <span className="tech-label">Top sellers</span>
          </div>
          <h2 className="font-display text-[clamp(1.7rem,3.2vw,2.6rem)] leading-tight">
            High-demand components
          </h2>
        </div>
        <Link
          to="/new-outboard-parts"
          className="group inline-flex items-center gap-2 text-[13px] font-semibold text-cyan"
        >
          Shop all parts <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {list.map((part) => (
          <PartCard key={part!.id} part={part!} />
        ))}
      </div>
    </section>
  );
}

function PromoGrid() {
  return (
    <section className="border-t border-slate-200 bg-slate-50">
      <div className="mx-auto max-w-[1440px] px-4 py-14 lg:px-8 lg:py-20">
        <div className="mb-8">
          <div className="mb-3 flex items-center gap-3">
            <span className="h-px w-8 bg-cyan/60" />
            <span className="tech-label">Beyond the parts bin</span>
          </div>
          <h2 className="font-display text-[clamp(1.7rem,3.2vw,2.6rem)] leading-tight">
            More from the warehouse
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {promos.map((promo) => (
            <a
              key={promo.title}
              href={promo.href}
              className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-slate-900/5"
            >
              <div className="aspect-[16/10] overflow-hidden bg-slate-100">
                <img
                  src={promo.image}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
              </div>
              <div className="flex flex-1 flex-col p-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-cyan">
                  {promo.tag}
                </p>
                <h3 className="mt-1.5 text-[15px] font-semibold leading-snug text-slate-900">
                  {promo.title}
                </h3>
                <p className="mt-2 line-clamp-3 text-[12.5px] leading-relaxed text-slate-500">
                  {promo.copy}
                </p>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-3 text-[12px] font-semibold text-cyan">
                  {promo.cta}{" "}
                  <ArrowRight className="h-3 w-3 transition group-hover:translate-x-1" />
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

function UsedEngineStrip() {
  return (
    <section className="mx-auto max-w-[1440px] px-4 py-14 lg:px-8 lg:py-20">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="mb-3 flex items-center gap-3">
            <span className="h-px w-8 bg-cyan/60" />
            <span className="tech-label">Used inventory</span>
          </div>
          <h2 className="font-display text-[clamp(1.7rem,3.2vw,2.6rem)] leading-tight">
            Inspected &amp; pre-owned outboards
          </h2>
        </div>
        <Link
          to="/used-outboard-engines"
          className="group inline-flex items-center gap-2 text-[13px] font-semibold text-cyan"
        >
          All 18 engines <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {engines.slice(0, 4).map((engine) => (
          <EngineCard key={engine.id} engine={engine} />
        ))}
      </div>
    </section>
  );
}
