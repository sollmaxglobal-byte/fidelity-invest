import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, Mail, MapPin, MessageCircle, ShieldCheck, Truck } from "lucide-react";
import { useState } from "react";
import { categories, outboardBrands, storeInfo } from "@/data/site";
import { PhoneChannels } from "@/components/store/PhoneChannels";
import { useSiteSettings, useWarehouses } from "@/lib/site-content";
import { Logo, TechLabel } from "@/components/store/Brand";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  return (
    <section className="border-y border-slate-200 bg-slate-100">
      <div className="relative mx-auto grid max-w-[1440px] gap-8 px-4 py-12 md:grid-cols-[1.1fr_1fr] md:items-center lg:px-8">
        <div>
          <div className="mb-3 flex items-center gap-3">
            <span className="h-px w-8 bg-cyan/60" />
            <TechLabel>Newsletter</TechLabel>
          </div>
          <h2 className="font-display text-[clamp(1.5rem,2.6vw,2.1rem)] leading-tight">
            Receive discounts. Join our newsletter.
          </h2>
          <p className="mt-3 max-w-md text-sm text-slate-600">
            The latest updates on new products, restocked inventory and upcoming sales — straight
            from the warehouse.
          </p>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!email.trim()) return;
            setDone(true);
            setEmail("");
          }}
          className="w-full"
        >
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="relative flex-1">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                aria-label="Email address"
                className="field pl-10"
              />
            </label>
            <button type="submit" className="btn-signal shrink-0">
              Subscribe
            </button>
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-500">
            {done ? (
              <>
                <Check className="h-3 w-3 text-cyan" /> Thanks — you&apos;re subscribed.
              </>
            ) : (
              <>
                <ShieldCheck className="h-3 w-3" /> No spam. Unsubscribe anytime.
              </>
            )}
          </p>
        </form>
      </div>
    </section>
  );
}

export function SiteFooter() {
  const settings = useSiteSettings();
  const warehouses = useWarehouses();
  const email = settings.contact_email || storeInfo.email;
  const hours = settings.hours || storeInfo.hours;
  const storeName = settings.store_name || storeInfo.name;

  return (
    <footer className="relative bg-[#1d3557] text-white/70">
      <div className="mx-auto max-w-[1440px] px-4 py-14 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
          <div>
            <div className="[&_span.text-foreground]:text-white [&_.text-muted-foreground]:text-white/60">
              <Logo onDark />
            </div>
            <p className="mt-4 max-w-xs text-[13px] leading-relaxed text-white/65">
              A family business since {storeInfo.since}. New, used and remanufactured outboard
              parts, used outboards and new outboard motors — shipped worldwide from our Australia
              and United States warehouses.
            </p>
            <div className="mt-5 space-y-2 text-[12.5px] text-white/65">
              <PhoneChannels textClassName="text-white/70" />
              <a
                href={`mailto:${email}`}
                className="flex items-center gap-2 break-all hover:text-white"
              >
                <Mail className="h-3.5 w-3.5 shrink-0 text-white/50" /> {email}
              </a>
              {warehouses.map((warehouse) => (
                <div key={warehouse.id} className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-white/50" />
                  <span>
                    <span className="block text-[10px] uppercase tracking-[0.08em] text-white/45">
                      {warehouse.country}
                    </span>
                    <span className="block leading-relaxed">{warehouse.address}</span>
                    <a
                      href={warehouse.whatsappHref}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 inline-flex items-center gap-1.5 text-white/70 transition hover:text-white"
                    >
                      <MessageCircle className="h-3 w-3" /> WhatsApp {warehouse.whatsapp}
                    </a>
                  </span>
                </div>
              ))}
              <p className="text-[11px] uppercase tracking-[0.06em] text-white/45">{hours}</p>
            </div>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white">
              Component systems
            </p>
            <ul className="mt-4 space-y-1.5">
              {categories.slice(0, 7).map((c) => (
                <li key={c.slug}>
                  <Link
                    to="/parts/$category"
                    params={{ category: c.slug }}
                    className="text-[13px] text-white/65 hover:text-white"
                  >
                    {c.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/new-outboard-parts" className="text-[13px] font-medium text-primary">
                  View all systems →
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white">
              Manufacturers
            </p>
            <ul className="mt-4 space-y-1.5">
              {outboardBrands.map((b) => (
                <li key={b.slug}>
                  <Link
                    to="/brands/$brand"
                    params={{ brand: b.slug }}
                    className="text-[13px] text-white/65 hover:text-white"
                  >
                    {b.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white">
              Support
            </p>
            <ul className="mt-4 space-y-1.5">
              {[
                ["New outboard motors", "/new-outboards"],
                ["Used outboard engines", "/used-outboard-engines"],
                ["Used parts request", "/used-outboard-parts-request"],
                ["Product request", "/product-request"],
                ["Sterndrive & inboard", "/sterndrive-inboard-engine-parts"],
                ["Suzuki parts", "/brands/suzuki"],
                ["Determining your year", "/year-guide"],
                ["FAQ & shipping", "/faq"],
                ["The Outboard Blog", "/blog"],
                ["Contact us", "/contact"],
              ].map(([label, href]) => (
                <li key={href}>
                  <Link to={href} className="text-[13px] text-white/65 hover:text-white">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 grid gap-3 border-t border-white/15 pt-8 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "Shipping & Delivery",
              hash: "shipping",
              copy: "UPS, FedEx & USPS — worldwide freight",
            },
            {
              label: "Returns & Refunds",
              hash: "returns",
              copy: "30-day returns · 10% restocking fee",
            },
            {
              label: "Warranty",
              hash: "warranty",
              copy: "1-year remanufactured · 3-year new lower units",
            },
            {
              label: "Privacy & Terms",
              hash: "privacy",
              copy: "How we handle your data and orders",
            },
          ].map((item) => (
            <Link
              key={item.hash}
              to="/policies"
              hash={item.hash}
              className="group border border-white/15 px-4 py-3 transition hover:border-white/35 hover:bg-white/5"
            >
              <span className="flex items-center justify-between gap-2 text-[12.5px] font-semibold text-white">
                {item.label}
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-white/50 transition group-hover:translate-x-0.5 group-hover:text-white" />
              </span>
              <span className="mt-1 block text-[11px] leading-relaxed text-white/55">
                {item.copy}
              </span>
            </Link>
          ))}
        </div>

        <div className="mt-8 flex flex-col gap-4 border-t border-white/15 pt-6 md:flex-row md:items-center md:justify-between">
          <p className="text-[11px] text-white/50">© 2026 {storeName} · All rights reserved</p>
          <div className="flex flex-wrap items-center gap-4 text-[10px] uppercase tracking-[0.06em] text-white/50">
            <span className="flex items-center gap-1.5">
              <Truck className="h-3.5 w-3.5" /> UPS · FedEx · USPS
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5" /> Secure checkout
            </span>
            <span className="rounded border border-white/25 px-2 py-1">VISA</span>
            <span className="rounded border border-white/25 px-2 py-1">MC</span>
            <span className="rounded border border-white/25 px-2 py-1">AMEX</span>
            <Link to="/sitemap" className="hover:text-white">
              Sitemap
            </Link>
            <Link to="/policies" className="hover:text-white">
              Policies
            </Link>
            <Link to="/contact" className="hover:text-white">
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
