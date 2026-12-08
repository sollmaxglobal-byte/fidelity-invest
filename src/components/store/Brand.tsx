import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BatteryCharging,
  Cog,
  Droplets,
  Fan,
  Fuel,
  Gauge,
  MoveVertical,
  Navigation,
  Settings,
  Snowflake,
  Sparkles,
  Timer,
  Wrench,
  Zap,
} from "lucide-react";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2.5 sm:gap-3">
      <span className="relative grid h-10 w-10 place-items-center rounded-lg bg-cyan/10 sm:h-11 sm:w-11">
        <span className="absolute inset-[5px] rounded border border-cyan/25" />
        <svg viewBox="0 0 32 32" className="h-6 w-6 text-cyan" aria-hidden="true">
          <circle
            cx="16"
            cy="16"
            r="9"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            opacity="0.55"
          />
          <circle cx="16" cy="16" r="3.2" fill="currentColor" />
          <path d="M16 1v7M16 24v7M1 16h7M24 16h7" stroke="currentColor" strokeWidth="1" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-display text-[13.5px] font-bold leading-[1.1] tracking-[-0.02em] text-foreground sm:text-[18px]">
          OUTBOARD <span className="text-cyan">MOTORS</span>
        </span>
        {!compact && (
          <span className="mt-1 font-mono text-[8.5px] uppercase tracking-[0.24em] text-muted-foreground">
            &amp; Boat Parts
          </span>
        )}
      </span>
    </span>
  );
}

export function TechLabel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <span className={`tech-label ${className}`}>{children}</span>;
}

export function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal ${visible ? "is-visible" : ""} ${className}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

export function Magnetic({ children, strength = 6 }: { children: ReactNode; strength?: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  return (
    <span
      ref={ref}
      className="inline-block"
      onMouseMove={(e) => {
        const el = ref.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width - 0.5) * strength * 2;
        const y = ((e.clientY - rect.top) / rect.height - 0.5) * strength * 2;
        el.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`;
      }}
      onMouseLeave={() => {
        if (ref.current) ref.current.style.transform = "translate(0,0)";
      }}
      style={{ transition: "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)" }}
    >
      {children}
    </span>
  );
}

export function SectionHead({
  kicker,
  title,
  copy,
  action,
  className = "",
}: {
  kicker: string;
  title: string;
  copy?: string;
  action?: { label: string; href: string };
  className?: string;
}) {
  return (
    <div className={`flex flex-col gap-6 md:flex-row md:items-end md:justify-between ${className}`}>
      <div className="max-w-2xl">
        <div className="mb-3 flex items-center gap-3">
          <span className="h-px w-8 bg-cyan/60" />
          <TechLabel>{kicker}</TechLabel>
        </div>
        <h2 className="font-display text-[clamp(1.75rem,3.2vw,2.6rem)] leading-tight">{title}</h2>
        {copy && (
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted-foreground">{copy}</p>
        )}
      </div>
      {action && (
        <a
          href={action.href}
          className="group inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-cyan"
        >
          {action.label}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </a>
      )}
    </div>
  );
}

const iconMap: Record<string, typeof Cog> = {
  engine: Gauge,
  gear: Cog,
  cooling: Snowflake,
  bolt: Zap,
  fuel: Fuel,
  spark: Sparkles,
  oil: Droplets,
  timing: Timer,
  trim: MoveVertical,
  prop: Fan,
  wrench: Wrench,
  steering: Navigation,
  racing: BatteryCharging,
  settings: Settings,
};

export function CategoryIcon({
  name,
  className = "h-4 w-4",
}: {
  name: string;
  className?: string;
}) {
  const Icon = iconMap[name] ?? Cog;
  return <Icon className={className} strokeWidth={1.4} />;
}

export function Pill({
  children,
  tone = "cyan",
}: {
  children: ReactNode;
  tone?: "cyan" | "signal" | "muted";
}) {
  const tones = {
    cyan: "border-cyan/30 text-cyan bg-cyan/5",
    signal: "border-amber-300 text-amber-700 bg-amber-50",
    muted: "border-slate-200 text-muted-foreground bg-slate-50",
  } as const;
  return (
    <span
      className={`inline-flex items-center gap-1.5 border px-2 py-1 font-mono text-[9.5px] uppercase tracking-[0.16em] ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

export function ExternalArrow() {
  return <ArrowUpRight className="h-3.5 w-3.5" />;
}
