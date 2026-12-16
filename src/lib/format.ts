const DEFAULT_STUDIO_CAR_IMAGE = "/images/studio/gt-coupe-hero.jpg";

/**
 * Safely parses numeric or string rental prices from existing MongoDB records.
 */
export function parsePrice(price: number | string | undefined | null): number {
  if (typeof price === "number") {
    return Number.isFinite(price) && price >= 0 ? price : 0;
  }
  if (typeof price === "string") {
    const cleaned = Number(price.replace(/[^0-9.-]/g, ""));
    return Number.isFinite(cleaned) && cleaned >= 0 ? cleaned : 0;
  }
  return 0;
}

/**
 * Formats an amount in tabular USD (e.g. "$240" or "$240.00").
 */
export function formatCurrency(
  amount: number | string | undefined | null,
  options: { decimals?: number; currency?: string } = {}
): string {
  const { decimals = 0, currency = "USD" } = options;
  const numeric = parsePrice(amount);

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(numeric);
}

/**
 * Upgrades insecure http:// Cloudinary URLs to https:// to eliminate mixed-content warnings,
 * falling back to our local unbranded studio image when empty.
 */
export function normalizeCarImage(url?: string | null): string {
  if (!url || typeof url !== "string") {
    return DEFAULT_STUDIO_CAR_IMAGE;
  }
  const trimmed = url.trim();
  if (!trimmed) {
    return DEFAULT_STUDIO_CAR_IMAGE;
  }
  if (trimmed.startsWith("http://res.cloudinary.com/")) {
    return `https://${trimmed.slice("http://".length)}`;
  }
  return trimmed;
}
