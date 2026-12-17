import type { Part } from "@/data/parts";

/**
 * Boat parts, accessories and trailer parts.
 *
 * These are components fitted to the boat itself — they are deliberately kept
 * out of the outboard engine catalogue in `parts.ts`, which powers
 * Shop Outboard Parts, and out of the sterndrive page.
 */

export type BoatPartSpec = { label: string; value: string };

export type BoatPart = Part & {
  /** Manufacturer part number, kept alongside the warehouse SKU. */
  partNumber: string;
  /** Category-specific specifications (dimensions, voltage, flow rate, fitment…). */
  specs: BoatPartSpec[];
};

export type BoatPartCategory = {
  slug: string;
  name: string;
  short: string;
  description: string;
  includes: string;
  image: string;
  icon: string;
};

export const boatPartCategories: BoatPartCategory[] = [
  {
    slug: "deck-hull-hardware",
    name: "Deck & Hull Hardware",
    short: "Deck & Hull",
    description: "Cleats, hinges, latches, boarding ladders and deck fittings.",
    includes: "Cleats · Hinges · Latches · Boarding ladders",
    image: "/boat-parts/deck-hull-hardware.svg",
    icon: "settings",
  },
  {
    slug: "boat-seating",
    name: "Boat Seating",
    short: "Seating",
    description: "Seats, pedestals and the mounting hardware that holds them down.",
    includes: "Seats · Pedestals · Mounting hardware",
    image: "/boat-parts/boat-seating.svg",
    icon: "trim",
  },
  {
    slug: "bilge-plumbing",
    name: "Bilge & Plumbing",
    short: "Bilge & Plumbing",
    description: "Bilge pumps, livewell pumps, hoses and plumbing fittings.",
    includes: "Bilge pumps · Livewell pumps · Hoses · Fittings",
    image: "/boat-parts/bilge-plumbing.svg",
    icon: "oil",
  },
  {
    slug: "marine-electronics-electrical",
    name: "Marine Electronics & Boat Electrical",
    short: "Electronics",
    description: "Navigation lights, batteries, chargers, fish finders and GPS.",
    includes: "Navigation lights · Batteries · Chargers · Fish finders · GPS",
    image: "/boat-parts/marine-electronics-electrical.svg",
    icon: "bolt",
  },
  {
    slug: "anchoring-docking",
    name: "Anchoring & Docking",
    short: "Anchoring",
    description: "Anchors, dock lines and fenders for safe mooring.",
    includes: "Anchors · Dock lines · Fenders",
    image: "/boat-parts/anchoring-docking.svg",
    icon: "steering",
  },
  {
    slug: "boat-trailer-parts",
    name: "Boat Trailer Parts",
    short: "Trailer",
    description: "Lights, rollers, bunks, winches, hubs and bearings for boat trailers.",
    includes: "Lights · Rollers · Bunks · Winches · Hubs · Bearings",
    image: "/boat-parts/boat-trailer-parts.svg",
    icon: "wrench",
  },
];

export const boatPartCategoryBySlug = (slug: string) =>
  boatPartCategories.find((category) => category.slug === slug);

const BRAND = "outboardmotorsandboatparts";

export const boatParts: BoatPart[] = [
  // Deck & hull hardware
  {
    id: "boat-ss-dock-cleat-6-inch",
    name: "Stainless Steel Dock Cleat, 6 in — 316 Marine Grade",
    brand: BRAND,
    price: 26.53,
    image: "/boat-parts/deck-hull-hardware.svg",
    category: "deck-hull-hardware",
    sku: "DHW-CLT-0600",
    partNumber: "SD-326106",
    weight: 1,
    stock: 42,
    oem: false,
    specs: [
      { label: "Overall length", value: "6 in" },
      { label: "Base length", value: "1-1/4 in" },
      { label: "Mounting centres", value: "1-15/16 in" },
      { label: "Fastener", value: "2 × 1/4-20 machine screws" },
      { label: "Material", value: "316 stainless steel" },
    ],
  },
  {
    id: "boat-flush-hatch-hinge-pair",
    name: "Flush Hatch Hinge, Stainless, Pair",
    brand: BRAND,
    price: 34.3,
    image: "/boat-parts/deck-hull-hardware.svg",
    category: "deck-hull-hardware",
    sku: "DHW-HNG-0201",
    partNumber: "SD-201810",
    weight: 1,
    stock: 30,
    oem: false,
    specs: [
      { label: "Overall length", value: "3-1/8 in" },
      { label: "Leaf width", value: "1 in" },
      { label: "Thickness", value: "3/32 in" },
      { label: "Mounting holes", value: "4 × #10 countersunk" },
      { label: "Material", value: "316 stainless steel" },
    ],
  },
  {
    id: "boat-stainless-boarding-ladder-3-step",
    name: "Stainless Boarding Ladder, 3-Step, Fold-Down",
    brand: BRAND,
    price: 180.6,
    image: "/boat-parts/deck-hull-hardware.svg",
    category: "deck-hull-hardware",
    sku: "DHW-LDR-0304",
    partNumber: "SD-582303",
    weight: 8,
    stock: 12,
    oem: false,
    specs: [
      { label: "Overall length", value: "34 in" },
      { label: "Step width", value: "14 in" },
      { label: "Mounting centres", value: "11-1/2 in" },
      { label: "Tube diameter", value: "1 in" },
      { label: "Max load", value: "300 lb" },
    ],
  },

  // Boat seating
  {
    id: "boat-folding-boat-seat-charcoal",
    name: "Folding Boat Seat, Charcoal & Grey",
    brand: BRAND,
    price: 124.6,
    image: "/boat-parts/boat-seating.svg",
    category: "boat-seating",
    sku: "BST-SEA-1010",
    partNumber: "AT-98340",
    weight: 9,
    stock: 26,
    oem: false,
    specs: [
      { label: "Seat width", value: "20 in" },
      { label: "Seat depth", value: "18 in" },
      { label: "Back height", value: "16 in" },
      { label: "Mounting bolt pattern", value: "5 × 5 in (4 bolts)" },
      { label: "Pedestal", value: "Not included" },
    ],
  },
  {
    id: "boat-adjustable-seat-pedestal-11-18",
    name: "Adjustable Seat Pedestal, 11–18 in, Swivel",
    brand: BRAND,
    price: 104.3,
    image: "/boat-parts/boat-seating.svg",
    category: "boat-seating",
    sku: "BST-PDS-1100",
    partNumber: "SD-755411",
    weight: 7,
    stock: 18,
    oem: false,
    specs: [
      { label: "Height range", value: "11–18 in" },
      { label: "Base diameter", value: "9 in" },
      { label: "Tube diameter", value: "2-3/8 in" },
      { label: "Mounting bolt pattern", value: "5 × 5 in (4 bolts)" },
      { label: "Swivel", value: "360° with locking pin" },
    ],
  },
  {
    id: "boat-seat-mounting-hardware-kit",
    name: "Seat Mounting Hardware Kit, Stainless",
    brand: BRAND,
    price: 18.13,
    image: "/boat-parts/boat-seating.svg",
    category: "boat-seating",
    sku: "BST-HDW-0007",
    partNumber: "MPW-5007",
    weight: 1,
    stock: 55,
    oem: false,
    specs: [
      { label: "Bolts", value: "4 × 1/4-20 × 1-1/2 in" },
      { label: "Washers", value: "4 flat, 4 nylon" },
      { label: "Lock nuts", value: "4 × 1/4-20" },
      { label: "Mounting plate", value: "5 × 5 in" },
      { label: "Material", value: "304 stainless steel" },
    ],
  },

  // Bilge & plumbing
  {
    id: "boat-bilge-pump-800-gph",
    name: "Bilge Pump, 800 GPH, 12 V, 3/4 in Outlet",
    brand: BRAND,
    price: 62.93,
    image: "/boat-parts/bilge-plumbing.svg",
    category: "bilge-plumbing",
    sku: "BPL-PMP-0800",
    partNumber: "AT-4663-7",
    weight: 2,
    stock: 34,
    oem: false,
    specs: [
      { label: "Flow rate", value: "800 GPH (open flow)" },
      { label: "Outlet size", value: "3/4 in hose barb" },
      { label: "Voltage", value: "12 V DC" },
      { label: "Current draw", value: "3.0 A @ 12 V" },
      { label: "Max discharge head", value: "10 ft" },
    ],
  },
  {
    id: "boat-livewell-aerator-pump-500-gph",
    name: "Livewell Aerator Pump, 500 GPH, Cartridge",
    brand: BRAND,
    price: 53.9,
    image: "/boat-parts/bilge-plumbing.svg",
    category: "bilge-plumbing",
    sku: "BPL-PMP-0500",
    partNumber: "SD-412115",
    weight: 1,
    stock: 21,
    oem: false,
    specs: [
      { label: "Flow rate", value: "500 GPH" },
      { label: "Outlet size", value: "3/4 in hose barb" },
      { label: "Inlet", value: "3/4 in screened" },
      { label: "Voltage", value: "12 V DC" },
      { label: "Current draw", value: "2.4 A @ 12 V" },
    ],
  },
  {
    id: "boat-hose-fitting-kit-3-4",
    name: "Marine Hose & Fitting Kit, 3/4 in",
    brand: BRAND,
    price: 37.45,
    image: "/boat-parts/bilge-plumbing.svg",
    category: "bilge-plumbing",
    sku: "BPL-HSE-0075",
    partNumber: "MPW-6075",
    weight: 3,
    stock: 40,
    oem: false,
    specs: [
      { label: "Hose ID", value: "3/4 in" },
      { label: "Hose length", value: "10 ft" },
      { label: "Fittings", value: "4 × 3/4 in barb" },
      { label: "Clamps", value: "8 × 3/4 in stainless" },
      { label: "Working pressure", value: "50 psi" },
    ],
  },

  // Marine electronics & boat electrical
  {
    id: "boat-led-navigation-light-set",
    name: "LED Navigation Light Set, 1 NM, IP67",
    brand: BRAND,
    price: 48.93,
    image: "/boat-parts/marine-electronics-electrical.svg",
    category: "marine-electronics-electrical",
    sku: "MEL-NAV-0101",
    partNumber: "AT-3550-7",
    weight: 1,
    stock: 38,
    oem: false,
    specs: [
      { label: "Voltage", value: "12 V DC" },
      { label: "Current draw", value: "0.25 A" },
      { label: "Visibility", value: "1 nautical mile" },
      { label: "Mounting", value: "2 × #8 screws, 1-3/4 in centres" },
      { label: "Rating", value: "IP67, USCG approved" },
    ],
  },
  {
    id: "boat-onboard-battery-charger-2-bank",
    name: "Onboard Battery Charger, 2-Bank, 5 A per Bank",
    brand: BRAND,
    price: 208.6,
    image: "/boat-parts/marine-electronics-electrical.svg",
    category: "marine-electronics-electrical",
    sku: "MEL-CHG-0210",
    partNumber: "SD-22010",
    weight: 6,
    stock: 14,
    oem: false,
    specs: [
      { label: "Input", value: "120 V AC, 60 Hz" },
      { label: "Output", value: "12 V DC, 5 A per bank" },
      { label: "Banks", value: "2, independently charged" },
      { label: "Dimensions", value: "8 × 5 × 3 in" },
      { label: "Rating", value: "IP68, ignition protected" },
    ],
  },
  {
    id: "boat-marine-starting-battery-group-24",
    name: "Marine Starting Battery, Group 24, 800 MCA",
    brand: BRAND,
    price: 166.6,
    image: "/boat-parts/marine-electronics-electrical.svg",
    category: "marine-electronics-electrical",
    sku: "MEL-BAT-8024",
    partNumber: "MPW-8024",
    weight: 45,
    stock: 20,
    oem: false,
    specs: [
      { label: "Group size", value: "24" },
      { label: "Cold cranking amps", value: "550 CCA" },
      { label: "Marine cranking amps", value: "800 MCA" },
      { label: "Capacity", value: "70 Ah (20 hr)" },
      { label: "Dimensions", value: "10.9 × 6.8 × 8.9 in" },
    ],
  },
  {
    id: "boat-fish-finder-gps-combo-5",
    name: "Fish Finder & GPS Combo, 5 in, CHIRP",
    brand: BRAND,
    price: 460.6,
    image: "/boat-parts/marine-electronics-electrical.svg",
    category: "marine-electronics-electrical",
    sku: "MEL-FFG-0501",
    partNumber: "MPW-1505",
    weight: 4,
    stock: 9,
    oem: false,
    specs: [
      { label: "Display", value: "5 in WVGA colour" },
      { label: "Voltage", value: "10.8–18 V DC" },
      { label: "Current draw", value: "0.8 A @ 12 V" },
      { label: "Transducer", value: "83/200 kHz CHIRP, 20° beam" },
      { label: "Mounting", value: "2-1/4 in dash cut-out or bracket" },
    ],
  },

  // Anchoring & docking
  {
    id: "boat-danforth-anchor-13-lb",
    name: "Danforth Anchor, 13 lb, Galvanized",
    brand: BRAND,
    price: 82.6,
    image: "/boat-parts/anchoring-docking.svg",
    category: "anchoring-docking",
    sku: "ANC-ANC-1300",
    partNumber: "SD-440130",
    weight: 13,
    stock: 16,
    oem: false,
    specs: [
      { label: "Weight", value: "13 lb" },
      { label: "Boat length", value: "20–28 ft" },
      { label: "Shank length", value: "20 in" },
      { label: "Fluke width", value: "13 in" },
      { label: "Finish", value: "Hot-dip galvanized" },
    ],
  },
  {
    id: "boat-dock-line-nylon-3-8-15",
    name: "Double-Braided Nylon Dock Line, 3/8 in × 15 ft",
    brand: BRAND,
    price: 23.1,
    image: "/boat-parts/anchoring-docking.svg",
    category: "anchoring-docking",
    sku: "ANC-LIN-3815",
    partNumber: "MPW-3815",
    weight: 2,
    stock: 64,
    oem: false,
    specs: [
      { label: "Diameter", value: "3/8 in" },
      { label: "Length", value: "15 ft" },
      { label: "Eye splice", value: "12 in" },
      { label: "Breaking strength", value: "3,700 lb" },
      { label: "Material", value: "Nylon, UV stabilised" },
    ],
  },
  {
    id: "boat-inflatable-fender-6-22",
    name: "Inflatable Boat Fender, 6 in × 22 in",
    brand: BRAND,
    price: 39.13,
    image: "/boat-parts/anchoring-docking.svg",
    category: "anchoring-docking",
    sku: "ANC-FND-0622",
    partNumber: "SD-770622",
    weight: 2,
    stock: 48,
    oem: false,
    specs: [
      { label: "Diameter", value: "6 in" },
      { label: "Length", value: "22 in" },
      { label: "Material", value: "PVC, UV resistant" },
      { label: "Hanger eyes", value: "2, moulded" },
      { label: "Recommended boat", value: "16–24 ft" },
    ],
  },

  // Boat trailer parts
  {
    id: "boat-trailer-winch-1500-lb",
    name: "Trailer Winch, 1,500 lb, 3.25:1",
    brand: BRAND,
    price: 103.6,
    image: "/boat-parts/boat-trailer-parts.svg",
    category: "boat-trailer-parts",
    sku: "TRL-WCH-1500",
    partNumber: "SD-491500",
    weight: 9,
    stock: 22,
    oem: false,
    specs: [
      { label: "Rated pull", value: "1,500 lb" },
      { label: "Gear ratio", value: "3.25:1" },
      { label: "Strap", value: "2 in × 20 ft" },
      { label: "Mounting bolt pattern", value: "3 × 4 in" },
      { label: "Fitment", value: "Trailers up to 18 ft" },
    ],
  },
  {
    id: "boat-trailer-hub-kit-1-inch",
    name: "Trailer Hub Kit, 1 in Spindle, 5 on 4.5 in",
    brand: BRAND,
    price: 69.93,
    image: "/boat-parts/boat-trailer-parts.svg",
    category: "boat-trailer-parts",
    sku: "TRL-HUB-1000",
    partNumber: "MPW-7410",
    weight: 8,
    stock: 27,
    oem: false,
    specs: [
      { label: "Spindle size", value: "1 in" },
      { label: "Bearings", value: "L44649 inner / L44610 outer" },
      { label: "Seal", value: "1.719 in ID" },
      { label: "Bolt pattern", value: "5 on 4.5 in" },
      { label: "Fitment", value: "12–13 in wheels, 1,750 lb per hub" },
    ],
  },
  {
    id: "boat-trailer-bunk-roller-kit",
    name: "Trailer Bunk & Roller Kit, 14–18 ft Boats",
    brand: BRAND,
    price: 124.6,
    image: "/boat-parts/boat-trailer-parts.svg",
    category: "boat-trailer-parts",
    sku: "TRL-BNK-2001",
    partNumber: "MPW-2201",
    weight: 18,
    stock: 15,
    oem: false,
    specs: [
      { label: "Bunk boards", value: "2 × 2 × 4 in × 6 ft, carpeted" },
      { label: "Bunk brackets", value: "4, galvanized" },
      { label: "Keel roller", value: "5 in, rubber" },
      { label: "Hardware", value: "4 × 1/2 in U-bolts" },
      { label: "Fitment", value: "14–18 ft aluminium boats" },
    ],
  },
  {
    id: "boat-trailer-led-light-kit",
    name: "Trailer LED Light Kit, Submersible",
    brand: BRAND,
    price: 59.5,
    image: "/boat-parts/boat-trailer-parts.svg",
    category: "boat-trailer-parts",
    sku: "TRL-LGT-0301",
    partNumber: "SD-540301",
    weight: 3,
    stock: 33,
    oem: false,
    specs: [
      { label: "Voltage", value: "12 V DC" },
      { label: "Current draw", value: "0.3 A per lamp" },
      { label: "Functions", value: "Stop / tail / turn" },
      { label: "Mounting", value: "2 in stud centres" },
      { label: "Fitment", value: "Submersible, IP68, 4-pin harness" },
    ],
  },
];

export const boatPartById = new Map(boatParts.map((part) => [part.id, part]));

export function boatPartsInCategory(category: string): BoatPart[] {
  return boatParts.filter((part) => part.category === category);
}

export function boatPartCount(category: string): number {
  return boatPartsInCategory(category).length;
}
