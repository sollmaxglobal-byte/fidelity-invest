import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Check, Clock, Mail, MapPin, Phone } from "lucide-react";
import { storeInfo } from "@/data/site";
import { PageHero } from "@/components/store/PageParts";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact Marine Parts Warehouse — Outboard Motors & Boat Parts" },
      {
        name: "description",
        content:
          "Contact Marine Parts Warehouse in Scottsville, Kentucky. Call 270-618-5200 or email customerservice@marinepartswarehouse.com.",
      },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const [sent, setSent] = useState(false);

  return (
    <div>
      <PageHero
        kicker="Direct line"
        title="Contact us"
        copy="Have a question about a part, an engine, freight or a repower? Our team in Scottsville, Kentucky is ready to help."
        breadcrumbs={[{ label: "Contact" }]}
      />

      <section className="mx-auto max-w-[1440px] px-4 py-12 lg:px-8 lg:py-16">
        <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="space-y-3">
            <a
              href={storeInfo.phoneHref}
              className="flex items-start gap-4 border border-white/10 bg-[#0c1218] p-5 transition hover:border-cyan/40"
            >
              <Phone className="mt-0.5 h-5 w-5 text-cyan" />
              <span>
                <span className="tech-label block">Phone</span>
                <span className="mt-1 block font-mono text-[15px] text-white">
                  {storeInfo.phone}
                </span>
              </span>
            </a>
            <a
              href={`mailto:${storeInfo.email}`}
              className="flex items-start gap-4 border border-white/10 bg-[#0c1218] p-5 transition hover:border-cyan/40"
            >
              <Mail className="mt-0.5 h-5 w-5 text-cyan" />
              <span className="min-w-0">
                <span className="tech-label block">Email</span>
                <span className="mt-1 block break-all text-[13px] text-white/85">
                  {storeInfo.email}
                </span>
              </span>
            </a>
            <div className="flex items-start gap-4 border border-white/10 bg-[#0c1218] p-5">
              <MapPin className="mt-0.5 h-5 w-5 text-cyan" />
              <span>
                <span className="tech-label block">Warehouse</span>
                <span className="mt-1 block text-[13px] leading-relaxed text-white/85">
                  {storeInfo.address}
                </span>
                <a
                  href="https://maps.google.com/?q=120+Cartertown+Road+Scottsville+KY+42164"
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-block font-mono text-[9.5px] uppercase tracking-[0.14em] text-cyan"
                >
                  Open in maps →
                </a>
              </span>
            </div>
            <div className="flex items-start gap-4 border border-white/10 bg-[#0c1218] p-5">
              <Clock className="mt-0.5 h-5 w-5 text-cyan" />
              <span>
                <span className="tech-label block">Hours</span>
                <span className="mt-1 block font-mono text-[12px] uppercase tracking-[0.1em] text-white/85">
                  {storeInfo.hours}
                </span>
                <span className="mt-1 block text-[12px] text-white/40">
                  Central Time · closed weekends
                </span>
              </span>
            </div>

            <div className="relative overflow-hidden border border-white/10 bg-[#0a0e12] p-5">
              <div className="blueprint-grid-fine absolute inset-0 opacity-60" />
              <div className="relative">
                <span className="tech-label">Coordinates</span>
                <p className="mt-2 font-mono text-[11px] tracking-[0.12em] text-white/45">
                  36.7448° N / 86.1908° W
                </p>
                <div className="mt-4 flex h-32 items-center justify-center border border-white/10">
                  <span className="flex items-center gap-2 font-mono text-[9.5px] uppercase tracking-[0.16em] text-cyan">
                    <MapPin className="h-3.5 w-3.5" /> Scottsville, Kentucky
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="border border-white/10 bg-[#0c1218] p-5 sm:p-7">
            {sent ? (
              <div className="py-12 text-center">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-cyan/60 text-cyan">
                  <Check className="h-6 w-6" />
                </span>
                <h2 className="mt-5 font-display text-3xl">Message received</h2>
                <p className="mx-auto mt-3 max-w-sm text-sm text-white/55">
                  Our team will reply within one business day. For urgent parts questions, call{" "}
                  {storeInfo.phone}.
                </p>
                <button type="button" onClick={() => setSent(false)} className="btn-ghost mt-6">
                  Send another message
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setSent(true);
                }}
              >
                <span className="tech-label">Send a message</span>
                <h2 className="mt-2 font-display text-2xl">How can we help?</h2>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-white/40">
                      Name *
                    </span>
                    <input required className="field" placeholder="Your name" />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-white/40">
                      Phone
                    </span>
                    <input type="tel" className="field" placeholder="(000) 000-0000" />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-white/40">
                      Email *
                    </span>
                    <input required type="email" className="field" placeholder="you@example.com" />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-white/40">
                      Subject *
                    </span>
                    <select required className="field" defaultValue="">
                      <option value="" disabled>
                        Select a topic
                      </option>
                      <option>Outboard parts order</option>
                      <option>Used outboard engine</option>
                      <option>Suzuki repower / installation</option>
                      <option>Used parts request</option>
                      <option>Freight & shipping</option>
                      <option>Warranty or return</option>
                      <option>Other</option>
                    </select>
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-white/40">
                      Message *
                    </span>
                    <textarea
                      required
                      rows={6}
                      className="field resize-y"
                      placeholder="Include your engine model, serial number and part numbers if you have them."
                    />
                  </label>
                </div>

                <button type="submit" className="btn-signal mt-5 w-full">
                  Send message
                </button>
                <p className="mt-3 text-center font-mono text-[9px] uppercase tracking-[0.12em] text-white/25">
                  We never sell your personal information.
                </p>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
