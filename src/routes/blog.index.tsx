import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { blogPosts } from "@/data/site";
import { PageHero } from "@/components/store/PageParts";

export const Route = createFileRoute("/blog/")({
  head: () => ({
    meta: [
      { title: "The Outboard Blog — Maintenance Guides & Marine Knowledge | Outboard Motors & Boat Parts" },
      {
        name: "description",
        content:
          "Outboard maintenance guides, winterization checklists, gearcase rebuild advice and marine parts knowledge from Outboard Motors & Boat Parts.",
      },
    ],
  }),
  component: BlogIndexPage,
});

function BlogIndexPage() {
  return (
    <div>
      <PageHero
        kicker="The outboard blog"
        title={
          <>
            Maintenance
            <br />
            intelligence
          </>
        }
        copy="Owning an outboard engine requires attention, care and maintenance. The Outboard Blog is here to help with practical tips from 50+ years in the marine industry."
        breadcrumbs={[{ label: "Blog" }]}
        image={blogPosts[0]?.image}
      />

      <section className="mx-auto max-w-[1440px] px-4 py-12 lg:px-8 lg:py-16">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {blogPosts.map((post) => (
            <article
              key={post.slug}
              className="group flex flex-col border border-slate-200 bg-white transition hover:border-cyan/40"
            >
              <Link
                to="/blog/$slug"
                params={{ slug: post.slug }}
                className="relative block overflow-hidden"
              >
                <img
                  src={post.image}
                  alt={post.title}
                  loading="lazy"
                  className="aspect-[16/10] w-full object-cover transition duration-700 group-hover:scale-105"
                />
                <span className="absolute left-3 top-3 border border-slate-300 bg-background/80 px-2 py-1 font-mono text-[8.5px] uppercase tracking-[0.16em] text-slate-600">
                  Field notes
                </span>
              </Link>
              <div className="flex flex-1 flex-col p-4">
                <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-slate-400">
                  {post.date} · {post.author}
                </p>
                <Link
                  to="/blog/$slug"
                  params={{ slug: post.slug }}
                  className="mt-2 font-display text-lg leading-tight text-slate-900 hover:text-cyan"
                >
                  {post.title}
                </Link>
                <p className="mt-2 line-clamp-3 flex-1 text-[12.5px] leading-relaxed text-slate-500">
                  {post.excerpt}
                </p>
                <Link
                  to="/blog/$slug"
                  params={{ slug: post.slug }}
                  className="mt-4 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-cyan"
                >
                  Read more <ArrowRight className="h-3 w-3 transition group-hover:translate-x-1" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
