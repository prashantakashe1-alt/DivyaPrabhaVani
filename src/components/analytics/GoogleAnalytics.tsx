import Script from "next/script";

/**
 * Lightweight, non-blocking Google Analytics 4 (GA4) integration.
 * Uses external /ga-init.js instead of inline executable script for cleaner CSP posture.
 */
export function GoogleAnalytics() {
  const measurementId = (
    process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "G-T92NDTED0W"
  ).trim();
  if (!measurementId || !/^G-[A-Z0-9]+$/i.test(measurementId)) {
    return null;
  }

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`}
        strategy="afterInteractive"
      />
      <Script
        id="divyaprabhavani-ga4"
        src="/ga-init.js"
        data-ga-id={measurementId}
        strategy="afterInteractive"
      />
    </>
  );
}
