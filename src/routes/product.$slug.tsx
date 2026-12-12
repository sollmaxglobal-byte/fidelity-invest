import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Check, Minus, Plus, ShieldCheck, Truck, Wrench } from "lucide-react";
import { catalogById, partsInCategory, partsInSubcategory, type CatalogPart } from "@/data/catalog";
import {
  boatPartById,
  boatPartCategoryBySlug,
  boatPartsInCategory,
  type BoatPart,
} from "@/data/boatParts";
import { engines } from "@/data/engines";
import { categoryBySlug, storeInfo } from "@/data/site";
import { useCart, useFitment } from "@/lib/store";
import { useCurrency } from "@/lib/currency";
import { useProductOverride } from "@/lib/product-overrides";
import { useSalePrice } from "@/lib/promotions";
import { useCustomProductBySlug } from "@/lib/site-content";
import { CustomProductView } from "@/components/store/CustomProductView";
import { PriceTag } from "@/components/store/PriceTag";
import { Breadcrumbs } from "@/components/store/PageParts";
import { PartCard, EngineCard, PartRow } from "@/components/store/ProductCard";

export const Route = createFileRoute("/product/$slug")({
  head: ({ params }) => {
    const slug = params.slug;
    const engine = slug.startsWith("engine-")
      ? engines.find((e) => e.slug === slug.slice(7))
      : undefined;
    const part = !engine ? catalogById.get(slug) : undefined;
    const boatPart = !engine && !part ? boatPartById.get(slug) : undefined;
    return {
      meta: [
        {
          title: `${boatPart?.name ?? part?.name ?? engine?.title ?? "Product"} — outboardmotorsandboatparts`,
        },
        {
          name: "description",
          content: boatPart
            ? `${boatPart.name}. SKU ${boatPart.sku}, part number ${boatPart.partNumber}. Ships from outboardmotorsandboatparts.`
            : part
              ? `${part.name}. ${part.brand} replacement part, SKU ${part.sku}. Ships from outboardmotorsandboatparts.`
              : (engine?.title ?? "Used outboard motor at outboardmotorsandboatparts."),
        },
      ],
    };
  },
  component: ProductPage,
});

function ProductPage() {
  const { slug } = Route.useParams();
  const navigate = useNavigate();
  const engine = slug.startsWith("engine-")
    ? engines.find((e) => e.slug === slug.slice(7))
    : undefined;
  const part = !engine ? catalogById.get(slug) : undefined;
  const boatPart = !engine && !part ? boatPartById.get(slug) : undefined;
  const { product: custom, redirectedFrom } = useCustomProductBySlug(slug);

  useEffect(() => {
    if (redirectedFrom && custom) {
      navigate({ to: "/product/$slug", params: { slug: custom.slug }, replace: true });
    }
  }, [redirectedFrom, custom, navigate]);

  if (!part && !engine && !boatPart && !custom) throw notFound();
  if (!part && !engine && !boatPart && custom) return <CustomProductView product={custom} />;
  if (engine) return <EngineDetail engine={engine} />;
  if (boatPart) return <BoatPartDetail part={boatPart} />;
  return <PartDetail part={part!} />;
}

function QtyStepper({ qty, setQty }: { qty: number; setQty: (n: number) => void }) {
  return (
    <div className="flex items-center border border-slate-300">
      <button
        type="button"
        onClick={() => setQty(Math.max(1, qty - 1))}
        className="grid h-11 w-11 place-items-center text-slate-600 hover:text-slate-900"
        aria-label="Decrease quantity"
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span className="w-10 text-center font-mono text-sm">{qty}</span>
      <button
        type="button"
        onClick={() => setQty(qty + 1)}
        className="grid h-11 w-11 place-items-center text-slate-600 hover:text-slate-900"
        aria-label="Increase quantity"
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

function Gallery({ images, alt }: { images: string[]; alt: string }) {
  const [active, setActive] = useState(0);
  return (
    <div>
      <div className="relative overflow-hidden border border-slate-200 bg-slate-100">
        <img src={images[active]} alt={alt} className="aspect-[4/3] w-full object-cover" />
        <span className="absolute left-3 top-3 border border-slate-300 bg-background/70 px-2 py-1 font-mono text-[8.5px] uppercase tracking-[0.18em] text-slate-500">
          Fig. 01 / {String(active + 1).padStart(2, "0")} of{" "}
          {String(images.length).padStart(2, "0")}
        </span>
        <span className="pointer-events-none absolute inset-3 border border-cyan/10" />
      </div>
      {images.length > 1 && (
        <div className="mt-2 grid grid-cols-5 gap-2">
          {images.slice(0, 5).map((img, i) => (
            <button
              key={img + i}
              type="button"
              onClick={() => setActive(i)}
              className={`overflow-hidden border transition ${i === active ? "border-cyan" : "border-slate-200 hover:border-slate-300"}`}
              aria-label={`View image ${i + 1}`}
            >
              <img src={img} alt="" className="aspect-square w-full object-cover" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function ExplodedView({ image, name }: { image: string; name: string }) {
  const [active, setActive] = useState<number | null>(null);
  const points = [
    { x: 26, y: 32, label: "Mounting flange" },
    { x: 66, y: 24, label: "Seal surface" },
    { x: 58, y: 62, label: "Wear component" },
    { x: 34, y: 74, label: "Torque point" },
  ];
  return (
    <div className="mt-3 border border-slate-200 bg-slate-100 p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="tech-label">Exploded view · interactive</span>
        <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-slate-400">
          Tap a node
        </span>
      </div>
      <div className="relative overflow-hidden">
        <img
          src={image}
          alt={`${name} technical diagram`}
          className="aspect-[4/3] w-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-white" />
        {points.map((p, i) => (
          <button
            key={p.label}
            type="button"
            onMouseEnter={() => setActive(i)}
            onFocus={() => setActive(i)}
            onClick={() => setActive(i)}
            className="absolute grid h-6 w-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-cyan/70 bg-background/80 font-mono text-[9px] text-cyan transition hover:scale-110 hover:bg-cyan hover:text-[#061016]"
            style={{ left: `${p.x}%`, top: `${p.y}%` }}
            aria-label={p.label}
          >
            {i + 1}
          </button>
        ))}
        {active !== null && (
          <span className="absolute bottom-3 left-3 border border-cyan/40 bg-background/90 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-cyan">
            {String(active + 1).padStart(2, "0")} · {points[active].label}
          </span>
        )}
      </div>
    </div>
  );
}

function FitmentVerifier() {
  const { year, brand, hp, setFitment, isComplete, clearFitment } = useFitment();
  const [checked, setChecked] = useState(false);
  const brands = [
    "Mercury",
    "Yamaha",
    "Johnson & Evinrude",
    "Suzuki",
    "Honda",
    "Chrysler & Force",
    "Nissan & Tohatsu",
  ];

  return (
    <div
      className={`border p-4 transition ${isComplete && checked ? "border-cyan/60 bg-cyan/[0.06]" : "border-slate-200 bg-white/[0.02]"}`}
    >
      <div className="flex items-center justify-between">
        <span className="tech-label">Fitment verification</span>
        {isComplete && checked ? (
          <span className="fitment-verified inline-flex items-center gap-1.5 border border-cyan/60 bg-cyan/10 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-cyan">
            <Check className="h-3 w-3" /> Verified
          </span>
        ) : (
          <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-slate-400">
            Optional
          </span>
        )}
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2">
        <select
          className="field px-2 py-2 text-[11px]"
          value={brand}
          onChange={(e) => {
            setFitment({ brand: e.target.value });
            setChecked(false);
          }}
          aria-label="Engine brand"
        >
          <option value="">Brand</option>
          {brands.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
        <select
          className="field px-2 py-2 text-[11px]"
          value={year}
          onChange={(e) => {
            setFitment({ year: e.target.value });
            setChecked(false);
          }}
          aria-label="Engine year"
        >
          <option value="">Year</option>
          {Array.from({ length: 40 }, (_, i) => 2026 - i).map((y) => (
            <option key={y} value={String(y)}>
              {y}
            </option>
          ))}
        </select>
        <select
          className="field px-2 py-2 text-[11px]"
          value={hp}
          onChange={(e) => {
            setFitment({ hp: e.target.value });
            setChecked(false);
          }}
          aria-label="Engine horsepower"
        >
          <option value="">HP</option>
          {[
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
            "150",
            "175",
            "200",
            "225",
            "250",
            "300",
          ].map((h) => (
            <option key={h} value={h}>
              {h}
            </option>
          ))}
        </select>
      </div>

      {isComplete && checked ? (
        <p className="mt-3 flex items-start gap-2 text-[11.5px] leading-relaxed text-cyan/90">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
          Recorded for your {year} {brand} {hp} HP. Our team confirms final fitment against your
          serial number before dispatch.{" "}
          <button
            type="button"
            onClick={() => {
              clearFitment();
              setChecked(false);
            }}
            className="underline"
          >
            reset
          </button>
        </p>
      ) : (
        <button
          type="button"
          disabled={!isComplete}
          onClick={() => setChecked(true)}
          className="mt-3 w-full border border-cyan/40 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-cyan transition enabled:hover:bg-cyan/10 disabled:cursor-not-allowed disabled:opacity-35"
        >
          Verify fitment
        </button>
      )}
    </div>
  );
}

function Tabs({ items }: { items: { label: string; content: React.ReactNode }[] }) {
  const [active, setActive] = useState(0);
  return (
    <div className="mt-8 border-t border-slate-200 pt-5">
      <div className="flex flex-wrap gap-1">
        {items.map((item, i) => (
          <button
            key={item.label}
            type="button"
            onClick={() => setActive(i)}
            className={`border px-3 py-2 font-mono text-[9.5px] uppercase tracking-[0.14em] transition ${
              i === active
                ? "border-cyan/50 bg-cyan/10 text-cyan"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="mt-4 text-[13.5px] leading-relaxed text-slate-600">
        {items[active].content}
      </div>
    </div>
  );
}

function PartDetail({ part }: { part: CatalogPart }) {
  const { addPart } = useCart();
  const { format: money } = useCurrency();
  const override = useProductOverride(part.id);
  const price = override?.price ?? part.price;
  const stock = override?.stock ?? part.stock;
  const { selling, original, percent } = useSalePrice(price, part.salePrice ?? null);
  const [qty, setQty] = useState(1);
  const category = categoryBySlug(part.category);
  const related = useMemo(
    () =>
      partsInSubcategory(part.category, part.subcategory)
        .filter((p) => p.id !== part.id)
        .slice(0, 4),
    [part],
  );
  const addons = useMemo(
    () =>
      partsInCategory("maintenance")
        .filter((p) => p.id !== part.id)
        .slice(0, 3),
    [part],
  );
  const images = [part.image];

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 lg:px-8 lg:py-12">
      <Breadcrumbs
        items={[
          { label: "New Outboard Parts", href: "/new-outboard-parts" },
          { label: category?.name ?? "Parts", href: `/parts/${part.category}` },
          {
            label: part.subcategoryLabel,
            href: `/parts/${part.category}?sub=${part.subcategory}`,
          },
          { label: part.sku },
        ]}
      />

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <Gallery images={images} alt={part.name} />
          <ExplodedView image={part.image} name={part.name} />
        </div>

        <div className="lg:sticky lg:top-[150px] lg:self-start">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-gold">
              {part.brand}
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-500">
              {part.sku}
            </span>
          </div>
          <h1 className="mt-3 text-[clamp(1.4rem,2.4vw,2rem)] font-semibold leading-tight tracking-normal normal-case">
            {part.name}
          </h1>

          <div className="mt-5 flex flex-wrap items-end gap-4 border-y border-slate-200 py-4">
            <PriceTag size="detail" selling={selling} original={original} percent={percent} />
            <span className="flex items-center gap-1.5 pb-1 font-mono text-[9.5px] uppercase tracking-[0.14em] text-cyan">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan" /> In stock · {stock} available
            </span>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <QtyStepper qty={qty} setQty={setQty} />
            <button
              type="button"
              onClick={() => addPart({ ...part, price: selling, stock }, qty)}
              className="btn-signal flex-1"
            >
              Add to cart · {money(selling * qty)}
            </button>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <div className="border border-slate-200 p-3">
              <p className="tech-label">Weight</p>
              <p className="mt-1 font-mono text-[12px] text-slate-800">{part.weight} lb</p>
            </div>
            <div className="border border-slate-200 p-3">
              <p className="tech-label">Est. freight</p>
              <p className="mt-1 font-mono text-[12px] text-slate-800">
                {selling >= storeInfo.freeShippingThreshold ? "Included" : money(12.95)}
              </p>
            </div>
          </div>

          <p className="mt-3 flex items-center gap-2 font-mono text-[9.5px] uppercase tracking-[0.14em] text-slate-500">
            <Truck className="h-3.5 w-3.5 text-cyan/70" /> Ships same or next business day from our
            distributor network
          </p>

          <div className="mt-5">
            <FitmentVerifier />
          </div>

          <Tabs
            items={[
              {
                label: "Description",
                content: (
                  <div className="space-y-3">
                    <p>
                      {part.name} is a {part.oem ? "genuine OEM" : "premium aftermarket"} component
                      for {part.brand} marine engines, supplied by outboardmotorsandboatparts. Every
                      unit is checked against the manufacturer's part number before dispatch.
                    </p>
                    <p>
                      Confirm your engine's model and serial number before ordering. Our team can
                      cross-reference the original part number if you are replacing a superseded
                      component.
                    </p>
                  </div>
                ),
              },
              {
                label: "Specifications",
                content: (
                  <table className="spec-table w-full">
                    <tbody>
                      {[
                        ["Part number", part.sku],
                        ["Brand", part.brand],
                        ["System", category?.name ?? "—"],
                        ["Weight", `${part.weight} lb`],
                        ["Condition", part.oem ? "New OEM" : "New aftermarket"],
                        ["Stock", `${part.stock} units`],
                      ].map(([k, v]) => (
                        <tr key={k}>
                          <td>{k}</td>
                          <td className="text-slate-800">{v}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ),
              },
              {
                label: "Shipping",
                content: (
                  <div className="space-y-3">
                    <p>
                      New and remanufactured parts ship via UPS or FedEx, usually the same or next
                      business day. Free ground freight on part orders over{" "}
                      {money(storeInfo.freeShippingThreshold)}.
                    </p>
                    <p>
                      International orders and shipments to Hawaii, Alaska or US territories may
                      incur additional freight. We contact you before charging any difference.
                    </p>
                  </div>
                ),
              },
              {
                label: "Warranty & returns",
                content: (
                  <div className="space-y-3">
                    <p>
                      New and remanufactured parts must be in the same condition as shipped and
                      cannot have been installed. Returns incur a 10% restocking fee.
                    </p>
                    <p>
                      Aftermarket lower units from SEI carry a three-year fault-free warranty.
                      Remanufactured powerheads, lower units and tilt/trim units carry a one-year
                      limited warranty.
                    </p>
                  </div>
                ),
              },
            ]}
          />

          <div className="mt-6 flex items-center gap-2 border border-slate-200 bg-white/[0.02] p-3 text-[11.5px] text-slate-500">
            <Wrench className="h-4 w-4 shrink-0 text-gold" />
            Need help identifying this part? Call{" "}
            <a href={storeInfo.phoneHref} className="text-cyan underline">
              {storeInfo.phone}
            </a>
          </div>
        </div>
      </div>

      {addons.length > 0 && (
        <section className="mt-14 border-t border-slate-200 pt-8">
          <div className="mb-4 flex items-end justify-between">
            <div>
              <span className="tech-label">Complete the job</span>
              <h2 className="mt-1 font-display text-2xl">Service essentials</h2>
            </div>
            <Link
              to="/parts/$category"
              params={{ category: "maintenance" }}
              className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan"
            >
              All maintenance →
            </Link>
          </div>
          <div className="border border-slate-200 bg-white px-4">
            {addons.map((p) => (
              <PartRow key={p.id} part={p} />
            ))}
          </div>
        </section>
      )}

      <section className="mt-14">
        <div className="mb-4 flex items-end justify-between">
          <div>
            <span className="tech-label">Related components</span>
            <h2 className="mt-1 font-display text-2xl">Same system</h2>
          </div>
          <Link
            to="/parts/$category"
            params={{ category: part.category }}
            className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan"
          >
            Browse {category?.short} →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {related.map((p) => (
            <PartCard key={p.id} part={p} />
          ))}
        </div>
      </section>
    </div>
  );
}

function EngineDetail({ engine }: { engine: (typeof engines)[number] }) {
  const { addEngine } = useCart();
  const { format: money } = useCurrency();
  const override = useProductOverride(engine.id);
  const price = override?.price ?? engine.price;
  const { selling, original, percent } = useSalePrice(price, engine.salePrice ?? null);
  const [zip, setZip] = useState("");
  const [quote, setQuote] = useState<string | null>(null);
  const related = engines.filter((e) => e.id !== engine.id).slice(0, 4);

  const estimate = () => {
    if (!/^\d{5}$/.test(zip.trim())) {
      setQuote("Enter a valid 5-digit ZIP code.");
      return;
    }
    const base = 289 + Math.round(engine.weight * 1.35);
    setQuote(`Estimated freight to ${zip.trim()}: ${money(base)} · 3–6 business days`);
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 lg:px-8 lg:py-12">
      <Breadcrumbs
        items={[
          { label: "Used Outboard Engines", href: "/used-outboard-engines" },
          { label: `${engine.year} ${engine.brand}` },
        ]}
      />

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <Gallery images={engine.images} alt={engine.title} />
          <div className="mt-3 grid grid-cols-3 gap-2">
            {[
              ["Year", String(engine.year)],
              ["Horsepower", `${engine.hp} HP`],
              ["Shaft", engine.shaft],
            ].map(([k, v]) => (
              <div key={k} className="border border-slate-200 bg-white p-3">
                <p className="tech-label">{k}</p>
                <p className="mt-1 font-mono text-[13px] text-slate-800">{v}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:sticky lg:top-[150px] lg:self-start">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-gold">
            {engine.brand}
          </span>
          <h1 className="mt-3 text-[clamp(1.4rem,2.4vw,2rem)] font-semibold leading-tight tracking-normal normal-case">
            {engine.title}
          </h1>

          <div className="mt-5 flex flex-wrap items-end gap-4 border-y border-slate-200 py-4">
            <PriceTag size="detail" selling={selling} original={original} percent={percent} />
            <span className="flex items-center gap-1.5 pb-1 font-mono text-[9.5px] uppercase tracking-[0.14em] text-cyan">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan" /> 1 available · sold as-is
            </span>
          </div>

          <button
            type="button"
            onClick={() => addEngine({ ...engine, price: selling })}
            className="btn-signal mt-5 w-full"
          >
            Add engine to cart
          </button>
          <p className="mt-2 text-center font-mono text-[9.5px] uppercase tracking-[0.14em] text-slate-500">
            Freight quoted separately · shipping calculated at checkout
          </p>

          <div className="mt-5 border border-slate-200 p-4">
            <span className="tech-label">Freight calculator</span>
            <div className="mt-3 flex gap-2">
              <input
                value={zip}
                onChange={(e) => setZip(e.target.value)}
                placeholder="ZIP code"
                inputMode="numeric"
                className="field flex-1"
                aria-label="ZIP code for freight estimate"
              />
              <button type="button" onClick={estimate} className="btn-ghost shrink-0">
                Estimate
              </button>
            </div>
            {quote && (
              <p className="mt-2 font-mono text-[10.5px] uppercase tracking-[0.1em] text-cyan">
                {quote}
              </p>
            )}
          </div>

          <Tabs
            items={[
              {
                label: "Engine at a glance",
                content: (
                  <table className="spec-table w-full">
                    <tbody>
                      {engine.specs.map((s) => (
                        <tr key={s.label}>
                          <td>{s.label}</td>
                          <td className="text-slate-800">{s.value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ),
              },
              {
                label: "Condition",
                content: (
                  <div className="space-y-3">
                    <p>
                      This used {engine.year} {engine.brand} {engine.hp} HP has been inspected by
                      our team. Compression readings and running video are provided when available.
                    </p>
                    <p>
                      Sold as-is with no returns under our used-engine policy. Review the
                      photographs, specifications and any available video before purchasing.
                    </p>
                  </div>
                ),
              },
              {
                label: "Shipping",
                content: (
                  <div className="space-y-3">
                    <p>
                      Freight shipping is available from outboardmotorsandboatparts in Scottsville,
                      Kentucky. Use the freight calculator for an estimate, or contact us for a firm
                      quote.
                    </p>
                  </div>
                ),
              },
            ]}
          />

          <div className="mt-6 border border-slate-200 bg-white/[0.02] p-4 text-[11.5px] leading-relaxed text-slate-500">
            <p className="flex items-center gap-2 font-mono text-[9.5px] uppercase tracking-[0.14em] text-slate-500">
              <ShieldCheck className="h-3.5 w-3.5 text-cyan" /> Inspect on delivery
            </p>
            <p className="mt-2">
              Note any freight damage on the delivery receipt or Bill of Lading and have the driver
              sign it. Visible damage must be reported within 90 days; concealed damage within 15
              days.
            </p>
          </div>
        </div>
      </div>

      <section className="mt-14">
        <div className="mb-4 flex items-end justify-between">
          <div>
            <span className="tech-label">More inventory</span>
            <h2 className="mt-1 font-display text-2xl">Related used engines</h2>
          </div>
          <Link
            to="/used-outboard-engines"
            className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan"
          >
            All engines →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {related.map((e) => (
            <EngineCard key={e.id} engine={e} />
          ))}
        </div>
      </section>
    </div>
  );
}

function BoatPartDetail({ part }: { part: BoatPart }) {
  const { addPart } = useCart();
  const { format: money } = useCurrency();
  const { selling, original, percent } = useSalePrice(part.price, part.salePrice ?? null);
  const [qty, setQty] = useState(1);
  const category = boatPartCategoryBySlug(part.category);
  const related = useMemo(
    () =>
      boatPartsInCategory(part.category)
        .filter((p) => p.id !== part.id)
        .slice(0, 4),
    [part],
  );

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 lg:px-8 lg:py-12">
      <Breadcrumbs
        items={[
          { label: "Boat Parts", href: "/boat-parts" },
          { label: category?.name ?? "Boat Parts", href: `/boat-parts#${part.category}` },
          { label: part.sku },
        ]}
      />

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <Gallery images={[part.image]} alt={part.name} />
        </div>

        <div className="lg:sticky lg:top-[150px] lg:self-start">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-gold">
              {part.brand}
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-500">
              {part.sku}
            </span>
          </div>
          <h1 className="mt-3 text-[clamp(1.4rem,2.4vw,2rem)] font-semibold leading-tight tracking-normal normal-case">
            {part.name}
          </h1>

          <div className="mt-5 flex flex-wrap items-end gap-4 border-y border-slate-200 py-4">
            <PriceTag size="detail" selling={selling} original={original} percent={percent} />
            <span className="flex items-center gap-1.5 pb-1 font-mono text-[9.5px] uppercase tracking-[0.14em] text-cyan">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan" /> In stock · {part.stock}{" "}
              available
            </span>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <QtyStepper qty={qty} setQty={setQty} />
            <button
              type="button"
              onClick={() => addPart({ ...part, price: selling }, qty)}
              className="btn-signal flex-1"
            >
              Add to cart · {money(selling * qty)}
            </button>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <div className="border border-slate-200 p-3">
              <p className="tech-label">Part number</p>
              <p className="mt-1 font-mono text-[12px] text-slate-800">{part.partNumber}</p>
            </div>
            <div className="border border-slate-200 p-3">
              <p className="tech-label">Weight</p>
              <p className="mt-1 font-mono text-[12px] text-slate-800">{part.weight} lb</p>
            </div>
          </div>

          <p className="mt-3 flex items-center gap-2 font-mono text-[9.5px] uppercase tracking-[0.14em] text-slate-500">
            <Truck className="h-3.5 w-3.5 text-cyan/70" /> Ships same or next business day from our
            distributor network
          </p>

          <Tabs
            items={[
              {
                label: "Specifications",
                content: (
                  <table className="spec-table w-full">
                    <tbody>
                      {[
                        ["Part number", part.partNumber],
                        ["SKU", part.sku],
                        ["Category", category?.name ?? "Boat Parts"],
                        ...part.specs.map((spec) => [spec.label, spec.value] as [string, string]),
                        ["Condition", "New"],
                      ].map(([key, value]) => (
                        <tr key={key}>
                          <td>{key}</td>
                          <td className="text-slate-800">{value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ),
              },
              {
                label: "Description",
                content: (
                  <div className="space-y-3">
                    <p>
                      {part.name} is a new boat component supplied by outboardmotorsandboatparts for{" "}
                      {category?.name.toLowerCase() ?? "boat"} applications.
                    </p>
                    <p>
                      Check the measurements and mounting pattern above against your boat before
                      ordering. Our team can confirm fitment from your boat's make, model and year.
                    </p>
                  </div>
                ),
              },
              {
                label: "Shipping",
                content: (
                  <div className="space-y-3">
                    <p>
                      Boat parts ship via UPS or FedEx, usually the same or next business day. Free
                      ground freight on part orders over {money(storeInfo.freeShippingThreshold)}.
                    </p>
                    <p>
                      Oversized items such as ladders, anchors and trailer kits may ship by freight
                      carrier; we confirm any difference before charging.
                    </p>
                  </div>
                ),
              },
              {
                label: "Warranty & returns",
                content: (
                  <div className="space-y-3">
                    <p>
                      New boat parts must be in the same condition as shipped and cannot have been
                      installed. Returns incur a 10% restocking fee.
                    </p>
                    <p>
                      Electrical components with a cut or spliced harness, and trailer parts that
                      have been mounted, are not returnable.
                    </p>
                  </div>
                ),
              },
            ]}
          />

          <div className="mt-6 flex items-center gap-2 border border-slate-200 bg-white/[0.02] p-3 text-[11.5px] text-slate-500">
            <Wrench className="h-4 w-4 shrink-0 text-gold" />
            Not sure this fits? Call{" "}
            <a href={storeInfo.phoneHref} className="text-cyan underline">
              {storeInfo.phone}
            </a>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-14">
          <div className="mb-4 flex items-end justify-between">
            <div>
              <span className="tech-label">More in this category</span>
              <h2 className="mt-1 font-display text-2xl">{category?.name ?? "Boat Parts"}</h2>
            </div>
            <Link
              to="/boat-parts"
              hash={part.category}
              className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan"
            >
              All {category?.short} →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {related.map((entry) => (
              <PartCard key={entry.id} part={entry} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
