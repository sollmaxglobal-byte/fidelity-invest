import type { OrderDeliveryResult } from "@/lib/order-message";
import { storeInfo } from "@/data/site";

/** WhatsApp messages over 1600 characters are rejected by Twilio. */
const WHATSAPP_LIMIT = 1500;
const TIMEOUT_MS = 15000;

function env(name: string): string {
  return (process.env[name] ?? "").trim();
}

function whatsappConfig() {
  const sid = env("TWILIO_ACCOUNT_SID");
  const token = env("TWILIO_AUTH_TOKEN");
  const from = env("TWILIO_WHATSAPP_FROM");
  const to = env("ADMIN_WHATSAPP_NUMBER");
  if (!sid || !token || !from || !to) return null;
  const asWhatsApp = (value: string) =>
    value.startsWith("whatsapp:") ? value : `whatsapp:${value}`;
  return { sid, token, from: asWhatsApp(from), to: asWhatsApp(to) };
}

/** Delivers the order summary to the admin's WhatsApp through Twilio. */
export async function deliverWhatsApp(message: string): Promise<OrderDeliveryResult> {
  const config = whatsappConfig();
  if (!config) return { sent: false, reason: "not_configured" };

  const body =
    message.length > WHATSAPP_LIMIT
      ? `${message.slice(0, WHATSAPP_LIMIT - 32)}\n…full order in the admin panel.`
      : message;

  try {
    const response = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${config.sid}/Messages.json`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${btoa(`${config.sid}:${config.token}`)}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({ From: config.from, To: config.to, Body: body }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      },
    );
    if (!response.ok) {
      const detail = await response.text();
      return {
        sent: false,
        reason: "failed",
        error: `Twilio ${response.status}: ${detail.slice(0, 240)}`,
      };
    }
    return { sent: true, reason: "sent" };
  } catch (error) {
    return { sent: false, reason: "failed", error: (error as Error).message };
  }
}

/** Delivers the order summary to the admin inbox through Resend. */
export async function deliverOrderEmail(input: {
  subject: string;
  message: string;
  replyTo?: string;
}): Promise<OrderDeliveryResult> {
  const key = env("RESEND_API_KEY");
  const from = env("ORDER_EMAIL_FROM");
  const to = env("ADMIN_ORDER_EMAIL") || storeInfo.email;
  if (!key || !from) return { sent: false, reason: "not_configured" };

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject: input.subject,
        text: input.message,
        ...(input.replyTo ? { reply_to: input.replyTo } : {}),
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) {
      const detail = await response.text();
      return {
        sent: false,
        reason: "failed",
        error: `Resend ${response.status}: ${detail.slice(0, 240)}`,
      };
    }
    return { sent: true, reason: "sent" };
  } catch (error) {
    return { sent: false, reason: "failed", error: (error as Error).message };
  }
}
