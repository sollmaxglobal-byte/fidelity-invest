/**
 * Server-only SMTP sender for the app itself.
 *
 * Replaces the `send-email` Supabase edge function: mail leaves the app's own
 * server, so nothing has to be deployed to Supabase. Credentials are read from
 * the Admin → Settings row when the caller can see it, and otherwise from the
 * SMTP_* environment (app secrets).
 */
import nodemailer from "nodemailer";

export type SmtpConfig = {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  fromEmail: string;
  fromName: string;
};

export type MailResult = { ok: boolean; error?: string; skipped?: string };

const DEFAULT_FROM_NAME = "Outboard Motors & Boat Parts";

const env = (name: string) => (process.env[name] ?? "").trim();

/** SMTP settings from the environment, or null when they are incomplete. */
export function smtpFromEnv(): SmtpConfig | null {
  const host = env("SMTP_HOST");
  const user = env("SMTP_USER");
  const pass = process.env["SMTP_PASSWORD"] ?? "";
  if (!host || !user || !pass) return null;
  const port = Number(env("SMTP_PORT") || 465);
  const secure = env("SMTP_SECURE") ? /^(1|true|yes|on)$/i.test(env("SMTP_SECURE")) : port === 465;
  return {
    host,
    port,
    secure,
    user,
    pass,
    fromEmail: env("SMTP_FROM_EMAIL") || user,
    fromName: env("SMTP_FROM_NAME") || DEFAULT_FROM_NAME,
  };
}

function smtpFromRow(row: Record<string, unknown> | null | undefined): SmtpConfig | null {
  const text = (value: unknown) => (value === null || value === undefined ? "" : String(value));
  const host = text(row?.["smtp_host"]).trim();
  const user = text(row?.["smtp_user"]).trim();
  const pass = text(row?.["smtp_password"]);
  if (!host || !user || !pass) return null;
  const port = Number(row?.["smtp_port"] ?? 465);
  const secureFlag = row?.["smtp_secure"];
  return {
    host,
    port,
    secure: secureFlag === null || secureFlag === undefined ? port === 465 : !!secureFlag,
    user,
    pass,
    fromEmail: text(row?.["smtp_from_email"]).trim() || user,
    fromName: text(row?.["smtp_from_name"]).trim() || text(row?.["site_name"]).trim() || DEFAULT_FROM_NAME,
  };
}

/** Minimal shape of the Supabase clients this module talks to. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type MailDb = { from: (table: string) => any };

/** Settings row first (the admin panel owns it), environment second. */
export async function resolveSmtp(db: MailDb): Promise<SmtpConfig | null> {
  try {
    const { data } = await db.from("app_settings").select("*").eq("id", 1).maybeSingle();
    const fromRow = smtpFromRow(data as Record<string, unknown> | null);
    if (fromRow) return fromRow;
  } catch {
    // Non-admins cannot read app_settings; fall through to the environment.
  }
  return smtpFromEnv();
}

export async function sendMail(
  config: SmtpConfig,
  message: { to: string; subject: string; html: string; replyTo?: string },
): Promise<MailResult> {
  const transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: { user: config.user, pass: config.pass },
    requireTLS: !config.secure && config.port === 587,
    tls: { rejectUnauthorized: true, servername: config.host },
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 20000,
  });
  try {
    await transporter.sendMail({
      from: `"${config.fromName}" <${config.fromEmail}>`,
      to: message.to,
      subject: message.subject || "(no subject)",
      html: message.html,
      ...(message.replyTo ? { replyTo: message.replyTo } : {}),
    });
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) };
  }
}

const render = (template: string, variables: Record<string, unknown>) =>
  template.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, key: string) => {
    const value = variables[key];
    return value === undefined || value === null ? "" : String(value);
  });

/** Best-effort delivery log; a missing log must never fail the send. */
async function logEmail(db: MailDb, row: Record<string, unknown>) {
  try {
    await db.from("email_logs").insert(row);
  } catch {
    // RLS blocks non-admins from writing the log; ignore.
  }
}

/**
 * Sends a stored template (by key) or a rendered message. Mirrors the old edge
 * function: the template's language variant wins, then the caller's `lang`.
 */
export async function sendTemplatedEmail(
  db: MailDb,
  options: {
    to: string;
    template_key?: string;
    variables?: Record<string, unknown>;
    subject?: string;
    html?: string;
    replyTo?: string;
    lang?: "en" | "fr";
  },
): Promise<MailResult> {
  const config = await resolveSmtp(db);
  if (!config) {
    return {
      ok: false,
      error: "SMTP not configured. Add SMTP credentials in Admin → Settings, or as app secrets.",
    };
  }

  let subject = options.subject ?? "";
  let html = options.html ?? "";

  if (options.template_key) {
    const { data: template } = await db
      .from("email_templates")
      .select("*")
      .eq("key", options.template_key)
      .maybeSingle();
    if (!template) return { ok: false, error: `Template ${options.template_key} not found` };
    if (!template.enabled) return { ok: true, skipped: "disabled" };

    const { data: settings } = await db
      .from("app_settings")
      .select("site_name,site_url")
      .eq("id", 1)
      .maybeSingle();
    const variables = {
      site_name: settings?.site_name ?? DEFAULT_FROM_NAME,
      site_url: settings?.site_url ?? "",
      ...(options.variables ?? {}),
    };
    const useFr = options.lang === "fr" && !!template.html_body_fr;
    subject = render(useFr ? template.subject_fr || template.subject : template.subject, variables);
    html = render(useFr ? template.html_body_fr : template.html_body, variables);
  }

  const result = await sendMail(config, {
    to: options.to,
    subject,
    html,
    replyTo: options.replyTo,
  });

  await logEmail(db, {
    recipient: options.to,
    template_key: options.template_key ?? "custom",
    subject: subject || "(no subject)",
    status: result.ok ? "sent" : "failed",
    ...(result.ok ? {} : { error: result.error }),
  });

  return result;
}
