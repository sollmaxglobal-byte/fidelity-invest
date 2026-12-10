import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Phone } from "lucide-react";
import { PageHero } from "@/components/store/PageParts";
import { NewOutboardCard } from "@/components/store/NewOutboardCard";
import { storeInfo } from "@/data/site";
import {
  newOutboardBrandBySlug,
  newOutboardBrands,
  newOutboardBrandCount,
  newOutboardCategories,
  newOutboardCategoryBySlug,
  newOutboardCategoryCount,
  newOutboardModels,
  newOutboardModelsIn,
} from "@/data/newOutboards";

export const Route = createFileRoute("/new-outboards")({
  validateSearch: (search: Record<string, unknown>): { brand?: string; category?: string } => ({
    brand:
      typeof search.brand === "string" && newOutboardBrandBySlug(search.brand)
        ? search.brand
        : undefined,
    category:
      typeof search.category === "string" && newOutboardCategoryBySlug(search.category)
        ? search.category
        : undefined,
  }),
  head: () => ({
    meta: [
      {
        title:
          "New Outboard Motors — Every Brand & Horsepower Class | Outboard Motors & Boat Parts",
      },
      {
        name: "description",
        content:
          "Shop new outboard motors by brand and horsepower family. New Suzuki four-stroke portables sold online, and quoted repower packages for Yamaha, Mercury, Honda and Tohatsu.",
      },
    ],
  }),
  component: NewOutboardsPage,
});

const repowerSteps = [
  ["Choose horsepower", "Start with the hull's rating, weight and how you use the boat."],
  ["Match the transom", "Shaft length, mounting height and engine configuration."],
  ["Pick the rigging", "Controls, steering, gauges and propeller options."],
  ["Confirm the package", "Our team reviews engine and rigging before you commit."],
];

function NewOutboardsPage() {
  const { brand, category } = Route.useSearch();
  const activeBrand = brand ? newOutboardBrandBySlug(brand) : undefined;
  const activeCategory = category ? newOutboardCategoryBySlug(category) : undefined;
  const list = newOutboardModelsIn(brand, category);

  const quoteDetails = [
    activeBrand ? `${activeBrand.name} outboard` : "New outboard motor",
    activeCategory ? `${activeCategory.range} · ${activeCategory.label}` : "horsepower to confirm",
  ].join(" · ");

  return (
    <div>
      <PageHero
        kicker="Authorized Suzuki dealer · every brand quoted"
        title={
          <>
            New outboard
            <br />
            motors
          </>
        }
        copy="Buy new Suzuki four-stroke portables online, or choose any current manufacturer for a quoted repower package. Every brand and horsepower family below opens its own motor list — nothing is mixed across manufacturers or engine classes."
        breadcrumbs={[{ label: "New Outboards" }]}
        image={newOutboardCategories[3].image}
      >
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/new-outboards"
            search={{ brand: "suzuki", category: undefined }}
            className="btn-signal"
          >
            Shop Suzuki outboards <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/product-request"
            search={{ type: "Outboard Motor", details: "New outboard repower package." }}
            className="btn-ghost"
          >
            Request a repower quote
          </Link>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {[
            `${newOutboardModels.length} Suzuki models online`,
            `${newOutboardBrands.length} brands`,
            `${newOutboardCategories.length} horsepower families`,
          ].map((chip) => (
            <span
              key={chip}
              className="border border-slate-200 bg-white/70 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-slate-500"
            >
              {chip}
            </span>
          ))}
        </div>
      </PageHero>

      <section className="mx-auto max-w-[1440px] px-4 pt-10 lg:px-8 lg:pt-14">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="tech-label">Brand index · 01</span>
            <h2 className="mt-2 font-display text-[clamp(1.6rem,3vw,2.4rem)]">
              Choose a manufacturer
            </h2>
          </div>
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400">
            Suzuki sold new · others quoted
          </span>
        </div>

        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Link
            to="/new-outboards"
            search={{ category }}
            className={`border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] transition ${
              activeBrand === undefined
                ? "border-cyan/50 bg-cyan/10 text-cyan"
                : "border-slate-200 text-slate-500 hover:border-slate-300 hover:text-slate-800"
            }`}
          >
            All brands · {newOutboardModels.length}
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
          {newOutboardBrands.map((item) => {
            const models = newOutboardBrandCount(item.slug);
            const active = item.slug === activeBrand?.slug;
            return (
              <Link
                key={item.slug}
                to="/new-outboards"
                search={{ brand: item.slug, category }}
                aria-current={active ? "true" : undefined}
                className={`group flex flex-col overflow-hidden border bg-white transition ${
                  active
                    ? "border-cyan ring-1 ring-cyan/30"
                    : "border-slate-200 hover:border-cyan/40"
                }`}
              >
                <div className="aspect-[4/3] overflow-hidden bg-white">
                  <img
                    src={item.image}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-contain p-3 transition duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between border-t border-slate-200 p-2.5">
                  <span className="text-[12.5px] font-medium leading-tight text-slate-800">
                    {item.name}
                  </span>
                  <span
                    className={`mt-1 font-mono text-[9px] uppercase tracking-[0.12em] ${
                      models > 0 ? "text-cyan" : "text-slate-400"
                    }`}
                  >
                    {models > 0 ? `${models} models` : "Quoted to order"}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 pt-10 lg:px-8 lg:pt-14">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="tech-label">Horsepower index · 02</span>
            <h2 className="mt-2 font-display text-[clamp(1.6rem,3vw,2.4rem)]">
              Choose a horsepower family
            </h2>
          </div>
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400">
            {activeBrand ? `${activeBrand.name} only` : "All manufacturers"}
          </span>
        </div>

        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Link
            to="/new-outboards"
            search={{ brand }}
            className={`border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] transition ${
              activeCategory === undefined
                ? "border-cyan/50 bg-cyan/10 text-cyan"
                : "border-slate-200 text-slate-500 hover:border-slate-300 hover:text-slate-800"
            }`}
          >
            All horsepower
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
          {newOutboardCategories.map((item) => {
            const models = newOutboardCategoryCount(item.slug, activeBrand?.slug);
            const active = item.slug === activeCategory?.slug;
            const body = (
              <>
                <div className="aspect-[4/3] overflow-hidden bg-slate-50">
                  <img
                    src={item.image}
                    alt={`${item.label} outboards, ${item.range}`}
                    loading="lazy"
                    className="h-full w-full object-contain p-2 transition duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="border-t border-slate-200 p-2.5">
                  <span className="block text-[12.5px] font-semibold leading-tight text-slate-800">
                    {item.label}
                  </span>
                  <span className="mt-0.5 block font-mono text-[9px] uppercase tracking-[0.12em] text-slate-400">
                    {item.range} · {models} models
                  </span>
                </div>
              </>
            );

            if (models === 0) {
              return (
                <div
                  key={item.slug}
                  aria-disabled="true"
                  title={`No ${activeBrand?.name ?? ""} models in ${item.label}`}
                  className="flex flex-col overflow-hidden border border-dashed border-slate-200 bg-white opacity-55"
                >
                  {body}
                </div>
              );
            }

            return (
              <Link
                key={item.slug}
                to="/new-outboards"
                search={{ brand, category: item.slug }}
                aria-current={active ? "true" : undefined}
                className={`group flex flex-col overflow-hidden border bg-white transition ${
                  active
                    ? "border-cyan ring-1 ring-cyan/30"
                    : "border-slate-200 hover:border-cyan/40"
                }`}
              >
                {body}
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mt-10 border-y border-slate-200 bg-slate-50 lg:mt-14">
        <div className="mx-auto max-w-[1440px] px-4 py-10 lg:px-8 lg:py-14">
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="tech-label">Motors · 03</span>
              <h2 className="mt-2 font-display text-[clamp(1.6rem,3vw,2.4rem)]">
                {activeBrand ? `${activeBrand.name} new outboards` : "New outboards"}
                {activeCategory ? ` · ${activeCategory.label}` : ""}
              </h2>
              <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-slate-600">
                {activeBrand || activeCategory
                  ? `Showing ${activeBrand ? activeBrand.name : "every brand"}${
                      activeCategory
                        ? ` ${activeCategory.range} ${activeCategory.label.toLowerCase()}`
                        : ""
                    } motors only — nothing from another brand or horsepower family is mixed in.`
                  : "Pick a brand or a horsepower family above to narrow the list. Each view stays inside the brand and family you choose."}
              </p>
            </div>
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500">
              {list.length} of {newOutboardModels.length} motors
            </span>
          </div>

          {list.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
              {list.map((motor) => (
                <NewOutboardCard key={motor.id} motor={motor} />
              ))}
            </div>
          ) : (
            <div className="border border-slate-200 bg-white p-6 sm:p-10">
              <span className="tech-label">Quoted to order</span>
              <h3 className="mt-2 font-display text-[clamp(1.35rem,2.4vw,1.9rem)]">
                {activeBrand
                  ? `New ${activeBrand.name} outboards are supplied to order`
                  : "No motors match this selection"}
              </h3>
              <p className="mt-3 max-w-2xl text-[13.5px] leading-relaxed text-slate-600">
                {activeBrand
                  ? `${activeBrand.name} engines are not stocked online. Our team quotes the exact model, shaft length, controls and rigging for your boat, then ships or installs it — so no other brand appears in this view.`
                  : "Choose another brand or horsepower family above, or ask us to source the engine you need."}
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Link
                  to="/product-request"
                  search={{ type: "Outboard Motor", details: quoteDetails }}
                  className="btn-signal"
                >
                  Request a quote <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href={storeInfo.phoneHref}
                  className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-cyan"
                >
                  <Phone className="h-3.5 w-3.5" /> {storeInfo.phone}
                </a>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 py-12 lg:px-8 lg:py-16">
        <div className="grid gap-8 border border-slate-200 bg-white p-6 lg:grid-cols-[1fr_1.15fr] lg:p-8">
          <div>
            <span className="tech-label">Repower process</span>
            <h2 className="mt-2 font-display text-[clamp(1.5rem,2.6vw,2.1rem)]">
              From horsepower to propeller
            </h2>
            <p className="mt-3 text-[13.5px] leading-relaxed text-slate-600">
              Horsepower, shaft length, steering, controls and propeller all have to match your
              boat. Our Scottsville team reviews the complete package — engine, rigging and
              installation — before you commit.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link
                to="/product-request"
                search={{ type: "Outboard Motor", details: "New outboard repower package." }}
                className="btn-ghost"
              >
                Start a repower <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={storeInfo.phoneHref}
                className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-cyan"
              >
                <Phone className="h-3.5 w-3.5" /> {storeInfo.phone}
              </a>
            </div>
          </div>
          <ol className="grid gap-3 sm:grid-cols-2">
            {repowerSteps.map(([title, copy], position) => (
              <li key={title} className="border border-slate-200 p-3.5">
                <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-cyan">
                  Step {position + 1}
                </span>
                <p className="mt-1 text-[13px] font-semibold text-slate-800">{title}</p>
                <p className="mt-1 text-[12px] leading-relaxed text-slate-600">{copy}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}
