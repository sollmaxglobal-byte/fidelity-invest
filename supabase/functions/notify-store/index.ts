// Emails the store (and, for orders, the customer) about a saved order or product
// request. Guests call this, so the body only names a record: recipients and
// content always come from the database, and each email is sent once.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import nodemailer from "npm:nodemailer@6.9.14";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const STORE_URL = "https://outboardmotorsandboatparts.com";
const STORE_NAME = "Outboard Motors & Boat Parts";
const STORE_EMAIL = "info@outboardmotorsandboatparts.com";
/** Only fresh records can trigger an email, so old references cannot be replayed. */
const MAX_AGE_MS = 60 * 60 * 1000;

type Row = Record<string, unknown>;
type Email = { logKey: string; to: string; replyTo: string; subject: string; html: string };

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });

const text = (value: unknown) => (value === null || value === undefined ? "" : String(value));

const esc = (value: unknown) =>
  text(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

function render(template: string, variables: Record<string, string>) {
  return template.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, key) => variables[key] ?? "");
}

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

function orderEmails(order: Row, store: Row, template: Row | null): Email[] {
  const currency = text(order.currency) || "USD";
  const money = (value: unknown) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency }).format(Number(value) || 0);
  const storeName = text(store.store_name) || STORE_NAME;
  const contactEmail = text(store.contact_email) || STORE_EMAIL;
  const number = text(order.order_number);
  const customerEmail = text(order.email);

  const items = (Array.isArray(order.items) ? order.items : []) as Row[];
  const itemsHtml = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:13px;color:#0f172a;">${items
    .map((item) => {
      const qty = Number(item.qty) || 1;
      return `<tr><td style="padding:9px 0;border-bottom:1px solid #f1f5f9;">${esc(item.name)}<br/><span style="color:#64748b;font-size:11px;">SKU ${esc(item.sku)} · Qty ${qty}</span></td><td align="right" style="padding:9px 0;border-bottom:1px solid #f1f5f9;white-space:nowrap;">${money((Number(item.price) || 0) * qty)}</td></tr>`;
    })
    .join("")}</table>`;

  const address = [
    esc(order.address),
    esc([order.city, order.region, order.postal_code].filter(Boolean).join(", ")),
    esc(order.country),
  ]
    .filter(Boolean)
    .join("<br/>");
  const paymentMethod = text(order.payment_method).replace(/-/g, " ");
  const summary: [string, string][] = [
    ["Subtotal", money(order.subtotal)],
    [esc(order.shipping_method) || "Freight", money(order.shipping_price)],
    ["Total", `<strong>${money(order.total)}</strong>`],
    ["Payment method", esc(paymentMethod)],
    ["Deliver to", address],
    ["Order number", esc(number)],
    ["Transaction", esc(order.transaction_ref)],
  ];

  // Same variables as buildOrderEmailVariables in src/lib/email-templates.ts, so
  // an "Order received" template edited in Admin → Emails is used here too.
  const variables: Record<string, string> = {
    preheader: `Order ${esc(number)} received`,
    customer_name: esc(order.customer_name),
    order_number: esc(number),
    transaction_ref: esc(order.transaction_ref),
    order_date: new Date(text(order.created_at)).toLocaleString("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    }),
    status: esc(text(order.status).toUpperCase()),
    items_html: itemsHtml,
    subtotal: money(order.subtotal),
    shipping_method: esc(order.shipping_method) || "Freight",
    shipping_price: money(order.shipping_price),
    total: money(order.total),
    currency: esc(currency),
    payment_method: esc(paymentMethod),
    delivery_address: address,
    warehouse: order.warehouse === "au" ? "Australia" : "United States",
    store_name: esc(storeName),
    store_url: STORE_URL,
    contact_email: esc(contactEmail),
    support_phone: esc(store.phone),
    order_url: `${STORE_URL}/contact`,
    year: String(new Date().getFullYear()),
  };

  return [
    {
      logKey: `order_admin:${number}`,
      to: text(store.sales_email) || contactEmail,
      replyTo: customerEmail,
      subject: `New order ${number} — ${money(order.total)} — ${text(order.customer_name)}`,
      html: layout(
        storeName,
        `New order ${esc(number)}`,
        "A customer just placed this order. Reply to this email to contact them.",
        itemsHtml +
          details([
            ["Customer", esc(order.customer_name)],
            ["Email", esc(customerEmail)],
            ["Phone", esc(order.phone)],
            ...summary,
          ]),
      ),
    },
    {
      logKey: `order_customer:${number}`,
      to: customerEmail,
      replyTo: contactEmail,
      subject: template
        ? render(text(template.subject), {
            ...variables,
            store_name: storeName,
            customer_name: text(order.customer_name),
          })
        : `We received your order ${number} — ${storeName}`,
      html: template
        ? render(text(template.html_body), variables)
        : layout(
            storeName,
            "Thank you — we have your order",
            `Dear ${esc(order.customer_name)}, we have received order <strong>${esc(number)}</strong>. Our team is checking stock and freight, and will contact you with payment details. Questions? Just reply to this email.`,
            itemsHtml + details(summary),
          ),
    },
  ];
}

function requestEmails(request: Row, store: Row): Email[] {
  const storeName = text(store.store_name) || STORE_NAME;
  const reference = text(request.reference);
  return [
    {
      logKey: `request_admin:${reference}`,
      to: text(store.sales_email) || text(store.contact_email) || STORE_EMAIL,
      replyTo: text(request.email),
      subject: `New product request ${reference} — ${text(request.product)}`,
      html: layout(
        storeName,
        `New product request ${esc(reference)}`,
        "A customer is asking for a quote. Reply to this email to contact them.",
        details([
          ["Product", esc(request.product)],
          ["OEM / part no.", esc(request.part_number)],
          ["Quantity", esc(request.quantity)],
          ["Details", esc(request.details).replace(/\n/g, "<br/>")],
          ["Customer", esc(request.name)],
          ["Email", esc(request.email)],
          ["Phone", esc(request.phone)],
          ["Warehouse", request.warehouse === "au" ? "Australia" : "United States"],
        ]),
      ),
    },
  ];
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const body = await req.json().catch(() => null);
  const type = body?.type;
  const reference = body?.reference;
  if (
    (type !== "order" && type !== "product_request") ||
    typeof reference !== "string" ||
    !reference ||
    reference.length > 80
  ) {
    return json({ error: "type and reference required" }, 400);
  }

  const db = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  const { data: record, error: recordError } = await db
    .from(type === "order" ? "orders" : "product_requests")
    .select("*")
    .eq(type === "order" ? "order_number" : "reference", reference)
    .gte("created_at", new Date(Date.now() - MAX_AGE_MS).toISOString())
    .maybeSingle();
  if (recordError) {
    console.error("[notify-store] could not read record:", recordError.message);
    return json({ error: "Could not read the record" }, 500);
  }
  if (!record) return json({ error: "Not found" }, 404);

  const [{ data: smtp }, { data: storeRow }, { data: template }] = await Promise.all([
    db.from("app_settings").select("*").eq("id", 1).maybeSingle(),
    db.from("store_settings").select("*").eq("id", "default").maybeSingle(),
    db
      .from("email_templates")
      .select("subject, html_body")
      .eq("key", "order_received")
      .eq("enabled", true)
      .maybeSingle(),
  ]);
  const store = storeRow ?? {};
  const emails =
    type === "order" ? orderEmails(record, store, template) : requestEmails(record, store);

  const port = Number(smtp?.smtp_port ?? 465);
  const secure = smtp?.smtp_secure ?? port === 465;
  const transporter =
    smtp?.smtp_host && smtp?.smtp_user && smtp?.smtp_password
      ? nodemailer.createTransport({
          host: smtp.smtp_host,
          port,
          secure,
          auth: { user: smtp.smtp_user, pass: smtp.smtp_password },
          requireTLS: !secure && port === 587,
          connectionTimeout: 15000,
          greetingTimeout: 15000,
          socketTimeout: 20000,
        })
      : null;

  // Each email stands alone: a bad customer address must not stop the admin's copy.
  const results = await Promise.all(
    emails.map(async (email) => {
      const { data: alreadySent } = await db
        .from("email_logs")
        .select("template_key")
        .eq("template_key", email.logKey)
        .eq("status", "sent")
        .limit(1);
      if (alreadySent?.length) return "skipped";

      let failure: string | null = null;
      try {
        if (!transporter) throw new Error("SMTP not configured. Add it in Admin → Emails.");
        await transporter.sendMail({
          from: {
            name: smtp.smtp_from_name || text(store.store_name) || STORE_NAME,
            address: smtp.smtp_from_email || smtp.smtp_user,
          },
          to: email.to,
          replyTo: email.replyTo,
          subject: email.subject,
          html: email.html,
        });
      } catch (error) {
        failure = error instanceof Error ? error.message : String(error);
        console.error(`[notify-store] ${email.logKey} failed:`, failure);
      }
      await db.from("email_logs").insert({
        recipient: email.to,
        template_key: email.logKey,
        subject: email.subject,
        status: failure ? "failed" : "sent",
        error: failure,
      });
      return failure ? "failed" : "sent";
    }),
  );

  // Failure details stay in email_logs: the caller is an anonymous visitor.
  const failed = results.includes("failed");
  return json({ ok: !failed, results }, failed ? 502 : 200);
});
