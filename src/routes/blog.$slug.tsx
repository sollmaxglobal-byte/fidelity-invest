import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { blogPosts } from "@/data/site";
import { Breadcrumbs } from "@/components/store/PageParts";

export const Route = createFileRoute("/blog/$slug")({
  head: ({ params }) => {
    const post = blogPosts.find((p) => p.slug === params.slug);
    return {
      meta: [
        { title: `${post?.title ?? "The Outboard Blog"} — Outboard Motors & Boat Parts` },
        {
          name: "description",
          content: post?.excerpt ?? "The Outboard Blog from Marine Parts Warehouse.",
        },
      ],
    };
  },
  component: BlogPostPage,
});

function BlogPostPage() {
  const { slug } = Route.useParams();
  const post = blogPosts.find((p) => p.slug === slug);
  if (!post) throw notFound();
  const related = blogPosts.filter((p) => p.slug !== slug).slice(0, 3);

  return (
    <article>
      <div className="relative border-b border-white/10">
        <div className="absolute inset-0">
          <img src={post.image} alt="" className="h-full w-full object-cover opacity-25" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#080c10] via-[#080c10]/80 to-[#080c10]/40" />
        </div>
        <div className="relative mx-auto max-w-4xl px-4 py-12 lg:py-16">
          <Breadcrumbs items={[{ label: "Blog", href: "/blog" }, { label: post.title }]} />
          <p className="mt-6 font-mono text-[9.5px] uppercase tracking-[0.18em] text-cyan">
            {post.date} · {post.author}
          </p>
          <h1 className="mt-3 text-[clamp(1.9rem,4vw,3.2rem)] font-semibold leading-[1.05] tracking-normal normal-case">
            {post.title}
          </h1>
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-white/55">{post.excerpt}</p>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 py-10 lg:py-14">
        <img
          src={post.image}
          alt={post.title}
          className="w-full border border-white/10 object-cover"
        />
        <div className="mt-8 space-y-5 text-[15px] leading-[1.8] text-white/65">
          {post.body.map((paragraph) => (
            <p key={paragraph.slice(0, 24)}>{paragraph}</p>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-white/45 hover:text-cyan"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> All field notes
          </Link>
          <Link to="/new-outboard-parts" className="btn-signal">
            Shop parts <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <section className="border-t border-white/10 bg-[#0c1218]">
        <div className="mx-auto max-w-[1440px] px-4 py-12 lg:px-8">
          <span className="tech-label">Keep reading</span>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {related.map((p) => (
              <Link
                key={p.slug}
                to="/blog/$slug"
                params={{ slug: p.slug }}
                className="group border border-white/10 bg-[#0a0e12] p-4 transition hover:border-cyan/40"
              >
                <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/30">
                  {p.date}
                </p>
                <h3 className="mt-2 font-display text-base leading-tight text-white/85">
                  {p.title}
                </h3>
                <span className="mt-3 inline-flex items-center gap-1 font-mono text-[9.5px] uppercase tracking-[0.14em] text-cyan">
                  Read <ArrowRight className="h-3 w-3 transition group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </article>
  );
}
