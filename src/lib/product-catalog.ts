import type { Boat } from "@/data/boats";
import { boatCategories } from "@/data/boats";
import { boatPartCategories } from "@/data/boatParts";
import { subcategoryLabelFor, subcategoryOptions, type CatalogPart } from "@/data/catalog";
import type { Engine } from "@/data/engines";
import { newOutboardCategories } from "@/data/newOutboards";
import type { Part } from "@/data/parts";
import { categories } from "@/data/site";
import type { CustomProduct, ProductImage, ProductStatus, ProductType } from "@/lib/admin-data";

/**
 * Product-type configuration shared by the admin editor and the storefront.
 *
 * The website already groups its catalogue into departments; these definitions
 * reuse those exact categories and sub-categories so a product created in the
 * dashboard lands in the same shop section as the built-in stock.
 */

export type ProductCategoryOption = {
  slug: string;
  label: string;
  subs: { slug: string; label: string }[];
};

export type ProductFieldKind = "text" | "number" | "textarea" | "select";

export type ProductFieldSpec = {
  key: string;
  label: string;
  kind: ProductFieldKind;
  placeholder?: string;
  options?: string[];
  suffix?: string;
  wide?: boolean;
  help?: string;
};

export const PRODUCT_TYPE_OPTIONS: {
  value: ProductType;
  label: string;
  short: string;
  description: string;
  categoryLabel: string;
}[] = [
  {
    value: "outboard-motor",
    label: "Outboard Motor",
    short: "New, used or reconditioned",
    description: "A complete outboard engine, sold as a unit.",
    categoryLabel: "Motor family",
  },
  {
    value: "boat",
    label: "Complete Boat",
    short: "Hull, engine and trailer",
    description: "A complete boat listing with hull, engine and equipment details.",
    categoryLabel: "Boat type",
  },
  {
    value: "outboard-part",
    label: "Outboard Part",
    short: "Engine components",
    description: "A component for an outboard engine, organised by engine system.",
    categoryLabel: "System",
  },
  {
    value: "boat-part",
    label: "Boat Part",
    short: "Fitted to the boat",
    description: "Hardware, seating, plumbing, electronics or trailer parts.",
    categoryLabel: "Category",
  },
  {
    value: "sterndrive-part",
    label: "Sterndrive or Inboard Part",
    short: "MerCruiser · OMC · Volvo",
    description: "A sterndrive or inboard engine component, organised by system.",
    categoryLabel: "System",
  },
];

export function productTypeLabel(type: ProductType): string {
  return PRODUCT_TYPE_OPTIONS.find((option) => option.value === type)?.label ?? "Product";
}

export function productTypeShort(type: ProductType): string {
  return PRODUCT_TYPE_OPTIONS.find((option) => option.value === type)?.short ?? "";
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function boatPartSubs(includes: string): { slug: string; label: string }[] {
  return includes
    .split("·")
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((label) => ({ slug: slugify(label), label }));
}

/** Categories and sub-categories already used by each shop section. */
export function categoriesForType(type: ProductType): ProductCategoryOption[] {
  if (type === "outboard-motor") {
    return newOutboardCategories.map((category) => ({
      slug: category.slug,
      label: category.label,
      subs: category.subs.map((sub) => ({ slug: sub.slug, label: sub.label })),
    }));
  }
  if (type === "boat") {
    return boatCategories.map((category) => ({
      slug: category.slug,
      label: category.label,
      subs: [],
    }));
  }
  if (type === "boat-part") {
    return boatPartCategories.map((category) => ({
      slug: category.slug,
      label: category.name,
      subs: boatPartSubs(category.includes),
    }));
  }
  // Outboard and sterndrive parts both browse the same engine systems.
  return categories.map((category) => ({
    slug: category.slug,
    label: category.name,
    subs: subcategoryOptions(category.slug),
  }));
}

export function categoryLabelFor(type: ProductType): string {
  return PRODUCT_TYPE_OPTIONS.find((option) => option.value === type)?.categoryLabel ?? "Category";
}

export function productCategoryLabel(product: CustomProduct): string {
  const match = categoriesForType(product.product_type).find(
    (entry) => entry.slug === product.category,
  );
  return match?.label ?? product.category;
}

export function subcategoryLabel(
  type: ProductType,
  category: string,
  sub: string | null | undefined,
) {
  if (!sub) return "";
  if (type === "outboard-part" || type === "sterndrive-part") {
    return subcategoryLabelFor(category, sub) || sub;
  }
  const match = categoriesForType(type)
    .find((entry) => entry.slug === category)
    ?.subs.find((entry) => entry.slug === sub);
  return match?.label ?? sub;
}

export function conditionsForType(type: ProductType): string[] {
  if (type === "outboard-motor") return ["New", "Used", "Reconditioned"];
  if (type === "boat") return ["New", "Used"];
  return ["New", "Used", "Reconditioned", "Aftermarket"];
}

const MOTOR_FIELDS: ProductFieldSpec[] = [
  { key: "year", label: "Year", kind: "number", placeholder: "2019" },
  { key: "horsepower", label: "Horsepower", kind: "number", placeholder: "150", suffix: "HP" },
  { key: "shaftLength", label: "Shaft length", kind: "text", placeholder: '20" (Long)' },
  { key: "engineType", label: "Engine type", kind: "text", placeholder: "4-Stroke EFI" },
  { key: "modelNumber", label: "Model number", kind: "text", placeholder: "F150XB" },
  { key: "serialNumber", label: "Serial number", kind: "text", placeholder: "63P-1000001" },
  { key: "engineHours", label: "Engine hours", kind: "number", placeholder: "420", suffix: "h" },
  { key: "startingSystem", label: "Starting system", kind: "text", placeholder: "Electric" },
  { key: "steering", label: "Steering", kind: "text", placeholder: "Remote" },
  { key: "trimTilt", label: "Trim & tilt", kind: "text", placeholder: "Power trim" },
  { key: "engineWeight", label: "Engine weight", kind: "number", placeholder: "478", suffix: "lb" },
  {
    key: "inspectionNotes",
    label: "Inspection notes",
    kind: "textarea",
    wide: true,
    placeholder: "Compression 155–160 PSI on all cylinders…",
  },
  {
    key: "knownDefects",
    label: "Known defects",
    kind: "textarea",
    wide: true,
    placeholder: "Hood scratches, trim gauge sender needs replacing…",
  },
  {
    key: "workDone",
    label: "Work done",
    kind: "textarea",
    wide: true,
    placeholder: "New water pump, thermostats, gear lube…",
  },
  {
    key: "included",
    label: "What's included",
    kind: "textarea",
    wide: true,
    placeholder: "Propeller, controls, rigging kit…",
  },
  {
    key: "warrantyTerms",
    label: "Warranty or sold-as-is terms",
    kind: "textarea",
    wide: true,
    placeholder: "Sold as-is. 30-day mechanical warranty…",
  },
];

const BOAT_FIELDS: ProductFieldSpec[] = [
  { key: "year", label: "Year", kind: "number", placeholder: "2021" },
  { key: "lengthFt", label: "Length", kind: "number", placeholder: "24", suffix: "ft" },
  { key: "beamFt", label: "Beam", kind: "number", placeholder: "8.5", suffix: "ft" },
  { key: "hullMaterial", label: "Hull material", kind: "text", placeholder: "Fibreglass" },
  { key: "engineMake", label: "Engine make", kind: "text", placeholder: "Yamaha" },
  { key: "engineModel", label: "Engine model", kind: "text", placeholder: "F250XB" },
  { key: "engineHp", label: "Engine horsepower", kind: "number", placeholder: "250", suffix: "HP" },
  { key: "engineHours", label: "Engine hours", kind: "number", placeholder: "180", suffix: "h" },
  {
    key: "trailerIncluded",
    label: "Trailer included",
    kind: "select",
    options: ["Yes", "No"],
  },
  {
    key: "equipmentIncluded",
    label: "Equipment included",
    kind: "textarea",
    wide: true,
    placeholder: "T-top, livewell, GPS, trailer…",
  },
  { key: "location", label: "Location", kind: "text", placeholder: "Scottsville, KY" },
  {
    key: "conditionNotes",
    label: "Condition notes",
    kind: "textarea",
    wide: true,
    placeholder: "Hull polished, upholstery in good order…",
  },
];

const OUTBOARD_PART_FIELDS: ProductFieldSpec[] = [
  { key: "manufacturer", label: "Manufacturer", kind: "text", placeholder: "Mercury" },
  { key: "oemNumber", label: "OEM number", kind: "text", placeholder: "8M0108444" },
  {
    key: "replacementNumbers",
    label: "Replacement numbers",
    kind: "text",
    placeholder: "8M0108444, 8M0054600",
  },
  {
    key: "oemAftermarket",
    label: "OEM or aftermarket",
    kind: "select",
    options: ["OEM", "Aftermarket", "Reconditioned"],
  },
  {
    key: "included",
    label: "What's included",
    kind: "textarea",
    wide: true,
    placeholder: "Gasket, seals, hardware…",
  },
  { key: "compatBrand", label: "Fits brand", kind: "text", placeholder: "Mercury & Mariner" },
  { key: "compatModel", label: "Fits model", kind: "text", placeholder: "75–115 HP 4-stroke" },
  { key: "compatYear", label: "Fits year range", kind: "text", placeholder: "2010–2018" },
  { key: "compatHp", label: "Fits horsepower", kind: "text", placeholder: "75–115 HP" },
  {
    key: "compatSerial",
    label: "Fits serial range",
    kind: "text",
    placeholder: "0G000001–0G999999",
  },
];

const BOAT_PART_FIELDS: ProductFieldSpec[] = [
  { key: "manufacturer", label: "Manufacturer", kind: "text", placeholder: "Attwood" },
  { key: "measurements", label: "Measurements", kind: "text", placeholder: '6" cleat, 1/4" bolt' },
  { key: "material", label: "Material", kind: "text", placeholder: "316 stainless steel" },
  { key: "mounting", label: "Mounting details", kind: "text", placeholder: '4 × 1/4" bolts' },
  {
    key: "compatibility",
    label: "Compatibility",
    kind: "text",
    placeholder: "Fits most fibreglass decks",
  },
  {
    key: "electricalSpecs",
    label: "Electrical specifications",
    kind: "text",
    placeholder: "12V DC · 6A · 750 GPH",
  },
  {
    key: "included",
    label: "What's included",
    kind: "textarea",
    wide: true,
    placeholder: "Fasteners, gasket, instructions…",
  },
];

const STERNDRIVE_FIELDS: ProductFieldSpec[] = [
  { key: "manufacturer", label: "Manufacturer", kind: "text", placeholder: "MerCruiser" },
  { key: "oemNumber", label: "OEM number", kind: "text", placeholder: "807252T1" },
  {
    key: "replacementNumbers",
    label: "Replacement numbers",
    kind: "text",
    placeholder: "807252T1, 8M0070000",
  },
  {
    key: "compatibleFamily",
    label: "Compatible engine or drive family",
    kind: "text",
    placeholder: "Alpha One Gen II",
  },
  { key: "models", label: "Fits models", kind: "text", placeholder: "4.3L, 5.0L, 5.7L" },
  { key: "years", label: "Fits years", kind: "text", placeholder: "1998–2006" },
  {
    key: "serialRange",
    label: "Fits serial range",
    kind: "text",
    placeholder: "0L000001–0L999999",
  },
  {
    key: "fitmentNotes",
    label: "Fitment notes",
    kind: "textarea",
    wide: true,
    placeholder: "Confirm engine serial before ordering…",
  },
];

export function fieldsForType(type: ProductType): ProductFieldSpec[] {
  if (type === "outboard-motor") return MOTOR_FIELDS;
  if (type === "boat") return BOAT_FIELDS;
  if (type === "outboard-part") return OUTBOARD_PART_FIELDS;
  if (type === "boat-part") return BOAT_PART_FIELDS;
  return STERNDRIVE_FIELDS;
}

/* ------------------------------------------------------------------ */
/* Pricing, stock and publication                                      */
/* ------------------------------------------------------------------ */

export function saleIsActive(product: CustomProduct, now = Date.now()): boolean {
  if (product.sale_price == null || product.sale_price <= 0) return false;
  if (product.sale_price >= product.price) return false;
  if (product.sale_starts_at && new Date(product.sale_starts_at).getTime() > now) return false;
  if (product.sale_ends_at && new Date(product.sale_ends_at).getTime() < now) return false;
  return true;
}

export function effectivePrice(product: CustomProduct, now = Date.now()): number {
  return saleIsActive(product, now) ? Number(product.sale_price) : Number(product.price);
}

export function discountPercent(product: CustomProduct, now = Date.now()): number {
  if (!saleIsActive(product, now) || product.price <= 0) return 0;
  return Math.round(((product.price - Number(product.sale_price)) / product.price) * 100);
}

export function isPublished(product: CustomProduct): boolean {
  return product.status === "published" && product.visible;
}

/** Published products stay in listings when sold out only if the admin chose to keep them. */
export function isListed(product: CustomProduct): boolean {
  return isPublished(product) && (product.stock > 0 || product.keep_sold_visible);
}

export function statusLabel(status: ProductStatus): string {
  if (status === "published") return "Published";
  if (status === "archived") return "Archived";
  return "Draft";
}

/* ------------------------------------------------------------------ */
/* Images                                                              */
/* ------------------------------------------------------------------ */

export function productImages(product: CustomProduct): ProductImage[] {
  if (product.images?.length) return product.images.filter((image) => image.url);
  if (product.image) return [{ url: product.image, alt: product.name }];
  return [];
}

export function productMainImage(product: CustomProduct): string {
  return productImages(product)[0]?.url ?? "";
}

export function productPath(product: CustomProduct): string {
  return `/product/${product.slug}`;
}

/* ------------------------------------------------------------------ */
/* Detail rows for the storefront                                      */
/* ------------------------------------------------------------------ */

const DETAIL_UNITS: Record<string, string> = {
  horsepower: " HP",
  engineHp: " HP",
  engineWeight: " lb",
  lengthFt: " ft",
  beamFt: " ft",
  engineHours: " h",
};

function detailValue(product: CustomProduct, key: string): string {
  const value = (product.details?.[key] ?? "").trim();
  if (!value) return "";
  const unit = DETAIL_UNITS[key] ?? "";
  return `${value}${unit}`;
}

function detailRows(product: CustomProduct, entries: [string, string][]): [string, string][] {
  return entries
    .map(([key, label]) => [label, detailValue(product, key)] as [string, string])
    .filter(([, value]) => value !== "");
}

export function engineAtAGlanceRows(product: CustomProduct): [string, string][] {
  return detailRows(product, [
    ["year", "Year"],
    ["horsepower", "Horsepower"],
    ["shaftLength", "Shaft length"],
    ["engineType", "Engine type"],
    ["modelNumber", "Model number"],
    ["serialNumber", "Serial number"],
    ["engineHours", "Engine hours"],
    ["startingSystem", "Starting"],
    ["steering", "Steering"],
    ["trimTilt", "Trim & tilt"],
    ["engineWeight", "Engine weight"],
  ]);
}

export function boatSpecRows(product: CustomProduct): [string, string][] {
  return detailRows(product, [
    ["year", "Year"],
    ["lengthFt", "Length"],
    ["beamFt", "Beam"],
    ["hullMaterial", "Hull material"],
    ["engineMake", "Engine make"],
    ["engineModel", "Engine model"],
    ["engineHp", "Engine horsepower"],
    ["engineHours", "Engine hours"],
    ["trailerIncluded", "Trailer included"],
    ["location", "Location"],
  ]);
}

export function partSpecRows(product: CustomProduct): [string, string][] {
  return detailRows(product, [
    ["manufacturer", "Manufacturer"],
    ["oemNumber", "OEM number"],
    ["replacementNumbers", "Replacement numbers"],
    ["oemAftermarket", "OEM / aftermarket"],
    ["measurements", "Measurements"],
    ["material", "Material"],
    ["mounting", "Mounting"],
    ["compatibility", "Compatibility"],
    ["electricalSpecs", "Electrical"],
    ["compatibleFamily", "Drive family"],
    ["models", "Fits models"],
    ["years", "Fits years"],
    ["serialRange", "Serial range"],
    ["compatBrand", "Fits brand"],
    ["compatModel", "Fits model"],
    ["compatYear", "Fits year range"],
    ["compatHp", "Fits horsepower"],
    ["compatSerial", "Fits serial range"],
  ]);
}

export function productSpecRows(product: CustomProduct): [string, string][] {
  if (product.product_type === "outboard-motor") return engineAtAGlanceRows(product);
  if (product.product_type === "boat") return boatSpecRows(product);
  return partSpecRows(product);
}

export function productConditionNotes(product: CustomProduct): [string, string][] {
  return detailRows(product, [
    ["inspectionNotes", "Inspection notes"],
    ["knownDefects", "Known defects"],
    ["workDone", "Work done"],
    ["conditionNotes", "Condition notes"],
    ["fitmentNotes", "Fitment notes"],
    ["included", "What's included"],
  ]);
}

export function productShippingSummary(product: CustomProduct): [string, string][] {
  const shipping = product.shipping ?? {};
  return [
    ["Warehouse", shipping.warehouse ? shipping.warehouse.toUpperCase() : ""],
    ["Packed weight", shipping.weight ? `${shipping.weight} lb` : ""],
    ["Package dimensions", shipping.dimensions ?? ""],
    [
      "Method",
      shipping.method === "freight"
        ? "Freight carrier"
        : shipping.method === "parcel"
          ? "Parcel (UPS / FedEx)"
          : "",
    ],
  ].filter(([, value]) => value !== "") as [string, string][];
}

/* ------------------------------------------------------------------ */
/* Adapters for the existing storefront cards                          */
/* ------------------------------------------------------------------ */

export function customAsPart(product: CustomProduct): Part {
  const sale = saleIsActive(product);
  return {
    id: `custom-${product.id}`,
    slug: product.slug,
    name: product.name,
    brand: product.brand || "Other",
    price: effectivePrice(product),
    salePrice: sale ? product.price : null,
    image: productMainImage(product),
    category: product.category,
    sku: product.sku || product.slug.toUpperCase(),
    weight: Number(product.shipping?.weight) || 0,
    stock: product.stock,
    oem: (product.details?.oemAftermarket ?? "").toLowerCase() === "oem",
    cta: product.cta,
    custom: true,
  };
}

export function customAsCatalogPart(product: CustomProduct): CatalogPart {
  const part = customAsPart(product);
  const sub = product.subcategory ?? "other";
  return {
    ...part,
    brand: product.brand || "Other",
    category: product.category,
    subcategory: sub,
    subcategoryLabel:
      subcategoryLabel(product.product_type, product.category, sub) || "Other Parts",
  };
}

export function customAsEngine(product: CustomProduct): Engine {
  return {
    id: `custom-${product.id}`,
    slug: product.slug,
    href: productPath(product),
    title: product.name,
    brand: product.brand || "Other",
    year: Number(product.details?.year) || 0,
    hp: Number(product.details?.horsepower) || 0,
    shaft: product.details?.shaftLength ?? "",
    stroke: product.details?.engineType ?? "",
    price: effectivePrice(product),
    salePrice: saleIsActive(product) ? product.price : null,
    weight: Number(product.details?.engineWeight) || Number(product.shipping?.weight) || 0,
    images: productImages(product).map((image) => image.url),
    specs: engineAtAGlanceRows(product).map(([label, value]) => ({ label, value })),
    stock: product.stock,
    cta: product.cta,
    custom: true,
  };
}

export function customAsBoat(product: CustomProduct): Boat {
  const engineMake = product.details?.engineMake ?? "";
  const engineModel = product.details?.engineModel ?? "";
  const engineHp = Number(product.details?.engineHp) || 0;
  return {
    id: `custom-${product.id}`,
    slug: product.slug,
    href: productPath(product),
    title: product.name,
    brand: product.brand || "Other",
    model: product.model || product.name,
    year: Number(product.details?.year) || 0,
    condition: product.condition === "used" ? "used" : "new",
    category: product.category,
    price: effectivePrice(product),
    salePrice: saleIsActive(product) ? product.price : null,
    images: productImages(product).map((image) => image.url),
    hullMaterial: product.details?.hullMaterial ?? "",
    lengthFt: Number(product.details?.lengthFt) || 0,
    beamFt: Number(product.details?.beamFt) || 0,
    passengerCapacity: 0,
    engine: {
      included: Boolean(engineMake || engineModel || engineHp),
      make: engineMake || undefined,
      model: engineModel || undefined,
      hp: engineHp || undefined,
      hours: Number(product.details?.engineHours) || undefined,
    },
    trailerIncluded: product.details?.trailerIncluded === "Yes",
    pickup: false,
    freight: true,
    location: product.details?.location ?? "",
    description: product.description ?? "",
    specs: boatSpecRows(product).map(([label, value]) => ({ label, value })),
    cta: product.cta,
    custom: true,
  };
}

/* ------------------------------------------------------------------ */
/* Search                                                              */
/* ------------------------------------------------------------------ */

export function productSearchText(product: CustomProduct): string {
  const detailValues = Object.values(product.details ?? {}).join(" ");
  return [
    product.name,
    product.brand,
    product.model,
    product.sku,
    product.part_number,
    product.oem_number,
    product.replacement_numbers,
    product.description,
    product.slug,
    detailValues,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

export function productMatchesQuery(product: CustomProduct, term: string): boolean {
  const query = term.trim().toLowerCase();
  if (query.length < 2) return false;
  return productSearchText(product).includes(query);
}
