import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Mail, Phone } from "lucide-react";
import { sterndriveBrands, storeInfo } from "@/data/site";
import { PageHero, Prose } from "@/components/store/PageParts";
import { PartCard } from "@/components/store/ProductCard";
import { useProductsOfType } from "@/lib/site-content";
import { customAsPart } from "@/lib/product-catalog";

export const Route = createFileRoute("/sterndrive-inboard-engine-parts")({
  head: () => ({
    meta: [
      {
        title:
          "Sterndrive & Inboard Engine Parts — MerCruiser, OMC, Volvo Penta | outboardmotorsandboatparts",
      },
      {
        name: "description",
        content:
          "New OEM, aftermarket and remanufactured sterndrive and inboard engine parts for MerCruiser, OMC and Volvo Penta.",
      },
    ],
  }),
  component: SterndrivePage,
});

function SterndrivePage() {
  const customParts = useProductsOfType("sterndrive-part");

  return (
    <div>
      <PageHero
        kicker="OEM & aftermarket replacement parts"
        title={
          <>
            Sterndrive & inboard
            <br />
            engine parts
          </>
        }
        copy="Find the right parts. Get back on the water. Browse sterndrive and inboard engine parts for MerCruiser, OMC and Volvo Penta."
        breadcrumbs={[{ label: "Sterndrive & Inboard" }]}
        image="https://cdn11.bigcommerce.com/s-twxpu5v/images/stencil/original/image-manager/ddddddddddd.png?t=1755200085"
      />

      <section className="mx-auto max-w-[1440px] px-4 py-12 lg:px-8 lg:py-16">
        <div className="grid gap-4 md:grid-cols-2">
          <Link
            to="/parts/$category"
            params={{ category: "gearcases-parts" }}
            className="group relative overflow-hidden border border-slate-200 bg-white p-6"
          >
            <img
              src="https://cdn11.bigcommerce.com/s-twxpu5v/images/stencil/1280x1280/p/merc_v6_torquemaster_2__06929%20%281%29_category.original.png"
              alt=""
              className="absolute right-0 top-0 h-full w-1/2 object-cover opacity-20 transition group-hover:opacity-30"
            />
            <div className="relative">
              <span className="tech-label">Shop new parts</span>
              <h2 className="mt-2 font-display text-2xl leading-tight">
                OEM, aftermarket & remanufactured
              </h2>
              <p className="mt-3 max-w-xs text-[13px] text-slate-500">
                Browse upper and lower units, cooling components, fuel system parts and electrical
                parts.
              </p>
              <span className="mt-5 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-cyan">
                Browse new parts{" "}
                <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
              </span>
            </div>
          </Link>

          <Link
            to="/used-outboard-parts-request"
            className="group relative overflow-hidden border border-slate-200 bg-white p-6"
          >
            <img
              src="https://cdn11.bigcommerce.com/s-twxpu5v/images/stencil/1280x1280/a/download%20%2813%29%20%281%29__40701.original.png"
              alt=""
              className="absolute right-0 top-0 h-full w-1/2 object-cover opacity-15 transition group-hover:opacity-25"
            />
            <div className="relative">
              <span className="tech-label">Request used parts</span>
              <h2 className="mt-2 font-display text-2xl leading-tight">
                Need a hard-to-find part?
              </h2>
              <p className="mt-3 max-w-xs text-[13px] text-slate-500">
                Submit a request and our team will check used inventory and quote new replacements.
              </p>
              <span className="mt-5 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-signal">
                Submit parts request{" "}
                <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
              </span>
            </div>
          </Link>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 py-12 lg:px-8 lg:py-16">
          <div className="mb-6">
            <span className="tech-label">Manufacturer index</span>
            <h2 className="mt-2 font-display text-[clamp(1.7rem,3vw,2.4rem)]">
              Shop parts by manufacturer
            </h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {sterndriveBrands.map((brand) => (
              <Link
                key={brand.slug}
                to="/brands/$brand"
                params={{ brand: brand.slug }}
                className="group flex flex-col border border-slate-200 bg-white transition hover:border-cyan/40"
              >
                <div className="aspect-[16/9] overflow-hidden bg-white/[0.02]">
                  <img
                    src={brand.image}
                    alt={brand.name}
                    loading="lazy"
                    className="h-full w-full object-contain p-5 transition duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex items-center justify-between border-t border-slate-200 p-4">
                  <span className="text-[14px] text-slate-800">{brand.name}</span>
                  <span className="flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.14em] text-cyan">
                    Shop parts <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-6 flex flex-col gap-3 border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[13px] text-slate-600">
              Need help finding the right part? Have your model, serial number or original part
              number ready.
            </p>
            <div className="flex flex-wrap gap-4">
              <a
                href={storeInfo.phoneHref}
                className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-cyan"
              >
                <Phone className="h-3.5 w-3.5" /> {storeInfo.phone}
              </a>
              <a
                href={`mailto:${storeInfo.email}`}
                className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-cyan"
              >
                <Mail className="h-3.5 w-3.5" /> Email
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 py-12 lg:px-8 lg:py-16">
        <span className="tech-label">Technical notes</span>
        <h2 className="mt-2 font-display text-[clamp(1.7rem,3vw,2.4rem)]">
          Sterndrive & inboard replacement parts
        </h2>
        <div className="mt-4">
          <Prose>
            <p>
              outboardmotorsandboatparts offers new OEM, aftermarket and remanufactured replacement
              parts for sterndrive and inboard marine engines. Browse MerCruiser Alpha and Bravo,
              OMC Cobra and Stringer, and Volvo Penta parts for maintenance, repair and rebuild
              projects.
            </p>
            <p>
              Our selection includes sterndrive assemblies, upper and lower units, cooling
              components, fuel system parts, electrical and ignition components, and other marine
              engine replacement parts. Availability and compatibility vary by model.
            </p>
          </Prose>
        </div>
      </section>

      {customParts.length > 0 && (
        <section className="mx-auto max-w-[1440px] px-4 pb-12 lg:px-8 lg:pb-16">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="tech-label">Also in stock</span>
              <h2 className="mt-2 font-display text-[clamp(1.5rem,2.6vw,2.1rem)]">
                Sterndrive & inboard parts
              </h2>
            </div>
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500">
              {customParts.length} listing{customParts.length === 1 ? "" : "s"}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
            {customParts.map((product) => (
              <PartCard key={product.id} part={customAsPart(product)} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
