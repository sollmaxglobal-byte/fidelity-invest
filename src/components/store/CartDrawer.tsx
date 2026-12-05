import { Link } from "@tanstack/react-router";
import { Minus, Plus, ShieldCheck, Truck, X } from "lucide-react";
import { useCart } from "@/lib/store";
import { useCurrency } from "@/lib/currency";
import { storeInfo } from "@/data/site";
import { TechLabel } from "@/components/store/Brand";

export function CartDrawer() {
  const {
    lines,
    count,
    subtotal,
    shipping,
    total,
    weight,
    isOpen,
    closeCart,
    setQty,
    remove,
    freeShipRemaining,
    freeShipProgress,
  } = useCart();
  const { format: money } = useCurrency();

  if (!isOpen) return null;

  const onlyParts = lines.every((l) => l.kind === "part");

  return (
    <div className="fixed inset-0 z-[80]">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={closeCart} />
      <aside
        className="absolute inset-y-0 right-0 flex w-full max-w-[480px] flex-col border-l border-white/12 bg-[#0a0e12] shadow-2xl fade-in"
        aria-label="Shopping cart"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <div>
            <TechLabel>Fleet manifest</TechLabel>
            <h2 className="mt-1 font-display text-xl">
              Cart{" "}
              <span className="font-mono text-sm text-cyan">
                [{String(count).padStart(2, "0")}]
              </span>
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close cart"
            className="grid h-9 w-9 place-items-center border border-white/15 text-white/60 transition hover:border-white/40 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <span className="grid h-16 w-16 place-items-center border border-white/10 text-white/25">
              <Truck className="h-7 w-7" />
            </span>
            <p className="text-sm text-white/60">Your manifest is empty.</p>
            <Link to="/new-outboard-parts" onClick={closeCart} className="btn-signal">
              Browse outboard parts
            </Link>
          </div>
        ) : (
          <>
            <div className="border-b border-white/10 px-5 py-4">
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em]">
                <span className="text-white/50">Free shipping threshold</span>
                <span
                  className={
                    subtotal >= storeInfo.freeShippingThreshold ? "text-cyan" : "text-white/70"
                  }
                >
                  {subtotal >= storeInfo.freeShippingThreshold
                    ? "Unlocked"
                    : `${money(Math.max(0, storeInfo.freeShippingThreshold - subtotal))} to go`}
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full bg-white/10">
                <div
                  className="h-full bg-cyan transition-[width] duration-500"
                  style={{
                    width: `${Math.min(100, (subtotal / storeInfo.freeShippingThreshold) * 100)}%`,
                  }}
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-5">
              <div className="divide-y divide-white/8">
                {lines.map((line) => (
                  <div key={line.id} className="flex gap-3 py-4">
                    <img
                      src={line.image}
                      alt=""
                      className="h-16 w-16 shrink-0 border border-white/10 object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-[12.5px] leading-snug text-white/85">
                        {line.name}
                      </p>
                      <p className="mt-1 font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/35">
                        {line.sku} · {line.weight} LB
                      </p>
                      <div className="mt-2 flex items-center justify-between">
                        <div className="flex items-center border border-white/15">
                          <button
                            type="button"
                            onClick={() => setQty(line.id, line.qty - 1)}
                            className="grid h-7 w-7 place-items-center text-white/60 hover:text-white"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-7 text-center font-mono text-[11px]">{line.qty}</span>
                          <button
                            type="button"
                            onClick={() => setQty(line.id, line.qty + 1)}
                            className="grid h-7 w-7 place-items-center text-white/60 hover:text-white"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <span className="font-mono text-[12px] text-white">
                          {money(line.price * line.qty)}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => remove(line.id)}
                      className="self-start text-white/25 transition hover:text-signal"
                      aria-label={`Remove ${line.name}`}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-white/10 px-5 py-4">
              <div className="mb-3 grid grid-cols-2 gap-2 border border-white/10 p-3">
                <div>
                  <TechLabel>Gross weight</TechLabel>
                  <p className="mt-1 font-mono text-[13px] text-white">{weight.toFixed(1)} lb</p>
                </div>
                <div className="text-right">
                  <TechLabel>Est. freight</TechLabel>
                  <p className="mt-1 font-mono text-[13px] text-white">
                    {shipping === 0 ? "Included" : money(shipping)}
                  </p>
                </div>
              </div>
              <div className="space-y-1.5 font-mono text-[11px] uppercase tracking-[0.12em]">
                <div className="flex justify-between text-white/55">
                  <span>Subtotal · {count} items</span>
                  <span>{money(subtotal)}</span>
                </div>
                <div className="flex justify-between text-white/55">
                  <span>Freight</span>
                  <span>{shipping === 0 ? "Included" : money(shipping)}</span>
                </div>
                <div className="flex justify-between border-t border-white/10 pt-2 text-white">
                  <span>Total</span>
                  <span className="text-cyan">{money(total)}</span>
                </div>
              </div>
              <Link to="/checkout" onClick={closeCart} className="btn-signal mt-4 w-full">
                Proceed to checkout
              </Link>
              <button
                type="button"
                onClick={closeCart}
                className="mt-2 w-full py-2 text-center font-mono text-[10px] uppercase tracking-[0.18em] text-white/45 hover:text-white"
              >
                Continue shopping
              </button>
              <p className="mt-3 flex items-center justify-center gap-1.5 text-[10px] text-white/35">
                <ShieldCheck className="h-3 w-3" /> Secure checkout · Scottsville, Kentucky
              </p>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
