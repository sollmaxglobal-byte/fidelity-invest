import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, Search } from "lucide-react";
import { outboardBrands, storeInfo } from "@/data/site";
import { PageHero, Prose } from "@/components/store/PageParts";

export const Route = createFileRoute("/year-guide")({
  head: () => ({
    meta: [
      { title: "Determining the Year of Your Outboard — Outboard Motors & Boat Parts" },
      {
        name: "description",
        content:
          "How to determine the model year of a Mercury, Yamaha, Johnson/Evinrude, Suzuki, Honda or Nissan/Tohatsu outboard using model and serial numbers.",
      },
    ],
  }),
  component: YearGuidePage,
});

const notes = [
  {
    brand: "Mercury & Mariner",
    body: "Mercury serial numbers are the most reliable identifier. The serial is stamped on a plate on the transom bracket. Early models use a letter prefix; later models use a numeric sequence. Share the full serial and we can confirm the model year and parts catalog.",
  },
  {
    brand: "Johnson & Evinrude",
    body: "OMC model numbers encode year, horsepower and features. The model number is on the transom bracket plate. If the plate is gone, the powerhead casting number and ignition part numbers can narrow the year.",
  },
  {
    brand: "Yamaha",
    body: "Yamaha model codes combine horsepower and generation (for example F75, VF200). The serial plate is on the bracket. The first digits of the serial identify the production run; our team can map it to a model year.",
  },
  {
    brand: "Suzuki",
    body: "Suzuki DF model numbers identify horsepower and generation. The serial plate on the bracket includes a prefix that changes by production year. Photograph the plate and send it to us for confirmation.",
  },
  {
    brand: "Honda",
    body: "Honda model codes such as BF50A include a generation suffix. The frame serial is on the bracket. The suffix matters for parts: an A model and a D model may share horsepower but not components.",
  },
  {
    brand: "Nissan & Tohatsu",
    body: "Nissan and Tohatsu outboards share platforms. The model and serial are on the bracket plate. Many parts interchange, but confirm the exact model before ordering.",
  },
];

function YearGuidePage() {
  const [serial, setSerial] = useState("");
  const [result, setResult] = useState<string | null>(null);

  return (
    <div>
      <PageHero
        kicker="Fitment intelligence"
        title={
          <>
            Determining the year
            <br />
            of your outboard
          </>
        }
        copy="Model year drives fitment. Use the plate on your transom bracket, then confirm with our team before you order."
        breadcrumbs={[{ label: "Year Guide" }]}
      />

      <section className="mx-auto max-w-[1440px] px-4 py-12 lg:px-8 lg:py-16">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <span className="tech-label">Method</span>
            <h2 className="mt-2 font-display text-[clamp(1.7rem,3vw,2.4rem)]">Where to look</h2>
            <div className="mt-5 space-y-3">
              {[
                [
                  "01",
                  "Find the identification plate",
                  "Look on the transom mounting bracket, usually on the port side. Some engines carry a second plate under the cowling.",
                ],
                [
                  "02",
                  "Record the model number",
                  "The model number encodes horsepower, shaft length and generation. Write it down exactly, including suffixes.",
                ],
                [
                  "03",
                  "Record the serial number",
                  "The serial is the most reliable year identifier. Photograph the plate so every digit is legible.",
                ],
                [
                  "04",
                  "Confirm before ordering",
                  "Send us the model and serial. We cross-reference the parts catalog and confirm fitment before dispatch.",
                ],
              ].map(([n, title, copy]) => (
                <div key={n} className="flex gap-4 border border-white/10 bg-[#0c1218] p-4">
                  <span className="font-display text-2xl text-signal/80">{n}</span>
                  <div>
                    <h3 className="font-display text-base">{title}</h3>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-white/50">{copy}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:sticky lg:top-[150px] lg:self-start">
            <div className="border border-white/10 bg-[#0c1218] p-5">
              <span className="tech-label">Serial check</span>
              <h3 className="mt-2 font-display text-xl">Send us your serial</h3>
              <p className="mt-2 text-[12.5px] leading-relaxed text-white/50">
                Enter your serial number and our team will confirm the model year and correct parts
                catalog.
              </p>
              <div className="mt-4 flex gap-2">
                <input
                  value={serial}
                  onChange={(e) => setSerial(e.target.value)}
                  className="field flex-1"
                  placeholder="Serial number"
                  aria-label="Outboard serial number"
                />
                <button
                  type="button"
                  onClick={() =>
                    setResult(
                      serial.trim()
                        ? `Request logged for ${serial.trim().toUpperCase()}. We'll confirm the model year by email within one business day.`
                        : "Enter a serial number first.",
                    )
                  }
                  className="btn-signal shrink-0"
                >
                  <Search className="h-4 w-4" />
                </button>
              </div>
              {result && <p className="mt-3 text-[12px] leading-relaxed text-cyan">{result}</p>}
              <a
                href={storeInfo.phoneHref}
                className="mt-4 block font-mono text-[10px] uppercase tracking-[0.14em] text-white/40"
              >
                Or call {storeInfo.phone}
              </a>
            </div>

            <div className="mt-4 border border-white/10 bg-[#0c1218] p-5">
              <span className="tech-label">Brands</span>
              <div className="mt-3 grid grid-cols-2 gap-1.5">
                {outboardBrands.map((b) => (
                  <Link
                    key={b.slug}
                    to="/brands/$brand"
                    params={{ brand: b.slug }}
                    className="text-[12.5px] text-white/55 hover:text-cyan"
                  >
                    {b.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-white/10 bg-[#0c1218]">
        <div className="mx-auto max-w-[1440px] px-4 py-12 lg:px-8 lg:py-16">
          <span className="tech-label">Brand notes</span>
          <h2 className="mt-2 font-display text-[clamp(1.7rem,3vw,2.4rem)]">
            Identification by manufacturer
          </h2>
          <div className="mt-6 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {notes.map((note) => (
              <div key={note.brand} className="border border-white/10 bg-[#0a0e12] p-5">
                <h3 className="font-display text-base">{note.brand}</h3>
                <p className="mt-2 text-[12.5px] leading-relaxed text-white/50">{note.body}</p>
              </div>
            ))}
          </div>

          <div className="mt-8">
            <Prose>
              <p>
                Once you know the model year, use the manufacturer pages to narrow down the correct
                component system. If a part has been superseded, send us the original number and we
                will cross-reference the current replacement.
              </p>
            </Prose>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link to="/new-outboard-parts" className="btn-signal">
                Shop parts <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/used-outboard-parts-request" className="btn-ghost">
                Request a used part
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
