import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { ImageOff, Pencil, Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { categories } from "@/data/site";
import { subcategoryLabelFor, subcategoryOptions } from "@/data/catalog";
import {
  deleteCustomProduct,
  loadCustomProducts,
  saveCustomProduct,
  slugifyProduct,
} from "@/lib/admin-data";
import type { CustomProduct, CustomProductInput } from "@/lib/admin-data";
import { useSiteContent } from "@/lib/site-content";
import { TechLabel } from "@/components/store/Brand";

type TextKey =
  | "name"
  | "brand"
  | "category"
  | "subcategory"
  | "price"
  | "stock"
  | "sku"
  | "slug"
  | "description"
  | "image";

type Draft = Record<TextKey, string> & { visible: boolean };

const emptyDraft: Draft = {
  name: "",
  brand: "",
  category: categories[0]?.slug ?? "",
  subcategory: "",
  price: "",
  stock: "0",
  sku: "",
  slug: "",
  description: "",
  image: "",
  visible: true,
};

type FieldSpec = {
  kind: "text" | "select" | "textarea";
  key: TextKey;
  label: string;
  placeholder?: string;
  type?: "number";
  step?: number;
  wide?: boolean;
};

const fields: FieldSpec[] = [
  { kind: "text", key: "name", label: "Name *", placeholder: "Mercury 75hp Powerhead", wide: true },
  { kind: "select", key: "category", label: "Category" },
  { kind: "select", key: "subcategory", label: "Sub-category" },
  { kind: "text", key: "brand", label: "Brand", placeholder: "e.g. Mercury" },
  { kind: "text", key: "price", label: "Price (USD) *", type: "number", step: 0.01 },
  { kind: "text", key: "stock", label: "Stock", type: "number", step: 1 },
  { kind: "text", key: "sku", label: "SKU", placeholder: "e.g. MER-75-PH" },
  { kind: "text", key: "slug", label: "Slug", placeholder: "mercury-75hp-powerhead" },
  { kind: "textarea", key: "description", label: "Description", placeholder: "Fitment notes…" },
  { kind: "text", key: "image", label: "Image URL", placeholder: "https://…", wide: true },
];

const baseAction =
  "inline-flex items-center gap-1.5 border px-2.5 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] transition focus:outline-none disabled:cursor-not-allowed disabled:opacity-50";
const ghostAction = `${baseAction} border-slate-300 bg-white text-slate-600 hover:border-slate-400`;
const editAction = `${baseAction} border-slate-300 bg-white text-slate-600 hover:border-cyan/50 hover:text-cyan`;
const dangerAction = `${baseAction} border-slate-300 bg-white text-slate-500 hover:border-signal/50 hover:text-signal`;
const confirmAction = `${baseAction} border-signal/50 bg-signal/5 text-signal`;

const monoMeta = "font-mono text-[9.5px] uppercase tracking-[0.1em] text-slate-500";

function formatUsd(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(value);
}

function categoryName(slug: string) {
  return categories.find((category) => category.slug === slug)?.name ?? slug;
}

function statusBadge(visible: boolean) {
  const tone = visible
    ? "border-cyan/40 bg-cyan/10 text-cyan"
    : "border-slate-300 bg-slate-100 text-slate-600";
  return `rounded-sm border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] ${tone}`;
}

function draftFromProduct(product: CustomProduct): Draft {
  return {
    name: product.name,
    brand: product.brand ?? "",
    category: product.category,
    subcategory: product.subcategory ?? "",
    price: String(product.price),
    stock: String(product.stock),
    sku: product.sku ?? "",
    slug: product.slug,
    description: product.description ?? "",
    image: product.image ?? "",
    visible: product.visible,
  };
}

function Field(props: { label: string; wide?: boolean; children: ReactNode }) {
  return (
    <label className={props.wide ? "block sm:col-span-2" : "block"}>
      <span className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
        {props.label}
      </span>
      {props.children}
    </label>
  );
}

const thumbBox = "h-14 w-14 shrink-0 border border-slate-200 bg-slate-50";

export function CustomProducts() {
  const { refresh: refreshStorefront } = useSiteContent();
  const [products, setProducts] = useState<CustomProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [slugTouched, setSlugTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    try {
      setProducts(await loadCustomProducts());
      setLoadError(null);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Could not load custom products.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function openForm(product: CustomProduct | null) {
    setEditingId(product?.id ?? null);
    setDraft(product ? draftFromProduct(product) : emptyDraft);
    setSlugTouched(product !== null);
    setConfirm(null);
    setFormOpen(true);
    requestAnimationFrame(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      nameRef.current?.focus();
    });
  }

  function closeForm() {
    setFormOpen(false);
    setEditingId(null);
    setDraft(emptyDraft);
    setSlugTouched(false);
  }

  function patch(next: Partial<Draft>) {
    setDraft((current) => ({ ...current, ...next }));
  }

  function patchField(key: TextKey, value: string) {
    if (key === "slug") setSlugTouched(true);
    setDraft((current) => {
      // Sub-categories belong to a category, so a new category starts from none.
      if (key === "category") return { ...current, category: value, subcategory: "" };
      if (key === "name" && editingId === null && !slugTouched)
        return { ...current, name: value, slug: slugifyProduct(value) };
      return { ...current, [key]: value };
    });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = draft.name.trim();
    const price = Number(draft.price);
    const stock = draft.stock.trim() === "" ? 0 : Number(draft.stock);
    if (!name) return toast.error("Enter a product name.");
    if (draft.price.trim() === "" || !Number.isFinite(price) || price < 0) {
      return toast.error("Enter a price of 0 or more.");
    }
    if (!Number.isFinite(stock) || stock < 0) return toast.error("Stock must be 0 or more.");
    const input: CustomProductInput = {
      slug: draft.slug.trim() || slugifyProduct(name),
      name,
      brand: draft.brand.trim() || null,
      category: draft.category,
      subcategory: draft.subcategory || null,
      price: Math.round(price * 100) / 100,
      stock: Math.trunc(stock),
      sku: draft.sku.trim() || null,
      description: draft.description.trim() || null,
      image: draft.image.trim() || null,
      visible: draft.visible,
    };
    setSaving(true);
    try {
      await saveCustomProduct(input, editingId ?? undefined);
      toast.success(editingId ? "Product updated" : "Product added");
      closeForm();
      await load();
      refreshStorefront();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save the product.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(product: CustomProduct) {
    setDeletingId(product.id);
    try {
      await deleteCustomProduct(product.id);
      setProducts((rows) => rows.filter((row) => row.id !== product.id));
      setConfirm(null);
      refreshStorefront();
      toast.success(`${product.name} deleted`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not delete the product.");
    } finally {
      setDeletingId(null);
    }
  }

  const formTitle = editingId ? draft.name || "Custom product" : "Add a custom product";

  return (
    <div className="mt-6 border border-slate-200 bg-white p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <TechLabel>Custom products</TechLabel>
          <p className="mt-2 max-w-xl text-sm text-slate-500">
            Products you add here appear in the storefront catalogue next to the built-in parts —
            same category pages, search and cart.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openForm(null)}
          disabled={formOpen && editingId === null}
          className="btn-signal inline-flex items-center gap-2"
        >
          <Plus className="h-3.5 w-3.5" /> Add product
        </button>
      </div>

      {loadError && (
        <p className="mt-4 border border-signal/40 bg-signal/5 px-3 py-2 text-[12.5px] text-signal">
          Could not load custom products: {loadError}
        </p>
      )}

      {formOpen && (
        <form
          ref={formRef}
          onSubmit={(event) => void submit(event)}
          className="mt-5 scroll-mt-28 border border-slate-200 bg-slate-50 p-4 sm:p-5"
        >
          <TechLabel>{editingId ? "Edit product" : "New product"}</TechLabel>
          <h3 className="mt-1 font-display text-lg leading-tight">{formTitle}</h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {fields.map((field) => (
              <Field key={field.key} label={field.label} wide={field.wide}>
                {field.kind === "select" ? (
                  <select
                    className="field"
                    value={draft[field.key]}
                    onChange={(event) => patchField(field.key, event.target.value)}
                  >
                    {field.key === "subcategory" ? (
                      <>
                        <option value="" className="bg-white">
                          No sub-category
                        </option>
                        {subcategoryOptions(draft.category).map((option) => (
                          <option key={option.slug} value={option.slug} className="bg-white">
                            {option.label}
                          </option>
                        ))}
                      </>
                    ) : (
                      categories.map((category) => (
                        <option key={category.slug} value={category.slug} className="bg-white">
                          {category.name}
                        </option>
                      ))
                    )}
                  </select>
                ) : field.kind === "textarea" ? (
                  <textarea
                    className="field"
                    rows={3}
                    value={draft[field.key]}
                    placeholder={field.placeholder}
                    onChange={(event) => patchField(field.key, event.target.value)}
                  />
                ) : (
                  <input
                    ref={field.key === "name" ? nameRef : undefined}
                    className="field"
                    type={field.type ?? "text"}
                    min={field.type === "number" ? 0 : undefined}
                    step={field.step}
                    value={draft[field.key]}
                    placeholder={field.placeholder}
                    onChange={(event) => patchField(field.key, event.target.value)}
                  />
                )}
              </Field>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={draft.visible}
                onChange={(event) => patch({ visible: event.target.checked })}
                className="h-3.5 w-3.5 accent-cyan"
              />
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
                Visible in storefront
              </span>
            </label>
            <div className="flex items-center gap-2">
              <button type="submit" disabled={saving} className="btn-signal">
                <Save className="h-3.5 w-3.5" />
                {saving ? "Saving…" : editingId ? "Save changes" : "Add product"}
              </button>
              <button type="button" onClick={closeForm} className="btn-ghost">
                Cancel
              </button>
            </div>
          </div>
        </form>
      )}

      {loading && (
        <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500">
          Loading custom products…
        </p>
      )}

      {!loading && !loadError && products.length === 0 && (
        <p className="mt-5 border border-slate-200 bg-slate-50 px-4 py-6 text-center text-[13px] text-slate-500">
          No custom products yet. Add one and it joins the built-in parts in the catalogue.
        </p>
      )}

      <ul className="mt-4 space-y-3">
        {products.map((product) => (
          <li key={product.id} className="border border-slate-200 bg-white p-3 sm:p-4">
            <div className="flex flex-wrap items-start gap-3">
              {product.image ? (
                <img
                  src={product.image}
                  alt={product.name}
                  loading="lazy"
                  className={`${thumbBox} object-cover`}
                />
              ) : (
                <div
                  aria-hidden="true"
                  className={`${thumbBox} flex items-center justify-center text-slate-300`}
                >
                  <ImageOff className="h-4 w-4" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="font-display text-[15px] leading-tight text-slate-800">
                  {product.name}{" "}
                  <span className={`ml-1 align-middle ${statusBadge(product.visible)}`}>
                    {product.visible ? "Visible" : "Hidden"}
                  </span>
                </p>
                <p className={`mt-1.5 ${monoMeta}`}>
                  {product.sku ?? "No SKU"} · {product.brand ?? "Unbranded"} ·{" "}
                  {categoryName(product.category)}
                  {product.subcategory
                    ? ` · ${subcategoryLabelFor(product.category, product.subcategory) || product.subcategory}`
                    : ""}{" "}
                  · {formatUsd(product.price)} · {product.stock.toLocaleString("en-US")} in stock
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button type="button" onClick={() => openForm(product)} className={editAction}>
                  <Pencil className="h-3 w-3" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() =>
                    confirm === product.id ? void remove(product) : setConfirm(product.id)
                  }
                  disabled={deletingId === product.id}
                  className={confirm === product.id ? confirmAction : dangerAction}
                >
                  <Trash2 className="h-3 w-3" />
                  {deletingId === product.id
                    ? "Deleting…"
                    : confirm === product.id
                      ? "Confirm delete"
                      : "Delete"}
                </button>
                {confirm === product.id && (
                  <button type="button" onClick={() => setConfirm(null)} className={ghostAction}>
                    Keep
                  </button>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
