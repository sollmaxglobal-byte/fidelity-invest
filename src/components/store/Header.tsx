import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  ChevronDown,
  Mail,
  Menu,
  MessageCircle,
  Phone,
  Search,
  ShoppingCart,
  Truck,
  X,
} from "lucide-react";
import { categories, outboardBrands, storeInfo, warehouses } from "@/data/site";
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
      <div className="border-b border-white/10 bg-[#16324f] text-white/80">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-x-4 gap-y-1 px-4 py-1.5 text-[10.5px] lg:px-8 lg:text-[11px]">
          <span className="flex items-center gap-1.5">
            <Truck className="h-3.5 w-3.5 shrink-0 text-white/60" />
            <span className="hidden sm:inline">
              Worldwide shipping · USA &amp; Australia warehouses
            </span>
            <span className="sm:hidden">USA &amp; Australia warehouses</span>
          </span>
          <div className="ml-auto flex flex-wrap items-center gap-x-3 gap-y-1">
            {warehouses.map((warehouse) => (
              <span key={warehouse.id} className="flex items-center gap-1.5">
                <span aria-hidden>{warehouse.flag}</span>
                <a
                  href={warehouse.phoneHref}
                  title={`Call the ${warehouse.country} warehouse`}
                  className="font-mono tracking-[0.02em] transition hover:text-white"
                >
                  {warehouse.phone}
                </a>
                <a
                  href={warehouse.whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`WhatsApp the ${warehouse.country} warehouse at ${warehouse.whatsapp}`}
                  title={`WhatsApp ${warehouse.country}: ${warehouse.whatsapp}`}
                  className="flex items-center gap-1 text-[#8ee6a9] transition hover:text-white"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span className="hidden lg:inline">WhatsApp</span>
                </a>
              </span>
            ))}
            <a
              href={`mailto:${storeInfo.email}`}
              className="hidden items-center gap-1.5 transition hover:text-white sm:flex"
            >
              <Mail className="h-3 w-3" /> Email
            </a>
          </div>
        </div>
      </div>

      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-[68px] max-w-[1440px] items-center gap-2 px-3 sm:px-4 lg:gap-6 lg:px-8">
          <Link to="/" className="shrink-0" aria-label="Outboard Motors & Boat Parts home">
            <Logo />
          </Link>

          <PartQuickEntry className="ml-2 hidden flex-1 md:flex" />

          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            <CurrencySwitch className="hidden md:flex" />
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-cyan/50 hover:text-cyan sm:h-10 sm:w-10 md:hidden"
              aria-label="Search catalog"
            >
              <Search className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={openCart}
              className="relative flex h-9 items-center gap-1.5 rounded-lg bg-primary px-2.5 font-semibold text-primary-foreground transition hover:bg-primary/90 sm:h-10 sm:px-3"
              aria-label={`Open cart, ${count} items`}
            >
              <ShoppingCart key={pulseKey} className={`h-4 w-4 ${pulse > 0 ? "cart-pulse" : ""}`} />
              <span className="text-[12px] font-bold">{String(count).padStart(2, "0")}</span>
            </button>
            <button
              type="button"
              onClick={() => setMobile(true)}
              className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-700 sm:h-10 sm:w-10 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      <div className="relative hidden bg-[#16324f] lg:block">
        <div className="mx-auto flex max-w-[1440px] items-center gap-1 px-4 lg:px-8">
          {nav.map((item) =>
            item.mega ? (
              <div key={item.label} onMouseEnter={openMega} onMouseLeave={closeMegaSoon}>
                <button
                  type="button"
                  aria-expanded={mega}
                  onClick={() => setMega((v) => !v)}
                  className="flex items-center gap-1.5 px-3 py-3 text-[12.5px] font-medium text-white/85 transition hover:bg-white/10 hover:text-white"
                >
                  {item.label}
                  <ChevronDown className={`h-3.5 w-3.5 transition ${mega ? "rotate-180" : ""}`} />
                </button>
              </div>
            ) : (
              <Link
                key={item.label}
                to={item.href}
                className="px-3 py-3 text-[12.5px] font-medium text-white/85 transition hover:bg-white/10 hover:text-white"
                activeProps={{ className: "bg-white/10 text-white" }}
              >
                {item.label}
              </Link>
            ),
          )}
          <Link
            to="/product-request"
            className="ml-auto flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-[12px] font-semibold text-primary-foreground"
          >
            Request a Quote <ArrowRight className="h-3.5 w-3.5" />
          </Link>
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

function CurrencySwitch({ className = "" }: { className?: string }) {
  const { currency, setCurrency } = useCurrency();
  return (
    <label
      title="Display currency"
      className={`relative flex h-9 shrink-0 items-center rounded-lg border border-slate-200 bg-white px-1.5 text-slate-600 transition hover:border-cyan/50 sm:h-10 sm:px-2 ${className}`}
    >
      <span className="sr-only">Currency</span>
      <select
        value={currency}
        onChange={(e) => setCurrency(e.target.value as Currency)}
        aria-label="Display currency"
        className="appearance-none bg-transparent pr-3.5 text-[10px] font-semibold uppercase tracking-[0.04em] text-slate-600 focus:outline-none sm:text-[11px]"
      >
        <option value="USD" className="bg-white text-slate-900">
          USD $
        </option>
        <option value="AUD" className="bg-white text-slate-900">
          AUD A$
        </option>
      </select>
      <ChevronDown className="pointer-events-none absolute right-1 h-3 w-3 text-slate-400" />
    </label>
  );
}

function PartQuickEntry({ className = "" }: { className?: string }) {
  const [value, setValue] = useState("");
  const navigate = useNavigate();

  return (
    <form
      className={`h-10 items-center overflow-hidden rounded-lg border border-slate-200 bg-white ${className}`}
      onSubmit={(e) => {
        e.preventDefault();
        const q = value.trim();
        if (!q) return;
        navigate({ to: "/search", search: { q, hp: "", brand: "" } });
        setValue("");
      }}
    >
      <Search className="ml-3 h-4 w-4 shrink-0 text-slate-400" />
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Search motors, parts, OEM number, brand…"
        aria-label="Search motors, parts, OEM number or brand"
        className="min-w-0 flex-1 bg-transparent px-2.5 text-[13px] text-slate-800 placeholder:text-slate-400 focus:outline-none"
      />
      <button
        type="submit"
        className="h-full shrink-0 bg-primary px-4 text-[12px] font-semibold text-primary-foreground transition hover:bg-primary/90"
      >
        Search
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
      className="absolute inset-x-0 top-full z-50 hidden border-b border-slate-200 bg-white shadow-xl lg:block"
    >
      <div className="mx-auto grid max-w-[1440px] gap-10 px-8 py-8 lg:grid-cols-[1.9fr_1fr]">
        <div>
          <div className="mb-4 flex items-center justify-between">
            <TechLabel>Component systems</TechLabel>
            <Link
              to="/new-outboard-parts"
              onClick={onNavigate}
              className="text-[12px] font-semibold text-cyan"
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
                className="group flex items-center gap-3 border-b border-slate-100 py-2.5"
              >
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded bg-slate-50 text-slate-500 transition group-hover:bg-cyan/10 group-hover:text-cyan">
                  <CategoryIcon name={cat.icon} className="h-3.5 w-3.5" />
                </span>
                <span className="text-[13px] text-slate-600 transition group-hover:text-cyan">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </div>

        <div className="border-l border-slate-200 pl-8">
          <TechLabel>Shop by manufacturer</TechLabel>
          <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2">
            {outboardBrands.map((b) => (
              <Link
                key={b.slug}
                to="/brands/$brand"
                params={{ brand: b.slug }}
                onClick={onNavigate}
                className="py-1 text-[13px] text-slate-600 transition hover:text-cyan"
              >
                {b.name}
              </Link>
            ))}
          </div>
          <Link
            to="/new-outboard-parts"
            onClick={onNavigate}
            className="mt-6 inline-flex items-center gap-2 text-[12px] font-semibold text-cyan"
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
    <div className="fixed inset-0 z-[70] lg:hidden">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
      <div className="absolute inset-y-0 right-0 flex w-[86%] max-w-sm flex-col overflow-y-auto bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <Logo compact />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="text-slate-500"
          >
            <X className="h-6 w-6" />
          </button>
        </div>
        <div className="mt-5 flex items-center justify-between border-b border-slate-100 pb-4">
          <TechLabel>Currency</TechLabel>
          <CurrencySwitch />
        </div>
        <div className="mt-5 space-y-1">
          {nav.map((item) => (
            <Link
              key={item.label}
              to={item.href}
              onClick={onClose}
              className="block border-b border-slate-100 py-3 text-[14px] font-medium text-slate-700"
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
                className="py-1.5 text-[13px] text-slate-600"
              >
                {c.short}
              </Link>
            ))}
          </div>
        </div>
        <div className="mt-6 space-y-2">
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
    navigate({ to: "/search", search: { q: term, hp: "", brand: "" } });
  };

  return (
    <div className="fixed inset-0 z-[70]">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative mx-auto mt-[10vh] w-[92%] max-w-3xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
          className="flex items-center gap-3 border-b border-slate-200 px-5 py-4"
        >
          <Search className="h-5 w-5 text-cyan" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by part number, SKU, engine or brand…"
            className="flex-1 bg-transparent text-[15px] text-slate-800 placeholder:text-slate-400 focus:outline-none"
            aria-label="Search the catalog"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="text-slate-400 hover:text-slate-700"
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
                    className="rounded-full border border-slate-200 px-3 py-1.5 text-[11px] font-medium text-slate-600 transition hover:border-cyan/50 hover:text-cyan"
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {results.parts.length === 0 && results.engines.length === 0 && (
                <p className="py-8 text-center text-sm text-slate-500">
                  No catalog match. Try a part number, or request a used part.
                </p>
              )}
              {results.parts.length > 0 && (
                <div>
                  <TechLabel>Parts</TechLabel>
                  <div className="mt-2 divide-y divide-slate-100">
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
                          className="h-12 w-12 shrink-0 rounded object-cover"
                          loading="lazy"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13px] text-slate-700">
                            {p.name}
                          </span>
                          <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-slate-400">
                            {p.sku}
                          </span>
                        </span>
                        <span className="text-[12px] font-semibold text-slate-900">
                          {money(p.price)}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
              {results.engines.length > 0 && (
                <div>
                  <TechLabel>Used engines</TechLabel>
                  <div className="mt-2 divide-y divide-slate-100">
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
                          className="h-12 w-12 shrink-0 rounded object-cover"
                          loading="lazy"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13px] text-slate-700">
                            {e.title}
                          </span>
                          <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-slate-400">
                            {e.year} · {e.hp} HP
                          </span>
                        </span>
                        <span className="text-[12px] font-semibold text-slate-900">
                          {money(e.price)}
                        </span>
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
