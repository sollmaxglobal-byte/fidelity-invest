import type { CartLine } from "@/lib/store";

export type OrderCustomer = {
  name: string;
  email: string;
  phone: string;
  country: string;
  countryCode: string;
};

export type OrderDelivery = {
  street: string;
  city: string;
  region: string;
  postal: string;
};

export type OrderPaymentMethod = "card" | "whatsapp" | "email";

/** Result of handing an order to the admin over WhatsApp or email. */
export type OrderDeliveryResult = {
  sent: boolean;
  reason: "sent" | "not_configured" | "failed";
  error?: string;
};

export type OrderMessageInput = {
  orderNumber: string;
  transactionRef: string;
  status: string;
  placedAt: string;
  customer: OrderCustomer;
  delivery: OrderDelivery;
  items: CartLine[];
  subtotal: number;
  shippingLabel: string;
  shippingPrice: number;
  total: number;
  currency: string;
  paymentMethod: string;
  formatMoney: (value: number) => string;
};

export function generateOrderNumber(now = new Date()): string {
  const year = String(now.getFullYear()).slice(2);
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const random = Math.floor(1000 + Math.random() * 9000);
  return `OBP-${year}${month}${day}-${random}`;
}

export function generateTransactionRef(now = new Date()): string {
  const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(
    now.getDate(),
  ).padStart(2, "0")}`;
  const random = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `TXN-${stamp}-${random}`;
}

/** Plain-text order summary shared by the WhatsApp message and the admin email. */
export function buildOrderMessage(input: OrderMessageInput): string {
  const { formatMoney } = input;
  const lines: string[] = [];

  lines.push(`*PENDING ORDER ${input.orderNumber}*`);
  lines.push(`Transaction: ${input.transactionRef}`);
  lines.push(`Status: ${input.status}`);
  lines.push(`Placed: ${input.placedAt}`);
  lines.push("");

  lines.push("*Customer*");
  lines.push(`Name: ${input.customer.name}`);
  lines.push(`Email: ${input.customer.email}`);
  if (input.customer.phone) lines.push(`Phone: ${input.customer.phone}`);
  lines.push(`Country: ${input.customer.country} (${input.customer.countryCode})`);
  lines.push("");

  lines.push("*Delivery*");
  lines.push(input.delivery.street);
  lines.push(`${input.delivery.city}, ${input.delivery.region} ${input.delivery.postal}`);
  lines.push("");

  lines.push("*Products*");
  input.items.forEach((item, index) => {
    lines.push(
      `${index + 1}. ${item.name} — SKU ${item.sku} — Qty ${item.qty} — ${formatMoney(
        item.price * item.qty,
      )}`,
    );
  });
  lines.push("");

  lines.push("*Totals*");
  lines.push(`Subtotal: ${formatMoney(input.subtotal)}`);
  lines.push(
    `${input.shippingLabel}: ${input.shippingPrice === 0 ? "Free" : formatMoney(input.shippingPrice)}`,
  );
  lines.push(`Total: ${formatMoney(input.total)} ${input.currency}`);
  lines.push(`Payment: ${input.paymentMethod}`);

  return lines.join("\n");
}
