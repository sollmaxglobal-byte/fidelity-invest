import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Check,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { useState } from "react";
import { categories, outboardBrands, storeInfo, warehouses } from "@/data/site";
import { Logo, TechLabel } from "@/components/store/Brand";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  return (
    <section className="relative overflow-hidden border-y border-white/10 bg-[#0c1218]">
      <div className="blueprint-grid-fine absolute inset-0 opacity-40" />
      <div className="relative mx-auto grid max-w-[1440px] gap-8 px-4 py-14 md:grid-cols-[1.1fr_1fr] md:items-center lg:px-8">
        <div>
          <div className="mb-3 flex items-center gap-3">
            <span className="h-px w-8 bg-signal" />
            <TechLabel>Signal channel</TechLabel>
          </div>
          <h2 className="font-display text-[clamp(1.7rem,3vw,2.5rem)] leading-[0.95]">
            Receive discounts.
            <br />
            <span className="text-signal">Join our newsletter.</span>
          </h2>
          <p className="mt-3 max-w-md text-sm text-muted-foreground">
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
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />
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
          <p className="mt-2 flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30">
            {done ? (
              <>
                <Check className="h-3 w-3 text-cyan" /> Signal received — welcome aboard.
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
  return (
    <footer className="relative border-t border-white/10 bg-[#070b0f]">
      <div className="mx-auto max-w-[1440px] px-4 py-14 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-[13px] leading-relaxed text-muted-foreground">
              A family business since {storeInfo.since}. New, used and remanufactured outboard
              parts, used outboards and new Suzuki outboards — shipped worldwide from our Australia
              and United States warehouses.
            </p>
            <div className="mt-5 space-y-2 text-[12.5px] text-white/60">
              <a href={storeInfo.phoneHref} className="flex items-center gap-2 hover:text-cyan">
                <Phone className="h-3.5 w-3.5 text-cyan/70" /> {storeInfo.phone}
              </a>
              <a
                href={`mailto:${storeInfo.email}`}
                className="flex items-center gap-2 break-all hover:text-cyan"
              >
                <Mail className="h-3.5 w-3.5 shrink-0 text-cyan/70" /> {storeInfo.email}
              </a>
              {warehouses.map((warehouse) => (
                <div key={warehouse.id} className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan/70" />
                  <span>
                    <span className="block font-mono text-[9px] uppercase tracking-[0.14em] text-white/35">
                      {warehouse.country}
                    </span>
                    <span className="block leading-relaxed">{warehouse.address}</span>
                    <a
                      href={warehouse.whatsappHref}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 inline-flex items-center gap-1.5 text-cyan/80 transition hover:text-cyan"
                    >
                      <MessageCircle className="h-3 w-3" /> WhatsApp {warehouse.whatsapp}
                    </a>
                  </span>
                </div>
              ))}
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/35">
                {storeInfo.hours}
              </p>
            </div>
          </div>

          <div>
            <TechLabel>Component systems</TechLabel>
            <ul className="mt-4 space-y-1.5">
              {categories.slice(0, 7).map((c) => (
                <li key={c.slug}>
                  <Link
                    to="/parts/$category"
                    params={{ category: c.slug }}
                    className="text-[13px] text-white/60 hover:text-cyan"
                  >
                    {c.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/new-outboard-parts" className="text-[13px] text-gold hover:text-cyan">
                  View all systems →
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <TechLabel>Manufacturers</TechLabel>
            <ul className="mt-4 space-y-1.5">
              {outboardBrands.map((b) => (
                <li key={b.slug}>
                  <Link
                    to="/brands/$brand"
                    params={{ brand: b.slug }}
                    className="text-[13px] text-white/60 hover:text-gold"
                  >
                    {b.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <TechLabel>Support</TechLabel>
            <ul className="mt-4 space-y-1.5">
              {[
                ["Used outboard engines", "/used-outboard-engines"],
                ["Used parts request", "/used-outboard-parts-request"],
                ["Sterndrive & inboard", "/sterndrive-inboard-engine-parts"],
                ["New Suzuki outboards", "/new-outboard-motors"],
                ["Determining your year", "/year-guide"],
                ["FAQ & shipping", "/faq"],
                ["The Outboard Blog", "/blog"],
                ["Contact us", "/contact"],
              ].map(([label, href]) => (
                <li key={href}>
                  <Link to={href} className="text-[13px] text-white/60 hover:text-gold">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-6 md:flex-row md:items-center md:justify-between">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/35">
            © 2026 Marine Parts Warehouse · All rights reserved
          </p>
          <div className="flex flex-wrap items-center gap-4 font-mono text-[9px] uppercase tracking-[0.16em] text-white/30">
            <span className="flex items-center gap-1.5">
              <Truck className="h-3.5 w-3.5" /> UPS · FedEx · USPS
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5" /> Secure checkout
            </span>
            <span className="border border-white/15 px-2 py-1">VISA</span>
            <span className="border border-white/15 px-2 py-1">MC</span>
            <span className="border border-white/15 px-2 py-1">AMEX</span>
            <Link to="/admin" className="hover:text-white">
              Admin
            </Link>
            <a
              href="https://www.obparts.com/sitemap.php"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 hover:text-white"
            >
              Sitemap <ArrowUpRight className="h-3 w-3" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
