import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { boatCategories } from "@/data/boats";

const AUTOPLAY_MS = 4200;

/**
 * Home page Boats department tile: a compact slider of real boat photographs
 * instead of a line illustration. Pauses on hover/focus and honours
 * prefers-reduced-motion.
 */
export function BoatCategoryTileSlider() {
  const slides = boatCategories;
  const count = slides.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(
      () => setIndex((current) => (current + 1) % count),
      AUTOPLAY_MS,
    );
    return () => window.clearInterval(timer);
  }, [paused, count]);

  const step = (direction: number) => setIndex((current) => (current + direction + count) % count);
  const slide = slides[index];

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="group overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-slate-900/5 lg:col-span-2"
    >
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="Boat types for sale"
        className="relative aspect-[16/11] overflow-hidden bg-slate-100"
      >
        {slides.map((item, position) => (
          <img
            key={item.slug}
            src={item.image}
            alt={`${item.label} for sale`}
            loading={position === 0 ? "eager" : "lazy"}
            aria-hidden={position !== index}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
              position === index ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-900/75 via-slate-900/10 to-transparent" />

        <span className="absolute left-3 top-3 rounded bg-white/90 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-slate-700">
          {index + 1} / {count} · {slide.label}
        </span>

        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3">
          <div className="flex items-center gap-1.5">
            {slides.map((item, position) => (
              <button
                key={item.slug}
                type="button"
                onClick={() => setIndex(position)}
                aria-label={`Show ${item.label}`}
                aria-current={position === index}
                className={`h-1.5 rounded-full transition-all ${
                  position === index ? "w-6 bg-white" : "w-1.5 bg-white/50 hover:bg-white/80"
                }`}
              />
            ))}
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous boat type"
              className="grid h-8 w-8 place-items-center rounded border border-white/40 bg-slate-900/30 text-white transition hover:bg-slate-900/60"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next boat type"
              className="grid h-8 w-8 place-items-center rounded border border-white/40 bg-slate-900/30 text-white transition hover:bg-slate-900/60"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <Link to="/boats" className="flex items-center justify-between gap-3 bg-[#1d689e] p-4">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.1em] text-white/70">
            New &amp; used complete boats
          </p>
          <h3 className="mt-1 text-[16px] font-semibold leading-tight text-white">Boats</h3>
        </div>
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/15 text-white transition group-hover:bg-primary group-hover:text-primary-foreground">
          <ArrowRight className="h-4 w-4" />
        </span>
      </Link>
    </div>
  );
}
