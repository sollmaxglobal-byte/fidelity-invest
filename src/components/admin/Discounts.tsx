import { useEffect, useState, type ChangeEvent, type ReactNode } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import {
  deleteDiscount,
  discountIsLive,
  loadDiscounts,
  saveDiscount,
  type Discount,
  type DiscountInput,
} from "@/lib/admin-data";
import { TechLabel } from "@/components/store/Brand";

type Draft = Omit<DiscountInput, "value" | "ends_at"> & { value: string; ends_at: string };
type SetDraft = (patch: Partial<Draft>) => void;

const emptyDraft: Draft = {
  code: "",
  label: "",
  kind: "percent",
  value: "",
  active: true,
  show_on_home: true,
  ends_at: "",
};

const micro = "font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500";
const fieldLabel = `mb-1.5 block ${micro}`;
const badge = "border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em]";
const action =
  "inline-flex items-center gap-1.5 border px-2.5 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] transition focus:outline-none disabled:cursor-not-allowed disabled:opacity-50";
const quiet = `${action} border-slate-300 bg-white text-slate-600 hover:border-cyan/50 hover:text-cyan`;
const danger = `${quiet} hover:border-signal/50 hover:text-signal`;
const destructive = `${action} border-signal/50 bg-signal/5 text-signal`;

function messageOf(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong.";
}

function formatValue(discount: Discount) {
  return discount.kind === "percent" ? `${discount.value}%` : `$${discount.value.toFixed(2)}`;
}

function toLocalInput(iso: string | null) {
  const date = iso ? new Date(iso) : null;
  if (!date || Number.isNaN(date.getTime())) return "";
  const pad = (part: number) => String(part).padStart(2, "0");
  const time = `${pad(date.getHours())}:${pad(date.getMinutes())}`;
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${time}`;
}

function fromLocalInput(value: string) {
  const date = value.trim() ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime()) ? date.toISOString() : null;
}

function draftFromDiscount(discount: Discount): Draft {
  const { code, label, kind, active, show_on_home } = discount;
  const base = { code, label, kind, active, show_on_home };
  return { ...base, value: String(discount.value), ends_at: toLocalInput(discount.ends_at) };
}

function inputFromDiscount(discount: Discount): DiscountInput {
  const { code, label, kind, value, active, show_on_home, ends_at } = discount;
  return { code, label, kind, value, active, show_on_home, ends_at };
}

function parseDraft(draft: Draft): { input: DiscountInput } | { message: string } {
  const code = draft.code.trim().toUpperCase();
  const label = draft.label.trim();
  const value = Number(draft.value);
  const message = !code
    ? "Enter a discount code."
    : !label
      ? "Enter a discount label."
      : !draft.value.trim() || !Number.isFinite(value) || value <= 0
        ? "Enter a discount value greater than zero."
        : draft.kind === "percent" && value > 100
          ? "A percentage discount cannot be more than 100%."
          : null;
  if (message) return { message };
  return { input: { ...draft, code, label, value, ends_at: fromLocalInput(draft.ends_at) } };
}

function statusOf(discount: Discount) {
  if (!discount.active) {
    return { label: "Inactive", className: "border-slate-300 bg-slate-100 text-slate-500" };
  }
  if (!discountIsLive(discount)) {
    return { label: "Expired", className: "border-amber-300 bg-amber-50 text-amber-700" };
  }
  return { label: "Live", className: "border-cyan/40 bg-cyan/10 text-cyan" };
}

type ToggleProps = { checked: boolean; onToggle: () => void; label: string; disabled?: boolean };

function Toggle({ checked, onToggle, label, disabled = false }: ToggleProps) {
  const track = `relative h-[22px] w-10 shrink-0 border transition-colors disabled:opacity-50 ${
    checked ? "border-cyan bg-cyan" : "border-slate-300 bg-slate-200"
  }`;
  const knob = `absolute top-1/2 h-4 w-4 -translate-y-1/2 bg-white transition-all ${
    checked ? "left-[21px]" : "left-[3px]"
  }`;
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={onToggle}
      className={track}
    >
      <span aria-hidden="true" className={knob} />
    </button>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className={fieldLabel}>{label}</span>
      {children}
    </label>
  );
}

function DiscountFields({ draft, set }: { draft: Draft; set: SetDraft }) {
  const percent = draft.kind === "percent";
  const onCode = (e: ChangeEvent<HTMLInputElement>) => set({ code: e.target.value.toUpperCase() });
  const onLabel = (e: ChangeEvent<HTMLInputElement>) => set({ label: e.target.value });
  const onValue = (e: ChangeEvent<HTMLInputElement>) => set({ value: e.target.value });
  const onEndsAt = (e: ChangeEvent<HTMLInputElement>) => set({ ends_at: e.target.value });
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Field label="Code *">
        <input className="field font-mono uppercase" value={draft.code} onChange={onCode} />
      </Field>
      <Field label="Label *">
        <input className="field" value={draft.label} onChange={onLabel} />
      </Field>
      <Field label="Kind">
        <select
          className="field"
          value={draft.kind}
          onChange={(e) => set({ kind: e.target.value as Discount["kind"] })}
        >
          <option value="percent" className="bg-white">
            Percent off
          </option>
          <option value="fixed" className="bg-white">
            Fixed amount off
          </option>
        </select>
      </Field>
      <Field label={percent ? "Value (%) *" : "Value ($) *"}>
        <input
          type="number"
          min={0}
          step={percent ? 1 : 0.01}
          className="field"
          value={draft.value}
          onChange={onValue}
        />
      </Field>
      <Field label="Ends at (optional)">
        <input type="datetime-local" className="field" value={draft.ends_at} onChange={onEndsAt} />
      </Field>
      <div className="flex flex-wrap items-center gap-5">
        <div className="flex items-center gap-2">
          <Toggle
            checked={draft.active}
            onToggle={() => set({ active: !draft.active })}
            label="Discount active"
          />
          <span className={micro}>Active</span>
        </div>
        <div className="flex items-center gap-2">
          <Toggle
            checked={draft.show_on_home}
            onToggle={() => set({ show_on_home: !draft.show_on_home })}
            label="Show on home page"
          />
          <span className={micro}>Show on home</span>
        </div>
      </div>
    </div>
  );
}

type RowProps = {
  discount: Discount;
  busy: boolean;
  confirming: boolean;
  onEdit: () => void;
  onToggle: () => void;
  onAskDelete: () => void;
  onCancelDelete: () => void;
  onConfirmDelete: () => void;
};

function DiscountRow({ discount, busy, confirming, ...handlers }: RowProps) {
  const status = statusOf(discount);
  return (
    <li className="border border-slate-200 p-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[11.5px] uppercase tracking-[0.1em] text-slate-800">
            {discount.code} · {formatValue(discount)}
          </p>
          <p className="mt-1 text-[12.5px] text-slate-600">{discount.label}</p>
          <p className={`mt-1 ${micro}`}>
            {discount.show_on_home ? "On home page" : "Not on home"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className={`${badge} ${status.className}`}>{status.label}</span>
          <Toggle
            checked={discount.active}
            onToggle={handlers.onToggle}
            label={`${discount.code} active`}
            disabled={busy}
          />
          <button onClick={handlers.onEdit} disabled={busy} className={quiet}>
            <Pencil className="h-3 w-3" /> Edit
          </button>
          {confirming ? (
            <>
              <button onClick={handlers.onConfirmDelete} disabled={busy} className={destructive}>
                Confirm delete
              </button>
              <button onClick={handlers.onCancelDelete} disabled={busy} className={quiet}>
                <X className="h-3 w-3" /> Cancel
              </button>
            </>
          ) : (
            <button onClick={handlers.onAskDelete} disabled={busy} className={danger}>
              <Trash2 className="h-3 w-3" /> Delete
            </button>
          )}
        </div>
      </div>
    </li>
  );
}

export function Discounts() {
  const [discounts, setDiscounts] = useState<Discount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    loadDiscounts()
      .then((rows) => active && setDiscounts(rows))
      .catch((loadError: unknown) => active && setError(messageOf(loadError)))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  async function run(work: () => Promise<void>, success: string) {
    setBusy(true);
    try {
      await work();
      toast.success(success);
    } catch (workError) {
      toast.error(messageOf(workError));
    } finally {
      setBusy(false);
    }
  }

  function closeForm() {
    setFormOpen(false);
    setEditingId(null);
    setDraft(emptyDraft);
  }

  function openForm(discount: Discount | null) {
    setEditingId(discount?.id ?? null);
    setDraft(discount ? draftFromDiscount(discount) : emptyDraft);
    setConfirmingId(null);
    setFormOpen(true);
  }

  function submit() {
    const parsed = parseDraft(draft);
    if ("message" in parsed) {
      toast.error(parsed.message);
      return;
    }
    void run(async () => {
      await saveDiscount(parsed.input, editingId ?? undefined);
      setDiscounts(await loadDiscounts());
      closeForm();
    }, "Discount saved");
  }

  function toggleActive(discount: Discount) {
    const input = { ...inputFromDiscount(discount), active: !discount.active };
    const message = `${discount.code} ${discount.active ? "paused" : "activated"}`;
    void run(async () => {
      await saveDiscount(input, discount.id);
      setDiscounts(await loadDiscounts());
    }, message);
  }

  function remove(discount: Discount) {
    void run(async () => {
      await deleteDiscount(discount.id);
      setDiscounts((rows) => rows.filter((row) => row.id !== discount.id));
      setConfirmingId(null);
      if (editingId === discount.id) closeForm();
    }, "Discount deleted");
  }

  const editing = discounts.find((discount) => discount.id === editingId) ?? null;

  return (
    <div className="mt-6 border border-slate-200 bg-white p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <TechLabel>Discounts</TechLabel>
          <p className="mt-2 max-w-xl text-sm text-slate-500">
            Promo codes for the store. Active discounts marked &ldquo;show on home&rdquo; appear in
            the homepage promo banner; expired codes stop applying automatically.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openForm(null)}
          disabled={loading || !!error}
          className="btn-signal"
        >
          <Plus className="h-3.5 w-3.5" /> Create discount
        </button>
      </div>

      {error && (
        <p className="mt-4 border border-signal/40 bg-signal/5 px-3 py-2 text-[12.5px] text-signal">
          Could not load discounts: {error}
        </p>
      )}

      {!error && loading && <p className={`mt-5 ${micro}`}>Loading discounts…</p>}

      {!error && !loading && formOpen && (
        <form
          className="mt-4 border border-slate-200 bg-slate-50 p-4"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <TechLabel>{editing ? `Edit discount — ${editing.code}` : "Create discount"}</TechLabel>
          <div className="mt-3">
            <DiscountFields draft={draft} set={(patch) => setDraft({ ...draft, ...patch })} />
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="submit" disabled={busy} className="btn-signal">
              {busy ? "Saving…" : editing ? "Save changes" : "Save discount"}
            </button>
            <button type="button" onClick={closeForm} disabled={busy} className="btn-ghost">
              Cancel
            </button>
          </div>
        </form>
      )}

      {!error && !loading && discounts.length === 0 && (
        <p className="mt-5 border border-slate-200 bg-slate-50 px-4 py-6 text-center text-[13px] text-slate-500">
          No discounts yet. Create one to start promoting the store.
        </p>
      )}

      {!error && !loading && discounts.length > 0 && (
        <ul className="mt-4 space-y-2">
          {discounts.map((discount) => (
            <DiscountRow
              key={discount.id}
              discount={discount}
              busy={busy}
              confirming={confirmingId === discount.id}
              onEdit={() => openForm(discount)}
              onToggle={() => toggleActive(discount)}
              onAskDelete={() => setConfirmingId(discount.id)}
              onCancelDelete={() => setConfirmingId(null)}
              onConfirmDelete={() => remove(discount)}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
