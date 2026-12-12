import { useEffect, useMemo, useState } from "react";
import {
  Archive,
  ArrowRight,
  Check,
  Eye,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { boatParts } from "@/data/boatParts";
import { boats } from "@/data/boats";
import { catalog } from "@/data/catalog";
import { engines } from "@/data/engines";
import {
  deleteCustomProduct,
  loadCustomProducts,
  updateCustomProductStatus,
  type CustomProduct,
  type ProductStatus,
  type ProductType,
} from "@/lib/admin-data";
import {
  deleteProductOverride,
  loadProductOverrides,
  saveProductOverride,
  type ProductOverride,
} from "@/lib/admin-store";
import { PRODUCT_TYPE_OPTIONS, productTypeLabel, statusLabel } from "@/lib/product-catalog";
import { useSiteContent } from "@/lib/site-content";
import { ProductEditor } from "@/components/admin/ProductEditor";
import { Products } from "@/components/admin/Products";
import { TechLabel } from "@/components/store/Brand";

type Source = "custom" | "part" | "engine" | "boat" | "boat-part";

type Row = {
  key: string;
  source: Source;
  id: string;
  name: string;
  brand: string;
  model: string;
  sku: string;
  partNumber: string;
  type: ProductType;
  condition: string;
  price: number;
  stock: number;
  status: ProductStatus;
  image: string;
  previewHref: string;
  custom?: CustomProduct;
};

const PAGE_SIZE = 40;

function formatUsd(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(value);
}

function sourceLabel(source: Source) {
  if (source === "custom") return "Admin";
  if (source === "engine") return "Engine";
  if (source === "boat") return "Boat";
  if (source === "boat-part") return "Boat part";
  return "Catalogue";
}

function statusTone(status: ProductStatus) {
  if (status === "published") return "border-cyan/40 bg-cyan/10 text-cyan";
  if (status === "archived") return "border-slate-300 bg-slate-100 text-slate-500";
  return "border-amber-300 bg-amber-50 text-amber-700";
}

const actionClass =
  "inline-flex items-center gap-1.5 border px-2 py-1.5 font-mono text-[9px] uppercase tracking-[0.1em] transition focus:outline-none disabled:cursor-not-allowed disabled:opacity-50";

export function ProductManager() {
  const { refresh: refreshStorefront } = useSiteContent();
  const [customProducts, setCustomProducts] = useState<CustomProduct[]>([]);
  const [overrides, setOverrides] = useState<Map<string, ProductOverride>>(new Map());
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<ProductType | "">("");
  const [statusFilter, setStatusFilter] = useState<ProductStatus | "">("");
  const [page, setPage] = useState(1);

  const [choosingType, setChoosingType] = useState(false);
  const [editor, setEditor] = useState<{ product: CustomProduct | null; type: ProductType } | null>(
    null,
  );
  const [quickEdit, setQuickEdit] = useState<{
    row: Row;
    price: string;
    stock: string;
    hidden: boolean;
  } | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [showBulk, setShowBulk] = useState(false);

  async function reload() {
    try {
      const [nextProducts, overrideResult] = await Promise.all([
        loadCustomProducts(),
        loadProductOverrides(),
      ]);
      setCustomProducts(nextProducts);
      setOverrides(new Map(overrideResult.rows.map((row) => [row.product_id, row])));
      setLoadError(overrideResult.error);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Could not load products.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void reload();
  }, []);

  const rows = useMemo<Row[]>(() => {
    const customRows: Row[] = customProducts.map((product) => ({
      key: `custom-${product.id}`,
      source: "custom",
      id: product.id,
      name: product.name,
      brand: product.brand ?? "",
      model: product.model ?? "",
      sku: product.sku ?? "",
      partNumber: product.part_number ?? product.oem_number ?? "",
      type: product.product_type,
      condition: product.condition ?? "",
      price: product.price,
      stock: product.stock,
      status: product.status,
      image: product.images[0]?.url ?? product.image ?? "",
      previewHref: `/product/${product.slug}`,
      custom: product,
    }));

    const partRows: Row[] = catalog.map((part) => {
      const override = overrides.get(part.id);
      return {
        key: `part-${part.id}`,
        source: "part",
        id: part.id,
        name: part.name,
        brand: part.brand,
        model: "",
        sku: part.sku,
        partNumber: part.sku,
        type: "outboard-part",
        condition: part.oem ? "New OEM" : "New aftermarket",
        price: override?.price ?? part.price,
        stock: override?.stock ?? part.stock,
        status: override?.hidden ? "archived" : "published",
        image: part.image,
        previewHref: `/product/${part.id}`,
      };
    });

    const engineRows: Row[] = engines.map((engine) => {
      const override = overrides.get(engine.id);
      return {
        key: `engine-${engine.id}`,
        source: "engine",
        id: engine.id,
        name: engine.title,
        brand: engine.brand,
        model: engine.title,
        sku: engine.id.toUpperCase(),
        partNumber: "",
        type: "outboard-motor",
        condition: "Used",
        price: override?.price ?? engine.price,
        stock: override?.stock ?? engine.stock,
        status: override?.hidden ? "archived" : "published",
        image: engine.images[0] ?? "",
        previewHref: `/product/engine-${engine.slug}`,
      };
    });

    const boatRows: Row[] = boats.map((boat) => {
      const override = overrides.get(boat.id);
      return {
        key: `boat-${boat.id}`,
        source: "boat",
        id: boat.id,
        name: boat.title,
        brand: boat.brand,
        model: boat.model,
        sku: boat.slug,
        partNumber: "",
        type: "boat",
        condition: boat.condition === "used" ? "Used" : "New",
        price: override?.price ?? boat.price,
        stock: override?.stock ?? 1,
        status: override?.hidden ? "archived" : "published",
        image: boat.images[0] ?? "",
        previewHref: `/boats/${boat.slug}`,
      };
    });

    const boatPartRows: Row[] = boatParts.map((part) => {
      const override = overrides.get(part.id);
      return {
        key: `boat-part-${part.id}`,
        source: "boat-part",
        id: part.id,
        name: part.name,
        brand: part.brand,
        model: "",
        sku: part.sku,
        partNumber: part.partNumber,
        type: "boat-part",
        condition: "New",
        price: override?.price ?? part.price,
        stock: override?.stock ?? part.stock,
        status: override?.hidden ? "archived" : "published",
        image: part.image,
        previewHref: `/product/${part.id}`,
      };
    });

    return [...customRows, ...engineRows, ...boatRows, ...boatPartRows, ...partRows];
  }, [customProducts, overrides]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return rows.filter((row) => {
      if (typeFilter && row.type !== typeFilter) return false;
      if (statusFilter && row.status !== statusFilter) return false;
      if (!term) return true;
      return `${row.name} ${row.brand} ${row.model} ${row.sku} ${row.partNumber}`
        .toLowerCase()
        .includes(term);
    });
  }, [rows, query, typeFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageRows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const counts = useMemo(() => {
    return {
      total: rows.length,
      published: rows.filter((row) => row.status === "published").length,
      draft: rows.filter((row) => row.status === "draft").length,
      archived: rows.filter((row) => row.status === "archived").length,
      custom: customProducts.length,
    };
  }, [rows, customProducts.length]);

  function openNew(type: ProductType) {
    setChoosingType(false);
    setEditor({ product: null, type });
  }

  function startQuickEdit(row: Row) {
    setQuickEdit({
      row,
      price: String(row.price),
      stock: String(row.stock),
      hidden: row.status === "archived",
    });
  }

  async function saveQuickEdit() {
    if (!quickEdit) return;
    const price = quickEdit.price.trim() === "" ? null : Number(quickEdit.price);
    const stock = quickEdit.stock.trim() === "" ? null : Math.trunc(Number(quickEdit.stock));
    if (price !== null && (!Number.isFinite(price) || price < 0)) {
      toast.error("Enter a valid price.");
      return;
    }
    if (stock !== null && (!Number.isFinite(stock) || stock < 0)) {
      toast.error("Enter a valid stock quantity.");
      return;
    }
    const { row } = quickEdit;
    setSavingId(row.key);
    const result = await saveProductOverride({
      product_id: row.id,
      kind: row.source === "engine" ? "engine" : row.source === "boat" ? "boat" : "part",
      price,
      stock,
      hidden: quickEdit.hidden,
    });
    setSavingId(null);
    if (result.setupMissing) {
      toast.error("Run the store admin SQL in Supabase to save changes.");
      return;
    }
    if (result.error) {
      toast.error(result.error);
      return;
    }
    setOverrides((previous) => {
      const next = new Map(previous);
      next.set(row.id, {
        product_id: row.id,
        kind: row.source === "engine" ? "engine" : row.source === "boat" ? "boat" : "part",
        price,
        stock,
        hidden: quickEdit.hidden,
        updated_at: new Date().toISOString(),
      });
      return next;
    });
    setQuickEdit(null);
    refreshStorefront();
    toast.success("Product updated");
  }

  async function toggleBuiltIn(row: Row, hidden: boolean) {
    setSavingId(row.key);
    const override = overrides.get(row.id);
    const result = await saveProductOverride({
      product_id: row.id,
      kind: row.source === "engine" ? "engine" : row.source === "boat" ? "boat" : "part",
      price: override?.price ?? null,
      stock: override?.stock ?? null,
      hidden,
    });
    setSavingId(null);
    if (result.setupMissing) {
      toast.error("Run the store admin SQL in Supabase to save changes.");
      return;
    }
    if (result.error) {
      toast.error(result.error);
      return;
    }
    setOverrides((previous) => {
      const next = new Map(previous);
      next.set(row.id, {
        product_id: row.id,
        kind: row.source === "engine" ? "engine" : row.source === "boat" ? "boat" : "part",
        price: override?.price ?? null,
        stock: override?.stock ?? null,
        hidden,
        updated_at: new Date().toISOString(),
      });
      return next;
    });
    refreshStorefront();
    toast.success(hidden ? "Product unpublished" : "Product published");
  }

  async function setCustomStatus(product: CustomProduct, status: ProductStatus) {
    setSavingId(`custom-${product.id}`);
    try {
      await updateCustomProductStatus(product, status);
      setCustomProducts((current) =>
        current.map((entry) =>
          entry.id === product.id ? { ...entry, status, visible: status === "published" } : entry,
        ),
      );
      refreshStorefront();
      toast.success(
        status === "published"
          ? "Product published"
          : status === "archived"
            ? "Product archived"
            : "Product unpublished",
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update the product.");
    } finally {
      setSavingId(null);
    }
  }

  async function removeCustom(product: CustomProduct) {
    setSavingId(`custom-${product.id}`);
    try {
      await deleteCustomProduct(product.id);
      setCustomProducts((current) => current.filter((entry) => entry.id !== product.id));
      setConfirmDelete(null);
      refreshStorefront();
      toast.success(`${product.name} deleted`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not delete the product.");
    } finally {
      setSavingId(null);
    }
  }

  if (editor) {
    return (
      <div className="mt-6">
        <ProductEditor
          product={editor.product}
          type={editor.type}
          relatedProducts={customProducts}
          onClose={() => setEditor(null)}
          onSaved={() => {
            setEditor(null);
            void reload();
            refreshStorefront();
          }}
        />
      </div>
    );
  }

  return (
    <div className="mt-6 border border-slate-200 bg-white p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <TechLabel>Products</TechLabel>
          <p className="mt-2 max-w-2xl text-sm text-slate-500">
            Every product on the website and every product you add. Search by name, brand, model,
            SKU or part number; add, edit, preview, publish, unpublish or archive from any device.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setChoosingType((open) => !open)}
          className="btn-signal inline-flex items-center gap-2"
        >
          <Plus className="h-3.5 w-3.5" /> Add Product
        </button>
      </div>

      {choosingType && (
        <div className="mt-4 border border-cyan/30 bg-cyan/[0.03] p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-700">
                What are you selling?
              </h3>
              <p className="mt-1 text-[12.5px] text-slate-500">
                Choose the product type first — the form then shows the right categories and fields.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setChoosingType(false)}
              className="grid h-7 w-7 place-items-center border border-slate-200 text-slate-500 hover:text-slate-800"
              aria-label="Close product type chooser"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {PRODUCT_TYPE_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => openNew(option.value)}
                className="group border border-slate-200 bg-white p-3 text-left transition hover:border-cyan/50"
              >
                <span className="block text-[13.5px] font-semibold text-slate-800 group-hover:text-cyan">
                  {option.label}
                </span>
                <span className="mt-0.5 block font-mono text-[9px] uppercase tracking-[0.12em] text-slate-400">
                  {option.short}
                </span>
                <span className="mt-1.5 block text-[12px] leading-relaxed text-slate-500">
                  {option.description}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {loadError && (
        <p className="mt-4 border border-signal/40 bg-signal/5 px-3 py-2 text-[12.5px] text-signal">
          Could not load admin products: {loadError}
        </p>
      )}

      <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          ["All products", counts.total],
          ["Published", counts.published],
          ["Drafts", counts.draft],
          ["Archived", counts.archived],
        ].map(([label, value]) => (
          <div key={label as string} className="border border-slate-200 bg-slate-50 px-3 py-2">
            <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
              {label}
            </p>
            <p className="mt-0.5 text-lg font-semibold text-slate-900">
              {Number(value).toLocaleString("en-US")}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
            placeholder="Search name, brand, model, SKU or part number…"
            aria-label="Search products"
            className="field w-full pl-8"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(event) => {
            setTypeFilter(event.target.value as ProductType | "");
            setPage(1);
          }}
          aria-label="Filter by product type"
          className="field sm:w-48"
        >
          <option value="">All product types</option>
          {PRODUCT_TYPE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(event) => {
            setStatusFilter(event.target.value as ProductStatus | "");
            setPage(1);
          }}
          aria-label="Filter by status"
          className="field sm:w-40"
        >
          <option value="">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </select>
        <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-slate-500">
          {filtered.length.toLocaleString("en-US")} products · page {currentPage} of {totalPages}
        </p>
      </div>

      {quickEdit && (
        <div className="mt-4 border border-cyan/40 bg-cyan/[0.04] p-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-cyan">
                Edit catalogue item
              </span>
              <h3 className="mt-1 line-clamp-2 max-w-xl text-[13.5px] font-semibold text-slate-800">
                {quickEdit.row.name}
              </h3>
              <p className="mt-1 text-[12px] text-slate-500">
                Built-in {sourceLabel(quickEdit.row.source).toLowerCase()} — change its live price,
                stock and visibility. Use Add Product for a fully editable listing.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setQuickEdit(null)}
              className="grid h-7 w-7 place-items-center border border-slate-200 text-slate-500"
              aria-label="Close quick edit"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-3 flex flex-wrap items-end gap-3">
            <label className="block">
              <span className="mb-1 block font-mono text-[9px] uppercase tracking-[0.12em] text-slate-500">
                Price (USD)
              </span>
              <input
                className="field w-32"
                type="number"
                min={0}
                step={0.01}
                value={quickEdit.price}
                onChange={(event) => setQuickEdit({ ...quickEdit, price: event.target.value })}
              />
            </label>
            <label className="block">
              <span className="mb-1 block font-mono text-[9px] uppercase tracking-[0.12em] text-slate-500">
                Stock
              </span>
              <input
                className="field w-28"
                type="number"
                min={0}
                step={1}
                value={quickEdit.stock}
                onChange={(event) => setQuickEdit({ ...quickEdit, stock: event.target.value })}
              />
            </label>
            <label className="flex items-center gap-2 pb-2 text-[12.5px] text-slate-600">
              <input
                type="checkbox"
                checked={quickEdit.hidden}
                onChange={(event) => setQuickEdit({ ...quickEdit, hidden: event.target.checked })}
                className="h-3.5 w-3.5 accent-cyan"
              />
              Unpublished / archived
            </label>
            <button
              type="button"
              onClick={() => void saveQuickEdit()}
              disabled={savingId === quickEdit.row.key}
              className="btn-signal disabled:opacity-50"
            >
              <Check className="h-3.5 w-3.5" /> Save
            </button>
          </div>
        </div>
      )}

      {loading && (
        <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500">
          Loading products…
        </p>
      )}

      {!loading && filtered.length === 0 && (
        <p className="mt-5 border border-slate-200 bg-slate-50 px-4 py-6 text-center text-[13px] text-slate-500">
          No products match those filters.
        </p>
      )}

      {!loading && filtered.length > 0 && (
        <>
          <ul className="mt-4 space-y-2">
            {pageRows.map((row) => {
              const busy = savingId === row.key;
              return (
                <li key={row.key} className="border border-slate-200 bg-white p-2.5 sm:p-3">
                  <div className="flex flex-wrap items-start gap-3">
                    {row.image ? (
                      <img
                        src={row.image}
                        alt=""
                        loading="lazy"
                        className="h-14 w-14 shrink-0 border border-slate-200 bg-slate-50 object-cover"
                      />
                    ) : (
                      <div className="grid h-14 w-14 shrink-0 place-items-center border border-dashed border-slate-200 bg-slate-50 font-mono text-[8px] uppercase text-slate-400">
                        No photo
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`rounded-sm border px-1.5 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.1em] ${statusTone(
                            row.status,
                          )}`}
                        >
                          {statusLabel(row.status)}
                        </span>
                        <span className="rounded-sm border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.1em] text-slate-500">
                          {productTypeLabel(row.type)}
                        </span>
                        <span className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-slate-400">
                          {sourceLabel(row.source)}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-[13px] leading-snug text-slate-800">
                        {row.name}
                      </p>
                      <p className="mt-0.5 break-words font-mono text-[9px] uppercase tracking-[0.08em] text-slate-400">
                        {[
                          row.brand,
                          row.model,
                          row.sku && `SKU ${row.sku}`,
                          row.partNumber && `P/N ${row.partNumber}`,
                          row.condition,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <span className="font-mono text-[12px] text-slate-800">
                        {formatUsd(row.price)}
                      </span>
                      <span
                        className={`font-mono text-[9px] uppercase tracking-[0.1em] ${
                          row.stock <= 0 ? "text-signal" : "text-slate-500"
                        }`}
                      >
                        {row.stock <= 0 ? "Sold out" : `${row.stock} in stock`}
                      </span>
                    </div>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-2">
                    <a
                      href={row.previewHref}
                      target="_blank"
                      rel="noreferrer"
                      className={`${actionClass} border-slate-300 bg-white text-slate-600 hover:border-cyan/50 hover:text-cyan`}
                    >
                      <Eye className="h-3 w-3" /> Preview
                    </a>

                    {row.custom ? (
                      <>
                        <button
                          type="button"
                          onClick={() => setEditor({ product: row.custom!, type: row.type })}
                          className={`${actionClass} border-slate-300 bg-white text-slate-600 hover:border-cyan/50 hover:text-cyan`}
                        >
                          <Pencil className="h-3 w-3" /> Edit
                        </button>
                        {row.status === "published" ? (
                          <button
                            type="button"
                            onClick={() => void setCustomStatus(row.custom!, "draft")}
                            disabled={busy}
                            className={`${actionClass} border-slate-300 bg-white text-slate-600 hover:border-amber-400 hover:text-amber-700`}
                          >
                            <Archive className="h-3 w-3" /> Unpublish
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => void setCustomStatus(row.custom!, "published")}
                            disabled={busy}
                            className={`${actionClass} border-cyan/40 bg-cyan/10 text-cyan`}
                          >
                            <Upload className="h-3 w-3" /> Publish
                          </button>
                        )}
                        {row.status !== "archived" && (
                          <button
                            type="button"
                            onClick={() => void setCustomStatus(row.custom!, "archived")}
                            disabled={busy}
                            className={`${actionClass} border-slate-300 bg-white text-slate-500 hover:border-slate-400`}
                          >
                            <Archive className="h-3 w-3" /> Archive
                          </button>
                        )}
                        {confirmDelete === row.custom.id ? (
                          <>
                            <button
                              type="button"
                              onClick={() => void removeCustom(row.custom!)}
                              disabled={busy}
                              className={`${actionClass} border-signal/50 bg-signal/5 text-signal`}
                            >
                              <Trash2 className="h-3 w-3" /> Confirm delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDelete(null)}
                              className={`${actionClass} border-slate-300 bg-white text-slate-600`}
                            >
                              Keep
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDelete(row.custom!.id)}
                            className={`${actionClass} border-slate-300 bg-white text-slate-500 hover:border-signal/50 hover:text-signal`}
                          >
                            <Trash2 className="h-3 w-3" /> Delete
                          </button>
                        )}
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => startQuickEdit(row)}
                          className={`${actionClass} border-slate-300 bg-white text-slate-600 hover:border-cyan/50 hover:text-cyan`}
                        >
                          <Pencil className="h-3 w-3" /> Edit
                        </button>
                        {row.status === "archived" ? (
                          <button
                            type="button"
                            onClick={() => void toggleBuiltIn(row, false)}
                            disabled={busy}
                            className={`${actionClass} border-cyan/40 bg-cyan/10 text-cyan`}
                          >
                            <Upload className="h-3 w-3" /> Publish
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => void toggleBuiltIn(row, true)}
                            disabled={busy}
                            className={`${actionClass} border-slate-300 bg-white text-slate-600 hover:border-amber-400 hover:text-amber-700`}
                          >
                            <Archive className="h-3 w-3" /> Unpublish
                          </button>
                        )}
                        {overrides.has(row.id) && (
                          <button
                            type="button"
                            onClick={() => {
                              void deleteProductOverride(row.id).then(() => {
                                setOverrides((previous) => {
                                  const next = new Map(previous);
                                  next.delete(row.id);
                                  return next;
                                });
                                refreshStorefront();
                              });
                            }}
                            disabled={busy}
                            className={`${actionClass} border-slate-300 bg-white text-slate-500 hover:border-signal/50 hover:text-signal`}
                          >
                            <RotateCcw className="h-3 w-3" /> Reset
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>

          {totalPages > 1 && (
            <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className={`${actionClass} border-slate-300 bg-white text-slate-600 disabled:opacity-40`}
              >
                Prev
              </button>
              <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-slate-500">
                Page {currentPage} of {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className={`${actionClass} border-slate-300 bg-white text-slate-600 disabled:opacity-40`}
              >
                Next <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          )}
        </>
      )}

      <div className="mt-6 border-t border-slate-200 pt-4">
        <button
          type="button"
          onClick={() => setShowBulk((open) => !open)}
          className="btn-ghost inline-flex items-center gap-2"
        >
          {showBulk ? "Hide bulk price & stock" : "Bulk price & stock (CSV)"}
        </button>
        {showBulk && <Products />}
      </div>
    </div>
  );
}
