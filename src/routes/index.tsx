import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, ChevronDown, MapPin, Phone } from "lucide-react";
import { parts } from "@/data/parts";
import { engines } from "@/data/engines";
import { promos } from "@/data/site";
import { PartCard, EngineCard } from "@/components/store/ProductCard";
import { Magnetic } from "@/components/store/Brand";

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
    <section className="relative overflow-hidden border-b border-white/10">
      <div className="absolute inset-0">
        <img
          src="https://cdn11.bigcommerce.com/s-twxpu5v/product_images/uploaded_images/istockphoto-658325786-170667a.jpeg"
          alt=""
          className="h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_20%_10%,rgba(10,14,18,0.35)_0%,rgba(10,14,18,0.92)_55%,#0A0E12_100%)]" />
        <div className="blueprint-grid absolute inset-0 opacity-50" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-background to-transparent" />
      </div>

      <div className="relative mx-auto grid max-w-[1440px] gap-12 px-4 pb-16 pt-16 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:px-8 lg:pb-24 lg:pt-24">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 border border-cyan/40 bg-cyan/5 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.2em] text-cyan">
              <span className="h-1 w-1 animate-pulse bg-cyan" /> OEM & aftermarket replacement parts
            </span>
            <span className="tech-coord">37°N / 86°W · SCOTTSVILLE, KY</span>
          </div>

          <h1 className="mt-6 font-display text-[clamp(2.9rem,7vw,6.2rem)] leading-[0.88] tracking-[-0.03em]">
            Shop marine
            <br />
            parts <span className="text-signal">&</span> motors
          </h1>

          <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-white/65">
            The precision components that keep outboards running — powerheads, gearcases, cooling,
            ignition and everything between. Family operated since 1970.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Magnetic>
              <Link to="/new-outboard-parts" className="btn-signal">
                Shop outboard parts <ArrowRight className="h-4 w-4" />
              </Link>
            </Magnetic>
            <Link to="/used-outboard-engines" className="btn-ghost">
              Browse used engines
            </Link>
          </div>

          <div className="mt-9 grid max-w-md grid-cols-3 gap-4 border-t border-white/10 pt-5">
            {[
              ["1970", "Family owned"],
              ["10k+", "Parts in catalog"],
              ["Worldwide", "Freight shipping"],
            ].map(([k, v]) => (
              <div key={v}>
                <p className="font-display text-base text-white sm:text-xl">{k}</p>
                <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.16em] text-white/40">
                  {v}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="panel corner-ticks relative p-5 backdrop-blur-md sm:p-6">
          <div className="flex items-center justify-between">
            <span className="tech-label">Mechanical search interface</span>
            <span className="tech-coord">SYS.01</span>
          </div>
          <div className="hairline my-4" />
          <p className="text-sm text-white/60">
            Select your engine to filter compatible components.
          </p>

          <div className="mt-5 space-y-3">
            <SelectField
              label="01 / Year"
              value={year}
              onChange={setYear}
              options={years.map(String)}
              placeholder="Engine year"
            />
            <SelectField
              label="02 / Brand"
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
              label="03 / Horsepower"
              value={hp}
              onChange={setHp}
              options={hpOptions.map((h) => `${h} HP`)}
              placeholder="Horsepower"
            />
          </div>

          <button type="button" onClick={findParts} className="btn-signal mt-5 w-full">
            Find my parts <ArrowRight className="h-4 w-4" />
          </button>

          <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/10 pt-4">
            <a
              href="tel:2706185200"
              className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-white/45 hover:text-cyan"
            >
              <Phone className="h-3.5 w-3.5" /> 270-618-5200
            </a>
            <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-white/30">
              <MapPin className="h-3 w-3" /> KY warehouse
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
      <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.2em] text-white/40">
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
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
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
    <div className="overflow-hidden border-b border-white/10 bg-[#080c10]">
      <div className="marquee-track flex w-max items-center gap-10 py-3">
        {[...items, ...items, ...items, ...items].map((item, i) => (
          <span
            key={i}
            className="flex items-center gap-10 font-mono text-[10px] uppercase tracking-[0.22em] text-white/35"
          >
            {item}
            <span className="h-1 w-1 bg-signal/70" />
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
    <section className="mx-auto max-w-[1440px] px-4 py-16 lg:px-8 lg:py-24">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="mb-3 flex items-center gap-3">
            <span className="h-px w-8 bg-cyan/60" />
            <span className="tech-label">Catalog index · 01</span>
          </div>
          <h2 className="font-display text-[clamp(2rem,4vw,3.4rem)] leading-[0.92]">
            Shop marine parts & motors
          </h2>
        </div>
        <p className="max-w-sm text-[13px] leading-relaxed text-white/50">
          Four entry points into the warehouse: new components, inspected used engines, sterndrive
          parts and new Suzuki power.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <Link
            key={card.name}
            to={card.href}
            className={`exploded group relative overflow-hidden border border-white/10 bg-[#0c1218] ${card.span}`}
          >
            <div className="relative aspect-[16/11] overflow-hidden">
              <img
                src={card.image}
                alt={card.name}
                className="drift-a h-full w-full object-cover opacity-80 transition duration-700 group-hover:opacity-100"
              />
              <img
                src={card.image}
                alt=""
                aria-hidden="true"
                className="drift-b pointer-events-none absolute inset-0 h-full w-full object-cover opacity-0 mix-blend-screen transition group-hover:opacity-30"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#080d12] via-[#080d12]/25 to-transparent" />
            </div>
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4">
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-cyan/80">
                  {card.note}
                </p>
                <h3 className="mt-1 font-display text-lg leading-tight text-white sm:text-xl">
                  {card.name}
                </h3>
              </div>
              <span className="grid h-9 w-9 shrink-0 place-items-center border border-white/25 text-white/70 transition group-hover:border-signal group-hover:bg-signal group-hover:text-white">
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
    <section className="border-y border-white/10 bg-[#0c1218]">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-4 py-16 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:px-8 lg:py-24">
        <div className="relative">
          <div className="relative overflow-hidden border border-white/10">
            <img
              src="https://cdn11.bigcommerce.com/s-twxpu5v/images/stencil/original/image-manager/marine-outboard-component-trio.png?t=1794590188"
              alt="Outboard lower unit, propeller and power trim components"
              className="aspect-[4/3] w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-tr from-background/60 via-transparent to-transparent" />
            <span className="absolute left-4 top-4 border border-cyan/40 bg-background/70 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.2em] text-cyan">
              Fig. 01 · Lower unit assembly
            </span>
          </div>
          <div className="absolute -bottom-5 -right-3 hidden border border-white/10 bg-[#0a0e12] px-5 py-4 sm:block">
            <p className="font-display text-3xl text-signal">54</p>
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/40">
              Years in service
            </p>
          </div>
        </div>

        <div>
          <div className="mb-3 flex items-center gap-3">
            <span className="h-px w-8 bg-signal" />
            <span className="tech-label">The warehouse · 02</span>
          </div>
          <h2 className="font-display text-[clamp(1.9rem,3.6vw,3rem)] leading-[0.94]">
            Outboard motor parts
            <br />
            <span className="text-cyan">& marine engines</span>
          </h2>
          <p className="mt-5 text-[15px] leading-relaxed text-white/60">
            Marine Parts Warehouse has served boat owners and marine repair shops since 1970. Our
            family-operated business offers new, used and remanufactured outboard motor parts —
            including powerheads, lower units and engine repair components.
          </p>
          <p className="mt-4 text-[15px] leading-relaxed text-white/60">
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
    <section className="mx-auto max-w-[1440px] px-4 py-16 lg:px-8 lg:py-24">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="mb-3 flex items-center gap-3">
            <span className="h-px w-8 bg-cyan/60" />
            <span className="tech-label">Top sellers · 03</span>
          </div>
          <h2 className="font-display text-[clamp(1.9rem,3.6vw,3rem)] leading-[0.94]">
            High-demand components
          </h2>
        </div>
        <Link
          to="/new-outboard-parts"
          className="group inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-cyan"
        >
          Shop all parts <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {list.map((part) => (
          <PartCard key={part!.id} part={part!} />
        ))}
      </div>
    </section>
  );
}

function PromoGrid() {
  return (
    <section className="border-t border-white/10 bg-[#080c10]">
      <div className="mx-auto max-w-[1440px] px-4 py-16 lg:px-8 lg:py-24">
        <div className="mb-8">
          <div className="mb-3 flex items-center gap-3">
            <span className="h-px w-8 bg-signal" />
            <span className="tech-label">Partner signals · 04</span>
          </div>
          <h2 className="font-display text-[clamp(1.9rem,3.6vw,3rem)] leading-[0.94]">
            Beyond the parts bin
          </h2>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {promos.map((promo, i) => (
            <a
              key={promo.title}
              href={promo.href}
              className={`group relative flex min-h-[230px] flex-col justify-end overflow-hidden border border-white/10 bg-[#0c1218] p-4 ${i === 0 ? "lg:row-span-2 lg:min-h-[476px]" : ""}`}
            >
              <img
                src={promo.image}
                alt=""
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover opacity-25 transition duration-700 group-hover:scale-105 group-hover:opacity-40"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#080d12] via-[#080d12]/70 to-transparent" />
              <div className="relative">
                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-cyan/80">
                  {promo.tag}
                </p>
                <h3 className="mt-2 font-display text-lg leading-tight text-white">
                  {promo.title}
                </h3>
                <p className="mt-2 line-clamp-3 text-[12px] leading-relaxed text-white/50">
                  {promo.copy}
                </p>
                <span className="mt-3 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-signal">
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
    <section className="mx-auto max-w-[1440px] px-4 py-16 lg:px-8 lg:py-24">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="mb-3 flex items-center gap-3">
            <span className="h-px w-8 bg-cyan/60" />
            <span className="tech-label">Used inventory · 05</span>
          </div>
          <h2 className="font-display text-[clamp(1.9rem,3.6vw,3rem)] leading-[0.94]">
            Inspected & pre-owned outboards
          </h2>
        </div>
        <Link
          to="/used-outboard-engines"
          className="group inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-cyan"
        >
          All 18 engines <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {engines.slice(0, 4).map((engine) => (
          <EngineCard key={engine.id} engine={engine} />
        ))}
      </div>
    </section>
  );
}
