/**
 * Shared utilities for the Ursa Major product import tool.
 * Development-only — not used in production.
 */

// ─── Logging ────────────────────────────────────────────────────────────────

const LOG_COLORS = {
  reset: "\x1b[0m",
  green: "\x1b[32m",
  red: "\x1b[31m",
  yellow: "\x1b[33m",
  cyan: "\x1b[36m",
  dim: "\x1b[2m",
  bold: "\x1b[1m",
} as const;

type LogColor = keyof typeof LOG_COLORS;

function colorize(text: string, color: LogColor): string {
  return `${LOG_COLORS[color]}${text}${LOG_COLORS.reset}`;
}

export function logInfo(msg: string): void {
  console.log(colorize("●", "cyan") + " " + msg);
}

export function logSuccess(msg: string): void {
  console.log(colorize("✓", "green") + " " + msg);
}

export function logWarn(msg: string): void {
  console.warn(colorize("⚠", "yellow") + " " + msg);
}

export function logError(msg: string): void {
  console.error(colorize("✗", "red") + " " + msg);
}

export function logSection(title: string): void {
  const line = "═".repeat(60);
  console.log("");
  console.log(colorize(line, "dim"));
  console.log(colorize(`  ${title}`, "bold"));
  console.log(colorize(line, "dim"));
  console.log("");
}

export function logProgress(
  current: number,
  total: number,
  label: string = "",
  width: number = 40
): void {
  const pct = total > 0 ? current / total : 0;
  const filled = Math.round(width * pct);
  const bar = "█".repeat(filled) + "░".repeat(width - filled);
  const pctStr = `${Math.round(pct * 100)}%`.padStart(4);
  const suffix = label ? ` ${label}` : "";
  process.stdout.write(
    `\r  [${colorize(bar, "green")}] ${pctStr}${suffix}`
  );
  if (current === total) process.stdout.write("\n");
}

// ─── Slugify ────────────────────────────────────────────────────────────────

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "") // remove non-word chars (keep hyphens & spaces)
    .replace(/[\s_]+/g, "-") // spaces/underscores → hyphens
    .replace(/-+/g, "-") // collapse multiple hyphens
    .replace(/^-+|-+$/g, ""); // trim leading/trailing hyphens
}

// ─── Rate Limiter ───────────────────────────────────────────────────────────

export class RateLimiter {
  private queue: Array<() => Promise<void>> = [];
  private activeCount = 0;
  private timestamps: number[] = [];

  constructor(
    private maxConcurrency: number = 5,
    private maxPerSecond: number = 10
  ) {}

  async schedule<T>(task: () => Promise<T>): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      this.queue.push(async () => {
        try {
          const result = await task();
          resolve(result);
        } catch (err) {
          reject(err);
        }
      });
      this.drain();
    });
  }

  private drain(): void {
    const now = Date.now();
    // Prune timestamps older than 1 second
    this.timestamps = this.timestamps.filter((t) => now - t < 1000);

    while (
      this.queue.length > 0 &&
      this.activeCount < this.maxConcurrency &&
      this.timestamps.length < this.maxPerSecond
    ) {
      this.activeCount++;
      this.timestamps.push(Date.now());

      const task = this.queue.shift()!;
      task().finally(() => {
        this.activeCount--;
        this.drain();
      });
    }

    // If queue still has items, schedule next drain
    if (this.queue.length > 0) {
      const oldestInWindow = this.timestamps[0];
      const waitTime = Math.max(0, 1000 - (Date.now() - oldestInWindow) + 50);
      setTimeout(() => this.drain(), waitTime);
    }
  }
}

// ─── Retry with Backoff ─────────────────────────────────────────────────────

export async function withRetry<T>(
  fn: () => Promise<T>,
  retries: number = 3,
  baseDelay: number = 1000,
  label: string = ""
): Promise<T> {
  let lastError: Error | undefined;
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      if (attempt < retries) {
        const delay = baseDelay * Math.pow(2, attempt - 1);
        logWarn(
          `${label ? label + ": " : ""}Attempt ${attempt}/${retries} failed, retrying in ${delay}ms…`
        );
        await sleep(delay);
      }
    }
  }
  throw lastError;
}

// ─── Sleep ──────────────────────────────────────────────────────────────────

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ─── Validation ────────────────────────────────────────────────────────────

export interface RawProduct {
  name: string;
  slug: string;
  handle?: string;
  description: string;
  price: number;
  category: "face" | "body-hair" | "extras";
  subcategory: string;
  images: string[];
  vendor?: string;
  productType?: string;
  tags?: string[];
  bodyHtml?: string;
}

export function validateProduct(product: RawProduct): string[] {
  const errors: string[] = [];

  if (!product.name?.trim()) errors.push("Missing product name");
  if (!product.category) errors.push("Missing category");
  if (!product.description?.trim()) errors.push("Missing description");
  if (!product.images || product.images.length === 0)
    errors.push("No images found");
  if (typeof product.price !== "number" || product.price < 0)
    errors.push("Invalid or missing price");

  return errors;
}

// ─── Duplicate Detection ─────────────────────────────────────────────────────

export class DuplicateDetector {
  private slugs = new Set<string>();
  private names = new Set<string>();

  isDuplicate(slug: string, name: string): boolean {
    return this.slugs.has(slug.toLowerCase()) || this.names.has(name.toLowerCase());
  }

  register(slug: string, name: string): void {
    this.slugs.add(slug.toLowerCase());
    this.names.add(name.toLowerCase());
  }

  get stats(): { uniqueSlugs: number; uniqueNames: number } {
    return {
      uniqueSlugs: this.slugs.size,
      uniqueNames: this.names.size,
    };
  }
}

// ─── Paths ──────────────────────────────────────────────────────────────────

import path from "path";
import { fileURLToPath } from "url";

// tsx uses ESM-style __dirname; compute PROJECT_ROOT robustly
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, "../..");
export const DATA_DIR = path.join(PROJECT_ROOT, "data");
export const IMAGES_DIR = path.join(PROJECT_ROOT, "public", "images", "products");
export const PRODUCTS_JSON = path.join(DATA_DIR, "products.json");
export const CATEGORIES_JSON = path.join(DATA_DIR, "categories.json");

// ─── Category Mapping ───────────────────────────────────────────────────────

export interface CategoryMap {
  handle: string;
  category: "face" | "body-hair" | "extras";
  subcategoryHandles: string[];
}

export const CATEGORY_COLLECTIONS: CategoryMap[] = [
  {
    handle: "face",
    category: "face",
    subcategoryHandles: [
      "moisturizers",
      "cleansers-toners",
      "eye",
      "serums",
      "spf",
      "treatments",
      "men-s-favorites",
    ],
  },
  {
    handle: "body-hair",
    category: "body-hair",
    subcategoryHandles: [
      "body-care",
      "deodorant",
      "hair-care",
      "hand-care",
      "men-s-favorites",
    ],
  },
  {
    handle: "extras",
    category: "extras",
    subcategoryHandles: ["travel-essentials", "goods", "gift-cards"],
  },
];

// ─── Helpers ────────────────────────────────────────────────────────────────

export function getExtensionFromUrl(url: string): string {
  try {
    const pathname = new URL(url).pathname;
    const ext = pathname.split(".").pop()?.toLowerCase();
    // Shopify often serves webp or jpg; default to webp for web images
    if (ext && ["jpg", "jpeg", "png", "webp", "gif", "avif"].includes(ext)) {
      return ext === "jpeg" ? "jpg" : ext;
    }
  } catch {
    // fall through
  }
  return "webp";
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}
