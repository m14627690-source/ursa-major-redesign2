/**
 * Product scraper — fetches all products from the Ursa Major Shopify store
 * using the Shopify /products.json endpoint (returns the full catalog),
 * then categorizes each product by its product_type and filter tags.
 *
 * Strategy:
 *  1. Page through /products.json (250 per page) to get every product
 *  2. Classify each product into a category + subcategory using rules
 *     derived from the store's product_type and filter__* tags
 *  3. Skip hidden/system products (samples, shipping protection, gift-with-purchase)
 *
 * Development-only tool — not used in production.
 */

import {
  logInfo,
  logSuccess,
  logWarn,
  logError,
  logSection,
  logProgress,
  slugify,
  withRetry,
  DuplicateDetector,
  type RawProduct,
  RateLimiter,
  DATA_DIR,
} from "./utils";

const BASE_URL = "https://www.ursamajorvt.com";

// ─── Shopify JSON Response Types ────────────────────────────────────────────

interface ShopifyImage {
  id: number;
  src: string;
  alt: string | null;
  position: number;
  variant_ids: number[];
  width: number;
  height: number;
}

interface ShopifyVariant {
  id: number;
  title: string;
  price: string;
  compare_at_price: string | null;
  available: boolean;
  sku: string | null;
  weight: number;
  weight_unit: string;
  image_id: number | null;
}

interface ShopifyProduct {
  id: number;
  title: string;
  handle: string;
  body_html: string;
  vendor: string;
  product_type: string;
  tags: string[];
  published_at: string | null;
  created_at: string;
  updated_at: string;
  variants: ShopifyVariant[];
  images: ShopifyImage[];
  image: ShopifyImage | null;
  options: unknown[];
}

interface ShopifyProductsResponse {
  products: ShopifyProduct[];
}

// ─── Fetch Helpers ──────────────────────────────────────────────────────────

const limiter = new RateLimiter(4, 8); // 4 concurrent, 8/sec

async function fetchAllProducts(): Promise<ShopifyProduct[]> {
  const all: ShopifyProduct[] = [];
  let page = 1;
  let seenIds = new Set<number>();

  // Shopify caps /products.json at 250/page; loop until a page is short
  // (or empty) to capture the full catalog.
  for (;;) {
    const url = `${BASE_URL}/products.json?limit=250&page=${page}`;

    const data = await withRetry(
      async () => {
        const res = await limiter.schedule(() => fetch(url));
        if (!res.ok) {
          throw new Error(`HTTP ${res.status} for products.json page ${page}`);
        }
        return (await res.json()) as ShopifyProductsResponse;
      },
      3,
      2000,
      `products-page-${page}`
    );

    if (data.products.length === 0) break;

    // Guard against Shopify repeating the same page (defensive)
    const newOnes = data.products.filter((p) => !seenIds.has(p.id));
    if (newOnes.length === 0 && page > 1) break;

    for (const p of data.products) seenIds.add(p.id);
    all.push(...data.products);
    logInfo(`Page ${page}: ${data.products.length} products (total: ${all.length})`);

    if (data.products.length < 250) break;
    page++;
  }

  return all;
}

// ─── Categorization Rules ───────────────────────────────────────────────────
//
// Derived from inspecting the actual product_type and filter__* tag values
// used by ursamajorvt.com. Each rule tries the most specific signal first.

type Category = "face" | "body-hair" | "extras";

interface SubcategoryRule {
  subcategory: string;
  // tags that mark this subcategory (case-insensitive, match on substring)
  tagContains: string[];
}

const FACE_SUBCATEGORIES: SubcategoryRule[] = [
  { subcategory: "moisturizers", tagContains: ["filter__moisturizer"] },
  { subcategory: "cleansers-toners", tagContains: ["filter__cleanse"] },
  { subcategory: "eye", tagContains: ["filter__eye"] },
  { subcategory: "serums", tagContains: ["filter__serums"] },
  { subcategory: "spf", tagContains: ["filter__spf"] },
  { subcategory: "treatments", tagContains: ["filter__treatments"] },
];

const BODY_SUBCATEGORIES: SubcategoryRule[] = [
  { subcategory: "body-care", tagContains: ["filter__body care"] },
  { subcategory: "deodorant", tagContains: ["filter__deodorant"] },
  { subcategory: "hair-care", tagContains: ["filter__hair care"] },
  { subcategory: "hand-care", tagContains: ["filter__hand care"] },
];

// Products whose product_type or tags indicate they should be excluded
// entirely (samples, gift-with-purchase, system items, shipping protection).
// Products whose product_type or tags indicate they should be excluded
// entirely (samples, gift-with-purchase, system items, shipping protection,
// and bundle *components* — the line-item representations of bundle contents,
// not the bundles themselves).
const EXCLUDE_TAG_PATTERNS = [
  "algolia-ignore", // hidden from store search
  "bundle-item", // bundle component line-item, not a standalone product
  "notvalidalone", // gift-with-purchase, can't be bought solo
  "gwp", // gift with purchase
  "Carbon Offset",
  "Green Shipping Protection",
  "Shipping Protection",
  "smart-cart-hide-qty",
  "nogwp",
];

const EXCLUDE_PRODUCT_TYPES = ["Shipping Protection", "Sample"];

interface CategorizationResult {
  category: Category;
  subcategory: string;
  exclude: boolean;
}

function classifyProduct(sp: ShopifyProduct): CategorizationResult {
  const type = (sp.product_type || "").trim();
  const tags = (sp.tags || []).map((t) => t.toLowerCase());

  // ── Exclude system/hidden products ──
  if (EXCLUDE_PRODUCT_TYPES.includes(type)) {
    return { category: "extras", subcategory: "", exclude: true };
  }
  for (const pattern of EXCLUDE_TAG_PATTERNS) {
    if (tags.includes(pattern.toLowerCase())) {
      return { category: "extras", subcategory: "", exclude: true };
    }
  }

  // ── Gift Cards ──
  if (type === "Gift Cards" || tags.includes("digital")) {
    return { category: "extras", subcategory: "gift-cards", exclude: false };
  }

  // ── Travel Essentials ──
  if (type === "Travel Essentials") {
    // Map travel product to its parent category by inferring from tags
    const sub = findSubcategory(tags, FACE_SUBCATEGORIES) ||
      findSubcategory(tags, BODY_SUBCATEGORIES);
    if (sub) {
      const cat: Category = FACE_SUBCATEGORIES.some((r) => r.subcategory === sub)
        ? "face"
        : "body-hair";
      return { category: cat, subcategory: sub, exclude: false };
    }
    return { category: "extras", subcategory: "travel-essentials", exclude: false };
  }

  // ── Lifestyle goods ──
  if (type === "Lifestyle") {
    return { category: "extras", subcategory: "goods", exclude: false };
  }

  // ── Face products ──
  if (type === "Face") {
    const sub =
      findSubcategory(tags, FACE_SUBCATEGORIES) || "treatments";
    return { category: "face", subcategory: sub, exclude: false };
  }

  // ── Hair & Body products ──
  if (type === "Hair & Body") {
    const sub =
      findSubcategory(tags, BODY_SUBCATEGORIES) || "body-care";
    return { category: "body-hair", subcategory: sub, exclude: false };
  }

  // ── Bundles — classify by what's in the bundle via tags ──
  if (type === "Bundle & Save" || type === "Bundles") {
    // Bundles that include face filters go to face, body filters to body-hair
    const hasFace = FACE_SUBCATEGORIES.some((r) =>
      r.tagContains.some((t) => tags.includes(t.toLowerCase()))
    );
    const hasBody = BODY_SUBCATEGORIES.some((r) =>
      r.tagContains.some((t) => tags.includes(t.toLowerCase()))
    );
    if (hasFace && !hasBody) {
      return { category: "face", subcategory: "treatments", exclude: false };
    }
    if (hasBody && !hasFace) {
      return { category: "body-hair", subcategory: "body-care", exclude: false };
    }
    // Mixed or unclassifiable bundles → extras
    return { category: "extras", subcategory: "goods", exclude: false };
  }

  // ── Fallback: try tags alone ──
  const faceSub = findSubcategory(tags, FACE_SUBCATEGORIES);
  if (faceSub) return { category: "face", subcategory: faceSub, exclude: false };
  const bodySub = findSubcategory(tags, BODY_SUBCATEGORIES);
  if (bodySub) return { category: "body-hair", subcategory: bodySub, exclude: false };

  // Unknown type → extras as a safety net
  return { category: "extras", subcategory: "goods", exclude: false };
}

function findSubcategory(
  tagsLower: string[],
  rules: SubcategoryRule[]
): string | null {
  for (const rule of rules) {
    if (rule.tagContains.some((t) => tagsLower.includes(t.toLowerCase()))) {
      return rule.subcategory;
    }
  }
  return null;
}

// ─── Product Mapping ────────────────────────────────────────────────────────

function stripHtml(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<\/li>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&rsquo;|&#39;|&apos;/g, "'")
    .replace(/&ldquo;|&rdquo;|&quot;/g, '"')
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function mapShopifyToRawProduct(
  sp: ShopifyProduct,
  category: Category,
  subcategory: string
): RawProduct {
  const price =
    sp.variants.length > 0
      ? parseFloat(sp.variants[0].price) || 0
      : 0;

  const images = sp.images
    .slice()
    .sort((a, b) => a.position - b.position)
    .map((img) => img.src);

  return {
    name: sp.title.trim(),
    slug: slugify(sp.title),
    handle: sp.handle,
    description: stripHtml(sp.body_html || ""),
    price,
    category,
    subcategory,
    images,
    vendor: sp.vendor,
    productType: sp.product_type,
    tags: sp.tags || [],
    bodyHtml: sp.body_html,
  };
}

// ─── Main Import Logic ──────────────────────────────────────────────────────

export async function importProducts(): Promise<{
  products: RawProduct[];
  failed: string[];
  stats: {
    totalProductsFetched: number;
    uniqueProducts: number;
    excluded: number;
    duplicatesSkipped: number;
  };
}> {
  logSection("PHASE 1: Fetching Products from Shopify");

  // Step 1: Fetch the full catalog via /products.json
  logInfo("Fetching full product catalog from /products.json…");
  const shopifyProducts = await fetchAllProducts();
  logSuccess(`Fetched ${shopifyProducts.length} total products from store`);

  // Step 2: Classify, filter, and dedupe
  const dedup = new DuplicateDetector();
  const products: RawProduct[] = [];
  const failed: string[] = [];
  let excludedCount = 0;

  for (let i = 0; i < shopifyProducts.length; i++) {
    const sp = shopifyProducts[i];
    logProgress(i + 1, shopifyProducts.length, sp.title.slice(0, 40));

    try {
      const result = classifyProduct(sp);

      if (result.exclude) {
        excludedCount++;
        continue;
      }

      // Skip products with no images (we can't display them)
      if (!sp.images || sp.images.length === 0) {
        excludedCount++;
        logWarn(`No images, skipping: ${sp.title}`);
        continue;
      }

      const raw = mapShopifyToRawProduct(sp, result.category, result.subcategory);

      if (dedup.isDuplicate(raw.slug, raw.name)) {
        logWarn(`Duplicate skipped: ${raw.name} (${raw.slug})`);
        continue;
      }

      products.push(raw);
      dedup.register(raw.slug, raw.name);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      failed.push(`${sp.handle}: ${msg}`);
      logError(`Failed to process "${sp.title}": ${msg}`);
    }
  }

  console.log("");
  logSuccess(`Import complete: ${products.length} unique products`);
  logInfo(`Total fetched: ${shopifyProducts.length}`);
  logInfo(`Excluded (samples/system/hidden): ${excludedCount}`);

  return {
    products,
    failed,
    stats: {
      totalProductsFetched: shopifyProducts.length,
      uniqueProducts: products.length,
      excluded: excludedCount,
      duplicatesSkipped: shopifyProducts.length - excludedCount - products.length,
    },
  };
}

// ─── CLI Entry Point ─────────────────────────────────────────────────────────

async function main() {
  const result = await importProducts();

  const fs = await import("fs/promises");
  const path = await import("path");
  await fs.mkdir(DATA_DIR, { recursive: true });

  const rawPath = path.join(DATA_DIR, "_raw-products.json");
  await fs.writeFile(rawPath, JSON.stringify(result.products, null, 2));
  logInfo(`Raw products saved to ${rawPath}`);

  if (result.failed.length > 0) {
    logWarn(`Failed items (${result.failed.length}):`);
    result.failed.forEach((f) => logError(`  - ${f}`));
  }

  console.log("");
  console.log("Run download-images.ts next to download product images.");
}

// Only run CLI entry point when executed directly (not imported by run.ts)
if (process.argv[1]?.includes("import-products")) {
  main().catch((err) => {
    logError(`Fatal: ${err.message}`);
    process.exit(1);
  });
}
