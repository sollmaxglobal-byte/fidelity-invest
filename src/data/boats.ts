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

// No sample listings: the owner publishes real boats with their own photographs.
export const boats: Boat[] = [];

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
