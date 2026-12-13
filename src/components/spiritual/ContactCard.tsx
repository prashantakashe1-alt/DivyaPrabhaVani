"use client";

import { useState } from "react";
import { Mail, Copy, Check, Sparkles, BookOpen, Landmark, MessageSquareHeart } from "lucide-react";
import { SITE_FACEBOOK_URL, SITE_INSTAGRAM_URL, SITE_YOUTUBE_URL } from "@/lib/seo/site-config";
import { FacebookIcon, InstagramIcon, YouTubeIcon } from "@/components/spiritual/SpiritualIcons";

const CONTACT_EMAIL = "divyaprabhavani@gmail.com";

const SUGGESTION_TOPICS = [
  {
    icon: BookOpen,
    title: "नया पाठ, आरती या मंत्र सुझाएँ",
    desc: "कोई चालीसा, स्तोत्र, आरती या मंत्र जो आप दिव्य प्रभा वाणी पर पढ़ना चाहते हैं।",
    subject: "सुझाव: नया पाठ / आरती / मंत्र — दिव्य प्रभा वाणी",
    body: "नमस्कार दिव्य प्रभा वाणी टीम,\n\nमैं निम्नलिखित पाठ / आरती / मंत्र वेबसाइट पर जोड़ने का सुझाव देना चाहता/चाहती हूँ:\n\nपाठ का नाम:\nविभाग (अरुणोदय / संध्या दीप / अन्य):\nअतिरिक्त जानकारी:\n",
  },
  {
    icon: Sparkles,
    title: "किसी पाठ या मात्रा में सुधार बताएँ",
    desc: "यदि किसी संस्कृत श्लोक, हिंदी वर्तनी या अर्थ में कोई त्रुटि दिखे।",
    subject: "सुधार सूचना: पाठ / मात्रा संशोधन — दिव्य प्रभा वाणी",
    body: "नमस्कार दिव्य प्रभा वाणी टीम,\n\nमुझे निम्नलिखित पृष्ठ पर एक सुधार की आवश्यकता दिखी:\n\nपृष्ठ का नाम या लिंक:\nवर्तमान पाठ:\nसुझाया गया शुद्ध पाठ:\n",
  },
  {
    icon: Landmark,
    title: "नए मंदिर (तीर्थप्रभा) या संत-प्रसंग भेजें",
    desc: "अपने क्षेत्र के पावन मंदिर का इतिहास, दर्शन जानकारी या संत प्रसंग साझा करें।",
    subject: "सुझाव: तीर्थप्रभा मंदिर / संत प्रसंग — दिव्य प्रभा वाणी",
    body: "नमस्कार दिव्य प्रभा वाणी टीम,\n\nमैं निम्नलिखित मंदिर या संत प्रसंग की जानकारी साझा करना चाहता/चाहती हूँ:\n\nमंदिर / संत का नाम:\nराज्य व शहर:\nसंक्षिप्त विवरण व स्रोत:\n",
  },
  {
    icon: MessageSquareHeart,
    title: "सामान्य संपर्क एवं प्रतिक्रिया",
    desc: "वेबसाइट के अनुभव, डिज़ाइन या किसी भी अन्य विषय पर अपने विचार साझा करें।",
    subject: "संपर्क एवं प्रतिक्रिया — दिव्य प्रभा वाणी",
    body: "नमस्कार दिव्य प्रभा वाणी टीम,\n\nमेरा संदेश / प्रतिक्रिया:\n",
  },
];

export function ContactCard() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <div className="space-y-6">
      {/* Primary Email Box */}
      <section className="rounded-2xl p-6 pothi-card space-y-4">
        <div className="flex items-start gap-3">
          <span
            className="w-11 h-11 rounded-full flex items-center justify-center shrink-0"
            style={{ backgroundColor: "var(--bg-elevated)", color: "var(--accent-kumkum)" }}
          >
            <Mail className="w-5 h-5" />
          </span>
          <div className="space-y-1">
            <h2 className="font-pothi text-xl" style={{ color: "var(--ink-primary)" }}>
              आधिकारिक ईमेल (Official Email)
            </h2>
            <p className="text-sm" style={{ color: "var(--ink-secondary)" }}>
              अपने सुझाव, पाठ सुधार या संपर्क के लिए हमें सीधे ईमेल भेजें:
            </p>
            <a
              href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("संपर्क एवं सुझाव — दिव्य प्रभा वाणी")}`}
              className="inline-block text-base sm:text-lg font-medium underline underline-offset-4 pt-1"
              style={{ color: "var(--accent-kumkum)" }}
            >
              {CONTACT_EMAIL}
            </a>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-1">
          <a
            href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("संपर्क एवं सुझाव — दिव्य प्रभा वाणी")}`}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium transition-opacity hover:opacity-90"
            style={{ backgroundColor: "var(--accent-kumkum)", color: "#FAF6EE" }}
          >
            <Mail className="w-4 h-4" />
            <span>ईमेल भेजें (Send Email)</span>
          </a>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm border cursor-pointer"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--border-subtle)",
              color: "var(--ink-primary)",
            }}
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? "ईमेल कॉपी हो गया ✓" : "ईमेल कॉपी करें"}</span>
          </button>
          <a
            href={SITE_INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm border transition-opacity hover:opacity-90"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--border-subtle)",
              color: "var(--accent-kumkum)",
            }}
          >
            <InstagramIcon className="w-4 h-4 shrink-0" />
            <span>Instagram: @divyaprabhavani</span>
          </a>
          <a
            href={SITE_FACEBOOK_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm border transition-opacity hover:opacity-90"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--border-subtle)",
              color: "var(--accent-kumkum)",
            }}
          >
            <FacebookIcon className="w-4 h-4 shrink-0" />
            <span>Facebook Page</span>
          </a>
          <a
            href={SITE_YOUTUBE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm border transition-opacity hover:opacity-90"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--border-subtle)",
              color: "var(--accent-kumkum)",
            }}
          >
            <YouTubeIcon className="w-4 h-4 shrink-0" />
            <span>YouTube: @DivyaPrabhaVaniOfficial</span>
          </a>
        </div>
      </section>

      {/* Quick Pre-filled Suggestion Topics */}
      <section className="space-y-3">
        <h2 className="font-pothi text-xl" style={{ color: "var(--ink-primary)" }}>
          किस विषय पर लिखना चाहते हैं?
        </h2>
        <div className="grid gap-3.5 sm:grid-cols-2">
          {SUGGESTION_TOPICS.map((topic) => {
            const Icon = topic.icon;
            const mailtoHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
              topic.subject
            )}&body=${encodeURIComponent(topic.body)}`;
            return (
              <a
                key={topic.title}
                href={mailtoHref}
                className="rounded-2xl p-5 pothi-card hover:shadow-sm transition-shadow space-y-2 block"
              >
                <div className="flex items-center gap-2" style={{ color: "var(--accent-kumkum)" }}>
                  <Icon className="w-4 h-4 shrink-0" />
                  <h3 className="font-pothi text-lg" style={{ color: "var(--ink-primary)" }}>
                    {topic.title}
                  </h3>
                </div>
                <p className="text-xs sm:text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                  {topic.desc}
                </p>
                <span className="inline-block text-xs font-medium pt-1" style={{ color: "var(--accent-brass)" }}>
                  ईमेल लिखें →
                </span>
              </a>
            );
          })}
        </div>
      </section>
    </div>
  );
}
