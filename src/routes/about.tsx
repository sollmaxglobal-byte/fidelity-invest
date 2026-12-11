import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { storeInfo } from "@/data/site";
import { useWarehouses } from "@/lib/site-content";
import { PageHero } from "@/components/store/PageParts";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Outboard Motors & Boat Parts — Family Owned Since 1970" },
      {
        name: "description",
        content:
          "Outboard Motors & Boat Parts has served boat owners and repair shops since 1970 with new, used and remanufactured outboard parts.",
      },
    ],
  }),
  component: AboutPage,
});

const timeline = [
  [
    "1970",
    "The warehouse opens",
    "Outboard Motors & Boat Parts begins serving boat owners in south-central Kentucky.",
  ],
  [
    "1990s",
    "Used inventory grows",
    "A dedicated used-parts inventory is built for engines that are no longer supported by OEM catalogs.",
  ],
  [
    "2000s",
    "National distribution",
    "New and remanufactured components ship nationwide through UPS and FedEx.",
  ],
  [
    "Today",
    "Every major brand",
    "New outboards from Suzuki, Yamaha, Mercury, Honda and Tohatsu — portables sold online, larger repowers rigged and installed in Scottsville.",
  ],
];

function AboutPage() {
  const warehouses = useWarehouses();
  return (
    <div>
      <PageHero
        kicker="Family business since 1970"
        title={
          <>
            Marine parts
            <br />
            warehouse
          </>
        }
        copy="Fifty-four years of outboard knowledge, a warehouse full of hard-to-find components, and a team that still answers the phone."
        breadcrumbs={[{ label: "About" }]}
        image="https://cdn11.bigcommerce.com/s-twxpu5v/images/stencil/original/image-manager/istockphoto-658325786-170667a.jpeg"
      />

      <section className="mx-auto max-w-[1440px] px-4 py-12 lg:px-8 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <span className="tech-label">The operation</span>
            <h2 className="mt-2 font-display text-[clamp(1.7rem,3vw,2.4rem)]">
              Precision parts, human support
            </h2>
            <div className="mt-4 space-y-4 text-[15px] leading-relaxed text-slate-600">
              <p>
                Outboard Motors & Boat Parts has served boat owners and marine repair shops since 1970.
                Our family-operated business offers new, used and remanufactured outboard motor
                parts, including powerheads, lower units and engine repair components.
              </p>
              <p>
                We also offer used outboard motors, new outboards from every major brand and
                sterndrive parts to help keep you on the water. Every used engine is photographed
                and inspected, and every new order is checked for fitment before it leaves the
                building.
              </p>
              <p>
                We are not a service center. We sell parts and used outboard motors — and we are
                very good at identifying the right one.
              </p>
            </div>

            <div className="mt-8 space-y-3">
              {timeline.map(([year, title, copy]) => (
                <div key={year} className="flex gap-5 border-l border-cyan/30 pl-5">
                  <span className="w-14 shrink-0 font-mono text-[10px] uppercase tracking-[0.14em] text-cyan">
                    {year}
                  </span>
                  <div>
                    <h3 className="font-display text-base">{title}</h3>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-slate-500">{copy}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <img
              src="https://cdn11.bigcommerce.com/s-twxpu5v/images/stencil/original/image-manager/marine-outboard-component-trio.png?t=1794590188"
              alt="Outboard components"
              className="w-full border border-slate-200 object-cover"
            />
            <div className="border border-slate-200 bg-white p-5">
              <span className="tech-label">Visit our warehouses</span>
              <div className="mt-3 space-y-3 text-[13px] text-slate-600">
                {warehouses.map((warehouse) => (
                  <div key={warehouse.id}>
                    <span className="block font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
                      {warehouse.country}
                    </span>
                    <p className="mt-1 flex items-start gap-2">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-cyan/70" />{" "}
                      {warehouse.address}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-3">
                      <a href={warehouse.phoneHref} className="flex items-center gap-1.5 text-cyan">
                        <Phone className="h-3.5 w-3.5" /> {warehouse.phone}
                      </a>
                      <a
                        href={warehouse.whatsappHref}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1.5 text-cyan/80 transition hover:text-cyan"
                      >
                        <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                      </a>
                    </div>
                  </div>
                ))}
                <a
                  href={`mailto:${storeInfo.email}`}
                  className="flex items-center gap-2 break-all hover:text-cyan"
                >
                  <Mail className="h-4 w-4 shrink-0" /> {storeInfo.email}
                </a>
                <p className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-slate-400">
                  {storeInfo.hours}
                </p>
              </div>
              <Link to="/contact" className="btn-ghost mt-4 w-full">
                Contact the team <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
