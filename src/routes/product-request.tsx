import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Check, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { PageHero } from "@/components/store/PageParts";
import { WarehouseCard } from "@/components/store/WarehouseCards";
import { dbUntyped } from "@/integrations/supabase/untyped";
import { warehouses, whatsappHref } from "@/data/site";

export const Route = createFileRoute("/product-request")({
  head: () => ({
    meta: [
      { title: "Product Request — Outboard Motors & Boat Parts" },
      {
        name: "description",
        content:
          "Can't find a part, engine or accessory? Send a product request to our Australia or United States warehouse and our team will source it, price it and quote freight.",
      },
    ],
  }),
  component: ProductRequestPage,
});

type RequestData = {
  ref: string;
  name: string;
  email: string;
  phone: string;
  product: string;
  partNumber: string;
  quantity: string;
  details: string;
};

function ProductRequestPage() {
  const [warehouseId, setWarehouseId] = useState(warehouses[0].id);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [product, setProduct] = useState("");
  const [partNumber, setPartNumber] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState<RequestData | null>(null);

  const warehouse = warehouses.find((w) => w.id === warehouseId) ?? warehouses[0];

  const message = sent
    ? [
        `Product request ${sent.ref}`,
        `Name: ${sent.name}`,
        `Email: ${sent.email}`,
        sent.phone ? `Phone: ${sent.phone}` : "",
        `Product: ${sent.product}`,
        sent.partNumber ? `Part number: ${sent.partNumber}` : "",
        `Quantity: ${sent.quantity}`,
        sent.details ? `Details: ${sent.details}` : "",
      ]
        .filter(Boolean)
        .join("\n")
    : "";

  return (
    <div>
      <PageHero
        kicker="Product request"
        title={
          <>
            Request a
            <br />
            product
          </>
        }
        copy="Looking for a part, engine or accessory you can't find on the site? Send us the details and our team in Australia or the United States will source it, price it and quote freight."
        breadcrumbs={[{ label: "Product Request" }]}
        image="https://cdn11.bigcommerce.com/s-twxpu5v/images/stencil/original/image-manager/marine-outboard-component-trio.png?t=1794590188"
      />

      <section className="mx-auto max-w-[1440px] px-4 py-12 lg:px-8 lg:py-16">
        <div className="grid gap-8 lg:grid-cols-[1.25fr_0.75fr]">
          <div className="border border-slate-200 bg-white p-5 sm:p-7">
            {sent ? (
              <div className="py-8 text-center">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-cyan/60 text-cyan">
                  <Check className="h-6 w-6" />
                </span>
                <span className="mt-5 block font-mono text-[10px] uppercase tracking-[0.24em] text-cyan">
                  Request received
                </span>
                <h2 className="mt-2 font-display text-3xl">
                  We're on it{sent.name ? `, ${sent.name.split(" ")[0]}` : ""}
                </h2>
                <p className="mx-auto mt-3 max-w-md text-sm text-slate-600">
                  Reference <span className="font-mono text-slate-900">{sent.ref}</span>. Your request
                  is saved for our {warehouse.country} warehouse team, who will contact you at{" "}
                  <span className="text-slate-800">{sent.email}</span> within one business day with
                  availability, pricing and freight.
                </p>

                <div className="mx-auto mt-5 max-w-sm border border-slate-200 bg-slate-50 p-4 text-left">
                  <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
                    {warehouse.country} warehouse
                  </span>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-slate-700">
                    {warehouse.address}
                  </p>
                  <p className="mt-1 font-mono text-[12px] text-slate-600">{warehouse.phone}</p>
                </div>

                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <a
                    href={whatsappHref(warehouse.whatsapp.replace(/\D/g, ""), message)}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-ghost inline-flex items-center gap-2"
                  >
                    <MessageCircle className="h-4 w-4" /> Also chat on WhatsApp
                  </a>
                  <button type="button" onClick={() => setSent(null)} className="btn-ghost">
                    Submit another request
                  </button>
                </div>
                <p className="mt-4 font-mono text-[9px] uppercase tracking-[0.12em] text-slate-400">
                  Your request is already saved — WhatsApp is optional if you want to talk now.
                </p>
              </div>
            ) : (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (submitting) return;
                  setSubmitting(true);
                  const reference = `PR-${new Date()
                    .toISOString()
                    .slice(2, 10)
                    .replace(/-/g, "")}-${Math.floor(100 + Math.random() * 900)}`;
                  const { error } = await dbUntyped.from("product_requests").insert({
                    reference,
                    name: name.trim(),
                    email: email.trim(),
                    phone: phone.trim() || null,
                    warehouse: warehouse.id,
                    product: product.trim(),
                    part_number: partNumber.trim() || null,
                    quantity: quantity.trim() || null,
                    details: details.trim() || null,
                  });
                  setSubmitting(false);
                  if (error) {
                    toast.error(
                      "We couldn't submit your request. Please try again or contact the warehouse directly.",
                    );
                    return;
                  }
                  setSent({
                    ref: reference,
                    name,
                    email,
                    phone,
                    product,
                    partNumber,
                    quantity,
                    details,
                  });
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="tech-label">Product request</span>
                  <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-slate-400">
                    * required
                  </span>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="block sm:col-span-2">
                    <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
                      Send my request to *
                    </span>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {warehouses.map((w) => {
                        const active = w.id === warehouseId;
                        return (
                          <button
                            key={w.id}
                            type="button"
                            onClick={() => setWarehouseId(w.id)}
                            aria-pressed={active}
                            className={`border px-3 py-2.5 text-left transition ${
                              active
                                ? "border-cyan bg-cyan/10 text-cyan"
                                : "border-slate-300 text-slate-600 hover:border-slate-300 hover:text-slate-900"
                            }`}
                          >
                            <span className="block font-mono text-[9px] uppercase tracking-[0.16em]">
                              {w.code} · {w.region}
                            </span>
                            <span className="mt-1 block text-[13px] font-semibold">
                              {w.country}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <label className="block">
                    <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
                      Name *
                    </span>
                    <input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="field"
                      placeholder="First and last name"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
                      Phone
                    </span>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="field"
                      placeholder="(000) 000-0000"
                    />
                  </label>

                  <label className="block sm:col-span-2">
                    <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
                      Email address *
                    </span>
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="field"
                      placeholder="you@example.com"
                    />
                  </label>

                  <label className="block sm:col-span-2">
                    <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
                      Product you need *
                    </span>
                    <input
                      required
                      value={product}
                      onChange={(e) => setProduct(e.target.value)}
                      className="field"
                      placeholder="e.g. Mercury 115 HP water pump kit"
                    />
                  </label>

                  <label className="block">
                    <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
                      Part number
                    </span>
                    <input
                      value={partNumber}
                      onChange={(e) => setPartNumber(e.target.value)}
                      className="field"
                      placeholder="If you have it"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
                      Quantity
                    </span>
                    <input
                      inputMode="numeric"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      className="field"
                    />
                  </label>

                  <label className="block sm:col-span-2">
                    <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
                      Details
                    </span>
                    <textarea
                      rows={5}
                      value={details}
                      onChange={(e) => setDetails(e.target.value)}
                      className="field resize-y"
                      placeholder="Engine year, make, model, horsepower, serial number, or anything else that helps us identify the product."
                    />
                  </label>
                </div>

                <button type="submit" disabled={submitting} className="btn-signal mt-5 w-full">
                  {submitting ? "Sending request…" : "Send product request"}
                </button>
                <p className="mt-3 text-center font-mono text-[9px] uppercase tracking-[0.12em] text-slate-400">
                  Your information will never be sold. We only respond to your inquiry.
                </p>
              </form>
            )}
          </div>

          <aside className="space-y-4">
            <WarehouseCard warehouse={warehouse} />

            <div className="border border-slate-200 bg-white p-5">
              <span className="tech-label">How a product request works</span>
              <ol className="mt-3 space-y-3 text-[12.5px] leading-relaxed text-slate-500">
                <li className="flex gap-2">
                  <span className="font-mono text-cyan">01</span> Pick the warehouse closest to you
                  — Australia or the United States.
                </li>
                <li className="flex gap-2">
                  <span className="font-mono text-cyan">02</span> Tell us the product, part number
                  and engine details if you have them.
                </li>
                <li className="flex gap-2">
                  <span className="font-mono text-cyan">03</span> We source it and reply within one
                  business day with price, availability and freight.
                </li>
              </ol>
            </div>

            <div className="border border-slate-200 bg-white p-5">
              <span className="tech-label">Other ways to reach us</span>
              <div className="mt-3 space-y-2 text-[12.5px]">
                {warehouses.map((w) => (
                  <a
                    key={w.id}
                    href={w.whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between gap-2 border border-slate-200 px-3 py-2 text-slate-600 transition hover:border-cyan/40 hover:text-cyan"
                  >
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em]">
                      {w.code} WhatsApp
                    </span>
                    <span className="flex items-center gap-1.5 font-mono text-[11px]">
                      <MessageCircle className="h-3.5 w-3.5" /> {w.whatsapp}
                    </span>
                  </a>
                ))}
                <Link to="/contact" className="block pt-1 text-cyan hover:underline">
                  All warehouse addresses & contact details →
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
