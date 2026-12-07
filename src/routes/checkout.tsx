import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, Check, CreditCard, Lock, Mail, MessageCircle, ShieldCheck } from "lucide-react";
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
  type OrderDeliveryResult,
  type OrderPaymentMethod,
} from "@/lib/order-message";
import { notifyOrderByEmail, notifyOrderByWhatsApp } from "@/lib/order-notify.functions";

export const Route = createFileRoute("/checkout")({
  head: () => ({ meta: [{ title: "Checkout — Outboard Motors & Boat Parts" }] }),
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
  deliveryStatus: OrderDeliveryResult | null;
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

function CheckoutPage() {
  const { lines, subtotal, shipping, total, weight, count, clear } = useCart();
  const [method, setMethod] = useState("ground");
  const [payMethod, setPayMethod] = useState<OrderPaymentMethod | "">("");
  const [placed, setPlaced] = useState<Placed | null>(null);
  const [submitting, setSubmitting] = useState(false);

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

  const paymentOptions: {
    id: OrderPaymentMethod;
    label: string;
    note: string;
    icon: typeof CreditCard;
  }[] = [
    {
      id: "card",
      label: "Card payment",
      note: "Pay by card now. Our team reviews stock, freight and fitment before dispatch.",
      icon: CreditCard,
    },
    {
      id: "whatsapp",
      label: "Order via WhatsApp",
      note: `Your order goes straight to our ${warehouse.country} team on WhatsApp ${warehouse.whatsapp}. Payment is arranged there.`,
      icon: MessageCircle,
    },
    {
      id: "email",
      label: "Order via email",
      note: `Your order is emailed to ${storeInfo.email}. Our team replies with payment instructions.`,
      icon: Mail,
    },
  ];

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

    const paymentLabel =
      payMethod === "card"
        ? "Card (demonstration storefront — no payment processed)"
        : payMethod === "whatsapp"
          ? "Order via WhatsApp — payment arranged with our team"
          : "Order via email — payment instructions follow by email";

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
    } catch (saveError) {
      console.warn("[orders] could not save pending order:", saveError);
    }

    // WhatsApp and email orders are delivered to the admin team right away.
    let deliveryStatus: OrderDeliveryResult | null = null;
    try {
      if (payMethod === "whatsapp") {
        deliveryStatus = await notifyOrderByWhatsApp({ data: { message } });
      } else if (payMethod === "email") {
        deliveryStatus = await notifyOrderByEmail({
          data: {
            subject: `New order ${number} — ${customerName}`,
            message,
            replyTo: email.trim(),
          },
        });
      }
    } catch (notifyError) {
      console.warn("[orders] could not deliver order:", notifyError);
      deliveryStatus = { sent: false, reason: "failed" };
    }

    setPlaced({
      number,
      transaction,
      status: "Pending",
      placedAt,
      email: email.trim(),
      total: orderTotal,
      method: active.label,
      paymentMethod: payMethod,
      deliveryStatus,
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
      deliveryStatus?.sent
        ? "Order sent to our team."
        : "Order placed — send it to our team below.",
    );
  }

  if (placed) {
    const whatsappLink = whatsappHref(placed.warehouse.whatsapp.replace(/\D/g, ""), placed.message);
    const mailLink = `mailto:${storeInfo.email}?subject=${encodeURIComponent(
      placed.subject,
    )}&body=${encodeURIComponent(`${placed.message}\n\nSent from the checkout page.`)}`;
    const chosenWhatsApp = placed.paymentMethod === "whatsapp";
    const chosenEmail = placed.paymentMethod === "email";

    const whatsappBox = (
      <div
        key="whatsapp"
        className={`border bg-[#080c10] p-4 ${chosenWhatsApp ? "border-cyan/40" : "border-white/10"}`}
      >
        <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/35">
          {chosenWhatsApp && placed.deliveryStatus?.sent
            ? "Sent to our team on WhatsApp"
            : "Send on WhatsApp"}
        </span>
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-white/55">
          {chosenWhatsApp && placed.deliveryStatus?.sent
            ? `Order ${placed.number} was delivered to our ${placed.warehouse.country} team. Open the conversation if you want to add anything.`
            : `This order goes to our ${placed.warehouse.country} warehouse on WhatsApp ${placed.warehouse.whatsapp}.`}
        </p>
        <a
          href={whatsappLink}
          target="_blank"
          rel="noreferrer"
          className={`mt-3 inline-flex w-full items-center justify-center gap-2 ${chosenWhatsApp ? "btn-signal" : "btn-ghost"}`}
        >
          <MessageCircle className="h-4 w-4" />{" "}
          {chosenWhatsApp ? "Open WhatsApp" : "Send order on WhatsApp"}
        </a>
      </div>
    );

    const emailBox = (
      <div
        key="email"
        className={`border bg-[#080c10] p-4 ${chosenEmail ? "border-cyan/40" : "border-white/10"}`}
      >
        <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/35">
          {chosenEmail && placed.deliveryStatus?.sent
            ? "Emailed to our team"
            : "Email the admin team"}
        </span>
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-white/55">
          {chosenEmail && placed.deliveryStatus?.sent
            ? `Order ${placed.number} was emailed to ${storeInfo.email}. Our team replies with payment instructions.`
            : `A copy of the order is addressed to ${storeInfo.email}.`}
        </p>
        <a
          href={mailLink}
          className={`mt-3 inline-flex w-full items-center justify-center gap-2 ${chosenEmail ? "btn-signal" : "btn-ghost"}`}
        >
          <Mail className="h-4 w-4" /> {chosenEmail ? "Open email" : "Email order to admin"}
        </a>
      </div>
    );

    return (
      <div className="mx-auto max-w-3xl px-4 py-16 lg:py-24">
        <div className="border border-cyan/40 bg-[#0c1218] p-8">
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
            <p className="mx-auto mt-3 max-w-md text-sm text-white/55">
              {chosenWhatsApp
                ? placed.deliveryStatus?.sent
                  ? `Your order was sent to our ${placed.warehouse.country} team on WhatsApp. They confirm stock, freight and payment with you there.`
                  : `Your order is pending. Send it to our ${placed.warehouse.country} team on WhatsApp so we can confirm stock, freight and payment.`
                : chosenEmail
                  ? placed.deliveryStatus?.sent
                    ? "Your order was emailed to our team. We reply with stock, freight and payment instructions."
                    : "Your order is pending. Email it to our team so we can confirm stock, freight and payment."
                  : `Your order is pending. Send it to our ${placed.warehouse.country} team on WhatsApp or by email so we can confirm stock, freight and payment.`}
            </p>
          </div>

          <div className="mx-auto mt-6 max-w-md space-y-2 border border-white/10 p-4 text-left font-mono text-[11px] uppercase tracking-[0.1em] text-white/55">
            <div className="flex justify-between gap-3">
              <span>Order number</span>
              <span className="text-white/85">{placed.number}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span>Transaction</span>
              <span className="text-white/85">{placed.transaction}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span>Status</span>
              <span className="text-cyan">{placed.status}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span>Placed</span>
              <span className="text-white/85">{placed.placedAt}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span>Payment method</span>
              <span className="text-white/85">
                {placed.paymentMethod === "card"
                  ? "Card"
                  : placed.paymentMethod === "whatsapp"
                    ? "WhatsApp"
                    : "Email"}
              </span>
            </div>
            <div className="flex justify-between gap-3 border-t border-white/10 pt-2 text-white">
              <span>Total</span>
              <span className="text-cyan">{money(placed.total)}</span>
            </div>
          </div>

          <div className="mx-auto mt-6 max-w-md space-y-3">
            {chosenEmail ? emailBox : whatsappBox}
            {chosenEmail ? whatsappBox : emailBox}
            {placed.paymentMethod !== "card" &&
              placed.deliveryStatus &&
              !placed.deliveryStatus.sent && (
                <p className="border border-gold/40 bg-gold/5 px-3 py-2 font-mono text-[9.5px] uppercase leading-relaxed tracking-[0.12em] text-gold/90">
                  Automatic delivery is unavailable right now — use the button above to send this
                  order to our team.
                </p>
              )}
          </div>

          <div className="mx-auto mt-6 max-w-md border border-white/10 p-4 text-left">
            <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/35">
              Order details
            </span>
            <div className="mt-2 space-y-1 text-[12px] leading-relaxed text-white/60">
              <p>
                <span className="text-white/40">Customer:</span> {placed.customerName} ·{" "}
                {placed.email}
                {placed.customerPhone ? ` · ${placed.customerPhone}` : ""}
              </p>
              <p>
                <span className="text-white/40">Country:</span> {placed.country}
              </p>
              <p>
                <span className="text-white/40">Delivery:</span> {placed.delivery.street},{" "}
                {placed.delivery.city}, {placed.delivery.region} {placed.delivery.postal}
              </p>
            </div>
            <div className="mt-3 divide-y divide-white/8 border-t border-white/10 pt-2">
              {placed.items.map((line) => (
                <div key={line.id} className="flex justify-between gap-3 py-1.5 text-[12px]">
                  <span className="min-w-0 flex-1 text-white/65">
                    {line.name} <span className="text-white/35">× {line.qty}</span>
                  </span>
                  <span className="font-mono text-[11px] text-white/75">
                    {money(line.price * line.qty)}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-3 space-y-1 border-t border-white/10 pt-2 font-mono text-[10.5px] uppercase tracking-[0.08em] text-white/50">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{money(placed.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>{placed.method}</span>
                <span>{placed.shippingPrice === 0 ? "Free" : money(placed.shippingPrice)}</span>
              </div>
              <div className="flex justify-between text-white">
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
          <p className="mt-6 text-center font-mono text-[9.5px] uppercase tracking-[0.14em] text-white/30">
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
        <form onSubmit={onSubmit}>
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
                <input
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="field"
                  placeholder="First"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-white/40">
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
                <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-white/40">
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

          <fieldset className="mt-4 border border-white/10 bg-[#0c1218] p-5">
            <legend className="px-2 font-mono text-[9.5px] uppercase tracking-[0.18em] text-cyan">
              02 · Delivery address
            </legend>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-white/40">
                  Country *
                </span>
                <select
                  required
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="field"
                >
                  {COUNTRIES.map((country) => (
                    <option key={country.code} value={country.code} className="bg-[#0a0e12]">
                      {country.name}
                    </option>
                  ))}
                  {!COUNTRIES.some((country) => country.code === countryCode) && (
                    <option value={countryCode} className="bg-[#0a0e12]">
                      {countryName(countryCode)}
                    </option>
                  )}
                </select>
              </label>
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-white/40">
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
                <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-white/40">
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
                  <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-white/40">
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
                  <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-white/40">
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
              04 · Payment method
            </legend>
            <div className="grid gap-2">
              {paymentOptions.map((option) => {
                const Icon = option.icon;
                const selected = payMethod === option.id;
                return (
                  <label
                    key={option.id}
                    className={`flex cursor-pointer items-start gap-3 border p-3 transition ${
                      selected
                        ? "border-cyan/50 bg-cyan/[0.06]"
                        : "border-white/10 hover:border-white/25"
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
                      <span className="flex items-center gap-2 text-[13px] text-white/85">
                        <Icon className="h-3.5 w-3.5 shrink-0 text-cyan" /> {option.label}
                      </span>
                      <span className="mt-0.5 block text-[11.5px] leading-relaxed text-white/45">
                        {option.note}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>

            {payMethod === "card" && (
              <div className="mt-4 grid gap-3 border-t border-white/10 pt-4 sm:grid-cols-2">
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
                <p className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-white/30 sm:col-span-2">
                  <Lock className="h-3 w-3" /> Demonstration storefront — no payment is processed.
                </p>
              </div>
            )}

            {payMethod === "whatsapp" && (
              <p className="mt-4 border-t border-white/10 pt-4 text-[12.5px] leading-relaxed text-white/55">
                No card details needed. When you send this order it goes to our{" "}
                <span className="text-white/80">{warehouse.country} warehouse</span> on WhatsApp{" "}
                <span className="font-mono text-white/75">{warehouse.whatsapp}</span>, and the team
                confirms stock, freight and payment with you there.
              </p>
            )}

            {payMethod === "email" && (
              <p className="mt-4 border-t border-white/10 pt-4 text-[12.5px] leading-relaxed text-white/55">
                No card details needed. When you send this order it is emailed to{" "}
                <span className="font-mono text-white/75">{storeInfo.email}</span>, and our team
                replies with stock, freight and payment instructions.
              </p>
            )}
          </fieldset>

          <button
            type="submit"
            disabled={submitting || !payMethod}
            className="btn-signal mt-5 w-full disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting
              ? "Sending order…"
              : !payMethod
                ? "Choose a payment method"
                : payMethod === "whatsapp"
                  ? `Send order on WhatsApp · ${money(orderTotal)}`
                  : payMethod === "email"
                    ? `Email order · ${money(orderTotal)}`
                    : `Place order · ${money(orderTotal)}`}
          </button>
          <p className="mt-3 text-center font-mono text-[9px] uppercase tracking-[0.12em] text-white/25">
            {!payMethod
              ? "Select card, WhatsApp or email above to continue."
              : payMethod === "card"
                ? "After placing your order you can also send it to our team on WhatsApp or by email."
                : `Your order total of ${money(orderTotal)} is confirmed with our team before payment.`}
          </p>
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

            <div className="mt-4 border-t border-white/10 pt-3">
              <span className="tech-label">Order routing</span>
              <p className="mt-2 text-[11.5px] leading-relaxed text-white/50">
                {countryName(countryCode)} orders go to our{" "}
                <span className="text-white/80">{warehouse.country} warehouse</span> on WhatsApp{" "}
                <span className="font-mono text-white/75">{warehouse.whatsapp}</span>.
              </p>
              <p className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-white/30">
                Australia → Australian WhatsApp · all other countries → USA WhatsApp
              </p>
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
