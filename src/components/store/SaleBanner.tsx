import { useEffect, useState } from "react";
import { Tag } from "lucide-react";
import { saleBanner } from "@/data/site";

function formatRemaining(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${days}d ${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

/** Time-based promotion card, styled after the reference store's scheduled sale. */
export function SaleBanner({ className = "" }: { className?: string }) {
  // Starts empty so the server and client markup match, then ticks every second.
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const remaining = now === null ? null : saleBanner.endsAt - now;
  if (remaining !== null && remaining <= 0) return null;

  return (
    <div
      className={`rounded-xl bg-gradient-to-br from-[#c0392b] to-[#e05a43] px-5 py-4 text-white sm:px-6 ${className}`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <div className="flex items-start gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/15">
            <Tag className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-[17px] font-bold leading-snug text-white sm:text-[20px]">
              {saleBanner.title}
            </h3>
            <p className="mt-0.5 text-[12px] leading-snug text-white/90">{saleBanner.copy}</p>
          </div>
        </div>
        <div className="shrink-0 sm:text-right">
          <p className="text-[10px] uppercase tracking-[0.14em] text-white/85">Ends in</p>
          <p className="text-[22px] font-extrabold tabular-nums tracking-[0.04em] sm:text-[24px]">
            {remaining === null ? "—" : formatRemaining(remaining)}
          </p>
        </div>
      </div>
    </div>
  );
}
