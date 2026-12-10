import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { boatCategories } from "@/data/boats";

const AUTOPLAY_MS = 5200;

/**
 * Photo slider of the boat types sold in the Boats department. Mobile first:
 * swipe on touch, dots and arrows in a compact control bar, autoplay paused on
 * hover, focus and reduced-motion preferences.
 */
export function BoatShowcaseSlider() {
  const slides = boatCategories;
  const count = slides.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStart = useRef<number | null>(null);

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
      role="region"
      aria-roledescription="carousel"
      aria-label="Boat types for sale"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="w-full"
    >
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-[#0b1724] shadow-sm shadow-slate-900/10">
        <div
          className="relative aspect-[4/3] sm:aspect-[16/11]"
          onTouchStart={(event) => {
            touchStart.current = event.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(event) => {
            const start = touchStart.current;
            touchStart.current = null;
            if (start === null) return;
            const delta = (event.changedTouches[0]?.clientX ?? start) - start;
            if (Math.abs(delta) > 40) step(delta < 0 ? 1 : -1);
          }}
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
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#071320]/90 via-[#071320]/25 to-transparent" />

          <span className="absolute left-3 top-3 rounded bg-white/90 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-slate-700">
            {index + 1} / {count} · boat types
          </span>

          <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4">
            <h2 className="font-display text-[1.35rem] leading-tight text-white sm:text-2xl">
              {slide.label}
            </h2>
            <p className="mt-1 max-w-md text-[12px] leading-relaxed text-white/75 sm:text-[13px]">
              {slide.description}
            </p>
            <Link
              to="/boats"
              search={{ type: slide.slug }}
              className="mt-2.5 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white underline-offset-4 hover:underline"
            >
              Shop {slide.label.toLowerCase()} <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-white/10 bg-white px-3 py-2.5">
          <div className="flex flex-1 items-center gap-1.5">
            {slides.map((item, position) => (
              <button
                key={item.slug}
                type="button"
                onClick={() => setIndex(position)}
                aria-label={`Show ${item.label}`}
                aria-current={position === index}
                className={`h-1.5 rounded-full transition-all ${
                  position === index ? "w-6 bg-cyan" : "w-1.5 bg-slate-300 hover:bg-slate-400"
                }`}
              />
            ))}
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous boat type"
              className="grid h-8 w-8 place-items-center rounded border border-slate-200 text-slate-600 transition hover:border-cyan/50 hover:text-cyan"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next boat type"
              className="grid h-8 w-8 place-items-center rounded border border-slate-200 text-slate-600 transition hover:border-cyan/50 hover:text-cyan"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
