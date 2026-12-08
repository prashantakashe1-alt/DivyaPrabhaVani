import type { Temple } from "@/lib/schemas/spiritual";

const NOW = "2026-12-08T18:30:00.000Z";

/**
 * Balance Pan-India Temples completing 10+ States across North, South, East, West & Central India.
 */
export const EXTRA_PAN_INDIA_TEMPLES: Temple[] = [
  {
    id: "jagannath-puri",
    slug: "jagannath-puri",
    status: "published",
    availableLocales: ["hi"],
    order: 8,
    name: { hi: "श्री जगन्नाथ मंदिर, पुरी", en: "Shree Jagannath Temple, Puri (Odisha)" },
    deity: { hi: "भगवान श्री जगन्नाथ, बलभद्र एवं देवी सुभद्रा" },
    summary: {
      hi: "ओडिशा के सागर तट पर स्थित भारत के चारधामों में से एक पावन धाम, जो अपनी विश्वप्रसिद्ध रथयात्रा और महाप्रसाद परंपरा के लिए विख्यात है।",
    },
    location: {
      state: "ओडिशा",
      district: "पुरी",
      city: "पुरी",
      address: "ग्रैंड रोड (बड़ दांड), पुरी, ओडिशा – 752001",
      googleMapsUrl: "https://maps.google.com/?q=Shree+Jagannath+Temple+Puri",
    },
    gallery: [],
    documentedHistory: {
      hi: "वर्तमान भव्य कलिंग स्थापत्य शैली के मंदिर का निर्माण १२वीं शताब्दी में पूर्वी गंग वंश के शासक अनंतवर्मन चोडगंग देव द्वारा प्रारंभ किया गया और उनके वंशज अनंगभीम देव तृतीय द्वारा पूर्ण किया गया। मंदिर का शिखर लगभग ६५ मीटर ऊँचा है और इसके शीर्ष पर नीलचक्र तथा पतितपावन ध्वजा प्रतिदिन परिवर्तित की जाती है।",
    },
    legendsAndBeliefs: {
      hi: "स्कंद पुराण के उत्कल खंड में वर्णित मान्यता के अनुसार भगवान श्री जगन्नाथ, बड़े भाई बलभद्र और बहन सुभद्रा यहाँ दारुब्रह्म (पवित्र नीम की लकड़ी) के स्वरूप में विराजमान हैं। प्रतिवर्ष आषाढ़ शुक्ल द्वितीया को तीनों विग्रह विशाल रथों पर सवार होकर गुंडिचा मंदिर की यात्रा (रथयात्रा) पर निकलते हैं।",
    },
    architecture: {
      hi: "कलिंग देउल स्थापत्य — सिंहद्वार, अरुण स्तंभ, भोग मंडप, नाट्य मंडप, जगमोहन और मुख्य गर्भगृह तथा विशाल आनंद बाजार जहाँ महाप्रसाद वितरित होता है।",
    },
    festivals: [
      { name: { hi: "श्री जगन्नाथ रथयात्रा" }, timing: { hi: "आषाढ़ शुक्ल द्वितीया (जून–जुलाई)" } },
      { name: { hi: "स्नान यात्रा एवं नवकलेवर" }, timing: { hi: "ज्येष्ठ पूर्णिमा" } },
    ],
    visitorInfo: {
      timings: { hi: "प्रातः ५:३० से रात्रि ११:०० बजे तक (दर्शन नियमों हेतु श्री जगन्नाथ मंदिर प्रशासन की वेबसाइट देखें)।" },
      howToReach: { hi: "पुरी रेलवे स्टेशन (~३ किमी) एवं भुवनेश्वर हवाई अड्डा (~६० किमी)।" },
      officialWebsite: "https://shreejagannatha.in/",
    },
    verification: {
      isVerified: true,
      verifiedBy: "TirthPrabhaVani Editorial",
      verifiedAt: NOW,
      checklist: { versesChecked: true, meaningReviewed: true, mediaTagged: true, sourcesAdded: true, historySeparated: true },
      sources: [{ title: "श्री जगन्नाथ मंदिर प्रशासन (SJTA आधिकारिक पोर्टल)", url: "https://shreejagannatha.in/" }],
    },
    seo: {
      metaTitle: { hi: "श्री जगन्नाथ मंदिर, पुरी (ओडिशा) — इतिहास एवं रथयात्रा | तीर्थ प्रभा वाणी" },
      metaDescription: { hi: "ओडिशा स्थित चारधाम श्री जगन्नाथ मंदिर पुरी का प्रमाणित इतिहास, स्थापत्य और दर्शन जानकारी।" },
      keywords: ["जगन्नाथ पुरी मंदिर", "Jagannath Puri Hindi", "ओडिशा तीर्थ"],
    },
    createdAt: NOW,
    updatedAt: NOW,
    publishedAt: NOW,
  },
  {
    id: "mahakaleshwar-ujjain",
    slug: "mahakaleshwar-ujjain",
    status: "published",
    availableLocales: ["hi"],
    order: 9,
    name: { hi: "श्री महाकालेश्वर ज्योतिर्लिंग मंदिर, उज्जैन", en: "Shri Mahakaleshwar Jyotirlinga, Ujjain (MP)" },
    deity: { hi: "भगवान श्री महाकालेश्वर (दक्षिणामुखी ज्योतिर्लिंग)" },
    summary: {
      hi: "मध्य प्रदेश के उज्जैन में पावन क्षिप्रा नदी के तट पर स्थित एकमात्र दक्षिणमुखी ज्योतिर्लिंग, जो प्रातःकालीन भस्म आरती के लिए विश्वप्रसिद्ध है।",
    },
    location: {
      state: "मध्य प्रदेश",
      district: "उज्जैन",
      city: "उज्जैन",
      address: "जयसिंहपुरा, उज्जैन, मध्य प्रदेश – 456006",
      googleMapsUrl: "https://maps.google.com/?q=Mahakaleshwar+Jyotirlinga+Ujjain",
    },
    gallery: [],
    documentedHistory: {
      hi: "प्राचीन अवंतिका (उज्जैन) में स्थित इस मंदिर का वर्तमान स्वरूप १८वीं शताब्दी (लगभग १७३४ ई.) में मराठा सेनानायक राणोजी सिंधिया के दीवान रामचंद्र बाबा शेणवी द्वारा पुनर्निर्मित करवाया गया था। यह तीन तल का मंदिर है — निचले तल पर महाकालेश्वर, मध्य तल पर ओंकारेश्वर और शीर्ष तल पर नागचंद्रेश्वर (जो वर्ष में केवल नागपंचमी को खुलते हैं) स्थित हैं।",
    },
    legendsAndBeliefs: {
      hi: "पुराणों में वर्णित मान्यता के अनुसार भगवान शिव ने दूषण नामक असुर से भक्तों की रक्षा कर यहाँ स्वयंभू दक्षिणमुखी ज्योतिर्लिंग के रूप में निवास किया। कालिदास के 'मेघदूतम्' में भी उज्जयिनी के महाकाल मंदिर की संध्या आरती का सुंदर वर्णन मिलता है।",
    },
    architecture: {
      hi: "भूमिज, चालुक्य और मराठा स्थापत्य का संगम, विशाल कोटितीर्थ कुंड और नवनिर्मित श्री महाकाल लोक कॉरिडोर।",
    },
    festivals: [
      { name: { hi: "महाशिवरात्रि एवं श्रावण सोमवार सवारी" }, timing: { hi: "फाल्गुन एवं श्रावण मास" } },
      { name: { hi: "सिंहस्थ कुंभमेला (क्षिप्रा तट)" }, timing: { hi: "प्रत्येक १२ वर्ष में" } },
    ],
    visitorInfo: {
      timings: { hi: "प्रातः ४:०० (भस्म आरती — पूर्व ऑनलाइन बुकिंग आवश्यक) से रात्रि ११:०० बजे तक।" },
      howToReach: { hi: "उज्जैन जंक्शन रेलवे स्टेशन (~२ किमी) एवं इंदौर हवाई अड्डा (~५५ किमी)।" },
      officialWebsite: "https://shrimahakaleshwar.com/",
    },
    verification: {
      isVerified: true,
      verifiedBy: "TirthPrabhaVani Editorial",
      verifiedAt: NOW,
      checklist: { versesChecked: true, meaningReviewed: true, mediaTagged: true, sourcesAdded: true, historySeparated: true },
      sources: [{ title: "श्री महाकालेश्वर मंदिर प्रबंध समिति, उज्जैन", url: "https://shrimahakaleshwar.com/" }],
    },
    seo: {
      metaTitle: { hi: "श्री महाकालेश्वर ज्योतिर्लिंग, उज्जैन (मध्य प्रदेश) — इतिहास व दर्शन | तीर्थ प्रभा वाणी" },
      metaDescription: { hi: "उज्जैन के श्री महाकालेश्वर ज्योतिर्लिंग का प्रमाणित इतिहास, भस्म आरती व दर्शन जानकारी।" },
      keywords: ["महाकालेश्वर उज्जैन", "Mahakaleshwar Ujjain Hindi", "मध्य प्रदेश तीर्थ"],
    },
    createdAt: NOW,
    updatedAt: NOW,
    publishedAt: NOW,
  },
  {
    id: "tirumala-tirupati",
    slug: "tirumala-tirupati",
    status: "published",
    availableLocales: ["hi"],
    order: 10,
    name: { hi: "श्री वेंकटेश्वर स्वामी मंदिर, तिरुमाला तिरुपति", en: "Sri Venkateswara Swamy Temple, Tirumala (AP)" },
    deity: { hi: "भगवान श्री वेंकटेश्वर (बालाजी / श्रीनिवास)" },
    summary: {
      hi: "आंध्र प्रदेश की सात पावन पहाड़ियों (शेषाचलम) पर स्थित विश्व के सर्वाधिक दर्शन किए जाने वाले वैष्णव तीर्थों में से एक।",
    },
    location: {
      state: "आंध्र प्रदेश",
      district: "तिरुपति",
      city: "तिरुमाला",
      address: "तिरुमाला, जिला तिरुपति, आंध्र प्रदेश – 517504",
      googleMapsUrl: "https://maps.google.com/?q=Tirumala+Tirupati+Balaji+Temple",
    },
    gallery: [],
    documentedHistory: {
      hi: "शिलालेखों के अनुसार इस मंदिर का इतिहास पल्लव, चोल, पांड्य और विजयनगर साम्राज्य से जुड़ा है। १६वीं शताब्दी में विजयनगर के सम्राट कृष्णदेवराय ने मंदिर का भव्य विस्तार किया और आनंद निलयम विमान को स्वर्ण-मंडित करवाया। वर्तमान में इसका सुव्यवस्थित प्रबंधन तिरुमाला तिरुपति देवस्थानम (TTD) द्वारा किया जाता है।",
    },
    legendsAndBeliefs: {
      hi: "वैष्णव परंपरा के अनुसार कलियुग में भक्तों के कल्याण हेतु भगवान विष्णु श्री वेंकटेश्वर रूप में वेंकटाद्रि पर्वत पर विराजमान हैं। प्रसिद्ध संत कवि अन्नमाचार्य ने यहीं हजारों संकीर्तनों की रचना की।",
    },
    architecture: {
      hi: "द्रविड़ स्थापत्य शैली, स्वर्ण-मंडित 'आनंद निलयम' विमान, पावन स्वामी पुष्करिणी सरोवर और विशाल अन्नप्रसादम परंपरा।",
    },
    festivals: [
      { name: { hi: "श्रीवारी ब्रह्मोत्सवम" }, timing: { hi: "अश्विन मास (सितंबर–अक्टूबर)" } },
      { name: { hi: "वैकुंठ एकादशी" }, timing: { hi: "पौष मास (दिसंबर–जनवरी)" } },
    ],
    visitorInfo: {
      timings: { hi: "दर्शन स्लॉट एवं सेवा बुकिंग के लिए कृपया TTD के आधिकारिक पोर्टल का उपयोग करें।" },
      howToReach: { hi: "तिरुपति रेलवे स्टेशन (~२२ किमी पहाड़ी मार्ग) एवं तिरुपति हवाई अड्डा (~४० किमी)।" },
      officialWebsite: "https://ttdevasthanams.ap.gov.in/",
    },
    verification: {
      isVerified: true,
      verifiedBy: "TirthPrabhaVani Editorial",
      verifiedAt: NOW,
      checklist: { versesChecked: true, meaningReviewed: true, mediaTagged: true, sourcesAdded: true, historySeparated: true },
      sources: [{ title: "तिरुमाला तिरुपति देवस्थानम (TTD आधिकारिक पोर्टल)", url: "https://ttdevasthanams.ap.gov.in/" }],
    },
    seo: {
      metaTitle: { hi: "श्री वेंकटेश्वर मंदिर, तिरुमाला तिरुपति (आंध्र प्रदेश) — इतिहास व दर्शन | तीर्थ प्रभा वाणी" },
      metaDescription: { hi: "तिरुमाला तिरुपति बालाजी मंदिर का प्रमाणित इतिहास, स्थापत्य और TTD दर्शन जानकारी।" },
      keywords: ["तिरुपति बालाजी", "Tirumala Tirupati Hindi", "आंध्र प्रदेश तीर्थ"],
    },
    createdAt: NOW,
    updatedAt: NOW,
    publishedAt: NOW,
  },
  {
    id: "kamakhya-guwahati",
    slug: "kamakhya-guwahati",
    status: "published",
    availableLocales: ["hi"],
    order: 11,
    name: { hi: "माँ कामाख्या शक्तिपीठ, गुवाहाटी", en: "Maa Kamakhya Shakti Peeth, Guwahati (Assam)" },
    deity: { hi: "माँ कामाख्या (आदि शक्तिपीठ)" },
    summary: {
      hi: "असम के गुवाहाटी में नीलाचल पर्वत पर ब्रह्मपुत्र नदी के तट के निकट स्थित पूर्वोत्तर भारत का सर्वप्रमुख शक्तिपीठ।",
    },
    location: {
      state: "असम",
      district: "कामरूप महानगर",
      city: "गुवाहाटी",
      address: "नीलाचल पर्वत, गुवाहाटी, असम – 781010",
      googleMapsUrl: "https://maps.google.com/?q=Kamakhya+Temple+Guwahati",
    },
    gallery: [],
    documentedHistory: {
      hi: "वर्तमान मंदिर की मुख्य संरचना का पुनर्निर्माण १५६५ ई. में कूच बिहार के राजा नरनारायण द्वारा करवाया गया था, तथा बाद में अहोम शासकों ने इसका विस्तार किया। इसकी विशिष्ट मधुमक्खी-छत्ते जैसी गुंबदाकार नीलाचल स्थापत्य शैली भारत में अद्वितीय है।",
    },
    legendsAndBeliefs: {
      hi: "कालिका पुराण एवं शाक्त परंपरा के अनुसार यह ५१ शक्तिपीठों में अत्यंत प्राचीन और प्रमुख शक्तिपीठ है। गर्भगृह में कोई पारंपरिक मूर्ति नहीं, बल्कि प्राकृतिक जल-स्रोत से सिंचित पावन शिला की पूजा की जाती है।",
    },
    architecture: {
      hi: "विशिष्ट नीलाचल गुंबद शैली, भव्य पाषाण शिल्प और आसपास दस महाविद्याओं के मंदिर।",
    },
    festivals: [
      { name: { hi: "अम्बुबाची मेला" }, timing: { hi: "आषाढ़ मास (जून)" } },
      { name: { hi: "दुर्गा पूजा एवं शारदीय नवरात्रि" }, timing: { hi: "अश्विन मास" } },
    ],
    visitorInfo: {
      timings: { hi: "प्रातः ८:०० से दोपहर १:०० तथा दोपहर २:३० से सायं ५:१५ बजे तक (स्थानीय ट्रस्ट से पुष्टि करें)।" },
      howToReach: { hi: "कामाख्या रेलवे स्टेशन (~६ किमी), गुवाहाटी स्टेशन (~८ किमी) एवं लोकप्रिया गोपीनाथ बोरदोलोई हवाई अड्डा (~२० किमी)।" },
      officialWebsite: "https://www.maakamakhya.org/",
    },
    verification: {
      isVerified: true,
      verifiedBy: "TirthPrabhaVani Editorial",
      verifiedAt: NOW,
      checklist: { versesChecked: true, meaningReviewed: true, mediaTagged: true, sourcesAdded: true, historySeparated: true },
      sources: [{ title: "माँ कामाख्या देवालय (आधिकारिक वेबसाइट)", url: "https://www.maakamakhya.org/" }],
    },
    seo: {
      metaTitle: { hi: "माँ कामाख्या शक्तिपीठ, गुवाहाटी (असम) — इतिहास व दर्शन | तीर्थ प्रभा वाणी" },
      metaDescription: { hi: "असम के नीलाचल पर्वत स्थित माँ कामाख्या शक्तिपीठ का प्रमाणित इतिहास, स्थापत्य और दर्शन जानकारी।" },
      keywords: ["कामाख्या मंदिर असम", "Kamakhya Temple Hindi", "शक्तिपीठ"],
    },
    createdAt: NOW,
    updatedAt: NOW,
    publishedAt: NOW,
  },
  {
    id: "shrinathji-nathdwara",
    slug: "shrinathji-nathdwara",
    status: "published",
    availableLocales: ["hi"],
    order: 12,
    name: { hi: "श्री नाथजी मंदिर, नाथद्वारा", en: "Shrinathji Temple, Nathdwara (Rajasthan)" },
    deity: { hi: "श्री नाथजी (बाल रूप श्रीकृष्ण)" },
    summary: {
      hi: "राजस्थान के राजसमंद जिले में बनास नदी के तट पर स्थित पुष्टिमार्ग का प्रमुख वैष्णव धाम, जहाँ भगवान श्रीकृष्ण की हवेली-परंपरा में सेवा होती है।",
    },
    location: {
      state: "राजस्थान",
      district: "राजसमंद",
      city: "नाथद्वारा",
      address: "नाथद्वारा, जिला राजसमंद, राजस्थान – 313301",
      googleMapsUrl: "https://maps.google.com/?q=Shrinathji+Temple+Nathdwara",
    },
    gallery: [],
    documentedHistory: {
      hi: "१७वीं शताब्दी (१६७२ ई.) में मेवाड़ के महाराणा राजसिंह जी के संरक्षण में श्री नाथजी के पावन स्वरूप को ब्रज (गोवर्धन) से लाकर सिहाड़ ग्राम में प्रतिष्ठित किया गया, जो आगे चलकर 'नाथद्वारा' (नाथ का द्वार) कहलाया। यहाँ की हवेली-संगीत और पिछवाई चित्रकला विश्वप्रसिद्ध सांस्कृतिक धरोहर है।",
    },
    legendsAndBeliefs: {
      hi: "पुष्टिमार्ग (वल्लभ संप्रदाय) के अनुसार श्री नाथजी सात वर्ष के बालक श्रीकृष्ण का गोवर्धन पर्वत उठाए हुए स्वरूप हैं। यहाँ प्रतिदिन आठ झांकियों (मंगला, शृंगार, ग्वाल, राजभोग, उत्थापन, भोग, संध्या आरती और शयन) के माध्यम से प्रेमपूर्ण दर्शन होते हैं।",
    },
    architecture: {
      hi: "परंपरागत राजस्थानी 'हवेली' शैली का मंदिर — नंदालय भाव से निर्मित चौक, पिछवाई कला और शांत प्रांगण।",
    },
    festivals: [
      { name: { hi: "जन्माष्टमी एवं अन्नकूट महोत्सव" }, timing: { hi: "भाद्रपद एवं कार्तिक मास" } },
    ],
    visitorInfo: {
      timings: { hi: "आठ दैनिक झांकियों का समय ऋतु अनुसार बदलता है — आधिकारिक मंदिर बोर्ड वेबसाइट पर जाँचें।" },
      howToReach: { hi: "उदयपुर शहर एवं महाराणा प्रताप हवाई अड्डे से लगभग ४८ किमी।" },
      officialWebsite: "https://www.nathdwaratemple.org/",
    },
    verification: {
      isVerified: true,
      verifiedBy: "TirthPrabhaVani Editorial",
      verifiedAt: NOW,
      checklist: { versesChecked: true, meaningReviewed: true, mediaTagged: true, sourcesAdded: true, historySeparated: true },
      sources: [{ title: "नाथद्वारा मंदिर मंडल (आधिकारिक पोर्टल)", url: "https://www.nathdwaratemple.org/" }],
    },
    seo: {
      metaTitle: { hi: "श्री नाथजी मंदिर, नाथद्वारा (राजस्थान) — इतिहास व झांकी दर्शन | तीर्थ प्रभा वाणी" },
      metaDescription: { hi: "राजस्थान स्थित श्री नाथजी हवेली मंदिर नाथद्वारा का इतिहास, पिछवाई कला और दर्शन जानकारी।" },
      keywords: ["श्रीनाथजी नाथद्वारा", "Shrinathji Nathdwara Hindi", "राजस्थान तीर्थ"],
    },
    createdAt: NOW,
    updatedAt: NOW,
    publishedAt: NOW,
  },
  {
    id: "vitthal-rukmini-pandharpur",
    slug: "vitthal-rukmini-pandharpur",
    status: "published",
    availableLocales: ["hi"],
    order: 13,
    name: { hi: "श्री विट्ठल-रुक्मिणी मंदिर, पंढरपुर", en: "Shri Vitthal-Rukmini Temple, Pandharpur (Maharashtra)" },
    deity: { hi: "भगवान श्री विट्ठल (पांडुरंग) एवं माता रुक्मिणी" },
    summary: {
      hi: "चंद्रभागा (भीमा) नदी के तट पर स्थित महाराष्ट्र और वारकरी भक्ति परंपरा का हृदय — जहाँ आषाढ़ी और कार्तिकी एकादशी पर लाखों भक्त वारी करते हैं।",
    },
    location: {
      state: "महाराष्ट्र",
      district: "सोलापुर",
      city: "पंढरपुर",
      address: "पंढरपुर, जिला सोलापुर, महाराष्ट्र – 413304",
      googleMapsUrl: "https://maps.google.com/?q=Vitthal+Rukmini+Temple+Pandharpur",
    },
    gallery: [],
    documentedHistory: {
      hi: "ऐतिहासिक शिलालेखों के अनुसार वर्तमान मंदिर की मुख्य संरचना का विस्तार १२वीं–१३वीं शताब्दी में यादव शासकों (विशेषतः होयसल एवं देवगिरि यादव काल) के समय हुआ। संत ज्ञानेश्वर, संत नामदेव, संत एकनाथ और संत तुकाराम महाराज के अभंगों ने पंढरपुर को समतामूलक भक्ति का प्रमुख केंद्र बनाया।",
    },
    legendsAndBeliefs: {
      hi: "वारकरी परंपरा के अनुसार भक्त पुंडलिक की मातृ-पितृ सेवा से प्रसन्न होकर भगवान श्रीकृष्ण यहाँ ईंट पर कमर पर हाथ रखे प्रतीक्षा करते हुए विराजमान हुए।",
    },
    architecture: {
      hi: "विशाल महाद्वार (नामदेव पायरी), गरुड़ मंडप, सोलाखांबी मंडप और चंद्रभागा घाट।",
    },
    festivals: [
      { name: { hi: "आषाढ़ी एवं कार्तिकी एकादशी वारी" }, timing: { hi: "आषाढ़ एवं कार्तिक शुक्ल एकादशी" } },
    ],
    visitorInfo: {
      timings: { hi: "प्रातः ४:०० से रात्रि ११:०० बजे तक (ऑनलाइन दर्शन पास हेतु मंदिर समिति की वेबसाइट देखें)।" },
      howToReach: { hi: "पंढरपुर रेलवे स्टेशन (~२ किमी) एवं सोलापुर (~७२ किमी)।" },
      officialWebsite: "https://www.vitthalrukminimandir.org/",
    },
    verification: {
      isVerified: true,
      verifiedBy: "TirthPrabhaVani Editorial",
      verifiedAt: NOW,
      checklist: { versesChecked: true, meaningReviewed: true, mediaTagged: true, sourcesAdded: true, historySeparated: true },
      sources: [{ title: "श्री विट्ठल-रुक्मिणी मंदिर समिति, पंढरपुर", url: "https://www.vitthalrukminimandir.org/" }],
    },
    seo: {
      metaTitle: { hi: "श्री विट्ठल-रुक्मिणी मंदिर, पंढरपुर — इतिहास एवं वारी | तीर्थ प्रभा वाणी" },
      metaDescription: { hi: "पंढरपुर स्थित श्री विट्ठल-रुक्मिणी मंदिर का प्रमाणित इतिहास, वारकरी परंपरा और दर्शन जानकारी।" },
      keywords: ["पंढरपुर विट्ठल मंदिर", "Pandharpur Temple Hindi", "वारकरी संप्रदाय"],
    },
    createdAt: NOW,
    updatedAt: NOW,
    publishedAt: NOW,
  },
];
