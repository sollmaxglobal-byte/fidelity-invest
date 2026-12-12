import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useMemo } from "react";
import { ArrowRight, Check, Gauge, Phone, Ship, Truck, Users } from "lucide-react";
import { boatBySlug, boats, boatCategoryBySlug } from "@/data/boats";
import { storeInfo } from "@/data/site";
import { useSalePrice } from "@/lib/promotions";
import { Breadcrumbs } from "@/components/store/PageParts";
import { BoatCard } from "@/components/store/BoatCard";
import { PriceTag } from "@/components/store/PriceTag";

export const Route = createFileRoute("/boats/$slug")({
  head: ({ params }) => {
    const boat = boatBySlug(params.slug);
    return {
      meta: [
        { title: `${boat?.title ?? "Boat"} — outboardmotorsandboatparts` },
        {
          name: "description",
          content: boat
            ? `${boat.year} ${boat.brand} ${boat.model}, ${boat.lengthFt} ft, ${boat.hullMaterial} hull, ${boat.engine.included ? `${boat.engine.make ?? "engine"} ${boat.engine.hp ?? ""} HP included` : "no engine"}. ${boat.trailerIncluded ? "Trailer included." : ""}`
            : "Complete boats for sale.",
        },
      ],
    };
  },
  component: BoatDetailPage,
});

function BoatDetailPage() {
  const { slug } = Route.useParams();
  const boat = boatBySlug(slug);
  if (!boat) throw notFound();
  return <BoatDetail boat={boat} />;
}

function BoatDetail({ boat }: { boat: NonNullable<ReturnType<typeof boatBySlug>> }) {
  const { selling, original, percent } = useSalePrice(boat.price, boat.salePrice ?? null);
  const category = boatCategoryBySlug(boat.category);
  const related = useMemo(
    () =>
      boats.filter((entry) => entry.id !== boat.id && entry.category === boat.category).slice(0, 3),
    [boat],
  );

  const engineSummary = boat.engine.included
    ? [boat.engine.make, boat.engine.model].filter(Boolean).join(" ")
    : "No engine included";

  const hoursLabel =
    boat.engine.hoursDocumented && typeof boat.engine.hours === "number"
      ? `${boat.engine.hours} documented hours`
      : boat.engine.included
        ? "Hours not documented"
        : "—";

  const facts = [
    { label: "Year", value: String(boat.year) },
    { label: "Length", value: `${boat.lengthFt} ft` },
    { label: "Beam", value: `${boat.beamFt} ft` },
    { label: "Hull material", value: boat.hullMaterial },
    { label: "Passengers", value: `${boat.passengerCapacity}` },
    { label: "Condition", value: boat.condition === "new" ? "New" : "Used" },
  ];

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 lg:px-8 lg:py-12">
      <Breadcrumbs
        items={[
          { label: "Boats", href: "/boats" },
          ...(category ? [{ label: category.label, href: `/boats?type=${category.slug}` }] : []),
          { label: `${boat.year} ${boat.brand} ${boat.model}` },
        ]}
      />

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <div className="relative overflow-hidden border border-slate-200 bg-slate-100">
            <img
              src={boat.images[0]}
              alt={boat.title}
              className="aspect-[4/3] w-full object-cover"
            />
            <span
              className={`absolute left-3 top-3 rounded px-2 py-1 text-[9px] font-bold uppercase tracking-[0.1em] text-white ${
                boat.condition === "new" ? "bg-cyan" : "bg-[#1d3557]"
              }`}
            >
              {boat.condition}
            </span>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {facts.map((fact) => (
              <div key={fact.label} className="border border-slate-200 bg-white p-3">
                <p className="tech-label">{fact.label}</p>
                <p className="mt-1 font-mono text-[13px] text-slate-800">{fact.value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:sticky lg:top-[150px] lg:self-start">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-gold">
              {boat.brand}
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-500">
              {boat.location}
            </span>
          </div>
          <h1 className="mt-3 text-[clamp(1.4rem,2.4vw,2rem)] font-semibold leading-tight tracking-normal normal-case">
            {boat.title}
          </h1>

          <div className="mt-5 flex flex-wrap items-end gap-4 border-y border-slate-200 py-4">
            <PriceTag size="detail" selling={selling} original={original} percent={percent} />
            <span className="flex items-center gap-1.5 pb-1 font-mono text-[9.5px] uppercase tracking-[0.14em] text-cyan">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan" /> {boat.condition} · complete boat
            </span>
          </div>

          <div className="mt-5 border border-slate-200 p-4">
            <div className="flex items-center justify-between">
              <span className="tech-label">Engine</span>
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-slate-400">
                {boat.engine.included ? "Included" : "Not included"}
              </span>
            </div>
            {boat.engine.included ? (
              <div className="mt-3 grid grid-cols-3 gap-2">
                <div>
                  <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-slate-400">
                    Make
                  </p>
                  <p className="mt-0.5 text-[12.5px] text-slate-800">{boat.engine.make ?? "—"}</p>
                </div>
                <div>
                  <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-slate-400">
                    Horsepower
                  </p>
                  <p className="mt-0.5 text-[12.5px] text-slate-800">
                    {boat.engine.hp ? `${boat.engine.hp} HP` : "—"}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-slate-400">
                    Hours
                  </p>
                  <p className="mt-0.5 text-[12.5px] text-slate-800">{hoursLabel}</p>
                </div>
                <p className="col-span-3 mt-1 font-mono text-[10px] uppercase tracking-[0.1em] text-slate-500">
                  {engineSummary}
                </p>
              </div>
            ) : (
              <p className="mt-2 text-[12.5px] leading-relaxed text-slate-600">
                Sold without an engine. We can quote a new or used outboard and rigging to match
                this hull.
              </p>
            )}
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <div className="border border-slate-200 p-3">
              <p className="tech-label">Trailer</p>
              <p className="mt-1 flex items-center gap-1.5 font-mono text-[12px] text-slate-800">
                {boat.trailerIncluded ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-cyan" /> Included
                  </>
                ) : (
                  "Not included"
                )}
              </p>
            </div>
            <div className="border border-slate-200 p-3">
              <p className="tech-label">Collection</p>
              <p className="mt-1 flex flex-wrap items-center gap-x-2 font-mono text-[11px] text-slate-800">
                {boat.pickup && (
                  <span className="flex items-center gap-1">
                    <Ship className="h-3.5 w-3.5 text-cyan" /> Pickup
                  </span>
                )}
                {boat.freight && (
                  <span className="flex items-center gap-1">
                    <Truck className="h-3.5 w-3.5 text-cyan" /> Freight
                  </span>
                )}
                {!boat.pickup && !boat.freight && "Contact us"}
              </p>
            </div>
          </div>

          <Link
            to="/product-request"
            search={{
              type: "Complete Boat",
              details: `${boat.year} ${boat.brand} ${boat.model} (listing ${boat.slug})`,
            }}
            className="btn-signal mt-5 w-full"
          >
            Request this boat <ArrowRight className="h-4 w-4" />
          </Link>
          <a href={storeInfo.phoneHref} className="btn-ghost mt-2 w-full justify-center">
            <Phone className="h-4 w-4" /> Call {storeInfo.phone}
          </a>
          <p className="mt-2 text-center font-mono text-[9.5px] uppercase tracking-[0.14em] text-slate-500">
            {boat.pickup ? `Pickup from ${boat.location}` : "Freight quoted to your ZIP code"}
            {boat.pickup && boat.freight ? " · freight quoted separately" : ""}
          </p>

          <div className="mt-5 border border-slate-200 p-4">
            <span className="tech-label">Specification</span>
            <table className="spec-table mt-3 w-full">
              <tbody>
                {[
                  ["Brand", boat.brand],
                  ["Model", boat.model],
                  ["Year", String(boat.year)],
                  ["Hull material", boat.hullMaterial],
                  ["Length", `${boat.lengthFt} ft`],
                  ["Beam", `${boat.beamFt} ft`],
                  ["Passenger capacity", `${boat.passengerCapacity}`],
                  ["Engine", boat.engine.included ? engineSummary : "Not included"],
                  ["Engine hours", hoursLabel],
                  ["Trailer", boat.trailerIncluded ? "Included" : "Not included"],
                  [
                    "Availability",
                    [boat.pickup ? "Pickup" : null, boat.freight ? "Freight" : null]
                      .filter(Boolean)
                      .join(" · ") || "Contact us",
                  ],
                  ["Location", boat.location],
                  ...boat.specs.map((spec) => [spec.label, spec.value] as [string, string]),
                ].map(([label, value]) => (
                  <tr key={label}>
                    <td>{label}</td>
                    <td className="text-slate-800">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <section className="mt-10 max-w-3xl">
        <h2 className="font-display text-2xl">About this boat</h2>
        <p className="mt-3 text-[14px] leading-relaxed text-slate-600">{boat.description}</p>
        <p className="mt-3 flex items-center gap-2 text-[12.5px] text-slate-500">
          <Users className="h-4 w-4 text-cyan" /> Rated for {boat.passengerCapacity} passengers ·{" "}
          <Gauge className="h-4 w-4 text-cyan" /> {boat.lengthFt} ft · {boat.beamFt} ft beam
        </p>
      </section>

      {related.length > 0 && (
        <section className="mt-14">
          <div className="mb-4 flex items-end justify-between">
            <div>
              <span className="tech-label">More inventory</span>
              <h2 className="mt-1 font-display text-2xl">
                Similar {category?.label.toLowerCase()}
              </h2>
            </div>
            <Link
              to="/boats"
              search={{ type: boat.category }}
              className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan"
            >
              All {category?.label} →
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((entry) => (
              <BoatCard key={entry.id} boat={entry} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
