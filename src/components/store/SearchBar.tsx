import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Search } from "lucide-react";

/** Horsepower choices used by the catalog search bar. */
const HP_OPTIONS = [5, 10, 15, 25, 40, 60, 90, 115, 150, 200, 250, 300];

/** Manufacturer choices that exist in the catalog. */
const SEARCH_BRANDS = [
  "Mercury & Mariner",
  "Johnson & Evinrude",
  "Yamaha",
  "Suzuki",
  "Honda",
  "Chrysler & Force",
  "Nissan & Tohatsu",
  "Mercruiser",
  "Volvo Penta",
  "OMC",
];

type Props = {
  initialQ?: string;
  initialHp?: string;
  initialBrand?: string;
  variant?: "hero" | "page";
  className?: string;
};

/** Keyword + horsepower + manufacturer search bar used on the home page and search results. */
export function CatalogSearchForm({
  initialQ = "",
  initialHp = "",
  initialBrand = "",
  variant = "page",
  className = "",
}: Props) {
  const [q, setQ] = useState(initialQ);
  const [hp, setHp] = useState(initialHp);
  const [brand, setBrand] = useState(initialBrand);
  const navigate = useNavigate();
  const hero = variant === "hero";

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        navigate({ to: "/search", search: { q: q.trim(), hp, brand } });
      }}
      className={`flex flex-wrap items-center gap-2.5 ${
        hero
          ? "rounded-xl bg-white/12 p-4 backdrop-blur-sm"
          : "rounded-xl border border-slate-200 bg-white p-3"
      } ${className}`}
      role="search"
    >
      <input
        type="search"
        name="q"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search by keyword, OEM or part number…"
        aria-label="Search by keyword, OEM or part number"
        className={
          hero
            ? "min-w-[180px] flex-[2] rounded-lg border-0 bg-white px-3 py-2.5 text-[14px] text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary"
            : "field min-w-[180px] flex-[2]"
        }
      />
      <select
        name="hp"
        value={hp}
        onChange={(e) => setHp(e.target.value)}
        aria-label="Any horsepower"
        className={
          hero
            ? "min-w-[140px] flex-1 rounded-lg border-0 bg-white px-3 py-2.5 text-[14px] text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary"
            : "field min-w-[140px] flex-1"
        }
      >
        <option value="">Any Horsepower</option>
        {HP_OPTIONS.map((value) => (
          <option key={value} value={String(value)}>
            {value} HP
          </option>
        ))}
      </select>
      <select
        name="brand"
        value={brand}
        onChange={(e) => setBrand(e.target.value)}
        aria-label="Any manufacturer"
        className={
          hero
            ? "min-w-[160px] flex-1 rounded-lg border-0 bg-white px-3 py-2.5 text-[14px] text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary"
            : "field min-w-[160px] flex-1"
        }
      >
        <option value="">Any Manufacturer</option>
        {SEARCH_BRANDS.map((name) => (
          <option key={name} value={name}>
            {name}
          </option>
        ))}
      </select>
      <button type="submit" className="btn-signal shrink-0">
        <Search className="h-4 w-4" /> Search
      </button>
    </form>
  );
}
