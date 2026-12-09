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
              दिव्य प्रभा वाणी (DivyaPrabhaVani)
            </p>
            <p className="text-xs mt-0.5 font-medium" style={{ color: "var(--accent-kumkum)" }}>
              (आध्यात्मिक शांति और ज्ञान से भरे पवित्र मंत्र एवं भजन)
            </p>
            <p className="text-xs mt-1" style={{ color: "var(--ink-muted)" }}>
              श्रद्धा, शुद्ध पाठ और भारतीय आध्यात्मिक विरासत का शांत डिजिटल मंच।
            </p>
            <p className="text-xs mt-1.5" style={{ color: "var(--ink-secondary)" }}>
              सुझाव एवं संपर्क:{" "}
              <a
                href="mailto:divyaprabhavani@gmail.com?subject=%E0%A4%B8%E0%A5%81%E0%A4%9D%E0%A4%BE%E0%A4%B5%20%E0%A4%8F%E0%A4%B5%E0%A4%82%20%E0%A4%B8%E0%A4%82%E0%A4%AA%E0%A4%B0%E0%A5%8D%E0%A4%95%20%E2%80%94%20%E0%A4%A6%E0%A4%BF%E0%A4%B5%E0%A5%8D%E0%A4%AF%20%E0%A4%AA%E0%A5%8D%E0%A4%B0%E0%A4%AD%E0%A4%BE%20%E0%A4%B5%E0%A4%BE%E0%A4%A3%E0%A5%80"
                className="font-medium underline underline-offset-2"
                style={{ color: "var(--accent-kumkum)" }}
              >
                divyaprabhavani@gmail.com
              </a>
            </p>
          </div>
          <div className="flex flex-wrap gap-4 text-xs">
            <Link href="/arunodaya" className="hover:underline">
              अरुणोदय पाठ
            </Link>
            <Link href="/sandhya-deep" className="hover:underline">
              संध्या दीप
            </Link>
            <Link href="/temples" className="hover:underline">
              तीर्थप्रभा
            </Link>
            <Link href="/manohar" className="hover:underline">
              मनोहर संग्रह
            </Link>
            <Link href="/library" className="hover:underline">
              सभी खोजें
            </Link>
            <Link href="/contact" className="hover:underline">
              संपर्क एवं सुझाव
            </Link>
            <Link href="/disclaimer" className="hover:underline">
              अस्वीकरण एवं कॉपीराइट
            </Link>
          </div>
        </div>
        {/* Humble Authenticity & Correction Request Note (Common on every page) */}
        <div
          className="rounded-xl px-4 py-3 text-xs leading-relaxed border"
          style={{
            backgroundColor: "var(--bg-elevated)",
            borderColor: "var(--border-subtle)",
            color: "var(--ink-secondary)",
          }}
        >
          🙏 हमने श्रद्धा और सावधानी के साथ समस्त पाठ, मंत्र एवं जानकारी शुद्ध रूप में प्रस्तुत करने का प्रयास किया है। यदि किसी मात्रा, शब्द या तथ्य में कोई त्रुटि दिखे, तो कृपया हमें{" "}
          <Link
            href="/contact"
            className="font-medium underline underline-offset-2"
            style={{ color: "var(--accent-kumkum)" }}
          >
            संपर्क एवं सुझाव
          </Link>{" "}
          या{" "}
          <a
            href="mailto:divyaprabhavani@gmail.com?subject=%E0%A4%B8%E0%A5%81%E0%A4%A7%E0%A4%BE%E0%A4%B0%20%E0%A4%B8%E0%A5%82%E0%A4%9A%E0%A4%A8%E0%A4%BE%20%E2%80%94%20%E0%A4%A6%E0%A4%BF%E0%A4%B5%E0%A5%8D%E0%A4%AF%20%E0%A4%AA%E0%A5%8D%E0%A4%B0%E0%A4%AD%E0%A4%BE%20%E0%A4%B5%E0%A4%BE%E0%A4%A3%E0%A5%80"
            className="font-medium underline underline-offset-2"
            style={{ color: "var(--accent-kumkum)" }}
          >
            divyaprabhavani@gmail.com
          </a>{" "}
          पर अवश्य सूचित करें ताकि हम शीघ्र सुधार कर सकें।
        </div>

        <div
          className="pt-4 border-t text-xs flex flex-col sm:flex-row justify-between gap-2"
          style={{ borderColor: "var(--border-subtle)", color: "var(--ink-muted)" }}
        >
          <p>
            सभी शास्त्रीय मूल पाठ लोक-सुलभ (Public Domain) हैं। हिंदी भावार्थ एवं संकलन मानव-सत्यापित हैं।
          </p>
          <p>© {new Date().getFullYear()} दिव्य प्रभा वाणी (DivyaPrabhaVani)</p>
        </div>
      </div>
    </footer>
  );
}
