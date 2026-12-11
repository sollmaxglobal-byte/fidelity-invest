import { dbUntyped } from "@/integrations/supabase/untyped";

/**
 * SMTP sender used by the `send-email` edge function. Stored in the single
 * `app_settings` row and readable by admins through the security-definer RPC.
 */
export type EmailSettings = {
  smtp_host: string | null;
  smtp_port: number | null;
  smtp_secure: boolean | null;
  smtp_user: string | null;
  smtp_from_name: string | null;
  smtp_from_email: string | null;
  /** True when a password is already stored — the value itself is never shown. */
  has_password: boolean;
};

export type EmailSettingsPatch = {
  smtp_host: string | null;
  smtp_port: number | null;
  smtp_secure: boolean | null;
  smtp_user: string | null;
  smtp_from_name: string | null;
  smtp_from_email: string | null;
  /** Only sent when the admin types a new password. */
  smtp_password?: string;
};

export const emptyEmailSettings: EmailSettings = {
  smtp_host: null,
  smtp_port: 465,
  smtp_secure: true,
  smtp_user: null,
  smtp_from_name: null,
  smtp_from_email: null,
  has_password: false,
};

export async function loadEmailSettings(): Promise<{
  settings: EmailSettings;
  error: string | null;
}> {
  const { data, error } = await dbUntyped.rpc("get_app_settings_admin");
  if (error) return { settings: emptyEmailSettings, error: error.message as string };
  const row = (Array.isArray(data) ? data[0] : data) ?? {};
  return {
    settings: {
      smtp_host: row.smtp_host ?? null,
      smtp_port: row.smtp_port ?? 465,
      smtp_secure: row.smtp_secure ?? true,
      smtp_user: row.smtp_user ?? null,
      smtp_from_name: row.smtp_from_name ?? null,
      smtp_from_email: row.smtp_from_email ?? null,
      has_password: !!row.smtp_password,
    },
    error: null,
  };
}

export async function saveEmailSettings(
  patch: EmailSettingsPatch,
): Promise<{ error: string | null }> {
  const payload: Record<string, unknown> = {
    smtp_host: patch.smtp_host,
    smtp_port: patch.smtp_port,
    smtp_secure: patch.smtp_secure,
    smtp_user: patch.smtp_user,
    smtp_from_name: patch.smtp_from_name,
    smtp_from_email: patch.smtp_from_email,
    updated_at: new Date().toISOString(),
  };
  if (patch.smtp_password) payload.smtp_password = patch.smtp_password;

  const { error } = await dbUntyped.from("app_settings").update(payload).eq("id", 1);
  return { error: error ? (error.message as string) : null };
}
