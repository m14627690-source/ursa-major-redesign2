/**
 * JSON generator for the Ursa Major product import tool.
 *
 * Reads the raw product data (with local image paths) and generates:
 *   - /data/products.json    — array of Product objects matching the TS type
 *   - /data/categories.json  — category/subcategory structure with counts
 *
 * Development-only tool — not used in production.
 */

import fs from "fs/promises";
import path from "path";
import {
  logInfo,
  logSuccess,
  logWarn,
  logError,
  logSection,
  validateProduct,
  generateId,
  PRODUCTS_JSON,
  CATEGORIES_JSON,
  DATA_DIR,
  type RawProduct,
  CATEGORY_COLLECTIONS,
} from "./utils";

// ─── Types ──────────────────────────────────────────────────────────────────

interface Product {
  id: string;
  slug: string;
  name: string;
  description: string;
  price: number;
  category: "face" | "body-hair" | "extras";
  subcategory: string;
  images: string[];
  videos?: string[];
  ingredients?: string[];
  benefits?: string[];
  isBestSeller: boolean;
  isFeatured: boolean;
  environment?: {
    background: string;
    lighting: string;
    particles: string;
  };
}

interface Category {
  name: string;
  slug: string;
  subcategories: Subcategory[];
}

interface Subcategory {
  name: string;
  slug: string;
  productCount: number;
}

// ─── Product Conversion ─────────────────────────────────────────────────────

function rawToProduct(raw: RawProduct): Product {
  return {
    id: generateId(),
    slug: raw.slug,
    name: raw.name,
    description: raw.description,
    price: raw.price,
    category: raw.category,
    subcategory: raw.subcategory,
    images: raw.images,
    videos: [],
    ingredients: extractIngredients(raw.bodyHtml || raw.description),
    benefits: extractBenefits(raw.tags || []),
    isBestSeller: detectBestSeller(raw.tags || []),
    isFeatured: detectFeatured(raw.tags || [], raw),
    environment: {
      background: "#FFFFFF",
      lighting: "#FFFFFF",
      particles: "default",
    },
  };
}

function extractIngredients(htmlOrText: string): string[] {
  // Shopify stores ingredients as part of body_html, often in a section
  const ingredientsMatch = htmlOrText.match(
    /(?:ingredients|what['']?s in it)[:\s]*([\s\S]*?)(?:<\/div>|<\/p>|<h|Directions|$)/i
  );
  if (!ingredientsMatch) return [];

  const raw = ingredientsMatch[1]
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  // Split by common separators: commas, semicolons, periods, bullet markers
  const items = raw
    .split(/[,;.]/)
    .map((s) => s.trim().replace(/^[-•*·]\s*/, ""))
    .filter((s) => s.length > 2 && s.length < 100);

  return items.length > 0 ? items : [];
}

function extractBenefits(tags: string[]): string[] {
  const benefitKeywords = [
    "hydrating",
    "brightening",
    "anti-aging",
    "soothing",
    "exfoliating",
    "cleansing",
    "moisturizing",
    "protecting",
    "nourishing",
    "firming",
    "smoothing",
    "calming",
    "renewing",
    "repairing",
    "restoring",
  ];

  return benefitKeywords.filter((kw) =>
    tags.some((tag) => tag.toLowerCase().includes(kw))
  );
}

function isTagged(tags: string[], keyword: string): boolean {
  return tags.some(
    (tag) =>
      tag.toLowerCase().replace(/[_-\s]+/g, " ") ===
      keyword.toLowerCase().replace(/[_-\s]+/g, " ")
  );
}

/**
 * Best-seller detection — matches the actual Shopify tag patterns used by
 * ursamajorvt.com:
 *   - `badgeSL__Best Seller` (shop-the-look badge)
 *   - `filtersubscribe__bestsellers`
 *   - `filter_looking_for__bestsellers`
 */
function detectBestSeller(tags: string[]): boolean {
  const lowered = tags.map((t) => t.toLowerCase());
  return lowered.some(
    (t) =>
      t.includes("badgesl__best seller") ||
      t.includes("best seller") ||
      t.includes("bestseller")
  );
}

/**
 * Featured detection — a curated heuristic since Shopify has no explicit
 * "featured" flag. Mark a product featured if it's a best seller AND belongs
 * to a hero subcategory (moisturizers/serums), or if it's explicitly tagged
 * as a hero item. Keeps the featured carousel meaningful rather than random.
 */
function detectFeatured(tags: string[], raw: RawProduct): boolean {
  if (detectBestSeller(tags)) {
    const heroSubs = ["moisturizers", "serums", "deodorant"];
    if (heroSubs.includes(raw.subcategory)) return true;
  }
  const lowered = tags.map((t) => t.toLowerCase());
  return lowered.some((t) => t.includes("featured"));
}

// ─── Category Generation ────────────────────────────────────────────────────

function generateCategories(products: Product[]): Category[] {
  const catMap = new Map<
    string,
    Map<string, number>
  >();

  for (const catConfig of CATEGORY_COLLECTIONS) {
    if (!catMap.has(catConfig.category)) {
      catMap.set(catConfig.category, new Map());
    }

    // Initialize all subcategories with 0
    const subMap = catMap.get(catConfig.category)!;
    for (const sub of catConfig.subcategoryHandles) {
      subMap.set(sub, 0);
    }
  }

  // Count products per subcategory
  for (const p of products) {
    const subMap = catMap.get(p.category);
    if (subMap) {
      const count = subMap.get(p.subcategory) || 0;
      subMap.set(p.subcategory, count + 1);
    }
  }

  // Build category objects
  const categoryNames: Record<string, string> = {
    face: "Face",
    "body-hair": "Body & Hair",
    extras: "Extras",
  };

  return CATEGORY_COLLECTIONS.map((catConfig) => ({
    name: categoryNames[catConfig.category] || catConfig.category,
    slug: catConfig.category,
    subcategories: catConfig.subcategoryHandles
      .map((sub) => ({
        name: formatSubcategoryName(sub),
        slug: sub,
        productCount: catMap.get(catConfig.category)?.get(sub) || 0,
      }))
      .filter((sub) => sub.productCount > 0), // only include subcats with products
  }));
}

function formatSubcategoryName(slug: string): string {
  const nameMap: Record<string, string> = {
    moisturizers: "Moisturizers",
    "cleansers-toners": "Cleansers & Toners",
    eye: "Eye Care",
    serums: "Serums",
    spf: "SPF",
    treatments: "Treatments",
    "men-s-favorites": "Men's Favorites",
    "body-care": "Body Care",
    deodorant: "Deodorant",
    "hair-care": "Hair Care",
    "hand-care": "Hand Care",
    "travel-essentials": "Travel Essentials",
    goods: "Goods",
    "gift-cards": "Gift Cards",
  };
  return nameMap[slug] || slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

// ─── Main Generator ─────────────────────────────────────────────────────────

export async function generateJson(products: RawProduct[]): Promise<{
  products: Product[];
  categories: Category[];
  skipped: string[];
}> {
  logSection("PHASE 4: Generating JSON Files");

  const validProducts: Product[] = [];
  const skipped: string[] = [];

  for (const raw of products) {
    const errors = validateProduct(raw);

    if (errors.length > 0) {
      logWarn(`Skipping "${raw.name}" — ${errors.join(", ")}`);
      skipped.push(`${raw.name}: ${errors.join("; ")}`);
      continue;
    }

    const product = rawToProduct(raw);
    validProducts.push(product);
  }

  const categories = generateCategories(validProducts);

  // Write products.json
  await fs.mkdir(path.dirname(PRODUCTS_JSON), { recursive: true });
  await fs.writeFile(PRODUCTS_JSON, JSON.stringify(validProducts, null, 2));
  logSuccess(`Written ${PRODUCTS_JSON} (${validProducts.length} products)`);

  // Write categories.json
  await fs.writeFile(CATEGORIES_JSON, JSON.stringify(categories, null, 2));
  logSuccess(`Written ${CATEGORIES_JSON} (${categories.length} categories)`);

  return {
    products: validProducts,
    categories,
    skipped,
  };
}

// ─── CLI Entry Point ─────────────────────────────────────────────────────────

async function main() {
  // Load raw products from intermediate file
  const rawPath = path.join(DATA_DIR, "_raw-products.json");
  let products: RawProduct[] = [];

  try {
    const data = await fs.readFile(rawPath, "utf-8");
    products = JSON.parse(data);
    logInfo(`Loaded ${products.length} products from ${rawPath}`);
  } catch {
    logError(
      `No raw products found at ${rawPath}. Run import-products.ts first.`
    );
    process.exit(1);
  }

  const { products: validProducts, categories, skipped } = await generateJson(products);

  // Print summary
  console.log("");
  console.log("═".repeat(40));
  console.log("  Category Summary");
  console.log("═".repeat(40));
  for (const cat of categories) {
    console.log(`\n  ${cat.name} (${cat.slug})`);
    for (const sub of cat.subcategories) {
      console.log(`    └─ ${sub.name}: ${sub.productCount} product(s)`);
    }
  }

  if (skipped.length > 0) {
    console.log("\n  Skipped products:");
    skipped.forEach((s) => logError(`    - ${s}`));
  }

  console.log("");
  logSuccess("JSON generation complete!");
  console.log("");
  console.log("You can now clean up by removing _raw-products.json and the scripts/import/ folder.");
}

// Only run CLI entry point when executed directly (not imported by run.ts)
if (process.argv[1]?.includes("generate-json")) {
  main().catch((err) => {
    logError(`Fatal: ${err.message}`);
    process.exit(1);
  });
}
