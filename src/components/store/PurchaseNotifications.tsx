import { useEffect, useRef, useState } from "react";
import { BadgeCheck, X } from "lucide-react";
import { useCurrency } from "@/lib/currency";
import {
  buyers,
  purchases,
  randomBuyerName,
  type Buyer,
  type Purchase,
} from "@/data/purchaseNotifications";

type Notice = {
  buyer: Buyer;
  name: string;
  purchase: Purchase;
  minutesAgo: number;
};

const FIRST_DELAY = 4000;
const VISIBLE_FOR = 8000;
const GAP = 14000;

export function PurchaseNotifications() {
  const [notice, setNotice] = useState<Notice | null>(null);
  const lastPurchase = useRef(-1);
  const { format: money } = useCurrency();

  useEffect(() => {
    let showTimer: ReturnType<typeof setTimeout> | undefined;
    let hideTimer: ReturnType<typeof setTimeout> | undefined;
    let stopped = false;

    const nextNotice = (): Notice => {
      let index = Math.floor(Math.random() * purchases.length);
      if (index === lastPurchase.current) index = (index + 1) % purchases.length;
      lastPurchase.current = index;
      return {
        buyer: buyers[Math.floor(Math.random() * buyers.length)],
        name: randomBuyerName(),
        purchase: purchases[index],
        minutesAgo: 1 + Math.floor(Math.random() * 24),
      };
    };

    const cycle = (delay: number) => {
      showTimer = setTimeout(() => {
        if (stopped) return;
        setNotice(nextNotice());
        hideTimer = setTimeout(() => {
          if (!stopped) setNotice(null);
        }, VISIBLE_FOR);
        cycle(GAP + Math.random() * 8000);
      }, delay);
    };

    cycle(FIRST_DELAY);

    return () => {
      stopped = true;
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  if (!notice) return null;

  return (
    <div className="pointer-events-none fixed inset-x-3 bottom-3 z-40 sm:inset-x-auto sm:bottom-4 sm:left-4 sm:w-[340px]">
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-auto animate-in fade-in slide-in-from-bottom-2 border border-cyan/25 bg-[#0b1117]/95 shadow-[0_18px_50px_-18px_rgba(0,0,0,0.9)] backdrop-blur duration-500"
      >
        <span className="block h-px w-full bg-gradient-to-r from-cyan/70 via-cyan/20 to-transparent" />
        <div className="flex items-start gap-3 p-3.5">
          <span
            aria-hidden
            className="grid h-11 w-11 shrink-0 place-items-center border border-white/10 bg-[#0f1720] text-xl leading-none"
          >
            {notice.buyer.flag}
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <p className="truncate text-[12.5px] font-semibold leading-none text-white">
                {notice.name}
              </p>
              <span className="inline-flex items-center gap-1 border border-cyan/30 bg-cyan/10 px-1.5 py-0.5 font-mono text-[8.5px] font-bold uppercase tracking-[0.14em] text-cyan">
                <BadgeCheck className="h-3 w-3" aria-hidden />
                Verified
              </span>
            </div>
            <p className="mt-1 font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/45">
              {notice.buyer.city}, {notice.buyer.country}
            </p>
            <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-snug text-white/85">
              <span className="text-white/55">has just purchased</span> {notice.purchase.item}
            </p>
            <p className="mt-1 font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/35">
              {money(notice.purchase.price)} · {notice.minutesAgo} min ago
            </p>
          </div>

          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Dismiss purchase notification"
            className="-mr-1 -mt-1 grid h-7 w-7 shrink-0 place-items-center text-white/35 transition hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
