import { parts } from "@/data/parts";

export type Category = {
  slug: string;
  name: string;
  short: string;
  description: string;
  image: string;
  icon: string;
};

export type Brand = {
  slug: string;
  name: string;
  image: string;
  blurb: string;
  family: "outboard" | "sterndrive";
  /** Exact `Part.brand` values that belong to this manufacturer. */
  match: string[];
};

const CDN = "https://cdn11.bigcommerce.com/s-twxpu5v/images/stencil";

export const categories: Category[] = [
  {
    slug: "powerheads-short-blocks",
    name: "Powerheads & Short Blocks",
    short: "Powerheads",
    description: "2-stroke powerheads, 4-stroke short blocks & heads, internal rebuild parts.",
    image: `${CDN}/1280x1280/v/116177860_349530726_435b__61688.original.jpg`,
    icon: "engine",
  },
  {
    slug: "gearcases-parts",
    name: "Gearcases & Parts",
    short: "Gearcases",
    description:
      "Complete gearcases, rebuild kits, gearsets, bearing carriers, seal kits and skegs.",
    image: `${CDN}/1280x1280/p/merc_v6_torquemaster_2__06929%20%281%29_category.original.png`,
    icon: "gear",
  },
  {
    slug: "cooling-system",
    name: "Cooling System",
    short: "Cooling",
    description: "Water pump repair kits, thermostats, impellers and cooling system hardware.",
    image: `${CDN}/1280x1280/a/download%20%2813%29%20%281%29__40701.original.png`,
    icon: "cooling",
  },
  {
    slug: "electrical-system",
    name: "Electrical System",
    short: "Electrical",
    description:
      "Starters, solenoids, alternators, sensors, switches, battery cables and harnesses.",
    image: `${CDN}/1280x1280/j/d0e8c482-50ad-4118-a853-9b1d531e3a0b.5d845d5a612c0058d0a96d98548205c4__77752.original_category.original.jpg`,
    icon: "bolt",
  },
  {
    slug: "fuel-intake-systems",
    name: "Fuel & Intake Systems",
    short: "Fuel & Intake",
    description: "Carburetors & rebuild kits, fuel pumps, compressors, VST pumps and injectors.",
    image: `${CDN}/1280x1280/e/600-197__39707%20%283%29%20%281%29_category.original.png`,
    icon: "fuel",
  },
  {
    slug: "ignition-system",
    name: "Ignition System",
    short: "Ignition",
    description: "CDI power packs, stators, trigger assemblies, coils, rectifiers and regulators.",
    image: `${CDN}/1280x1280/s/merc_stator_174-8778k1__84146_category.original.png`,
    icon: "spark",
  },
  {
    slug: "oiling-system",
    name: "Oiling System",
    short: "Oiling",
    description: "2 & 4-stroke oil pumps, oil tanks, oil filters and block-off kits.",
    image: `${CDN}/1280x1280/p/61oeketeldl._ac_sl1500___20464.original.jpg`,
    icon: "oil",
  },
  {
    slug: "throttle-timing",
    name: "Throttle & Timing",
    short: "Throttle & Timing",
    description: "Timing belts, timing sensors, throttle bodies, levers and linkage parts.",
    image: `${CDN}/1280x1280/s/41ms244j0fl._ac_uf1000%2C1000_ql80___62511.original.jpg`,
    icon: "timing",
  },
  {
    slug: "mid-section-tilt-trim",
    name: "Mid-Section & Tilt & Trim",
    short: "Mid-Section",
    description: "Tilt & trim assemblies, jack plates, trim motors, extension kits and mounts.",
    image: `${CDN}/1280x1280/l/s-l1600%20%2825%29__83130.original.jpg`,
    icon: "trim",
  },
  {
    slug: "propellers-hub-kits",
    name: "Propellers & Hub Kits",
    short: "Propellers",
    description: "Aluminum and stainless steel propellers, hub kits and mounting hardware.",
    image: `${CDN}/1280x1280/z/turning-point-express-3-blade__64777_category.original.jpg`,
    icon: "prop",
  },
  {
    slug: "maintenance",
    name: "Maintenance",
    short: "Maintenance",
    description: "Gear lube, oil, service kits and tools to simplify winterization.",
    image: `${CDN}/1280x1280/k/ost-0041-seastar-hydraulic-steering-rebuild-tool-kit-outboard-specialty-tools__88450.original.png`,
    icon: "wrench",
  },
  {
    slug: "steering-rigging-controls",
    name: "Steering, Rigging & Controls",
    short: "Steering & Controls",
    description: "Controls, throttle & shift cables, steering systems and wiring harnesses.",
    image: `${CDN}/1280x1280/f/dcfvbghnjmk__05817.original.png`,
    icon: "steering",
  },
  {
    slug: "high-performance-racing",
    name: "High Performance — Racing",
    short: "High Performance",
    description: "Mercury Racing parts, pistons, switch boxes, shafts and performance hardware.",
    image: `${CDN}/1280x1280/q/mr-logo-yel__56905.original.png`,
    icon: "racing",
  },
];

export const categoryBySlug = (slug: string) => categories.find((c) => c.slug === slug);

export const brands: Brand[] = [
  {
    slug: "mercury-mariner",
    name: "Mercury & Mariner",
    image: "https://cdn11.bigcommerce.com/s-twxpu5v/product_images/uploaded_images/xsxsxsxsssx.jpg",
    blurb: "2-stroke and 4-stroke Mercury & Mariner outboard parts, from powerheads to gearcases.",
    family: "outboard",
    match: ["Mercury & Mariner"],
  },
  {
    slug: "johnson-evinrude",
    name: "Johnson & Evinrude",
    image: "https://cdn11.bigcommerce.com/s-twxpu5v/product_images/uploaded_images/johnevin.png",
    blurb: "Legacy OMC, Johnson and Evinrude components, ignition and gearcase parts in stock.",
    family: "outboard",
    match: ["Johnson & Evinrude"],
  },
  {
    slug: "yamaha",
    name: "Yamaha",
    image: "https://cdn11.bigcommerce.com/s-twxpu5v/product_images/uploaded_images/wwdw.png",
    blurb: "Yamaha outboard replacement parts for two- and four-stroke engines.",
    family: "outboard",
    match: ["Yamaha"],
  },
  {
    slug: "chrysler-force",
    name: "Chrysler & Force",
    image: "https://cdn11.bigcommerce.com/s-twxpu5v/product_images/uploaded_images/chrys.png",
    blurb: "Hard-to-find Chrysler and Force outboard parts sourced from specialist inventory.",
    family: "outboard",
    match: ["Chrysler & Force", "Chrysler Marine"],
  },
  {
    slug: "honda",
    name: "Honda",
    image: "https://cdn11.bigcommerce.com/s-twxpu5v/product_images/uploaded_images/hond.png",
    blurb: "Honda Marine four-stroke parts, service components and replacement hardware.",
    family: "outboard",
    match: ["Honda"],
  },
  {
    slug: "suzuki",
    name: "Suzuki",
    image: "https://cdn11.bigcommerce.com/s-twxpu5v/product_images/uploaded_images/suzu.png",
    blurb: "Suzuki outboard parts for DF series four-stroke engines, new and aftermarket.",
    family: "outboard",
    match: ["Suzuki"],
  },
  {
    slug: "nissan-tohatsu",
    name: "Nissan & Tohatsu",
    image: "https://cdn11.bigcommerce.com/s-twxpu5v/product_images/uploaded_images/tohat.png",
    blurb: "Nissan and Tohatsu outboard parts for portable and mid-range engines.",
    family: "outboard",
    match: ["Nissan & Tohatsu"],
  },
  {
    slug: "mercruiser",
    name: "MerCruiser",
    image:
      "https://cdn11.bigcommerce.com/s-twxpu5v/images/stencil/original/image-manager/dddddfgrt.png?t=1755634919",
    blurb: "Alpha and Bravo sterndrive parts, cooling, fuel and electrical components.",
    family: "sterndrive",
    match: ["Mercruiser"],
  },
  {
    slug: "omc",
    name: "OMC",
    image:
      "https://cdn11.bigcommerce.com/s-twxpu5v/images/stencil/original/image-manager/frfrgtrgt.jpg?t=1755634611",
    blurb: "OMC Cobra and Stringer sterndrive replacement parts.",
    family: "sterndrive",
    match: ["OMC"],
  },
  {
    slug: "volvo-penta",
    name: "Volvo Penta",
    image:
      "https://cdn11.bigcommerce.com/s-twxpu5v/images/stencil/original/image-manager/efefefefefefeefe.png?t=1736523844",
    blurb: "Volvo Penta sterndrive and inboard engine parts for maintenance and rebuilds.",
    family: "sterndrive",
    match: ["Volvo Penta"],
  },
];

/** Parts that belong to a manufacturer, by its brand slug. */
export const partsOfBrand = (slug: string) => {
  const brand = brandBySlug(slug);
  if (!brand) return [];
  return parts.filter((p) => brand.match.includes(p.brand));
};

export const outboardBrands = brands.filter((b) => b.family === "outboard");
export const sterndriveBrands = brands.filter((b) => b.family === "sterndrive");
export const brandBySlug = (slug: string) => brands.find((b) => b.slug === slug);

export const heroCategories = [
  {
    name: "Outboard Parts",
    href: "/new-outboard-parts",
    image:
      "https://cdn11.bigcommerce.com/s-twxpu5v/images/stencil/original/image-manager/fgfgfg.png?t=1755199935",
    note: "OEM & aftermarket",
  },
  {
    name: "Used Outboards",
    href: "/used-outboard-engines",
    image:
      "https://cdn11.bigcommerce.com/s-twxpu5v/images/stencil/original/image-manager/4r4r4r4r4r4r4r4.jpg?t=1755201859",
    note: "Inspected & pre-owned",
  },
  {
    name: "Sterndrive Parts",
    href: "/sterndrive-inboard-engine-parts",
    image:
      "https://cdn11.bigcommerce.com/s-twxpu5v/images/stencil/original/image-manager/ddddddddddd.png?t=1755200085",
    note: "MerCruiser · OMC · Volvo",
  },
  {
    name: "New Suzuki Outboards",
    href: "/new-outboard-motors",
    image:
      "https://cdn11.bigcommerce.com/s-twxpu5v/images/stencil/original/image-manager/twin-suzuki-outboards-on-blue.png?t=1794500369",
    note: "Authorized dealer",
  },
  {
    name: "Used Outboard Parts Request",
    href: "/used-outboard-parts-request",
    image:
      "https://cdn11.bigcommerce.com/s-twxpu5v/images/stencil/original/image-manager/marine-outboard-component-trio.png?t=1794590188",
    note: "Hard-to-find inventory",
  },
];

export const promos = [
  {
    tag: "Thermostat Anode",
    title: "Waterdog Outboard Savers",
    copy: "Suppress destructive galvanic corrosion at the source. Patent-pending protection with a money-back guarantee.",
    cta: "Shop now",
    href: "/parts/cooling-system",
    image:
      "https://cdn11.bigcommerce.com/s-twxpu5v/images/stencil/1280x1280/a/download%20%2813%29%20%281%29__40701.original.png",
  },
  {
    tag: "Authorized Suzuki Marine",
    title: "New Outboards",
    copy: "Suzuki Marine is the industry leader, backed by a 7-year warranty. Repower with confidence.",
    cta: "Shop now",
    href: "/new-outboard-motors",
    image:
      "https://cdn11.bigcommerce.com/s-twxpu5v/images/stencil/original/image-manager/df175-transparent.png?t=1789406886",
  },
  {
    tag: "Product Spotlight",
    title: "Engineered Marine Products",
    copy: "EMP Marine Products — a trusted brand for 40 years. American made with a 2-year warranty.",
    cta: "Shop EMP",
    href: "/parts/fuel-intake-systems",
    image:
      "https://cdn11.bigcommerce.com/s-twxpu5v/images/stencil/1280x1280/e/600-197__39707%20%283%29%20%281%29_category.original.png",
  },
  {
    tag: "C.A.S.T. for Kids Foundation",
    title: "Fishing for a Cause",
    copy: "Enriching the lives of children with special needs through fishing.",
    cta: "Donate now",
    href: "/contact",
    image:
      "https://cdn11.bigcommerce.com/s-twxpu5v/images/stencil/original/image-manager/334434.jpg?t=1737051959",
  },
  {
    tag: "Fishbrain",
    title: "Fish Smarter",
    copy: "Find new fishing spots, get local intel and connect with 15 million anglers.",
    cta: "Download now",
    href: "/blog",
    image:
      "https://cdn11.bigcommerce.com/s-twxpu5v/images/stencil/original/image-manager/choosing-a-towable-tube-cover.jpg?t=1736609141",
  },
  {
    tag: "Outboard Trader",
    title: "Buy & Sell for Free",
    copy: "Almost 100,000 boaters trade outboard parts on Facebook with Outboard Trader.",
    cta: "Join now",
    href: "/contact",
    image:
      "https://cdn11.bigcommerce.com/s-twxpu5v/images/stencil/original/image-manager/40-hp-tiller-transparent.png?t=1787944409",
  },
  {
    tag: "The Outboard Blog",
    title: "Maintenance Intelligence",
    copy: "Owning an outboard requires attention and care. Our blog is here to help with helpful tips.",
    cta: "Read the blog",
    href: "/blog",
    image:
      "https://cdn11.bigcommerce.com/s-twxpu5v/images/stencil/original/image-manager/df75atl-black-diagonal-from2023my.png?t=1789138776",
  },
  {
    tag: "Sterndrive Trader",
    title: "Sterndrive Exchange",
    copy: "A free Facebook group to post, search and sell sterndrive and inboard engine parts.",
    cta: "Join now",
    href: "/sterndrive-inboard-engine-parts",
    image:
      "https://cdn11.bigcommerce.com/s-twxpu5v/images/stencil/1280x1280/p/merc_v6_torquemaster_2__06929%20%281%29_category.original.png",
  },
];

export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  author: string;
  date: string;
  image: string;
  body: string[];
};

export const blogPosts: BlogPost[] = [
  {
    slug: "yamaha-4-stroke-outboard-season-breakout-guide",
    title: "Yamaha 4-Stroke Outboard Season Breakout Guide",
    excerpt:
      "If you own a boat powered by a Yamaha 4-stroke outboard, you already know the thrill of pure power over water. Here is how to wake it up properly.",
    author: "Brian Whiteside",
    date: "October 13, 2025",
    image:
      "https://cdn11.bigcommerce.com/s-twxpu5v/images/stencil/2560w/uploaded_images/yamaha-4-stroke-outboard-season-breakout.jpg?t=1760367469",
    body: [
      "After months under a cover, a Yamaha four-stroke needs more than a turn of the key. Fuel stabilizer only goes so far: old fuel, a dry impeller and a corroded battery terminal are the three most common reasons a season starts badly.",
      "Begin with the fuel system. Drain or refresh the fuel, inspect the primer bulb and replace the fuel/water separator. On EFI models, check the VST filter screen and the low-pressure pump inlet for varnish. If the engine cranked but would not catch last autumn, the injectors are the first suspect.",
      "Move to the cooling system. A water pump kit is inexpensive insurance. Drop the lower unit, inspect the impeller for set memory and replace the housing and wear plate if there is any scoring. Run the engine on flush muffs and confirm a strong telltale before you leave the driveway.",
      "Finally, verify ignition and charging. Load-test the battery, clean and torque the terminals, and check the stator output at idle. Replace spark plugs to the exact specification — heat range matters more than brand loyalty.",
    ],
  },
  {
    slug: "mercury-mariner-outboard-season-breakout-guide",
    title: "Mercury & Mariner Outboard Season Breakout Guide 2025",
    excerpt:
      "The first warm days of spring stir excitement for boat owners. A methodical breakout keeps your Mercury or Mariner running all season.",
    author: "Brian Whiteside",
    date: "October 8, 2025",
    image:
      "https://cdn11.bigcommerce.com/s-twxpu5v/images/stencil/2560w/uploaded_images/mercury-mariner-outboard-season-breakout-guide.jpg?t=1760786242",
    body: [
      "Mercury and Mariner owners face a split checklist: carbureted two-strokes and modern EFI four-strokes age differently. Start by confirming which fuel and oil system you actually have before ordering parts.",
      "For carbureted engines, pull the bowls and inspect for ethanol residue. A carburetor kit with fresh gaskets, needles and seats solves most hard-start complaints. Sync the throttle linkage and set the idle mixture with the engine warm and in the water, not on muffs.",
      "On EFI four-strokes, focus on filtration. Replace the fuel filter, inspect the water-separating canister and check the air filter. Verify the oil level and change the oil and filter before the first long run. Mercury's oil change kits include the correct gaskets and drain seals.",
      "Regardless of model, inspect the gearcase for water intrusion. Milky gear lube means a failed seal. Pressure-test the case, replace the seals and refill with the specified gear lubricant.",
    ],
  },
  {
    slug: "suzuki-outboard-season-breakout-guide",
    title: "The Essential Suzuki Outboard Season Breakout Guide",
    excerpt:
      "After months of winter storage, your Suzuki outboard needs a proper season breakout to ensure peak performance.",
    author: "Brian Whiteside",
    date: "October 4, 2025",
    image:
      "https://cdn11.bigcommerce.com/s-twxpu5v/images/stencil/2560w/uploaded_images/suzuki-outboard-season-breakout-guide.jpg?t=1759904180",
    body: [
      "Suzuki's DF series is famously durable, but durability depends on clean fuel and cool water. Begin with a full visual inspection of the cowling, hoses and wiring harness for rodent damage.",
      "Replace the water pump impeller every season or every 100 hours. Inspect the thermostat housing for salt buildup, and flush the powerhead thoroughly after the first saltwater run.",
      "Check the oil, filter and lower unit lubricant. On models with electronic throttle and shift, confirm the battery is healthy — low voltage is the most common cause of phantom control faults.",
    ],
  },
  {
    slug: "best-marine-seals-and-bearings-for-gearcase-repair",
    title: "Best Marine Seals and Bearings for Gearcase Repair",
    excerpt:
      "The lower unit translates engine power into motion, and it lives underwater. Here is how to choose seals and bearings that last.",
    author: "Brian Whiteside",
    date: "September 24, 2025",
    image:
      "https://cdn11.bigcommerce.com/s-twxpu5v/images/stencil/2560w/uploaded_images/best-marine-seals-bearings-for-gearcase-repairs-1-.jpg?t=1758711298",
    body: [
      "A gearcase rebuild succeeds or fails on tolerances. Start with the factory service manual for your exact model, then measure shaft runout, gear backlash and bearing preload before ordering parts.",
      "Use marine-grade seals with stainless garter springs. Cheap seals fail in saltwater within a season. Replace every O-ring and seal you disturb, and lubricate lips with gear lube during assembly.",
      "Pressure and vacuum test the assembled case before refilling. A case that holds 10-12 PSI for ten minutes and 5 inHg of vacuum is ready for the water.",
    ],
  },
  {
    slug: "signs-your-outboard-gearcase-needs-a-rebuild",
    title: "10 Signs Your Outboard Gearcase Needs a Rebuild",
    excerpt:
      "You are out on the water and your outboard starts making a noise you have never heard before. Here is what it means.",
    author: "Brian Whiteside",
    date: "September 20, 2025",
    image:
      "https://cdn11.bigcommerce.com/s-twxpu5v/images/stencil/2560w/uploaded_images/signs-your-outboard-gearcase-needs-a-rebuild-1.jpg?t=1758358888",
    body: [
      "Metal in the gear lube, a whine that follows engine speed, or a prop shaft with visible play all point to internal wear. Catch these early and a rebuild kit is enough; ignore them and you will replace the case.",
      "Milky lubricant means water intrusion. Pressure-test before you assume the worst, then replace the seals and inspect the bearings for pitting.",
      "Clunking on shift indicates a worn clutch dog or forward gear. Continued operation grinds the engagement surfaces and turns a small repair into a complete gearset.",
    ],
  },
  {
    slug: "how-to-winterize-a-2-stroke-outboard-motor",
    title: "How to Winterize a 2-Stroke Outboard Motor (DIY Guide)",
    excerpt:
      "Winterizing a 2-stroke outboard is not the hardest thing you will do this off-season, and every hour invested pays back in spring.",
    author: "Brian Whiteside",
    date: "September 12, 2025",
    image:
      "https://cdn11.bigcommerce.com/s-twxpu5v/images/stencil/2560w/uploaded_images/how-to-winterize-a-2-stroke-outboard-motor-1.jpg?t=1758359105",
    body: [
      "Run the engine on a flush attachment with a fuel stabilizer until it reaches operating temperature, then fog the cylinders through the intake until the engine stalls.",
      "Drain the carburetor bowls, change the gear lube, and grease every zerk fitting. Remove the propeller and inspect the shaft for fishing line.",
      "Store the engine trimmed down so water cannot pool in the gearcase, and disconnect the battery. Charge it monthly through the winter.",
    ],
  },
];

export const faqs = [
  {
    q: "How do I purchase a product from Marine Parts Warehouse?",
    a: "You are always welcome to call and speak with us directly, but for the most efficient, fastest service please place the order online.",
  },
  {
    q: "How fast do the parts ship out?",
    a: "We do our best to ship all remanufactured and new parts out on the same or following business day. We always check with our distributors to make sure the item is in stock. If the item is out of stock, we will contact you immediately and let you decide whether to wait or take a refund. Used parts normally ship within 1-3 days, with some exceptions.",
  },
  {
    q: "What companies do you use for shipping?",
    a: "New and rebuilt parts ship with UPS or FedEx. Used parts that ship from our Kentucky warehouse ship with USPS or UPS depending on your location and the size of the part.",
  },
  {
    q: "Do you ship internationally?",
    a: "Yes, we ship parts internationally. Shipping charges posted on the website are for domestic delivery; additional charges apply for international delivery and we will contact you after your order is placed.",
  },
  {
    q: "What is your return policy?",
    a: "New and remanufactured parts must be in the same condition as when they were shipped and cannot have been installed. Returns incur a 10% restocking fee. Used parts are exchanged first, then refunded if no replacement is available. Used-part returns outside warranty claims within 30 days are subject to a 10% restocking fee.",
  },
  {
    q: "What is the warranty on remanufactured powerheads, lower units and tilt & trim?",
    a: "The remanufacturer offers a one-year limited warranty. If a claim is approved, we issue a return shipping label and the unit is inspected by the remanufacturer. Covered failures are repaired or replaced at no charge.",
  },
  {
    q: "What is the warranty on new aftermarket lower units?",
    a: "New aftermarket (SEI) lower units carry a three-year fault-free warranty. During the first year the manufacturer pays return shipping; during years two and three the customer pays shipping.",
  },
  {
    q: "Do you provide service work?",
    a: "We are not a service center. We sell parts and used outboard motors only.",
  },
  {
    q: "What are your hours of business?",
    a: "We are open 9-4 Central Time, Monday through Friday.",
  },
  {
    q: "What is your address and phone number?",
    a: "Australia warehouse: 1 Barcoo Rd, West Beach SA 5024 — phone and WhatsApp +61 480 806 696. United States warehouse: 33494 OK-51, Wagoner, OK 74467 — phone +1 539 666 1448, WhatsApp +1 918 442 1870.",
  },
];

export const suzukiRanges = [
  {
    name: "2.5–30 HP Portables",
    copy: "Portable four-stroke outboards online for tenders, fishing boats, inflatables and small boats.",
    note: "Online purchase · Nationwide shipping",
    image:
      "https://cdn11.bigcommerce.com/s-twxpu5v/images/stencil/original/image-manager/df40atl-rc-white-diagonal-from2021my.jpg?t=1787944574",
    hp: "2.5–30",
  },
  {
    name: "40–90 HP Mid-Size",
    copy: "Suzuki 40, 50, 60, 75 and 90 HP models for pontoons, fishing boats and mid-size repowers.",
    note: "Controls & rigging · Trade-in options",
    image:
      "https://cdn11.bigcommerce.com/s-twxpu5v/images/stencil/original/image-manager/df75atl-black-diagonal-from2023my.png?t=1789138776",
    hp: "40–90",
  },
  {
    name: "115–200 HP Inline 4",
    copy: "115, 140, 150, 175 and 200 HP Inline 4 options for pontoons, bay boats and repowers.",
    note: "Mechanical & digital control options",
    image:
      "https://cdn11.bigcommerce.com/s-twxpu5v/images/stencil/original/image-manager/df175-transparent.png?t=1789406886",
    hp: "115–200",
  },
  {
    name: "200–300 HP V6",
    copy: "Suzuki 200, 225, 250 and 300 HP V6 engines for larger boats and repower projects.",
    note: "Multiple engine & rigging configurations",
    image:
      "https://cdn11.bigcommerce.com/s-twxpu5v/images/stencil/original/image-manager/df250-yay-qtr.jpg?t=1789498314",
    hp: "200–300",
  },
  {
    name: "300–350 HP Dual Prop",
    copy: "300 and 350 HP Dual Prop options for offshore boats and premium repowers.",
    note: "Dual Prop · Precision Control",
    image:
      "https://cdn11.bigcommerce.com/s-twxpu5v/images/stencil/original/image-manager/df350a-rc-black-diagonal-from2023my.jpg?t=1790101938",
    hp: "300–350",
  },
];

export const suzukiSteps = [
  {
    n: "01",
    title: "Choose Horsepower",
    copy: "Start with your boat's horsepower rating, size, weight and intended use.",
  },
  {
    n: "02",
    title: "Match the Transom",
    copy: "Select the correct shaft length and engine configuration.",
  },
  {
    n: "03",
    title: "Choose Your Rigging",
    copy: "Match controls, steering, gauges and propeller options.",
  },
  {
    n: "04",
    title: "Complete the Setup",
    copy: "Our team reviews the engine and rigging package with you.",
  },
];

export const suzukiFaqs = [
  {
    q: "Can I buy a new Suzuki outboard online?",
    a: "Suzuki portable outboards through 30 HP can be purchased through our online store. Larger Suzuki outboards are handled as dealership-supported repower and installation packages.",
  },
  {
    q: "Do you ship Suzuki outboard motors?",
    a: "We offer nationwide shipping on Suzuki portable outboards through 30 HP. Larger engines are configured through our dealership as repower packages.",
  },
  {
    q: "Which horsepower ranges can I explore?",
    a: "Shop portables from 2.5–30 HP and explore 40–90 HP, 115–200 HP Inline 4, 200–300 HP V6, 300–350 HP Dual Prop and Suzuki Stealth.",
  },
  {
    q: "How do I choose the correct horsepower?",
    a: "Start with your boat manufacturer's horsepower rating, then consider boat size, weight, intended use and current performance.",
  },
  {
    q: "What is the difference between V6 and Dual Prop?",
    a: "Our 200–300 HP V6 section covers single-propeller configurations. The 300–350 HP Dual Prop section covers Suzuki's contra-rotating dual-propeller models.",
  },
  {
    q: "What shaft length do I need?",
    a: "Shaft length must match your transom and engine mounting configuration. Available shaft lengths vary by model.",
  },
  {
    q: "Can I repower from another engine brand?",
    a: "Often, yes. Switching brands may require new controls, gauges, wiring or other rigging components.",
  },
  {
    q: "Do you install Suzuki outboards?",
    a: "Yes. Marine Parts Warehouse provides Suzuki outboard installation and repower services in Scottsville, Kentucky.",
  },
  {
    q: "Can I trade in my current outboard?",
    a: "Yes. Our repower request process can include the details and photos needed to review a possible trade-in.",
  },
];

export type Warehouse = {
  id: string;
  country: string;
  region: string;
  code: string;
  flag: string;
  address: string;
  phone: string;
  phoneHref: string;
  whatsapp: string;
  whatsappHref: string;
  mapUrl: string;
};

/** Scheduled sale banner shown site-wide above the header. */
export const saleBanner = {
  title: "Holiday & New Year Marine Sale is on now!",
  copy: "Discounts applied automatically at checkout on eligible products.",
  /** Same end date as the reference store's scheduled sale. */
  endsAt: 1798947900000,
};

export const whatsappMessage =
  "Hello Outboard Motors & Boat Parts, I'd like some help with a parts enquiry.";

export const whatsappHref = (number: string, message: string = whatsappMessage) =>
  `https://wa.me/${number}?text=${encodeURIComponent(message)}`;

export const warehouses: Warehouse[] = [
  {
    id: "au",
    country: "Australia",
    region: "West Beach, South Australia",
    code: "AU",
    flag: "🇦🇺",
    address: "1 Barcoo Rd, West Beach SA 5024, Australia",
    phone: "+61 480 806 696",
    phoneHref: "tel:+61480806696",
    whatsapp: "+61 480 806 696",
    whatsappHref: whatsappHref("61480806696"),
    mapUrl: "https://maps.google.com/?q=1+Barcoo+Rd,+West+Beach+SA+5024,+Australia",
  },
  {
    id: "us",
    country: "United States",
    region: "Wagoner, Oklahoma",
    code: "US",
    flag: "🇺🇸",
    address: "33494 OK-51, Wagoner, OK 74467, United States",
    phone: "+1 539 666 1448",
    phoneHref: "tel:+15396661448",
    whatsapp: "+1 918 442 1870",
    whatsappHref: whatsappHref("19184421870"),
    mapUrl: "https://maps.google.com/?q=33494+OK-51,+Wagoner,+OK+74467,+United+States",
  },
];

export const storeInfo = {
  name: "Outboard Motors & Boat Parts",
  site: "Outboard Motors & Boat Parts",
  phone: "+1 539 666 1448",
  phoneHref: "tel:+15396661448",
  email: "customerservice@marinepartswarehouse.com",
  address: "120 Cartertown Road, Scottsville, KY 42164",
  hours: "Mon–Fri · 9:00–4:00 CT",
  since: 1970,
  freeShippingThreshold: 149,
};
