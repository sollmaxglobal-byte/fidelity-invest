/**
 * New outboard motors — the New Outboards department.
 *
 * Suzuki four-strokes are sold new by the warehouse (authorized Suzuki Marine
 * dealer). Every other current manufacturer is supplied and rigged to order, so
 * it carries no online models — it routes to a quoted repower instead.
 *
 * Motors are grouped into horsepower families. A brand view and a family view
 * only ever list motors that belong to that exact brand and family: nothing is
 * mixed across manufacturers or horsepower classes.
 */
import { brandBySlug } from "@/data/site";

const CDN = "https://cdn11.bigcommerce.com/s-twxpu5v/images/stencil";

/** Real Suzuki product photography from the warehouse catalogue. */
const SUZUKI_IMAGES = {
  portable: `${CDN}/2560w/t/df6as_tiller_black_diagonal_from2021my__78737.original.jpg`,
  df99: `${CDN}/2560w/l/df9.9bths_tiller_black_diagonal_from2021my__99013.original.jpg`,
  df15: `${CDN}/2560w/a/df15as_tiller_black_diagonal_from2021my__07627.original.png`,
  df20: `${CDN}/2560w/i/df20as_tiller_black_diagonal_from2021my__26708.original.jpg`,
  df25: `${CDN}/2560w/w/df25athl_tiller_black_diagonal_from2021my__81657.original.jpg`,
  df30: `${CDN}/2560w/t/df30athl_tiller_black_diagonal_from2021my__22280.original.jpg`,
  df75: `${CDN}/original/image-manager/df75atl-black-diagonal-from2023my.png`,
  df175: `${CDN}/original/image-manager/df175-transparent.png`,
  df250: `${CDN}/original/image-manager/df250-yay-qtr.jpg`,
  df350: `${CDN}/original/image-manager/df350a-rc-black-diagonal-from2023my.jpg`,
};

export type NewOutboardCategory = {
  slug: string;
  label: string;
  /** Short horsepower band used on chips and cards. */
  short: string;
  range: string;
  description: string;
  image: string;
};

export type NewOutboardModel = {
  id: string;
  brandSlug: string;
  model: string;
  hp: number;
  /** Category slug from newOutboardCategories. */
  category: string;
  tags: string[];
  image: string;
};

export type NewOutboardBrand = {
  slug: string;
  name: string;
  image: string;
  /** `stocked` sells new online; `quote` is supplied and rigged to order. */
  status: "stocked" | "quote";
  note: string;
};

export const newOutboardCategories: NewOutboardCategory[] = [
  {
    slug: "portables",
    label: "Portables",
    short: "2.5–30",
    range: "2.5 – 30 HP",
    description:
      "Tiller and remote portables for tenders, inflatables, jon boats and small fishing boats.",
    image: SUZUKI_IMAGES.portable,
  },
  {
    slug: "mid-size",
    label: "Mid-size",
    short: "40–90",
    range: "40 – 90 HP",
    description: "Four-cylinder mid-range engines for pontoons, bay boats and aluminium hulls.",
    image: SUZUKI_IMAGES.df75,
  },
  {
    slug: "inline-four",
    label: "Inline 4",
    short: "115–200",
    range: "115 – 200 HP",
    description: "Inline four power for bay boats, offshore hulls and complete repowers.",
    image: SUZUKI_IMAGES.df175,
  },
  {
    slug: "v6",
    label: "V6",
    short: "200–300",
    range: "200 – 300 HP",
    description: "V6 blocks for larger offshore boats, twins and heavy repower projects.",
    image: SUZUKI_IMAGES.df250,
  },
  {
    slug: "dual-prop",
    label: "Dual prop",
    short: "300–350",
    range: "300 – 350 HP",
    description: "Contra-rotating dual-prop engines for premium offshore repowers.",
    image: SUZUKI_IMAGES.df350,
  },
];

/** Manufacturers that still build new outboards. */
const NEW_OUTBOARD_BRAND_SLUGS = ["suzuki", "yamaha", "mercury-mariner", "honda", "nissan-tohatsu"];

export const newOutboardBrands: NewOutboardBrand[] = NEW_OUTBOARD_BRAND_SLUGS.flatMap((slug) => {
  const brand = brandBySlug(slug);
  if (!brand) return [];
  return [
    {
      slug: brand.slug,
      name: brand.name,
      image: brand.image,
      status: slug === "suzuki" ? "stocked" : "quote",
      note:
        slug === "suzuki"
          ? "Authorized dealer · sold new online"
          : "Current model · supplied & rigged to order",
    },
  ];
});

const suzukiModel = (
  model: string,
  hp: number,
  category: string,
  image: string,
  tags: string[],
): NewOutboardModel => ({
  id: `suzuki-${model.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
  brandSlug: "suzuki",
  model,
  hp,
  category,
  tags,
  image,
});

export const newOutboardModels: NewOutboardModel[] = [
  suzukiModel("DF2.5", 2.5, "portables", SUZUKI_IMAGES.portable, ["Tiller", "Manual start"]),
  suzukiModel("DF4", 4, "portables", SUZUKI_IMAGES.portable, ["Tiller", "Portable"]),
  suzukiModel("DF5", 5, "portables", SUZUKI_IMAGES.portable, ["Tiller", "Portable"]),
  suzukiModel("DF6", 6, "portables", SUZUKI_IMAGES.portable, ["Tiller", "Portable"]),
  suzukiModel("DF9.9", 9.9, "portables", SUZUKI_IMAGES.df99, ["EFI", "Tiller or remote"]),
  suzukiModel("DF15", 15, "portables", SUZUKI_IMAGES.df15, ["EFI", "Tiller or remote"]),
  suzukiModel("DF20", 20, "portables", SUZUKI_IMAGES.df20, ["EFI", "Tiller or remote"]),
  suzukiModel("DF25", 25, "portables", SUZUKI_IMAGES.df25, ["EFI", "Tiller or remote"]),
  suzukiModel("DF30", 30, "portables", SUZUKI_IMAGES.df30, ["EFI", "Tiller or remote"]),
  suzukiModel("DF40A", 40, "mid-size", SUZUKI_IMAGES.df75, ["EFI", "Remote"]),
  suzukiModel("DF50A", 50, "mid-size", SUZUKI_IMAGES.df75, ["EFI", "Remote"]),
  suzukiModel("DF60A", 60, "mid-size", SUZUKI_IMAGES.df75, ["EFI", "Remote"]),
  suzukiModel("DF75A", 75, "mid-size", SUZUKI_IMAGES.df75, ["EFI", "Remote"]),
  suzukiModel("DF90A", 90, "mid-size", SUZUKI_IMAGES.df75, ["EFI", "Remote"]),
  suzukiModel("DF115", 115, "inline-four", SUZUKI_IMAGES.df175, ["EFI", "Inline 4"]),
  suzukiModel("DF140", 140, "inline-four", SUZUKI_IMAGES.df175, ["EFI", "Inline 4"]),
  suzukiModel("DF150", 150, "inline-four", SUZUKI_IMAGES.df175, ["EFI", "Inline 4"]),
  suzukiModel("DF175", 175, "inline-four", SUZUKI_IMAGES.df175, ["EFI", "Inline 4"]),
  suzukiModel("DF200", 200, "inline-four", SUZUKI_IMAGES.df175, ["EFI", "Inline 4"]),
  suzukiModel("DF225", 225, "v6", SUZUKI_IMAGES.df250, ["EFI", "V6"]),
  suzukiModel("DF250", 250, "v6", SUZUKI_IMAGES.df250, ["EFI", "V6"]),
  suzukiModel("DF300", 300, "v6", SUZUKI_IMAGES.df250, ["EFI", "V6"]),
  suzukiModel("DF300AP", 300, "dual-prop", SUZUKI_IMAGES.df350, ["Dual prop", "Remote"]),
  suzukiModel("DF350A", 350, "dual-prop", SUZUKI_IMAGES.df350, ["Dual prop", "Remote"]),
];

export const newOutboardBrandBySlug = (slug: string) =>
  newOutboardBrands.find((brand) => brand.slug === slug);

export const newOutboardCategoryBySlug = (slug: string) =>
  newOutboardCategories.find((category) => category.slug === slug);

/** Strict brand + family filtering — never mixes another brand or family in. */
export const newOutboardModelsIn = (brandSlug?: string, categorySlug?: string) =>
  newOutboardModels.filter(
    (motor) =>
      (!brandSlug || motor.brandSlug === brandSlug) &&
      (!categorySlug || motor.category === categorySlug),
  );

export const newOutboardBrandCount = (brandSlug: string) =>
  newOutboardModels.filter((motor) => motor.brandSlug === brandSlug).length;

export const newOutboardCategoryCount = (categorySlug: string, brandSlug?: string) =>
  newOutboardModelsIn(brandSlug, categorySlug).length;
