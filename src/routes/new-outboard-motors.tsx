import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, ChevronDown, Check } from "lucide-react";
import { suzukiFaqs, suzukiRanges, suzukiSteps } from "@/data/site";
import { PageHero } from "@/components/store/PageParts";
import { PhoneChannels } from "@/components/store/PhoneChannels";

export const Route = createFileRoute("/new-outboard-motors")({
  head: () => ({
    meta: [
      { title: "New Suzuki Outboard Motors — Authorized Dealer | Outboard Motors & Boat Parts" },
      {
        name: "description",
        content:
          "Shop new Suzuki four-stroke outboard motors. Portables shipped nationwide, larger repowers built and installed by our Scottsville, Kentucky team.",
      },
    ],
  }),
  component: SuzukiPage,
});

function SuzukiPage() {
  return (
    <div>
      <PageHero
        kicker="Authorized Suzuki outboard dealer"
        title={
          <>
            New Suzuki
            <br />
            outboard motors
          </>
        }
        copy="Shop new Suzuki four-stroke portables online, or build a complete repower package with our team in Scottsville, Kentucky. Professional installation, Suzuki warranty support and trade-in options."
        breadcrumbs={[{ label: "New Suzuki Outboards" }]}
        image="https://cdn11.bigcommerce.com/s-twxpu5v/images/stencil/original/image-manager/df175-transparent.png?t=1789406886"
      >
        <div className="flex flex-wrap gap-3">
          <a href="#ranges" className="btn-signal">
            Shop by horsepower
          </a>
          <Link to="/contact" className="btn-ghost">
            Build a repower
          </Link>
        </div>
      </PageHero>

      <section className="mx-auto max-w-[1440px] px-4 py-12 lg:px-8 lg:py-16">
        <div className="mb-6">
          <span className="tech-label">Purchase paths</span>
          <h2 className="mt-2 font-display text-[clamp(1.7rem,3vw,2.4rem)]">
            Two ways to buy a new Suzuki
          </h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="border border-white/10 bg-[#0c1218] p-6">
            <span className="tech-label">Portable Suzuki · 2.5–30 HP</span>
            <h3 className="mt-2 font-display text-2xl">Buy online</h3>
            <p className="mt-3 text-[13px] leading-relaxed text-white/50">
              Portable four-stroke outboards for tenders, inflatables and small boats. Nationwide
              shipping available.
            </p>
            <Link
              to="/parts/$category"
              params={{ category: "propellers-hub-kits" }}
              className="btn-signal mt-5"
            >
              Shop portable outboards
            </Link>
          </div>
          <div className="border border-white/10 bg-[#0c1218] p-6">
            <span className="tech-label">Installed repowers · 40 HP & up</span>
            <h3 className="mt-2 font-display text-2xl">Choose your horsepower</h3>
            <p className="mt-3 text-[13px] leading-relaxed text-white/50">
              Engine, rigging and installation package handled by our dealership team. Trade-in
              options available.
            </p>
            <a href="#ranges" className="btn-ghost mt-5">
              Explore repowers
            </a>
          </div>
        </div>
      </section>

      <section id="ranges" className="border-y border-white/10 bg-[#0c1218]">
        <div className="mx-auto max-w-[1440px] px-4 py-12 lg:px-8 lg:py-16">
          <div className="mb-6">
            <span className="tech-label">Model ranges</span>
            <h2 className="mt-2 font-display text-[clamp(1.7rem,3vw,2.4rem)]">
              Shop Suzuki by horsepower
            </h2>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {suzukiRanges.map((range) => (
              <article
                key={range.name}
                className="group flex flex-col border border-white/10 bg-[#0a0e12] transition hover:border-cyan/40"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-white/[0.02]">
                  <img
                    src={range.image}
                    alt={range.name}
                    loading="lazy"
                    className="h-full w-full object-contain p-4 transition duration-700 group-hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 border border-cyan/40 bg-background/70 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.16em] text-cyan">
                    {range.hp} HP
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <h3 className="font-display text-lg leading-tight">{range.name}</h3>
                  <p className="mt-2 flex-1 text-[12.5px] leading-relaxed text-white/50">
                    {range.copy}
                  </p>
                  <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.14em] text-white/30">
                    {range.note}
                  </p>
                  <a
                    href="#configure"
                    className="mt-4 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-cyan"
                  >
                    Build your repower{" "}
                    <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 py-12 lg:px-8 lg:py-16">
        <div className="mb-6">
          <span className="tech-label">Repower sequence</span>
          <h2 className="mt-2 font-display text-[clamp(1.7rem,3vw,2.4rem)]">
            Not sure which Suzuki you need?
          </h2>
          <p className="mt-3 max-w-xl text-[13.5px] text-white/50">
            Horsepower, shaft length, steering, controls and propeller choice all matter. Here is
            how our repower process works.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {suzukiSteps.map((step) => (
            <div key={step.n} className="border border-white/10 bg-[#0c1218] p-5">
              <span className="font-display text-3xl text-signal/80">{step.n}</span>
              <h3 className="mt-3 font-display text-base leading-tight">{step.title}</h3>
              <p className="mt-2 text-[12.5px] leading-relaxed text-white/50">{step.copy}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-white/10 bg-[#0c1218]">
        <div className="mx-auto max-w-[1440px] px-4 py-12 lg:px-8 lg:py-16">
          <div className="mb-6">
            <span className="tech-label">Dealer support</span>
            <h2 className="mt-2 font-display text-[clamp(1.7rem,3vw,2.4rem)]">
              Why buy a Suzuki from us?
            </h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Authorized Suzuki Dealer", "Dealership support before and after your purchase."],
              [
                "Professional Installation",
                "Our Scottsville team can install and rig larger Suzuki outboards.",
              ],
              ["Suzuki Warranty Support", "Support for your Suzuki warranty questions and needs."],
              [
                "Trade-Ins Welcome",
                "Ask about trading in your current engine toward a new Suzuki.",
              ],
            ].map(([title, copy]) => (
              <div key={title} className="border border-white/10 p-5">
                <Check className="h-4 w-4 text-cyan" />
                <h3 className="mt-3 font-display text-base leading-tight">{title}</h3>
                <p className="mt-2 text-[12.5px] leading-relaxed text-white/50">{copy}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="configure" className="mx-auto max-w-[1440px] px-4 py-12 lg:px-8 lg:py-16">
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <span className="tech-label">Repower inquiry</span>
            <h2 className="mt-2 font-display text-[clamp(1.7rem,3vw,2.4rem)] leading-tight">
              Your current engine may have trade-in value
            </h2>
            <p className="mt-3 text-[13.5px] leading-relaxed text-white/50">
              Share information and photos of your current outboard so we can review its possible
              trade-in value with your new Suzuki package.
            </p>
            <Link to="/contact" className="btn-signal mt-5">
              Start a repower inquiry
            </Link>
            <div className="mt-4">
              <PhoneChannels textClassName="text-[10px] uppercase tracking-[0.14em]" />
              <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-white/35">
                Mon–Fri 9–4 CT
              </p>
            </div>
          </div>

          <div className="border border-white/10 bg-[#0c1218] p-5">
            <span className="tech-label">New Suzuki FAQ</span>
            <div className="mt-3 divide-y divide-white/8">
              {suzukiFaqs.map((faq) => (
                <AccordionItem key={faq.q} q={faq.q} a={faq.a} />
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function AccordionItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 py-3 text-left"
      >
        <span className="text-[13px] text-white/80">{q}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-white/35 transition ${open ? "rotate-180 text-cyan" : ""}`}
        />
      </button>
      {open && <p className="pb-3 text-[12.5px] leading-relaxed text-white/50">{a}</p>}
    </div>
  );
}
