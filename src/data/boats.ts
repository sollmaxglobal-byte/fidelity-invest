/**
 * Complete boats for sale — the Boats department.
 *
 * Sample inventory: replace these records with live listings. Every field below
 * is shown on the boat detail page, and the condition field powers the
 * New / Used filters on /boats.
 */

export type BoatCondition = "new" | "used";

export type BoatEngine = {
  included: boolean;
  make?: string;
  model?: string;
  hp?: number;
  /** Documented running hours from the hour meter, when available. */
  hours?: number;
  hoursDocumented?: boolean;
};

export type Boat = {
  id: string;
  slug: string;
  title: string;
  brand: string;
  model: string;
  year: number;
  condition: BoatCondition;
  /** Subcategory slug from boatCategories. */
  category: string;
  price: number;
  images: string[];
  hullMaterial: string;
  lengthFt: number;
  beamFt: number;
  passengerCapacity: number;
  engine: BoatEngine;
  trailerIncluded: boolean;
  /** Available for local pickup. */
  pickup: boolean;
  /** Freight shipping available. */
  freight: boolean;
  location: string;
  description: string;
  specs: { label: string; value: string }[];
};

export type BoatCategory = {
  slug: string;
  label: string;
  description: string;
  image: string;
};

export const boatCategories: BoatCategory[] = [
  {
    slug: "fishing-boats",
    label: "Fishing Boats",
    description: "Bay boats, skiffs and tournament-ready fishing platforms.",
    image: "/boats/fishing-boats.svg",
  },
  {
    slug: "center-console-boats",
    label: "Center Console Boats",
    description: "Open decks with a centred helm for fishing and family days.",
    image: "/boats/center-console-boats.svg",
  },
  {
    slug: "pontoon-boats",
    label: "Pontoon Boats",
    description: "Aluminium pontoons built for lounging, cruising and entertaining.",
    image: "/boats/pontoon-boats.svg",
  },
  {
    slug: "bowriders-deck-boats",
    label: "Bowriders & Deck Boats",
    description: "Open-bow runabouts and deck boats for water sports and day trips.",
    image: "/boats/bowriders-deck-boats.svg",
  },
  {
    slug: "jon-utility-boats",
    label: "Jon & Utility Boats",
    description: "Lightweight aluminium hulls for rivers, lakes and duck hunting.",
    image: "/boats/jon-utility-boats.svg",
  },
  {
    slug: "inflatable-boats-ribs",
    label: "Inflatable Boats & RIBs",
    description: "Tenders and rigid inflatables for stowing, towing and rough water.",
    image: "/boats/inflatable-boats-ribs.svg",
  },
  {
    slug: "cabin-boats-cruisers",
    label: "Cabin Boats & Cruisers",
    description: "Enclosed cabins with overnight accommodation and weather protection.",
    image: "/boats/cabin-boats-cruisers.svg",
  },
];

export const boatCategoryBySlug = (slug: string) => boatCategories.find((c) => c.slug === slug);

export const boats: Boat[] = [
  {
    id: "boat-baycraft-21-center-console",
    slug: "2019-baycraft-21-center-console-yamaha-f150",
    title: "2019 Baycraft 21 Center Console — Yamaha F150, Trailer Included",
    brand: "Baycraft",
    model: "21 Center Console",
    year: 2019,
    condition: "used",
    category: "center-console-boats",
    price: 38900,
    images: ["/boats/center-console-boats.svg"],
    hullMaterial: "Fiberglass",
    lengthFt: 21.5,
    beamFt: 8.2,
    passengerCapacity: 8,
    engine: {
      included: true,
      make: "Yamaha",
      model: "F150 FourStroke",
      hp: 150,
      hours: 410,
      hoursDocumented: true,
    },
    trailerIncluded: true,
    pickup: true,
    freight: true,
    location: "Scottsville, Kentucky",
    description:
      "Two-owner center console with documented service history. The Yamaha F150 has 410 documented hours, fresh impeller and gear lube. T-top with rod holders, livewell, Lowrance electronics and a tandem-axle aluminium trailer included.",
    specs: [
      { label: "Fuel capacity", value: "80 gal" },
      { label: "Deadrise", value: "18°" },
      { label: "Electronics", value: "Lowrance Elite 9 Ti2, VHF" },
      { label: "Livewell", value: "25 gal, recirculating" },
      { label: "Trailer specification", value: "Tandem axle aluminium, 2020" },
    ],
  },
  {
    id: "boat-harborline-18-bay-boat",
    slug: "2017-harborline-18-bay-boat-mercury-115",
    title: "2017 Harborline 18 Bay Boat — Mercury 115 FourStroke",
    brand: "Harborline",
    model: "18 Bay Boat",
    year: 2017,
    condition: "used",
    category: "fishing-boats",
    price: 21400,
    images: ["/boats/fishing-boats.svg"],
    hullMaterial: "Fiberglass",
    lengthFt: 18.4,
    beamFt: 7.8,
    passengerCapacity: 6,
    engine: {
      included: true,
      make: "Mercury",
      model: "115 FourStroke",
      hp: 115,
      hoursDocumented: false,
    },
    trailerIncluded: true,
    pickup: true,
    freight: true,
    location: "Scottsville, Kentucky",
    description:
      "Shallow-draft bay boat with casting decks fore and aft, two livewells and a poling platform. Engine runs well; running hours were not recorded by the previous owner, so compression and service records are supplied instead.",
    specs: [
      { label: "Draft", value: "12 in" },
      { label: "Livewells", value: "2 × 18 gal" },
      { label: "Trolling motor", value: "Minn Kota 70 lb, 24 V" },
      { label: "Trailer specification", value: "Single axle galvanized" },
    ],
  },
  {
    id: "boat-riverjack-16-jon",
    slug: "2020-riverjack-16-jon-boat-trailer",
    title: "2020 Riverjack 16 Jon Boat — Aluminium Hull, Trailer Included",
    brand: "Riverjack",
    model: "16 Jon",
    year: 2020,
    condition: "used",
    category: "jon-utility-boats",
    price: 4850,
    images: ["/boats/jon-utility-boats.svg"],
    hullMaterial: "Aluminium",
    lengthFt: 16,
    beamFt: 5.5,
    passengerCapacity: 4,
    engine: { included: false },
    trailerIncluded: true,
    pickup: true,
    freight: false,
    location: "Scottsville, Kentucky",
    description:
      "All-welded aluminium jon boat with two bench seats, a flat floor and a transom rated to 25 HP. Sold without an engine — we can quote a new or used outboard separately. Local pickup only; the trailer is included.",
    specs: [
      { label: "Max horsepower", value: "25 HP" },
      { label: "Hull thickness", value: "0.100 in" },
      { label: "Max load", value: "650 lb" },
      { label: "Trailer specification", value: "Single axle, 12 in wheels" },
    ],
  },
  {
    id: "boat-northwind-24-pontoon",
    slug: "2025-northwind-24-pontoon-honda-bf90",
    title: "2025 Northwind 24 Pontoon — Honda BF90, New",
    brand: "Northwind",
    model: "24 Cruise Pontoon",
    year: 2025,
    condition: "new",
    category: "pontoon-boats",
    price: 42900,
    images: ["/boats/pontoon-boats.svg"],
    hullMaterial: "Aluminium",
    lengthFt: 24,
    beamFt: 8.5,
    passengerCapacity: 12,
    engine: {
      included: true,
      make: "Honda",
      model: "BF90",
      hp: 90,
      hours: 0,
      hoursDocumented: true,
    },
    trailerIncluded: false,
    pickup: true,
    freight: true,
    location: "Wagoner, Oklahoma",
    description:
      "New 2025 pontoon with twin tube hull, full-length railing, bimini top and a Honda BF90 rigged and water-tested at the factory. Hour meter reads zero. Trailer available separately; freight quoted to your ZIP code.",
    specs: [
      { label: "Tube diameter", value: "25 in" },
      { label: "Max horsepower", value: "115 HP" },
      { label: "Seating", value: "Lounge L-seat + 2 fishing chairs" },
      { label: "Warranty", value: "5-year hull, 5-year engine" },
    ],
  },
  {
    id: "boat-skiffworks-14-fishing-skiff",
    slug: "2025-skiffworks-14-fishing-skiff-suzuki-df40",
    title: "2025 Skiffworks 14 Fishing Skiff — Suzuki DF40, Trailer Included",
    brand: "Skiffworks",
    model: "14 Fishing Skiff",
    year: 2025,
    condition: "new",
    category: "fishing-boats",
    price: 18750,
    images: ["/boats/fishing-boats.svg"],
    hullMaterial: "Fiberglass",
    lengthFt: 14.2,
    beamFt: 6.2,
    passengerCapacity: 4,
    engine: {
      included: true,
      make: "Suzuki",
      model: "DF40A",
      hp: 40,
      hours: 0,
      hoursDocumented: true,
    },
    trailerIncluded: true,
    pickup: true,
    freight: true,
    location: "Scottsville, Kentucky",
    description:
      "New tiller-steer skiff for lakes, rivers and inshore flats. Rigged with a Suzuki DF40A, livewell, rod lockers and a galvanised trailer. Hour meter reads zero; break-in service included.",
    specs: [
      { label: "Draft", value: "8 in" },
      { label: "Max horsepower", value: "50 HP" },
      { label: "Livewell", value: "14 gal" },
      { label: "Trailer specification", value: "Single axle galvanized, LED lights" },
    ],
  },
];

export const boatBySlug = (slug: string) => boats.find((boat) => boat.slug === slug);

export function boatsInCategory(category: string): Boat[] {
  return boats.filter((boat) => boat.category === category);
}

export function boatCategoryCount(category: string): number {
  return boatsInCategory(category).length;
}

export function boatCategoriesWithListings(): BoatCategory[] {
  return boatCategories.filter((category) => boatCategoryCount(category.slug) > 0);
}
