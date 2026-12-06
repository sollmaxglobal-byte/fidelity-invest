import { useEffect } from "react";

/**
 * tawk.to live chat widget.
 * Direct link: https://embed.tawk.to/6b15b793809e483cac5b2b1e/1k96da6an
 */
const TAWK_PROPERTY_ID = "6b15b793809e483cac5b2b1e";
const TAWK_WIDGET_ID = "1k96da6an";

/** Loads the tawk.to live chat widget site-wide. */
export function TawkChat() {
  useEffect(() => {
    if (document.getElementById("tawk-livechat-script")) return;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const w = window as unknown as Record<string, any>;
    w.Tawk_API = w.Tawk_API || {};
    w.Tawk_LoadStart = new Date();

    const script = document.createElement("script");
    script.id = "tawk-livechat-script";
    script.async = true;
    script.src = `https://embed.tawk.to/${TAWK_PROPERTY_ID}/${TAWK_WIDGET_ID}`;
    script.charset = "UTF-8";
    script.setAttribute("crossorigin", "*");
    script.onerror = () => {
      /* chat widget unavailable — fail silently */
    };
    document.body.appendChild(script);
  }, []);

  return null;
}
