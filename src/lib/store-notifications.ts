import { supabase } from "@/integrations/supabase/client";

/**
 * Asks the `notify-store` edge function to email the store (and the customer, for
 * orders) about a record that was just saved. Never throws: the order or request
 * is already stored, so an email problem must not block the buyer.
 */
export async function notifyStore(
  type: "order" | "product_request",
  reference: string,
): Promise<void> {
  try {
    const { error } = await supabase.functions.invoke("notify-store", {
      body: { type, reference },
    });
    if (error) console.warn(`[notify-store] ${type} email not sent:`, error.message);
  } catch (error) {
    console.warn(`[notify-store] ${type} email not sent:`, error);
  }
}
