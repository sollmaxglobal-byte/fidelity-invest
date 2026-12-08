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

/** Time-based promotion banner, styled after the reference store's scheduled sale. */
export function SaleBanner() {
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
    <div className="bg-gradient-to-br from-[#c0392b] to-[#e05a43] text-white">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between lg:px-8">
        <div className="flex items-start gap-2.5">
          <Tag className="mt-0.5 h-4 w-4 shrink-0 text-white/90" />
          <div>
            <p className="text-[13.5px] font-bold leading-snug">{saleBanner.title}</p>
            <p className="text-[11.5px] leading-snug text-[#ffe] opacity-95">{saleBanner.copy}</p>
          </div>
        </div>
        <div className="shrink-0 sm:text-right">
          <p className="text-[10px] uppercase tracking-[0.14em] text-[#ffe] opacity-95">Ends in</p>
          <p className="text-[20px] font-extrabold tabular-nums tracking-[0.06em]">
            {remaining === null ? "—" : formatRemaining(remaining)}
          </p>
        </div>
      </div>
    </div>
  );
}
