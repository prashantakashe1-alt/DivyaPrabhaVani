import type { MediaAsset } from "@/lib/schemas/spiritual";

/**
 * Approved Phase 2A Cohesive Traditional Indian Devotional Artworks
 * (Hand-painted Pahari/Kangra watercolor style matching DivyaPrabhaVani's Pothi theme).
 */
export const DEITY_ARTWORKS: Record<
  | "ganesh"
  | "hanuman"
  | "shiv"
  | "durga"
  | "lakshmi"
  | "surya"
  | "jyeshthaGauri"
  | "ganeshAarti"
  | "hanumanSundarkand"
  | "shivMahamrityunjaya"
  | "bhagavadGitaAdhyay15"
  | "dattaAarti"
  | "swamiSamarth"
  | "durgaKavach"
  | "kamakhyaKavach"
  | "ramRakshaKavach"
  | "narayanKavach"
  | "shivKavach"
  | "ganeshKavach"
  | "hanumanKavach"
  | "suryaKavach"
  | "shaniKavach"
  | "dattaKavach"
  | "lakshmiKavach"
  | "saraswatiKavach"
  | "navagrahaMandala"
  | "shivalingaLingashtakam",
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
  ganeshAarti: {
    publicPath: "/images/deities/shri-ganesh-aarti.jpg",
    alt: { hi: "श्री गणेश जी — सुखकर्ता दुःखहर्ता गणपति आरती हेतु पारंपरिक भारतीय कलात्मक चित्रण" },
    caption: { hi: "श्री गणपति आरती (सुखकर्ता दुःखहर्ता) — पारंपरिक भारतीय कला-शैली" },
    isAiGenerated: true,
    isRealPhoto: false,
  },
  hanumanSundarkand: {
    publicPath: "/images/deities/shri-hanuman-sundarkand.jpg",
    alt: { hi: "श्री हनुमान जी — संपूर्ण श्री सुंदरकांड पाठ हेतु पारंपरिक भारतीय कलात्मक चित्रण" },
    caption: { hi: "संपूर्ण श्री सुंदरकांड पाठ — पारंपरिक भारतीय कला-शैली" },
    isAiGenerated: true,
    isRealPhoto: false,
  },
  shivMahamrityunjaya: {
    publicPath: "/images/deities/bhagwan-shiv-mahamrityunjaya.jpg",
    alt: { hi: "भगवान श्री शिव — श्री महामृत्युंजय मंत्र हेतु पारंपरिक भारतीय कलात्मक चित्रण" },
    caption: { hi: "श्री महामृत्युंजय मंत्र — देवाधिदेव महादेव कला-शैली" },
    isAiGenerated: true,
    isRealPhoto: false,
  },
  bhagavadGitaAdhyay15: {
    publicPath: "/images/deities/bhagavad-gita-adhyay-15.jpg",
    alt: { hi: "श्रीमद्भगवद्गीता अध्याय १५ (पुरुषोत्तमयोग) — भगवान श्री कृष्ण का पारंपरिक भारतीय कलात्मक चित्रण" },
    caption: { hi: "श्रीमद्भगवद्गीता अध्याय १५ (पुरुषोत्तमयोग) — पारंपरिक भारतीय कला-शैली" },
    isAiGenerated: true,
    isRealPhoto: false,
  },
  dattaAarti: {
    publicPath: "/images/deities/shri-datta-aarti.jpg",
    alt: { hi: "भगवान श्री दत्तात्रेय — रुद्राक्ष जटामुकुट, औदुंबर वृक्ष, कामधेनु व चार श्वान सहित पारंपरिक महाराष्ट्र कलात्मक चित्रण" },
    caption: { hi: "भगवान श्री दत्तात्रेय (त्रिगुणात्मक त्रैमूर्ती) — पारंपरिक कला-शैली" },
    isAiGenerated: true,
    isRealPhoto: false,
  },
  swamiSamarth: {
    publicPath: "/images/deities/shri-swami-samarth.jpg",
    alt: { hi: "श्री स्वामी समर्थ महाराज (अक्कलकोट) — वटवृक्ष के नीचे अभय मुद्रा में विराजमान पारंपरिक महाराष्ट्र कलात्मक चित्रण" },
    caption: { hi: "श्री स्वामी समर्थ महाराज (अक्कलकोट) — भिऊ नकोस मी तुझ्या पाठीशी आहे" },
    isAiGenerated: true,
    isRealPhoto: false,
  },
  durgaKavach: {
    publicPath: "/images/deities/maa-durga-kavach.jpg",
    alt: { hi: "माँ दुर्गा — श्री दुर्गा कवचम् (देवी कवच) हेतु कलात्मक चित्रण" },
    caption: { hi: "श्री दुर्गा कवचम् (नवदुर्गा रक्षा-स्तुति)" },
    isAiGenerated: true,
    isRealPhoto: false,
  },
  kamakhyaKavach: {
    publicPath: "/images/deities/maa-kamakhya-kavach.jpg",
    alt: { hi: "माँ कामाख्या देवी — श्री कामाख्या कवचम् हेतु कलात्मक चित्रण" },
    caption: { hi: "नीलाचल निवासिनी माँ कामाख्या देवी" },
    isAiGenerated: true,
    isRealPhoto: false,
  },
  ramRakshaKavach: {
    publicPath: "/images/deities/shri-ram-raksha-kavach.jpg",
    alt: { hi: "प्रभु श्री राम — श्री राम रक्षा स्तोत्र (राम कवच) हेतु प्रभातकालीन कलात्मक चित्रण" },
    caption: { hi: "प्रभु श्री रामचन्द्र — श्री राम रक्षा स्तोत्र" },
    isAiGenerated: true,
    isRealPhoto: false,
  },
  narayanKavach: {
    publicPath: "/images/deities/shri-narayan-kavach.jpg",
    alt: { hi: "भगवान श्री विष्णु (नारायण) — श्री नारायण कवचम् हेतु प्रभातकालीन कलात्मक चित्रण" },
    caption: { hi: "भगवान श्री नारायण — श्री नारायण कवचम्" },
    isAiGenerated: true,
    isRealPhoto: false,
  },
  shivKavach: {
    publicPath: "/images/deities/bhagwan-shiv-kavach.jpg",
    alt: { hi: "भगवान श्री शिव — श्री शिव कवचम् हेतु हिमालयी प्रभातकालीन कलात्मक चित्रण" },
    caption: { hi: "देवाधिदेव महादेव — श्री शिव कवचम्" },
    isAiGenerated: true,
    isRealPhoto: false,
  },
  ganeshKavach: {
    publicPath: "/images/deities/shri-ganesh-kavach.jpg",
    alt: { hi: "श्री गणेश जी — श्री गणेश कवचम् हेतु प्रभातकालीन कलात्मक चित्रण" },
    caption: { hi: "विघ्नहर्ता श्री गणेश — श्री गणेश कवचम्" },
    isAiGenerated: true,
    isRealPhoto: false,
  },
  hanumanKavach: {
    publicPath: "/images/deities/shri-hanuman-kavach.jpg",
    alt: { hi: "श्री हनुमान जी — श्री हनुमान कवचम् हेतु प्रभातकालीन कलात्मक चित्रण" },
    caption: { hi: "संकटमोचन श्री हनुमान — श्री हनुमान कवचम्" },
    isAiGenerated: true,
    isRealPhoto: false,
  },
  suryaKavach: {
    publicPath: "/images/deities/bhagwan-surya-kavach.jpg",
    alt: { hi: "भगवान श्री सूर्यदेव — श्री सूर्य कवचम् हेतु अरुणोदय कलात्मक चित्रण" },
    caption: { hi: "भगवान श्री सूर्यदेव — श्री सूर्य कवचम्" },
    isAiGenerated: true,
    isRealPhoto: false,
  },
  shaniKavach: {
    publicPath: "/images/deities/bhagwan-shani-kavach.jpg",
    alt: { hi: "भगवान श्री शनिदेव — श्री शनि वज्रपंजर कवचम् हेतु सौम्य कलात्मक चित्रण" },
    caption: { hi: "न्यायप्रिय भगवान श्री शनिदेव — श्री शनि वज्रपंजर कवचम्" },
    isAiGenerated: true,
    isRealPhoto: false,
  },
  dattaKavach: {
    publicPath: "/images/deities/shri-datta-aarti.jpg",
    alt: { hi: "भगवान श्री दत्तात्रेय — रुद्राक्ष जटामुकुट एवं औदुंबर वृक्ष सहित श्री दत्त वज्र कवचम् चित्रण" },
    caption: { hi: "भगवान श्री दत्तात्रेय — श्री दत्त वज्र कवचम्" },
    isAiGenerated: true,
    isRealPhoto: false,
  },
  lakshmiKavach: {
    publicPath: "/images/deities/maa-lakshmi-kavach.jpg",
    alt: { hi: "माँ महालक्ष्मी — कमल आसन पर विराजमान श्री महालक्ष्मी कवचम् चित्रण" },
    caption: { hi: "माँ महालक्ष्मी — श्री महालक्ष्मी कवचम्" },
    isAiGenerated: true,
    isRealPhoto: false,
  },
  saraswatiKavach: {
    publicPath: "/images/deities/maa-saraswati-kavach.jpg",
    alt: { hi: "माँ सरस्वती — वीणा एवं श्वेत कमल सहित श्री सरस्वती कवचम् चित्रण" },
    caption: { hi: "विद्यादात्री माँ सरस्वती — श्री सरस्वती कवचम्" },
    isAiGenerated: true,
    isRealPhoto: false,
  },
  navagrahaMandala: {
    publicPath: "/images/deities/navagraha-mandala.jpg",
    alt: { hi: "श्री नवग्रह मंडल — मध्य में भगवान सूर्य नारायण एवं चारों ओर आठ ग्रह देवताओं का पारंपरिक भारतीय कलात्मक चित्रण" },
    caption: { hi: "श्री नवग्रह मंडल (सूर्य नारायण केंद्रित) — पारंपरिक भारतीय कला-शैली" },
    isAiGenerated: true,
    isRealPhoto: false,
  },
  shivalingaLingashtakam: {
    publicPath: "/images/deities/shivalinga-lingashtakam.jpg",
    alt: { hi: "पावन श्री शिवलिंग — त्रिपुंड्र भस्म, बेलपत्र, पुष्प एवं स्वर्ण कलश से अभिषेक का पारंपरिक भारतीय कलात्मक चित्रण" },
    caption: { hi: "पावन श्री सदाशिव लिंग अभिषेक — पारंपरिक भारतीय कला-शैली" },
    isAiGenerated: true,
    isRealPhoto: false,
  },
};
