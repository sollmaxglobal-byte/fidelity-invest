import { Link } from "@tanstack/react-router";
import { Minus, Plus, ShieldCheck, Truck, X } from "lucide-react";
import { useCart } from "@/lib/store";
import { useCurrency } from "@/lib/currency";
import { storeInfo } from "@/data/site";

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
  } = useCart();
  const { format: money } = useCurrency();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[80]">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={closeCart} />
      <aside
        className="absolute inset-y-0 right-0 flex w-full max-w-[480px] flex-col bg-white shadow-2xl fade-in"
        aria-label="Shopping cart"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
          <h2 className="text-xl font-bold text-slate-900">
            Cart <span className="text-[13px] font-semibold text-slate-400">({count})</span>
          </h2>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close cart"
            className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 hover:text-slate-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-slate-100 text-slate-400">
              <Truck className="h-7 w-7" />
            </span>
            <p className="text-sm text-slate-500">Your cart is empty.</p>
            <Link to="/new-outboard-parts" onClick={closeCart} className="btn-signal">
              Browse outboard parts
            </Link>
          </div>
        ) : (
          <>
            <div className="border-b border-slate-200 px-5 py-4">
              <div className="flex items-center justify-between text-[11px] font-medium">
                <span className="text-slate-500">Free shipping threshold</span>
                <span className={subtotal >= storeInfo.freeShippingThreshold ? "text-cyan" : "text-slate-600"}>
                  {subtotal >= storeInfo.freeShippingThreshold
                    ? "Unlocked"
                    : `${money(Math.max(0, storeInfo.freeShippingThreshold - subtotal))} to go`}
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-primary transition-[width] duration-500"
                  style={{
                    width: `${Math.min(100, (subtotal / storeInfo.freeShippingThreshold) * 100)}%`,
                  }}
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-5">
              <div className="divide-y divide-slate-100">
                {lines.map((line) => (
                  <div key={line.id} className="flex gap-3 py-4">
                    <img
                      src={line.image}
                      alt=""
                      className="h-16 w-16 shrink-0 rounded-lg border border-slate-200 object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-[12.5px] leading-snug text-slate-700">
                        {line.name}
                      </p>
                      <p className="mt-1 text-[10px] uppercase tracking-[0.06em] text-slate-400">
                        {line.sku} · {line.weight} LB
                      </p>
                      <div className="mt-2 flex items-center justify-between">
                        <div className="flex items-center rounded-lg border border-slate-200">
                          <button
                            type="button"
                            onClick={() => setQty(line.id, line.qty - 1)}
                            className="grid h-7 w-7 place-items-center text-slate-500 hover:text-slate-900"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-7 text-center text-[11px] font-semibold">{line.qty}</span>
                          <button
                            type="button"
                            onClick={() => setQty(line.id, line.qty + 1)}
                            className="grid h-7 w-7 place-items-center text-slate-500 hover:text-slate-900"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <span className="text-[12.5px] font-semibold text-slate-900">
                          {money(line.price * line.qty)}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => remove(line.id)}
                      className="self-start text-slate-300 transition hover:text-signal"
                      aria-label={`Remove ${line.name}`}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-slate-200 px-5 py-4">
              <div className="mb-3 grid grid-cols-2 gap-2 rounded-lg bg-slate-50 p-3">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.06em] text-slate-500">
                    Gross weight
                  </p>
                  <p className="mt-1 text-[13px] font-semibold text-slate-900">
                    {weight.toFixed(1)} lb
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] uppercase tracking-[0.06em] text-slate-500">
                    Est. freight
                  </p>
                  <p className="mt-1 text-[13px] font-semibold text-slate-900">
                    {shipping === 0 ? "Included" : money(shipping)}
                  </p>
                </div>
              </div>
              <div className="space-y-1.5 text-[12px]">
                <div className="flex justify-between text-slate-500">
                  <span>Subtotal · {count} items</span>
                  <span>{money(subtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Freight</span>
                  <span>{shipping === 0 ? "Included" : money(shipping)}</span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-2 text-[14px] font-bold text-slate-900">
                  <span>Total</span>
                  <span>{money(total)}</span>
                </div>
              </div>
              <Link to="/checkout" onClick={closeCart} className="btn-signal mt-4 w-full">
                Proceed to checkout
              </Link>
              <button
                type="button"
                onClick={closeCart}
                className="mt-2 w-full py-2 text-center text-[12px] font-medium text-slate-500 hover:text-slate-900"
              >
                Continue shopping
              </button>
              <p className="mt-3 flex items-center justify-center gap-1.5 text-[10px] text-slate-400">
                <ShieldCheck className="h-3 w-3" /> Secure checkout · Scottsville, Kentucky
              </p>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
