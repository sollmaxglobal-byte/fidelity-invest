import { supabase } from "@/integrations/supabase/client";

type Vars = Record<string, string | number | null | undefined>;

function currentLang(): "en" | "fr" {
  try {
    return (localStorage.getItem("safegrow-lang") as "en" | "fr" | null) ?? "en";
  } catch {
    return "en";
  }
}

/**
 * Sends an email through the `send-email` edge function. Either name a stored
 * template (`template_key` + `variables`) or pass rendered `subject` + `html`.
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
    const { data, error } = await supabase.functions.invoke("send-email", {
      body: { ...opts, lang: opts.lang ?? currentLang() },
    });
    if (error) return { ok: false, error: error.message || "Could not send the email." };
    if (data && typeof data === "object" && "error" in data) {
      return { ok: false, error: String((data as { error: unknown }).error) };
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Could not send the email." };
  }
}
