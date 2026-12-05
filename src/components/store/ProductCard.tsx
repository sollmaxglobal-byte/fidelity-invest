import { Link } from "@tanstack/react-router";
import { ArrowRight, Plus } from "lucide-react";
import type { Part } from "@/data/parts";
import type { Engine } from "@/data/engines";
import { useCart } from "@/lib/store";
import { useCurrency } from "@/lib/currency";

export function PartCard({ part, compact = false }: { part: Part; compact?: boolean }) {
  const { addPart } = useCart();
  const { format: money } = useCurrency();

  return (
    <article className="group relative flex flex-col border border-white/10 bg-[#0c1218] transition duration-300 hover:border-cyan/35">
      <div className="relative overflow-hidden bg-[#080d12]">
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
              className="h-full w-full object-cover opacity-90 transition duration-700 group-hover:scale-[1.04] group-hover:opacity-100"
            />
          </div>
        </Link>
        <div className="pointer-events-none absolute left-0 top-0 flex flex-col gap-1 p-2">
          {part.oem && (
            <span className="bg-cyan px-1.5 py-0.5 font-mono text-[8.5px] font-bold uppercase tracking-[0.14em] text-[#061016]">
              OEM
            </span>
          )}
          {part.stock <= 3 && (
            <span className="bg-signal px-1.5 py-0.5 font-mono text-[8.5px] font-bold uppercase tracking-[0.14em] text-white">
              Low stock
            </span>
          )}
        </div>
        <span className="pointer-events-none absolute inset-0 border border-cyan/0 transition group-hover:border-cyan/20" />
        <button
          type="button"
          onClick={() => addPart(part)}
          aria-label={`Add ${part.name} to cart`}
          className="absolute bottom-2 right-2 grid h-9 w-9 translate-y-2 place-items-center border border-white/25 bg-background/85 text-white opacity-0 transition duration-300 hover:border-signal hover:bg-signal group-hover:translate-y-0 group-hover:opacity-100"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate font-mono text-[9px] uppercase tracking-[0.18em] text-gold/80">
            {part.brand}
          </span>
          <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/30">
            {part.sku}
          </span>
        </div>
        <Link
          to="/product/$slug"
          params={{ slug: part.id }}
          className="mt-2 line-clamp-2 min-h-[2.6em] text-[13px] leading-snug text-white/85 transition group-hover:text-white"
        >
          {part.name}
        </Link>
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <span className="font-mono text-[15px] font-semibold text-cyan">{money(part.price)}</span>
          <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/30">
            {part.stock} in stock
          </span>
        </div>
      </div>
    </article>
  );
}

export function EngineCard({ engine }: { engine: Engine }) {
  const { format: money } = useCurrency();
  return (
    <article className="group flex flex-col border border-white/10 bg-[#0c1218] transition hover:border-cyan/35">
      <Link
        to="/product/$slug"
        params={{ slug: `engine-${engine.slug}` }}
        className="relative block overflow-hidden bg-[#080d12]"
      >
        <div className="aspect-[4/5]">
          <img
            src={engine.images[0]}
            alt={engine.title}
            loading="lazy"
            className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
          />
        </div>
        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/90 to-transparent px-3 pb-2.5 pt-10">
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan">
            {engine.year} · {engine.hp} HP
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/50">
            {engine.shaft}
          </span>
        </div>
      </Link>
      <div className="flex flex-1 flex-col p-3.5">
        <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-gold/80">
          {engine.brand}
        </span>
        <Link
          to="/product/$slug"
          params={{ slug: `engine-${engine.slug}` }}
          className="mt-2 line-clamp-2 min-h-[2.6em] text-[13px] leading-snug text-white/85 transition group-hover:text-white"
        >
          {engine.title}
        </Link>
        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="font-mono text-[15px] font-semibold text-cyan">
            {money(engine.price)}
          </span>
          <span className="flex items-center gap-1 font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/45">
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
  return (
    <div className="group flex items-center gap-4 border-b border-white/8 py-3">
      <Link to="/product/$slug" params={{ slug: part.id }} className="shrink-0">
        <img
          src={part.image}
          alt=""
          loading="lazy"
          className="h-14 w-14 border border-white/10 object-cover"
        />
      </Link>
      <div className="min-w-0 flex-1">
        <Link
          to="/product/$slug"
          params={{ slug: part.id }}
          className="line-clamp-1 text-[13px] text-white/85 hover:text-white"
        >
          {part.name}
        </Link>
        <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/35">
          {part.brand} · {part.sku}
        </p>
      </div>
      <span className="hidden font-mono text-[12px] text-cyan sm:block">{money(part.price)}</span>
      <button
        type="button"
        onClick={() => addPart(part)}
        aria-label={`Add ${part.name} to cart`}
        className="grid h-8 w-8 place-items-center border border-white/15 text-white/60 transition hover:border-signal hover:bg-signal hover:text-white"
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
