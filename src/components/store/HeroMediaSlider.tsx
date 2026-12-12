import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Play } from "lucide-react";

const IMAGE_MS = 6000;
const VIDEO_MS = 9000;

type HeroSlide = {
  kind: "image" | "video";
  src: string;
  poster?: string;
  alt: string;
  label: string;
  tag: string;
};

const slides: HeroSlide[] = [
  {
    kind: "image",
    src: "/hero/outboard-yamaha-dock.jpg",
    alt: "Yamaha outboard motor on a speedboat at a wooden slipway",
    label: "Yamaha four-stroke · docked",
    tag: "New & used",
  },
  {
    kind: "video",
    src: "/hero/outboard-engine-closeup.mp4",
    poster: "/hero/poster-engine-closeup.jpg",
    alt: "Close-up of a running outboard engine on the water",
    label: "Four-stroke · running",
    tag: "Video",
  },
  {
    kind: "image",
    src: "/hero/outboard-motor-on-boat.jpg",
    alt: "Outboard motor mounted on the transom of a small boat",
    label: "Tiller outboard · on the water",
    tag: "New & used",
  },
  {
    kind: "video",
    src: "/hero/outboard-speedboat.mp4",
    poster: "/hero/poster-speedboat.jpg",
    alt: "Speedboat running at speed on open water",
    label: "On the plane · 2.5–425 HP",
    tag: "Video",
  },
  {
    kind: "image",
    src: "/hero/outboard-johnson-closeup.jpg",
    alt: "Close-up of a Johnson outboard motor fitted to a boat",
    label: "Johnson outboard · close-up",
    tag: "OEM & aftermarket",
  },
  {
    kind: "video",
    src: "/hero/outboard-rowboat.mp4",
    poster: "/hero/poster-rowboat.jpg",
    alt: "Man steering a small boat with an outboard motor in calm water",
    label: "Portable outboard · calm water",
    tag: "Video",
  },
  {
    kind: "image",
    src: "/hero/outboard-propeller-sunset.jpg",
    alt: "Stainless steel propellers on outboard lower units at sunset",
    label: "Props & lower units",
    tag: "Lower units",
  },
  {
    kind: "image",
    src: "/hero/outboards-rib-dock.jpg",
    alt: "Inflatable boats fitted with outboard motors at the dock",
    label: "RIBs rigged & ready",
    tag: "RIB & inflatables",
  },
];

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Home page hero media: a slider of real outboard photographs mixed with
 * autoplaying muted clips. Advances on a timer, pauses on hover, and honours
 * prefers-reduced-motion.
 */
export function HeroMediaSlider({ className = "" }: { className?: string }) {
  const count = slides.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const videos = useRef<(HTMLVideoElement | null)[]>([]);

  useEffect(() => {
    if (paused || prefersReducedMotion()) return;
    const wait = slides[index].kind === "video" ? VIDEO_MS : IMAGE_MS;
    const timer = window.setTimeout(() => setIndex((current) => (current + 1) % count), wait);
    return () => window.clearTimeout(timer);
  }, [index, paused, count]);

  // Only the visible clip plays.
  useEffect(() => {
    videos.current.forEach((video, position) => {
      if (!video) return;
      if (position === index && !paused && !prefersReducedMotion()) {
        void video.play().catch(() => {});
      } else {
        video.pause();
      }
    });
  }, [index, paused]);

  const step = (direction: number) => setIndex((current) => (current + direction + count) % count);
  const slide = slides[index];

  return (
    <figure
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className={`group relative overflow-hidden rounded-xl border border-white/15 shadow-2xl shadow-black/40 ${className}`}
    >
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="Outboard motors and boats"
        className="relative aspect-[4/5] w-full overflow-hidden bg-[#0b1724]"
      >
        {slides.map((item, position) => (
          <div
            key={item.src}
            aria-hidden={position !== index}
            className={`absolute inset-0 transition-opacity duration-700 ${
              position === index ? "opacity-100" : "opacity-0"
            }`}
          >
            {item.kind === "video" ? (
              <video
                ref={(element) => {
                  videos.current[position] = element;
                }}
                src={item.src}
                poster={item.poster}
                muted
                loop
                playsInline
                preload={position === index ? "auto" : "none"}
                aria-label={item.alt}
                className="h-full w-full object-cover"
              />
            ) : (
              <img
                src={item.src}
                alt={item.alt}
                loading={position === 0 ? "eager" : "lazy"}
                className="h-full w-full object-cover"
              />
            )}
          </div>
        ))}

        {slide.kind === "video" && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded bg-slate-900/55 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-white backdrop-blur">
            <Play className="h-2.5 w-2.5 fill-current" /> Playing
          </span>
        )}

        <div className="absolute inset-x-0 bottom-[3.3rem] flex items-center justify-between gap-2 px-3">
          <div className="flex items-center gap-1.5">
            {slides.map((item, position) => (
              <button
                key={item.src}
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
              aria-label="Previous outboard photo"
              className="grid h-8 w-8 place-items-center rounded border border-white/40 bg-slate-900/30 text-white transition hover:bg-slate-900/60"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next outboard photo"
              className="grid h-8 w-8 place-items-center rounded border border-white/40 bg-slate-900/30 text-white transition hover:bg-slate-900/60"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <figcaption className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 bg-gradient-to-t from-[#0b1724]/95 via-[#0b1724]/55 to-transparent px-4 pb-3 pt-10">
        <span className="truncate font-mono text-[9px] uppercase tracking-[0.18em] text-white/85">
          {slide.label}
        </span>
        <span className="shrink-0 rounded bg-white/15 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-white">
          {slide.tag}
        </span>
      </figcaption>
    </figure>
  );
}
