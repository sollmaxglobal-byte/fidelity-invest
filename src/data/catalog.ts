import { parts, type Part } from "@/data/parts";
import { brands } from "@/data/site";

/**
 * Catalogue normalisation layer.
 *
 * The raw feed mixes systems and manufacturers, so every product is mapped to a
 * canonical category + subcategory and a canonical brand. Products never mix
 * across subcategories or brands when browsing.
 */

export type Subcategory = { slug: string; label: string; count: number };

export type CatalogPart = Part & {
  /** Normalised manufacturer brand. */
  brand: string;
  /** Canonical category. */
  category: string;
  /** Sub-system inside the category. */
  subcategory: string;
  subcategoryLabel: string;
};

/** Sub-system tree for every category, in display order. */
const SUBCATEGORIES: Record<string, { slug: string; label: string }[]> = {
  "cooling-system": [
    { slug: "water-pumps", label: "Water Pumps & Impellers" },
    { slug: "thermostats", label: "Thermostats & Housings" },
    { slug: "anodes", label: "Anodes & Zincs" },
    { slug: "hoses-clamps", label: "Hoses, Clamps & Flush" },
    { slug: "other", label: "Other Cooling Parts" },
  ],
  "electrical-system": [
    { slug: "starters", label: "Starters & Solenoids" },
    { slug: "charging", label: "Alternators & Charging" },
    { slug: "harnesses", label: "Wiring Harnesses" },
    { slug: "switches-sensors", label: "Switches & Sensors" },
    { slug: "instruments", label: "Gauges & Instruments" },
    { slug: "protection", label: "Fuses, Relays & Battery" },
    { slug: "other", label: "Other Electrical Parts" },
  ],
  "fuel-intake-systems": [
    { slug: "carburetors", label: "Carburetors & Rebuild Kits" },
    { slug: "fuel-pumps", label: "Fuel Pumps & Lines" },
    { slug: "injection", label: "Injection & VST" },
    { slug: "filters", label: "Fuel Filters & Separators" },
    { slug: "tanks-caps", label: "Tanks, Caps & Fittings" },
    { slug: "intake", label: "Intake & Manifolds" },
    { slug: "other", label: "Other Fuel & Intake Parts" },
  ],
  "ignition-system": [
    { slug: "power-packs", label: "Power Packs & Modules" },
    { slug: "stators", label: "Stators & Triggers" },
    { slug: "coils", label: "Coils, Plugs & Wires" },
    { slug: "ignition-hardware", label: "Switches & Hardware" },
    { slug: "other", label: "Other Ignition Parts" },
  ],
  "oiling-system": [
    { slug: "oil-pumps", label: "Oil Pumps & Injection" },
    { slug: "oil-tanks", label: "Oil Tanks & Caps" },
    { slug: "oil-filters", label: "Oil Filters" },
    { slug: "oiling-hardware", label: "Senders, Valves & Fittings" },
    { slug: "other", label: "Other Oiling Parts" },
  ],
  "throttle-timing": [
    { slug: "timing-belts", label: "Timing Belts & Pulleys" },
    { slug: "throttle-bodies", label: "Throttle Bodies & Sensors" },
    { slug: "linkage", label: "Linkage & Levers" },
    { slug: "other", label: "Other Throttle & Timing Parts" },
  ],
  "mid-section-tilt-trim": [
    { slug: "tilt-trim-units", label: "Tilt & Trim Assemblies" },
    { slug: "trim-motors", label: "Trim Motors & Pumps" },
    { slug: "trim-seals", label: "Seals, Cylinders & Hoses" },
    { slug: "mounts", label: "Mounts, Brackets & Extensions" },
    { slug: "other", label: "Other Mid-Section Parts" },
  ],
  "propellers-hub-kits": [
    { slug: "propellers", label: "Propellers" },
    { slug: "hub-kits", label: "Hub Kits" },
    { slug: "prop-hardware", label: "Nuts, Washers & Keys" },
    { slug: "other", label: "Other Propeller Parts" },
  ],
  maintenance: [
    { slug: "service-kits", label: "Service & Winterization Kits" },
    { slug: "oils-lubes", label: "Oils, Lubes & Conditioners" },
    { slug: "tools", label: "Tools & Funnels" },
    { slug: "other", label: "Other Maintenance" },
  ],
  "steering-rigging-controls": [
    { slug: "steering", label: "Steering Systems" },
    { slug: "cables", label: "Cables" },
    { slug: "controls", label: "Controls & Binnacles" },
    { slug: "rigging", label: "Rigging & Accessories" },
    { slug: "other", label: "Other Steering & Controls" },
  ],
  "high-performance-racing": [
    { slug: "racing-engine", label: "Racing Engine Parts" },
    { slug: "racing-drive", label: "Racing Drive & Gear Parts" },
    { slug: "racing-fuel", label: "Racing Fuel & Intake" },
    { slug: "racing-hardware", label: "Racing Hardware" },
    { slug: "other", label: "Other Racing Parts" },
  ],
  "powerheads-short-blocks": [
    { slug: "powerheads", label: "Powerheads & Short Blocks" },
    { slug: "cylinder-heads", label: "Cylinder Heads & Valves" },
    { slug: "pistons-rods", label: "Pistons, Rods & Crankshafts" },
    { slug: "gaskets-seals", label: "Gaskets & Seals" },
    { slug: "bearings", label: "Bearings & Bushings" },
    { slug: "exhaust", label: "Exhaust & Manifolds" },
    { slug: "mounts", label: "Mounts & Brackets" },
    { slug: "hardware", label: "Hardware & Fasteners" },
    { slug: "other", label: "Other Powerhead Parts" },
  ],
  "gearcases-parts": [
    { slug: "lower-units", label: "Lower Units & Gearcases" },
    { slug: "gear-sets", label: "Gears & Gear Sets" },
    { slug: "driveshafts", label: "Driveshafts & Prop Shafts" },
    { slug: "bearing-carriers", label: "Bearings & Carriers" },
    { slug: "seal-kits", label: "Seal Kits & Seals" },
    { slug: "anodes", label: "Anodes & Zincs" },
    { slug: "hardware", label: "Hardware & Fasteners" },
    { slug: "other", label: "Other Gearcase Parts" },
  ],
};

const KNOWN_BRANDS = new Set(brands.map((brand) => brand.name));

const BRAND_ALIASES: { test: RegExp; name: string }[] = [
  { test: /mercury|mariner/i, name: "Mercury & Mariner" },
  { test: /johnson|evinrude/i, name: "Johnson & Evinrude" },
  { test: /yamaha/i, name: "Yamaha" },
  { test: /suzuki/i, name: "Suzuki" },
  { test: /honda/i, name: "Honda" },
  { test: /chrysler|\bforce\b/i, name: "Chrysler & Force" },
  { test: /nissan|tohatsu/i, name: "Nissan & Tohatsu" },
  { test: /mercruiser/i, name: "Mercruiser" },
  { test: /\bomc\b/i, name: "OMC" },
  { test: /volvo/i, name: "Volvo Penta" },
];

function normaliseBrand(part: Part): string {
  if (KNOWN_BRANDS.has(part.brand)) return part.brand;
  const fromRaw = BRAND_ALIASES.find((alias) => alias.test.test(part.brand));
  if (fromRaw) return fromRaw.name;
  const fromName = BRAND_ALIASES.find((alias) => alias.test.test(part.name));
  return fromName?.name ?? "outboardmotorsandboatparts";
}

type Rule = { category: string; subcategory: string; test: RegExp };
type SubRule = { subcategory: string; test: RegExp };

/**
 * High-confidence terms that re-home a product into the correct system even
 * when the raw feed put it under a different category.
 */
const CROSS_RULES: Rule[] = [
  {
    category: "gearcases-parts",
    subcategory: "driveshafts",
    test: /\bprop(?:eller)?\s?shaft\b|\bpropshaft\b|\bdrive ?shaft\b|\bvertical shaft\b/,
  },
  {
    category: "cooling-system",
    subcategory: "water-pumps",
    test: /\bwater pump\b|\bimpeller|\bpump housing\b|\bwear plate\b|\braw water pump\b/,
  },
  { category: "cooling-system", subcategory: "thermostats", test: /\bthermostat/ },
  {
    category: "ignition-system",
    subcategory: "power-packs",
    test: /\bpower ?pack\b|\bswitch box\b|\bcdi\b|\bignition module\b/,
  },
  {
    category: "ignition-system",
    subcategory: "stators",
    test: /\bstator\b|\btrigger\b/,
  },
  {
    category: "ignition-system",
    subcategory: "coils",
    test: /\bspark plug\b|\bignition coil\b/,
  },
  {
    category: "electrical-system",
    subcategory: "starters",
    test: /\bstarter\b|\bsolenoid\b|\bbendix\b/,
  },
  {
    category: "electrical-system",
    subcategory: "charging",
    test: /\balternator\b|\brectifier\b|\bvoltage regulator\b/,
  },
  {
    category: "fuel-intake-systems",
    subcategory: "carburetors",
    test: /\bcarburetor\b|\bcarb kit\b/,
  },
  {
    category: "fuel-intake-systems",
    subcategory: "fuel-pumps",
    test: /\bfuel pump\b|\bprimer bulb\b/,
  },
  {
    category: "fuel-intake-systems",
    subcategory: "injection",
    test: /\binjector\b|\bvst\b|\bhigh pressure pump\b/,
  },
  { category: "fuel-intake-systems", subcategory: "filters", test: /\bfuel filter\b/ },
  {
    category: "oiling-system",
    subcategory: "oil-pumps",
    test: /\boil pump\b|\boil injection\b/,
  },
  { category: "oiling-system", subcategory: "oil-tanks", test: /\boil tank\b/ },
  { category: "oiling-system", subcategory: "oil-filters", test: /\boil filter\b/ },
  {
    category: "mid-section-tilt-trim",
    subcategory: "trim-motors",
    test: /\btrim motor\b|\btilt motor\b/,
  },
  {
    category: "mid-section-tilt-trim",
    subcategory: "tilt-trim-units",
    test: /\bpower trim\b|\btilt (?:and|&) trim\b|\btrim assembly\b|\btilt tube\b/,
  },
  {
    category: "gearcases-parts",
    subcategory: "lower-units",
    test: /\blower unit\b|\bgearcase\b|\bgear case\b|\bgear housing\b/,
  },
  {
    category: "gearcases-parts",
    subcategory: "gear-sets",
    test: /\bgear set\b|\bgearset\b|\bpinion\b|\bforward gear\b|\breverse gear\b|\bclutch dog\b/,
  },
  {
    category: "gearcases-parts",
    subcategory: "bearing-carriers",
    test: /\bbearing carrier\b/,
  },
  {
    category: "propellers-hub-kits",
    subcategory: "propellers",
    test: /\bpropeller\b|\bprop nut\b|\bprop\b/,
  },
  {
    category: "propellers-hub-kits",
    subcategory: "hub-kits",
    test: /\bhub kit\b|\bpropeller hub\b/,
  },
  {
    category: "powerheads-short-blocks",
    subcategory: "powerheads",
    test: /\bpowerhead\b|\bshort block\b/,
  },
  {
    category: "powerheads-short-blocks",
    subcategory: "pistons-rods",
    test: /\bcrankshaft\b|\bconnecting rod\b|\bpiston\b/,
  },
  {
    category: "electrical-system",
    subcategory: "instruments",
    test: /\bgauge set\b|\btachometer\b/,
  },
  {
    category: "electrical-system",
    subcategory: "switches-sensors",
    test: /\bkill switch\b/,
  },
  {
    category: "ignition-system",
    subcategory: "ignition-hardware",
    test: /\bignition key\b|\bdistributor\b/,
  },
  {
    category: "mid-section-tilt-trim",
    subcategory: "mounts",
    test: /\bgimbal\b|\bu-joint\b|\buniversal joint\b|\btransom plate\b/,
  },
  {
    category: "maintenance",
    subcategory: "oils-lubes",
    test: /\bgear lube\b|\blube bottle\b|\blubricant\b/,
  },
];

/** Sub-category rules applied within each product's own category. */
const SUB_RULES: Record<string, SubRule[]> = {
  "cooling-system": [
    {
      subcategory: "water-pumps",
      test: /\bwater pump\b|\bimpeller|\bpump housing\b|\bwear plate\b|\bpump kit\b|\bpump cup\b|\bpump liner\b/,
    },
    { subcategory: "thermostats", test: /\bthermostat|\bpoppet\b|\bpressure relief\b/ },
    { subcategory: "anodes", test: /\banodes?\b|\bzincs?\b/ },
    { subcategory: "hoses-clamps", test: /\bhose\b|\bclamp\b|\bflush(?:ing)?\b|\bmuff\b/ },
  ],
  "electrical-system": [
    { subcategory: "starters", test: /\bstarter\b|\bsolenoid\b|\bbendix\b/ },
    { subcategory: "charging", test: /\balternator\b|\brectifier\b|\bregulator\b/ },
    { subcategory: "harnesses", test: /\bharness\b|\bwiring\b|\bpigtail\b/ },
    {
      subcategory: "switches-sensors",
      test: /\bswitches?\b|\bsensors?\b|\bsenders?\b|\bneutral safety\b/,
    },
    { subcategory: "instruments", test: /\bgauge\b|\btachometer\b|\bmeter\b/ },
    { subcategory: "protection", test: /\bfuse\b|\bbreaker\b|\brelay\b|\bbattery\b|\bterminal\b/ },
  ],
  "fuel-intake-systems": [
    { subcategory: "carburetors", test: /\bcarburetor\b|\bcarb\b|\bneedle\b|\bfloat\b|\bjet\b/ },
    {
      subcategory: "fuel-pumps",
      test: /\bfuel pump\b|\blift pump\b|\bprimer\b|\bfuel line\b|\bfuel hose\b/,
    },
    { subcategory: "injection", test: /\binjector\b|\bvst\b|\binjection\b|\bcompressor\b|\befi\b/ },
    { subcategory: "filters", test: /\bfilter\b|\bwater separating\b/ },
    { subcategory: "tanks-caps", test: /\btank\b|\bcap\b|\bfitting\b|\bhose barb\b/ },
    { subcategory: "intake", test: /\bmanifold\b|\bintake\b|\bthrottle body\b|\breed\b/ },
  ],
  "ignition-system": [
    { subcategory: "power-packs", test: /\bpower ?pack\b|\bswitch box\b|\bmodule\b|\bcdi\b/ },
    { subcategory: "stators", test: /\bstator\b|\bcharge coil\b|\blighting coil\b|\btrigger\b/ },
    {
      subcategory: "coils",
      test: /\bcoil\b|\bspark plug\b|\bplug wire\b|\bcondenser\b|\bpoints?\b/,
    },
    { subcategory: "ignition-hardware", test: /\bignition\b|\brotor\b|\bcap\b|\bwire\b|\bkey\b/ },
  ],
  "oiling-system": [
    { subcategory: "oil-pumps", test: /\boil pump\b|\boil injection\b|\binjector\b/ },
    { subcategory: "oil-tanks", test: /\btank\b|\bcap\b|\breservoir\b|\bline\b/ },
    { subcategory: "oil-filters", test: /\bfilter\b/ },
    {
      subcategory: "oiling-hardware",
      test: /\boil\b|\bcheck valve\b|\bfitting\b|\bsender\b|\bswitch\b/,
    },
  ],
  "throttle-timing": [
    { subcategory: "timing-belts", test: /\btiming\b|\bbelt\b|\bchain\b|\bpulley\b/ },
    { subcategory: "throttle-bodies", test: /\bthrottle body\b|\bsensor\b|\btps\b/ },
    { subcategory: "linkage", test: /\bthrottle\b|\blever\b|\blinkage\b|\bcam\b/ },
  ],
  "mid-section-tilt-trim": [
    { subcategory: "trim-motors", test: /\btrim motor\b|\btilt motor\b|\btrim pump\b/ },
    {
      subcategory: "tilt-trim-units",
      test: /\btilt\b|\btrim\b|\bpower trim\b|\bassembly\b|\bcylinder\b/,
    },
    { subcategory: "trim-seals", test: /\bseal\b|\bhose\b|\brod\b|\bbellows\b|\bgasket/ },
    {
      subcategory: "mounts",
      test: /\bmount\b|\bbracket\b|\bjack plate\b|\bswivel\b|\bextension\b/,
    },
  ],
  "propellers-hub-kits": [
    { subcategory: "propellers", test: /\bpropeller\b|\bprop\b/ },
    { subcategory: "hub-kits", test: /\bhub kit\b|\bhub\b|\bthrust washer\b/ },
    { subcategory: "prop-hardware", test: /\bnut\b|\bwasher\b|\bkey\b|\bspacer\b/ },
  ],
  maintenance: [
    {
      subcategory: "service-kits",
      test: /\bservice kit\b|\b100 hour\b|\b300 hour\b|\bmaintenance kit\b|\btune[- ]?up\b|\bwinteriz/,
    },
    { subcategory: "tools", test: /\btool\b|\bfunnel\b|\bcup\b|\blifting eye\b|\bpuller\b/ },
    { subcategory: "oils-lubes", test: /\boil\b|\blube\b|\bgrease\b|\bconditioner\b|\bpremix\b/ },
  ],
  "steering-rigging-controls": [
    { subcategory: "steering", test: /\bsteering\b|\bhelm\b|\btiller\b/ },
    { subcategory: "cables", test: /\bcable\b/ },
    { subcategory: "controls", test: /\bcontrol\b|\bthrottle\b|\bshift\b|\bbinnacle\b/ },
    { subcategory: "rigging", test: /\brigging\b|\baccessor/ },
  ],
  "high-performance-racing": [
    { subcategory: "racing-engine", test: /\bracing\b|\bperformance\b|\bpro ?xs\b|\boptimax\b/ },
    { subcategory: "racing-drive", test: /\bgear\b|\bdrive\b|\bshaft\b|\bbearing\b|\bseal\b/ },
    { subcategory: "racing-fuel", test: /\bfuel\b|\bintake\b|\bcompressor\b|\bpulley\b/ },
    { subcategory: "racing-hardware", test: /\bbolt\b|\bnut\b|\bwasher\b|\bhardware\b/ },
  ],
  "powerheads-short-blocks": [
    { subcategory: "powerheads", test: /\bpowerhead\b|\bshort block\b|\bblock\b/ },
    {
      subcategory: "cylinder-heads",
      test: /\bcylinder head\b|\bcylinder\b|\bhead\b|\bvalve\b|\bcamshaft\b|\brocker\b/,
    },
    {
      subcategory: "pistons-rods",
      test: /\bpiston\b|\bcrankshaft\b|\bconnecting rod\b|\brod\b|\brebuild\b/,
    },
    { subcategory: "gaskets-seals", test: /\bgaskets?\b|\bseals?\b|\bo-?rings?\b/ },
    { subcategory: "bearings", test: /\bbearings?\b|\bbushings?\b/ },
    { subcategory: "exhaust", test: /\bexhaust\b|\bmanifold\b|\briser\b/ },
    { subcategory: "mounts", test: /\bmount\b|\bbracket\b/ },
    { subcategory: "hardware", test: /\bnut\b|\bbolt\b|\bscrew\b|\bwasher\b|\bpin\b/ },
  ],
  "gearcases-parts": [
    {
      subcategory: "driveshafts",
      test: /\bprop(?:eller)?\s?shaft\b|\bpropshaft\b|\bdrive ?shaft\b|\bvertical shaft\b/,
    },
    { subcategory: "seal-kits", test: /\bseal kits?\b|\bseals?\b|\bo-?rings?\b|\bgaskets?\b/ },
    {
      subcategory: "gear-sets",
      test: /\bgear set\b|\bgearset\b|\bpinion\b|\bforward gear\b|\breverse gear\b|\bclutch dog\b/,
    },
    {
      subcategory: "bearing-carriers",
      test: /\bbearing carrier\b|\bbearing\b|\bbushing\b/,
    },
    {
      subcategory: "lower-units",
      test: /\blower unit\b|\bgearcase\b|\bgear case\b|\bgear housing\b|\bdrive unit\b/,
    },
    { subcategory: "anodes", test: /\banodes?\b|\bzincs?\b/ },
    {
      subcategory: "hardware",
      test: /\bnut\b|\bbolt\b|\bscrew\b|\bwasher\b|\bpin\b|\bretainer\b|\bspanner\b|\bshim\b/,
    },
  ],
};

function classify(part: Part): { category: string; subcategory: string } {
  const name = part.name.toLowerCase();
  for (const rule of CROSS_RULES) {
    if (rule.test.test(name)) return { category: rule.category, subcategory: rule.subcategory };
  }
  for (const rule of SUB_RULES[part.category] ?? []) {
    if (rule.test.test(name)) return { category: part.category, subcategory: rule.subcategory };
  }
  return { category: part.category, subcategory: "other" };
}

function labelFor(category: string, subcategory: string): string {
  const list = SUBCATEGORIES[category] ?? [];
  return (
    list.find((entry) => entry.slug === subcategory)?.label ??
    list.find((entry) => entry.slug === "other")?.label ??
    "Other Parts"
  );
}

export const catalog: CatalogPart[] = parts.map((part) => {
  const { category, subcategory } = classify(part);
  return {
    ...part,
    brand: normaliseBrand(part),
    category,
    subcategory,
    subcategoryLabel: labelFor(category, subcategory),
  };
});

export const catalogById = new Map(catalog.map((part) => [part.id, part]));

export const totalProducts = catalog.length;

export function partsInCategory(category: string): CatalogPart[] {
  return catalog.filter((part) => part.category === category);
}

export function partsInSubcategory(category: string, subcategory: string): CatalogPart[] {
  return catalog.filter((part) => part.category === category && part.subcategory === subcategory);
}

/** Every sub-category defined for a category, even ones the catalogue has no parts in yet. */
export function subcategoryOptions(category: string): { slug: string; label: string }[] {
  return SUBCATEGORIES[category] ?? [];
}

/** Display label for a stored sub-category slug ("" when none is set). */
export function subcategoryLabelFor(
  category: string,
  subcategory: string | null | undefined,
): string {
  if (!subcategory) return "";
  return SUBCATEGORIES[category]?.find((entry) => entry.slug === subcategory)?.label ?? "";
}

export function subcategoriesFor(category: string): Subcategory[] {
  const counts = new Map<string, number>();
  for (const part of catalog) {
    if (part.category !== category) continue;
    counts.set(part.subcategory, (counts.get(part.subcategory) ?? 0) + 1);
  }
  return (SUBCATEGORIES[category] ?? [])
    .map((entry) => ({ ...entry, count: counts.get(entry.slug) ?? 0 }))
    .filter((entry) => entry.count > 0);
}

export function categoryCount(category: string): number {
  return catalog.reduce((total, part) => total + (part.category === category ? 1 : 0), 0);
}

/** Brand groups in a stable order, so manufacturers are never interleaved. */
export function brandGroups(list: CatalogPart[]) {
  const order = new Map(brands.map((brand, index) => [brand.name, index]));
  const groups = new Map<string, CatalogPart[]>();
  for (const part of list) {
    const bucket = groups.get(part.brand) ?? [];
    bucket.push(part);
    groups.set(part.brand, bucket);
  }
  return [...groups.entries()]
    .sort((a, b) => (order.get(a[0]) ?? 99) - (order.get(b[0]) ?? 99) || a[0].localeCompare(b[0]))
    .map(([brand, items]) => ({ brand, items }));
}

export function partsOfBrand(brandSlug: string): CatalogPart[] {
  const brand = brands.find((entry) => entry.slug === brandSlug);
  if (!brand) return [];
  return catalog.filter((part) => brand.match.includes(part.brand));
}

export function searchCatalog(term: string): CatalogPart[] {
  const query = term.trim().toLowerCase();
  if (query.length < 2) return [];
  return catalog.filter((part) =>
    `${part.name} ${part.sku} ${part.brand} ${part.subcategoryLabel}`.toLowerCase().includes(query),
  );
}
