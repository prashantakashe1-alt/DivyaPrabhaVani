import Script from "next/script";

/**
 * Lightweight, non-blocking Google Analytics 4 (GA4) integration.
 * Activates automatically once NEXT_PUBLIC_GA_MEASUREMENT_ID (e.g. G-XXXXXXXXXX)
 * is added to .env.local or hosting environment variables.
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
      <Script id="divyaprabhavani-ga4" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${measurementId}', { anonymize_ip: true });
        `}
      </Script>
    </>
  );
}
