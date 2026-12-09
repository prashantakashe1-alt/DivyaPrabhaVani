import fs from "node:fs";
import path from "node:path";

/**
 * DivyaPrabhaVani Nightly SEO Audit & IndexNow Refresh Script
 *
 * Runs automatically via GitHub Actions every night at 2:00 AM IST (20:30 UTC).
 * 1. Verifies out/sitemap.xml & out/robots.txt exist and lists all live URLs.
 * 2. Audits built HTML pages for <title>, <meta name="description">, canonical, and JSON-LD.
 * 3. Submits all live URLs to the official IndexNow API (Bing, DuckDuckGo, Yahoo, Yandex)
 *    for rapid discovery without spamming or violating search-engine guidelines.
 */

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://divyaprabhavani.web.app"
).replace(/\/+$/, "");
const HOST = new URL(SITE_URL).host;
const INDEXNOW_KEY = "divyaprabhavani-indexnow-key-2026";
const OUT_DIR = path.resolve(process.cwd(), "out");

function extractUrlsFromSitemap(xml: string): string[] {
  const matches = xml.matchAll(/<loc>(.*?)<\/loc>/g);
  return Array.from(matches, (m) => m[1].trim()).filter(Boolean);
}

function auditHtmlFiles(dir: string): { checked: number; warnings: string[] } {
  let checked = 0;
  const warnings: string[] = [];

  function walk(current: string) {
    if (!fs.existsSync(current)) return;
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === "_next" || entry.name === "admin") continue;
        walk(full);
      } else if (entry.name.endsWith(".html") && entry.name !== "404.html" && entry.name !== "_not-found.html") {
        checked++;
        const html = fs.readFileSync(full, "utf8");
        const rel = path.relative(OUT_DIR, full);
        if (!html.includes("<title>")) warnings.push(`Missing <title> in ${rel}`);
        if (!html.includes('name="description"')) warnings.push(`Missing meta description in ${rel}`);
        if (!html.includes('rel="canonical"')) warnings.push(`Missing canonical link in ${rel}`);
        if (!html.includes("application/ld+json")) warnings.push(`Missing JSON-LD in ${rel}`);
      }
    }
  }

  walk(dir);
  return { checked, warnings };
}

async function pingIndexNow(urls: string[]) {
  if (urls.length === 0) return;
  const payload = {
    host: HOST,
    key: INDEXNOW_KEY,
    keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`,
    urlList: urls,
  };

  try {
    const res = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify(payload),
    });
    console.log(`[IndexNow] Submitted ${urls.length} URLs -> HTTP ${res.status}`);
  } catch (err) {
    console.warn("[IndexNow] Network skipped or unavailable:", err instanceof Error ? err.message : err);
  }
}

async function main() {
  const sitemapPath = path.join(OUT_DIR, "sitemap.xml");
  const robotsPath = path.join(OUT_DIR, "robots.txt");

  if (!fs.existsSync(sitemapPath) || !fs.existsSync(robotsPath)) {
    console.error("ERROR: out/sitemap.xml or out/robots.txt missing. Run `npm run build` first.");
    process.exit(1);
  }

  const sitemapXml = fs.readFileSync(sitemapPath, "utf8");
  const urls = extractUrlsFromSitemap(sitemapXml);
  console.log(`[SEO Audit] Sitemap URLs found: ${urls.length} (Host: ${HOST})`);

  const { checked, warnings } = auditHtmlFiles(OUT_DIR);
  console.log(`[SEO Audit] Public HTML pages audited: ${checked}`);
  if (warnings.length > 0) {
    console.warn(`[SEO Audit] Warnings (${warnings.length}):`);
    for (const w of warnings.slice(0, 15)) console.warn("  -", w);
  } else {
    console.log("[SEO Audit] 100% of public pages passed title, description, canonical & JSON-LD checks!");
  }

  if (process.env.SEO_PING_INDEXNOW === "true") {
    await pingIndexNow(urls);
  } else {
    console.log("[IndexNow] Dry run (set SEO_PING_INDEXNOW=true to submit live).");
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
