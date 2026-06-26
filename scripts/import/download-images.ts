/**
 * Parallel image downloader for the Ursa Major product import tool.
 *
 * Downloads all product images from the Shopify CDN and stores them locally
 * at /public/images/products/<slug>/<index>.<ext>.
 *
 * Features:
 *  - Parallel downloads (configurable concurrency)
 *  - Automatic retries with exponential backoff
 *  - Request rate limiting
 *  - Terminal progress bar
 *  - Skips already-downloaded images (resume support)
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
  logProgress,
  withRetry,
  RateLimiter,
  getExtensionFromUrl,
  IMAGES_DIR,
  DATA_DIR,
  type RawProduct,
} from "./utils";

// ─── Types ──────────────────────────────────────────────────────────────────

interface DownloadResult {
  productSlug: string;
  imageUrl: string;
  localPath: string;
  success: boolean;
  error?: string;
}

// ─── Download Logic ─────────────────────────────────────────────────────────

const limiter = new RateLimiter(6, 10); // 6 concurrent, 10/sec

async function downloadImage(
  url: string,
  destPath: string
): Promise<void> {
  // Skip if already downloaded (resume support)
  try {
    const stat = await fs.stat(destPath);
    if (stat.size > 0) return;
  } catch {
    // doesn't exist yet, proceed
  }

  await withRetry(
    async () => {
      const res = await limiter.schedule(() => fetch(url));
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} for ${url}`);
      }

      const buffer = Buffer.from(await res.arrayBuffer());
      await fs.writeFile(destPath, buffer);
    },
    3,
    2000,
    `download:${path.basename(destPath)}`
  );
}

// ─── Main Download Orchestrator ──────────────────────────────────────────────

export async function downloadAllImages(
  products: RawProduct[]
): Promise<{
  results: DownloadResult[];
  stats: {
    totalImages: number;
    downloaded: number;
    skipped: number;
    failed: number;
  };
}> {
  logSection("PHASE 3: Downloading Product Images");

  // Ensure images directory exists
  await fs.mkdir(IMAGES_DIR, { recursive: true });

  const results: DownloadResult[] = [];
  const allTasks: Array<{ product: RawProduct; imageIndex: number; url: string }> = [];

  // Build task list
  for (const product of products) {
    for (let i = 0; i < product.images.length; i++) {
      const url = product.images[i];
      if (!url) continue;

      allTasks.push({
        product,
        imageIndex: i,
        url,
      });
    }
  }

  logInfo(`Found ${allTasks.length} images to download across ${products.length} products`);
  logInfo(`Concurrency: 6, Rate limit: 10/sec`);

  // Create per-product directories
  const uniqueSlugs = [...new Set(products.map((p) => p.slug))];
  for (const slug of uniqueSlugs) {
    await fs.mkdir(path.join(IMAGES_DIR, slug), { recursive: true });
  }

  // Download with progress tracking
  let completed = 0;
  let downloaded = 0;
  let skipped = 0;
  let failed = 0;

  logProgress(0, allTasks.length);

  // Process in batches for progress updates
  const BATCH_SIZE = 12;

  for (let b = 0; b < allTasks.length; b += BATCH_SIZE) {
    const batch = allTasks.slice(b, b + BATCH_SIZE);
    const promises = batch.map(async (task) => {
      const { product, imageIndex, url } = task;
      const ext = getExtensionFromUrl(url);
      const fileName = `${imageIndex + 1}.${ext}`;
      const localPath = path.join(IMAGES_DIR, product.slug, fileName);
      const relativePath = `/images/products/${product.slug}/${fileName}`;

      const result: DownloadResult = {
        productSlug: product.slug,
        imageUrl: url,
        localPath: relativePath,
        success: false,
      };

      try {
        await downloadImage(url, localPath);
        result.success = true;

        // Check if it was actually downloaded or skipped
        const stat = await fs.stat(localPath);
        // Update the product's image array with local path
        product.images[imageIndex] = relativePath;

        if (stat.size > 0) {
          downloaded++;
        } else {
          skipped++;
        }
      } catch (err) {
        result.success = false;
        result.error = err instanceof Error ? err.message : String(err);
        failed++;
        logError(`Failed: ${product.slug}/${fileName} — ${result.error}`);
      }

      return result;
    });

    const batchResults = await Promise.allSettled(promises);
    for (const r of batchResults) {
      if (r.status === "fulfilled") {
        results.push(r.value);
      }
      completed++;
    }

    logProgress(completed, allTasks.length, `${completed}/${allTasks.length}`);
  }

  console.log("");
  logSuccess(`Images downloaded: ${downloaded}`);
  if (skipped > 0) logInfo(`Images skipped (already exist): ${skipped}`);
  if (failed > 0) logError(`Images failed: ${failed}`);

  return {
    results,
    stats: {
      totalImages: allTasks.length,
      downloaded,
      skipped,
      failed,
    },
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

  const { stats } = await downloadAllImages(products);

  // Save updated products (with local image paths) back to intermediate file
  await fs.writeFile(rawPath, JSON.stringify(products, null, 2));
  logSuccess(`Updated ${rawPath} with local image paths`);

  console.log("");
  console.log("Run generate-json.ts next to create the final JSON files.");
}

// Only run CLI entry point when executed directly (not imported by run.ts)
if (process.argv[1]?.includes("download-images")) {
  main().catch((err) => {
    logError(`Fatal: ${err.message}`);
    process.exit(1);
  });
}
