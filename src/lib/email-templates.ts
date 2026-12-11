import { dbUntyped } from "@/integrations/supabase/untyped";
import { storeInfo } from "@/data/site";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type OrderEmailTemplate = {
  key: string;
  name: string;
  /** One-line hint shown in the admin template picker. */
  description: string;
  /** Order status this template is suggested for. */
  status: OrderStatusKey;
  accent: string;
  subject: string;
  html: string;
};

export type OrderStatusKey =
  "pending" | "confirmed" | "processing" | "shipped" | "completed" | "cancelled" | "refunded";

export type OrderForEmail = {
  order_number: string;
  transaction_ref: string;
  status: string;
  customer_name: string;
  email: string;
  phone?: string | null;
  address?: string | null;
  city?: string | null;
  region?: string | null;
  postal_code?: string | null;
  country?: string | null;
  warehouse?: string | null;
  shipping_method?: string | null;
  shipping_price?: number | null;
  subtotal?: number | null;
  total?: number | null;
  currency?: string | null;
  payment_method?: string | null;
  items?: { name?: string; sku?: string; qty?: number; price?: number }[] | null;
  created_at?: string | null;
};

export type EmailVariables = Record<string, string>;

/* ------------------------------------------------------------------ */
/* Brand + shared layout                                               */
/* ------------------------------------------------------------------ */

const brand = {
  navy: "#0d1b2a",
  cyan: "#1d6a9f",
  ink: "#0f172a",
  body: "#475569",
  muted: "#64748b",
  faint: "#94a3b8",
  line: "#e2e8f0",
  wash: "#f8fafc",
  canvas: "#f1f5f9",
};

const font = "Arial,Helvetica,sans-serif";

type ShellInput = {
  accent: string;
  heading: string;
  intro: string;
  note?: { tone: "info" | "success" | "warning"; title: string; text: string };
  steps?: string[];
};

function noteBox(note: NonNullable<ShellInput["note"]>) {
  const tones = {
    info: { bg: "#eff6ff", border: "#bfdbfe", title: "#1e40af" },
    success: { bg: "#ecfdf5", border: "#a7f3d0", title: "#047857" },
    warning: { bg: "#fffbeb", border: "#fde68a", title: "#b45309" },
  } as const;
  const tone = tones[note.tone];
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:separate;background:${tone.bg};border:1px solid ${tone.border};border-radius:10px;">
    <tr><td style="padding:14px 16px;">
      <div style="font-family:${font};font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:${tone.title};font-weight:bold;">${note.title}</div>
      <div style="margin-top:6px;font-family:${font};font-size:13px;line-height:1.65;color:${brand.body};">${note.text}</div>
    </td></tr>
  </table>`;
}

function stepsBlock(steps: string[]) {
  if (!steps.length) return "";
  const rows = steps
    .map(
      (step, index) =>
        `<tr><td style="padding:4px 0;vertical-align:top;width:22px;font-family:${font};font-size:12px;font-weight:bold;color:${brand.cyan};">${
          index + 1
        }.</td><td style="padding:4px 0;font-family:${font};font-size:13px;line-height:1.6;color:${brand.body};">${step}</td></tr>`,
    )
    .join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:16px 0 0;">${rows}</table>`;
}

/** Professional, table-based order email shell that renders well on phones. */
function shell(input: ShellInput): string {
  return `<div style="margin:0;padding:0;background:${brand.canvas};">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">{{preheader}}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;background:${brand.canvas};padding:24px 12px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:separate;width:100%;max-width:600px;background:#ffffff;border:1px solid ${brand.line};border-radius:12px;overflow:hidden;">
        <tr><td style="background:${brand.navy};padding:22px 24px;">
          <div style="font-family:${font};font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:#7cc4e8;font-weight:bold;">{{store_name}}</div>
          <div style="font-family:${font};font-size:11px;color:#94a3b8;margin-top:5px;letter-spacing:.04em;">Outboard motors &amp; boat parts · worldwide freight</div>
        </td></tr>
        <tr><td style="height:4px;background:${input.accent};font-size:0;line-height:0;">&nbsp;</td></tr>
        <tr><td style="padding:26px 24px 0;">
          <span style="display:inline-block;border:1px solid ${input.accent};color:${input.accent};font-family:${font};font-size:10px;letter-spacing:.14em;text-transform:uppercase;padding:4px 9px;border-radius:999px;">{{status}}</span>
          <h1 style="margin:14px 0 0;font-family:${font};font-size:22px;line-height:1.3;color:${brand.ink};">${input.heading}</h1>
          <p style="margin:14px 0 0;font-family:${font};font-size:14px;line-height:1.65;color:${brand.body};">Dear {{customer_name}},</p>
          <p style="margin:8px 0 0;font-family:${font};font-size:14px;line-height:1.65;color:${brand.body};">${input.intro}</p>
          ${stepsBlock(input.steps ?? [])}
        </td></tr>
        <tr><td style="padding:18px 24px 0;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:separate;border:1px solid ${brand.line};border-radius:10px;">
            <tr><td style="padding:12px 16px;background:${brand.wash};border-bottom:1px solid ${brand.line};font-family:${font};font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:${brand.muted};font-weight:bold;">Order {{order_number}}</td></tr>
            <tr><td style="padding:4px 16px;">{{items_html}}</td></tr>
            <tr><td style="padding:10px 16px 14px;border-top:1px solid ${brand.line};">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-family:${font};font-size:13px;color:${brand.body};">
                <tr><td style="padding:3px 0;">Subtotal</td><td align="right" style="padding:3px 0;color:${brand.ink};">{{subtotal}}</td></tr>
                <tr><td style="padding:3px 0;">{{shipping_method}}</td><td align="right" style="padding:3px 0;color:${brand.ink};">{{shipping_price}}</td></tr>
                <tr><td style="padding:8px 0 0;border-top:1px solid ${brand.line};font-weight:bold;color:${brand.ink};">Total</td><td align="right" style="padding:8px 0 0;border-top:1px solid ${brand.line};font-weight:bold;color:${brand.ink};">{{total}}</td></tr>
              </table>
            </td></tr>
          </table>
        </td></tr>
        <tr><td style="padding:16px 24px 0;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
            <tr>
              <td width="50%" style="padding-right:12px;vertical-align:top;font-family:${font};">
                <div style="font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:${brand.faint};font-weight:bold;">Deliver to</div>
                <div style="margin-top:5px;font-size:12.5px;line-height:1.65;color:#334155;">{{delivery_address}}</div>
              </td>
              <td width="50%" style="vertical-align:top;font-family:${font};">
                <div style="font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:${brand.faint};font-weight:bold;">Reference</div>
                <div style="margin-top:5px;font-size:12.5px;line-height:1.65;color:#334155;">{{transaction_ref}}<br/>{{order_date}}<br/>{{payment_method}}</div>
              </td>
            </tr>
          </table>
        </td></tr>
        ${input.note ? `<tr><td style="padding:18px 24px 0;">${noteBox(input.note)}</td></tr>` : ""}
        <tr><td style="padding:22px 24px 26px;">
          <a href="{{order_url}}" style="display:inline-block;background:${brand.navy};color:#ffffff;text-decoration:none;font-family:${font};font-size:13px;font-weight:bold;padding:12px 22px;border-radius:8px;">View your order</a>
        </td></tr>
        <tr><td style="background:${brand.wash};border-top:1px solid ${brand.line};padding:18px 24px;">
          <div style="font-family:${font};font-size:11.5px;line-height:1.75;color:${brand.muted};">
            Questions about this order? Reply to this email or write to <a href="mailto:{{contact_email}}" style="color:${brand.cyan};text-decoration:none;">{{contact_email}}</a> · {{support_phone}}<br/>
            {{store_name}} · <a href="{{store_url}}" style="color:${brand.cyan};text-decoration:none;">{{store_url}}</a>
          </div>
          <div style="margin-top:10px;font-family:${font};font-size:10.5px;line-height:1.7;color:${brand.faint};">
            You received this email because an order was placed on {{store_name}}. © {{year}} {{store_name}}. All rights reserved.
          </div>
        </td></tr>
      </table>
    </td></tr>
  </table>
</div>`;
}

/* ------------------------------------------------------------------ */
/* Template catalogue                                                  */
/* ------------------------------------------------------------------ */

export const orderEmailTemplates: OrderEmailTemplate[] = [
  {
    key: "order_received",
    name: "Order received",
    description: "Acknowledges a new order and explains what happens next.",
    status: "pending",
    accent: "#d97a05",
    subject: "We received your order {{order_number}} — {{store_name}}",
    html: shell({
      accent: "#d97a05",
      heading: "Thank you — we have your order",
      intro:
        "We have received order <strong>{{order_number}}</strong> and our team is checking stock and freight for your delivery address. You will receive a confirmation with payment details shortly.",
      steps: [
        "We verify stock and freight for every line on your order.",
        "We send payment instructions for the method you selected.",
        "Once payment clears, your order is packed and dispatched.",
      ],
      note: {
        tone: "info",
        title: "Keep your reference",
        text: "Quote reference <strong>{{transaction_ref}}</strong> in any message, email or WhatsApp chat about this order.",
      },
    }),
  },
  {
    key: "order_confirmed",
    name: "Order confirmed",
    description: "Confirms the payment has been received and verified.",
    status: "confirmed",
    accent: "#1d6a9f",
    subject: "Payment confirmed for order {{order_number}} — {{store_name}}",
    html: shell({
      accent: "#1d6a9f",
      heading: "Payment confirmed",
      intro:
        "Your payment for order <strong>{{order_number}}</strong> has been received and verified. We are now preparing your items for dispatch from our {{warehouse}} warehouse.",
      note: {
        tone: "success",
        title: "What happens next",
        text: "You will receive a dispatch email with freight details as soon as your parcel leaves the warehouse.",
      },
    }),
  },
  {
    key: "order_processing",
    name: "Order processing",
    description: "Tells the customer the order is being picked and packed.",
    status: "processing",
    accent: "#1d6a9f",
    subject: "Order {{order_number}} is being prepared — {{store_name}}",
    html: shell({
      accent: "#1d6a9f",
      heading: "Your order is being prepared",
      intro:
        "Order <strong>{{order_number}}</strong> is being picked, inspected and packed at our {{warehouse}} warehouse. Every part is checked against your order before it is sealed.",
      note: {
        tone: "info",
        title: "Freight",
        text: "Your items ship via <strong>{{shipping_method}}</strong>. Tracking details follow as soon as the carrier collects the parcel.",
      },
    }),
  },
  {
    key: "order_shipped",
    name: "Order shipped",
    description: "Dispatch notice with the freight method and delivery address.",
    status: "shipped",
    accent: "#0f766e",
    subject: "Order {{order_number}} is on its way — {{store_name}}",
    html: shell({
      accent: "#0f766e",
      heading: "Your order has been dispatched",
      intro:
        "Good news — order <strong>{{order_number}}</strong> has left our {{warehouse}} warehouse and is on its way to you via <strong>{{shipping_method}}</strong>.",
      steps: [
        "Track the parcel with the carrier using the reference in this email.",
        "Inspect the packaging on arrival and note any damage with the driver.",
        "Contact us within 48 hours if anything is missing or incorrect.",
      ],
      note: {
        tone: "warning",
        title: "Delivering to",
        text: "{{delivery_address}}",
      },
    }),
  },
  {
    key: "order_delivered",
    name: "Order delivered",
    description: "Follow-up after delivery with support and returns guidance.",
    status: "completed",
    accent: "#047857",
    subject: "Order {{order_number}} delivered — thank you from {{store_name}}",
    html: shell({
      accent: "#047857",
      heading: "Your order has been delivered",
      intro:
        "Order <strong>{{order_number}}</strong> was delivered to your address. Thank you for choosing {{store_name}} — we hope everything is exactly as expected.",
      note: {
        tone: "success",
        title: "Need anything?",
        text: "If a part is not right, reply to this email within 14 days of delivery and our team will arrange a replacement or return.",
      },
    }),
  },
  {
    key: "order_cancelled",
    name: "Order cancelled",
    description: "Cancellation notice that explains how any payment is returned.",
    status: "cancelled",
    accent: "#b91c1c",
    subject: "Order {{order_number}} has been cancelled — {{store_name}}",
    html: shell({
      accent: "#b91c1c",
      heading: "Your order has been cancelled",
      intro:
        "Order <strong>{{order_number}}</strong> has been cancelled and will not be dispatched. We are sorry for any inconvenience this causes.",
      note: {
        tone: "warning",
        title: "Any payment received",
        text: "Any amount already paid is returned to the original payment method. Bank and crypto refunds usually clear within 3–5 business days.",
      },
    }),
  },
  {
    key: "order_refunded",
    name: "Order refunded",
    description: "Confirms a refund has been issued for the order.",
    status: "refunded",
    accent: "#047857",
    subject: "Refund issued for order {{order_number}} — {{store_name}}",
    html: shell({
      accent: "#047857",
      heading: "Your refund has been issued",
      intro:
        "A refund of <strong>{{total}}</strong> for order <strong>{{order_number}}</strong> has been issued to your original payment method.",
      note: {
        tone: "success",
        title: "When it arrives",
        text: "Card refunds usually appear within 3–5 business days, bank transfers within 2 business days, and crypto refunds once the network confirms the transaction.",
      },
    }),
  },
  {
    key: "order_payment_details",
    name: "Payment instructions",
    description: "Sends the total due and the reference to quote when paying.",
    status: "pending",
    accent: "#d97a05",
    subject: "Payment instructions for order {{order_number}} — {{store_name}}",
    html: shell({
      accent: "#d97a05",
      heading: "Payment details for your order",
      intro:
        "Thank you for order <strong>{{order_number}}</strong>. The total due is <strong>{{total}}</strong> using <strong>{{payment_method}}</strong>.",
      steps: [
        "Send the exact amount shown above for order {{order_number}}.",
        "Use reference {{transaction_ref}} on the transfer so we can match your payment.",
        "Reply with the payment receipt and we will confirm dispatch straight away.",
      ],
      note: {
        tone: "info",
        title: "Prefer to pay another way?",
        text: "Reply to this email or message us on WhatsApp and we will send alternative payment options, including bank transfer and crypto.",
      },
    }),
  },
];

/** Suggested template for an order status. */
export function templateKeyForStatus(status: string): string {
  switch (status) {
    case "confirmed":
      return "order_confirmed";
    case "processing":
      return "order_processing";
    case "shipped":
      return "order_shipped";
    case "completed":
      return "order_delivered";
    case "cancelled":
      return "order_cancelled";
    case "refunded":
      return "order_refunded";
    default:
      return "order_received";
  }
}

/* ------------------------------------------------------------------ */
/* Storage (email_templates overrides)                                 */
/* ------------------------------------------------------------------ */

const templateKeys = orderEmailTemplates.map((template) => template.key);

/**
 * Templates stored in the database win over the built-in defaults, so an admin
 * edit survives reloads while the shipped copy stays as the fallback.
 */
export async function loadOrderTemplates(): Promise<{
  templates: OrderEmailTemplate[];
  overrides: Set<string>;
  error: string | null;
}> {
  const { data, error } = await dbUntyped
    .from("email_templates")
    .select("key, subject, html_body")
    .in("key", templateKeys);

  if (error) {
    return { templates: orderEmailTemplates, overrides: new Set(), error: error.message as string };
  }

  const rows = (data ?? []) as { key: string; subject: string; html_body: string }[];
  const byKey = new Map(rows.map((row) => [row.key, row]));
  return {
    templates: orderEmailTemplates.map((template) => {
      const row = byKey.get(template.key);
      return row ? { ...template, subject: row.subject, html: row.html_body } : template;
    }),
    overrides: new Set(rows.map((row) => row.key)),
    error: null,
  };
}

export async function saveOrderTemplate(
  key: string,
  input: { subject: string; html: string },
): Promise<{ error: string | null }> {
  const template = orderEmailTemplates.find((item) => item.key === key);
  const { error } = await dbUntyped.from("email_templates").upsert({
    key,
    name: template?.name ?? key,
    subject: input.subject,
    html_body: input.html,
    enabled: true,
  });
  return { error: error ? (error.message as string) : null };
}

export async function resetOrderTemplate(key: string): Promise<{ error: string | null }> {
  const { error } = await dbUntyped.from("email_templates").delete().eq("key", key);
  return { error: error ? (error.message as string) : null };
}

/* ------------------------------------------------------------------ */
/* Rendering                                                           */
/* ------------------------------------------------------------------ */

export function renderEmail(template: string, variables: EmailVariables): string {
  return template.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, key: string) => variables[key] ?? "");
}

function money(value: number | null | undefined, currency: string) {
  const amount = Number(value ?? 0);
  return `${new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency || "USD",
    minimumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0)}`;
}

function formatDate(value: string | null | undefined) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function itemsHtml(items: OrderForEmail["items"], currency: string) {
  const rows = (items ?? []).filter(Boolean);
  if (!rows.length) return "";
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">${rows
    .map((item) => {
      const qty = Number(item.qty ?? 1);
      const line = money(Number(item.price ?? 0) * qty, currency);
      return `<tr>
        <td style="padding:9px 0;border-bottom:1px solid #f1f5f9;font-family:${font};font-size:13px;line-height:1.5;color:#334155;">${
          item.name ?? "Item"
        }<div style="margin-top:2px;font-family:${font};font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:${brand.faint};">${
          item.sku ?? ""
        } · Qty ${qty}</div></td>
        <td align="right" style="padding:9px 0;border-bottom:1px solid #f1f5f9;font-family:${font};font-size:13px;color:${brand.ink};white-space:nowrap;">${line}</td>
      </tr>`;
    })
    .join("")}</table>`;
}

export function buildOrderEmailVariables(
  order: OrderForEmail | null,
  settings: { store_name?: string | null; contact_email?: string | null; phone?: string | null },
): EmailVariables {
  const currency = order?.currency || "USD";
  const siteUrl =
    typeof window !== "undefined" && window.location?.origin
      ? window.location.origin
      : "https://marinepartswarehouse.com";
  const delivery = [
    order?.address,
    [order?.city, order?.region, order?.postal_code].filter(Boolean).join(", "),
    order?.country,
  ]
    .filter((line) => !!line && String(line).trim() !== "")
    .join("<br/>");

  return {
    preheader: order
      ? `Order ${order.order_number} — ${order.status}`
      : "Order update from your store",
    customer_name: order?.customer_name || "there",
    order_number: order?.order_number || "OBP-000000-0000",
    transaction_ref: order?.transaction_ref || "TXN-00000000-XXXXXX",
    order_date: formatDate(order?.created_at),
    status: (order?.status || "pending").toUpperCase(),
    items_html: itemsHtml(order?.items, currency),
    subtotal: money(order?.subtotal, currency),
    shipping_method: order?.shipping_method || "Freight",
    shipping_price: money(order?.shipping_price, currency),
    total: money(order?.total, currency),
    currency,
    payment_method: order?.payment_method || "Selected at checkout",
    delivery_address: delivery || "Address on file",
    warehouse: order?.warehouse === "au" ? "Australia" : "United States",
    store_name: settings.store_name || storeInfo.name,
    store_url: siteUrl,
    contact_email: settings.contact_email || storeInfo.email,
    support_phone: settings.phone || storeInfo.phone,
    order_url: `${siteUrl}/contact`,
    year: String(new Date().getFullYear()),
  };
}

/** Variable list shown in the admin editor. */
export const emailVariableHints: { token: string; hint: string }[] = [
  { token: "customer_name", hint: "Customer's name" },
  { token: "order_number", hint: "Order number" },
  { token: "transaction_ref", hint: "Transaction reference" },
  { token: "order_date", hint: "Date the order was placed" },
  { token: "status", hint: "Order status" },
  { token: "items_html", hint: "Product lines with quantities and prices" },
  { token: "subtotal", hint: "Subtotal" },
  { token: "shipping_method", hint: "Freight method label" },
  { token: "shipping_price", hint: "Freight cost" },
  { token: "total", hint: "Order total" },
  { token: "payment_method", hint: "Payment method" },
  { token: "delivery_address", hint: "Delivery address" },
  { token: "warehouse", hint: "Warehouse country" },
  { token: "store_name", hint: "Store name" },
  { token: "store_url", hint: "Store URL" },
  { token: "contact_email", hint: "Support email" },
  { token: "support_phone", hint: "Support phone" },
  { token: "order_url", hint: "Link to the store" },
];
