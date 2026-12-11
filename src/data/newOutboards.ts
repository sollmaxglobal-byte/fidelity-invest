/**
 * New outboard motors — the New Outboards department.
 *
 * Every current manufacturer's new four-stroke range is listed here, grouped
 * into horsepower families and then into horsepower bands. A brand, family or
 * band view only ever lists motors that belong to that exact selection:
 * nothing is mixed across manufacturers or engine classes.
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

/** Brand photography used for the manufacturers quoted to order. */
const BRAND_PHOTOS: Record<string, string> = {
  yamaha:
    "https://cdn11.bigcommerce.com/s-twxpu5v/images/stencil/1280x1280/products/9889/45646/IMG_6932__42891.1795544575.JPG?c=2",
  "mercury-mariner":
    "https://cdn11.bigcommerce.com/s-twxpu5v/images/stencil/1280x1280/products/9872/45296/IMG_6923__18561.1793732848.JPG?c=2",
  honda:
    "https://cdn11.bigcommerce.com/s-twxpu5v/images/stencil/1280x1280/products/9884/45550/IMG_7052__11009.1793985014.JPG?c=2",
  "nissan-tohatsu":
    "https://cdn11.bigcommerce.com/s-twxpu5v/product_images/uploaded_images/tohat.png",
};

export type NewOutboardSubcategory = {
  slug: string;
  label: string;
};

export type NewOutboardCategory = {
  slug: string;
  label: string;
  /** Short horsepower band used on chips and cards. */
  short: string;
  range: string;
  description: string;
  image: string;
  /** Horsepower bands inside this family. */
  subs: NewOutboardSubcategory[];
};

export type NewOutboardModel = {
  id: string;
  brandSlug: string;
  model: string;
  hp: number;
  /** Category slug from newOutboardCategories. */
  category: string;
  /** Subcategory slug from the category's subs. */
  sub: string;
  tags: string[];
  image: string;
};

export type NewOutboardBrand = {
  slug: string;
  name: string;
  image: string;
};

export const newOutboardCategories: NewOutboardCategory[] = [
  {
    slug: "portables",
    label: "Portables",
    short: "2.3–30",
    range: "2.3 – 30 HP",
    description:
      "Tiller and remote portables for tenders, inflatables, jon boats and small fishing boats.",
    image: SUZUKI_IMAGES.portable,
    subs: [
      { slug: "2-6", label: "2.3–6 HP" },
      { slug: "8-20", label: "8–20 HP" },
      { slug: "25-30", label: "25–30 HP" },
    ],
  },
  {
    slug: "mid-size",
    label: "Mid-size",
    short: "40–90",
    range: "40 – 90 HP",
    description: "Four-cylinder mid-range engines for pontoons, bay boats and aluminium hulls.",
    image: SUZUKI_IMAGES.df75,
    subs: [
      { slug: "40-60", label: "40–60 HP" },
      { slug: "70-90", label: "70–90 HP" },
    ],
  },
  {
    slug: "inline-four",
    label: "Inline 4",
    short: "115–200",
    range: "115 – 200 HP",
    description: "Inline four power for bay boats, offshore hulls and complete repowers.",
    image: SUZUKI_IMAGES.df175,
    subs: [
      { slug: "115-150", label: "115–150 HP" },
      { slug: "175-200", label: "175–200 HP" },
    ],
  },
  {
    slug: "v6",
    label: "V6",
    short: "225–300",
    range: "225 – 300 HP",
    description: "V6 blocks for larger offshore boats, twins and heavy repower projects.",
    image: SUZUKI_IMAGES.df250,
    subs: [
      { slug: "225-250", label: "225–250 HP" },
      { slug: "300-hp", label: "300 HP" },
    ],
  },
  {
    slug: "high-output",
    label: "High output",
    short: "300–400",
    range: "300 – 400 HP",
    description: "High-horsepower V6 and V8 engines for premium offshore repowers.",
    image: SUZUKI_IMAGES.df350,
    subs: [
      { slug: "300-350", label: "300–350 HP" },
      { slug: "350-plus", label: "350 HP +" },
    ],
  },
];

/** Manufacturers that still build new outboards. */
const NEW_OUTBOARD_BRAND_SLUGS = ["suzuki", "yamaha", "mercury-mariner", "honda", "nissan-tohatsu"];

export const newOutboardBrands: NewOutboardBrand[] = NEW_OUTBOARD_BRAND_SLUGS.flatMap((slug) => {
  const brand = brandBySlug(slug);
  if (!brand) return [];
  return [{ slug: brand.slug, name: brand.name, image: brand.image }];
});

const TAGS: Record<string, string[]> = {
  portables: ["Tiller", "Portable"],
  "mid-size": ["EFI", "Remote"],
  "inline-four": ["EFI", "Inline 4"],
  v6: ["EFI", "V6"],
  "high-output": ["High output", "Remote"],
};

const model = (
  brandSlug: string,
  name: string,
  hp: number,
  category: string,
  sub: string,
  image?: string,
): NewOutboardModel => ({
  id: `${brandSlug}-${name.toLowerCase().replace(/[^a-z0-9.]+/g, "-")}`,
  brandSlug,
  model: name,
  hp,
  category,
  sub,
  tags: TAGS[category] ?? [],
  image: image ?? BRAND_PHOTOS[brandSlug],
});

const suzukiModels: NewOutboardModel[] = [
  model("suzuki", "DF2.5", 2.5, "portables", "2-6", SUZUKI_IMAGES.portable),
  model("suzuki", "DF4", 4, "portables", "2-6", SUZUKI_IMAGES.portable),
  model("suzuki", "DF5", 5, "portables", "2-6", SUZUKI_IMAGES.portable),
  model("suzuki", "DF6", 6, "portables", "2-6", SUZUKI_IMAGES.portable),
  model("suzuki", "DF9.9", 9.9, "portables", "8-20", SUZUKI_IMAGES.df99),
  model("suzuki", "DF15", 15, "portables", "8-20", SUZUKI_IMAGES.df15),
  model("suzuki", "DF20", 20, "portables", "8-20", SUZUKI_IMAGES.df20),
  model("suzuki", "DF25", 25, "portables", "25-30", SUZUKI_IMAGES.df25),
  model("suzuki", "DF30", 30, "portables", "25-30", SUZUKI_IMAGES.df30),
  model("suzuki", "DF40A", 40, "mid-size", "40-60", SUZUKI_IMAGES.df75),
  model("suzuki", "DF50A", 50, "mid-size", "40-60", SUZUKI_IMAGES.df75),
  model("suzuki", "DF60A", 60, "mid-size", "40-60", SUZUKI_IMAGES.df75),
  model("suzuki", "DF75A", 75, "mid-size", "70-90", SUZUKI_IMAGES.df75),
  model("suzuki", "DF90A", 90, "mid-size", "70-90", SUZUKI_IMAGES.df75),
  model("suzuki", "DF115", 115, "inline-four", "115-150", SUZUKI_IMAGES.df175),
  model("suzuki", "DF140", 140, "inline-four", "115-150", SUZUKI_IMAGES.df175),
  model("suzuki", "DF150", 150, "inline-four", "115-150", SUZUKI_IMAGES.df175),
  model("suzuki", "DF175", 175, "inline-four", "175-200", SUZUKI_IMAGES.df175),
  model("suzuki", "DF200", 200, "inline-four", "175-200", SUZUKI_IMAGES.df175),
  model("suzuki", "DF225", 225, "v6", "225-250", SUZUKI_IMAGES.df250),
  model("suzuki", "DF250", 250, "v6", "225-250", SUZUKI_IMAGES.df250),
  model("suzuki", "DF300", 300, "v6", "300-hp", SUZUKI_IMAGES.df250),
  model("suzuki", "DF300AP", 300, "high-output", "300-350", SUZUKI_IMAGES.df350),
  model("suzuki", "DF350A", 350, "high-output", "350-plus", SUZUKI_IMAGES.df350),
];

const yamahaModels: NewOutboardModel[] = [
  model("yamaha", "F2.5", 2.5, "portables", "2-6"),
  model("yamaha", "F4", 4, "portables", "2-6"),
  model("yamaha", "F6", 6, "portables", "2-6"),
  model("yamaha", "F9.9", 9.9, "portables", "8-20"),
  model("yamaha", "F15", 15, "portables", "8-20"),
  model("yamaha", "F20", 20, "portables", "8-20"),
  model("yamaha", "F25", 25, "portables", "25-30"),
  model("yamaha", "F30", 30, "portables", "25-30"),
  model("yamaha", "F40", 40, "mid-size", "40-60"),
  model("yamaha", "F50", 50, "mid-size", "40-60"),
  model("yamaha", "F60", 60, "mid-size", "40-60"),
  model("yamaha", "F70", 70, "mid-size", "70-90"),
  model("yamaha", "F75", 75, "mid-size", "70-90"),
  model("yamaha", "F90", 90, "mid-size", "70-90"),
  model("yamaha", "F115", 115, "inline-four", "115-150"),
  model("yamaha", "F150", 150, "inline-four", "115-150"),
  model("yamaha", "F175", 175, "inline-four", "175-200"),
  model("yamaha", "F200", 200, "inline-four", "175-200"),
  model("yamaha", "F225", 225, "v6", "225-250"),
  model("yamaha", "F250", 250, "v6", "225-250"),
  model("yamaha", "F300", 300, "v6", "300-hp"),
  model("yamaha", "F350", 350, "high-output", "350-plus"),
];

const mercuryModels: NewOutboardModel[] = [
  model("mercury-mariner", "2.5", 2.5, "portables", "2-6"),
  model("mercury-mariner", "3.5", 3.5, "portables", "2-6"),
  model("mercury-mariner", "5", 5, "portables", "2-6"),
  model("mercury-mariner", "6", 6, "portables", "2-6"),
  model("mercury-mariner", "9.9", 9.9, "portables", "8-20"),
  model("mercury-mariner", "15", 15, "portables", "8-20"),
  model("mercury-mariner", "20", 20, "portables", "8-20"),
  model("mercury-mariner", "25", 25, "portables", "25-30"),
  model("mercury-mariner", "30", 30, "portables", "25-30"),
  model("mercury-mariner", "40", 40, "mid-size", "40-60"),
  model("mercury-mariner", "50", 50, "mid-size", "40-60"),
  model("mercury-mariner", "60", 60, "mid-size", "40-60"),
  model("mercury-mariner", "75", 75, "mid-size", "70-90"),
  model("mercury-mariner", "90", 90, "mid-size", "70-90"),
  model("mercury-mariner", "115", 115, "inline-four", "115-150"),
  model("mercury-mariner", "150", 150, "inline-four", "115-150"),
  model("mercury-mariner", "200", 200, "inline-four", "175-200"),
  model("mercury-mariner", "225", 225, "v6", "225-250"),
  model("mercury-mariner", "250", 250, "v6", "225-250"),
  model("mercury-mariner", "300", 300, "v6", "300-hp"),
  model("mercury-mariner", "350 Verado", 350, "high-output", "350-plus"),
];

const hondaModels: NewOutboardModel[] = [
  model("honda", "BF2.3", 2.3, "portables", "2-6"),
  model("honda", "BF5", 5, "portables", "2-6"),
  model("honda", "BF6", 6, "portables", "2-6"),
  model("honda", "BF8", 8, "portables", "8-20"),
  model("honda", "BF10", 10, "portables", "8-20"),
  model("honda", "BF15", 15, "portables", "8-20"),
  model("honda", "BF20", 20, "portables", "8-20"),
  model("honda", "BF25", 25, "portables", "25-30"),
  model("honda", "BF30", 30, "portables", "25-30"),
  model("honda", "BF40", 40, "mid-size", "40-60"),
  model("honda", "BF50", 50, "mid-size", "40-60"),
  model("honda", "BF60", 60, "mid-size", "40-60"),
  model("honda", "BF75", 75, "mid-size", "70-90"),
  model("honda", "BF90", 90, "mid-size", "70-90"),
  model("honda", "BF115", 115, "inline-four", "115-150"),
  model("honda", "BF150", 150, "inline-four", "115-150"),
  model("honda", "BF200", 200, "inline-four", "175-200"),
  model("honda", "BF225", 225, "v6", "225-250"),
  model("honda", "BF250", 250, "v6", "225-250"),
  model("honda", "BF350", 350, "high-output", "350-plus"),
];

const tohatsuModels: NewOutboardModel[] = [
  model("nissan-tohatsu", "MFS2.5", 2.5, "portables", "2-6"),
  model("nissan-tohatsu", "MFS3.5", 3.5, "portables", "2-6"),
  model("nissan-tohatsu", "MFS5", 5, "portables", "2-6"),
  model("nissan-tohatsu", "MFS6", 6, "portables", "2-6"),
  model("nissan-tohatsu", "MFS8", 8, "portables", "8-20"),
  model("nissan-tohatsu", "MFS9.8", 9.8, "portables", "8-20"),
  model("nissan-tohatsu", "MFS15", 15, "portables", "8-20"),
  model("nissan-tohatsu", "MFS20", 20, "portables", "8-20"),
  model("nissan-tohatsu", "MFS25", 25, "portables", "25-30"),
  model("nissan-tohatsu", "MFS30", 30, "portables", "25-30"),
  model("nissan-tohatsu", "MFS40", 40, "mid-size", "40-60"),
  model("nissan-tohatsu", "MFS50", 50, "mid-size", "40-60"),
  model("nissan-tohatsu", "MFS60", 60, "mid-size", "40-60"),
  model("nissan-tohatsu", "MFS75", 75, "mid-size", "70-90"),
  model("nissan-tohatsu", "MFS90", 90, "mid-size", "70-90"),
  model("nissan-tohatsu", "MFS115", 115, "inline-four", "115-150"),
  model("nissan-tohatsu", "MFS150", 150, "inline-four", "115-150"),
  model("nissan-tohatsu", "MFS200", 200, "inline-four", "175-200"),
  model("nissan-tohatsu", "MFS250", 250, "v6", "225-250"),
  model("nissan-tohatsu", "MFS300", 300, "high-output", "300-350"),
];

export const newOutboardModels: NewOutboardModel[] = [
  ...suzukiModels,
  ...yamahaModels,
  ...mercuryModels,
  ...hondaModels,
  ...tohatsuModels,
];

export const newOutboardBrandBySlug = (slug: string) =>
  newOutboardBrands.find((brand) => brand.slug === slug);

export const newOutboardCategoryBySlug = (slug: string) =>
  newOutboardCategories.find((category) => category.slug === slug);

export const newOutboardSubBySlug = (categorySlug?: string, subSlug?: string) =>
  categorySlug && subSlug
    ? newOutboardCategoryBySlug(categorySlug)?.subs.find((sub) => sub.slug === subSlug)
    : undefined;

/** Band label (e.g. "225–250 HP") for a motor's category + subcategory slugs. */
export const newOutboardSubLabel = (categorySlug: string, subSlug: string) =>
  newOutboardSubBySlug(categorySlug, subSlug)?.label ?? "";

/** Strict brand + family + band filtering — never mixes another selection in. */
export const newOutboardModelsIn = (brandSlug?: string, categorySlug?: string, subSlug?: string) =>
  newOutboardModels.filter(
    (motor) =>
      (!brandSlug || motor.brandSlug === brandSlug) &&
      (!categorySlug || motor.category === categorySlug) &&
      (!subSlug || motor.sub === subSlug),
  );

export const newOutboardBrandCount = (brandSlug: string, categorySlug?: string, subSlug?: string) =>
  newOutboardModelsIn(brandSlug, categorySlug, subSlug).length;

export const newOutboardCategoryCount = (categorySlug: string, brandSlug?: string) =>
  newOutboardModelsIn(brandSlug, categorySlug).length;

export const newOutboardSubCount = (categorySlug: string, subSlug: string, brandSlug?: string) =>
  newOutboardModelsIn(brandSlug, categorySlug, subSlug).length;
