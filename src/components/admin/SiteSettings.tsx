import { useEffect, useState, type ChangeEvent, type ComponentType, type ReactNode } from "react";
import { Loader2, Mail, Megaphone, MessageCircle, RotateCcw, Save, Store } from "lucide-react";
import { toast } from "sonner";
import { TechLabel } from "@/components/store/Brand";
import { defaultSettings, loadSettings, saveSettings, type StoreSettings } from "@/lib/admin-data";

type TextKey = Exclude<keyof StoreSettings, "announcement_enabled" | "live_chat_enabled">;

type FieldSpec = {
  key: TextKey;
  label: string;
  placeholder: string;
  type?: "text" | "email" | "tel";
  multiline?: boolean;
  full?: boolean;
};

const identityFields: FieldSpec[] = [
  { key: "store_name", label: "Store name", placeholder: "Outboard Motors & Boat Parts" },
  { key: "phone", label: "Phone", type: "tel", placeholder: "+1 555 0100" },
  { key: "address", label: "Address", placeholder: "Street, city, region, postcode", full: true },
  { key: "hours", label: "Hours", placeholder: "Mon–Fri 9:00–17:00", full: true },
];

const emailFields: FieldSpec[] = [
  { key: "contact_email", label: "Contact email", type: "email", placeholder: "support@…" },
  { key: "sales_email", label: "Sales email", type: "email", placeholder: "sales@…" },
];

const announcementFields: FieldSpec[] = [
  {
    key: "announcement",
    label: "Announcement text",
    placeholder: "Free freight on orders over $500",
    multiline: true,
    full: true,
  },
];

const chatFields: FieldSpec[] = [
  { key: "tawk_property_id", label: "Property ID", placeholder: "6b15b793809e483cac5b2b1e" },
  { key: "tawk_widget_id", label: "Widget ID", placeholder: "1k96da6an" },
];

function trimOrNull(value: string | null): string | null {
  const next = (value ?? "").trim();
  return next === "" ? null : next;
}

function Card({
  icon: Icon,
  title,
  hint,
  children,
}: {
  icon: ComponentType<{ className?: string }>;
  title: string;
  hint: string;
  children: ReactNode;
}) {
  return (
    <section className="border border-slate-200 bg-white p-4 sm:p-6">
      <div className="flex items-center gap-2">
        <Icon className="h-3.5 w-3.5 text-cyan" />
        <TechLabel>{title}</TechLabel>
      </div>
      <p className="mt-2 max-w-xl text-[12.5px] leading-relaxed text-slate-500">{hint}</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">{children}</div>
    </section>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  multiline = false,
  full = false,
}: Omit<FieldSpec, "key"> & { value: string | null; onChange: (next: string) => void }) {
  const shared = {
    className: "field",
    value: value ?? "",
    placeholder,
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      onChange(event.target.value),
  };
  return (
    <label className={`block ${full ? "sm:col-span-2" : ""}`}>
      <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
        {label}
      </span>
      {multiline ? <textarea rows={3} {...shared} /> : <input type={type} {...shared} />}
    </label>
  );
}

function Toggle({
  label,
  description,
  checked,
  disabled,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  disabled: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-3 border border-slate-200 bg-slate-50 p-3 sm:col-span-2">
      <div className="min-w-0">
        <span className="block font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
          {label}
        </span>
        <p className="mt-1 text-[12px] leading-relaxed text-slate-600">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative h-[22px] w-10 shrink-0 border transition-colors disabled:opacity-50 ${
          checked ? "border-cyan bg-cyan" : "border-slate-300 bg-slate-200"
        }`}
      >
        <span
          aria-hidden="true"
          className={`absolute top-1/2 h-4 w-4 -translate-y-1/2 bg-white transition-all ${
            checked ? "left-[21px]" : "left-[3px]"
          }`}
        />
      </button>
    </div>
  );
}

export function SiteSettings() {
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const loaded = await loadSettings();
        if (!active) return;
        setSettings(loaded);
      } catch (loadError) {
        if (!active) return;
        setSettings({ ...defaultSettings });
        setError(loadError instanceof Error ? loadError.message : "Unable to load settings.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  function update<K extends keyof StoreSettings>(key: K, value: StoreSettings[K]) {
    setSettings((previous) => (previous ? { ...previous, [key]: value } : previous));
  }

  function resetToDefaults() {
    setSettings({ ...defaultSettings });
    toast.success("Defaults loaded — press Save to apply.");
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!settings) return;
    const payload: StoreSettings = {
      store_name: trimOrNull(settings.store_name),
      contact_email: trimOrNull(settings.contact_email),
      sales_email: trimOrNull(settings.sales_email),
      phone: trimOrNull(settings.phone),
      address: trimOrNull(settings.address),
      hours: trimOrNull(settings.hours),
      announcement: trimOrNull(settings.announcement),
      announcement_enabled: settings.announcement_enabled,
      tawk_property_id: trimOrNull(settings.tawk_property_id),
      tawk_widget_id: trimOrNull(settings.tawk_widget_id),
      live_chat_enabled: settings.live_chat_enabled,
    };
    setSaving(true);
    try {
      await saveSettings(payload);
      setSettings(payload);
      setError(null);
      toast.success("Settings saved");
    } catch (saveError) {
      toast.error(saveError instanceof Error ? saveError.message : "Could not save settings.");
    } finally {
      setSaving(false);
    }
  }

  if (loading || !settings) {
    return (
      <div className="mt-6 border border-slate-200 bg-white p-4 sm:p-6">
        <TechLabel>Site settings</TechLabel>
        <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500">
          Loading settings…
        </p>
      </div>
    );
  }

  const renderFields = (specs: FieldSpec[]) =>
    specs.map((spec) => (
      <Field
        key={spec.key}
        label={spec.label}
        placeholder={spec.placeholder}
        type={spec.type}
        multiline={spec.multiline}
        full={spec.full}
        value={settings[spec.key]}
        onChange={(next) => update(spec.key, next)}
      />
    ));

  return (
    <form className="mt-6 space-y-4" onSubmit={(event) => void onSubmit(event)}>
      <div>
        <TechLabel>Site settings</TechLabel>
        <h2 className="mt-2 font-display text-[clamp(1.35rem,2.4vw,1.8rem)] leading-tight">
          Store identity &amp; contact
        </h2>
        <p className="mt-2 max-w-xl text-sm text-slate-500">
          What customers see across the storefront, in emails and in the footer. Changes apply the
          next time a page loads.
        </p>
      </div>

      {error && (
        <p className="border border-signal/40 bg-signal/5 px-3 py-2 text-[12.5px] text-signal">
          Could not load settings: {error}. Showing stored defaults — saving overwrites them.
        </p>
      )}

      <Card
        icon={Store}
        title="Store identity"
        hint="Shown in the header, footer and contact pages."
      >
        {renderFields(identityFields)}
      </Card>

      <Card icon={Mail} title="Emails" hint="Where order and enquiry notifications are sent.">
        {renderFields(emailFields)}
      </Card>

      <Card
        icon={Megaphone}
        title="Homepage announcement"
        hint="A single line of copy shown in a banner above the homepage hero."
      >
        {renderFields(announcementFields)}
        <Toggle
          label="Show the announcement"
          description="Turn the homepage banner on or off without deleting the text."
          checked={settings.announcement_enabled}
          disabled={saving}
          onChange={(next) => update("announcement_enabled", next)}
        />
      </Card>

      <Card
        icon={MessageCircle}
        title="Live chat"
        hint="Chat is provided by tawk.to — transcripts, agents and offline hours are managed in the tawk.to dashboard, not in this panel."
      >
        <Toggle
          label="Live chat enabled"
          description="Loads the chat widget for visitors on the storefront."
          checked={settings.live_chat_enabled}
          disabled={saving}
          onChange={(next) => update("live_chat_enabled", next)}
        />
        {renderFields(chatFields)}
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-3 border border-slate-200 bg-white p-4 sm:p-6">
        <div>
          <TechLabel>Save changes</TechLabel>
          <p className="mt-1.5 text-[12px] text-slate-500">
            Saved settings go live on the storefront immediately.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-ghost" onClick={resetToDefaults} disabled={saving}>
            <RotateCcw className="h-3.5 w-3.5" /> Reset to defaults
          </button>
          <button type="submit" className="btn-signal" disabled={saving}>
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            {saving ? "Saving…" : "Save settings"}
          </button>
        </div>
      </div>
    </form>
  );
}
