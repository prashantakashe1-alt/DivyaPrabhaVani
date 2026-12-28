"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Calendar } from "lucide-react";

interface VaarConfig {
  dayNameHi: string;
  deityLabel: string;
  tagline: string;
  links: Array<{ label: string; href: string }>;
}

// 0 = Sunday ... 6 = Saturday
const VAAR_MAP: Record<number, VaarConfig> = {
  0: {
    dayNameHi: "रविवार",
    deityLabel: "भगवान श्री सूर्यदेव",
    tagline: "प्रातःकाल सूर्योपासना एवं तेज-आरोग्य हेतु आज के विशेष पाठ",
    links: [
      { label: "श्री आदित्यहृदयम्", href: "/stotra/aditya-hridayam" },
      { label: "श्री सूर्य कवचम्", href: "/stotra/surya-kavach" },
      { label: "गायत्री मंत्र", href: "/mantra/gayatri-mantra" },
      { label: "संपूर्ण कवच संग्रह", href: "/kavach" },
    ],
  },
  1: {
    dayNameHi: "सोमवार",
    deityLabel: "भगवान श्री शिव (महादेव)",
    tagline: "सोमवार शिव आराधना एवं शांति हेतु आज के विशेष पाठ",
    links: [
      { label: "श्री शिव चालीसा", href: "/chalisa/shiv-chalisa" },
      { label: "श्री महामृत्युंजय मंत्र", href: "/mantra/mahamrityunjaya-mantra" },
      { label: "श्री शिव कवचम्", href: "/stotra/shiv-kavach" },
      { label: "त्र्यंबकेश्वर ज्योतिर्लिंग", href: "/temples/trimbakeshwar" },
    ],
  },
  2: {
    dayNameHi: "मंगलवार",
    deityLabel: "संकटमोचन श्री हनुमान एवं श्री गणेश",
    tagline: "मंगलवार साहस, भक्ति व विघ्न-निवारण हेतु आज के विशेष पाठ",
    links: [
      { label: "श्री हनुमान चालीसा", href: "/chalisa/hanuman-chalisa" },
      { label: "संपूर्ण श्री सुंदरकांड", href: "/stotra/sundarkand-path" },
      { label: "श्री हनुमान कवचम्", href: "/stotra/hanuman-kavach" },
      { label: "श्री राम रक्षा स्तोत्र", href: "/stotra/ram-raksha-stotra" },
    ],
  },
  3: {
    dayNameHi: "बुधवार",
    deityLabel: "प्रथम पूज्य श्री गणेश एवं श्री विष्णु",
    tagline: "बुधवार बुद्धि, विवेक व मंगल कार्य सिद्धि हेतु आज के विशेष पाठ",
    links: [
      { label: "श्री गणपति अथर्वशीर्ष", href: "/stotra/ganapati-atharvashirsha" },
      { label: "सुखकर्ता दुःखहर्ता आरती", href: "/aarti/sukhkarta-dukhharta" },
      { label: "श्री गणेश कवचम्", href: "/stotra/ganesh-kavach" },
      { label: "श्री नारायण कवचम्", href: "/stotra/narayan-kavach" },
    ],
  },
  4: {
    dayNameHi: "गुरुवार",
    deityLabel: "श्री गुरुदत्त, श्री स्वामी समर्थ एवं भगवान विष्णु",
    tagline: "गुरुवार सद्गुरु स्मरण व श्री हरि भक्ति हेतु आज के विशेष पाठ",
    links: [
      { label: "श्री दत्त आरती", href: "/aarti/datta-aarti" },
      { label: "श्री स्वामी समर्थ तारक मंत्र", href: "/mantra/swami-samarth-tarak-mantra" },
      { label: "श्री दत्त वज्र कवचम्", href: "/stotra/datta-kavach" },
      { label: "श्री विष्णु सहस्रनाम", href: "/stotra/vishnu-sahasranama" },
    ],
  },
  5: {
    dayNameHi: "शुक्रवार",
    deityLabel: "माँ महालक्ष्मी एवं माँ दुर्गा",
    tagline: "शुक्रवार शक्ति उपासना व सद्-समृद्धि हेतु आज के विशेष पाठ",
    links: [
      { label: "माँ महालक्ष्मी आरती", href: "/aarti/lakshmi-aarti" },
      { label: "श्री महालक्ष्मी कवचम्", href: "/stotra/lakshmi-kavach" },
      { label: "श्री दुर्गा कवचम्", href: "/stotra/durga-kavach" },
      { label: "श्री कामाख्या कवचम्", href: "/stotra/kamakhya-kavach" },
    ],
  },
  6: {
    dayNameHi: "शनिवार",
    deityLabel: "भगवान श्री शनिदेव एवं श्री हनुमान",
    tagline: "शनिवार न्याय, धैर्य व निर्भयता हेतु आज के विशेष पाठ",
    links: [
      { label: "श्री शनि वज्रपंजर कवचम्", href: "/stotra/shani-kavach" },
      { label: "श्री हनुमान चालीसा", href: "/chalisa/hanuman-chalisa" },
      { label: "संपूर्ण श्री सुंदरकांड", href: "/stotra/sundarkand-path" },
      { label: "श्री हनुमान कवचम्", href: "/stotra/hanuman-kavach" },
    ],
  },
};

function getIstDayOfWeek(): number {
  const istMs = Date.now() + 5.5 * 60 * 60 * 1000;
  return new Date(istMs).getUTCDay();
}

export function DayOfWeekSpotlight() {
  const [vaar, setVaar] = useState<VaarConfig>(VAAR_MAP[4]);

  useEffect(() => {
    setVaar(VAAR_MAP[getIstDayOfWeek()] ?? VAAR_MAP[0]);
  }, []);

  return (
    <section
      aria-label="आज का वार — विशेष पाठ"
      className="rounded-2xl p-4 sm:p-5 pothi-card space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5">
          <p
            className="text-xs font-semibold inline-flex items-center gap-1.5"
            style={{ color: "var(--accent-kumkum)" }}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>आज का वार: {vaar.dayNameHi} • {vaar.deityLabel}</span>
          </p>
          <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
            {vaar.tagline}
          </p>
        </div>
        <Link
          href="/kavach"
          className="text-xs font-semibold hover:underline"
          style={{ color: "var(--accent-brass)" }}
        >
          सभी १२ कवच →
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        {vaar.links.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium border hover:shadow-xs transition-shadow"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
              color: "var(--ink-primary)",
            }}
          >
            <span>{item.label}</span>
            <ArrowRight className="w-3 h-3" style={{ color: "var(--accent-kumkum)" }} />
          </Link>
        ))}
      </div>
    </section>
  );
}
