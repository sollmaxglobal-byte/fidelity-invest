import { useEffect, useMemo, useRef, useState } from "react";
import { Download, RotateCcw, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { catalog, type CatalogPart } from "@/data/catalog";
import { engines, type Engine } from "@/data/engines";
import {
  deleteProductOverride,
  loadProductOverrides,
  saveProductOverride,
  type ProductOverride,
} from "@/lib/admin-store";
import { csvFilename, downloadCsv, parseCsv, toCsv, type CsvColumn } from "@/lib/csv";
import { TechLabel } from "@/components/store/Brand";

const PAGE_SIZE = 50;

type SortKey = "name" | "price-asc" | "price-desc" | "stock-asc";

const sortOptions: { value: SortKey; label: string }[] = [
  { value: "name", label: "Name A–Z" },
  { value: "price-asc", label: "Price low → high" },
  { value: "price-desc", label: "Price high → low" },
  { value: "stock-asc", label: "Stock low → high" },
];

function formatUsd(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(value);
}

function categoryLabel(slug: string) {
  return slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function effectivePrice(part: CatalogPart, overrides: Map<string, ProductOverride>) {
  return overrides.get(part.id)?.price ?? part.price;
}

function effectiveStock(part: CatalogPart, overrides: Map<string, ProductOverride>) {
  return overrides.get(part.id)?.stock ?? part.stock;
}

function buildCsvColumns(overrides: Map<string, ProductOverride>): CsvColumn<CatalogPart>[] {
  return [
    { label: "id", value: (part) => part.id },
    { label: "sku", value: (part) => part.sku },
    { label: "name", value: (part) => part.name },
    { label: "brand", value: (part) => part.brand },
    { label: "category", value: (part) => part.category },
    { label: "subcategory_label", value: (part) => part.subcategoryLabel },
    { label: "price", value: (part) => effectivePrice(part, overrides) },
    { label: "stock", value: (part) => effectiveStock(part, overrides) },
    { label: "oem", value: (part) => part.oem },
    { label: "weight", value: (part) => part.weight },
    { label: "image", value: (part) => part.image },
  ];
}

function buildEngineCsvColumns(overrides: Map<string, ProductOverride>): CsvColumn<Engine>[] {
  return [
    { label: "id", value: (engine) => engine.id },
    { label: "slug", value: (engine) => engine.slug },
    { label: "name", value: (engine) => engine.title },
    { label: "brand", value: (engine) => engine.brand },
    { label: "year", value: (engine) => engine.year },
    { label: "hp", value: (engine) => engine.hp },
    { label: "shaft", value: (engine) => engine.shaft },
    { label: "stroke", value: (engine) => engine.stroke },
    { label: "price", value: (engine) => overrides.get(engine.id)?.price ?? engine.price },
    { label: "stock", value: (engine) => overrides.get(engine.id)?.stock ?? engine.stock },
    { label: "weight", value: (engine) => engine.weight },
    { label: "image", value: (engine) => engine.images[0] ?? "" },
  ];
}

/** Reads a price/stock cell, tolerating currency symbols and thousands separators. */
function parseNumber(value: string): number | null {
  const cleaned = value.replace(/[^0-9.]/g, "");
  if (cleaned === "") return null;
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

const smallActionClass =
  "inline-flex items-center gap-1.5 border px-2.5 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] transition focus:outline-none";

export function Products() {
  const [overrides, setOverrides] = useState<Map<string, ProductOverride>>(new Map());
  const [setupMissing, setSetupMissing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState<SortKey>("name");
  const [page, setPage] = useState(1);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [priceDraft, setPriceDraft] = useState("");
  const [stockDraft, setStockDraft] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [resettingId, setResettingId] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;
    loadProductOverrides().then((result) => {
      if (!active) return;
      setOverrides(new Map(result.rows.map((row) => [row.product_id, row])));
      setSetupMissing(result.setupMissing);
      setLoadError(result.error);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => [...new Set(catalog.map((part) => part.category))].sort(), []);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    let rows = catalog;
    if (term) {
      rows = rows.filter((part) =>
        `${part.name} ${part.sku} ${part.brand}`.toLowerCase().includes(term),
      );
    }
    if (category) rows = rows.filter((part) => part.category === category);
    const sorters: Record<SortKey, (a: CatalogPart, b: CatalogPart) => number> = {
      name: (a, b) => a.name.localeCompare(b.name),
      "price-asc": (a, b) => effectivePrice(a, overrides) - effectivePrice(b, overrides),
      "price-desc": (a, b) => effectivePrice(b, overrides) - effectivePrice(a, overrides),
      "stock-asc": (a, b) => effectiveStock(a, overrides) - effectiveStock(b, overrides),
    };
    return [...rows].sort(sorters[sort]);
  }, [query, category, sort, overrides]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageRows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const editLocked = setupMissing || loading;

  function startEdit(part: CatalogPart) {
    setEditingId(part.id);
    setPriceDraft(String(effectivePrice(part, overrides)));
    setStockDraft(String(effectiveStock(part, overrides)));
  }

  function cancelEdit() {
    setEditingId(null);
    setPriceDraft("");
    setStockDraft("");
  }

  async function saveEdit(part: CatalogPart) {
    const existing = overrides.get(part.id);
    const price = priceDraft.trim() === "" ? null : Number(priceDraft);
    const stock = stockDraft.trim() === "" ? null : Math.trunc(Number(stockDraft));
    if (price !== null && (!Number.isFinite(price) || price < 0)) {
      toast.error("Enter a valid price.");
      return;
    }
    if (stock !== null && (!Number.isFinite(stock) || stock < 0)) {
      toast.error("Enter a valid stock quantity.");
      return;
    }
    setSavingId(part.id);
    const result = await saveProductOverride({
      product_id: part.id,
      kind: "part",
      price,
      stock,
      hidden: existing?.hidden ?? false,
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
      next.set(part.id, {
        product_id: part.id,
        kind: "part",
        price,
        stock,
        hidden: existing?.hidden ?? false,
        updated_at: new Date().toISOString(),
      });
      return next;
    });
    toast.success("Product updated");
    cancelEdit();
  }

  async function resetOverride(part: CatalogPart) {
    setResettingId(part.id);
    const { error } = await deleteProductOverride(part.id);
    setResettingId(null);
    if (error) {
      toast.error(error);
      return;
    }
    setOverrides((previous) => {
      const next = new Map(previous);
      next.delete(part.id);
      return next;
    });
    toast.success("Override removed");
  }

  function exportRows(rows: CatalogPart[], prefix: string) {
    const csv = toCsv(rows, buildCsvColumns(overrides));
    downloadCsv(csvFilename(prefix), csv);
    toast.success(`Exported ${rows.length.toLocaleString("en-US")} products`);
  }

  function exportEngines() {
    const csv = toCsv(engines, buildEngineCsvColumns(overrides));
    downloadCsv(csvFilename("engines"), csv);
    toast.success(`Exported ${engines.length} engines`);
  }

  /**
   * Applies a CSV back onto the catalogue: rows are matched by `id` (or `sku`)
   * and any `price` / `stock` cells become the product's live override.
   */
  async function importCsvFile(file: File) {
    const rows = parseCsv(await file.text());
    if (rows.length < 2) {
      toast.error("That file has no product rows.");
      return;
    }
    const header = rows[0].map((cell) => cell.trim().toLowerCase());
    const idIndex = header.indexOf("id");
    const skuIndex = header.indexOf("sku");
    const priceIndex = header.indexOf("price");
    const stockIndex = header.indexOf("stock");
    if (idIndex === -1 && skuIndex === -1) {
      toast.error("Add an id or sku column so rows can be matched to products.");
      return;
    }
    if (priceIndex === -1 && stockIndex === -1) {
      toast.error("Add a price or stock column to import.");
      return;
    }

    const partsById = new Map(catalog.map((part) => [part.id, part]));
    const partsBySku = new Map(catalog.map((part) => [part.sku, part]));
    const enginesById = new Map(engines.map((engine) => [engine.id, engine]));
    const next = new Map(overrides);
    let updated = 0;
    let unchanged = 0;
    let skipped = 0;

    setImporting(true);
    for (const cells of rows.slice(1)) {
      const id = idIndex >= 0 ? (cells[idIndex] ?? "").trim() : "";
      const sku = skuIndex >= 0 ? (cells[skuIndex] ?? "").trim() : "";
      const part = (id ? partsById.get(id) : undefined) ?? (sku ? partsBySku.get(sku) : undefined);
      const engine = !part && id ? enginesById.get(id) : undefined;
      if (!part && !engine) {
        skipped += 1;
        continue;
      }
      const productId = part ? part.id : engine!.id;
      const existing = next.get(productId);
      const price = priceIndex >= 0 ? parseNumber(cells[priceIndex] ?? "") : null;
      const stock = stockIndex >= 0 ? parseNumber(cells[stockIndex] ?? "") : null;
      const nextPrice = price ?? existing?.price ?? null;
      const nextStock = stock === null ? (existing?.stock ?? null) : Math.trunc(stock);
      const currentPrice = part ? effectivePrice(part, next) : (existing?.price ?? engine!.price);
      const currentStock = part ? effectiveStock(part, next) : (existing?.stock ?? engine!.stock);
      if (nextPrice === currentPrice && nextStock === currentStock) {
        unchanged += 1;
        continue;
      }
      const result = await saveProductOverride({
        product_id: productId,
        kind: part ? "part" : "engine",
        price: nextPrice,
        stock: nextStock,
        hidden: existing?.hidden ?? false,
      });
      if (result.setupMissing) {
        setImporting(false);
        toast.error("Run the store admin SQL in Supabase to import changes.");
        return;
      }
      if (result.error) {
        skipped += 1;
        continue;
      }
      next.set(productId, {
        product_id: productId,
        kind: part ? "part" : "engine",
        price: nextPrice,
        stock: nextStock,
        hidden: existing?.hidden ?? false,
        updated_at: new Date().toISOString(),
      });
      updated += 1;
    }
    setImporting(false);
    setOverrides(next);
    if (updated === 0) {
      toast.info(`Nothing to import — ${unchanged} unchanged, ${skipped} unmatched.`);
      return;
    }
    toast.success(
      `Imported ${updated} product${updated === 1 ? "" : "s"}` +
        (skipped ? ` · ${skipped} skipped` : ""),
    );
  }

  return (
    <div className="mt-6 border border-slate-200 bg-white p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <TechLabel>Products</TechLabel>
          <p className="mt-2 text-sm text-slate-500">
            Every catalogue part with its live price and stock. Edits are saved as overrides on top
            of the catalogue data. Export the CSV, change prices or stock in a spreadsheet, then
            import the file back.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {overrides.size > 0 && (
            <span className="border border-cyan/40 bg-cyan/10 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-cyan">
              {overrides.size} edited
            </span>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            className="sr-only"
            aria-label="Choose a product CSV file to import"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) void importCsvFile(file);
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={editLocked || importing}
            className="btn-ghost inline-flex items-center gap-2 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Import prices and stock from a CSV file"
          >
            <Upload className="h-3.5 w-3.5" /> {importing ? "Importing…" : "Import CSV"}
          </button>
          <button
            type="button"
            onClick={() => exportRows(filtered, "products")}
            className="btn-signal inline-flex items-center gap-2"
            aria-label="Export the filtered products to CSV"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
          <button
            type="button"
            onClick={() => exportRows(catalog, "products-all")}
            className="btn-ghost inline-flex items-center gap-2"
            aria-label="Export all catalogue products to CSV"
          >
            <Download className="h-3.5 w-3.5" /> Export all
          </button>
          <button
            type="button"
            onClick={exportEngines}
            className="btn-ghost inline-flex items-center gap-2"
            aria-label="Export all used outboard engines to CSV"
          >
            <Download className="h-3.5 w-3.5" /> Export engines
          </button>
        </div>
      </div>

      {setupMissing && (
        <div className="mt-4 border border-amber-300/40 bg-amber-50 p-4">
          <h3 className="font-mono text-[9px] uppercase tracking-[0.14em] text-amber-800">
            Database setup needed
          </h3>
          <p className="mt-2 text-[12.5px] leading-relaxed text-slate-600">
            Run supabase/migrations/20261210120000_store_admin.sql in the Supabase SQL editor to
            save price and stock changes. Browsing and CSV export already work.
          </p>
        </div>
      )}

      {loadError && (
        <p className="mt-4 border border-signal/40 bg-signal/5 px-3 py-2 text-[12.5px] text-signal">
          Could not load overrides: {loadError}
        </p>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setPage(1);
          }}
          placeholder="Search name, SKU or brand…"
          aria-label="Search products by name, SKU or brand"
          className="w-full border border-slate-300 bg-white px-3 py-2 text-[12.5px] text-slate-700 placeholder:text-slate-400 focus:border-cyan/50 focus:outline-none sm:w-56"
        />
        <select
          value={category}
          onChange={(event) => {
            setCategory(event.target.value);
            setPage(1);
          }}
          aria-label="Filter by category"
          className="border border-slate-300 bg-white px-2 py-2 font-mono text-[10px] uppercase tracking-[0.1em] text-slate-700 focus:border-cyan/50 focus:outline-none"
        >
          <option value="">All categories</option>
          {categories.map((slug) => (
            <option key={slug} value={slug} className="bg-white">
              {categoryLabel(slug)}
            </option>
          ))}
        </select>
        <select
          value={sort}
          onChange={(event) => {
            setSort(event.target.value as SortKey);
            setPage(1);
          }}
          aria-label="Sort products"
          className="border border-slate-300 bg-white px-2 py-2 font-mono text-[10px] uppercase tracking-[0.1em] text-slate-700 focus:border-cyan/50 focus:outline-none"
        >
          {sortOptions.map((option) => (
            <option key={option.value} value={option.value} className="bg-white">
              {option.label}
            </option>
          ))}
        </select>
        <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-slate-500">
          {filtered.length.toLocaleString("en-US")} products · page {currentPage} of {totalPages}
        </p>
      </div>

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
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[860px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="px-3 py-2.5 font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
                    Product
                  </th>
                  <th className="px-3 py-2.5 font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
                    Brand
                  </th>
                  <th className="px-3 py-2.5 font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
                    Category
                  </th>
                  <th className="px-3 py-2.5 text-right font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
                    Price
                  </th>
                  <th className="px-3 py-2.5 text-right font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
                    Stock
                  </th>
                  <th className="px-3 py-2.5 font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
                    Status
                  </th>
                  <th className="px-3 py-2.5 text-right font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {pageRows.map((part) => {
                  const override = overrides.get(part.id);
                  const price = effectivePrice(part, overrides);
                  const stock = effectiveStock(part, overrides);
                  const editing = editingId === part.id;
                  return (
                    <tr key={part.id} className="border-b border-slate-100 align-middle">
                      <td className="px-3 py-2.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={part.image}
                            alt=""
                            loading="lazy"
                            aria-hidden="true"
                            className="h-11 w-11 shrink-0 border border-slate-200 bg-slate-50 object-cover"
                          />
                          <div className="min-w-0">
                            <p className="line-clamp-2 max-w-[280px] text-[12.5px] leading-snug text-slate-800">
                              {part.name}
                            </p>
                            <p className="mt-0.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-slate-400">
                              {part.sku}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-2.5 text-[12.5px] text-slate-600">{part.brand}</td>
                      <td className="px-3 py-2.5 text-[12.5px] text-slate-600">
                        {part.subcategoryLabel}
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        {editing ? (
                          <input
                            type="number"
                            min={0}
                            step={0.01}
                            value={priceDraft}
                            onChange={(event) => setPriceDraft(event.target.value)}
                            aria-label={`Price for ${part.name}`}
                            className="w-24 border border-slate-300 bg-white px-2 py-1.5 text-right font-mono text-[11px] text-slate-800 focus:border-cyan/50 focus:outline-none"
                          />
                        ) : (
                          <span className="font-mono text-[11.5px] text-slate-700">
                            {formatUsd(price)}
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        {editing ? (
                          <input
                            type="number"
                            min={0}
                            step={0.01}
                            value={stockDraft}
                            onChange={(event) => setStockDraft(event.target.value)}
                            aria-label={`Stock for ${part.name}`}
                            className="w-20 border border-slate-300 bg-white px-2 py-1.5 text-right font-mono text-[11px] text-slate-800 focus:border-cyan/50 focus:outline-none"
                          />
                        ) : (
                          <span
                            className={`font-mono text-[11.5px] ${
                              stock === 0 ? "text-signal" : "text-slate-700"
                            }`}
                          >
                            {stock.toLocaleString("en-US")}
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="flex flex-wrap gap-1.5">
                          {override && (
                            <span className="rounded-sm border border-cyan/40 bg-cyan/10 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-cyan">
                              Edited
                            </span>
                          )}
                          {override?.hidden && (
                            <span className="rounded-sm border border-slate-300 bg-slate-100 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-slate-600">
                              Hidden
                            </span>
                          )}
                          {stock === 0 && (
                            <span className="rounded-sm border border-signal/40 bg-signal/5 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-signal">
                              Out of stock
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="flex items-center justify-end gap-1.5">
                          {editing ? (
                            <>
                              <button
                                type="button"
                                onClick={() => void saveEdit(part)}
                                disabled={editLocked || savingId === part.id}
                                className={`${smallActionClass} border-cyan/40 bg-cyan/10 text-cyan disabled:cursor-not-allowed disabled:opacity-50`}
                                aria-label={`Save price and stock for ${part.name}`}
                              >
                                {savingId === part.id ? "Saving…" : "Save"}
                              </button>
                              <button
                                type="button"
                                onClick={cancelEdit}
                                disabled={savingId === part.id}
                                className={`${smallActionClass} border-slate-300 bg-white text-slate-600 hover:border-slate-400 disabled:opacity-50`}
                                aria-label={`Cancel editing ${part.name}`}
                              >
                                <X className="h-3 w-3" /> Cancel
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => startEdit(part)}
                                disabled={editLocked}
                                className={`${smallActionClass} border-slate-300 bg-white text-slate-600 hover:border-cyan/50 hover:text-cyan disabled:cursor-not-allowed disabled:opacity-50`}
                                aria-label={`Edit price and stock for ${part.name}`}
                              >
                                Edit
                              </button>
                              {override && (
                                <button
                                  type="button"
                                  onClick={() => void resetOverride(part)}
                                  disabled={editLocked || resettingId === part.id}
                                  className={`${smallActionClass} border-slate-300 bg-white text-slate-500 hover:border-signal/50 hover:text-signal disabled:cursor-not-allowed disabled:opacity-50`}
                                  aria-label={`Reset the override for ${part.name}`}
                                >
                                  <RotateCcw className="h-3 w-3" />
                                  {resettingId === part.id ? "Resetting…" : "Reset"}
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className={`${smallActionClass} border-slate-300 bg-white text-slate-600 hover:border-cyan/50 hover:text-cyan disabled:cursor-not-allowed disabled:opacity-40`}
                aria-label="Previous page"
              >
                Prev
              </button>
              <span className="px-1 font-mono text-[9.5px] uppercase tracking-[0.14em] text-slate-500">
                Page {currentPage} of {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className={`${smallActionClass} border-slate-300 bg-white text-slate-600 hover:border-cyan/50 hover:text-cyan disabled:cursor-not-allowed disabled:opacity-40`}
                aria-label="Next page"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
