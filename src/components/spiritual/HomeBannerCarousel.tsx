"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";

export interface BannerSlide {
  src: string;
  alt: string;
}

const SLIDE_INTERVAL_MS = 5500;

export const HOME_BANNER_SLIDES: BannerSlide[] = [
  {
    src: "/images/deities/home-temple-pothi-banner.jpg?v=1",
    alt: "पावन मंदिर प्रांगण, कमल सरोवर एवं प्रातःकालीन सूर्यप्रकाश में पोथी पाठ करते साधक — दिव्य प्रभा वाणी",
  },
  {
    src: "/images/deities/home-arunodaya-banner.jpg?v=2",
    alt: "स्वर्णिम अरुणोदय, भव्य भारतीय मंदिर शिखर, पावन नदी घाट एवं प्रज्वलित आरती थाल — दिव्य प्रभा वाणी",
  },
  {
    src: "/images/deities/home-sandhya-deep-banner.jpg?v=2",
    alt: "संध्या दीप — गोधूलि वेला में पावन नदी घाट पर प्रज्वलित दीप, तुलसी चौरा एवं निर्मल जल",
  },
  {
    src: "/images/deities/home-tirthprabha-banner.jpg?v=2",
    alt: "तीर्थप्रभा — प्रातःकालीन धूप में हिमालयी पर्वत शिखरों के बीच प्राचीन पावन मंदिर व प्रांगण",
  },
  {
    src: "/images/deities/home-manohar-banner.jpg?v=2",
    alt: "मनोहर संग्रह — हरे-भरे आश्रम प्रांगण में पावन ग्रंथ, रुद्राक्ष माला, फूल व तानपुरा",
  },
  {
    src: "/images/deities/home-dhyan-banner.jpg?v=2",
    alt: "ध्यान साधना — प्रातःकालीन खिले कमल सरोवर के किनारे शांत कुशासन एवं सुगंधित धूप",
  },
];

interface HomeBannerCarouselProps {
  slides?: BannerSlide[];
}

/**
 * Calm, non-clickable 6-scene devotional hero carousel for Home Page.
 * Auto-crossfades gently every 5.5s with swipe, arrows, and dot controls.
 */
export function HomeBannerCarousel({
  slides = HOME_BANNER_SLIDES,
}: HomeBannerCarouselProps) {
  const { t } = useLanguage();
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const total = slides.length;

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  useEffect(() => {
    if (paused || total <= 1) return;
    const timer = window.setInterval(goNext, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [paused, total, activeIndex, goNext]);

  function handleTouchStart(e: React.TouchEvent<HTMLElement>) {
    touchStartX.current = e.touches[0]?.clientX ?? null;
    setPaused(true);
  }

  function handleTouchEnd(e: React.TouchEvent<HTMLElement>) {
    const startX = touchStartX.current;
    const endX = e.changedTouches[0]?.clientX ?? null;
    touchStartX.current = null;
    setPaused(false);
    if (startX === null || endX === null) return;
    const delta = startX - endX;
    if (Math.abs(delta) < 40) return;
    if (delta > 0) {
      goNext();
    } else {
      goPrev();
    }
  }

  return (
    <figure
      className="rounded-3xl overflow-hidden pothi-card relative select-none"
      role="region"
      aria-roledescription="carousel"
      aria-label="पावन दृश्य दर्शन"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") goNext();
        if (e.key === "ArrowLeft") goPrev();
      }}
      tabIndex={0}
    >
      <div className="relative w-full aspect-[16/9] overflow-hidden bg-[#FAF6EE]">
        {slides.map((slide, idx) => {
          const isCurrent = idx === activeIndex;
          return (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={slide.src}
              src={slide.src}
              alt={slide.alt}
              loading="eager"
              fetchPriority={idx === 0 ? "high" : "auto"}
              decoding="async"
              aria-hidden={!isCurrent}
              onError={(e) => {
                const img = e.currentTarget;
                if (img.dataset.retried) return;
                img.dataset.retried = "1";
                const base = slide.src.split("?")[0];
                img.src = `${base}?retry=${Date.now()}`;
              }}
              className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-700 ease-in-out ${
                isCurrent ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
              }`}
            />
          );
        })}

        {/* Artistic badge (Hindi/Localized) in open top-right sky */}
        <span
          className="absolute top-2.5 right-2.5 z-20 px-2.5 py-0.5 rounded-full text-[10px] font-medium tracking-wide pointer-events-none backdrop-blur-sm"
          style={{
            backgroundColor: "rgba(38, 24, 16, 0.58)",
            color: "#FAF6EE",
            border: "1px solid rgba(250, 246, 238, 0.25)",
          }}
        >
          {t("badgeArtistic")}
        </span>

        {/* Previous / Next subtle controls */}
        {total > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="पिछला दृश्य"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center cursor-pointer transition-opacity hover:opacity-100 opacity-85 backdrop-blur-sm"
              style={{
                backgroundColor: "rgba(38, 24, 16, 0.45)",
                color: "#FAF6EE",
                border: "1px solid rgba(250, 246, 238, 0.28)",
              }}
            >
              <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            <button
              type="button"
              onClick={goNext}
              aria-label="अगला दृश्य"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center cursor-pointer transition-opacity hover:opacity-100 opacity-85 backdrop-blur-sm"
              style={{
                backgroundColor: "rgba(38, 24, 16, 0.45)",
                color: "#FAF6EE",
                border: "1px solid rgba(250, 246, 238, 0.28)",
              }}
            >
              <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            {/* Bottom-center dot indicators */}
            <div
              className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-20 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full backdrop-blur-sm"
              style={{
                backgroundColor: "rgba(38, 24, 16, 0.42)",
                border: "1px solid rgba(250, 246, 238, 0.2)",
              }}
              role="tablist"
              aria-label="दृश्य चुनें"
            >
              {slides.map((slide, idx) => {
                const isCurrent = idx === activeIndex;
                return (
                  <button
                    key={slide.src}
                    type="button"
                    role="tab"
                    aria-selected={isCurrent}
                    aria-label={`दृश्य ${idx + 1}`}
                    onClick={() => setActiveIndex(idx)}
                    className={`h-2 rounded-full cursor-pointer transition-all duration-300 ${
                      isCurrent ? "w-5" : "w-2 opacity-65 hover:opacity-90"
                    }`}
                    style={{
                      backgroundColor: isCurrent ? "#F2D18A" : "#FAF6EE",
                    }}
                  />
                );
              })}
            </div>
          </>
        )}
      </div>
    </figure>
  );
}
