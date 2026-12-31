/**
 * Offline Astronomical Hindu Panchang Tithi Calculator (Mumbai / IST Sunrise)
 *
 * Uses Meeus solar & lunar ecliptic longitudes with Lahiri ayanamsha (~24.22°)
 * to compute the exact sunrise Hindu Tithi for any Gregorian date (YYYY-MM-DD):
 * - Marathi (`mr`): Amanta lunar month system + `पौर्णिमा`
 * - Hindi (`hi`): Purnimanta lunar month system + `पूर्णिमा`
 */

const TITHIS_MR = [
  "प्रतिपदा",
  "द्वितीया",
  "तृतीया",
  "चतुर्थी",
  "पंचमी",
  "षष्ठी",
  "सप्तमी",
  "अष्टमी",
  "नवमी",
  "दशमी",
  "एकादशी",
  "द्वादशी",
  "त्रयोदशी",
  "चतुर्दशी",
  "पौर्णिमा",
  "प्रतिपदा",
  "द्वितीया",
  "तृतीया",
  "चतुर्थी",
  "पंचमी",
  "षष्ठी",
  "सप्तमी",
  "अष्टमी",
  "नवमी",
  "दशमी",
  "एकादशी",
  "द्वादशी",
  "त्रयोदशी",
  "चतुर्दशी",
  "अमावस्या",
];

const TITHIS_HI = [
  "प्रतिपदा",
  "द्वितीया",
  "तृतीया",
  "चतुर्थी",
  "पंचमी",
  "षष्ठी",
  "सप्तमी",
  "अष्टमी",
  "नवमी",
  "दशमी",
  "एकादशी",
  "द्वादशी",
  "त्रयोदशी",
  "चतुर्दशी",
  "पूर्णिमा",
  "प्रतिपदा",
  "द्वितीया",
  "तृतीया",
  "चतुर्थी",
  "पंचमी",
  "षष्ठी",
  "सप्तमी",
  "अष्टमी",
  "नवमी",
  "दशमी",
  "एकादशी",
  "द्वादशी",
  "त्रयोदशी",
  "चतुर्दशी",
  "अमावस्या",
];

const LUNAR_MONTHS = [
  "चैत्र",
  "वैशाख",
  "ज्येष्ठ",
  "आषाढ",
  "श्रावण",
  "भाद्रपद",
  "आश्विन",
  "कार्तिक",
  "मार्गशीर्ष",
  "पौष",
  "माघ",
  "फाल्गुन",
];

function mod360(x: number): number {
  return ((x % 360) + 360) % 360;
}

function jdFromUtc(y: number, m: number, d: number, hourUtc = 1.5): number {
  let yr = y;
  let mo = m;
  if (mo <= 2) {
    yr -= 1;
    mo += 12;
  }
  const A = Math.floor(yr / 100);
  const B = 2 - A + Math.floor(A / 4);
  return (
    Math.floor(365.25 * (yr + 4716)) +
    Math.floor(30.6001 * (mo + 1)) +
    d +
    hourUtc / 24 +
    B -
    1524.5
  );
}

function sunLongitude(jd: number): number {
  const T = (jd - 2451545.0) / 36525.0;
  const L0 = mod360(280.46646 + 36000.76983 * T + 0.0003032 * T * T);
  const M = (mod360(357.52911 + 35999.05029 * T - 0.0001537 * T * T) * Math.PI) / 180;
  const C =
    (1.914602 - 0.004817 * T) * Math.sin(M) +
    (0.019993 - 0.000101 * T) * Math.sin(2 * M) +
    0.000289 * Math.sin(3 * M);
  return mod360(L0 + C);
}

function moonLongitude(jd: number): number {
  const T = (jd - 2451545.0) / 36525.0;
  const Lp = mod360(218.3164477 + 481267.88123421 * T);
  const D = (mod360(297.8501921 + 445267.1114034 * T) * Math.PI) / 180;
  const M = (mod360(357.5291092 + 35999.0502909 * T) * Math.PI) / 180;
  const Mp = (mod360(134.9633964 + 477198.8675055 * T) * Math.PI) / 180;
  const F = (mod360(93.272095 + 483202.0175233 * T) * Math.PI) / 180;

  const lon =
    Lp +
    6.288774 * Math.sin(Mp) +
    1.274027 * Math.sin(2 * D - Mp) +
    0.658314 * Math.sin(2 * D) +
    0.213618 * Math.sin(2 * Mp) -
    0.185116 * Math.sin(M) -
    0.114332 * Math.sin(2 * F) +
    0.058793 * Math.sin(2 * D - 2 * Mp) +
    0.057066 * Math.sin(2 * D - M - Mp) +
    0.053322 * Math.sin(2 * D + Mp) +
    0.045758 * Math.sin(2 * D - M) -
    0.040923 * Math.sin(M - Mp) -
    0.03472 * Math.sin(D) -
    0.030383 * Math.sin(M + Mp);

  return mod360(lon);
}

/**
 * Returns sunrise Hindu Panchang Tithi strings in Marathi (Amanta) and Hindi (Purnimanta)
 * for any `YYYY-MM-DD` date.
 */
export function getHinduTithiForDate(istDateKey: string): {
  panchang_mr: string;
  panchang_hi: string;
} {
  const [y, m, d] = istDateKey.split("-").map(Number);
  const year = y || 2027;
  const month = m || 1;
  const day = d || 1;

  // 07:00 AM IST = 01:30 UTC (Mumbai/India sunrise reference)
  const jd = jdFromUtc(year, month, day, 1.5);
  const sLon = sunLongitude(jd);
  const mLon = moonLongitude(jd);
  const diff = mod360(mLon - sLon);
  const tIdx = Math.min(29, Math.max(0, Math.floor(diff / 12)));
  const paksha = tIdx < 15 ? "शुक्ल" : "कृष्ण";

  // Refine previous New Moon (Amavasya) to determine Amanta solar rashi
  let jdNm = jd - (diff / 360) * 29.530588;
  for (let i = 0; i < 3; i++) {
    let delta = mod360(moonLongitude(jdNm) - sunLongitude(jdNm) + 180) - 180;
    if (delta > 180) delta -= 360;
    jdNm -= delta / 12.190749;
  }

  // Lahiri Ayanamsha (~24.22° for 2026–2027)
  const ayanamsha = 24.22;
  const sunSidereal = mod360(sunLongitude(jdNm) - ayanamsha);
  const amantaIdx = (Math.floor(sunSidereal / 30) + 1) % 12;
  const purnimantaIdx = (amantaIdx + (tIdx >= 15 ? 1 : 0)) % 12;

  const isPurnimaOrAmavasya = tIdx === 14 || tIdx === 29;
  const panchang_mr = isPurnimaOrAmavasya
    ? `${LUNAR_MONTHS[amantaIdx]} ${TITHIS_MR[tIdx]}`
    : `${LUNAR_MONTHS[amantaIdx]} ${paksha} ${TITHIS_MR[tIdx]}`;
  const panchang_hi = isPurnimaOrAmavasya
    ? `${LUNAR_MONTHS[purnimantaIdx]} ${TITHIS_HI[tIdx]}`
    : `${LUNAR_MONTHS[purnimantaIdx]} ${paksha} ${TITHIS_HI[tIdx]}`;

  return { panchang_mr, panchang_hi };
}
