export type PaymentRegion = "USA" | "Both" | "AU";

export type PaymentMethodId =
  | "cash-app"
  | "card"
  | "crypto"
  | "apple-pay"
  | "google-pay"
  | "zelle"
  | "chime"
  | "bank-transfer"
  | "revolut"
  | "wise"
  | "australian-bsb";

export type PaymentMethod = {
  id: PaymentMethodId;
  label: string;
  region: PaymentRegion;
  note: string;
};

/** Shown on every method — account details are shared by our team, not on the site. */
export const PAYMENT_DETAILS_NOTE = "Payment details will be available upon request.";

export const paymentMethods: PaymentMethod[] = [
  { id: "cash-app", label: "Cash App", region: "USA", note: PAYMENT_DETAILS_NOTE },
  { id: "card", label: "Credit or Debit Card", region: "Both", note: PAYMENT_DETAILS_NOTE },
  { id: "crypto", label: "Cryptocurrency", region: "Both", note: PAYMENT_DETAILS_NOTE },
  { id: "apple-pay", label: "Apple Pay", region: "Both", note: PAYMENT_DETAILS_NOTE },
  { id: "google-pay", label: "Google Pay", region: "Both", note: PAYMENT_DETAILS_NOTE },
  { id: "zelle", label: "Zelle", region: "USA", note: PAYMENT_DETAILS_NOTE },
  { id: "chime", label: "Chime", region: "USA", note: PAYMENT_DETAILS_NOTE },
  { id: "bank-transfer", label: "Bank Transfer", region: "Both", note: PAYMENT_DETAILS_NOTE },
  { id: "revolut", label: "Revolut", region: "Both", note: PAYMENT_DETAILS_NOTE },
  { id: "wise", label: "Wise", region: "Both", note: PAYMENT_DETAILS_NOTE },
  { id: "australian-bsb", label: "Australian BSB", region: "AU", note: PAYMENT_DETAILS_NOTE },
];

/** Human label for a stored payment method id (also handles legacy order values). */
export function paymentMethodLabel(id: string | null | undefined): string {
  if (id === "whatsapp") return "WhatsApp order";
  if (id === "email") return "Email order";
  const known = paymentMethods.find((method) => method.id === id)?.label;
  if (known) return known;
  if (!id) return "Card";
  // Gateways added from the admin panel are stored by their own slug.
  return id
    .split("-")
    .filter(Boolean)
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");
}
