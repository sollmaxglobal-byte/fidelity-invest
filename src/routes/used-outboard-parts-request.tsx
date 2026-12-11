import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Check, Mail, Phone } from "lucide-react";
import { storeInfo } from "@/data/site";
import { PageHero } from "@/components/store/PageParts";

export const Route = createFileRoute("/used-outboard-parts-request")({
  head: () => ({
    meta: [
      { title: "Request a Used Outboard Part — Outboard Motors & Boat Parts" },
      {
        name: "description",
        content:
          "Looking for a used outboard motor part? Outboard Motors & Boat Parts has an extensive inventory of used parts not individually listed online.",
      },
    ],
  }),
  component: PartsRequestPage,
});

const manufacturers = [
  "Mercury / Mariner",
  "Johnson / Evinrude / BRP",
  "Yamaha",
  "Suzuki",
  "Nissan / Tohatsu",
  "Chrysler / Force",
  "Honda",
];

function PartsRequestPage() {
  const [sent, setSent] = useState<string | null>(null);
  const [name, setName] = useState("");

  return (
    <div>
      <PageHero
        kicker="Used outboard part request form"
        title={
          <>
            Request a used
            <br />
            outboard part
          </>
        }
        copy="Looking for a used outboard motor part? Outboard Motors & Boat Parts has an extensive inventory of used parts that aren't individually listed online. Tell us what you need and our team will check availability."
        breadcrumbs={[{ label: "Used Parts Request" }]}
        image="https://cdn11.bigcommerce.com/s-twxpu5v/images/stencil/original/image-manager/marine-outboard-component-trio.png?t=1794590188"
      />

      <section className="mx-auto max-w-[1440px] px-4 py-12 lg:px-8 lg:py-16">
        <div className="grid gap-8 lg:grid-cols-[1.25fr_0.75fr]">
          <div className="border border-slate-200 bg-white p-5 sm:p-7">
            {sent ? (
              <div className="py-8 text-center">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-cyan/60 text-cyan">
                  <Check className="h-6 w-6" />
                </span>
                <span className="mt-5 block font-mono text-[10px] uppercase tracking-[0.24em] text-cyan">
                  Request received
                </span>
                <h2 className="mt-2 font-display text-3xl">
                  We're on it{name ? `, ${name.split(" ")[0]}` : ""}
                </h2>
                <p className="mx-auto mt-3 max-w-md text-sm text-slate-600">
                  Reference <span className="font-mono text-slate-900">{sent}</span>. Our team will
                  check used inventory and respond within one business day. If we don't have it
                  used, we can quote a new OEM or aftermarket replacement.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <Link to="/used-outboard-engines" className="btn-signal">
                    Browse used engines
                  </Link>
                  <button type="button" onClick={() => setSent(null)} className="btn-ghost">
                    Submit another request
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setSent(`REQ-${Math.floor(10000 + Math.random() * 89999)}`);
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="tech-label">Parts inquiry</span>
                  <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-slate-400">
                    * required
                  </span>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <label className="block sm:col-span-2">
                    <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
                      Name *
                    </span>
                    <input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="field"
                      placeholder="First and last name"
                    />
                  </label>

                  <label className="block sm:col-span-2">
                    <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
                      Preferred inquiry response *
                    </span>
                    <div className="flex flex-wrap gap-4 pt-1">
                      {["Text", "Email", "Phone call"].map((m) => (
                        <label
                          key={m}
                          className="flex items-center gap-2 text-[12.5px] text-slate-600"
                        >
                          <input
                            type="radio"
                            name="response"
                            defaultChecked={m === "Email"}
                            className="accent-[#00D1FF]"
                          />{" "}
                          {m}
                        </label>
                      ))}
                    </div>
                  </label>

                  <label className="block">
                    <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
                      Email address *
                    </span>
                    <input required type="email" className="field" placeholder="you@example.com" />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
                      Phone number *
                    </span>
                    <input required type="tel" className="field" placeholder="(000) 000-0000" />
                  </label>

                  <label className="block sm:col-span-2">
                    <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
                      Manufacturer of outboard *
                    </span>
                    <select required className="field" defaultValue="">
                      <option value="" disabled>
                        Select manufacturer
                      </option>
                      {manufacturers.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block">
                    <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
                      Engine model year *
                    </span>
                    <input required inputMode="numeric" className="field" placeholder="e.g. 2004" />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
                      Engine HP *
                    </span>
                    <input required className="field" placeholder="e.g. 115" />
                  </label>

                  <label className="block">
                    <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
                      Stroke (cycle) *
                    </span>
                    <select required className="field" defaultValue="">
                      <option value="" disabled>
                        Select
                      </option>
                      <option>2-Stroke</option>
                      <option>4-Stroke</option>
                    </select>
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
                      Number of cylinders
                    </span>
                    <input className="field" placeholder="e.g. 4" />
                  </label>

                  <label className="block">
                    <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
                      Engine model number *
                    </span>
                    <input
                      required
                      className="field"
                      placeholder="Used to identify OMC, Mercury & Yamaha"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
                      Engine serial number *
                    </span>
                    <input
                      required
                      className="field"
                      placeholder="Used to identify Mercury & Mariner"
                    />
                  </label>

                  <label className="block sm:col-span-2">
                    <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
                      Description of outboard parts needed
                    </span>
                    <textarea
                      rows={5}
                      className="field resize-y"
                      placeholder="Include all part numbers if you have them. Photos are helpful — email them to customerservice@marinepartswarehouse.com."
                    />
                  </label>
                </div>

                <button type="submit" className="btn-signal mt-5 w-full">
                  Submit parts request
                </button>
                <p className="mt-3 text-center font-mono text-[9px] uppercase tracking-[0.12em] text-slate-400">
                  Your information will never be sold. We only respond to your inquiry.
                </p>
              </form>
            )}
          </div>

          <aside className="space-y-4">
            <div className="border border-slate-200 bg-white p-5">
              <span className="tech-label">Find used outboard motor parts</span>
              <p className="mt-3 text-[13px] leading-relaxed text-slate-500">
                Outboard Motors & Boat Parts helps boat owners locate used outboard motor parts for
                Mercury, Mariner, Yamaha, Johnson, Evinrude, Suzuki, Honda, Nissan, Tohatsu,
                Chrysler and Force engines.
              </p>
              <p className="mt-3 text-[13px] leading-relaxed text-slate-500">
                Our inventory includes parts that are not individually listed online. If you cannot
                find the part in our catalog, submit a request.
              </p>
            </div>

            <div className="border border-slate-200 bg-white p-5">
              <span className="tech-label">How to request a part</span>
              <ol className="mt-3 space-y-3 text-[12.5px] leading-relaxed text-slate-500">
                <li className="flex gap-2">
                  <span className="font-mono text-cyan">01</span> Provide engine manufacturer,
                  horsepower, model number and serial number.
                </li>
                <li className="flex gap-2">
                  <span className="font-mono text-cyan">02</span> Describe the part you need and
                  include part numbers if available.
                </li>
                <li className="flex gap-2">
                  <span className="font-mono text-cyan">03</span> We check availability and reply
                  within one business day.
                </li>
              </ol>
            </div>

            <div className="border border-slate-200 bg-white p-5">
              <span className="tech-label">Prefer to talk?</span>
              <div className="mt-3 space-y-2 text-[12.5px]">
                <a href={storeInfo.phoneHref} className="flex items-center gap-2 text-cyan">
                  <Phone className="h-3.5 w-3.5" /> {storeInfo.phone}
                </a>
                <a
                  href={`mailto:${storeInfo.email}`}
                  className="flex items-center gap-2 break-all text-slate-600 hover:text-cyan"
                >
                  <Mail className="h-3.5 w-3.5 shrink-0" /> {storeInfo.email}
                </a>
                <p className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-slate-400">
                  {storeInfo.hours}
                </p>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
