import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ChevronDown, Mail, MapPin, Phone } from "lucide-react";
import { faqs, storeInfo, warehouses } from "@/data/site";
import { PageHero } from "@/components/store/PageParts";

export const Route = createFileRoute("/faq")({
  head: () => ({
    meta: [
      { title: "Q&A — Shipping, Returns & Warranty | Outboard Motors & Boat Parts" },
      {
        name: "description",
        content:
          "Answers about ordering, shipping, returns, warranty coverage and visiting our Australia and United States warehouses.",
      },
    ],
  }),
  component: FaqPage,
});

function FaqPage() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div>
      <PageHero
        kicker="Customer service"
        title="Q&A's"
        copy="Ordering, shipping, returns, warranty and everything else you need to know before you buy."
        breadcrumbs={[{ label: "FAQ" }]}
      />

      <section className="mx-auto max-w-[1440px] px-4 py-12 lg:px-8 lg:py-16">
        <div className="grid gap-8 lg:grid-cols-[1.3fr_0.7fr]">
          <div className="border border-white/10 bg-[#0c1218]">
            {faqs.map((faq, i) => (
              <div key={faq.q} className="border-b border-white/8 last:border-0">
                <button
                  type="button"
                  onClick={() => setOpen(open === i ? null : i)}
                  aria-expanded={open === i}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                >
                  <span className="flex gap-3">
                    <span className="font-mono text-[10px] text-cyan/70">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="text-[14px] text-white/85">{faq.q}</span>
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-white/35 transition ${open === i ? "rotate-180 text-cyan" : ""}`}
                  />
                </button>
                {open === i && (
                  <p className="px-5 pb-5 pl-[3.1rem] text-[13.5px] leading-relaxed text-white/55">
                    {faq.a}
                  </p>
                )}
              </div>
            ))}
          </div>

          <aside className="space-y-4">
            <div className="border border-white/10 bg-[#0c1218] p-5">
              <span className="tech-label">Still need help?</span>
              <div className="mt-3 space-y-3 text-[13px]">
                <a href={storeInfo.phoneHref} className="flex items-center gap-2 text-cyan">
                  <Phone className="h-4 w-4" /> {storeInfo.phone}
                </a>
                <a
                  href={`mailto:${storeInfo.email}`}
                  className="flex items-center gap-2 break-all text-white/60 hover:text-cyan"
                >
                  <Mail className="h-4 w-4 shrink-0" /> {storeInfo.email}
                </a>
                {warehouses.map((warehouse) => (
                  <p key={warehouse.id} className="flex items-start gap-2 text-white/60">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-cyan/70" />
                    <span>
                      <span className="block font-mono text-[9px] uppercase tracking-[0.14em] text-white/35">
                        {warehouse.country}
                      </span>
                      {warehouse.address}
                    </span>
                  </p>
                ))}
                <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30">
                  {storeInfo.hours}
                </p>
              </div>
            </div>

            <div className="border border-white/10 bg-[#0c1218] p-5">
              <span className="tech-label">Quick links</span>
              <div className="mt-3 space-y-2">
                {[
                  ["Determining the year of your outboard", "/year-guide"],
                  ["Request a used part", "/used-outboard-parts-request"],
                  ["Used outboard engines", "/used-outboard-engines"],
                  ["Sterndrive & inboard parts", "/sterndrive-inboard-engine-parts"],
                  ["The Outboard Blog", "/blog"],
                ].map(([label, href]) => (
                  <Link
                    key={href}
                    to={href}
                    className="block text-[13px] text-white/55 hover:text-cyan"
                  >
                    {label} →
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
