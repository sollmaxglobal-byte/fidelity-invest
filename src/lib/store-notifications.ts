import { notifyStoreEmail } from "@/lib/email-send.functions";

/**
 * Emails the store (and the customer, for orders) about a record that was just
 * saved. Never throws: the order or request is already stored, so an email
 * problem must not block the buyer.
 */
export async function notifyStore(
  type: "order" | "product_request",
  data: Record<string, unknown>,
): Promise<void> {
  try {
    const result = await notifyStoreEmail({ data: { type, data } });
    if (!result.ok) console.warn(`[notify-store] ${type} email not sent:`, result.error);
  } catch (error) {
    console.warn(`[notify-store] ${type} email not sent:`, error);
  }
}
