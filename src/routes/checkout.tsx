import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, Check, Lock, ShieldCheck } from "lucide-react";
import { money, useCart } from "@/lib/store";
import { storeInfo } from "@/data/site";
import { Breadcrumbs } from "@/components/store/PageParts";

export const Route = createFileRoute("/checkout")({
  head: () => ({ meta: [{ title: "Checkout — Outboard Motors & Boat Parts" }] }),
  component: CheckoutPage,
});

type Placed = { number: string; email: string; total: number; method: string };

function CheckoutPage() {
  const { lines, subtotal, shipping, total, weight, count, clear } = useCart();
  const [method, setMethod] = useState("ground");
  const [placed, setPlaced] = useState<Placed | null>(null);
  const [email, setEmail] = useState("");

  const methods = [
    {
      id: "ground",
      label: "Ground freight",
      note: "3–6 business days · UPS / FedEx",
      price: shipping,
    },
    {
      id: "express",
      label: "Express freight",
      note: "1–2 business days · signature required",
      price: Math.round((shipping + 45) * 100) / 100,
    },
    {
      id: "pickup",
      label: "Local pickup",
      note: "Scottsville, KY · ready in 1 business day",
      price: 0,
    },
  ];

  const active = methods.find((m) => m.id === method) ?? methods[0];
  const orderTotal = subtotal + active.price;

  if (placed) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 lg:py-24">
        <div className="border border-cyan/40 bg-[#0c1218] p-8 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-cyan/60 text-cyan">
            <Check className="h-6 w-6" />
          </span>
          <span className="mt-5 block font-mono text-[10px] uppercase tracking-[0.24em] text-cyan">
            Order received
          </span>
          <h1 className="mt-2 font-display text-[clamp(1.9rem,4vw,2.8rem)]">Manifest logged</h1>
          <p className="mx-auto mt-3 max-w-md text-sm text-white/55">
            Order <span className="font-mono text-white">{placed.number}</span> is queued for
            review. Our team confirms stock, freight and payment before dispatch.
          </p>

          <div className="mx-auto mt-6 max-w-sm space-y-2 border border-white/10 p-4 text-left font-mono text-[11px] uppercase tracking-[0.1em] text-white/55">
            <div className="flex justify-between">
              <span>Confirmation</span>
              <span className="text-white/85">{placed.email}</span>
            </div>
            <div className="flex justify-between">
              <span>Delivery</span>
              <span className="text-white/85">{placed.method}</span>
            </div>
            <div className="flex justify-between border-t border-white/10 pt-2 text-white">
              <span>Total</span>
              <span className="text-cyan">{money(placed.total)}</span>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link to="/new-outboard-parts" className="btn-signal">
              Continue shopping
            </Link>
            <Link to="/" className="btn-ghost">
              Return home
            </Link>
          </div>
          <p className="mt-6 font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30">
            Questions? {storeInfo.phone} · {storeInfo.hours}
          </p>
        </div>
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-4xl">Nothing to check out</h1>
        <p className="mt-3 text-sm text-white/55">Add components to your manifest first.</p>
        <Link to="/new-outboard-parts" className="btn-signal mt-6">
          Browse parts
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 lg:px-8 lg:py-12">
      <Breadcrumbs items={[{ label: "Cart", href: "/cart" }, { label: "Checkout" }]} />

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.3fr_0.7fr]">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setPlaced({
              number: `OBP-${Math.floor(100000 + Math.random() * 899999)}`,
              email: email || "customer@example.com",
              total: orderTotal,
              method: active.label,
            });
            clear();
          }}
        >
          <div className="flex items-end justify-between">
            <div>
              <span className="tech-label">Secure checkout</span>
              <h1 className="mt-2 font-display text-[clamp(1.8rem,3.4vw,2.6rem)]">
                Complete your order
              </h1>
            </div>
            <Link
              to="/cart"
              className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white/40 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Cart
            </Link>
          </div>

          <fieldset className="mt-7 border border-white/10 bg-[#0c1218] p-5">
            <legend className="px-2 font-mono text-[9.5px] uppercase tracking-[0.18em] text-cyan">
              01 · Contact
            </legend>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-white/40">
                  Email address *
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="field"
                  placeholder="you@example.com"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-white/40">
                  First name *
                </span>
                <input required className="field" placeholder="First" />
              </label>
              <label className="block">
                <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-white/40">
                  Last name *
                </span>
                <input required className="field" placeholder="Last" />
              </label>
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-white/40">
                  Phone *
                </span>
                <input required type="tel" className="field" placeholder="(000) 000-0000" />
              </label>
            </div>
          </fieldset>

          <fieldset className="mt-4 border border-white/10 bg-[#0c1218] p-5">
            <legend className="px-2 font-mono text-[9.5px] uppercase tracking-[0.18em] text-cyan">
              02 · Delivery address
            </legend>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-white/40">
                  Street address *
                </span>
                <input required className="field" placeholder="Street address" />
              </label>
              <label className="block">
                <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-white/40">
                  City *
                </span>
                <input required className="field" placeholder="City" />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-white/40">
                    State *
                  </span>
                  <input required className="field" placeholder="KY" />
                </label>
                <label className="block">
                  <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-white/40">
                    ZIP *
                  </span>
                  <input required inputMode="numeric" className="field" placeholder="42164" />
                </label>
              </div>
            </div>
          </fieldset>

          <fieldset className="mt-4 border border-white/10 bg-[#0c1218] p-5">
            <legend className="px-2 font-mono text-[9.5px] uppercase tracking-[0.18em] text-cyan">
              03 · Freight method
            </legend>
            <div className="space-y-2">
              {methods.map((m) => (
                <label
                  key={m.id}
                  className={`flex cursor-pointer items-center justify-between gap-3 border p-3 transition ${
                    method === m.id
                      ? "border-cyan/50 bg-cyan/[0.06]"
                      : "border-white/10 hover:border-white/25"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="method"
                      checked={method === m.id}
                      onChange={() => setMethod(m.id)}
                      className="accent-[#00D1FF]"
                    />
                    <span>
                      <span className="block text-[13px] text-white/85">{m.label}</span>
                      <span className="block font-mono text-[9px] uppercase tracking-[0.12em] text-white/35">
                        {m.note}
                      </span>
                    </span>
                  </span>
                  <span className="font-mono text-[11px] text-white/70">
                    {m.price === 0 ? "Free" : money(m.price)}
                  </span>
                </label>
              ))}
            </div>
            <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.12em] text-white/30">
              Gross weight {weight.toFixed(1)} lb · oversize freight quoted before dispatch
            </p>
          </fieldset>

          <fieldset className="mt-4 border border-white/10 bg-[#0c1218] p-5">
            <legend className="px-2 font-mono text-[9.5px] uppercase tracking-[0.18em] text-cyan">
              04 · Payment
            </legend>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-white/40">
                  Name on card *
                </span>
                <input required className="field" placeholder="Name on card" />
              </label>
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-white/40">
                  Card number *
                </span>
                <input
                  required
                  inputMode="numeric"
                  className="field"
                  placeholder="0000 0000 0000 0000"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-white/40">
                  Expiry *
                </span>
                <input required className="field" placeholder="MM / YY" />
              </label>
              <label className="block">
                <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-white/40">
                  CVC *
                </span>
                <input required className="field" placeholder="CVC" />
              </label>
            </div>
            <p className="mt-3 flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-white/30">
              <Lock className="h-3 w-3" /> Demonstration storefront — no payment is processed.
            </p>
          </fieldset>

          <button type="submit" className="btn-signal mt-5 w-full">
            Place order · {money(orderTotal)}
          </button>
        </form>

        <aside className="lg:sticky lg:top-[150px] lg:self-start">
          <div className="border border-white/10 bg-[#0c1218] p-5">
            <span className="tech-label">Order summary</span>
            <div className="mt-4 max-h-[300px] divide-y divide-white/8 overflow-y-auto">
              {lines.map((line) => (
                <div key={line.id} className="flex gap-3 py-3">
                  <img
                    src={line.image}
                    alt=""
                    className="h-12 w-12 shrink-0 border border-white/10 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-[11.5px] leading-snug text-white/75">
                      {line.name}
                    </p>
                    <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/30">
                      Qty {line.qty}
                    </p>
                  </div>
                  <span className="font-mono text-[11px] text-white/80">
                    {money(line.price * line.qty)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-2 border-t border-white/10 pt-3 font-mono text-[11px] uppercase tracking-[0.1em]">
              <div className="flex justify-between text-white/50">
                <span>Subtotal · {count}</span>
                <span>{money(subtotal)}</span>
              </div>
              <div className="flex justify-between text-white/50">
                <span>{active.label}</span>
                <span>{active.price === 0 ? "Free" : money(active.price)}</span>
              </div>
              <div className="flex justify-between border-t border-white/10 pt-3 text-[13px] text-white">
                <span>Total</span>
                <span className="text-cyan">{money(orderTotal)}</span>
              </div>
            </div>

            <p className="mt-4 flex items-start gap-2 text-[11px] leading-relaxed text-white/40">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan" />
              Every order is reviewed by our team for fitment, stock and freight before it ships.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
