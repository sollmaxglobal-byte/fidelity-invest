import { notifyAdminEmail } from "@/lib/email-send.functions";

const fallbackReviewUrl = "/admin/deposits";

type RequestDetails = {
  id: string;
  name: string;
  email: string;
  amount: string;
  method: string;
  account?: string;
};

/**
 * Emails the store owner (ADMIN_EMAIL) that a deposit or withdrawal needs review.
 * The recipient is resolved on the server, so a visitor cannot redirect it.
 */
export async function notifyAdminOfRequest(
  type: "deposit" | "withdrawal",
  details: RequestDetails,
) {
  try {
    const reviewUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}${type === "deposit" ? "/admin/deposits" : "/admin/withdrawals"}`
        : fallbackReviewUrl;

    const result = await notifyAdminEmail({
      data: { type, details, reviewUrl },
    });
    if (!result.ok) console.warn("[admin-notification] email failed:", result.error);
  } catch (error) {
    console.warn("[admin-notification] delivery failed:", error);
  }
}

export function requestName(user: {
  user_metadata?: { full_name?: string | null };
  email?: string | null;
}) {
  return user.user_metadata?.full_name?.trim() || user.email || "Investor";
}
