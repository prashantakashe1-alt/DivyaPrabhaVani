import type { Metadata } from "next";
import { OrnamentDivider } from "@/components/spiritual/OrnamentDivider";
import { ContactCard } from "@/components/spiritual/ContactCard";

export const metadata: Metadata = {
  title: "संपर्क एवं सुझाव (Contact Us)",
  description:
    "दिव्य प्रभा वाणी (DivyaPrabhaVani) के लिए नए पाठ, आरती, मंदिर जानकारी, सुधार सूचना या किसी भी सुझाव हेतु divyaprabhavani@gmail.com पर संपर्क करें।",
  alternates: {
    canonical: "/contact",
  },
};

export default function ContactPage() {
  return (
    <article className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <header className="space-y-2">
        <h1 className="font-pothi text-3xl" style={{ color: "var(--ink-primary)" }}>
          संपर्क एवं सुझाव
        </h1>
        <p className="text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
          आपका प्रत्येक सुझाव दिव्य प्रभा वाणी को अधिक शुद्ध, प्रामाणिक और उपयोगी बनाने में सहायक है।
        </p>
      </header>

      <OrnamentDivider symbol="❖" />

      <ContactCard />
    </article>
  );
}
