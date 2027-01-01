/**
 * Server-only store notifications (order + product request). Port of the old
 * `notify-store` edge function: the layout and wording are unchanged, but the
 * mail leaves the app's own SMTP transport instead of Supabase.
 */
import { sendMail, smtpFromEnv } from "./email-send.server";

const DEFAULT_STORE_NAME = "Outboard Motors & Boat Parts";
const DEFAULT_STORE_EMAIL = "info@outboardmotorsandboatparts.com";

type Row = Record<string, unknown>;
type Email = { to: string; replyTo?: string; subject: string; html: string };

const text = (value: unknown) => (value === null || value === undefined ? "" : String(value));

const esc = (value: unknown) =>
  text(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const render = (template: string, variables: Record<string, string>) =>
  template.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, key: string) => variables[key] ?? "");

function layout(storeName: string, heading: string, intro: string, content: string) {
  return `<div style="background:#f1f5f9;padding:24px 12px;font-family:Arial,Helvetica,sans-serif;">
  <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
    <div style="background:#0d1b2a;color:#7cc4e8;padding:20px 24px;font-size:13px;font-weight:bold;letter-spacing:.1em;text-transform:uppercase;">${esc(storeName)}</div>
    <div style="padding:24px;color:#475569;font-size:14px;line-height:1.6;">
      <h1 style="margin:0 0 12px;font-size:21px;line-height:1.3;color:#0f172a;">${heading}</h1>
      <p style="margin:0 0 18px;">${intro}</p>
      ${content}
    </div>
  </div>
</div>`;
}

/** Label/value table; empty values are left out. Values must already be escaped. */
function details(rows: [string, string][]) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:13px;margin-top:16px;">${rows
    .filter(([, value]) => value)
    .map(
      ([label, value]) =>
        `<tr><td style="padding:7px 12px 7px 0;width:130px;vertical-align:top;color:#64748b;border-bottom:1px solid #f1f5f9;">${label}</td><td style="padding:7px 0;color:#0f172a;border-bottom:1px solid #f1f5f9;">${value}</td></tr>`,
    )
    .join("")}</table>`;
}

function storeAddress() {
  return process.env["STORE_EMAIL"]?.trim() || process.env["ADMIN_EMAIL"]?.trim() || DEFAULT_STORE_EMAIL;
}

function storeName() {
  return process.env["STORE_NAME"]?.trim() || process.env["SMTP_FROM_NAME"]?.trim() || DEFAULT_STORE_NAME;
}

function orderEmails(order: Row): Email[] {
  const currency = text(order["currency"]) || "USD";
  const money = (value: unknown) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency }).format(Number(value) || 0);
  const name = storeName();
  const to = storeAddress();
  const number = text(order["order_number"]);
  const customerEmail = text(order["email"]);

  const items = (Array.isArray(order["items"]) ? order["items"] : []) as Row[];
  const itemsHtml = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:13px;color:#0f172a;">${items
    .map((item) => {
      const qty = Number(item["qty"]) || 1;
      return `<tr><td style="padding:9px 0;border-bottom:1px solid #f1f5f9;">${esc(item["name"])}<br/><span style="color:#64748b;font-size:11px;">SKU ${esc(item["sku"])} · Qty ${qty}</span></td><td align="right" style="padding:9px 0;border-bottom:1px solid #f1f5f9;white-space:nowrap;">${money((Number(item["price"]) || 0) * qty)}</td></tr>`;
    })
    .join("")}</table>`;

  const address = [
    esc(order["address"]),
    esc([order["city"], order["region"], order["postal_code"]].filter(Boolean).join(", ")),
    esc(order["country"]),
  ]
    .filter(Boolean)
    .join("<br/>");
  const paymentMethod = text(order["payment_method"]).replace(/-/g, " ");
  const summary: [string, string][] = [
    ["Subtotal", money(order["subtotal"])],
    [esc(order["shipping_method"]) || "Freight", money(order["shipping_price"])],
    ["Total", `<strong>${money(order["total"])}</strong>`],
    ["Payment method", esc(paymentMethod)],
    ["Deliver to", address],
    ["Order number", esc(number)],
    ["Transaction", esc(order["transaction_ref"])],
  ];

  return [
    {
      to,
      replyTo: customerEmail,
      subject: `New order ${number} — ${money(order["total"])} — ${text(order["customer_name"])}`,
      html: layout(
        name,
        `New order ${esc(number)}`,
        "A customer just placed this order. Reply to this email to contact them.",
        itemsHtml +
          details([
            ["Customer", esc(order["customer_name"])],
            ["Email", esc(customerEmail)],
            ["Phone", esc(order["phone"])],
            ...summary,
          ]),
      ),
    },
    {
      to: customerEmail,
      replyTo: to,
      subject: `We received your order ${number} — ${name}`,
      html: layout(
        name,
        "Thank you — we have your order",
        `Dear ${esc(order["customer_name"])}, we have received order <strong>${esc(number)}</strong>. Our team is checking stock and freight, and will contact you with payment details. Questions? Just reply to this email.`,
        itemsHtml + details(summary),
      ),
    },
  ];
}

function requestEmails(request: Row): Email[] {
  const name = storeName();
  const reference = text(request["reference"]);
  return [
    {
      to: storeAddress(),
      replyTo: text(request["email"]),
      subject: `New product request ${reference} — ${text(request["product"])}`,
      html: layout(
        name,
        `New product request ${esc(reference)}`,
        "A customer is asking for a quote. Reply to this email to contact them.",
        details([
          ["Product", esc(request["product"])],
          ["OEM / part no.", esc(request["part_number"])],
          ["Quantity", esc(request["quantity"])],
          ["Details", esc(request["details"]).replace(/\n/g, "<br/>")],
          ["Customer", esc(request["name"])],
          ["Email", esc(request["email"])],
          ["Phone", esc(request["phone"])],
          ["Warehouse", request["warehouse"] === "au" ? "Australia" : "United States"],
        ]),
      ),
    },
  ];
}

/** Sends the store (and the customer, for orders) a notification. Never throws. */
export async function sendStoreNotification(
  type: "order" | "product_request",
  data: Row,
): Promise<{ ok: boolean; error?: string }> {
  const config = smtpFromEnv();
  if (!config) return { ok: false, error: "SMTP not configured" };

  const emails = type === "order" ? orderEmails(data) : requestEmails(data);
  for (const email of emails) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.to)) continue;
    const result = await sendMail(config, email);
    if (!result.ok) return { ok: false, error: result.error };
  }
  return { ok: true };
}
