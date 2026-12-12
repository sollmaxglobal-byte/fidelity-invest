import { createFileRoute, Link } from "@tanstack/react-router";
import { boatCategories } from "@/data/boats";
import { categories, outboardBrands, sterndriveBrands } from "@/data/site";
import { PageHero } from "@/components/store/PageParts";
import { usePublishedProducts } from "@/lib/site-content";

export const Route = createFileRoute("/sitemap")({
  head: () => ({
    meta: [
      { title: "Sitemap — Every Page on outboardmotorsandboatparts" },
      {
        name: "description",
        content:
          "Every department, brand, engine, boat type, support page and policy on the outboardmotorsandboatparts website.",
      },
    ],
  }),
  component: SitemapPage,
});

type Entry = { label: string; href: string };

const shop: Entry[] = [
  { label: "New outboard parts", href: "/new-outboard-parts" },
  { label: "Boat parts & accessories", href: "/boat-parts" },
  { label: "Sterndrive & inboard parts", href: "/sterndrive-inboard-engine-parts" },
  { label: "New outboard motors", href: "/new-outboards" },
  { label: "Used outboard engines", href: "/used-outboard-engines" },
  { label: "Boats for sale", href: "/boats" },
  { label: "Search the catalog", href: "/search" },
];

const support: Entry[] = [
  { label: "Used parts request", href: "/used-outboard-parts-request" },
  { label: "Product & boat request", href: "/product-request" },
  { label: "Determining your outboard year", href: "/year-guide" },
  { label: "FAQ & shipping", href: "/faq" },
  { label: "Contact us", href: "/contact" },
];

const company: Entry[] = [
  { label: "About outboardmotorsandboatparts", href: "/about" },
  { label: "The Outboard Blog", href: "/blog" },
  { label: "Cart", href: "/cart" },
  { label: "Checkout", href: "/checkout" },
];

const policies: Entry[] = [
  { label: "Shipping & delivery", href: "/policies#shipping" },
  { label: "Returns & refunds", href: "/policies#returns" },
  { label: "Warranty", href: "/policies#warranty" },
  { label: "Privacy policy", href: "/policies#privacy" },
  { label: "Terms of sale", href: "/policies#terms" },
];

const credits = [
  {
    title: "Suzuki outboard motor, IAA 2017, Frankfurt",
    author: "Matti Blume",
    licence: "CC BY-SA 4.0",
    licenceHref: "https://creativecommons.org/licenses/by-sa/4.0/",
    sourceHref:
      "https://commons.wikimedia.org/wiki/File:Suzuki_outboard_motor,_IAA_2017,_Frankfurt_(1Y7A2266).jpg",
  },
  {
    title: "Buster Magnum aluminium boat with Yamaha F225 engine",
    author: "Mikasarkijarvi",
    licence: "CC0 1.0",
    licenceHref: "https://creativecommons.org/publicdomain/zero/1.0/",
    sourceHref:
      "https://commons.wikimedia.org/wiki/File:Buster_Magnum_aluminium_boat_with_Yamaha_F225_engine.jpg",
  },
];

function LinkList({ title, entries }: { title: string; entries: Entry[] }) {
  return (
    <div className="border border-slate-200 bg-white p-6">
      <p className="tech-label">{title}</p>
      <ul className="mt-4 space-y-2">
        {entries.map((entry) => (
          <li key={entry.href}>
            <a
              href={entry.href}
              className="text-[13.5px] text-slate-700 transition hover:text-cyan"
            >
              {entry.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SitemapPage() {
  const products = usePublishedProducts();

  return (
    <div>
      <PageHero
        kicker="Site map"
        title="Everything on the site"
        copy="Every department, brand, support page and policy in one place."
        breadcrumbs={[{ label: "Sitemap" }]}
      />

      <section className="mx-auto max-w-[1440px] px-4 py-12 lg:px-8 lg:py-16">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <LinkList title="Shop" entries={shop} />
          <LinkList title="Support" entries={support} />
          <LinkList title="Company" entries={company} />
          <LinkList title="Policies" entries={policies} />
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="border border-slate-200 bg-white p-6">
            <p className="tech-label">Parts by system</p>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {categories.map((category) => (
                <li key={category.slug}>
                  <Link
                    to="/parts/$category"
                    params={{ category: category.slug }}
                    className="text-[13.5px] text-slate-700 transition hover:text-cyan"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="border border-slate-200 bg-white p-6">
            <p className="tech-label">Manufacturers</p>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {[...outboardBrands, ...sterndriveBrands].map((brand) => (
                <li key={brand.slug}>
                  <Link
                    to="/brands/$brand"
                    params={{ brand: brand.slug }}
                    className="text-[13.5px] text-slate-700 transition hover:text-cyan"
                  >
                    {brand.name} parts
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-4 border border-slate-200 bg-white p-6">
          <p className="tech-label">Boat types</p>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {boatCategories.map((category) => (
              <li key={category.slug}>
                <Link
                  to="/boats"
                  search={{ type: category.slug }}
                  className="text-[13.5px] text-slate-700 transition hover:text-cyan"
                >
                  {category.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {products.length > 0 && (
          <div className="mt-4 border border-slate-200 bg-white p-6">
            <p className="tech-label">Product listings</p>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <li key={product.id}>
                  <Link
                    to="/product/$slug"
                    params={{ slug: product.slug }}
                    className="text-[13.5px] text-slate-700 transition hover:text-cyan"
                  >
                    {product.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div
          id="credits"
          className="mt-10 scroll-mt-[150px] border border-slate-200 bg-slate-50 p-6"
        >
          <p className="tech-label">Photography credits</p>
          <p className="mt-3 max-w-3xl text-[12.5px] leading-relaxed text-slate-600">
            Product and boat photographs on this site are used under the licences below.
          </p>
          <ul className="mt-4 space-y-2">
            {credits.map((credit) => (
              <li key={credit.title} className="text-[12.5px] leading-relaxed text-slate-600">
                <a
                  href={credit.sourceHref}
                  target="_blank"
                  rel="noreferrer"
                  className="text-slate-800 underline decoration-slate-300 underline-offset-2 hover:text-cyan"
                >
                  {credit.title}
                </a>{" "}
                — {credit.author}, licensed under{" "}
                <a
                  href={credit.licenceHref}
                  target="_blank"
                  rel="noreferrer"
                  className="underline decoration-slate-300 underline-offset-2 hover:text-cyan"
                >
                  {credit.licence}
                </a>
                , via Wikimedia Commons.
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
