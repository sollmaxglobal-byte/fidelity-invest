import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="flex flex-wrap items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/35"
    >
      <Link to="/" className="hover:text-cyan">
        Home
      </Link>
      {items.map((item) => (
        <span key={item.label} className="flex items-center gap-1.5">
          <ChevronRight className="h-3 w-3 text-white/20" />
          {item.href ? (
            <Link to={item.href} className="hover:text-cyan">
              {item.label}
            </Link>
          ) : (
            <span className="text-white/60">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

export function PageHero({
  kicker,
  title,
  copy,
  image,
  children,
  breadcrumbs,
  align = "left",
}: {
  kicker: string;
  title: ReactNode;
  copy?: string;
  image?: string;
  children?: ReactNode;
  breadcrumbs?: { label: string; href?: string }[];
  align?: "left" | "center";
}) {
  return (
    <section className="relative overflow-hidden border-b border-white/10 bg-[#080c10]">
      {image && (
        <div className="absolute inset-0">
          <img src={image} alt="" className="h-full w-full object-cover opacity-20" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#080c10] via-[#080c10]/85 to-[#080c10]/40" />
        </div>
      )}
      <div className="blueprint-grid-fine absolute inset-0 opacity-40" />
      <div
        className={`relative mx-auto max-w-[1440px] px-4 py-12 lg:px-8 lg:py-16 ${align === "center" ? "text-center" : ""}`}
      >
        {breadcrumbs && (
          <div className={align === "center" ? "flex justify-center" : ""}>
            <Breadcrumbs items={breadcrumbs} />
          </div>
        )}
        <div
          className={`mt-5 flex items-center gap-3 ${align === "center" ? "justify-center" : ""}`}
        >
          <span className="h-px w-8 bg-cyan/60" />
          <span className="tech-label">{kicker}</span>
        </div>
        <h1 className="mt-3 font-display text-[clamp(2.2rem,5vw,4.4rem)] leading-[0.9]">{title}</h1>
        {copy && (
          <p
            className={`mt-4 text-[15px] leading-relaxed text-white/55 ${align === "center" ? "mx-auto max-w-2xl" : "max-w-2xl"}`}
          >
            {copy}
          </p>
        )}
        {children && <div className="mt-7">{children}</div>}
      </div>
    </section>
  );
}

export function Prose({ children }: { children: ReactNode }) {
  return (
    <div className="max-w-3xl space-y-4 text-[14.5px] leading-relaxed text-white/55">
      {children}
    </div>
  );
}

export function SectionRule({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-4">
      <span className="tech-label whitespace-nowrap">{label}</span>
      <span className="h-px flex-1 bg-white/10" />
    </div>
  );
}
