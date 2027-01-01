import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowLeftRight,
  Banknote,
  Bitcoin,
  Building2,
  Check,
  CreditCard,
  Globe,
  Landmark,
  Mail,
  MessageCircle,
  Send,
  ShieldCheck,
  Smartphone,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { useCart, type CartLine } from "@/lib/store";
import { useCurrency } from "@/lib/currency";
import { storeInfo, whatsappHref, type Warehouse } from "@/data/site";
import { Breadcrumbs } from "@/components/store/PageParts";
import { dbUntyped } from "@/integrations/supabase/untyped";
import { COUNTRIES, countryName, detectCountryCode, warehouseForCountry } from "@/lib/country";
import {
  buildOrderMessage,
  generateOrderNumber,
  generateTransactionRef,
  type OrderPaymentMethod,
} from "@/lib/order-message";
import { paymentMethods, paymentMethodLabel, type PaymentMethodId } from "@/data/paymentMethods";
import { loadGateways, type Gateway } from "@/lib/admin-store";
import { notifyStore } from "@/lib/store-notifications";
import { CryptoPayment } from "@/components/store/CryptoPayment";

export const Route = createFileRoute("/checkout")({
  head: () => ({ meta: [{ title: "Checkout — outboardmotorsandboatparts" }] }),
  component: CheckoutPage,
});

type Placed = {
  number: string;
  transaction: string;
  status: string;
  placedAt: string;
  email: string;
  total: number;
  method: string;
  paymentMethod: OrderPaymentMethod;
  warehouse: Warehouse;
  message: string;
  subject: string;
  items: CartLine[];
  customerName: string;
  customerPhone: string;
  country: string;
  countryCode: string;
  delivery: { street: string; city: string; region: string; postal: string };
  subtotal: number;
  shippingPrice: number;
};

const paymentIcons: Record<PaymentMethodId, typeof CreditCard> = {
  "cash-app": Wallet,
  card: CreditCard,
  crypto: Bitcoin,
  "apple-pay": Smartphone,
  "google-pay": Smartphone,
  zelle: Send,
  chime: Banknote,
  "bank-transfer": Landmark,
  revolut: Globe,
  wise: ArrowLeftRight,
  "australian-bsb": Building2,
};

function CheckoutPage() {
  const { lines, subtotal, shipping, total, weight, count, clear } = useCart();
  const [method, setMethod] = useState("ground");
  const [payMethod, setPayMethod] = useState("");
  const [placed, setPlaced] = useState<Placed | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [gateways, setGateways] = useState<Gateway[] | null>(null);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [region, setRegion] = useState("");
  const [postal, setPostal] = useState("");
  const [countryCode, setCountryCode] = useState("US");

  const { format: money, currency } = useCurrency();

  useEffect(() => {
    setCountryCode(detectCountryCode());
  }, []);

  // Show the confirmation from the top instead of leaving the buyer at the form's bottom.
  useEffect(() => {
    if (placed) window.scrollTo(0, 0);
  }, [placed]);

  useEffect(() => {
    let active = true;
    loadGateways().then(({ rows }) => {
      if (active) setGateways(rows.filter((row) => row.enabled));
    });
    return () => {
      active = false;
    };
  }, []);

  // Gateways an administrator enabled, falling back to the store defaults.
  const availableGateways = useMemo(
    () =>
      gateways && gateways.length > 0
        ? gateways.map((row) => ({
            id: row.id,
            label: row.label,
            region: row.region,
            note: row.note ?? "",
          }))
        : paymentMethods.map((method) => ({
            id: method.id,
            label: method.label,
            region: method.region,
            note: method.note,
          })),
    [gateways],
  );

  const warehouse = warehouseForCountry(countryCode);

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
  ];

  const active = methods.find((m) => m.id === method) ?? methods[0];
  const orderTotal = subtotal + active.price;

  const paymentOptions = availableGateways.map((method) => ({
    ...method,
    icon: paymentIcons[method.id as PaymentMethodId] ?? CreditCard,
  }));
  const selectedPayment = availableGateways.find((method) => method.id === payMethod);
  const payingWithCrypto = payMethod === "crypto";

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting || !payMethod) return;
    setSubmitting(true);

    const now = new Date();
    const number = generateOrderNumber(now);
    const transaction = generateTransactionRef(now);
    const customerName = `${firstName.trim()} ${lastName.trim()}`.trim();
    const country = countryName(countryCode);
    const placedAt = now.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
    const delivery = {
      street: street.trim(),
      city: city.trim(),
      region: region.trim(),
      postal: postal.trim(),
    };

    const paymentLabel = `${selectedPayment?.label ?? paymentMethodLabel(payMethod)} — payment details available upon request`;

    const message = buildOrderMessage({
      orderNumber: number,
      transactionRef: transaction,
      status: "Pending",
      placedAt,
      customer: {
        name: customerName,
        email: email.trim(),
        phone: phone.trim(),
        country,
        countryCode,
      },
      delivery,
      items: lines,
      subtotal,
      shippingLabel: active.label,
      shippingPrice: active.price,
      total: orderTotal,
      currency,
      paymentMethod: paymentLabel,
      formatMoney: money,
    });

    // Best-effort save so the admin dashboard can see the pending order.
    const orderRow = {
      order_number: number,
      transaction_ref: transaction,
      status: "pending",
      customer_name: customerName,
      email: email.trim(),
      phone: phone.trim() || null,
      country,
      country_code: countryCode,
      warehouse: warehouse.id,
      whatsapp_number: warehouse.whatsapp,
      address: delivery.street,
      city: delivery.city,
      region: delivery.region,
      postal_code: delivery.postal,
      shipping_method: active.label,
      shipping_price: active.price,
      subtotal,
      total: orderTotal,
      currency,
      payment_method: payMethod,
      items: lines.map((line) => ({
        id: line.id,
        name: line.name,
        sku: line.sku,
        qty: line.qty,
        price: line.price,
      })),
    };
    try {
      let { error } = await dbUntyped.from("orders").insert(orderRow);
      if (error && /payment_method/i.test(error.message ?? "")) {
        // Database without the payment_method column yet — still save the order.
        const { payment_method: _omit, ...legacyRow } = orderRow;
        ({ error } = await dbUntyped.from("orders").insert(legacyRow));
      }
      if (error) console.warn("[orders] could not save pending order:", error.message);
      else void notifyStore("order", orderRow);
    } catch (saveError) {
      console.warn("[orders] could not save pending order:", saveError);
    }

    setPlaced({
      number,
      transaction,
      status: "Pending",
      placedAt,
      email: email.trim(),
      total: orderTotal,
      method: active.label,
      paymentMethod: payMethod as OrderPaymentMethod,
      warehouse,
      message,
      subject: `Pending order ${number} — ${customerName}`,
      items: lines,
      customerName,
      customerPhone: phone.trim(),
      country,
      countryCode,
      delivery,
      subtotal,
      shippingPrice: active.price,
    });
    setSubmitting(false);
    clear();
    toast.success(
      payMethod === "crypto"
        ? "Order placed — your crypto invoice is ready."
        : "Order placed — payment details available upon request.",
    );
  }

  if (placed) {
    const whatsappLink = whatsappHref(placed.warehouse.whatsapp.replace(/\D/g, ""), placed.message);
    const mailLink = `mailto:${storeInfo.email}?subject=${encodeURIComponent(
      placed.subject,
    )}&body=${encodeURIComponent(`${placed.message}\n\nSent from the checkout page.`)}`;
    const whatsappBox = (
      <div key="whatsapp" className="border border-slate-200 bg-slate-50 p-4">
        <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
          Order on WhatsApp
        </span>
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-slate-600">
          Opens WhatsApp to our {placed.warehouse.country} team on{" "}
          <span className="font-mono text-slate-700">{placed.warehouse.whatsapp}</span> with order{" "}
          {placed.number} written out — just press send. Payment details are shared on request.
        </p>
        <a
          href={whatsappLink}
          target="_blank"
          rel="noreferrer"
          className="btn-ghost mt-3 inline-flex w-full items-center justify-center gap-2"
        >
          <MessageCircle className="h-4 w-4" /> Send order on WhatsApp
        </a>
      </div>
    );

    const emailBox = (
      <div key="email" className="border border-slate-200 bg-slate-50 p-4">
        <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
          Order by email
        </span>
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-slate-600">
          {`This order is addressed to ${storeInfo.email}. Our team replies with stock, freight and payment details on request.`}
        </p>
        <a
          href={mailLink}
          className="btn-ghost mt-3 inline-flex w-full items-center justify-center gap-2"
        >
          <Mail className="h-4 w-4" /> Send order by email
        </a>
      </div>
    );

    return (
      <div className="mx-auto max-w-3xl px-4 py-8 lg:py-16">
        <div className="border border-cyan/40 bg-white p-5 sm:p-8">
          <div className="text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-cyan/60 text-cyan">
              <Check className="h-6 w-6" />
            </span>
            <span className="mt-5 block font-mono text-[10px] uppercase tracking-[0.24em] text-cyan">
              Order pending
            </span>
            <h1 className="mt-2 font-display text-[clamp(1.9rem,4vw,2.8rem)]">
              Order {placed.number}
            </h1>
            {placed.paymentMethod === "crypto" ? (
              <p className="mx-auto mt-3 max-w-md text-sm text-slate-600">
                Your order is recorded. Pay with BTC, ETH, SOL or USDT below — the invoice locks the
                exchange rate for 30 minutes and the order is confirmed automatically.
              </p>
            ) : (
              <p className="mx-auto mt-3 max-w-md text-sm text-slate-600">
                Your order is recorded. Send it to our {placed.warehouse.country} team on WhatsApp{" "}
                {placed.warehouse.whatsapp} or by email — the payment details for{" "}
                {paymentMethodLabel(placed.paymentMethod)} will be available upon request.
              </p>
            )}
          </div>

          {placed.paymentMethod === "crypto" && (
            <div className="mx-auto mt-6 max-w-md">
              <CryptoPayment orderNumber={placed.number} amountUsd={placed.total} />
            </div>
          )}

          <div className="mx-auto mt-6 max-w-md space-y-2 border border-slate-200 p-4 text-left font-mono text-[11px] uppercase tracking-[0.1em] text-slate-600">
            <div className="flex justify-between gap-3">
              <span>Order number</span>
              <span className="text-slate-800">{placed.number}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span>Transaction</span>
              <span className="text-slate-800">{placed.transaction}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span>Status</span>
              <span className="text-cyan">{placed.status}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span>Placed</span>
              <span className="text-slate-800">{placed.placedAt}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span>Payment method</span>
              <span className="text-slate-800">{paymentMethodLabel(placed.paymentMethod)}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span>Payment details</span>
              <span className="text-slate-800">
                {placed.paymentMethod === "crypto" ? "Automatic invoice" : "On request"}
              </span>
            </div>
            <div className="flex justify-between gap-3 border-t border-slate-200 pt-2 text-slate-900">
              <span>Total</span>
              <span className="text-cyan">{money(placed.total)}</span>
            </div>
          </div>

          {placed.paymentMethod !== "crypto" && (
            <div className="mx-auto mt-6 max-w-md space-y-3">
              {whatsappBox}
              {emailBox}
            </div>
          )}

          <div className="mx-auto mt-6 max-w-md border border-slate-200 p-4 text-left">
            <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
              Order details
            </span>
            <div className="mt-2 space-y-1 text-[12px] leading-relaxed text-slate-600">
              <p>
                <span className="text-slate-500">Customer:</span> {placed.customerName} ·{" "}
                {placed.email}
                {placed.customerPhone ? ` · ${placed.customerPhone}` : ""}
              </p>
              <p>
                <span className="text-slate-500">Country:</span> {placed.country}
              </p>
              <p>
                <span className="text-slate-500">Delivery:</span> {placed.delivery.street},{" "}
                {placed.delivery.city}, {placed.delivery.region} {placed.delivery.postal}
              </p>
            </div>
            <div className="mt-3 divide-y divide-slate-200 border-t border-slate-200 pt-2">
              {placed.items.map((line) => (
                <div key={line.id} className="flex justify-between gap-3 py-1.5 text-[12px]">
                  <span className="min-w-0 flex-1 text-slate-600">
                    {line.name} <span className="text-slate-500">× {line.qty}</span>
                  </span>
                  <span className="font-mono text-[11px] text-slate-700">
                    {money(line.price * line.qty)}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-3 space-y-1 border-t border-slate-200 pt-2 font-mono text-[10.5px] uppercase tracking-[0.08em] text-slate-500">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{money(placed.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>{placed.method}</span>
                <span>{placed.shippingPrice === 0 ? "Free" : money(placed.shippingPrice)}</span>
              </div>
              <div className="flex justify-between text-slate-900">
                <span>Total</span>
                <span className="text-cyan">{money(placed.total)}</span>
              </div>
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
          <p className="mt-6 text-center font-mono text-[9.5px] uppercase tracking-[0.14em] text-slate-400">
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
        <p className="mt-3 text-sm text-slate-600">Add components to your manifest first.</p>
        <Link to="/new-outboard-parts" className="btn-signal mt-6">
          Browse parts
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-28 pt-8 lg:px-8 lg:pb-12 lg:pt-12">
      <Breadcrumbs items={[{ label: "Cart", href: "/cart" }, { label: "Checkout" }]} />

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.3fr_0.7fr]">
        <form id="checkout-form" onSubmit={onSubmit}>
          <div className="flex items-end justify-between">
            <div>
              <span className="tech-label">Secure checkout</span>
              <h1 className="mt-2 font-display text-[clamp(1.8rem,3.4vw,2.6rem)]">
                Complete your order
              </h1>
            </div>
            <Link
              to="/cart"
              className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-slate-500 hover:text-slate-900"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Cart
            </Link>
          </div>

          <fieldset className="mt-7 border border-slate-200 bg-white p-5">
            <legend className="px-2 font-mono text-[9.5px] uppercase tracking-[0.18em] text-cyan">
              01 · Contact
            </legend>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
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
                <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
                  First name *
                </span>
                <input
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="field"
                  placeholder="First"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
                  Last name *
                </span>
                <input
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="field"
                  placeholder="Last"
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
                  Phone *
                </span>
                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="field"
                  placeholder="(000) 000-0000"
                />
              </label>
            </div>
          </fieldset>

          <fieldset className="mt-4 border border-slate-200 bg-white p-5">
            <legend className="px-2 font-mono text-[9.5px] uppercase tracking-[0.18em] text-cyan">
              02 · Delivery address
            </legend>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
                  Country *
                </span>
                <select
                  required
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="field"
                >
                  {COUNTRIES.map((country) => (
                    <option key={country.code} value={country.code} className="bg-white">
                      {country.name}
                    </option>
                  ))}
                  {!COUNTRIES.some((country) => country.code === countryCode) && (
                    <option value={countryCode} className="bg-white">
                      {countryName(countryCode)}
                    </option>
                  )}
                </select>
              </label>
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
                  Street address *
                </span>
                <input
                  required
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  className="field"
                  placeholder="Street address"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
                  City *
                </span>
                <input
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="field"
                  placeholder="City"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
                    State *
                  </span>
                  <input
                    required
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    className="field"
                    placeholder="KY"
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
                    ZIP *
                  </span>
                  <input
                    required
                    inputMode="numeric"
                    value={postal}
                    onChange={(e) => setPostal(e.target.value)}
                    className="field"
                    placeholder="42164"
                  />
                </label>
              </div>
            </div>
          </fieldset>

          <fieldset className="mt-4 border border-slate-200 bg-white p-5">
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
                      : "border-slate-200 hover:border-slate-300"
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
                      <span className="block text-[13px] text-slate-800">{m.label}</span>
                      <span className="block font-mono text-[9px] uppercase tracking-[0.12em] text-slate-500">
                        {m.note}
                      </span>
                    </span>
                  </span>
                  <span className="font-mono text-[11px] text-slate-700">
                    {m.price === 0 ? "Free" : money(m.price)}
                  </span>
                </label>
              ))}
            </div>
            <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.12em] text-slate-400">
              Gross weight {weight.toFixed(1)} lb · oversize freight quoted before dispatch
            </p>
          </fieldset>

          <fieldset className="mt-4 border border-slate-200 bg-white p-5">
            <legend className="px-2 font-mono text-[9.5px] uppercase tracking-[0.18em] text-cyan">
              04 · Payment method
            </legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {paymentOptions.map((option) => {
                const Icon = option.icon;
                const selected = payMethod === option.id;
                return (
                  <label
                    key={option.id}
                    className={`flex cursor-pointer items-start gap-3 border p-3 transition ${
                      selected
                        ? "border-cyan/50 bg-cyan/[0.06]"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <input
                      type="radio"
                      name="payMethod"
                      required
                      checked={selected}
                      onChange={() => setPayMethod(option.id)}
                      className="mt-0.5 accent-[#00D1FF]"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2 text-[13px] text-slate-800">
                        <Icon className="h-3.5 w-3.5 shrink-0 text-cyan" /> {option.label}
                        <span className="border border-slate-300 px-1 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.12em] text-slate-500">
                          {option.region}
                        </span>
                      </span>
                      <span className="mt-0.5 block text-[11.5px] leading-relaxed text-slate-500">
                        {option.note}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>

            {selectedPayment && (
              <p className="mt-4 border-t border-slate-200 pt-4 text-[12.5px] leading-relaxed text-slate-600">
                {payingWithCrypto ? (
                  <>
                    <span className="text-slate-800">{selectedPayment.label}</span> — you&apos;ll
                    get a live invoice on the next screen. Pick a coin, send the exact amount, and
                    the order confirms automatically.
                  </>
                ) : (
                  <>
                    <span className="text-slate-800">{selectedPayment.label}</span> — payment
                    details will be available upon request. Place your order and our{" "}
                    {warehouse.country} team sends them to you on WhatsApp{" "}
                    <span className="font-mono text-slate-700">{warehouse.whatsapp}</span> or by
                    email.
                  </>
                )}
              </p>
            )}
          </fieldset>

          <div className="mt-5 hidden lg:block">
            <button
              type="submit"
              disabled={submitting || !payMethod}
              className="btn-signal w-full disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting
                ? "Sending order…"
                : !payMethod
                  ? "Choose a payment method"
                  : `Place order · ${money(orderTotal)}`}
            </button>
          </div>
          <p className="mt-3 text-center font-mono text-[9px] uppercase tracking-[0.12em] text-slate-400">
            {!payMethod
              ? "Select a payment method above to continue."
              : payingWithCrypto
                ? "Live invoice on the next screen · rate locked for 30 minutes."
                : "Payment details will be available upon request."}
          </p>

          {/* Phones: keep the order button in reach instead of at the end of a long form. */}
          <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur lg:hidden">
            <div className="mx-auto flex max-w-[1440px] items-center gap-3 px-4 py-3">
              <div className="min-w-0">
                <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
                  Total
                </p>
                <p className="font-mono text-[13px] text-slate-900">{money(orderTotal)}</p>
              </div>
              <button
                type="submit"
                form="checkout-form"
                disabled={submitting || !payMethod}
                className="btn-signal min-h-[46px] flex-1 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting
                  ? "Sending order…"
                  : !payMethod
                    ? "Choose payment method"
                    : "Place order"}
              </button>
            </div>
          </div>
        </form>

        <aside className="lg:sticky lg:top-[150px] lg:self-start">
          <div className="border border-slate-200 bg-white p-5">
            <span className="tech-label">Order summary</span>
            <div className="mt-4 max-h-[300px] divide-y divide-slate-200 overflow-y-auto">
              {lines.map((line) => (
                <div key={line.id} className="flex gap-3 py-3">
                  <img
                    src={line.image}
                    alt=""
                    className="h-12 w-12 shrink-0 border border-slate-200 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-[11.5px] leading-snug text-slate-700">
                      {line.name}
                    </p>
                    <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-slate-400">
                      Qty {line.qty}
                    </p>
                  </div>
                  <span className="font-mono text-[11px] text-slate-800">
                    {money(line.price * line.qty)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-2 border-t border-slate-200 pt-3 font-mono text-[11px] uppercase tracking-[0.1em]">
              <div className="flex justify-between text-slate-500">
                <span>Subtotal · {count}</span>
                <span>{money(subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>{active.label}</span>
                <span>{active.price === 0 ? "Free" : money(active.price)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-3 text-[13px] text-slate-900">
                <span>Total</span>
                <span className="text-cyan">{money(orderTotal)}</span>
              </div>
            </div>

            <div className="mt-4 border-t border-slate-200 pt-3">
              <span className="tech-label">Order routing</span>
              <p className="mt-2 text-[11.5px] leading-relaxed text-slate-500">
                {countryName(countryCode)} orders go to our{" "}
                <span className="text-slate-800">{warehouse.country} warehouse</span> on WhatsApp{" "}
                <span className="font-mono text-slate-700">{warehouse.whatsapp}</span>.
              </p>
              <p className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-slate-400">
                Australia → Australian WhatsApp · all other countries → USA WhatsApp
              </p>
            </div>

            <p className="mt-4 flex items-start gap-2 text-[11px] leading-relaxed text-slate-500">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan" />
              Every order is reviewed by our team for fitment, stock and freight before it ships.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
