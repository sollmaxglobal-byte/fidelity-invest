import { useEffect } from "react";
import { useSiteSettings } from "@/lib/site-content";

/**
 * tawk.to live chat widget, configured from /admin → Site settings.
 * Transcripts and agent seats stay in the tawk.to dashboard.
 */
export function TawkChat() {
  const { live_chat_enabled, tawk_property_id, tawk_widget_id } = useSiteSettings();

  useEffect(() => {
    if (!live_chat_enabled || !tawk_property_id || !tawk_widget_id) return;
    if (document.getElementById("tawk-livechat-script")) return;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const w = window as unknown as Record<string, any>;
    w.Tawk_API = w.Tawk_API || {};
    w.Tawk_LoadStart = new Date();

    const script = document.createElement("script");
    script.id = "tawk-livechat-script";
    script.async = true;
    script.src = `https://embed.tawk.to/${tawk_property_id}/${tawk_widget_id}`;
    script.charset = "UTF-8";
    script.setAttribute("crossorigin", "*");
    script.onerror = () => {
      /* chat widget unavailable — fail silently */
    };
    document.body.appendChild(script);
  }, [live_chat_enabled, tawk_property_id, tawk_widget_id]);

  return null;
}
