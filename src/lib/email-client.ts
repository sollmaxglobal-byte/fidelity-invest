import { sendEmail as sendEmailFn } from "@/lib/email-send.functions";

type Vars = Record<string, string | number | null | undefined>;

function currentLang(): "en" | "fr" {
  try {
    return (localStorage.getItem("safegrow-lang") as "en" | "fr" | null) ?? "en";
  } catch {
    return "en";
  }
}

/**
 * Sends an email through the app's own server. Either name a stored template
 * (`template_key` + `variables`) or pass rendered `subject` + `html`.
 * Failures are returned so the caller can show them.
 */
export async function sendEmail(opts: {
  to: string;
  template_key?: string;
  variables?: Vars;
  lang?: "en" | "fr";
  subject?: string;
  html?: string;
}): Promise<{ ok: boolean; error?: string }> {
  try {
    const result = await sendEmailFn({
      data: {
        to: opts.to,
        template_key: opts.template_key,
        variables: opts.variables,
        subject: opts.subject,
        html: opts.html,
        lang: opts.lang ?? currentLang(),
      },
    });
    return result.ok ? { ok: true } : { ok: false, error: result.error };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Could not send the email." };
  }
}
