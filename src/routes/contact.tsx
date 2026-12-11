import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Check, Clock, Mail, MessageCircle, Phone } from "lucide-react";
import { toast } from "sonner";
import { storeInfo } from "@/data/site";
import { submitContactMessage } from "@/lib/admin-data";
import { useSiteSettings, useWarehouses } from "@/lib/site-content";
import { PageHero } from "@/components/store/PageParts";
import { WarehouseCards } from "@/components/store/WarehouseCards";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact Outboard Motors & Boat Parts" },
      {
        name: "description",
        content:
          "Contact Outboard Motors & Boat Parts in Australia and the United States. Call +61 480 806 696 or +1 539 666 1448, message a warehouse on WhatsApp, or email customerservice@marinepartswarehouse.com.",
      },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const settings = useSiteSettings();
  const warehouses = useWarehouses();
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const email = settings.contact_email || storeInfo.email;
  const phone = settings.phone || storeInfo.phone;

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setBusy(true);
    try {
      await submitContactMessage({
        name: String(data.get("name") ?? "").trim(),
        email: String(data.get("email") ?? "").trim(),
        phone: String(data.get("phone") ?? "").trim(),
        subject: String(data.get("subject") ?? "").trim(),
        message: String(data.get("message") ?? "").trim(),
      });
      form.reset();
      setSent(true);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not send your message.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <PageHero
        kicker="Direct line"
        title="Contact us"
        copy="Have a question about a part, an engine, freight or a repower? Our teams in Australia and the United States are ready to help."
        breadcrumbs={[{ label: "Contact" }]}
      />

      <section className="mx-auto max-w-[1440px] px-4 py-12 lg:px-8 lg:py-16">
        <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="space-y-3">
            <div className="border border-slate-200 bg-white p-5">
              <span className="tech-label flex items-center gap-2">
                <Phone className="h-4 w-4 text-cyan" /> Call or WhatsApp
              </span>
              <div className="mt-3 space-y-3">
                {warehouses.map((warehouse) => (
                  <div key={warehouse.id} className="border border-slate-200 bg-slate-50 p-3">
                    <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
                      {warehouse.code} · {warehouse.country}
                    </span>
                    <div className="mt-2 space-y-1.5">
                      <a
                        href={warehouse.phoneHref}
                        className="flex items-center gap-2 text-[13px] text-slate-900 transition hover:text-cyan"
                      >
                        <Phone className="h-3.5 w-3.5 shrink-0 text-cyan/70" />
                        <span className="font-mono">{warehouse.phone}</span>
                        <span className="ml-auto font-mono text-[9px] uppercase tracking-[0.12em] text-slate-500">
                          Call
                        </span>
                      </a>
                      <a
                        href={warehouse.whatsappHref}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`WhatsApp ${warehouse.country} at ${warehouse.whatsapp}`}
                        className="flex items-center gap-2 text-[13px] text-slate-800 transition hover:text-cyan"
                      >
                        <MessageCircle className="h-3.5 w-3.5 shrink-0 text-cyan/70" />
                        <span className="font-mono">{warehouse.whatsapp}</span>
                        <span className="ml-auto font-mono text-[9px] uppercase tracking-[0.12em] text-cyan/70">
                          WhatsApp
                        </span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <a
              href={`mailto:${email}`}
              className="flex items-start gap-4 border border-slate-200 bg-white p-5 transition hover:border-cyan/40"
            >
              <Mail className="mt-0.5 h-5 w-5 text-cyan" />
              <span className="min-w-0">
                <span className="tech-label block">Email</span>
                <span className="mt-1 block break-all text-[13px] text-slate-800">{email}</span>
              </span>
            </a>
            <div className="flex items-start gap-4 border border-slate-200 bg-white p-5">
              <Clock className="mt-0.5 h-5 w-5 text-cyan" />
              <span>
                <span className="tech-label block">Hours</span>
                <span className="mt-1 block font-mono text-[12px] uppercase tracking-[0.1em] text-slate-800">
                  {settings.hours || storeInfo.hours}
                </span>
                <span className="mt-1 block text-[12px] text-slate-500">
                  Central Time · closed weekends
                </span>
              </span>
            </div>
          </div>

          <div className="border border-slate-200 bg-white p-5 sm:p-7">
            {sent ? (
              <div className="py-12 text-center">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-cyan/60 text-cyan">
                  <Check className="h-6 w-6" />
                </span>
                <h2 className="mt-5 font-display text-3xl">Message received</h2>
                <p className="mx-auto mt-3 max-w-sm text-sm text-slate-600">
                  Our team will reply within one business day. For urgent parts questions, call{" "}
                  {phone}.
                </p>
                <button type="button" onClick={() => setSent(false)} className="btn-ghost mt-6">
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={onSubmit}>
                <span className="tech-label">Send a message</span>
                <h2 className="mt-2 font-display text-2xl">How can we help?</h2>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
                      Name *
                    </span>
                    <input required name="name" className="field" placeholder="Your name" />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
                      Phone
                    </span>
                    <input type="tel" name="phone" className="field" placeholder="(000) 000-0000" />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
                      Email *
                    </span>
                    <input
                      required
                      name="email"
                      type="email"
                      className="field"
                      placeholder="you@example.com"
                    />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
                      Subject *
                    </span>
                    <select required name="subject" className="field" defaultValue="">
                      <option value="" disabled>
                        Select a topic
                      </option>
                      <option>Outboard parts order</option>
                      <option>Used outboard engine</option>
                      <option>Suzuki repower / installation</option>
                      <option>Used parts request</option>
                      <option>Freight & shipping</option>
                      <option>Warranty or return</option>
                      <option>Other</option>
                    </select>
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
                      Message *
                    </span>
                    <textarea
                      required
                      name="message"
                      rows={6}
                      className="field resize-y"
                      placeholder="Include your engine model, serial number and part numbers if you have them."
                    />
                  </label>
                </div>

                <button type="submit" disabled={busy} className="btn-signal mt-5 w-full">
                  {busy ? "Sending…" : "Send message"}
                </button>
                <p className="mt-3 text-center font-mono text-[9px] uppercase tracking-[0.12em] text-slate-400">
                  We never sell your personal information.
                </p>
              </form>
            )}
          </div>
        </div>
      </section>

      <section className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-[1440px] px-4 py-12 lg:px-8 lg:py-16">
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-cyan/60" />
            <span className="tech-label">Warehouses</span>
          </div>
          <h2 className="mt-3 font-display text-[clamp(1.8rem,3.2vw,2.6rem)] leading-[0.95]">
            Two warehouses, one parts network
          </h2>
          <p className="mt-3 max-w-xl text-[14px] leading-relaxed text-slate-500">
            Parts ship from our Australia and United States warehouses. Message the location closest
            to you on WhatsApp and our team will reply with stock, pricing and freight.
          </p>
          <div className="mt-8">
            <WarehouseCards />
          </div>
        </div>
      </section>
    </div>
  );
}
