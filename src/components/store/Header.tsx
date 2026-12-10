import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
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
import { brands, categories, storeInfo, warehouses } from "@/data/site";
import { catalog, categoryCount, subcategoriesFor } from "@/data/catalog";
import { useCart } from "@/lib/store";
import { useCurrency, type Currency } from "@/lib/currency";
import { CategoryIcon, Logo, TechLabel } from "@/components/store/Brand";
import { SearchOverlay } from "@/components/store/SearchOverlay";

const nav: { label: string; href: string; mega?: boolean; compact?: boolean }[] = [
  { label: "Shop Parts", href: "/new-outboard-parts", mega: true },
  { label: "Boats", href: "/boats" },
  { label: "Boat Parts", href: "/boat-parts" },
  { label: "Used Outboards", href: "/used-outboard-engines" },
  { label: "New Outboards", href: "/new-outboards" },
  { label: "Sterndrive", href: "/sterndrive-inboard-engine-parts" },
  { label: "Parts Request", href: "/used-outboard-parts-request" },
  { label: "Product Request", href: "/product-request" },
  { label: "Blog", href: "/blog", compact: true },
  { label: "Contact", href: "/contact", compact: true },
];

const brandCount = (names: string[]) =>
  catalog.reduce((total, part) => total + (names.includes(part.brand) ? 1 : 0), 0);

export function SiteHeader() {
  const [mega, setMega] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [search, setSearch] = useState(false);
  const { count, openCart, pulse } = useCart();
  const [pulseKey, setPulseKey] = useState(0);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setPulseKey((k) => k + 1);
  }, [pulse]);

  useEffect(() => {
    if (!mega && !mobile) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMega(false);
        setMobile(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mega, mobile]);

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
              <span key={warehouse.id} className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span aria-hidden>{warehouse.flag}</span>
                <a
                  href={warehouse.phoneHref}
                  title={`Call the ${warehouse.country} warehouse at ${warehouse.phone}`}
                  className="flex items-center gap-1 font-mono tracking-[0.02em] transition hover:text-white"
                >
                  <Phone className="h-3 w-3 shrink-0 text-white/60" />
                  <span className="sr-only">Call </span>
                  {warehouse.phone}
                </a>
                <a
                  href={warehouse.whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  title={`WhatsApp ${warehouse.country} at ${warehouse.whatsapp}`}
                  className="flex items-center gap-1 font-mono tracking-[0.02em] text-[#8ee6a9] transition hover:text-white"
                >
                  <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                  <span className="sr-only">WhatsApp </span>
                  {warehouse.whatsapp}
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
        <div className="mx-auto flex h-[68px] max-w-[1440px] items-center gap-2 px-3 sm:px-4 lg:gap-4 lg:px-8">
          <Link to="/" className="shrink-0" aria-label="Outboard Motors & Boat Parts home">
            <Logo />
          </Link>

          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearch(true)}
              className="flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 text-slate-600 transition hover:border-cyan/50 hover:text-slate-900 sm:h-10 sm:px-3"
              aria-label="Search every product on the site"
            >
              <Search className="h-4 w-4" />
              <span className="hidden text-[11px] font-semibold uppercase tracking-[0.08em] sm:inline">
                Search
              </span>
            </button>
            <CurrencySwitch />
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
                className={`px-3 py-3 text-[12.5px] font-medium text-white/85 transition hover:bg-white/10 hover:text-white ${item.compact ? "hidden xl:block" : ""}`}
                activeProps={{
                  className: `bg-white/10 text-white ${item.compact ? "hidden xl:block" : ""}`,
                }}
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

      <MobileMenu open={mobile} onClose={() => setMobile(false)} onSearch={() => setSearch(true)} />
      <SearchOverlay open={search} onClose={() => setSearch(false)} />
    </header>
  );
}

function CurrencySwitch({ className = "" }: { className?: string }) {
  const { currency, setCurrency } = useCurrency();
  return (
    <label
      title="Display currency"
      className={`relative flex h-9 shrink-0 items-center rounded-lg border border-slate-200 bg-white pl-1.5 pr-0.5 text-slate-600 transition hover:border-cyan/50 sm:h-10 sm:pl-2 sm:pr-1 ${className}`}
    >
      <span className="sr-only">Currency</span>
      <select
        value={currency}
        onChange={(e) => setCurrency(e.target.value as Currency)}
        aria-label="Display currency"
        className="appearance-none bg-transparent pr-3 text-[10px] font-semibold uppercase tracking-[0.04em] text-slate-600 focus:outline-none sm:pr-4 sm:text-[11px]"
      >
        <option value="USD" className="bg-white text-slate-900">
          USD
        </option>
        <option value="AUD" className="bg-white text-slate-900">
          AUD
        </option>
      </select>
      <ChevronDown className="pointer-events-none absolute right-1 h-3 w-3 text-slate-400" />
    </label>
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
      className="absolute inset-x-0 top-full z-50 hidden border-b border-slate-200 bg-[#16324f] shadow-xl lg:block"
    >
      <div className="mx-auto grid max-h-[74vh] max-w-[1440px] gap-8 overflow-y-auto px-8 py-6 lg:grid-cols-[2.3fr_1fr]">
        <div>
          <div className="mb-4 flex items-center justify-between">
            <TechLabel className="text-white/40">All categories · {categories.length}</TechLabel>
            <Link
              to="/new-outboard-parts"
              onClick={onNavigate}
              className="text-[12px] font-semibold text-cyan"
            >
              View all parts →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-4 xl:grid-cols-3">
            {categories.map((cat) => {
              const subs = subcategoriesFor(cat.slug).filter((sub) => sub.slug !== "other");
              return (
                <div key={cat.slug}>
                  <Link
                    to="/parts/$category"
                    params={{ category: cat.slug }}
                    onClick={onNavigate}
                    className="group flex items-center gap-2 border-b border-white/10 pb-1.5"
                  >
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded bg-white/5 text-white/50 transition group-hover:bg-cyan/15 group-hover:text-cyan">
                      <CategoryIcon name={cat.icon} className="h-3 w-3" />
                    </span>
                    <span className="text-[12px] font-medium text-white/85 transition group-hover:text-white">
                      {cat.name}
                    </span>
                    <span className="ml-auto font-mono text-[9px] text-white/35">
                      {categoryCount(cat.slug)}
                    </span>
                  </Link>
                  <div className="mt-1 space-y-0.5">
                    {subs.map((sub) => (
                      <Link
                        key={sub.slug}
                        to="/parts/$category"
                        params={{ category: cat.slug }}
                        search={{ sub: sub.slug }}
                        onClick={onNavigate}
                        className="block text-[10.5px] leading-tight text-white/50 transition hover:text-cyan"
                      >
                        {sub.label}
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="border-l border-white/10 pl-8">
          <TechLabel className="text-white/40">All brands</TechLabel>
          <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5">
            {brands.map((brand) => (
              <Link
                key={brand.slug}
                to="/brands/$brand"
                params={{ brand: brand.slug }}
                onClick={onNavigate}
                className="flex items-center justify-between gap-2 text-[12.5px] text-white/75 transition hover:text-cyan"
              >
                <span className="truncate">{brand.name}</span>
                <span className="font-mono text-[9px] text-white/35">
                  {brandCount(brand.match)}
                </span>
              </Link>
            ))}
          </div>
          <Link
            to="/new-outboard-parts"
            onClick={onNavigate}
            className="mt-5 inline-flex items-center gap-2 text-[12px] font-semibold text-cyan"
          >
            All manufacturers <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}

function MobileMenu({
  open,
  onClose,
  onSearch,
}: {
  open: boolean;
  onClose: () => void;
  onSearch: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[70] lg:hidden">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
      <div className="absolute inset-y-0 right-0 flex w-[88%] max-w-sm flex-col overflow-y-auto bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between gap-3">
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

        <button
          type="button"
          onClick={() => {
            onClose();
            onSearch();
          }}
          className="mt-6 flex h-11 items-center gap-2 rounded-lg border border-slate-200 px-3 text-[13px] text-slate-500"
        >
          <Search className="h-4 w-4" /> Search every product…
        </button>

        <div className="mt-6 space-y-1">
          {nav
            .filter((item) => !item.mega)
            .map((item) => (
              <Link
                key={item.label}
                to={item.href}
                onClick={onClose}
                className="block border-b border-slate-100 py-2.5 text-[14px] font-medium text-slate-700"
              >
                {item.label}
              </Link>
            ))}
        </div>

        <div className="mt-7">
          <TechLabel>All categories</TechLabel>
          <div className="mt-3 space-y-3">
            {categories.map((category) => (
              <div key={category.slug}>
                <Link
                  to="/parts/$category"
                  params={{ category: category.slug }}
                  onClick={onClose}
                  className="block text-[13.5px] font-medium text-slate-800"
                >
                  {category.name}
                </Link>
                <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
                  {subcategoriesFor(category.slug)
                    .filter((sub) => sub.slug !== "other")
                    .slice(0, 4)
                    .map((sub) => (
                      <Link
                        key={sub.slug}
                        to="/parts/$category"
                        params={{ category: category.slug }}
                        search={{ sub: sub.slug }}
                        onClick={onClose}
                        className="text-[11px] text-slate-500"
                      >
                        {sub.label}
                      </Link>
                    ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-7">
          <TechLabel>All brands</TechLabel>
          <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5">
            {brands.map((brand) => (
              <Link
                key={brand.slug}
                to="/brands/$brand"
                params={{ brand: brand.slug }}
                onClick={onClose}
                className="text-[12.5px] text-slate-600"
              >
                {brand.name}
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-7 space-y-2">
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
