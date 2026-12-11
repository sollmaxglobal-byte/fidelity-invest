import { useEffect, useState } from "react";
import { Tag } from "lucide-react";
import { useHomeDiscount } from "@/lib/site-content";

function formatRemaining(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${days}d ${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

/**
 * Promotion card for the discount the administrator flagged to show on the
 * homepage. Renders nothing when no promotion is running.
 */
export function SaleBanner({ className = "" }: { className?: string }) {
  const discount = useHomeDiscount();
  // Starts empty so the server and client markup match, then ticks every second.
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  if (!discount) return null;

  const endsAt = discount.ends_at ? new Date(discount.ends_at).getTime() : null;
  const remaining = endsAt === null ? null : endsAt - (now ?? endsAt);
  if (endsAt !== null && remaining !== null && remaining <= 0) return null;

  const value =
    discount.kind === "percent"
      ? `${Number(discount.value)}% off`
      : `$${Number(discount.value).toFixed(2)} off`;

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
              {discount.label}
            </h3>
            <p className="mt-0.5 text-[12px] leading-snug text-white/90">
              {value} — use code <span className="font-mono font-bold">{discount.code}</span> at
              checkout.
            </p>
          </div>
        </div>
        {endsAt !== null && (
          <div className="shrink-0 sm:text-right">
            <p className="text-[10px] uppercase tracking-[0.14em] text-white/85">Ends in</p>
            <p className="text-[22px] font-extrabold tabular-nums tracking-[0.04em] sm:text-[24px]">
              {remaining === null ? "—" : formatRemaining(remaining)}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
