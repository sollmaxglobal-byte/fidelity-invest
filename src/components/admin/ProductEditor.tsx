import { useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowUp,
  ImagePlus,
  Link2,
  Loader2,
  Save,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  saveCustomProduct,
  slugifyProduct,
  uploadProductImage,
  type CustomProduct,
  type CustomProductInput,
  type ProductImage,
  type ProductStatus,
  type ProductType,
} from "@/lib/admin-data";
import {
  categoriesForType,
  categoryLabelFor,
  conditionsForType,
  fieldsForType,
  productTypeLabel,
  productTypeShort,
} from "@/lib/product-catalog";
import { warehouses } from "@/data/site";

type Draft = {
  name: string;
  brand: string;
  model: string;
  sku: string;
  part_number: string;
  category: string;
  subcategory: string;
  condition: string;
  description: string;
  price: string;
  sale_price: string;
  sale_starts_at: string;
  sale_ends_at: string;
  stock: string;
  status: ProductStatus;
  keep_sold_visible: boolean;
  cta: "add-to-cart" | "quote";
  images: ProductImage[];
  details: Record<string, string>;
  shipping: { warehouse: string; weight: string; dimensions: string; method: "parcel" | "freight" };
  seo_title: string;
  seo_description: string;
  slug: string;
  top_seller: boolean;
  used_inventory: boolean;
  related_slugs: string[];
};

function toLocalInput(value: string | null | undefined): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours(),
  )}:${pad(date.getMinutes())}`;
}

function draftFor(product: CustomProduct | null, type: ProductType): Draft {
  const categories = categoriesForType(type);
  if (!product) {
    return {
      name: "",
      brand: "",
      model: "",
      sku: "",
      part_number: "",
      category: categories[0]?.slug ?? "",
      subcategory: "",
      condition: conditionsForType(type)[0] ?? "New",
      description: "",
      price: "",
      sale_price: "",
      sale_starts_at: "",
      sale_ends_at: "",
      stock: "0",
      status: "draft",
      keep_sold_visible: true,
      cta: "add-to-cart",
      images: [],
      details: {},
      shipping: { warehouse: "us", weight: "", dimensions: "", method: "parcel" },
      seo_title: "",
      seo_description: "",
      slug: "",
      top_seller: false,
      used_inventory: false,
      related_slugs: [],
    };
  }
  return {
    name: product.name,
    brand: product.brand ?? "",
    model: product.model ?? "",
    sku: product.sku ?? "",
    part_number: product.part_number ?? "",
    category: product.category,
    subcategory: product.subcategory ?? "",
    condition: product.condition ?? conditionsForType(type)[0] ?? "New",
    description: product.description ?? "",
    price: String(product.price),
    sale_price: product.sale_price == null ? "" : String(product.sale_price),
    sale_starts_at: toLocalInput(product.sale_starts_at),
    sale_ends_at: toLocalInput(product.sale_ends_at),
    stock: String(product.stock),
    status: product.status,
    keep_sold_visible: product.keep_sold_visible,
    cta: product.cta,
    images: product.images.length
      ? product.images
      : product.image
        ? [{ url: product.image, alt: product.name }]
        : [],
    details: { ...product.details },
    shipping: {
      warehouse: product.shipping.warehouse ?? "us",
      weight: product.shipping.weight ?? "",
      dimensions: product.shipping.dimensions ?? "",
      method: product.shipping.method ?? "parcel",
    },
    seo_title: product.seo_title ?? "",
    seo_description: product.seo_description ?? "",
    slug: product.slug,
    top_seller: product.top_seller,
    used_inventory: product.used_inventory,
    related_slugs: product.related_slugs,
  };
}

const labelClass = "mb-1.5 block font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500";

function Field({ label, wide, children }: { label: string; wide?: boolean; children: ReactNode }) {
  return (
    <label className={wide ? "block sm:col-span-2" : "block"}>
      <span className={labelClass}>{label}</span>
      {children}
    </label>
  );
}

function Section({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className="border border-slate-200 bg-white p-4 sm:p-5">
      <div className="mb-3 border-b border-slate-100 pb-2">
        <h4 className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-700">
          {title}
        </h4>
        {note && <p className="mt-1 text-[12px] leading-relaxed text-slate-500">{note}</p>}
      </div>
      {children}
    </section>
  );
}

const thumbBox = "h-16 w-16 shrink-0 border border-slate-200 bg-slate-50 object-cover";

export function ProductEditor({
  product,
  type,
  relatedProducts,
  onClose,
  onSaved,
}: {
  product: CustomProduct | null;
  type: ProductType;
  relatedProducts: CustomProduct[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const [draft, setDraft] = useState<Draft>(() => draftFor(product, type));
  const [slugTouched, setSlugTouched] = useState(Boolean(product));
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [urlDraft, setUrlDraft] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const categories = useMemo(() => categoriesForType(type), [type]);
  const activeCategory = categories.find((entry) => entry.slug === draft.category);
  const fields = useMemo(() => fieldsForType(type), [type]);
  const conditions = conditionsForType(type);

  function patch<K extends keyof Draft>(key: K, value: Draft[K]) {
    if (key === "slug") setSlugTouched(true);
    setDraft((current) => {
      if (key === "category") return { ...current, category: value as string, subcategory: "" };
      if (key === "name" && !slugTouched) {
        const name = value as string;
        return { ...current, name, slug: slugifyProduct(name) };
      }
      return { ...current, [key]: value };
    });
  }

  function patchDetail(key: string, value: string) {
    setDraft((current) => ({ ...current, details: { ...current.details, [key]: value } }));
  }

  function patchShipping(key: keyof Draft["shipping"], value: string) {
    setDraft((current) => ({ ...current, shipping: { ...current.shipping, [key]: value } }));
  }

  async function handleFiles(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    try {
      const folder = product?.id ?? (slugifyProduct(draft.name) || "products");
      const added: ProductImage[] = [];
      for (const file of Array.from(files)) {
        if (!file.type.startsWith("image/")) continue;
        const url = await uploadProductImage(file, folder);
        added.push({ url, alt: draft.name });
      }
      if (!added.length) {
        toast.error("Choose an image file (JPG, PNG or WebP).");
        return;
      }
      setDraft((current) => ({ ...current, images: [...current.images, ...added] }));
      toast.success(`${added.length} photo${added.length === 1 ? "" : "s"} uploaded`);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? `${error.message} — run the product catalogue SQL to create the product-images bucket.`
          : "Could not upload the photo.",
      );
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  function addImageUrl() {
    const url = urlDraft.trim();
    if (!url) return;
    setDraft((current) => ({
      ...current,
      images: [...current.images, { url, alt: current.name }],
    }));
    setUrlDraft("");
  }

  function setMain(index: number) {
    setDraft((current) => {
      const images = [...current.images];
      const [picked] = images.splice(index, 1);
      return { ...current, images: [picked, ...images] };
    });
  }

  function moveImage(index: number, direction: -1 | 1) {
    setDraft((current) => {
      const target = index + direction;
      if (target < 0 || target >= current.images.length) return current;
      const images = [...current.images];
      [images[index], images[target]] = [images[target], images[index]];
      return { ...current, images };
    });
  }

  function removeImage(index: number) {
    setDraft((current) => ({ ...current, images: current.images.filter((_, i) => i !== index) }));
  }

  function setAlt(index: number, alt: string) {
    setDraft((current) => ({
      ...current,
      images: current.images.map((image, i) => (i === index ? { ...image, alt } : image)),
    }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = draft.name.trim();
    const price = Number(draft.price);
    const stock = Number(draft.stock);
    if (!name) return toast.error("Enter a product name.");
    if (!draft.category) return toast.error(`Choose a ${categoryLabelFor(type).toLowerCase()}.`);
    if (draft.price.trim() === "" || !Number.isFinite(price) || price < 0) {
      return toast.error("Enter a price of 0 or more.");
    }
    if (!Number.isFinite(stock) || stock < 0) return toast.error("Stock must be 0 or more.");
    const salePrice = draft.sale_price.trim() === "" ? null : Number(draft.sale_price);
    if (salePrice !== null && (!Number.isFinite(salePrice) || salePrice < 0)) {
      return toast.error("Enter a valid sale price.");
    }

    const images = draft.images.filter((image) => image.url.trim());
    const input: CustomProductInput = {
      slug: draft.slug.trim() || slugifyProduct(name),
      name,
      brand: draft.brand.trim() || null,
      model: draft.model.trim() || null,
      category: draft.category,
      subcategory: draft.subcategory || null,
      sku: draft.sku.trim() || null,
      part_number: draft.part_number.trim() || null,
      oem_number: (draft.details.oemNumber ?? "").trim() || null,
      replacement_numbers: (draft.details.replacementNumbers ?? "").trim() || null,
      product_type: type,
      condition: draft.condition || null,
      price: Math.round(price * 100) / 100,
      sale_price: salePrice === null ? null : Math.round(salePrice * 100) / 100,
      sale_starts_at: draft.sale_starts_at ? new Date(draft.sale_starts_at).toISOString() : null,
      sale_ends_at: draft.sale_ends_at ? new Date(draft.sale_ends_at).toISOString() : null,
      stock: Math.trunc(stock),
      description: draft.description.trim() || null,
      image: images[0]?.url ?? null,
      images,
      details: draft.details,
      shipping: {
        warehouse: draft.shipping.warehouse || undefined,
        weight: draft.shipping.weight || undefined,
        dimensions: draft.shipping.dimensions || undefined,
        method: draft.shipping.method,
      },
      cta: draft.cta,
      status: draft.status,
      keep_sold_visible: draft.keep_sold_visible,
      visible: draft.status === "published",
      seo_title: draft.seo_title.trim() || null,
      seo_description: draft.seo_description.trim() || null,
      previous_slugs: product?.previous_slugs ?? [],
      related_slugs: draft.related_slugs,
      top_seller: draft.top_seller,
      used_inventory: draft.used_inventory,
      sort_order: product?.sort_order ?? 0,
    };

    setSaving(true);
    try {
      const result = await saveCustomProduct(input, product?.id, product?.slug);
      if (result.setupMissing) {
        toast.warning(
          "Saved the basic details. Run the product catalogue SQL in Supabase to enable photos, sale pricing and type-specific fields.",
        );
      } else {
        toast.success(product ? "Product updated" : "Product added");
      }
      onSaved();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save the product.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={(event) => void submit(event)}
      className="mt-5 border border-slate-300 bg-slate-50"
    >
      <div className="sticky top-0 z-10 flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:px-5">
        <div>
          <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-cyan">
            {productTypeLabel(type)} · {productTypeShort(type)}
          </span>
          <h3 className="mt-1 font-display text-lg leading-tight">
            {product ? `Edit ${product.name}` : `Add ${productTypeLabel(type).toLowerCase()}`}
          </h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="grid h-8 w-8 place-items-center border border-slate-200 text-slate-500 hover:border-slate-300 hover:text-slate-800"
          aria-label="Close product editor"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="space-y-3 p-3 sm:p-4">
        <Section title="Product basics">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Name *" wide>
              <input
                className="field"
                value={draft.name}
                onChange={(event) => patch("name", event.target.value)}
                placeholder="e.g. Mercury 150 HP FourStroke Outboard"
                required
              />
            </Field>
            <Field label={type === "boat" ? "Make" : "Brand"}>
              <input
                className="field"
                value={draft.brand}
                onChange={(event) => patch("brand", event.target.value)}
                placeholder="Mercury"
              />
            </Field>
            <Field label="Model">
              <input
                className="field"
                value={draft.model}
                onChange={(event) => patch("model", event.target.value)}
                placeholder="150 FourStroke"
              />
            </Field>
            <Field label="SKU">
              <input
                className="field"
                value={draft.sku}
                onChange={(event) => patch("sku", event.target.value)}
                placeholder="MER-150-4S"
              />
            </Field>
            <Field label="Part number">
              <input
                className="field"
                value={draft.part_number}
                onChange={(event) => patch("part_number", event.target.value)}
                placeholder="8M0108444"
              />
            </Field>
            <Field label="Condition">
              <select
                className="field"
                value={draft.condition}
                onChange={(event) => patch("condition", event.target.value)}
              >
                {conditions.map((condition) => (
                  <option key={condition} value={condition}>
                    {condition}
                  </option>
                ))}
              </select>
            </Field>
            <Field label={`${categoryLabelFor(type)} *`}>
              <select
                className="field"
                value={draft.category}
                onChange={(event) => patch("category", event.target.value)}
              >
                {categories.map((category) => (
                  <option key={category.slug} value={category.slug}>
                    {category.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Sub-category">
              <select
                className="field"
                value={draft.subcategory}
                onChange={(event) => patch("subcategory", event.target.value)}
              >
                <option value="">No sub-category</option>
                {(activeCategory?.subs ?? []).map((sub) => (
                  <option key={sub.slug} value={sub.slug}>
                    {sub.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Description" wide>
              <textarea
                className="field"
                rows={4}
                value={draft.description}
                onChange={(event) => patch("description", event.target.value)}
                placeholder="What the customer needs to know…"
              />
            </Field>
          </div>
        </Section>

        <Section
          title={`${productTypeLabel(type)} details`}
          note="Only the fields you fill in are shown on the listing. Blank fields stay hidden."
        >
          <div className="grid gap-3 sm:grid-cols-2">
            {fields.map((field) => (
              <Field key={field.key} label={field.label} wide={field.wide}>
                {field.kind === "textarea" ? (
                  <textarea
                    className="field"
                    rows={3}
                    value={draft.details[field.key] ?? ""}
                    placeholder={field.placeholder}
                    onChange={(event) => patchDetail(field.key, event.target.value)}
                  />
                ) : field.kind === "select" ? (
                  <select
                    className="field"
                    value={draft.details[field.key] ?? ""}
                    onChange={(event) => patchDetail(field.key, event.target.value)}
                  >
                    <option value="">Not specified</option>
                    {(field.options ?? []).map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="flex items-center gap-2">
                    <input
                      className="field"
                      type={field.kind === "number" ? "number" : "text"}
                      min={field.kind === "number" ? 0 : undefined}
                      step={field.kind === "number" ? "any" : undefined}
                      value={draft.details[field.key] ?? ""}
                      placeholder={field.placeholder}
                      onChange={(event) => patchDetail(field.key, event.target.value)}
                    />
                    {field.suffix && (
                      <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-slate-400">
                        {field.suffix}
                      </span>
                    )}
                  </div>
                )}
              </Field>
            ))}
          </div>
        </Section>

        <Section
          title="Photos"
          note="Upload several photos from your phone or computer, or add one by URL. The first photo is the main listing image."
        >
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              multiple
              className="sr-only"
              aria-label="Upload product photos"
              onChange={(event) => void handleFiles(event.target.files)}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="btn-ghost inline-flex items-center gap-2 disabled:opacity-50"
            >
              {uploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              {uploading ? "Uploading…" : "Upload photos"}
            </button>
            <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-slate-400">
              JPG · PNG · WebP
            </span>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <input
              className="field min-w-0 flex-1"
              value={urlDraft}
              onChange={(event) => setUrlDraft(event.target.value)}
              placeholder="Or paste an image URL (https://…)"
              aria-label="Image URL"
            />
            <button
              type="button"
              onClick={addImageUrl}
              disabled={!urlDraft.trim()}
              className="btn-ghost inline-flex items-center gap-1.5 disabled:opacity-50"
            >
              <Link2 className="h-3.5 w-3.5" /> Add URL
            </button>
          </div>

          {draft.images.length === 0 ? (
            <p className="mt-3 flex items-center gap-2 border border-dashed border-slate-300 px-3 py-6 text-[12.5px] text-slate-500">
              <ImagePlus className="h-4 w-4" /> No photos yet.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {draft.images.map((image, index) => (
                <li
                  key={`${image.url}-${index}`}
                  className="flex flex-wrap items-center gap-3 border border-slate-200 bg-white p-2.5"
                >
                  <img src={image.url} alt="" className={thumbBox} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-slate-400">
                        Photo {index + 1}
                      </span>
                      {index === 0 && (
                        <span className="rounded-sm border border-cyan/40 bg-cyan/10 px-1.5 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.12em] text-cyan">
                          Main image
                        </span>
                      )}
                    </div>
                    <input
                      className="field mt-1.5"
                      value={image.alt ?? ""}
                      onChange={(event) => setAlt(index, event.target.value)}
                      placeholder="Alt text (describe the photo)"
                      aria-label={`Alt text for photo ${index + 1}`}
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {index !== 0 && (
                      <button
                        type="button"
                        onClick={() => setMain(index)}
                        className="inline-flex items-center gap-1 border border-slate-300 px-2 py-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-slate-600 hover:border-cyan/50 hover:text-cyan"
                      >
                        <Star className="h-3 w-3" /> Main
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => moveImage(index, -1)}
                      disabled={index === 0}
                      className="grid h-7 w-7 place-items-center border border-slate-300 text-slate-600 hover:border-cyan/50 hover:text-cyan disabled:opacity-30"
                      aria-label="Move photo up"
                    >
                      <ArrowUp className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveImage(index, 1)}
                      disabled={index === draft.images.length - 1}
                      className="grid h-7 w-7 place-items-center border border-slate-300 text-slate-600 hover:border-cyan/50 hover:text-cyan disabled:opacity-30"
                      aria-label="Move photo down"
                    >
                      <ArrowDown className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="grid h-7 w-7 place-items-center border border-slate-300 text-slate-500 hover:border-signal/50 hover:text-signal"
                      aria-label="Remove photo"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Price, stock & visibility">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Price (USD) *">
              <input
                className="field"
                type="number"
                min={0}
                step={0.01}
                value={draft.price}
                onChange={(event) => patch("price", event.target.value)}
                required
              />
            </Field>
            <Field label="Stock quantity">
              <input
                className="field"
                type="number"
                min={0}
                step={1}
                value={draft.stock}
                onChange={(event) => patch("stock", event.target.value)}
              />
            </Field>
            <Field label="Sale price (USD)">
              <input
                className="field"
                type="number"
                min={0}
                step={0.01}
                value={draft.sale_price}
                onChange={(event) => patch("sale_price", event.target.value)}
                placeholder="Leave blank for no sale"
              />
            </Field>
            <Field label="Purchase action">
              <select
                className="field"
                value={draft.cta}
                onChange={(event) => patch("cta", event.target.value as Draft["cta"])}
              >
                <option value="add-to-cart">Add to Cart</option>
                <option value="quote">Request a Quote</option>
              </select>
            </Field>
            <Field label="Sale starts">
              <input
                className="field"
                type="datetime-local"
                value={draft.sale_starts_at}
                onChange={(event) => patch("sale_starts_at", event.target.value)}
              />
            </Field>
            <Field label="Sale ends">
              <input
                className="field"
                type="datetime-local"
                value={draft.sale_ends_at}
                onChange={(event) => patch("sale_ends_at", event.target.value)}
              />
            </Field>
            <Field label="Visibility">
              <select
                className="field"
                value={draft.status}
                onChange={(event) => patch("status", event.target.value as ProductStatus)}
              >
                <option value="draft">Draft — hidden</option>
                <option value="published">Published — live</option>
                <option value="archived">Archived — removed</option>
              </select>
            </Field>
            <label className="flex items-center gap-2 pt-5 text-[12.5px] text-slate-600">
              <input
                type="checkbox"
                checked={draft.keep_sold_visible}
                onChange={(event) => patch("keep_sold_visible", event.target.checked)}
                className="h-3.5 w-3.5 accent-cyan"
              />
              Keep this listing visible when it sells out
            </label>
          </div>
        </Section>

        <Section title="Shipping">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Warehouse">
              <select
                className="field"
                value={draft.shipping.warehouse}
                onChange={(event) => patchShipping("warehouse", event.target.value)}
              >
                {warehouses.map((warehouse) => (
                  <option key={warehouse.id} value={warehouse.id}>
                    {warehouse.country} warehouse
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Packed weight (lb)">
              <input
                className="field"
                type="number"
                min={0}
                step={0.1}
                value={draft.shipping.weight}
                onChange={(event) => patchShipping("weight", event.target.value)}
                placeholder="e.g. 42"
              />
            </Field>
            <Field label="Package dimensions">
              <input
                className="field"
                value={draft.shipping.dimensions}
                onChange={(event) => patchShipping("dimensions", event.target.value)}
                placeholder="e.g. 48 × 24 × 20 in"
              />
            </Field>
            <Field label="Shipping method">
              <select
                className="field"
                value={draft.shipping.method}
                onChange={(event) =>
                  patchShipping("method", event.target.value as "parcel" | "freight")
                }
              >
                <option value="parcel">Parcel — UPS / FedEx</option>
                <option value="freight">Freight carrier</option>
              </select>
            </Field>
          </div>
        </Section>

        <Section title="Merchandising">
          <div className="flex flex-wrap gap-5">
            <label className="flex items-center gap-2 text-[12.5px] text-slate-600">
              <input
                type="checkbox"
                checked={draft.top_seller}
                onChange={(event) => patch("top_seller", event.target.checked)}
                className="h-3.5 w-3.5 accent-cyan"
              />
              Show in homepage “Top Sellers”
            </label>
            <label className="flex items-center gap-2 text-[12.5px] text-slate-600">
              <input
                type="checkbox"
                checked={draft.used_inventory}
                onChange={(event) => patch("used_inventory", event.target.checked)}
                className="h-3.5 w-3.5 accent-cyan"
              />
              Show in homepage “Used Inventory”
            </label>
          </div>
          <div className="mt-3">
            <Field label="Related products">
              <select
                multiple
                className="field h-32"
                value={draft.related_slugs}
                onChange={(event) =>
                  patch(
                    "related_slugs",
                    Array.from(event.target.selectedOptions).map((option) => option.value),
                  )
                }
              >
                {relatedProducts
                  .filter((entry) => entry.slug !== product?.slug)
                  .map((entry) => (
                    <option key={entry.id} value={entry.slug}>
                      {entry.name}
                    </option>
                  ))}
              </select>
            </Field>
            <p className="mt-1 text-[11.5px] text-slate-500">
              Hold Ctrl/Cmd to choose more than one. Related products appear on the product page.
            </p>
          </div>
        </Section>

        <Section title="SEO & URL">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Product URL slug">
              <input
                className="field"
                value={draft.slug}
                onChange={(event) => patch("slug", event.target.value)}
                placeholder="mercury-150-fourstroke"
              />
              <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.1em] text-slate-400">
                /product/{draft.slug || "your-product"}
              </p>
            </Field>
            <Field label="SEO title">
              <input
                className="field"
                value={draft.seo_title}
                onChange={(event) => patch("seo_title", event.target.value)}
                placeholder="Defaults to the product name"
              />
            </Field>
            <Field label="Meta description" wide>
              <textarea
                className="field"
                rows={3}
                value={draft.seo_description}
                onChange={(event) => patch("seo_description", event.target.value)}
                placeholder="One or two sentences for search results."
              />
            </Field>
          </div>
          {product && product.slug !== draft.slug && (
            <p className="mt-2 border border-amber-300/60 bg-amber-50 px-3 py-2 text-[12px] text-amber-800">
              The old link <strong>/product/{product.slug}</strong> will redirect to the new slug.
            </p>
          )}
        </Section>
      </div>

      <div className="sticky bottom-0 flex flex-wrap items-center justify-end gap-2 border-t border-slate-200 bg-white px-4 py-3">
        <button type="button" onClick={onClose} className="btn-ghost">
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="btn-signal inline-flex items-center gap-2"
        >
          <Save className="h-3.5 w-3.5" />
          {saving ? "Saving…" : product ? "Save changes" : "Add product"}
        </button>
      </div>
    </form>
  );
}
