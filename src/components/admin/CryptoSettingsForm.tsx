import { useEffect, useState } from "react";
import { KeyRound, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { TechLabel } from "@/components/store/Brand";
import {
  getCryptoSettings,
  saveCryptoSettings,
  type CryptoSettingsView,
} from "@/lib/crypto-settings.functions";

/**
 * Lets the admin paste the NOWPayments keys here instead of redeploying with env vars.
 * The server stores them and uses them ahead of any environment variable.
 */
export function CryptoSettingsForm({ onSaved }: { onSaved?: () => void }) {
  const [view, setView] = useState<CryptoSettingsView | null>(null);
  const [apiKey, setApiKey] = useState("");
  const [ipnSecret, setIpnSecret] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getCryptoSettings()
      .then((next) => {
        if (active) setView(next);
      })
      .catch((loadError: Error) => {
        if (active) setError(loadError.message || "Could not load the crypto keys");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function save() {
    if (!apiKey.trim() && !ipnSecret.trim()) {
      toast.error("Paste a key first.");
      return;
    }
    setSaving(true);
    try {
      const next = await saveCryptoSettings({
        data: {
          ...(apiKey.trim() ? { apiKey } : {}),
          ...(ipnSecret.trim() ? { ipnSecret } : {}),
        },
      });
      // If the response is not the full view, re-read it instead of trusting it.
      setView(next?.keyCheck ? next : await getCryptoSettings());
      setApiKey("");
      setIpnSecret("");
      toast.success(
        next?.keyCheck?.ok
          ? "Keys saved — crypto gateway is live."
          : "Keys saved — check the status below.",
      );
      onSaved?.();
    } catch (saveError) {
      toast.error((saveError as Error).message || "Could not save the keys");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mt-4 border-t border-slate-200 pt-3">
      <div className="flex items-center gap-2">
        <KeyRound className="h-3.5 w-3.5 text-cyan" />
        <TechLabel>NOWPayments keys</TechLabel>
      </div>
      <p className="mt-1.5 max-w-xl text-[12px] leading-relaxed text-slate-500">
        Paste the keys from your NOWPayments dashboard (Account → API keys, and the IPN secret under
        Store settings). They are stored on the server and used by checkout and the IPN webhook
        ahead of any environment variable.
      </p>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
            API key
          </span>
          <input
            type="password"
            autoComplete="off"
            className="field"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder={
              loading
                ? "Loading saved keys…"
                : view?.apiKeySaved
                  ? `Saved ${view.apiKeyHint} — paste a new key to replace`
                  : "Paste your NOWPayments API key"
            }
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
            IPN secret
          </span>
          <input
            type="password"
            autoComplete="off"
            className="field"
            value={ipnSecret}
            onChange={(e) => setIpnSecret(e.target.value)}
            placeholder={
              loading
                ? "Loading saved keys…"
                : view?.ipnSecretSaved
                  ? "Saved — paste a new secret to replace"
                  : "Paste your IPN secret key"
            }
          />
        </label>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button type="button" className="btn-signal" onClick={() => void save()} disabled={saving}>
          {saving ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Save className="h-3.5 w-3.5" />
          )}
          Save keys
        </button>
        {loading ? (
          <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
            Loading saved keys…
          </span>
        ) : (
          view && (
            <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
              API key {view.apiKeySaved ? "saved" : "not saved"} · IPN secret{" "}
              {view.ipnSecretSaved ? "saved" : "not saved"}
            </span>
          )
        )}
      </div>

      {error && (
        <p className="mt-3 border border-signal/40 bg-signal/5 px-3 py-2 text-[12px] text-signal">
          {error}
        </p>
      )}
    </div>
  );
}
