import Link from "next/link";

export function SiteFooter() {
  return (
    <footer
      className="mt-16 border-t py-10 text-sm"
      style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: "var(--border-subtle)",
        color: "var(--ink-secondary)",
      }}
    >
      <div className="max-w-4xl mx-auto px-4 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="font-pothi text-lg" style={{ color: "var(--ink-primary)" }}>
              तीर्थ प्रभा वाणी (TirthPrabhaVani)
            </p>
            <p className="text-xs mt-0.5 font-medium" style={{ color: "var(--accent-kumkum)" }}>
              (आध्यात्मिक शांति और ज्ञान से भरे पवित्र मंत्र एवं भजन)
            </p>
            <p className="text-xs mt-1" style={{ color: "var(--ink-muted)" }}>
              श्रद्धा, शुद्ध पाठ और भारतीय आध्यात्मिक विरासत का शांत डिजिटल मंच।
            </p>
          </div>
          <div className="flex flex-wrap gap-4 text-xs">
            <Link href="/library" className="hover:underline">
              पुस्तकालय
            </Link>
            <Link href="/temples" className="hover:underline">
              तीर्थ एवं मंदिर
            </Link>
            <Link href="/saints" className="hover:underline">
              संत परंपरा
            </Link>
            <Link href="/disclaimer" className="hover:underline">
              अस्वीकरण एवं कॉपीराइट
            </Link>
            <Link href="/admin" className="hover:underline">
              एडमिन CMS
            </Link>
          </div>
        </div>
        <div
          className="pt-4 border-t text-xs flex flex-col sm:flex-row justify-between gap-2"
          style={{ borderColor: "var(--border-subtle)", color: "var(--ink-muted)" }}
        >
          <p>
            सभी शास्त्रीय मूल पाठ लोक-सुलभ (Public Domain) हैं। हिंदी भावार्थ एवं संकलन मानव-सत्यापित हैं।
          </p>
          <p>© {new Date().getFullYear()} तीर्थ प्रभा वाणी (TirthPrabhaVani)</p>
        </div>
      </div>
    </footer>
  );
}
