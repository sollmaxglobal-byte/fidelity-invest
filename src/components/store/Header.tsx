import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  ChevronDown,
  Menu,
  MessageCircle,
  Phone,
  Search,
  ShoppingCart,
  X,
} from "lucide-react";
import { categories, outboardBrands, warehouses } from "@/data/site";
import { parts } from "@/data/parts";
import { engines } from "@/data/engines";
import { useCart } from "@/lib/store";
import { useCurrency, type Currency } from "@/lib/currency";
import { CategoryIcon, Logo, TechLabel } from "@/components/store/Brand";

const nav = [
  { label: "Shop Outboard Parts", href: "/new-outboard-parts", mega: true },
  { label: "Used Outboards", href: "/used-outboard-engines" },
  { label: "Sterndrive", href: "/sterndrive-inboard-engine-parts" },
  { label: "New Suzuki", href: "/new-outboard-motors" },
  { label: "Parts Request", href: "/used-outboard-parts-request" },
  { label: "Product Request", href: "/product-request" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
];

export function HolidayNotice() {
  return (
    <div className="relative z-40 border-b border-gold/60 bg-[#6d1a20]">
      <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-center gap-1 px-4 py-2.5 text-center sm:flex-row sm:gap-3">
        <span className="font-mono text-[9.5px] font-bold uppercase tracking-[0.24em] text-[#FFE0A0]">
          Holiday Shipping Notice
        </span>
        <span className="hidden h-3 w-px bg-gold/50 sm:block" />
        <span className="text-[12px] leading-snug text-white/90">
          Estimated delivery dates may shift due to increased carrier volume and holiday delays.
          Thank you for your understanding.
        </span>
      </div>
    </div>
  );
}

export function SiteHeader() {
  const [mega, setMega] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { count, openCart, pulse } = useCart();
  const [pulseKey, setPulseKey] = useState(0);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setPulseKey((k) => k + 1);
  }, [pulse]);

  useEffect(() => {
    if (!mega && !mobile && !searchOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMega(false);
        setMobile(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mega, mobile, searchOpen]);

  const openMega = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setMega(true);
  };
  const closeMegaSoon = () => {
    closeTimer.current = setTimeout(() => setMega(false), 140);
  };

  return (
    <header className="sticky top-0 z-50">
      <HolidayNotice />
      <div className="border-b border-white/10 bg-[#080c10]/95 backdrop-blur-xl">
        <div className="mx-auto flex h-[74px] max-w-[1440px] items-center gap-4 px-4 lg:px-8">
          <Link to="/" className="shrink-0" aria-label="Outboard Motors & Boat Parts home">
            <Logo />
          </Link>

          <nav className="ml-5 hidden items-center gap-4 xl:flex" aria-label="Primary">
            {nav.map((item) =>
              item.mega ? (
                <div key={item.label} onMouseEnter={openMega} onMouseLeave={closeMegaSoon}>
                  <button
                    type="button"
                    aria-expanded={mega}
                    onClick={() => setMega((v) => !v)}
                    className="flex items-center gap-1.5 py-6 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/80 transition hover:text-cyan"
                  >
                    {item.label}
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition ${mega ? "rotate-180 text-cyan" : ""}`}
                    />
                  </button>
                </div>
              ) : (
                <Link
                  key={item.label}
                  to={item.href}
                  className="py-6 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/80 transition hover:text-cyan"
                  activeProps={{ className: "text-cyan" }}
                >
                  {item.label}
                </Link>
              ),
            )}
          </nav>

          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <PartQuickEntry className="hidden xl:flex" />
            <CurrencySwitch />
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hidden h-10 w-10 place-items-center border border-white/15 text-white/75 transition hover:border-cyan/50 hover:text-cyan sm:grid"
              aria-label="Search catalog"
            >
              <Search className="h-4 w-4" />
            </button>
            <div className="hidden flex-col justify-center gap-1 border border-white/15 px-3 py-1.5 2xl:flex">
              {warehouses.map((warehouse) => (
                <div key={warehouse.id} className="flex items-center gap-2">
                  <span className="font-mono text-[8px] uppercase tracking-[0.16em] text-white/35">
                    {warehouse.code}
                  </span>
                  <a
                    href={warehouse.phoneHref}
                    className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.08em] text-white/70 transition hover:text-cyan"
                  >
                    <Phone className="h-3 w-3" /> {warehouse.phone}
                  </a>
                  <a
                    href={warehouse.whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`WhatsApp ${warehouse.country} at ${warehouse.whatsapp}`}
                    className="text-cyan/70 transition hover:text-cyan"
                  >
                    <MessageCircle className="h-3 w-3" />
                  </a>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={openCart}
              className="relative flex h-10 items-center gap-2 border border-signal/60 bg-signal/10 px-3 text-signal transition hover:bg-signal hover:text-white"
              aria-label={`Open cart, ${count} items`}
            >
              <ShoppingCart key={pulseKey} className={`h-4 w-4 ${pulse > 0 ? "cart-pulse" : ""}`} />
              <span className="font-mono text-[11px] font-bold">
                {String(count).padStart(2, "0")}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setMobile(true)}
              className="grid h-10 w-10 place-items-center border border-white/15 text-white xl:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>

        <MegaMenu
          open={mega}
          onEnter={openMega}
          onLeave={closeMegaSoon}
          onNavigate={() => setMega(false)}
        />
      </div>

      <MobileMenu open={mobile} onClose={() => setMobile(false)} />
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  );
}

function CurrencySwitch() {
  const { currency, setCurrency } = useCurrency();
  return (
    <label className="relative hidden h-10 items-center border border-white/15 px-2.5 sm:flex">
      <span className="sr-only">Currency</span>
      <select
        value={currency}
        onChange={(e) => setCurrency(e.target.value as Currency)}
        aria-label="Display currency"
        className="appearance-none bg-transparent pr-4 font-mono text-[10px] uppercase tracking-[0.16em] text-white/70 focus:outline-none"
      >
        <option value="USD" className="bg-[#0a0e12]">
          USD $
        </option>
        <option value="AUD" className="bg-[#0a0e12]">
          AUD A$
        </option>
      </select>
      <ChevronDown className="pointer-events-none absolute right-2 h-3 w-3 text-white/40" />
    </label>
  );
}

function PartQuickEntry({ className = "" }: { className?: string }) {
  const [value, setValue] = useState("");
  const navigate = useNavigate();

  return (
    <form
      className={`items-center border border-white/15 ${className}`}
      onSubmit={(e) => {
        e.preventDefault();
        const q = value.trim();
        if (!q) return;
        navigate({ to: "/search", search: { q } });
        setValue("");
      }}
    >
      <span className="hidden border-r border-white/10 px-2.5 py-2.5 font-mono text-[9px] uppercase tracking-[0.18em] text-white/40 lg:block">
        Part #
      </span>
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Quick entry"
        aria-label="Part number quick entry"
        className="w-[118px] bg-transparent px-2.5 py-2.5 font-mono text-[11px] text-white placeholder:text-white/30 focus:outline-none"
      />
      <button
        type="submit"
        className="px-2 text-white/50 transition hover:text-cyan"
        aria-label="Search part number"
      >
        <ArrowRight className="h-3.5 w-3.5" />
      </button>
    </form>
  );
}

function MegaMenu({
  open,
  onEnter,
  onLeave,
  onNavigate,
}: {
  open: boolean;
  onEnter: () => void;
  onLeave: () => void;
  onNavigate: () => void;
}) {
  if (!open) return null;
  return (
    <div
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      className="absolute inset-x-0 top-full hidden border-b border-white/10 bg-[#0b1016]/98 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.9)] backdrop-blur-xl xl:block"
    >
      <div className="mx-auto grid max-w-[1440px] gap-10 px-8 py-9 lg:grid-cols-[1.9fr_1fr]">
        <div>
          <div className="mb-5 flex items-center justify-between">
            <TechLabel>Component systems — 13</TechLabel>
            <Link
              to="/new-outboard-parts"
              onClick={onNavigate}
              className="font-mono text-[10px] uppercase tracking-[0.18em] text-cyan"
            >
              View all parts →
            </Link>
          </div>
          <div className="grid grid-cols-3 gap-x-6 gap-y-1">
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                to="/parts/$category"
                params={{ category: cat.slug }}
                onClick={onNavigate}
                className="group flex items-center gap-3 border-b border-white/5 py-2.5 transition hover:border-cyan/30"
              >
                <span className="grid h-7 w-7 shrink-0 place-items-center border border-white/10 text-white/45 transition group-hover:border-cyan/40 group-hover:text-cyan">
                  <CategoryIcon name={cat.icon} className="h-3.5 w-3.5" />
                </span>
                <span className="text-[13px] text-white/75 transition group-hover:text-white">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </div>

        <div className="border-l border-white/10 pl-8">
          <TechLabel>Shop by manufacturer</TechLabel>
          <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2">
            {outboardBrands.map((b) => (
              <Link
                key={b.slug}
                to="/brands/$brand"
                params={{ brand: b.slug }}
                onClick={onNavigate}
                className="py-1 text-[13px] text-white/65 transition hover:text-cyan"
              >
                {b.name}
              </Link>
            ))}
          </div>
          <Link
            to="/new-outboard-parts"
            onClick={onNavigate}
            className="mt-6 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-cyan"
          >
            All manufacturers <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}

function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[70] xl:hidden">
      <div className="absolute inset-0 bg-black/70" onClick={onClose} />
      <div className="absolute inset-y-0 right-0 flex w-[86%] max-w-sm flex-col overflow-y-auto border-l border-white/10 bg-[#0a0e12] p-6">
        <div className="flex items-center justify-between">
          <Logo compact />
          <button type="button" onClick={onClose} aria-label="Close menu" className="text-white/70">
            <X className="h-6 w-6" />
          </button>
        </div>
        <div className="mt-8 space-y-1">
          {nav.map((item) => (
            <Link
              key={item.label}
              to={item.href}
              onClick={onClose}
              className="block border-b border-white/8 py-3 text-sm font-semibold uppercase tracking-[0.1em] text-white/85"
            >
              {item.label}
            </Link>
          ))}
        </div>
        <div className="mt-8">
          <TechLabel>Component systems</TechLabel>
          <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1">
            {categories.map((c) => (
              <Link
                key={c.slug}
                to="/parts/$category"
                params={{ category: c.slug }}
                onClick={onClose}
                className="py-1.5 text-[13px] text-white/60"
              >
                {c.short}
              </Link>
            ))}
          </div>
        </div>
        <div className="mt-8 space-y-2">
          {warehouses.map((warehouse) => (
            <div key={warehouse.id} className="flex gap-2">
              <a href={warehouse.phoneHref} className="btn-signal flex-1">
                <Phone className="h-4 w-4" /> {warehouse.code} {warehouse.phone}
              </a>
              <a
                href={warehouse.whatsappHref}
                target="_blank"
                rel="noreferrer"
                aria-label={`WhatsApp ${warehouse.country} at ${warehouse.whatsapp}`}
                className="btn-ghost px-4"
              >
                <MessageCircle className="h-4 w-4" />
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState("");
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const { format: money } = useCurrency();

  useEffect(() => {
    if (open) {
      setQ("");
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (term.length < 2) return { parts: [], engines: [] };
    return {
      parts: parts
        .filter(
          (p) =>
            p.name.toLowerCase().includes(term) ||
            p.sku.toLowerCase().includes(term) ||
            p.brand.toLowerCase().includes(term),
        )
        .slice(0, 6),
      engines: engines.filter((e) => e.title.toLowerCase().includes(term)).slice(0, 3),
    };
  }, [q]);

  if (!open) return null;

  const submit = () => {
    const term = q.trim();
    if (!term) return;
    onClose();
    navigate({ to: "/search", search: { q: term } });
  };

  return (
    <div className="fixed inset-0 z-[70]">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative mx-auto mt-[10vh] w-[92%] max-w-3xl border border-white/15 bg-[#0b1016] shadow-2xl">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
          className="flex items-center gap-3 border-b border-white/10 px-5 py-4"
        >
          <Search className="h-5 w-5 text-cyan" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by part number, SKU, engine or brand…"
            className="flex-1 bg-transparent text-[15px] text-white placeholder:text-white/35 focus:outline-none"
            aria-label="Search the catalog"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="text-white/50 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </form>

        <div className="max-h-[62vh] overflow-y-auto p-5">
          {q.trim().length < 2 ? (
            <div>
              <TechLabel>Popular technical searches</TechLabel>
              <div className="mt-3 flex flex-wrap gap-2">
                {[
                  "Water pump kit",
                  "Stator",
                  "Propeller",
                  "Gearcase",
                  "Thermostat",
                  "Fuel filter",
                  "Oil pump",
                ].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setQ(t)}
                    className="border border-white/15 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-white/60 transition hover:border-cyan/50 hover:text-cyan"
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {results.parts.length === 0 && results.engines.length === 0 && (
                <p className="py-8 text-center text-sm text-white/50">
                  No catalog match. Try a part number, or request a used part.
                </p>
              )}
              {results.parts.length > 0 && (
                <div>
                  <TechLabel>Parts</TechLabel>
                  <div className="mt-2 divide-y divide-white/8">
                    {results.parts.map((p) => (
                      <Link
                        key={p.id}
                        to="/product/$slug"
                        params={{ slug: p.id }}
                        onClick={onClose}
                        className="flex items-center gap-3 py-2.5"
                      >
                        <img
                          src={p.image}
                          alt=""
                          className="h-12 w-12 shrink-0 object-cover"
                          loading="lazy"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13px] text-white/85">{p.name}</span>
                          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/35">
                            {p.sku}
                          </span>
                        </span>
                        <span className="font-mono text-[12px] text-cyan">{money(p.price)}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
              {results.engines.length > 0 && (
                <div>
                  <TechLabel>Used engines</TechLabel>
                  <div className="mt-2 divide-y divide-white/8">
                    {results.engines.map((e) => (
                      <Link
                        key={e.id}
                        to="/product/$slug"
                        params={{ slug: `engine-${e.slug}` }}
                        onClick={onClose}
                        className="flex items-center gap-3 py-2.5"
                      >
                        <img
                          src={e.images[0]}
                          alt=""
                          className="h-12 w-12 shrink-0 object-cover"
                          loading="lazy"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13px] text-white/85">
                            {e.title}
                          </span>
                          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/35">
                            {e.year} · {e.hp} HP
                          </span>
                        </span>
                        <span className="font-mono text-[12px] text-cyan">{money(e.price)}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
              <button type="button" onClick={submit} className="btn-ghost w-full">
                View all results for “{q.trim()}”
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
