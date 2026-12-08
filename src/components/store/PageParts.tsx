import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-slate-500"
    >
      <Link to="/" className="hover:text-cyan">
        Home
      </Link>
      {items.map((item) => (
        <span key={item.label} className="flex items-center gap-1.5">
          <ChevronRight className="h-3 w-3 text-slate-300" />
          {item.href ? (
            <Link to={item.href} className="hover:text-cyan">
              {item.label}
            </Link>
          ) : (
            <span className="text-slate-700">{item.label}</span>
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
    <section className="relative overflow-hidden border-b border-slate-200 bg-slate-50">
      {image && (
        <div className="absolute inset-0">
          <img src={image} alt="" className="h-full w-full object-cover opacity-15" />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-50 via-slate-50/90 to-slate-50/40" />
        </div>
      )}
      <div className="blueprint-grid-fine absolute inset-0 opacity-60" />
      <div
        className={`relative mx-auto max-w-[1440px] px-4 py-10 lg:px-8 lg:py-14 ${align === "center" ? "text-center" : ""}`}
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
        <h1 className="mt-3 font-display text-[clamp(2rem,4.4vw,3.4rem)] leading-tight">{title}</h1>
        {copy && (
          <p
            className={`mt-4 text-[15px] leading-relaxed text-slate-600 ${align === "center" ? "mx-auto max-w-2xl" : "max-w-2xl"}`}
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
    <div className="max-w-3xl space-y-4 text-[14.5px] leading-relaxed text-slate-600">
      {children}
    </div>
  );
}

export function SectionRule({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-4">
      <span className="tech-label whitespace-nowrap">{label}</span>
      <span className="h-px flex-1 bg-slate-200" />
    </div>
  );
}
