import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, MapPin, MessageCircle, Phone } from "lucide-react";
import { parts } from "@/data/parts";
import { totalProducts } from "@/data/catalog";
import { engines } from "@/data/engines";
import { promos } from "@/data/site";
import {
  useCustomProducts,
  useProductsOfType,
  useTopSellerProducts,
  useUsedInventoryProducts,
  useWarehouses,
} from "@/lib/site-content";
import { useHiddenProductIds } from "@/lib/product-overrides";
import { customAsEngine, customAsPart } from "@/lib/product-catalog";
import { PartCard, EngineCard } from "@/components/store/ProductCard";
import { CatalogSearchForm } from "@/components/store/SearchBar";
import { SaleBanner } from "@/components/store/SaleBanner";
import { BoatCategoryTileSlider } from "@/components/store/BoatCategoryTileSlider";
import { CustomProductsStrip } from "@/components/store/CustomProductsStrip";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "outboardmotorsandboatparts Since 1970" },
      {
        name: "description",
        content:
          "Shop new, used and remanufactured outboard motor parts and used outboard engines for every major brand. Family owned in Scottsville, Kentucky since 1970.",
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  return (
    <div>
      <Hero />
      <div className="mx-auto max-w-[1440px] px-4 pt-5 lg:px-8 lg:pt-6">
        <SaleBanner />
      </div>
      <TickerStrip />
      <CategoryGrid />
      <StorySection />
      <TopSellers />
      <CustomProductsStrip />
      <PromoGrid />
      <UsedEngineStrip />
      <WarehouseSection />
    </div>
  );
}

function Hero() {
  const customProducts = useCustomProducts();
  const catalogSize = totalProducts + customProducts.length;

  return (
    <section className="relative overflow-hidden bg-[#1d3557]">
      <div className="absolute inset-0">
        <img
          src="/hero/boat-outboard.jpg"
          alt=""
          className="h-full w-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#1d3557] via-[#1d3557]/92 to-[#1d689e]/70" />
      </div>

      <div className="relative mx-auto max-w-[1440px] px-4 pb-12 pt-10 lg:px-8 lg:pb-16 lg:pt-16">
        <div className="grid gap-7 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-12">
          <div className="lg:col-start-1 lg:row-start-1">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[11px] font-medium text-white/90">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" /> OEM &amp; aftermarket
              replacement parts
            </span>

            <h1 className="mt-4 font-display text-[clamp(1.9rem,4.2vw,3.3rem)] leading-[1.08] tracking-[-0.02em] text-white">
              New &amp; used outboard motors, boats &amp; marine parts
            </h1>

            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-white/75">
              Browse new, used, and reconditioned outboard motors, complete boats, and marine parts.
              Need a specific model or a hard-to-find component? Send us the details and we&apos;ll
              check availability.
            </p>
          </div>

          <figure className="relative overflow-hidden rounded-xl border border-white/15 shadow-2xl shadow-black/40 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <img
              src="/hero/outboard-motor.jpg"
              alt="Four-stroke outboard motor rigged on a boat transom"
              loading="eager"
              className="aspect-[4/5] w-full object-cover object-center"
            />
            <figcaption className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 bg-gradient-to-t from-[#0b1724]/90 via-[#0b1724]/40 to-transparent px-4 pb-3 pt-12">
              <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-white/85">
                Four-stroke outboards · 2.5–425 HP
              </span>
              <span className="rounded bg-white/15 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-white">
                New &amp; used
              </span>
            </figcaption>
          </figure>

          <div className="lg:col-start-1 lg:row-start-2">
            <div className="flex flex-wrap items-center gap-3">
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

            <CatalogSearchForm variant="hero" className="mt-6 max-w-[860px]" />

            <div className="mt-7 grid max-w-md grid-cols-3 gap-4 border-t border-white/20 pt-5">
              {[
                ["1970", "Family owned"],
                [catalogSize.toLocaleString("en-US"), "Parts in catalog"],
                ["Worldwide", "Freight shipping"],
              ].map(([k, v]) => (
                <div key={v}>
                  <p className="text-lg font-bold text-white sm:text-xl">{k}</p>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.1em] text-white/60">{v}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function TickerStrip() {
  const items = [
    "Family business since 1970",
    "OEM & aftermarket parts",
    "Used outboards inspected",
    "All major brands",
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
  const customMotors = useProductsOfType("outboard-motor");
  const engineCount = engines.length + customMotors.length;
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
      note: `${engineCount} inspected engines`,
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
      name: "Boats",
      href: "/boats",
      image: "/boats/center-console-boats.jpg",
      note: "New & used complete boats",
      span: "lg:col-span-2",
      slider: true,
    },
    {
      name: "Boat Parts",
      href: "/boat-parts",
      image:
        "https://images.pexels.com/photos/4253981/pexels-photo-4253981.jpeg?auto=compress&cs=tinysrgb&w=1600&h=1000&fit=crop",
      note: "Deck, seating, electrical & trailers",
      span: "lg:col-span-2",
    },
    {
      name: "Suzuki Parts",
      href: "/brands/suzuki",
      image:
        "https://cdn11.bigcommerce.com/s-twxpu5v/images/stencil/original/image-manager/twin-suzuki-outboards-on-blue.png?t=1794500369",
      note: "DF series · OEM & aftermarket",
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
          Seven entry points into the warehouse: new components, inspected used engines, complete
          boats, boat parts, sterndrive parts, every major outboard brand and hard-to-find used
          inventory.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) =>
          "slider" in card && card.slider ? (
            <BoatCategoryTileSlider key={card.name} />
          ) : (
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
          ),
        )}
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
            <p className="text-[10px] uppercase tracking-[0.1em] text-slate-500">
              Years in service
            </p>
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
            outboardmotorsandboatparts has served boat owners and marine repair shops since 1970.
            Our family-operated business offers new, used and remanufactured outboard motor parts —
            including powerheads, lower units and engine repair components.
          </p>
          <p className="mt-4 text-[15px] leading-relaxed text-slate-600">
            We also offer used outboard motors, new outboards from every major brand and sterndrive
            parts to help keep you on the water.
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
  const topCustom = useTopSellerProducts();
  const hidden = useHiddenProductIds();
  const chosen = [
    parts.find((p) => p.id === "p7134"),
    parts.find((p) => p.id === "p7140"),
    parts.find((p) => p.id === "p7333"),
    parts.find((p) => p.id === "p7401"),
  ].filter((part) => part !== undefined && !hidden.has(part.id));
  const visibleParts = parts.filter((part) => !hidden.has(part.id));
  const list = topCustom.length
    ? topCustom.slice(0, 4).map(customAsPart)
    : chosen.length === 4
      ? chosen
      : visibleParts.slice(0, 4);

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
  const usedCustom = useUsedInventoryProducts();
  const hidden = useHiddenProductIds();
  const visibleEngines = engines.filter((engine) => !hidden.has(engine.id));
  const list = [...usedCustom.map(customAsEngine), ...visibleEngines].slice(0, 4);
  const engineTotal = visibleEngines.length + usedCustom.length;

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
          All {engineTotal} engines{" "}
          <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {list.map((engine) => (
          <EngineCard key={engine.id} engine={engine} />
        ))}
      </div>
    </section>
  );
}

function WarehouseSection() {
  const warehouses = useWarehouses();
  return (
    <section className="border-t border-slate-200 bg-slate-50">
      <div className="mx-auto max-w-[1440px] px-4 py-14 lg:px-8 lg:py-20">
        <div className="mb-8 max-w-2xl">
          <div className="mb-3 flex items-center gap-3">
            <span className="h-px w-8 bg-cyan/60" />
            <span className="tech-label">Global logistics</span>
          </div>
          <h2 className="font-display text-[clamp(1.7rem,3.2vw,2.6rem)] leading-tight">
            Two warehouses · Worldwide shipping
          </h2>
          <p className="mt-3 text-[13.5px] leading-relaxed text-slate-500">
            Stock ships from our United States and Australia warehouses to boat owners worldwide.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {warehouses.map((warehouse) => (
            <div
              key={warehouse.id}
              className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
            >
              <h3 className="flex items-center gap-2 text-[17px] font-semibold text-slate-900">
                <span aria-hidden className="text-xl">
                  {warehouse.flag}
                </span>{" "}
                {warehouse.country} warehouse
              </h3>
              <p className="mt-3 flex items-start gap-2 text-[13px] leading-relaxed text-slate-600">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-cyan" /> {warehouse.address}
              </p>
              <a
                href={warehouse.phoneHref}
                className="mt-2 flex items-center gap-2 text-[13px] text-slate-700 transition hover:text-cyan"
              >
                <Phone className="h-4 w-4 shrink-0 text-cyan" />
                <span className="font-mono">{warehouse.phone}</span>
              </a>
              <a
                href={warehouse.whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="mt-1.5 flex items-center gap-2 text-[13px] text-slate-700 transition hover:text-cyan"
              >
                <MessageCircle className="h-4 w-4 shrink-0 text-[#25d366]" />
                <span className="font-mono">{warehouse.whatsapp}</span>
              </a>
              <div className="mt-4 flex flex-wrap gap-2">
                <a
                  href={warehouse.phoneHref}
                  className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-[12px] font-semibold text-primary-foreground transition hover:bg-primary/90"
                >
                  <Phone className="h-3.5 w-3.5" /> Call {warehouse.code}
                </a>
                <a
                  href={warehouse.whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-[12px] font-semibold text-slate-700 transition hover:border-cyan hover:text-cyan"
                >
                  <MessageCircle className="h-3.5 w-3.5" /> WhatsApp {warehouse.code}
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
