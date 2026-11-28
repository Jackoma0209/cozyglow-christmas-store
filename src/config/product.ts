export type CurrencyCode = "gbp" | "usd";

export interface CurrencyMeta {
  code: CurrencyCode;
  symbol: string;
  label: string;
  flag: string;
  warehouseLabel: string;
  courierLabel: string;
  deliveryEta: string;
}

export interface BundleTier {
  id: "single" | "double" | "triple";
  name: string;
  shortLabel: string;
  tagline: string;
  quantity: number;
  priceGbp: number;
  compareAtGbp: number;
  priceUsd: number;
  compareAtUsd: number;
  // NOTE: savings % is never stored here — it is computed per currency
  // from price vs compareAt (see getBundleSavingsPercent below). The
  // old single `savingsPercent` field was wrong for USD: the single
  // unit is $59.95 vs $89.95 = 33%, not the GBP 38%.
  isPopular?: boolean;
  isBestValue?: boolean;
  freeShipping: boolean;
  includes: string[];
}

export interface OrderBumpConfig {
  id: string;
  title: string;
  subtitle: string;
  priceGbp: number;
  compareAtGbp: number;
  priceUsd: number;
  compareAtUsd: number;
  badge: string;
}

export interface PostPurchaseUpsellConfig {
  id: string;
  title: string;
  subtitle: string;
  priceGbp: number;
  compareAtGbp: number;
  priceUsd: number;
  compareAtUsd: number;
  // discountBadge is computed per currency — see
  // getPostPurchaseUpsellDiscountBadge() below.
  bullets: string[];
}

export interface GallerySlide {
  id: string;
  label: string;
  shortTitle: string;
  caption: string;
  badge: string;
  scene: "chimney" | "night" | "cutaway" | "mantel" | "giftbox";
  imageSrc: string;
  videoSrc?: string;
}

export interface AmbianceMode {
  id: "fireplace" | "nightlight" | "aromatherapy";
  name: string;
  shortName: string;
  kelvin: string;
  mistRate: string;
  noiseLevel: string;
  description: string;
  glowGradient: string;
  windowColor: string;
}

export interface HolidayScent {
  id: string;
  name: string;
  notes: string;
  mood: string;
  accentHex: string;
}

export interface ReviewItem {
  id: string;
  author: string;
  location: string;
  rating: number;
  title: string;
  body: string;
  tag: string;
  bundleBought: string;
  sceneCaption: string;
  sceneTone: "mantel" | "bedside" | "secret-santa" | "dining" | "nursery" | "office";
  imageSrc?: string;
  helpfulCount: number;
  dateLabel: string;
}

export interface ComparisonRow {
  feature: string;
  cozyGlow: string;
  candles: string;
  plainHumidifier: string;
  cozyWins: boolean;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyMeta> = {
  gbp: {
    code: "gbp",
    symbol: "£",
    label: "GBP (£)",
    flag: "🇬🇧",
    warehouseLabel: "Tracked Holiday Dispatch",
    courierLabel: "Royal Mail / Evri Tracked Delivery",
    deliveryEta: "8–12 business days",
  },
  usd: {
    code: "usd",
    symbol: "$",
    label: "USD ($)",
    flag: "🇺🇸",
    warehouseLabel: "Tracked Holiday Dispatch",
    courierLabel: "USPS / Tracked Holiday Courier",
    deliveryEta: "8–12 business days",
  },
};

export const STRIPE_STORE_TAG = "cozyglow-christmas-store" as const;
export const STRIPE_SEASON_TAG = "christmas-2026" as const;

export const STRIPE_PRODUCT_IDS = {
  single: "prod_VeZt7zGvfSGT2j",
  double: "prod_VeZti6reBDFi6m",
  triple: "prod_VeZtxB4BbXbWsO",
  orderBump: "prod_VeZtxHiwagrFYn",
} as const;

export const STRIPE_PRICE_IDS: Record<
  BundleTier["id"] | "orderBump",
  Record<CurrencyCode, string>
> = {
  single: {
    gbp: process.env.STRIPE_PRICE_SINGLE_GBP || "price_1UdGkEPVvmLFhcXKPClz7t5I",
    usd: process.env.STRIPE_PRICE_SINGLE_USD || "price_1UdGkIPVvmLFhcXKInV1J729",
  },
  double: {
    gbp: process.env.STRIPE_PRICE_DOUBLE_GBP || "price_1UdGkPPVvmLFhcXKw1eeUAKz",
    usd: process.env.STRIPE_PRICE_DOUBLE_USD || "price_1UdGkSPVvmLFhcXKCn0huRwx",
  },
  triple: {
    gbp: process.env.STRIPE_PRICE_TRIPLE_GBP || "price_1UdGkVPVvmLFhcXKl2Arswpo",
    usd: process.env.STRIPE_PRICE_TRIPLE_USD || "price_1UdGkZPVvmLFhcXKRzizGOce",
  },
  orderBump: {
    gbp: process.env.STRIPE_PRICE_BUMP_GBP || "price_1UehJdPVvmLFhcXKUkHodeEo",
    usd: process.env.STRIPE_PRICE_BUMP_USD || "price_1UehJlPVvmLFhcXKfDbcHel4",
  },
};

export const SHIPPING_CONFIG = {
  standardGbp: 4.95,
  standardUsd: 6.95,
  priorityUpgradeGbp: 4.95,
  priorityUpgradeUsd: 4.95,
  singlePriorityGbp: 7.95,
  singlePriorityUsd: 9.95,
} as const;

export const PRODUCT_CONFIG = {
  brandName: "CozyGlow™",
  productTitle:
    "CozyGlow™ — Nordic Christmas Cottage Aroma Diffuser & Chimney Humidifier",
  shortProductName: "CozyGlow™ Christmas Cottage Diffuser",
  // NOTE: no aggregate rating / review count is published any more.
  // The "4.9/5 from 1,428 verified reviews" claim was unverifiable
  // (only 6 stories are shown, all 5 stars, no external platform).
  // Customer stories are kept in REVIEWS below and labelled as such.
  // TODO (Jack): only re-add an aggregate rating once it comes from
  // real, verifiable orders on a named review platform.
  valueProposition:
    "Cordless snowy winter cottage humidifier that puffs gentle aromatic mist directly out of the chimney while casting a warm fireplace LED glow through frosted cottage windows — zero messy wires.",
  // NOTE: the old urgency bar (a 4h18m42s countdown that reset every
  // day, plus "Guaranteed Pre-Christmas" / "Only 14 cottages left")
  // has been removed. Delivery cut-offs and estimates now live in
  // src/lib/delivery.ts and are computed from the real calendar.
  references: {
    walmartUrl:
      "https://www.walmart.com/ip/Christmas-House-Aroma-Diffuser-USB-Powered-Christmas-Cottage-Humidifier-Chimney-Mist-Effect-Warm-LED-Lights-Snowy-Village-Tabletop-Decoration-Holiday/21213809128",
    vexroanUrl:
      "https://vexroan.com/products/christmas-cottage-mist-diffuser-with-glowing-windows",
    sellTheTrendUrl: "https://www.sellthetrend.com/niche/seasonal",
    supplierUrl: "https://www.aliexpress.com/item/1005013551331144.html",
  },
  specs: {
    tankCapacity: "200ml Reservoir",
    runtime: "6–8 Hours Continuous Chimney Mist",
    noise: "<25dB Whisper-Quiet Ultrasonic",
    power: "Cordless 3× AAA Batteries (Not Included)",
    ledTemp: "2200K Warm Fireplace Glow",
    safety: "Cool Mist • Zero Flame • Auto Shut-Off",
  },
  guaranteeDays: 30,
  supportEmail:
    process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "concierge@cozyglowhome.com",
};

export const BUNDLE_TIERS: BundleTier[] = [
  {
    id: "single",
    name: "Single Unit Offer",
    shortLabel: "1x CozyGlow™ Cottage",
    tagline: "Perfect for your bedside table or desk",
    quantity: 1,
    priceGbp: 39.95,
    compareAtGbp: 64.95,
    priceUsd: 59.95,
    compareAtUsd: 89.95,
    freeShipping: false,
    includes: [
      "1x CozyGlow™ Nordic Cottage Diffuser (Red-Roof Edition)",
      "100% Cordless Design (3× AAA Batteries — Zero Messy Cords)",
      "Tracked Holiday Delivery (8–12 Business Days)",
    ],
  },
  {
    id: "double",
    name: '"Gift One, Keep One" 2x Cottage Bundle',
    shortLabel: "2x Cottages (Save 50%)",
    tagline: "Keep one on your mantel & gift one ready-to-wrap",
    quantity: 2,
    priceGbp: 64.95,
    compareAtGbp: 129.9,
    priceUsd: 89.95,
    compareAtUsd: 179.9,
    isPopular: true,
    freeShipping: true,
    includes: [
      "2x CozyGlow™ Nordic Cottage Diffusers (Red-Roof Edition)",
      "100% Cordless Placement Anywhere in Your Home",
      "FREE Tracked Holiday Shipping",
    ],
  },
  {
    id: "triple",
    name: '"Full Winter Village" 3x Cottage Collector Set',
    shortLabel: "3x Unique Cottage Styles",
    tagline: "All 3 collector styles: Red-Roof Cottage, Holly Manor & Snowy Bough",
    quantity: 3,
    priceGbp: 84.95,
    compareAtGbp: 194.85,
    priceUsd: 119.95,
    compareAtUsd: 269.85,
    isBestValue: true,
    freeShipping: true,
    includes: [
      "3x CozyGlow™ Diffusers (Red-Roof, Holly Manor & Snowy Bough)",
      "100% Cordless Mantel Village — Zero Trailing Wires",
      "FREE Tracked Holiday Shipping",
    ],
  },
];

export const ORDER_BUMP: OrderBumpConfig = {
  id: "priority-breakage-protection",
  title:
    "Priority Holiday Queue + 100% Transit Breakage & Loss Protection",
  subtitle:
    "Priority dispatch handling plus instant free replacement if your resin cottage is ever damaged or lost in transit.",
  priceGbp: 4.95,
  compareAtGbp: 12.95,
  priceUsd: 6.95,
  compareAtUsd: 16.95,
  badge: "RECOMMENDED PROTECTION",
};

export const POST_PURCHASE_UPSELL: PostPurchaseUpsellConfig = {
  id: "vip-extra-cottage",
  title:
    "VIP Priority Add-On: 1x Extra CozyGlow™ Christmas Cottage",
  subtitle:
    "Add a spare cordless cottage for a last-minute Secret Santa or bedroom upgrade at our lowest VIP rate.",
  priceGbp: 29.95,
  compareAtGbp: 64.95,
  priceUsd: 39.95,
  compareAtUsd: 89.95,
  // NOTE: the discount % is computed per currency, not stored here.
  // GBP is 29.95 vs 64.95 = 54%; USD is 39.95 vs 89.95 = 56%.
  // See getPostPurchaseUpsellDiscountBadge() below.
  bullets: [
    "1x Additional CozyGlow™ Nordic Cottage Diffuser",
    "100% Cordless 3× AAA design — place anywhere with zero wires",
    "FREE Tracked Holiday Shipping included",
  ],
};

export const GALLERY_SLIDES: GallerySlide[] = [
  {
    id: "chimney-mist",
    label: "01",
    shortTitle: "Chimney Mist, Up Close",
    caption:
      "Cool micro-mist curls gently out of the snow-dusted brick chimney for 6–8 hours. Photo — real video coming soon.",
    badge: "Photo — Video Coming Soon",
    scene: "chimney",
    imageSrc: "/images/products/01-chimney-mist-hero.jpg",
  },
  {
    id: "night-glow",
    label: "02",
    shortTitle: "Warm LED Nighttime Glow",
    caption:
      "2200K flicker-free hearth LEDs illuminate frosted timber windows without blinding blue light.",
    badge: "2200K Amber Hearth",
    scene: "night",
    imageSrc: "/images/products/02-warm-window-glow.jpg",
  },
  {
    id: "oil-cutaway",
    label: "03",
    shortTitle: "Essential Oil Fill Cutaway",
    caption:
      "Lift the snowy roof to access the 200ml ultrasonic tank — add 200ml water and 3–4 festive drops.",
    badge: "200ml Lift-Roof Tank",
    scene: "cutaway",
    imageSrc: "/images/products/03-essential-oil-fill.jpg",
  },
  {
    id: "mantel-village",
    label: "04",
    shortTitle: "Mantelpiece Village Setup",
    caption:
      "Pair 2 or 3 cottages across your fireplace mantel, bookshelf, or dining centerpiece.",
    badge: "Village Centerpiece",
    scene: "mantel",
    imageSrc: "/images/products/04-mantel-village-setup.jpg",
  },
  {
    id: "gift-box",
    label: "05",
    shortTitle: "Gift Box Packaging",
    caption:
      "Arrives in protective Nordic keepsake packaging ready for under the tree or Secret Santa.",
    badge: "Gift-Ready Box",
    scene: "giftbox",
    imageSrc: "/images/products/05-gift-box-unboxing.jpg",
  },
];

export const AMBIANCE_MODES: AmbianceMode[] = [
  {
    id: "fireplace",
    name: "Warm Amber Fireplace Mode",
    shortName: "Warm Amber Fireplace",
    kelvin: "2200K Hearth Glow",
    mistRate: "Steady Chimney Plume (28ml/hr)",
    noiseLevel: "22 dB Whisper-Quiet",
    description:
      "Golden embers pulse softly behind frosted cottage panes while aromatic pine and cinnamon mist drifts upward — recreating a snowy Alpine log cabin on winter evenings.",
    glowGradient: "from-amber-500/35 via-orange-500/20 to-pine-950",
    windowColor: "#FBBF24",
  },
  {
    id: "nightlight",
    name: "Snowy Nightlight Mode",
    shortName: "Snowy Nightlight",
    kelvin: "1800K Dimmed Candlelight",
    mistRate: "Gentle Sleep Mist (18ml/hr)",
    noiseLevel: "<20 dB Nursery Silent",
    description:
      "Low-lumen amber nightlight soothes dry winter radiator air overnight without disrupting melatonin, automatically powering off the moment the 200ml tank runs dry.",
    glowGradient: "from-sky-400/20 via-amber-400/15 to-pine-950",
    windowColor: "#FDE68A",
  },
  {
    id: "aromatherapy",
    name: "Aromatherapy Mist Mode",
    shortName: "Aromatherapy Mist",
    kelvin: "2700K Soft Frosted Glow",
    mistRate: "High-Output Chimney Puff (35ml/hr)",
    noiseLevel: "24 dB Ultrasonic Flow",
    description:
      "Boosted 2.4MHz ultrasonic dispersion carries festive essential oil molecules across living rooms up to 280 sq ft while counteracting stuffy central heating.",
    glowGradient: "from-emerald-400/25 via-amber-400/20 to-pine-950",
    windowColor: "#FCD34D",
  },
];

export const HOLIDAY_SCENTS: HolidayScent[] = [
  {
    id: "cinnamon-bark",
    name: "Cinnamon Bark",
    notes: "Ceylon cinnamon • Warm nutmeg • Hearth embers",
    mood: "Spiced Kitchen Welcome",
    accentHex: "#D97706",
  },
  {
    id: "pine-needle",
    name: "Pine Needle",
    notes: "Nordic Scots pine • Frosted cedar • Fresh fir",
    mood: "Real Tree Forest Aroma",
    accentHex: "#15803D",
  },
  {
    id: "spiced-clove",
    name: "Spiced Clove",
    notes: "Mulled orange peel • Whole clove • Star anise",
    mood: "Christmas Market Mulled Wine",
    accentHex: "#B91C1C",
  },
  {
    id: "roasted-chestnut",
    name: "Roasted Chestnut",
    notes: "Toasted chestnut • Brown sugar • Smoked oak",
    mood: "Fireside Evening",
    accentHex: "#92400E",
  },
  {
    id: "peppermint-frost",
    name: "Peppermint Frost",
    notes: "Crisp candy cane • Alpine eucalyptus • Winter air",
    mood: "Clear Sinuses & Refresh",
    accentHex: "#0EA5E9",
  },
  {
    id: "vanilla-fireside",
    name: "Vanilla Fireside",
    notes: "Madagascar vanilla bean • Cashmere woods • Amber",
    mood: "Soft Bedtime Calm",
    accentHex: "#F59E0B",
  },
];

export const REVIEWS: ReviewItem[] = [
  {
    id: "rev-1",
    author: "Charlotte W.",
    location: "Manchester, UK",
    rating: 5,
    title: "Stopped my living room feeling like a radiator desert",
    body: "We have an artificial tree and dry central heating, so the room never quite smelled or felt like Christmas. Watching actual scented mist curl out of the little brick chimney every evening is honestly mesmerizing — every guest asks where we bought it.",
    tag: "Living Room Mantel",
    bundleBought: "2x Cottage Bundle",
    sceneCaption: "Flickering next to our garland & stockings",
    sceneTone: "mantel",
    imageSrc: "/images/products/01-chimney-mist-hero.jpg",
    helpfulCount: 94,
    dateLabel: "2 days ago",
  },
  {
    id: "rev-2",
    author: "Hannah M.",
    location: "Austin, TX",
    rating: 5,
    title: "Won our family Secret Santa by a landslide",
    body: "Grabbed the Gift One, Keep One bundle so my sister could have one too. The frosted windows cast such a cozy amber glow on her bedside table, and she uses Peppermint Frost every night without worrying about leaving a candle burning.",
    tag: "Secret Santa Hit",
    bundleBought: "2x Cottage Bundle",
    sceneCaption: "Unboxed at our holiday gift swap",
    sceneTone: "secret-santa",
    imageSrc: "/images/products/05-gift-box-unboxing.jpg",
    helpfulCount: 78,
    dateLabel: "4 days ago",
  },
  {
    id: "rev-3",
    author: "Oliver & Priya K.",
    location: "Surrey, UK",
    rating: 5,
    title: "Kid & dog proof — zero heat, totally silent",
    body: "With a toddler and a golden retriever, real pillar candles on low shelves were out of the question. CozyGlow gives us the exact fireplace glow and cinnamon scent with cool ultrasonic mist and auto shut-off when the 200ml tank empties.",
    tag: "Bedside & Family Safe",
    bundleBought: "3x Winter Village Bundle",
    sceneCaption: "Running quietly on our oak console table",
    sceneTone: "nursery",
    imageSrc: "/images/products/review-scale-hands.jpg",
    helpfulCount: 61,
    dateLabel: "5 days ago",
  },
  {
    id: "rev-4",
    author: "Megan T.",
    location: "Denver, CO",
    rating: 5,
    title: "Set up all 3 cottages as an animated village centerpiece",
    body: "Seeing three chimneys puffing pine-scented mist simultaneously down our dining table looks straight out of a storybook. Because they're completely cordless, there's zero messy wires trailing down the runner and they run all evening.",
    tag: "Full Village Setup",
    bundleBought: "3x Winter Village Bundle",
    sceneCaption: "Three cottages puffing together at dinner",
    sceneTone: "dining",
    imageSrc: "/images/products/04-mantel-village-setup.jpg",
    helpfulCount: 53,
    dateLabel: "1 week ago",
  },
  {
    id: "rev-5",
    author: "Daniel R.",
    location: "Bristol, UK",
    rating: 5,
    title: "Way nicer than clinical plastic bedroom humidifiers",
    body: "Used to wake up with a dry throat from winter heating, but ugly white cylinder humidifiers ruined our bedroom vibe. This looks like a proper Scandinavian ornament during the day and becomes a warm mini hearth at night.",
    tag: "Bedside Table",
    bundleBought: "1x Single Unit + Breakage Protection",
    sceneCaption: "Bedside nightlight + eucalyptus mist",
    sceneTone: "bedside",
    imageSrc: "/images/products/02-warm-window-glow.jpg",
    helpfulCount: 47,
    dateLabel: "1 week ago",
  },
  {
    id: "rev-6",
    author: "Rachel S.",
    location: "Chicago, IL",
    rating: 5,
    title: "Arrived cleanly packed and ready to gift",
    body: "Tracked delivery landed right on schedule. Added a few drops of our own pine needle oil and it smells authentically like a fresh Douglas fir rather than synthetic air freshener. Already ordering another pair for my mum.",
    tag: "Fast Holiday Delivery",
    bundleBought: "2x Cottage Bundle",
    sceneCaption: "Desk setup for winter WFH mornings",
    sceneTone: "office",
    imageSrc: "/images/products/review-kitchen-counter.jpg",
    helpfulCount: 39,
    dateLabel: "2 weeks ago",
  },
];

export const COMPARISON_ROWS: ComparisonRow[] = [
  {
    feature: "Real Chimney Smoke/Mist Visual Effect",
    cozyGlow: "Yes — Hypnotic cool aromatic chimney plume",
    candles: "No — Soots up walls & ceilings",
    plainHumidifier: "No — Generic plastic spout",
    cozyWins: true,
  },
  {
    feature: "Zero Fire Hazard (Kid & Pet Safe)",
    cozyGlow: "100% Cool Ultrasonic Mist + Auto Shut-Off",
    candles: "Open flame & hot melted wax risk",
    plainHumidifier: "Safe, but zero warmth or charm",
    cozyWins: true,
  },
  {
    feature: "Combats Dry Winter Radiator Air",
    cozyGlow: "Yes — 200ml tank humidifies 6–8 hrs (<25dB)",
    candles: "No — Actually dries & pollutes air",
    plainHumidifier: "Yes — Functional but clinical",
    cozyWins: true,
  },
  {
    feature: "Reusable Year After Year",
    cozyGlow: "Built for every Christmas season (100% Cordless)",
    candles: "Burns out in ~20 hours (£30+ wasted)",
    plainHumidifier: "Gets hidden in a cupboard by guests",
    cozyWins: true,
  },
  {
    feature: "Warm Festive Window Illumination",
    cozyGlow: "2200K Warm Fireplace LED through frosted panes",
    candles: "Flickers unevenly & dies down",
    plainHumidifier: "Harsh blue/white LED indicator",
    cozyWins: true,
  },
];

export const FAQS: FaqItem[] = [
  {
    question: "How is CozyGlow™ powered — are there any messy cords?",
    answer:
      "CozyGlow™ is 100% cordless and powered by 3× AAA batteries (not included), so you can place it anywhere on a fireplace mantel, dining centerpiece, bookshelf, or nightstand with zero unsightly wires.",
  },
  {
    question: "How large is the water tank and how long does the chimney mist last?",
    answer:
      "Beneath the lift-off snowy roof sits a generous 200ml ultrasonic water reservoir. One fill delivers 6 to 8 hours of continuous aromatic chimney mist (or up to 10 hours in intermittent sleep mist mode) before the built-in water-level sensor triggers automatic shut-off.",
  },
  {
    question: "Is it safe around children, cats, dogs, and wooden mantels?",
    answer:
      "Yes — 100%. Unlike paraffin candles or heated wax warmers, CozyGlow™ uses cool-touch 2.4MHz ultrasonic vibration. There is zero flame, zero hot surface, and zero soot or damp condensation on wooden shelves, plus automatic shut-off when water runs low.",
  },
  {
    question: "Can I use my own essential oils or just plain water?",
    answer:
      "Both! Run plain water for gentle winter mist, or add 3–5 drops of your favourite standard water-soluble essential oils (pine, cinnamon, peppermint, or vanilla — oils sold separately) directly into the tank.",
  },
  {
    question: "How fast is shipping and what if I want to return it?",
    answer:
      "All orders ship with full online tracking and arrive in 8–12 business days with standard delivery, or 6–10 business days with Priority dispatch. We do not guarantee a Christmas delivery date: order by Wed 9 Dec 2026 for standard delivery before Christmas, or by Thu 10 Dec 2026 with Priority dispatch. Orders placed after those dates may arrive after Christmas. The estimated arrival window for an order placed today is shown at the top of the page and in the buy box. Every order is backed by our 30-Day Money-Back Holiday Guarantee.",
  },
  {
    question: "What will I need to use it on Christmas Day?",
    answer:
      "You will need 3× AAA batteries (not included), clean water for the 200ml tank, and — if you want scented mist — water-soluble essential oil (sold separately). The cottage itself, with its cordless design and warm LED glow, works with plain water alone.",
  },
];

export function formatMoney(amount: number, currency: CurrencyCode): string {
  const symbol = CURRENCIES[currency].symbol;
  return `${symbol}${amount.toFixed(2)}`;
}

export function getBundlePricing(
  bundle: BundleTier,
  currency: CurrencyCode
): { price: number; compareAt: number; perUnit: number } {
  const price = currency === "gbp" ? bundle.priceGbp : bundle.priceUsd;
  const compareAt =
    currency === "gbp" ? bundle.compareAtGbp : bundle.compareAtUsd;
  return {
    price,
    compareAt,
    perUnit: Number((price / bundle.quantity).toFixed(2)),
  };
}

/**
 * Savings % is always computed from price vs compareAt for the
 * currency being shown — never hardcoded. Verified 28 Nov 2026:
 * single GBP 39.95/64.95 = 38%, single USD 59.95/89.95 = 33%;
 * double 50% in both currencies; triple 56% in both currencies;
 * order bump GBP 62% / USD 59%; post-purchase upsell GBP 54% / USD 56%.
 */
export function getSavingsPercent(price: number, compareAt: number): number {
  if (compareAt <= 0 || price >= compareAt) return 0;
  return Math.round((1 - price / compareAt) * 100);
}

export function getBundleSavingsPercent(
  bundle: BundleTier,
  currency: CurrencyCode
): number {
  const { price, compareAt } = getBundlePricing(bundle, currency);
  return getSavingsPercent(price, compareAt);
}

export function getBundleBadge(
  bundle: BundleTier,
  currency: CurrencyCode
): string {
  const pct = getBundleSavingsPercent(bundle, currency);
  if (bundle.isPopular) return `MOST POPULAR • SAVE ${pct}%`;
  if (bundle.isBestValue) return `BEST VALUE • SAVE ${pct}%`;
  return `Save ${pct}%`;
}

export function getMaxBundleSavingsPercent(
  currency: CurrencyCode
): number {
  return Math.max(
    ...BUNDLE_TIERS.map((tier) => getBundleSavingsPercent(tier, currency))
  );
}

export function getOrderBumpSavingsPercent(
  currency: CurrencyCode
): number {
  const { price, compareAt } = getOrderBumpPrice(currency);
  return getSavingsPercent(price, compareAt);
}

export function getPostPurchaseUpsellSavingsPercent(
  currency: CurrencyCode
): number {
  const price =
    currency === "gbp"
      ? POST_PURCHASE_UPSELL.priceGbp
      : POST_PURCHASE_UPSELL.priceUsd;
  const compareAt =
    currency === "gbp"
      ? POST_PURCHASE_UPSELL.compareAtGbp
      : POST_PURCHASE_UPSELL.compareAtUsd;
  return getSavingsPercent(price, compareAt);
}

export function getPostPurchaseUpsellDiscountBadge(
  currency: CurrencyCode
): string {
  return `${getPostPurchaseUpsellSavingsPercent(currency)}% POST-CHECKOUT VIP SAVINGS`;
}

export function getOrderBumpPrice(currency: CurrencyCode): {
  price: number;
  compareAt: number;
} {
  return {
    price: currency === "gbp" ? ORDER_BUMP.priceGbp : ORDER_BUMP.priceUsd,
    compareAt:
      currency === "gbp" ? ORDER_BUMP.compareAtGbp : ORDER_BUMP.compareAtUsd,
  };
}

export function getStandardShippingFee(
  bundle: BundleTier,
  currency: CurrencyCode
): number {
  if (bundle.freeShipping) return 0;
  return currency === "gbp"
    ? SHIPPING_CONFIG.standardGbp
    : SHIPPING_CONFIG.standardUsd;
}

export function getOrderReferenceFromSessionId(
  sessionId?: string | null
): string {
  if (sessionId && sessionId.length > 6) {
    return `#CG-${sessionId.slice(-5).toUpperCase()}`;
  }
  return "#CG-84920";
}
