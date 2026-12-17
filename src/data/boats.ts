/**
 * Complete boats for sale — the Boats department.
 *
 * Listings are published by the store owner. The array below stays empty until
 * real boats with their own photographs are added; every field is shown on the
 * boat detail page, and the condition field powers the New / Used filters.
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
  /** Explicit product link for admin-created boats (defaults to /boats/<slug>). */
  href?: string;
  salePrice?: number | null;
  cta?: "add-to-cart" | "quote";
  custom?: boolean;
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
    image: "/boats/fishing-boats.jpg",
  },
  {
    slug: "center-console-boats",
    label: "Center Console Boats",
    description: "Open decks with a centred helm for fishing and family days.",
    image: "/boats/center-console-boats.jpg",
  },
  {
    slug: "pontoon-boats",
    label: "Pontoon Boats",
    description: "Aluminium pontoons built for lounging, cruising and entertaining.",
    image: "/boats/pontoon-boats.jpg",
  },
  {
    slug: "bowriders-deck-boats",
    label: "Bowriders & Deck Boats",
    description: "Open-bow runabouts and deck boats for water sports and day trips.",
    image: "/boats/bowriders-deck-boats.jpg",
  },
  {
    slug: "jon-utility-boats",
    label: "Jon & Utility Boats",
    description: "Lightweight aluminium hulls for rivers, lakes and duck hunting.",
    image: "/boats/jon-utility-boats.jpg",
  },
  {
    slug: "inflatable-boats-ribs",
    label: "Inflatable Boats & RIBs",
    description: "Tenders and rigid inflatables for stowing, towing and rough water.",
    image: "/boats/inflatable-boats-ribs.jpg",
  },
  {
    slug: "cabin-boats-cruisers",
    label: "Cabin Boats & Cruisers",
    description: "Enclosed cabins with overnight accommodation and weather protection.",
    image: "/boats/cabin-boats-cruisers.jpg",
  },
];

export const boatCategoryBySlug = (slug: string) => boatCategories.find((c) => c.slug === slug);

/**
 * Boat listings shown in the Boats department. Each entry needs a real
 * photograph of the hull; swap the photo and the details when a boat is sold
 * or a new one arrives.
 */
export const boats: Boat[] = [
  {
    id: "boat-ranger-z520l",
    slug: "2019-ranger-z520l-comanche",
    title: "2019 Ranger Z520L Comanche",
    brand: "Ranger",
    model: "Z520L Comanche",
    year: 2019,
    condition: "used",
    category: "fishing-boats",
    price: 74060,
    images: ["/boats/fishing-boats.jpg"],
    hullMaterial: "Fiberglass",
    lengthFt: 20,
    beamFt: 8,
    passengerCapacity: 4,
    engine: {
      included: true,
      make: "Mercury",
      model: "Pro XS 250",
      hp: 250,
      hours: 340,
      hoursDocumented: true,
    },
    trailerIncluded: true,
    pickup: true,
    freight: true,
    location: "Wagoner, OK",
    description:
      "Tournament-ready bass boat with a padded deck, twin livewells and a Lowrance sonar network at the console and bow. The Mercury Pro XS has been serviced every season and the matching trailer is included.",
    specs: [
      { label: "Livewells", value: "2 · 24 gal" },
      { label: "Electronics", value: "Lowrance HDS Live" },
      { label: "Trolling motor", value: "Minn Kota Ultrex 80 lb" },
      { label: "Trailer", value: "Ranger Trail tandem axle" },
    ],
  },
  {
    id: "boat-sea-fox-248",
    slug: "2021-sea-fox-248-commander",
    title: "2021 Sea Fox 248 Commander",
    brand: "Sea Fox",
    model: "248 Commander",
    year: 2021,
    condition: "used",
    category: "center-console-boats",
    price: 110460,
    images: ["/boats/center-console-boats.jpg"],
    hullMaterial: "Fiberglass",
    lengthFt: 24,
    beamFt: 8.6,
    passengerCapacity: 10,
    engine: {
      included: true,
      make: "Yamaha",
      model: "F250 Four Stroke",
      hp: 250,
      hours: 410,
      hoursDocumented: true,
    },
    trailerIncluded: true,
    pickup: true,
    freight: true,
    location: "Wagoner, OK",
    description:
      "Family-friendly center console with forward seating, a hardtop T-top and a transom livewell. Rigged for offshore days and inshore runs alike, with full cushions and a tandem-axle trailer.",
    specs: [
      { label: "Hull", value: "Deep-V fiberglass" },
      { label: "T-top", value: "Powder-coated hardtop" },
      { label: "Livewell", value: "30 gal transom" },
      { label: "Electronics", value: "Garmin GPSMAP 1243xsv" },
    ],
  },
  {
    id: "boat-bennington-22-ssx",
    slug: "2023-bennington-22-ssx",
    title: "2023 Bennington 22 SSX",
    brand: "Bennington",
    model: "22 SSX",
    year: 2023,
    condition: "new",
    category: "pontoon-boats",
    price: 86660,
    images: ["/boats/pontoon-boats.jpg"],
    hullMaterial: "Aluminium",
    lengthFt: 22,
    beamFt: 8.5,
    passengerCapacity: 11,
    engine: {
      included: true,
      make: "Yamaha",
      model: "F115 Four Stroke",
      hp: 115,
      hours: 0,
      hoursDocumented: true,
    },
    trailerIncluded: true,
    pickup: true,
    freight: true,
    location: "Wagoner, OK",
    description:
      "New tri-toon pontoon with pillow-top lounges, a ski tow bar and a full mooring cover. Pontoons are a favourite for entertaining, and this one is rigged and ready for the season.",
    specs: [
      { label: "Tube configuration", value: "Tri-toon with lifting strakes" },
      { label: "Seating", value: "Pillow-top lounge group" },
      { label: "Canvas", value: "Full mooring cover" },
      { label: "Warranty", value: "10-year structural" },
    ],
  },
  {
    id: "boat-bayliner-vr5",
    slug: "2022-bayliner-vr5-bowrider",
    title: "2022 Bayliner VR5 Bowrider",
    brand: "Bayliner",
    model: "VR5 Bowrider",
    year: 2022,
    condition: "used",
    category: "bowriders-deck-boats",
    price: 54460,
    images: ["/boats/bowriders-deck-boats.jpg"],
    hullMaterial: "Fiberglass",
    lengthFt: 20,
    beamFt: 8,
    passengerCapacity: 8,
    engine: {
      included: true,
      make: "Mercury",
      model: "150 FourStroke",
      hp: 150,
      hours: 145,
      hoursDocumented: true,
    },
    trailerIncluded: true,
    pickup: true,
    freight: true,
    location: "West Beach, SA",
    description:
      "Open-bow runabout for skiing, tubing and family days on the water. Bow filler cushion, bimini top and a galvanised trailer included; engine has low hours and a full service history.",
    specs: [
      { label: "Bow", value: "Open bow with filler cushion" },
      { label: "Canvas", value: "Bimini top and cockpit cover" },
      { label: "Trailer", value: "Galvanised single axle" },
      { label: "Sound", value: "Bluetooth marine stereo" },
    ],
  },
  {
    id: "boat-tracker-grizzly-1648",
    slug: "2024-tracker-grizzly-1648-sc",
    title: "2024 Tracker Grizzly 1648 SC",
    brand: "Tracker",
    model: "Grizzly 1648 SC",
    year: 2024,
    condition: "new",
    category: "jon-utility-boats",
    price: 22260,
    images: ["/boats/jon-utility-boats.jpg"],
    hullMaterial: "Aluminium",
    lengthFt: 16,
    beamFt: 6.3,
    passengerCapacity: 4,
    engine: {
      included: true,
      make: "Mercury",
      model: "40 ELPT FourStroke",
      hp: 40,
      hours: 0,
      hoursDocumented: true,
    },
    trailerIncluded: true,
    pickup: true,
    freight: true,
    location: "Wagoner, OK",
    description:
      "All-welded aluminium utility hull for rivers, lakes and duck season. Side console with a livewell, rod storage along the gunwales and a painted trailer included in the price.",
    specs: [
      { label: "Hull", value: "All-welded aluminium" },
      { label: "Livewell", value: "Aerated 9 gal" },
      { label: "Floor", value: "Vinyl over aluminium" },
      { label: "Trailer", value: "Single axle painted" },
    ],
  },
  {
    id: "boat-zodiac-bayrunner-500",
    slug: "2022-zodiac-bayrunner-500",
    title: "2022 Zodiac Bayrunner 500",
    brand: "Zodiac",
    model: "Bayrunner 500",
    year: 2022,
    condition: "used",
    category: "inflatable-boats-ribs",
    price: 30660,
    images: ["/boats/inflatable-boats-ribs.jpg"],
    hullMaterial: "Hypalon / GRP",
    lengthFt: 16,
    beamFt: 6.5,
    passengerCapacity: 8,
    engine: {
      included: true,
      make: "Yamaha",
      model: "F60 Four Stroke",
      hp: 60,
      hours: 95,
      hoursDocumented: true,
    },
    trailerIncluded: false,
    pickup: true,
    freight: true,
    location: "West Beach, SA",
    description:
      "Rigid inflatable tender that handles a chop and stows easily. Hypalon tubes hold pressure, the GRP hull is sound, and the Yamaha F60 has just been serviced. Trailer available separately.",
    specs: [
      { label: "Tubes", value: "Hypalon, 5 chambers" },
      { label: "Hull", value: "GRP deep-V" },
      { label: "Console", value: "Jockey seat with wheel" },
      { label: "Trailer", value: "Available separately" },
    ],
  },
  {
    id: "boat-jeanneau-mf695",
    slug: "2018-jeanneau-merry-fisher-695",
    title: "2018 Jeanneau Merry Fisher 695",
    brand: "Jeanneau",
    model: "Merry Fisher 695",
    year: 2018,
    condition: "used",
    category: "cabin-boats-cruisers",
    price: 104300,
    images: ["/boats/cabin-boats-cruisers.jpg"],
    hullMaterial: "Fiberglass",
    lengthFt: 22,
    beamFt: 8.2,
    passengerCapacity: 6,
    engine: {
      included: true,
      make: "Yamaha",
      model: "F150 Four Stroke",
      hp: 150,
      hours: 520,
      hoursDocumented: true,
    },
    trailerIncluded: false,
    pickup: true,
    freight: true,
    location: "West Beach, SA",
    description:
      "Weekender with an enclosed wheelhouse, a convertible dinette berth and a separate head. Ideal for overnight trips and coastal cruising, with a recent service and antifoul.",
    specs: [
      { label: "Berths", value: "2 + dinette conversion" },
      { label: "Head", value: "Enclosed with holding tank" },
      { label: "Galley", value: "Sink and gas stove" },
      { label: "Electronics", value: "Raymarine chartplotter" },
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
