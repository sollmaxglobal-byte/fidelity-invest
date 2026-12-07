import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { OrderDeliveryResult } from "@/lib/order-message";
import { storeInfo } from "@/data/site";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Checkout: hand the order to the admin's WhatsApp. */
export const notifyOrderByWhatsApp = createServerFn({ method: "POST" })
  .inputValidator((data: { message: string }) => {
    const message = String(data?.message ?? "").trim();
    if (!message.startsWith("*PENDING ORDER ") || message.length > 8000)
      throw new Error("Invalid order message");
    return { message };
  })
  .handler(async ({ data }): Promise<OrderDeliveryResult> => {
    const { deliverWhatsApp } = await import("./order-delivery.server");
    return deliverWhatsApp(data.message);
  });

/** Checkout: email the order to the admin inbox. */
export const notifyOrderByEmail = createServerFn({ method: "POST" })
  .inputValidator((data: { subject: string; message: string; replyTo?: string }) => {
    const subject = String(data?.subject ?? "")
      .trim()
      .slice(0, 180);
    const message = String(data?.message ?? "").trim();
    if (!subject || !message.startsWith("*PENDING ORDER ") || message.length > 20000)
      throw new Error("Invalid order email");
    const replyTo = data?.replyTo && EMAIL_PATTERN.test(data.replyTo) ? data.replyTo : undefined;
    return { subject, message, replyTo };
  })
  .handler(async ({ data }): Promise<OrderDeliveryResult> => {
    const { deliverOrderEmail } = await import("./order-delivery.server");
    return deliverOrderEmail(data);
  });

/** Admin: send a test WhatsApp message to the configured admin number. */
export const sendTestWhatsApp = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<OrderDeliveryResult> => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!isAdmin) throw new Error("Forbidden");
    const { deliverWhatsApp } = await import("./order-delivery.server");
    return deliverWhatsApp(
      `Test message from ${storeInfo.name} — WhatsApp order notifications are working.`,
    );
  });
