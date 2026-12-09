import type { MediaAsset } from "@/lib/schemas/spiritual";

/**
 * Approved Phase 2A Cohesive Traditional Indian Devotional Artworks
 * (Hand-painted Pahari/Kangra watercolor style matching DivyaPrabhaVani's Pothi theme).
 */
export const DEITY_ARTWORKS: Record<
  "ganesh" | "hanuman" | "shiv" | "durga" | "lakshmi" | "surya" | "jyeshthaGauri",
  MediaAsset
> = {
  ganesh: {
    publicPath: "/images/deities/shri-ganesh.jpg?v=2",
    alt: { hi: "श्री गणेश जी — कमल आसन पर विराजमान पारंपरिक भारतीय कलात्मक चित्रण" },
    caption: { hi: "श्री गणेश वंदना — पारंपरिक भारतीय कला-शैली" },
    isAiGenerated: true,
    isRealPhoto: false,
  },
  hanuman: {
    publicPath: "/images/deities/shri-hanuman.jpg?v=2",
    alt: { hi: "श्री हनुमान जी — प्रातःकालीन ध्यान एवं भक्ति मुद्रा में कलात्मक चित्रण" },
    caption: { hi: "संकटमोचन श्री हनुमान — पारंपरिक भारतीय कला-शैली" },
    isAiGenerated: true,
    isRealPhoto: false,
  },
  shiv: {
    publicPath: "/images/deities/bhagwan-shiv.jpg?v=2",
    alt: { hi: "भगवान श्री शिव — हिमालय में शांत ध्यानस्थ मुद्रा का कलात्मक चित्रण" },
    caption: { hi: "देवाधिदेव महादेव — पारंपरिक भारतीय कला-शैली" },
    isAiGenerated: true,
    isRealPhoto: false,
  },
  durga: {
    publicPath: "/images/deities/maa-durga.jpg",
    alt: { hi: "माँ दुर्गा — सौम्य एवं करुणामयी मातृ-स्वरूप का पारंपरिक कलात्मक चित्रण" },
    caption: { hi: "माँ दुर्गा भवानी — पारंपरिक भारतीय कला-शैली" },
    isAiGenerated: true,
    isRealPhoto: false,
  },
  lakshmi: {
    publicPath: "/images/deities/maa-lakshmi.jpg?v=2",
    alt: { hi: "माँ महालक्ष्मी — कमल आसन पर पद्मासन में विराजमान पारंपरिक कलात्मक चित्रण" },
    caption: { hi: "माँ महालक्ष्मी — पारंपरिक भारतीय कला-शैली" },
    isAiGenerated: true,
    isRealPhoto: false,
  },
  surya: {
    publicPath: "/images/deities/bhagwan-surya.jpg",
    alt: { hi: "भगवान श्री सूर्यदेव — अरुणोदय की स्वर्णिम आभा में पारंपरिक कलात्मक चित्रण" },
    caption: { hi: "भगवान श्री सूर्यदेव — अरुणोदय कला-शैली" },
    isAiGenerated: true,
    isRealPhoto: false,
  },
  jyeshthaGauri: {
    publicPath: "/images/deities/jyeshtha-gauri-original.jpg",
    alt: { hi: "ज्येष्ठा गौरी (महालक्ष्मी-गौरी) — पारंपरिक पूजन एवं अलंकरण का वास्तविक छायाचित्र" },
    caption: { hi: "पावन ज्येष्ठा गौरी दर्शन — पारंपरिक पूजन" },
    isAiGenerated: false,
    isRealPhoto: true,
  },
};
