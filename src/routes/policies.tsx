import { createFileRoute } from "@tanstack/react-router";
import { Mail, Package, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { storeInfo } from "@/data/site";
import { PageHero } from "@/components/store/PageParts";

export const Route = createFileRoute("/policies")({
  head: () => ({
    meta: [
      { title: "Policies — Shipping, Returns, Warranty & Privacy | Outboard Motors & Boat Parts" },
      {
        name: "description",
        content:
          "Shipping and delivery times, returns and refunds, warranty coverage, privacy and terms of sale for orders from Outboard Motors & Boat Parts.",
      },
    ],
  }),
  component: PoliciesPage,
});

const policies = [
  {
    id: "shipping",
    label: "Shipping & Delivery",
    icon: Truck,
    intro:
      "Orders ship from our United States and Australian warehouses. Here is what to expect after you check out.",
    points: [
      "New and remanufactured parts ship with UPS or FedEx. Used parts leaving our Kentucky warehouse ship with USPS or UPS, depending on size and destination.",
      "New and remanufactured parts are dispatched the same or the next business day once our distributors confirm stock. If an item is out of stock we contact you immediately so you can choose to wait or take a refund.",
      "Used parts normally ship within 1–3 business days, with occasional exceptions.",
      `Domestic orders over $${storeInfo.freeShippingThreshold} ship free. Shipping shown at checkout covers domestic delivery.`,
      "We ship internationally. International orders may carry additional freight, duty and customs charges; we contact you after the order is placed before anything ships.",
      "Complete boats, outboards and other oversize items move by freight. Every listing states whether pickup or freight is available, and we quote freight before you commit.",
    ],
  },
  {
    id: "returns",
    label: "Returns & Refunds",
    icon: RotateCcw,
    intro:
      "If something is not right, contact us before sending anything back so we can issue the correct return instructions.",
    points: [
      "New and remanufactured parts must be returned in the same condition they were shipped and cannot have been installed. Returns carry a 10% restocking fee.",
      "Used parts are exchanged first, then refunded if no replacement is available.",
      "Used-part returns outside a warranty claim, made within 30 days, are subject to a 10% restocking fee.",
      "Include your order number and the reason for the return in your message. Refunds are issued to the original payment method once the part has been inspected.",
      "Electrical components, special-order items and installed parts cannot be returned once used.",
    ],
  },
  {
    id: "warranty",
    label: "Warranty",
    icon: ShieldCheck,
    intro:
      "Warranty coverage follows the part you buy. The terms below apply to the categories we sell most.",
    points: [
      "Remanufactured powerheads, lower units and tilt & trim units carry a one-year limited warranty from the remanufacturer.",
      "If a claim is approved, we issue a return shipping label and the unit is inspected by the remanufacturer. Covered failures are repaired or replaced at no charge.",
      "New aftermarket (SEI) lower units carry a three-year fault-free warranty. The manufacturer pays return shipping during the first year; the customer pays shipping in years two and three.",
      "Used parts carry the warranty stated on the listing. Wear items such as impellers, seals and anodes are not covered.",
      "Warranty does not cover damage from overheating, lack of lubrication, water intrusion after incorrect installation, or racing use.",
    ],
  },
  {
    id: "privacy",
    label: "Privacy Policy",
    icon: Package,
    intro: "We collect only what we need to take your order, ship it and answer your questions.",
    points: [
      "We store the details you give us — name, email, phone, delivery address and order history — to process orders, arrange freight and provide after-sales support.",
      "Card payments are handled by our payment providers. We do not store full card numbers on our servers.",
      "We do not sell or rent your personal data. We share only what is required with carriers, payment processors and, for warranty claims, the remanufacturer.",
      "Our site keeps essential cookies and local storage for your cart, currency choice and fitment selections. Newsletter subscriptions can be cancelled at any time from the link in every email.",
      `To access, correct or delete your data, email ${storeInfo.email} and we will respond within 30 days.`,
    ],
  },
  {
    id: "terms",
    label: "Terms of Sale",
    icon: Mail,
    intro: "The basics that apply to every order placed with us, online, by phone or by WhatsApp.",
    points: [
      "All orders are subject to availability and confirmation of the order price. If an item cannot be supplied we contact you to wait for restock or receive a refund.",
      "Prices are shown in US dollars; other currencies are converted estimates for reference. Any discount is applied at checkout on eligible products.",
      "You are responsible for confirming the part fits your engine's brand, model and year. Send us the model and serial number and we will check fitment before you order.",
      "We sell parts and used outboard motors. We are not a service centre and do not carry out installation or repair work.",
      `Our team is available ${storeInfo.hours}. Written enquiries can be sent to ${storeInfo.email}.`,
      "These terms are governed by the laws of the state of Kentucky, United States, where our head office is located.",
    ],
  },
] as const;

function PoliciesPage() {
  return (
    <div>
      <PageHero
        kicker="Policies"
        title="Policies & terms"
        copy="Shipping, returns, warranty, privacy and the terms that apply to every order."
        breadcrumbs={[{ label: "Policies" }]}
      />

      <section className="mx-auto max-w-[1440px] px-4 py-12 lg:px-8 lg:py-16">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[240px_minmax(0,1fr)]">
          <nav aria-label="Policies" className="lg:sticky lg:top-[150px] lg:self-start">
            <p className="tech-label">On this page</p>
            <ul className="mt-3 space-y-1 border-l border-slate-200">
              {policies.map((policy) => (
                <li key={policy.id}>
                  <a
                    href={`#${policy.id}`}
                    className="block border-l-2 border-transparent py-1.5 pl-3 text-[12.5px] text-slate-600 transition hover:border-cyan hover:text-cyan"
                  >
                    {policy.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="space-y-6">
            {policies.map((policy) => {
              const Icon = policy.icon;
              return (
                <article
                  key={policy.id}
                  id={policy.id}
                  className="scroll-mt-[150px] break-words border border-slate-200 bg-white p-6"
                >
                  <div className="flex items-center gap-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center border border-cyan/40 text-cyan">
                      <Icon className="h-4 w-4" strokeWidth={1.6} />
                    </span>
                    <h2 className="font-display text-[1.35rem] leading-tight text-slate-900">
                      {policy.label}
                    </h2>
                  </div>
                  <p className="mt-4 text-[13.5px] leading-relaxed text-slate-600">
                    {policy.intro}
                  </p>
                  <ul className="mt-4 space-y-2.5">
                    {policy.points.map((point) => (
                      <li
                        key={point}
                        className="flex gap-2.5 text-[13.5px] leading-relaxed text-slate-700"
                      >
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-cyan" />
                        {point}
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}

            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-500">
              Last updated December 2026 · {storeInfo.name}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
