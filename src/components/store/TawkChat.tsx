import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

/**
 * Loads the tawk.to live chat widget site-wide.
 * Admins configure the Property ID and Widget ID in /admin.
 */
export function TawkChat() {
  useEffect(() => {
    let cancelled = false;

    (async () => {
      let propertyId = "";
      let widgetId = "default";
      try {
        const { data } = await supabase
          .from("public_app_settings")
          .select("tawk_property_id, tawk_widget_id")
          .eq("id", 1)
          .maybeSingle();
        const row = (data ?? {}) as {
          tawk_property_id?: string | null;
          tawk_widget_id?: string | null;
        };
        propertyId = (row.tawk_property_id ?? "").trim();
        widgetId = (row.tawk_widget_id ?? "").trim() || "default";
      } catch {
        return;
      }

      if (cancelled || !propertyId) return;
      if (document.getElementById("tawk-livechat-script")) return;

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const w = window as unknown as Record<string, any>;
      w.Tawk_API = w.Tawk_API || {};
      w.Tawk_LoadStart = new Date();

      const script = document.createElement("script");
      script.id = "tawk-livechat-script";
      script.async = true;
      script.src = `https://embed.tawk.to/${propertyId}/${widgetId}`;
      script.charset = "UTF-8";
      script.onerror = () => {
        /* chat widget unavailable — fail silently */
      };
      document.body.appendChild(script);
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return null;
}
