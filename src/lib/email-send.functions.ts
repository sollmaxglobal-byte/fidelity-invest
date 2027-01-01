/**
 * Server functions that send mail from the app's own SMTP transport, replacing
 * the `send-email` and `notify-store` Supabase edge functions.
 */
import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const cut = (value: unknown, max: number) => (value === null || value === undefined ? "" : String(value)).slice(0, max);

export type SendEmailInput = {
  to: string;
  template_key?: string;
  variables?: Record<string, string | number | null | undefined>;
  subject?: string;
  html?: string;
  lang?: "en" | "fr";
};

/** Admin email tool: a test message or a rendered order template. */
export const sendEmail = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: SendEmailInput) => {
    const to = cut(input?.to, 200).trim();
    if (!EMAIL_RE.test(to)) throw new Error("Enter a valid email address.");
    return {
      to,
      template_key: input?.template_key ? cut(input.template_key, 80) : undefined,
      variables: input?.variables ?? {},
      subject: input?.subject ? cut(input.subject, 300) : undefined,
      html: input?.html ? String(input.html).slice(0, 200_000) : undefined,
      lang: input?.lang === "fr" ? ("fr" as const) : ("en" as const),
    };
  })
  .handler(async ({ data, context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    const own = String((context.claims as { email?: string } | null)?.email ?? "").toLowerCase();
    // Non-admins may only mail themselves, and only with a rendered message.
    if (!isAdmin && (data.to.toLowerCase() !== own || data.template_key)) {
      throw new Error("Forbidden");
    }
    if (!data.template_key && !data.html) throw new Error("Nothing to send.");
    const { sendTemplatedEmail } = await import("@/lib/email-send.server");
    return sendTemplatedEmail(context.supabase as never, {
      to: data.to,
      template_key: data.template_key,
      variables: data.variables,
      subject: data.subject,
      html: data.html,
      lang: data.lang,
    });
  });

/** Guests call this right after saving an order or a request, so it needs no auth. */
export const notifyStoreEmail = createServerFn({ method: "POST" })
  .inputValidator((input: { type: "order" | "product_request"; data: Record<string, unknown> }) => {
    if (input?.type !== "order" && input?.type !== "product_request") {
      throw new Error("Unknown notification type");
    }
    const data = input?.data ?? {};
    const email = cut(data["email"], 200).trim();
    if (!EMAIL_RE.test(email)) throw new Error("Enter a valid email address.");
    return { type: input.type, data: { ...data, email } };
  })
  .handler(async ({ data }) => {
    const { sendStoreNotification } = await import("@/lib/store-notify.server");
    return sendStoreNotification(data.type, data.data);
  });

/** Alerts the store owner that a deposit or withdrawal needs review. */
export const notifyAdminEmail = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (input: {
      type: "deposit" | "withdrawal";
      details: {
        id: string;
        name: string;
        email: string;
        amount: string;
        method: string;
        account?: string;
      };
      reviewUrl?: string;
    }) => {
      if (input?.type !== "deposit" && input?.type !== "withdrawal") {
        throw new Error("Unknown notification type");
      }
      return {
        type: input.type,
        details: {
          id: cut(input.details?.id, 80),
          name: cut(input.details?.name, 160),
          email: cut(input.details?.email, 200),
          amount: cut(input.details?.amount, 60),
          method: cut(input.details?.method, 60),
          account: cut(input.details?.account, 120),
        },
        reviewUrl: cut(input.reviewUrl, 300),
      };
    },
  )
  .handler(async ({ data }) => {
    const { sendMail, smtpFromEnv } = await import("@/lib/email-send.server");
    const { adminRequestNotification } = await import("@/lib/notification-templates");
    const to = process.env["ADMIN_EMAIL"]?.trim();
    const config = smtpFromEnv();
    if (!config || !to) return { ok: false, error: "Email notifications are not configured." };

    const template =
      data.type === "deposit"
        ? adminRequestNotification.deposit({
            name: data.details.name,
            email: data.details.email,
            amount: data.details.amount,
            method: data.details.method,
            transactionId: data.details.id,
            reviewUrl: data.reviewUrl,
          })
        : adminRequestNotification.withdrawal({
            name: data.details.name,
            email: data.details.email,
            amount: data.details.amount,
            method: data.details.method,
            account: data.details.account || "Not provided",
            transactionId: data.details.id,
            reviewUrl: data.reviewUrl,
          });

    const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.6;color:#0f172a;">${template.text
      .split("\n")
      .filter(Boolean)
      .map((line) => `<p style="margin:0 0 8px;">${line
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")}</p>`)
      .join("")}</div>`;

    return sendMail(config, { to, subject: template.subject, html });
  });
