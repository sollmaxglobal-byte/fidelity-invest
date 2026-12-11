import { createFileRoute, Link } from "@tanstack/react-router";
import { Minus, Plus, ShieldCheck, Trash2, Truck } from "lucide-react";
import { useCart } from "@/lib/store";
import { useCurrency } from "@/lib/currency";
import { storeInfo } from "@/data/site";
import { engines } from "@/data/engines";
import { Breadcrumbs } from "@/components/store/PageParts";

export const Route = createFileRoute("/cart")({
  head: () => ({ meta: [{ title: "Cart — Outboard Motors & Boat Parts" }] }),
  component: CartPage,
});

function CartPage() {
  const {
    lines,
    subtotal,
    shipping,
    total,
    weight,
    count,
    setQty,
    remove,
    freeShipRemaining,
    freeShipProgress,
  } = useCart();
  const { format: money } = useCurrency();

  const productSlug = (id: string, kind: string) => {
    if (kind === "engine") {
      const found = engines.find((e) => e.id === id);
      return found ? `engine-${found.slug}` : id;
    }
    return id;
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 lg:px-8 lg:py-12">
      <Breadcrumbs items={[{ label: "Cart" }]} />
      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="tech-label">Fleet manifest</span>
          <h1 className="mt-2 font-display text-[clamp(1.9rem,3.6vw,3rem)]">Your cart</h1>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500">
          {count} item{count === 1 ? "" : "s"} · {weight.toFixed(1)} lb gross
        </span>
      </div>

      {lines.length === 0 ? (
        <div className="mt-10 border border-slate-200 bg-white p-14 text-center">
          <Truck className="mx-auto h-8 w-8 text-slate-300" />
          <p className="mt-4 text-sm text-slate-600">No parts on the manifest yet.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/new-outboard-parts" className="btn-signal">
              Shop outboard parts
            </Link>
            <Link to="/used-outboard-engines" className="btn-ghost">
              Browse used engines
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1.5fr_0.7fr]">
          <div className="border border-slate-200 bg-white">
            <div className="hidden grid-cols-[1fr_120px_140px_40px] gap-4 border-b border-slate-200 px-4 py-3 font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500 sm:grid">
              <span>Component</span>
              <span className="text-center">Qty</span>
              <span className="text-right">Line total</span>
              <span />
            </div>
            <div className="divide-y divide-slate-200">
              {lines.map((line) => (
                <div
                  key={line.id}
                  className="grid grid-cols-[1fr_auto] items-center gap-3 px-4 py-4 sm:grid-cols-[1fr_120px_140px_40px]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <img
                      src={line.image}
                      alt=""
                      className="h-16 w-16 shrink-0 border border-slate-200 object-cover"
                    />
                    <div className="min-w-0">
                      <Link
                        to="/product/$slug"
                        params={{ slug: productSlug(line.id, line.kind) }}
                        className="line-clamp-2 text-[13px] text-slate-800 hover:text-slate-900"
                      >
                        {line.name}
                      </Link>
                      <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
                        {line.sku} · {line.weight} lb · {money(line.price)} ea
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-center border border-slate-300">
                    <button
                      type="button"
                      onClick={() => setQty(line.id, line.qty - 1)}
                      className="grid h-8 w-8 place-items-center text-slate-600 hover:text-slate-900"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-8 text-center font-mono text-[11px]">{line.qty}</span>
                    <button
                      type="button"
                      onClick={() => setQty(line.id, line.qty + 1)}
                      className="grid h-8 w-8 place-items-center text-slate-600 hover:text-slate-900"
                      aria-label="Increase quantity"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>

                  <span className="hidden text-right font-mono text-[13px] text-slate-900 sm:block">
                    {money(line.price * line.qty)}
                  </span>

                  <button
                    type="button"
                    onClick={() => remove(line.id)}
                    className="justify-self-end text-slate-400 hover:text-signal"
                    aria-label={`Remove ${line.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <aside className="lg:sticky lg:top-[150px] lg:self-start">
            <div className="border border-slate-200 bg-white p-5">
              <span className="tech-label">Order summary</span>

              <div className="mt-4">
                <div className="flex justify-between font-mono text-[9.5px] uppercase tracking-[0.12em] text-slate-500">
                  <span>Free shipping</span>
                  <span>
                    {freeShipRemaining === 0 ? "Unlocked" : `${money(freeShipRemaining)} away`}
                  </span>
                </div>
                <div className="mt-2 h-1.5 bg-slate-200">
                  <div
                    className="h-full bg-cyan transition-all"
                    style={{ width: `${freeShipProgress}%` }}
                  />
                </div>
              </div>

              <div className="mt-5 space-y-2 font-mono text-[11px] uppercase tracking-[0.1em]">
                <div className="flex justify-between text-slate-500">
                  <span>Subtotal</span>
                  <span>{money(subtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Freight · {weight.toFixed(1)} lb</span>
                  <span>{shipping === 0 ? "Included" : money(shipping)}</span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-3 text-[13px] text-slate-900">
                  <span>Total</span>
                  <span className="text-cyan">{money(total)}</span>
                </div>
              </div>

              <Link to="/checkout" className="btn-signal mt-5 w-full">
                Proceed to checkout
              </Link>
              <Link
                to="/new-outboard-parts"
                className="mt-2 block text-center font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500 hover:text-slate-900"
              >
                Continue shopping
              </Link>
              <p className="mt-4 flex items-center justify-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-slate-400">
                <ShieldCheck className="h-3 w-3" /> Secure · {storeInfo.phone}
              </p>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
