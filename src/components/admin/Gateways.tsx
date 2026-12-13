import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  deleteGateway,
  loadGateways,
  saveGateway,
  type Gateway,
  type GatewayKind,
  type GatewayRegion,
} from "@/lib/admin-store";
import { TechLabel } from "@/components/store/Brand";
import { CryptoSettingsForm } from "@/components/admin/CryptoSettingsForm";

type Draft = {
  label: string;
  region: GatewayRegion;
  kind: GatewayKind;
  note: string;
  details: string;
};

const emptyDraft: Draft = { label: "", region: "Both", kind: "manual", note: "", details: "" };

const regions: GatewayRegion[] = ["USA", "AU", "Both"];

const kinds: { value: GatewayKind; label: string }[] = [
  { value: "manual", label: "Manual" },
  { value: "automatic", label: "Automatic" },
];

function slugify(label: string) {
  return label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function draftFromGateway(gateway: Gateway): Draft {
  return {
    label: gateway.label,
    region: gateway.region,
    kind: gateway.kind,
    note: gateway.note ?? "",
    details: gateway.details ?? "",
  };
}

function editedFromDraft(draft: Draft) {
  return {
    label: draft.label.trim(),
    region: draft.region,
    kind: draft.kind,
    note: draft.note.trim() || null,
    details: draft.details.trim() || null,
  };
}

function FieldLabel({ children }: { children: ReactNode }) {
  return (
    <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
      {children}
    </span>
  );
}

function GatewayFields({ draft, onChange }: { draft: Draft; onChange: (next: Draft) => void }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="block">
        <FieldLabel>Label *</FieldLabel>
        <input
          required
          className="field"
          value={draft.label}
          onChange={(e) => onChange({ ...draft, label: e.target.value })}
          placeholder="e.g. Cash App"
        />
      </label>
      <label className="block">
        <FieldLabel>Region</FieldLabel>
        <select
          className="field"
          value={draft.region}
          onChange={(e) => onChange({ ...draft, region: e.target.value as GatewayRegion })}
        >
          {regions.map((region) => (
            <option key={region} value={region} className="bg-white">
              {region}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        <FieldLabel>Kind</FieldLabel>
        <select
          className="field"
          value={draft.kind}
          onChange={(e) => onChange({ ...draft, kind: e.target.value as GatewayKind })}
        >
          {kinds.map((kind) => (
            <option key={kind.value} value={kind.value} className="bg-white">
              {kind.label}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        <FieldLabel>Note</FieldLabel>
        <input
          className="field"
          value={draft.note}
          onChange={(e) => onChange({ ...draft, note: e.target.value })}
          placeholder="Short line shown at checkout"
        />
      </label>
      <label className="block sm:col-span-2">
        <FieldLabel>Details</FieldLabel>
        <textarea
          className="field"
          rows={3}
          value={draft.details}
          onChange={(e) => onChange({ ...draft, details: e.target.value })}
          placeholder="Account name/number or payout instructions"
        />
      </label>
    </div>
  );
}

export function Gateways() {
  const [gateways, setGateways] = useState<Gateway[]>([]);
  const [live, setLive] = useState<boolean | null>(null);
  const [statusLoading, setStatusLoading] = useState(true);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [keyCheck, setKeyCheck] = useState<{
    ok: boolean;
    configured?: boolean;
    reason: string;
    source?: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [setupMissing, setSetupMissing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState<Draft>(emptyDraft);

  const refreshStatus = useCallback(async () => {
    setStatusLoading(true);
    setStatusError(null);
    // The route compiles on first hit and the gateway can be slow, so a single failed
    // request must never be reported as "keys not configured": retry once, then say
    // plainly that the check itself failed.
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const response = await fetch("/api/crypto/status", { cache: "no-store" });
        if (!response.ok) throw new Error(`status check failed (${response.status})`);
        const status = (await response.json()) as {
          live: boolean;
          keyCheck: { configured: boolean; ok: boolean; reason: string; source?: string };
        };
        setLive(status.live);
        setKeyCheck(status.keyCheck);
        setStatusLoading(false);
        return;
      } catch (error) {
        if (attempt === 0) {
          await new Promise((resolve) => setTimeout(resolve, 1200));
          continue;
        }
        // Keep the last known key state; only the check failed.
        setStatusError((error as Error)?.message || "status check failed");
      }
    }
    setStatusLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      const { rows, setupMissing: missing, error: loadError } = await loadGateways();
      if (!active) return;
      setGateways(rows);
      setSetupMissing(missing);
      setError(loadError);
      setLoading(false);
      if (active) await refreshStatus();
    })();
    return () => {
      active = false;
    };
  }, [refreshStatus]);

  // Coming back to the tab re-checks a key that is not live yet, so a check that ran
  // before the keys were saved (or while the server was restarting) does not stick.
  useEffect(() => {
    if (live || statusLoading) return;
    const onVisible = () => {
      if (document.visibilityState === "visible") void refreshStatus();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [live, statusLoading, refreshStatus]);

  const locked = setupMissing || !!error;
  const enabledCount = gateways.filter((row) => row.enabled).length;
  const crypto = gateways.find((row) => row.id === "crypto");

  const statusBadge = statusLoading
    ? { text: "Checking keys…", className: "border-slate-300 bg-white text-slate-500" }
    : statusError
      ? { text: "Couldn't check the key", className: "border-amber-300 bg-amber-50 text-amber-700" }
      : live
        ? { text: "Live keys connected", className: "border-cyan/40 bg-cyan/10 text-cyan" }
        : keyCheck?.configured
          ? {
              text: "Key saved — not verified",
              className: "border-amber-300 bg-amber-50 text-amber-700",
            }
          : {
              text: "Keys not configured",
              className: "border-amber-300 bg-amber-50 text-amber-700",
            };

  async function toggleEnabled(gateway: Gateway) {
    const { error: saveError } = await saveGateway({ ...gateway, enabled: !gateway.enabled });
    if (saveError) {
      toast.error(saveError);
      return;
    }
    const enabled = !gateway.enabled;
    setGateways((rows) => rows.map((row) => (row.id === gateway.id ? { ...row, enabled } : row)));
    toast.success(`${gateway.label} ${enabled ? "enabled" : "disabled"}`);
  }

  function startEdit(gateway: Gateway) {
    setAdding(false);
    setEditingId(gateway.id);
    setDraft(draftFromGateway(gateway));
  }

  async function saveEdit(gateway: Gateway) {
    const edited = editedFromDraft(draft);
    if (!edited.label) {
      toast.error("Enter a gateway label.");
      return;
    }
    setBusy(true);
    const next = { ...gateway, ...edited, id: gateway.id };
    const { error: saveError } = await saveGateway(next);
    setBusy(false);
    if (saveError) {
      toast.error(saveError);
      return;
    }
    setGateways((rows) => rows.map((row) => (row.id === gateway.id ? next : row)));
    setEditingId(null);
    toast.success("Gateway saved");
  }

  async function remove(gateway: Gateway) {
    if (gateway.id === "crypto") {
      toast.error("The automatic crypto gateway can be disabled but not deleted.");
      return;
    }
    if (!window.confirm(`Delete ${gateway.label}? Buyers will no longer see it at checkout.`))
      return;
    setBusy(true);
    const { error: deleteError } = await deleteGateway(gateway.id);
    setBusy(false);
    if (deleteError) {
      toast.error(deleteError);
      return;
    }
    setGateways((rows) => rows.filter((row) => row.id !== gateway.id));
    toast.success(`${gateway.label} deleted.`);
  }

  function startAdd() {
    setEditingId(null);
    setAdding(true);
    setDraft(emptyDraft);
  }

  async function saveAdd() {
    const edited = editedFromDraft(draft);
    if (!edited.label) {
      toast.error("Enter a gateway label.");
      return;
    }
    const base = slugify(edited.label);
    if (!base) {
      toast.error("Use at least one letter or number in the label.");
      return;
    }
    let id = base;
    if (gateways.some((row) => row.id === id)) id = `${base}-2`;
    const sortOrder = gateways.reduce((max, row) => Math.max(max, row.sort_order), 0) + 1;
    setBusy(true);
    const next: Gateway = {
      id,
      label: edited.label,
      region: edited.region,
      kind: edited.kind,
      note: edited.note,
      details: edited.details,
      enabled: true,
      sort_order: sortOrder,
    };
    const { error: saveError } = await saveGateway(next);
    setBusy(false);
    if (saveError) {
      toast.error(saveError);
      return;
    }
    setGateways((rows) => [...rows, next]);
    setAdding(false);
    setDraft(emptyDraft);
    toast.success("Gateway saved");
  }

  return (
    <div className="mt-6 border border-slate-200 bg-white p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <TechLabel>Payment gateways</TechLabel>
          <p className="mt-2 max-w-xl text-sm text-slate-500">
            What buyers can pay with at checkout. Disabled gateways are hidden from the checkout
            page.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {!loading && !error && (
            <span className="border border-cyan/40 bg-cyan/10 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-cyan">
              {enabledCount} of {gateways.length} enabled
            </span>
          )}
          <button
            type="button"
            onClick={startAdd}
            disabled={locked || adding}
            className="btn-signal"
          >
            <Plus className="h-3.5 w-3.5" /> Add gateway
          </button>
        </div>
      </div>

      {error && (
        <p className="mt-4 border border-signal/40 bg-signal/5 px-3 py-2 text-[12.5px] text-signal">
          Could not load gateways: {error}
        </p>
      )}

      {!error && loading && (
        <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500">
          Loading gateways…
        </p>
      )}

      {!error && !loading && (
        <>
          {setupMissing && (
            <div className="mt-4 border border-amber-300/40 bg-amber-50 p-4">
              <h2 className="font-display text-base text-amber-900">Database setup needed</h2>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-amber-800">
                Run supabase/migrations/20261210120000_store_admin.sql in the Supabase SQL editor to
                save gateway changes. The list below shows the store&apos;s current defaults.
              </p>
            </div>
          )}

          {crypto && (
            <div className="mt-4 border border-slate-200 bg-slate-50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <TechLabel>Automatic gateway — crypto invoices</TechLabel>
                <span
                  className={`border px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em] ${statusBadge.className}`}
                >
                  {statusBadge.text}
                </span>
              </div>
              <p className="mt-2 text-[12.5px] leading-relaxed text-slate-600">
                Invoices are created through NOWPayments and confirmed by IPN callbacks once the
                payment is seen on-chain.
                {statusLoading && " Checking the saved key with NOWPayments…"}
                {!statusLoading &&
                  statusError &&
                  " The status check did not complete, so the saved keys were not verified — this does not mean they are missing. Use “Check again”."}
                {!statusLoading &&
                  !statusError &&
                  !live &&
                  (keyCheck?.configured
                    ? " The key in use was rejected, so crypto checkout is unavailable — fix the key below, then save."
                    : " No API key is configured, so crypto checkout is unavailable. Paste your NOWPayments keys below to accept crypto payments.")}
              </p>
              {keyCheck && (
                <p
                  className={`mt-3 border-t pt-2 text-[12px] leading-relaxed ${
                    keyCheck.ok ? "border-cyan/30 text-cyan" : "border-amber-300 text-amber-800"
                  }`}
                >
                  <span className="font-mono text-[9px] uppercase tracking-[0.14em]">
                    Key check
                  </span>
                  <br />
                  {keyCheck.reason}
                  {keyCheck.source === "admin" && " Using the keys saved in this panel."}
                  {keyCheck.source === "env" && " Using the server's environment variables."}
                </p>
              )}
              {!statusLoading && !live && (
                <button
                  type="button"
                  className="btn-ghost mt-3"
                  onClick={() => void refreshStatus()}
                >
                  <RefreshCw className="h-3.5 w-3.5" /> Check again
                </button>
              )}
              <CryptoSettingsForm onSaved={() => void refreshStatus()} />
            </div>
          )}

          {adding && (
            <form
              className="mt-4 border border-slate-200 bg-slate-50 p-4"
              onSubmit={(e) => {
                e.preventDefault();
                void saveAdd();
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <TechLabel>New gateway</TechLabel>
                <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
                  ID {slugify(draft.label.trim()) || "—"}
                  {slugify(draft.label.trim()) &&
                    gateways.some((row) => row.id === slugify(draft.label.trim())) &&
                    "-2"}
                </span>
              </div>
              <div className="mt-3">
                <GatewayFields draft={draft} onChange={setDraft} />
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="submit" disabled={busy} className="btn-signal">
                  Save gateway
                </button>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => {
                    setAdding(false);
                    setDraft(emptyDraft);
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="mt-4 space-y-3">
            {gateways.map((gateway) => {
              const editing = editingId === gateway.id;
              return (
                <article key={gateway.id} className="border border-slate-200 bg-white p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-lg leading-tight">{gateway.label}</h3>
                        <span
                          className={`border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] ${
                            gateway.kind === "automatic"
                              ? "border-cyan/40 bg-cyan/10 text-cyan"
                              : "border-slate-300 text-slate-600"
                          }`}
                        >
                          {gateway.kind === "automatic" ? "Automatic" : "Manual"}
                        </span>
                        <span className="border border-slate-300 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-slate-500">
                          {gateway.region}
                        </span>
                      </div>
                      {gateway.note && (
                        <p className="mt-1.5 text-[12.5px] text-slate-600">{gateway.note}</p>
                      )}
                      {gateway.details && (
                        <div className="mt-3 border border-slate-200 bg-slate-50 p-3">
                          <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
                            Payout details
                          </span>
                          <p className="mt-1.5 whitespace-pre-line font-mono text-[11px] leading-relaxed text-slate-700">
                            {gateway.details}
                          </p>
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col items-start gap-3 sm:items-end">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={gateway.enabled}
                        aria-label={`${gateway.label} enabled`}
                        disabled={locked}
                        onClick={() => void toggleEnabled(gateway)}
                        className={`relative h-[22px] w-10 shrink-0 border transition-colors disabled:opacity-50 ${
                          gateway.enabled ? "border-cyan bg-cyan" : "border-slate-300 bg-slate-200"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`absolute top-1/2 h-4 w-4 -translate-y-1/2 bg-white transition-all ${
                            gateway.enabled ? "left-[21px]" : "left-[3px]"
                          }`}
                        />
                      </button>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          className="btn-ghost"
                          onClick={() => startEdit(gateway)}
                          disabled={locked || editing}
                        >
                          <Pencil className="h-3.5 w-3.5" /> Edit
                        </button>
                        <button
                          type="button"
                          className="btn-ghost"
                          onClick={() => void remove(gateway)}
                          disabled={locked}
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Delete
                        </button>
                      </div>
                    </div>
                  </div>

                  {editing && (
                    <form
                      className="mt-4 border-t border-slate-200 pt-4"
                      onSubmit={(e) => {
                        e.preventDefault();
                        void saveEdit(gateway);
                      }}
                    >
                      <GatewayFields draft={draft} onChange={setDraft} />
                      <div className="mt-4 flex flex-wrap gap-2">
                        <button type="submit" disabled={busy} className="btn-signal">
                          Save changes
                        </button>
                        <button
                          type="button"
                          className="btn-ghost"
                          onClick={() => setEditingId(null)}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}
                </article>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
