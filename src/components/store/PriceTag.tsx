import { useCurrency } from "@/lib/currency";

type PriceTagProps = {
  /** What the customer pays. */
  selling: number;
  /** Regular price, struck through when a discount is running. */
  original?: number | null;
  /** Whole-percent saving, shown as a badge. */
  percent?: number;
  size?: "card" | "row" | "detail" | "hero";
  className?: string;
};

const sizes = {
  card: {
    price: "text-[16px] font-bold text-slate-900",
    original: "text-[11px]",
    badge: "text-[9px]",
  },
  row: {
    price: "text-[13px] font-semibold text-slate-900",
    original: "text-[10px]",
    badge: "text-[8.5px]",
  },
  detail: {
    price: "font-display text-4xl text-slate-900",
    original: "text-[16px]",
    badge: "text-[10px]",
  },
  hero: {
    price: "font-display text-3xl",
    original: "text-[14px]",
    badge: "text-[10px]",
  },
} as const;

/** Selling price with the regular price struck through and the saving in percent. */
export function PriceTag({
  selling,
  original = null,
  percent = 0,
  size = "card",
  className = "",
}: PriceTagProps) {
  const { format: money } = useCurrency();
  const tone = sizes[size];
  return (
    <span className={`inline-flex flex-wrap items-baseline gap-2 ${className}`}>
      <span className={tone.price}>{money(selling)}</span>
      {original !== null && original > selling && (
        <span className={`${tone.original} text-slate-400 line-through`}>{money(original)}</span>
      )}
      {percent > 0 && (
        <span
          className={`rounded bg-signal px-1.5 py-0.5 font-bold uppercase tracking-[0.08em] text-white ${tone.badge}`}
        >
          −{percent}%
        </span>
      )}
    </span>
  );
}
