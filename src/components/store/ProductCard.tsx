import { Link } from "@tanstack/react-router";
import { ArrowRight, Plus } from "lucide-react";
import type { Part } from "@/data/parts";
import type { Engine } from "@/data/engines";
import { useCart } from "@/lib/store";
import { useProductOverride } from "@/lib/product-overrides";
import { useCurrency } from "@/lib/currency";

export function PartCard({ part, compact = false }: { part: Part; compact?: boolean }) {
  const { addPart } = useCart();
  const { format: money } = useCurrency();
  const override = useProductOverride(part.id);
  const price = override?.price ?? part.price;
  const stock = override?.stock ?? part.stock;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition duration-300 hover:-translate-y-0.5 hover:border-cyan/40 hover:shadow-lg hover:shadow-slate-900/5">
      <div className="relative overflow-hidden bg-slate-50">
        <Link
          to="/product/$slug"
          params={{ slug: part.id }}
          className="block"
          aria-label={part.name}
        >
          <div className={compact ? "aspect-square" : "aspect-[4/5]"}>
            <img
              src={part.image}
              alt={part.name}
              loading="lazy"
              className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
            />
          </div>
        </Link>
        <div className="pointer-events-none absolute left-2 top-2 flex flex-col gap-1">
          {part.oem && (
            <span className="rounded bg-cyan px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-white">
              OEM
            </span>
          )}
          {stock <= 3 && (
            <span className="rounded bg-signal px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-white">
              Low stock
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => addPart({ ...part, price, stock })}
          aria-label={`Add ${part.name} to cart`}
          className="absolute bottom-2 right-2 grid h-9 w-9 translate-y-2 place-items-center rounded-full bg-primary text-primary-foreground opacity-0 shadow-md transition duration-300 hover:bg-primary/90 group-hover:translate-y-0 group-hover:opacity-100"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[10px] font-semibold uppercase tracking-[0.08em] text-cyan">
            {part.brand}
          </span>
          <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-slate-400">
            {part.sku}
          </span>
        </div>
        <Link
          to="/product/$slug"
          params={{ slug: part.id }}
          className="mt-1.5 line-clamp-2 min-h-[2.6em] text-[13px] leading-snug text-slate-700 transition group-hover:text-cyan"
        >
          {part.name}
        </Link>
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <span className="text-[16px] font-bold text-slate-900">{money(price)}</span>
          <span className="text-[10px] uppercase tracking-[0.06em] text-slate-400">
            {stock} in stock
          </span>
        </div>
      </div>
    </article>
  );
}

export function EngineCard({ engine }: { engine: Engine }) {
  const { format: money } = useCurrency();
  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:border-cyan/40 hover:shadow-lg hover:shadow-slate-900/5">
      <Link
        to="/product/$slug"
        params={{ slug: `engine-${engine.slug}` }}
        className="relative block overflow-hidden bg-slate-50"
      >
        <div className="aspect-[4/5]">
          <img
            src={engine.images[0]}
            alt={engine.title}
            loading="lazy"
            className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
          />
        </div>
        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-slate-900/80 to-transparent px-3 pb-2.5 pt-10">
          <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-white">
            {engine.year} · {engine.hp} HP
          </span>
          <span className="text-[10px] uppercase tracking-[0.06em] text-white/75">
            {engine.shaft}
          </span>
        </div>
      </Link>
      <div className="flex flex-1 flex-col p-3.5">
        <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-cyan">
          {engine.brand}
        </span>
        <Link
          to="/product/$slug"
          params={{ slug: `engine-${engine.slug}` }}
          className="mt-1.5 line-clamp-2 min-h-[2.6em] text-[13px] leading-snug text-slate-700 transition group-hover:text-cyan"
        >
          {engine.title}
        </Link>
        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="text-[16px] font-bold text-slate-900">{money(engine.price)}</span>
          <span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.06em] text-cyan">
            Inspect <ArrowRight className="h-3 w-3" />
          </span>
        </div>
      </div>
    </article>
  );
}

export function PartRow({ part }: { part: Part }) {
  const { addPart } = useCart();
  const { format: money } = useCurrency();
  const override = useProductOverride(part.id);
  const price = override?.price ?? part.price;
  const stock = override?.stock ?? part.stock;
  return (
    <div className="group flex items-center gap-4 border-b border-slate-200 py-3">
      <Link to="/product/$slug" params={{ slug: part.id }} className="shrink-0">
        <img
          src={part.image}
          alt=""
          loading="lazy"
          className="h-14 w-14 rounded-lg border border-slate-200 object-cover"
        />
      </Link>
      <div className="min-w-0 flex-1">
        <Link
          to="/product/$slug"
          params={{ slug: part.id }}
          className="line-clamp-1 text-[13px] text-slate-700 hover:text-cyan"
        >
          {part.name}
        </Link>
        <p className="text-[10px] uppercase tracking-[0.06em] text-slate-400">
          {part.brand} · {part.sku}
        </p>
      </div>
      <span className="hidden text-[13px] font-semibold text-slate-900 sm:block">
        {money(price)}
      </span>
      <button
        type="button"
        onClick={() => addPart({ ...part, price, stock })}
        aria-label={`Add ${part.name} to cart`}
        className="grid h-8 w-8 place-items-center rounded-full border border-slate-200 text-slate-500 transition hover:border-primary hover:bg-primary hover:text-primary-foreground"
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
