import { ArrowRight, Check } from "lucide-react";
import type { Boat } from "@/data/boats";
import { useCurrency } from "@/lib/currency";
import { useProductOverride } from "@/lib/product-overrides";

export function BoatCard({ boat }: { boat: Boat }) {
  const { format: money } = useCurrency();
  const override = useProductOverride(boat.id);
  const price = override?.price ?? boat.price;
  const stock = override?.stock ?? 1;
  const href = boat.href ?? `/boats/${boat.slug}`;
  const salePrice = boat.salePrice ?? null;
  const engineLabel = boat.engine.included
    ? [boat.engine.make, boat.engine.hp ? `${boat.engine.hp} HP` : null].filter(Boolean).join(" ")
    : "No engine";

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:border-cyan/40 hover:shadow-lg hover:shadow-slate-900/5">
      <a href={href} className="relative block overflow-hidden bg-slate-50">
        <div className="aspect-[4/3]">
          <img
            src={boat.images[0]}
            alt={boat.title}
            loading="lazy"
            className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
          />
        </div>
        <div className="absolute left-2 top-2 flex flex-col gap-1">
          <span
            className={`rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-white ${
              boat.condition === "new" ? "bg-cyan" : "bg-[#1d3557]"
            }`}
          >
            {boat.condition}
          </span>
          {boat.trailerIncluded && (
            <span className="rounded bg-white/90 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-slate-700">
              Trailer included
            </span>
          )}
        </div>
        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-slate-900/80 to-transparent px-3 pb-2.5 pt-10">
          <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-white">
            {boat.year || "New"} · {boat.lengthFt} ft
          </span>
          <span className="text-[10px] uppercase tracking-[0.06em] text-white/75">
            {boat.hullMaterial}
          </span>
        </div>
        {salePrice && (
          <span className="absolute right-2 top-2 rounded bg-signal px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-white">
            Sale
          </span>
        )}
      </a>

      <div className="flex flex-1 flex-col p-3.5">
        <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-cyan">
          {boat.brand}
        </span>
        <a
          href={href}
          className="mt-1.5 line-clamp-2 min-h-[2.6em] text-[13px] leading-snug text-slate-700 transition group-hover:text-cyan"
        >
          {boat.model}
        </a>

        <div className="mt-2 flex flex-wrap gap-1.5 text-[9.5px] uppercase tracking-[0.06em] text-slate-500">
          <span className="rounded border border-slate-200 px-1.5 py-0.5">{engineLabel}</span>
          <span className="rounded border border-slate-200 px-1.5 py-0.5">
            {boat.passengerCapacity} pax
          </span>
          <span className="rounded border border-slate-200 px-1.5 py-0.5">
            {boat.beamFt} ft beam
          </span>
        </div>

        <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[9.5px] uppercase tracking-[0.06em] text-slate-400">
          {boat.pickup && (
            <span className="flex items-center gap-1">
              <Check className="h-3 w-3 text-cyan" /> Pickup
            </span>
          )}
          {boat.freight && (
            <span className="flex items-center gap-1">
              <Check className="h-3 w-3 text-cyan" /> Freight
            </span>
          )}
        </div>

        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="flex items-baseline gap-1.5">
            <span className="text-[16px] font-bold text-slate-900">{money(price)}</span>
            {salePrice && (
              <span className="text-[11px] text-slate-400 line-through">{money(salePrice)}</span>
            )}
          </span>
          <span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.06em] text-cyan">
            {stock <= 0 ? "Sold" : "View boat"} <ArrowRight className="h-3 w-3" />
          </span>
        </div>
      </div>
    </article>
  );
}
