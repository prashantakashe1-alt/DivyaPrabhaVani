/**
 * Security utilities for TirthPrabhaVani (तीर्थ प्रभा वाणी)
 */

/** Safely serializes JSON-LD for inline <script type="application/ld+json">, preventing </script> breakout XSS */
export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");
}

/** Ensures external links only ever use http: or https: protocols (blocks javascript:, data:, etc.) */
export function isSafeHttpUrl(url?: string | null): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}
