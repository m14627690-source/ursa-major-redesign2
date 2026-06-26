/**
 * Main orchestrator for the Ursa Major product import tool.
 *
 * Runs the full pipeline:
 *   1. Fetch all products from Shopify JSON API
 *   2. Download all product images
 *   3. Generate products.json and categories.json
 *   4. Print import report
 *
 * Usage:
 *   npx tsx scripts/import/run.ts
 *
 * Development-only tool — not used in production.
 */

import fs from "fs/promises";
import { importProducts } from "./import-products";
import { downloadAllImages } from "./download-images";
import { generateJson } from "./generate-json";
import {
  logInfo,
  logSuccess,
  logError,
  logSection,
  PRODUCTS_JSON,
  CATEGORIES_JSON,
} from "./utils";

async function main() {
  const startTime = Date.now();

  console.log("");
  console.log("╔══════════════════════════════════════════════════════════╗");
  console.log("║          Ursa Major — Product Import Tool               ║");
  console.log("║          Development Only — Not for Production          ║");
  console.log("╚══════════════════════════════════════════════════════════╝");
  console.log("");

  // ─── Step 1: Fetch Products ──────────────────────────────────────

  const importResult = await importProducts();

  if (importResult.products.length === 0) {
    logError("No products were imported. Aborting.");
    process.exit(1);
  }

  // ─── Step 2: Download Images ────────────────────────────────────

  const downloadResult = await downloadAllImages(importResult.products);

  // ─── Step 3: Generate JSON ──────────────────────────────────────

  const jsonResult = await generateJson(importResult.products);

  // ─── Step 4: Import Report ──────────────────────────────────────

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);

  console.log("");
  logSection("Import Report");
  console.log("");
  console.log(`  Products Imported:     ${jsonResult.products.length}`);
  console.log(`  Categories Imported:   ${jsonResult.categories.length}`);

  let totalSubcats = 0;
  for (const cat of jsonResult.categories) {
    totalSubcats += cat.subcategories.length;
  }
  console.log(`  Subcategories:         ${totalSubcats}`);
  console.log(`  Images Downloaded:     ${downloadResult.stats.downloaded}`);
  console.log(`  Images Skipped:        ${downloadResult.stats.skipped}`);
  console.log(`  Images Failed:         ${downloadResult.stats.failed}`);
  console.log(`  Products Skipped:      ${jsonResult.skipped.length}`);
  console.log(`  Duplicate Products:    ${importResult.stats.duplicatesSkipped}`);
  console.log(`  Total Time:            ${elapsed}s`);
  console.log("");
  console.log(`  Output: ${PRODUCTS_JSON}`);
  console.log(`  Output: ${CATEGORIES_JSON}`);
  console.log("");
  console.log("  ══════════════════════════════════════════════════");
  console.log("  Import Complete — Ready for Frontend Integration");
  console.log("  ══════════════════════════════════════════════════");
  console.log("");

  // Note: we intentionally KEEP _raw-products.json so individual steps
  // (download-images.ts / generate-json.ts) can be re-run in isolation
  // without re-fetching from Shopify. Remove it manually if desired.
}

main().catch((err) => {
  logError(`Fatal error: ${err.message}`);
  process.exit(1);
});
