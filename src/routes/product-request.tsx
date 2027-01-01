import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Check, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { Breadcrumbs } from "@/components/store/PageParts";
import { dbUntyped } from "@/integrations/supabase/untyped";
import { notifyStore } from "@/lib/store-notifications";
import { warehouses, whatsappHref, type Warehouse } from "@/data/site";

export const Route = createFileRoute("/product-request")({
  validateSearch: (
    search: Record<string, unknown>,
  ): {
    type?: string;
    details?: string;
    brand?: string;
    model?: string;
    hp?: string;
    category?: string;
    sub?: string;
  } => {
    const text = (value: unknown, max: number) =>
      typeof value === "string" && value.trim() ? value.trim().slice(0, max) : undefined;
    return {
      type: text(search.type, 60),
      details: text(search.details, 600),
      brand: text(search.brand, 80),
      model: text(search.model, 80),
      hp: text(search.hp, 12),
      category: text(search.category, 60),
      sub: text(search.sub, 60),
    };
  },
  head: () => ({
    meta: [
      { title: "Request a Quote — outboardmotorsandboatparts" },
      {
        name: "description",
        content:
          "Can't find a product? Tell us the brand, model, HP, OEM or part number and our team will source it, price it and quote freight. We ship to the USA, Australia and worldwide.",
      },
    ],
  }),
  component: ProductRequestPage,
});

const productTypes = [
  "Outboard Motor",
  "Outboard Motor Part",
  "Complete Boat",
  "Boat Part / Accessory",
  "Other",
];

const conditions = ["new", "used", "refurbished", "remanufactured", "reconditioned"];

type SentRequest = {
  ref: string;
  name: string;
  email: string;
  message: string;
  warehouse: Warehouse;
  saved: boolean;
};

/** Route the request to the warehouse nearest the visitor's country. */
function warehouseForCountry(country: string) {
  const isAustralia = /australia|\bau\b|\bnz\b|new zealand/.test(country.toLowerCase());
  return warehouses.find((w) => w.id === (isAustralia ? "au" : "us")) ?? warehouses[0];
}

function Field({
  label,
  required,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-semibold text-slate-700">
        {label}
        {required && <span className="text-destructive"> *</span>}
      </span>
      {children}
      {hint && <span className="mt-1 block text-[11.5px] text-slate-500">{hint}</span>}
    </label>
  );
}

function ProductRequestPage() {
  const {
    type: typeParam,
    details: detailsParam,
    brand: brandParam,
    model: modelParam,
    hp: hpParam,
    category: categoryParam,
    sub: subParam,
  } = Route.useSearch();

  /** "V6 · 225–250 HP band" — the product's horsepower family and band, when known. */
  const classification = [categoryParam, subParam ? `${subParam} band` : ""]
    .filter(Boolean)
    .join(" · ");

  const prefillDetails = useMemo(
    () =>
      [detailsParam, classification && `Category: ${classification}`].filter(Boolean).join("\n"),
    [detailsParam, classification],
  );
  const prefillType = typeParam && productTypes.includes(typeParam) ? typeParam : "";

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("");

  const [productType, setProductType] = useState(prefillType);
  const [brand, setBrand] = useState(brandParam ?? "");
  const [model, setModel] = useState(modelParam ?? "");
  const [modelYear, setModelYear] = useState("");
  const [horsepower, setHorsepower] = useState(hpParam ? `${hpParam} HP` : "");
  const [engineType, setEngineType] = useState("");
  const [shaftType, setShaftType] = useState("");
  const [condition, setCondition] = useState("");
  const [oemNumber, setOemNumber] = useState("");
  const [partNumber, setPartNumber] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [budget, setBudget] = useState("");
  const [details, setDetails] = useState(prefillDetails);

  // Opening the quote form for another motor (same route, new search params) must
  // replace the product fields — otherwise the form keeps the previous motor.
  useEffect(() => {
    setProductType(prefillType);
    setBrand(brandParam ?? "");
    setModel(modelParam ?? "");
    setHorsepower(hpParam ? `${hpParam} HP` : "");
    setDetails(prefillDetails);
  }, [prefillType, brandParam, modelParam, hpParam, prefillDetails]);

  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState<SentRequest | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);

    const reference = `PR-${new Date().toISOString().slice(2, 10).replace(/-/g, "")}-${Math.floor(
      100 + Math.random() * 900,
    )}`;
    const warehouse = warehouseForCountry(country);

    const productTitle =
      [productType, brand, model]
        .map((v) => v.trim())
        .filter(Boolean)
        .join(" ") ||
      details.trim().slice(0, 120) ||
      "Product request";

    const referenceNumbers = [oemNumber, partNumber]
      .map((v) => v.trim())
      .filter(Boolean)
      .join(" / ")
      .slice(0, 80);

    const detailLines = [
      country.trim() && `Country: ${country.trim()}`,
      modelYear.trim() && `Model year: ${modelYear.trim()}`,
      horsepower.trim() && `Horsepower: ${horsepower.trim()}`,
      engineType.trim() && `Engine type: ${engineType.trim()}`,
      shaftType.trim() && `Shaft length: ${shaftType.trim()}`,
      condition && `Condition: ${condition}`,
      budget.trim() && `Budget: ${budget.trim()}`,
      details.trim(),
    ]
      .filter(Boolean)
      .join("\n")
      .slice(0, 2000);

    const message = [
      `Quote request ${reference}`,
      `Name: ${fullName.trim()}`,
      `Email: ${email.trim()}`,
      phone.trim() && `Phone: ${phone.trim()}`,
      country.trim() && `Country: ${country.trim()}`,
      `Product: ${productTitle}`,
      referenceNumbers && `OEM / part number: ${referenceNumbers}`,
      `Quantity: ${quantity.trim() || "1"}`,
      detailLines,
    ]
      .filter(Boolean)
      .join("\n");

    let saved = true;
    try {
      const requestRow = {
        reference,
        name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim() || null,
        warehouse: warehouse.id,
        product: productTitle.slice(0, 200),
        part_number: referenceNumbers || null,
        quantity: (quantity.trim() || "1").slice(0, 20),
        details: detailLines || null,
      };
      const { error } = await dbUntyped.from("product_requests").insert(requestRow);
      if (error) saved = false;
      if (error) console.warn("[product_requests] could not save request:", error.message);
      else void notifyStore("product_request", requestRow);
    } catch (insertError) {
      // The request queue may be unreachable — keep the WhatsApp handoff open.
      saved = false;
      console.warn("[product_requests] could not save request:", insertError);
    }

    setSubmitting(false);

    setSent({
      ref: reference,
      name: fullName.trim(),
      email: email.trim(),
      message,
      warehouse,
      saved,
    });
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 lg:px-8 lg:py-12">
      <Breadcrumbs items={[{ label: "Request a Quote" }]} />

      <div className="mt-5 rounded-xl bg-gradient-to-br from-[#ffb020] to-[#e89a0a] px-5 py-8 text-center text-[#2a1d00] sm:px-8">
        <h1 className="text-[clamp(1.6rem,3.4vw,2.4rem)] font-bold leading-tight">
          Can&apos;t Find Your Product? Request a Quote
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-[14.5px] leading-relaxed">
          Fill in as much detail as you can — the more you give us (brand, model, HP, OEM/part
          number, photos), the faster we can source it and send you a price. We ship to the USA,
          Australia and worldwide.
        </p>
      </div>

      {!sent && (brandParam || modelParam) && (
        <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 border border-cyan/40 bg-cyan/5 px-4 py-3">
          <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-cyan">
            Quoting
          </span>
          <p className="text-[13px] font-semibold text-slate-900">
            {[brandParam, modelParam].filter(Boolean).join(" ")}
            {hpParam ? ` · ${hpParam} HP` : ""}
          </p>
          {classification && (
            <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-slate-500">
              {classification}
            </span>
          )}
        </div>
      )}

      {sent ? (
        <div className="mt-6 rounded-xl border border-slate-200 bg-white px-5 py-10 text-center sm:px-8">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-cyan/60 text-cyan">
            <Check className="h-6 w-6" />
          </span>
          <span className="mt-5 block font-mono text-[10px] uppercase tracking-[0.24em] text-cyan">
            Request received
          </span>
          <h2 className="mt-2 font-display text-3xl">
            We&apos;re on it{sent.name ? `, ${sent.name.split(" ")[0]}` : ""}
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm text-slate-600">
            Reference <span className="font-mono text-slate-900">{sent.ref}</span>. Your request is
            assigned to our {sent.warehouse.country} warehouse team, who will contact you at{" "}
            <span className="text-slate-800">{sent.email}</span> within one business day with
            availability, pricing and freight.
          </p>

          {!sent.saved && (
            <p className="mx-auto mt-4 max-w-md rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-[12.5px] leading-relaxed text-amber-900">
              We couldn&apos;t queue this request online just now. Send it on WhatsApp so it reaches
              the {sent.warehouse.country} team straight away.
            </p>
          )}

          <div className="mx-auto mt-5 max-w-sm border border-slate-200 bg-slate-50 p-4 text-left">
            <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
              {sent.warehouse.country} warehouse
            </span>
            <p className="mt-1.5 text-[13px] leading-relaxed text-slate-700">
              {sent.warehouse.address}
            </p>
            <p className="mt-1 font-mono text-[12px] text-slate-600">{sent.warehouse.phone}</p>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <a
              href={whatsappHref(sent.warehouse.whatsapp.replace(/\D/g, ""), sent.message)}
              target="_blank"
              rel="noreferrer"
              className="btn-signal inline-flex items-center gap-2"
            >
              <MessageCircle className="h-4 w-4" /> Send on WhatsApp
            </a>
            <button type="button" onClick={() => setSent(null)} className="btn-ghost">
              Submit another request
            </button>
          </div>
          <p className="mt-4 font-mono text-[9px] uppercase tracking-[0.12em] text-slate-400">
            {sent.saved
              ? "Your request is saved — WhatsApp is optional if you want to talk now."
              : "WhatsApp is the fastest way to reach the warehouse right now."}
          </p>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="mt-6 rounded-xl border border-slate-200 bg-white p-5 sm:p-7"
        >
          <h2 className="text-[18px] font-semibold text-slate-900">Your details</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Field label="Full name" required>
              <input
                required
                name="fullName"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="field"
                placeholder="First and last name"
              />
            </Field>
            <Field label="Email" required>
              <input
                required
                type="email"
                name="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="field"
                placeholder="you@example.com"
              />
            </Field>
            <Field label="Phone">
              <input
                type="tel"
                name="phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="field"
                placeholder="(000) 000-0000"
              />
            </Field>
            <Field label="Country">
              <input
                name="country"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="field"
                placeholder="United States, Australia…"
              />
            </Field>
          </div>

          <h2 className="mt-8 text-[18px] font-semibold text-slate-900">
            What are you looking for?
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Field label="Product type">
              <select
                name="productType"
                value={productType}
                onChange={(e) => setProductType(e.target.value)}
                className="field"
              >
                <option value="">Select…</option>
                {productTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Brand / Manufacturer">
              <input
                name="brand"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="field"
                placeholder="Mercury, Yamaha, Suzuki…"
              />
            </Field>
            <Field label="Model">
              <input
                name="model"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="field"
                placeholder="e.g. 115 Pro XS"
              />
            </Field>
            <Field label="Model year">
              <input
                name="modelYear"
                value={modelYear}
                onChange={(e) => setModelYear(e.target.value)}
                className="field"
                placeholder="e.g. 2019"
              />
            </Field>
            <Field label="Horsepower">
              <input
                name="horsepower"
                value={horsepower}
                onChange={(e) => setHorsepower(e.target.value)}
                className="field"
                placeholder="e.g. 115 HP"
              />
            </Field>
            <Field label="Engine type">
              <input
                name="engineType"
                value={engineType}
                onChange={(e) => setEngineType(e.target.value)}
                className="field"
                placeholder="2-stroke / 4-stroke / electric"
              />
            </Field>
            <Field label="Shaft length">
              <input
                name="shaftType"
                value={shaftType}
                onChange={(e) => setShaftType(e.target.value)}
                className="field"
                placeholder="Short / long / extra long"
              />
            </Field>
            <Field label="Condition">
              <select
                name="condition"
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
                className="field"
              >
                <option value="">Any</option>
                {conditions.map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="OEM number">
              <input
                name="oemNumber"
                value={oemNumber}
                onChange={(e) => setOemNumber(e.target.value)}
                className="field"
                placeholder="If you have it"
              />
            </Field>
            <Field label="Part / replacement number">
              <input
                name="partNumber"
                value={partNumber}
                onChange={(e) => setPartNumber(e.target.value)}
                className="field"
                placeholder="Aftermarket or superseded number"
              />
            </Field>
            <Field label="Quantity">
              <input
                type="number"
                min={1}
                name="quantity"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="field"
              />
            </Field>
            <Field label="Budget (optional)">
              <input
                name="budget"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="field"
                placeholder="e.g. $500"
              />
            </Field>
            <div className="sm:col-span-2">
              <Field
                label="Details"
                required
                hint="Have photos or documents? Send them on WhatsApp after you submit."
              >
                <textarea
                  required
                  rows={5}
                  name="details"
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  className="field resize-y"
                  placeholder="Describe exactly what you need, your engine serial number, intended use, etc."
                />
              </Field>
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn-signal mt-6 w-full sm:w-auto">
            {submitting ? "Sending request…" : "Submit Quote Request"}
          </button>
          <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.12em] text-slate-400">
            Your information will never be sold. We only respond to your inquiry.
          </p>
        </form>
      )}

      <p className="mt-6 text-[13px] text-slate-500">
        Need to talk it through?{" "}
        <Link to="/contact" className="font-semibold text-cyan hover:underline">
          Contact our USA and Australia warehouses
        </Link>
        .
      </p>
    </div>
  );
}
