import type {
  Category,
  ContentItem,
  DailyFeed,
  Saint,
  SpiritualModule,
  Temple,
} from "@/lib/schemas/spiritual";

const NOW = "2026-12-08T15:00:00.000Z";

export const STARTER_MODULES: SpiritualModule[] = [
  {
    id: "chalisa",
    slug: "chalisa",
    contentType: "devotional_text",
    order: 1,
    isActive: true,
    phase: 1,
    icon: "flame",
    title: { hi: "चालीसा संग्रह", en: "Chalisa" },
    description: {
      hi: "श्री हनुमान चालीसा, शिव चालीसा, दुर्गा चालीसा — शुद्ध पाठ एवं सरल हिंदी भावार्थ सहित।",
      en: "Devotional Chalisas with verified verses and Hindi meaning.",
    },
  },
  {
    id: "stotra",
    slug: "stotra",
    contentType: "devotional_text",
    order: 2,
    isActive: true,
    phase: 1,
    icon: "scroll",
    title: { hi: "स्तोत्र एवं पाठ", en: "Stotra & Path" },
    description: {
      hi: "श्री गणपति अथर्वशीर्ष, राम रक्षा स्तोत्र, शिव तांडव स्तोत्र और दैनिक पाठ।",
      en: "Sacred Sanskrit Stotras and daily recitations.",
    },
  },
  {
    id: "aarti",
    slug: "aarti",
    contentType: "devotional_text",
    order: 3,
    isActive: true,
    phase: 1,
    icon: "sun",
    title: { hi: "आरती संग्रह", en: "Aarti Sangrah" },
    description: {
      hi: "प्रातः एवं संध्या पूजन के लिए पारंपरिक हिंदी आरतियाँ।",
      en: "Traditional Hindi Aartis for daily worship.",
    },
  },
  {
    id: "temples",
    slug: "temples",
    contentType: "temple",
    order: 4,
    isActive: true,
    phase: 1,
    icon: "landmark",
    title: { hi: "तीर्थ एवं मंदिर", en: "Temple Explorer" },
    description: {
      hi: "भारत के पावन मंदिरों का प्रमाणित इतिहास, लोककथाएँ, स्थापत्य और दर्शन जानकारी।",
      en: "Documented history, architecture, and heritage of Indian temples.",
    },
  },
  {
    id: "saints",
    slug: "saints",
    contentType: "saint",
    order: 5,
    isActive: true,
    phase: 1,
    icon: "sparkles",
    title: { hi: "संत एवं गुरु परंपरा", en: "Saints & Gurus" },
    description: {
      hi: "संत तुकाराम महाराज, संत ज्ञानेश्वर महाराज, संत गजानन महाराज और भारतीय संतों का जीवन-दर्शन।",
      en: "Biographies and timeless teachings of Indian saints.",
    },
  },
  {
    id: "mantra",
    slug: "mantra",
    contentType: "devotional_text",
    order: 6,
    isActive: true,
    phase: 1,
    icon: "compass",
    title: { hi: "मंत्र एवं जप", en: "Mantra & Jaap" },
    description: {
      hi: "दैनिक शांति मंत्र, गायत्री मंत्र और महामृत्युंजय मंत्र का शुद्ध उच्चारण व भावार्थ।",
      en: "Sacred mantras with meaning and practice notes.",
    },
  },
  // Phase 2+ modules — pre-registered in schema, hidden (isActive: false) until ready
  {
    id: "meditation",
    slug: "meditation",
    contentType: "meditation",
    order: 7,
    isActive: false,
    phase: 2,
    icon: "wind",
    title: { hi: "ध्यान साधना", en: "Meditation" },
    description: {
      hi: "प्रातःकालीन एवं रात्रिकालीन निर्देशित ध्यान और प्राणायाम (शीघ्र उपलब्ध)।",
      en: "Guided meditation and mindful breathing (Coming in Phase 2).",
    },
  },
  {
    id: "music",
    slug: "music",
    contentType: "music",
    order: 8,
    isActive: false,
    phase: 2,
    icon: "music",
    title: { hi: "आध्यात्मिक संगीत", en: "Spiritual Music" },
    description: {
      hi: "बाँसुरी, तानपुरा, वीणा और शांत ध्यान संगीत (शीघ्र उपलब्ध)।",
      en: "Flute, tanpura, and ambient meditation music (Coming in Phase 2).",
    },
  },
];

export const STARTER_CATEGORIES: Category[] = [
  {
    id: "hanuman",
    moduleId: "chalisa",
    slug: "hanuman",
    deityTag: "hanuman",
    order: 1,
    isActive: true,
    title: { hi: "श्री हनुमान" },
  },
  {
    id: "ganesh",
    moduleId: "stotra",
    slug: "ganesh",
    deityTag: "ganesh",
    order: 1,
    isActive: true,
    title: { hi: "श्री गणेश" },
  },
  {
    id: "ganesh-aarti",
    moduleId: "aarti",
    slug: "ganesh-aarti",
    deityTag: "ganesh",
    order: 1,
    isActive: true,
    title: { hi: "श्री गणेश आरती" },
  },
];

export const STARTER_CONTENTS: ContentItem[] = [
  {
    id: "hanuman-chalisa",
    slug: "hanuman-chalisa",
    moduleId: "chalisa",
    categoryIds: ["hanuman"],
    deity: "श्री हनुमान",
    order: 1,
    status: "published",
    availableLocales: ["hi"],
    title: { hi: "श्री हनुमान चालीसा", en: "Shri Hanuman Chalisa" },
    subtitle: { hi: "गोस्वामी तुलसीदास विरचित — शुद्ध पाठ एवं सरल हिंदी भावार्थ" },
    summary: {
      hi: "संकटमोचन श्री हनुमान जी की स्तुति में रचित चालीस चौपाइयों का पावन पाठ, सरल हिंदी अर्थ और पाठ विधि सहित।",
    },
    readingTimeMin: 6,
    hasSubsections: false,
    blocks: [
      {
        id: "hc-intro",
        type: "rich_text",
        heading: { hi: "परिचय" },
        body: {
          hi: "श्री हनुमान चालीसा की रचना महाकवि गोस्वामी तुलसीदास जी ने अवधी भाषा में की थी। इसमें दो प्रारंभिक दोहे, चालीस चौपाइयाँ और एक समापन दोहा है। प्रतिदिन शांत मन से इसका पाठ भक्ति, साहस और आत्मबल प्रदान करता है।",
        },
      },
      {
        id: "hc-doha-1",
        type: "verse_block",
        label: "दोहा १",
        originalText:
          "श्रीगुरु चरन सरोज रज, निज मनु मुकुरु सुधारि।\nबरनउँ रघुबर बिमल जसु, जो दायकु फल चारि॥",
        transliteration:
          "Shri Guru charan saroj raj, nij manu mukuru sudhari.\nBaranau Raghubar bimal jasu, jo dayaku phal chari.",
        meaning: {
          hi: "श्री गुरु महाराज के चरण-कमलों की रज से अपने मन रूपी दर्पण को स्वच्छ करके मैं श्री रघुनाथ जी के निर्मल यश का वर्णन करता हूँ, जो धर्म, अर्थ, काम और मोक्ष — इन चारों फलों को प्रदान करने वाला है।",
        },
      },
      {
        id: "hc-doha-2",
        type: "verse_block",
        label: "दोहा २",
        originalText:
          "बुद्धिहीन तनु जानिके, सुमिरौं पवन-कुमार।\nबल बुधि बिद्या देहु मोहिं, हरहु कलेस बिकार॥",
        transliteration:
          "Buddhihin tanu janike, sumirau Pavan-Kumar.\nBal budhi bidya dehu mohi, harahu kales bikar.",
        meaning: {
          hi: "स्वयं को बुद्धिहीन जानकर मैं पवनपुत्र श्री हनुमान जी का स्मरण करता हूँ। हे प्रभु, मुझे बल, सद्बुद्धि और विद्या प्रदान करें तथा मेरे सभी कष्टों एवं मन के विकारों को दूर करें।",
        },
      },
      {
        id: "hc-chaupai-1",
        type: "verse_block",
        label: "चौपाई १–२",
        originalText:
          "जय हनुमान ज्ञान गुन सागर। जय कपीस तिहुँ लोक उजागर॥\nराम दूत अतुलित बल धामा। अंजनि-पुत्र पवनसुत नामा॥",
        meaning: {
          hi: "ज्ञान और गुणों के सागर श्री हनुमान जी की जय हो। तीनों लोकों में प्रसिद्ध कपीश्वर की जय हो। आप श्री राम के दूत, अतुलनीय बल के धाम, माता अंजनी के पुत्र और पवनसुत के नाम से विख्यात हैं।",
        },
      },
      {
        id: "hc-chaupai-2",
        type: "verse_block",
        label: "चौपाई ३–४",
        originalText:
          "महाबीर बिक्रम बजरंगी। कुमति निवार सुमति के संगी॥\nकंचन बरन बिराज सुबेसा। कानन कुंडल कुंचित केसा॥",
        meaning: {
          hi: "हे महावीर, पराक्रमी बजरंगबली, आप कुबुद्धि को दूर करने वाले और सद्बुद्धि के साथी हैं। आपका वर्ण स्वर्ण के समान तेजस्वी है, वेशभूषा अत्यंत सुंदर है, कानों में कुंडल और घुँघराले केश सुशोभित हैं।",
        },
      },
      {
        id: "hc-chaupai-closing",
        type: "verse_block",
        label: "समापन दोहा",
        originalText:
          "पवनतनय संकट हरन, मंगल मूरति रूप।\nराम लखन सीता सहित, हृदय बसहु सुर भूप॥",
        meaning: {
          hi: "हे संकटों का हरण करने वाले, मंगलमूर्ति पवनपुत्र श्री हनुमान जी, आप श्री राम, लक्ष्मण और माता सीता सहित सदा मेरे हृदय में निवास करें।",
        },
      },
      {
        id: "hc-significance",
        type: "callout",
        variant: "significance",
        title: { hi: "पाठ की सरल विधि" },
        body: {
          hi: "प्रातः स्नान के पश्चात या संध्या के समय शांत स्थान पर बैठकर, बिना शीघ्रता किए प्रत्येक चौपाई का भाव समझते हुए पाठ करें। आप एडमिन CMS के 'बल्क पेस्ट' टूल से संपूर्ण ४० चौपाइयाँ एक साथ जोड़ या संपादित कर सकते हैं।",
        },
      },
      {
        id: "hc-refs",
        type: "references",
        items: [
          {
            title: "श्री हनुमान चालीसा — पारंपरिक अवधी पाठ (गोस्वामी तुलसीदास)",
            author: "लोक-सुलभ प्राचीन ग्रंथ (Public Domain)",
          },
          {
            title: "हिंदी विकिस्रोत — श्री हनुमान चालीसा",
            url: "https://hi.wikisource.org/",
          },
        ],
      },
    ],
    verification: {
      isVerified: true,
      verifiedBy: "TirthVani Editorial",
      verifiedAt: NOW,
      checklist: {
        versesChecked: true,
        meaningReviewed: true,
        mediaTagged: true,
        sourcesAdded: true,
        historySeparated: true,
      },
      sources: [
        {
          title: "पारंपरिक अवधी पाठ — गोस्वामी तुलसीदास",
        },
      ],
    },
    seo: {
      metaTitle: { hi: "श्री हनुमान चालीसा हिंदी में — शुद्ध पाठ एवं भावार्थ | तीर्थवाणी" },
      metaDescription: {
        hi: "श्री हनुमान चालीसा का शुद्ध हिंदी पाठ, सरल भावार्थ, रात्रि पठन मोड और पाठ विधि तीर्थवाणी पर पढ़ें।",
      },
      keywords: ["हनुमान चालीसा", "Hanuman Chalisa Hindi", "तीर्थवाणी", "भक्ति पाठ"],
    },
    createdAt: NOW,
    updatedAt: NOW,
    publishedAt: NOW,
  },
  {
    id: "ganapati-atharvashirsha",
    slug: "ganapati-atharvashirsha",
    moduleId: "stotra",
    categoryIds: ["ganesh"],
    deity: "श्री गणेश",
    order: 1,
    status: "published",
    availableLocales: ["hi"],
    title: { hi: "श्री गणपति अथर्वशीर्ष", en: "Shri Ganapati Atharvashirsha" },
    subtitle: { hi: "अथर्ववेदीय उपनिषद — मूल संस्कृत पाठ एवं सरल हिंदी अर्थ" },
    summary: {
      hi: "भगवान श्री गणेश की वैदिक स्तुति — श्री गणपति अथर्वशीर्ष का शांति पाठ, मूल संस्कृत मंत्र और सरल हिंदी भावार्थ।",
    },
    readingTimeMin: 7,
    hasSubsections: false,
    blocks: [
      {
        id: "ga-intro",
        type: "rich_text",
        heading: { hi: "परिचय" },
        body: {
          hi: "श्री गणपति अथर्वशीर्ष अथर्ववेद से संबद्ध एक अत्यंत पावन लघु उपनिषद है। इसमें श्री गणेश को साक्षात परब्रह्म, ज्ञान, वाणी और सृष्टि के मूल आधार के रूप में वंदना की गई है।",
        },
      },
      {
        id: "ga-shanti",
        type: "verse_block",
        label: "शांति पाठ",
        originalText:
          "ॐ भद्रं कर्णेभिः शृणुयाम देवाः। भद्रं पश्येमाक्षभिर्यजत्राः।\nस्थिरैरङ्गैस्तुष्टुवाꣳसस्तनूभिः। व्यशेम देवहितं यदायुः॥\nॐ शान्तिः शान्तिः शान्तिः॥",
        meaning: {
          hi: "हे देवगण, हम अपने कानों से सदैव शुभ वचन सुनें और नेत्रों से सदैव मंगलमय दृश्य देखें। स्वस्थ एवं स्थिर अंगों से आपकी स्तुति करते हुए हम देवहितकारी पूर्ण आयु को प्राप्त करें। त्रिविध शांति हो।",
        },
      },
      {
        id: "ga-v1",
        type: "verse_block",
        label: "मंत्र १",
        originalText:
          "ॐ नमस्ते गणपतये। त्वमेव प्रत्यक्षं तत्त्वमसि।\nत्वमेव केवलं कर्ताऽसि। त्वमेव केवलं धर्ताऽसि।\nत्वमेव केवलं हर्ताऽसि। त्वमेव सर्वं खल्विदं ब्रह्मासि।\nत्वं साक्षादात्माऽसि नित्यम्॥",
        meaning: {
          hi: "हे श्री गणपति, आपको नमस्कार है। आप ही प्रत्यक्ष परम तत्त्व हैं। आप ही इस सृष्टि के एकमात्र कर्ता, धारणकर्ता और संहारकर्ता हैं। यह संपूर्ण चराचर जगत आप ही का ब्रह्मस्वरूप है। आप ही नित्य साक्षात आत्मा हैं।",
        },
      },
      {
        id: "ga-v2",
        type: "verse_block",
        label: "मंत्र २",
        originalText: "ऋतं वच्मि। सत्यं वच्मि॥",
        meaning: {
          hi: "मैं ऋत (सृष्टि के सनातन नियम के अनुकूल) कहता हूँ, मैं सत्य कहता हूँ।",
        },
      },
      {
        id: "ga-callout",
        type: "callout",
        variant: "timing",
        title: { hi: "पाठ का उपयुक्त समय" },
        body: {
          hi: "संंकष्टी चतुर्थी, गणेश चतुर्थी अथवा प्रतिदिन प्रातःकाल स्नान के उपरांत शुद्ध उच्चारण के साथ इसका पाठ अत्यंत शुभ माना जाता है।",
        },
      },
      {
        id: "ga-refs",
        type: "references",
        items: [
          {
            title: "SanskritDocuments.org — श्रीगणपत्यथर्वशीर्षोपनिषत्",
            url: "https://sanskritdocuments.org/",
          },
        ],
      },
    ],
    verification: {
      isVerified: true,
      verifiedBy: "TirthVani Editorial",
      verifiedAt: NOW,
      checklist: {
        versesChecked: true,
        meaningReviewed: true,
        mediaTagged: true,
        sourcesAdded: true,
        historySeparated: true,
      },
      sources: [{ title: "अथर्ववेदीय श्रीगणपत्यथर्वशीर्षोपनिषत् (Public Domain)" }],
    },
    seo: {
      metaTitle: { hi: "श्री गणपति अथर्वशीर्ष — संस्कृत पाठ एवं हिंदी अर्थ | तीर्थवाणी" },
      metaDescription: {
        hi: "श्री गणपति अथर्वशीर्ष का शुद्ध संस्कृत पाठ और सरल हिंदी भावार्थ पढ़ें।",
      },
      keywords: ["गणपति अथर्वशीर्ष", "Ganapati Atharvashirsha Hindi", "गणेश स्तोत्र"],
    },
    createdAt: NOW,
    updatedAt: NOW,
    publishedAt: NOW,
  },
  {
    id: "ganesh-aarti",
    slug: "ganesh-aarti",
    moduleId: "aarti",
    categoryIds: ["ganesh-aarti"],
    deity: "श्री गणेश",
    order: 1,
    status: "published",
    availableLocales: ["hi"],
    title: { hi: "श्री गणेश आरती (जय गणेश देवा)", en: "Shri Ganesh Aarti" },
    subtitle: { hi: "पारंपरिक हिंदी आरती" },
    summary: {
      hi: "प्रत्येक शुभ कार्य और दैनिक पूजा के आरंभ में गाई जाने वाली पारंपरिक श्री गणेश आरती।",
    },
    readingTimeMin: 3,
    hasSubsections: false,
    blocks: [
      {
        id: "gart-1",
        type: "verse_block",
        label: "पद १",
        originalText:
          "जय गणेश, जय गणेश, जय गणेश देवा।\nमाता जाकी पार्वती, पिता महादेवा॥",
        meaning: {
          hi: "हे श्री गणेश देव, आपकी जय हो! आपकी माता भगवती पार्वती और पिता देवाधिदेव महादेव हैं।",
        },
      },
      {
        id: "gart-2",
        type: "verse_block",
        label: "पद २",
        originalText:
          "एकदंत दयावंत, चार भुजा धारी।\nमाथे सिंदूर सोहे, मूसे की सवारी॥",
        meaning: {
          hi: "एकदंत, दयालु और चार भुजाओं से सुशोभित श्री गणेश के मस्तक पर सिंदूर विराजमान है और मूषक उनकी सवारी है।",
        },
      },
      {
        id: "gart-3",
        type: "verse_block",
        label: "पद ३",
        originalText:
          "पान चढ़े, फूल चढ़े, और चढ़े मेवा।\nलड्डुअन का भोग लगे, संत करें सेवा॥",
        meaning: {
          hi: "आपको पान, पुष्प, मेवा और लड्डुओं का नैवेद्य अर्पित किया जाता है, और संतजन आपकी सेवा करते हैं।",
        },
      },
      {
        id: "gart-4",
        type: "verse_block",
        label: "पद ४",
        originalText:
          "अंधन को आँख देत, कोढ़िन को काया।\nबाँझन को पुत्र देत, निर्धन को माया॥\n'सूर' श्याम शरण आए, सफल कीजे सेवा।\nजय गणेश, जय गणेश, जय गणेश देवा॥",
        meaning: {
          hi: "हे प्रभु, आपकी कृपा से भक्तों के कष्ट दूर होते हैं और जीवन में मंगल एवं समृद्धि का वास होता है। शरण में आए भक्तों की सेवा स्वीकार करें।",
        },
      },
    ],
    verification: {
      isVerified: true,
      verifiedBy: "TirthVani Editorial",
      verifiedAt: NOW,
      checklist: {
        versesChecked: true,
        meaningReviewed: true,
        mediaTagged: true,
        sourcesAdded: true,
        historySeparated: true,
      },
      sources: [{ title: "पारंपरिक हिंदी आरती संग्रह (Public Domain)" }],
    },
    seo: {
      metaTitle: { hi: "श्री गणेश आरती (जय गणेश देवा) — हिंदी पाठ | तीर्थवाणी" },
      metaDescription: { hi: "जय गणेश देवा आरती का शुद्ध हिंदी पाठ एवं भावार्थ।" },
      keywords: ["गणेश आरती", "जय गणेश देवा", "Aarti Hindi"],
    },
    createdAt: NOW,
    updatedAt: NOW,
    publishedAt: NOW,
  },
];

export const STARTER_TEMPLES: Temple[] = [
  {
    id: "trimbakeshwar",
    slug: "trimbakeshwar",
    status: "published",
    availableLocales: ["hi"],
    order: 1,
    name: { hi: "श्री त्र्यंबकेश्वर ज्योतिर्लिंग मंदिर", en: "Trimbakeshwar Jyotirlinga Temple" },
    deity: { hi: "भगवान श्री शिव (ज्योतिर्लिंग)" },
    summary: {
      hi: "ब्रह्मगिरि पर्वत की तलहटी में गोदावरी के उद्गम स्थल के निकट स्थित भारत के द्वादश ज्योतिर्लिंगों में से एक पावन तीर्थ।",
    },
    location: {
      state: "महाराष्ट्र",
      district: "नाशिक",
      city: "त्र्यंबक",
      address: "त्र्यंबक, जिला नाशिक, महाराष्ट्र – 422212",
      googleMapsUrl: "https://maps.google.com/?q=Trimbakeshwar+Temple+Nashik",
    },
    gallery: [],
    documentedHistory: {
      hi: "वर्तमान काले पाषाण (बेसाल्ट) से निर्मित भव्य मंदिर का पुनर्निर्माण १८वीं शताब्दी (लगभग १७५५–१७८६ ई.) में मराठा पेशवा बालाजी बाजीराव (नानासाहेब पेशवा) द्वारा करवाया गया था। यह मंदिर हेमाडपंती एवं नागर स्थापत्य शैली के सुंदर समन्वय का उत्कृष्ट उदाहरण है।",
    },
    legendsAndBeliefs: {
      hi: "पौराणिक मान्यताओं के अनुसार महर्षि गौतम की तपस्या से प्रसन्न होकर भगवान शिव यहाँ ज्योतिर्लिंग रूप में प्रकट हुए और माँ गंगा गोदावरी के रूप में अवतरित हुईं। इस ज्योतिर्लिंग की अद्वितीय विशेषता यह है कि इसमें ब्रह्मा, विष्णु और महेश — तीनों देवों के प्रतीक रूप में तीन छोटे लिंग स्थापित माने जाते हैं।",
    },
    architecture: {
      hi: "गहरे काले पत्थरों पर सूक्ष्म नक्काशी, विस्तृत प्रांगण, सुंदर शिखर और निकट स्थित कुशावर्त तीर्थ इस मंदिर परिसर को अद्वितीय आध्यात्मिक गरिमा प्रदान करते हैं।",
    },
    festivals: [
      {
        name: { hi: "महाशिवरात्रि" },
        timing: { hi: "फाल्गुन कृष्ण चतुर्दशी" },
        significance: { hi: "विशेष अभिषेक, रात्रि जागरण और दर्शन।" },
      },
      {
        name: { hi: "सिंहस्थ कुंभमेला" },
        timing: { hi: "प्रत्येक १२ वर्ष में" },
        significance: { hi: "कुशावर्त तीर्थ में पावन स्नान।" },
      },
    ],
    visitorInfo: {
      timings: {
        hi: "प्रातः ५:३० से रात्रि ९:०० बजे तक (कृपया यात्रा से पूर्व आधिकारिक ट्रस्ट वेबसाइट पर अद्यतन समय अवश्य जाँचें)।",
      },
      howToReach: {
        hi: "नाशिक शहर से लगभग २८ किमी दूरी पर स्थित। निकटतम रेलवे स्टेशन नाशिक रोड (~४० किमी) है।",
      },
      officialWebsite: "https://www.trimbakeshwartrust.com/",
    },
    verification: {
      isVerified: true,
      verifiedBy: "TirthVani Editorial",
      verifiedAt: NOW,
      checklist: {
        versesChecked: true,
        meaningReviewed: true,
        mediaTagged: true,
        sourcesAdded: true,
        historySeparated: true,
      },
      sources: [
        {
          title: "श्री त्र्यंबकेश्वर देवस्थान ट्रस्ट (आधिकारिक वेबसाइट)",
          url: "https://www.trimbakeshwartrust.com/",
        },
        {
          title: "महाराष्ट्र जिला गजेटियर — नाशिक",
        },
      ],
    },
    seo: {
      metaTitle: { hi: "श्री त्र्यंबकेश्वर ज्योतिर्लिंग मंदिर, नाशिक — इतिहास एवं दर्शन | तीर्थवाणी" },
      metaDescription: {
        hi: "त्र्यंबकेश्वर ज्योतिर्लिंग मंदिर का प्रमाणित इतिहास, पौराणिक मान्यता, स्थापत्य और दर्शन जानकारी हिंदी में।",
      },
      keywords: ["त्र्यंबकेश्वर मंदिर", "Trimbakeshwar Temple Hindi", "ज्योतिर्लिंग"],
    },
    createdAt: NOW,
    updatedAt: NOW,
    publishedAt: NOW,
  },
  {
    id: "gajanan-maharaj-shegaon",
    slug: "gajanan-maharaj-shegaon",
    status: "published",
    availableLocales: ["hi"],
    order: 2,
    name: { hi: "श्री संत गजानन महाराज समाधि मंदिर, शेगांव", en: "Shri Sant Gajanan Maharaj Temple, Shegaon" },
    deity: { hi: "श्री संत गजानन महाराज" },
    summary: {
      hi: "विदर्भ की पावन भूमि शेगांव में स्थित श्री संत गजानन महाराज का समाधि स्थल, जो अपनी स्वच्छता, अनुशासन और निःस्वार्थ सेवा के लिए प्रसिद्ध है।",
    },
    location: {
      state: "महाराष्ट्र",
      district: "बुलढाणा",
      city: "शेगांव",
      address: "शेगांव, जिला बुलढाणा, महाराष्ट्र – 444203",
      googleMapsUrl: "https://maps.google.com/?q=Shri+Gajanan+Maharaj+Sansthan+Shegaon",
    },
    gallery: [],
    documentedHistory: {
      hi: "श्री संत गजानन महाराज सर्वप्रथम २३ फरवरी १८७८ (माघ कृष्ण सप्तमी) को शेगांव में प्रकट हुए और ८ सितंबर १९१० (ऋषि पंचमी) को उन्होंने समाधि ली। उनके समाधि स्थल का प्रबंधन श्री गजानन महाराज संस्थान द्वारा किया जाता है, जो स्वच्छता, महाप्रसाद और सामाजिक सेवा कार्यों के लिए पूरे देश में आदर्श माना जाता है।",
    },
    legendsAndBeliefs: {
      hi: "भक्तजन उन्हें 'गण गण गणात बोते' इस अद्वैत मंत्र के प्रणेता और सिद्ध संत के रूप में पूजते हैं। 'गजानन विजय' ग्रंथ में उनके अनेक उपदेशों एवं जीवन-प्रसंगों का श्रद्धापूर्वक वर्णन मिलता है।",
    },
    architecture: {
      hi: "श्वेत संगमरमर और शांत प्रांगण से युक्त मंदिर परिसर में सुव्यवस्थित दर्शन कतारें, ध्यान कक्ष और सुंदर 'आनंद सागर' उद्यान परिसर स्थित है।",
    },
    festivals: [
      {
        name: { hi: "प्रकट दिन उत्सव" },
        timing: { hi: "माघ कृष्ण सप्तमी" },
      },
      {
        name: { hi: "ऋषि पंचमी (पुण्यतिथि)" },
        timing: { hi: "भाद्रपद शुक्ल पंचमी" },
      },
    ],
    visitorInfo: {
      timings: {
        hi: "प्रातः ५:०० से रात्रि ९:३० बजे तक (अद्यतन समय हेतु संस्थान की आधिकारिक वेबसाइट देखें)।",
      },
      howToReach: {
        hi: "शेगांव रेलवे स्टेशन (मुंबई–हावड़ा मुख्य रेलमार्ग) मंदिर से लगभग २ किमी दूरी पर है।",
      },
      officialWebsite: "https://www.gajananmaharaj.org/",
    },
    verification: {
      isVerified: true,
      verifiedBy: "TirthVani Editorial",
      verifiedAt: NOW,
      checklist: {
        versesChecked: true,
        meaningReviewed: true,
        mediaTagged: true,
        sourcesAdded: true,
        historySeparated: true,
      },
      sources: [
        {
          title: "श्री गजानन महाराज संस्थान, शेगांव (आधिकारिक वेबसाइट)",
          url: "https://www.gajananmaharaj.org/",
        },
      ],
    },
    seo: {
      metaTitle: { hi: "श्री संत गजानन महाराज मंदिर, शेगांव — इतिहास एवं दर्शन | तीर्थवाणी" },
      metaDescription: {
        hi: "शेगांव स्थित श्री गजानन महाराज समाधि मंदिर का इतिहास, मान्यताएँ और दर्शन जानकारी हिंदी में।",
      },
      keywords: ["गजानन महाराज शेगांव", "Shegaon Temple Hindi", "संत परंपरा"],
    },
    createdAt: NOW,
    updatedAt: NOW,
    publishedAt: NOW,
  },
];

export const STARTER_SAINTS: Saint[] = [
  {
    id: "sant-tukaram-maharaj",
    slug: "sant-tukaram-maharaj",
    status: "published",
    availableLocales: ["hi"],
    order: 1,
    name: { hi: "जगद्गुरु संत तुकाराम महाराज", en: "Sant Tukaram Maharaj" },
    era: { hi: "१७वीं शताब्दी (लगभग १६०८ – १६५० ई.)" },
    samadhiLocation: { hi: "देहू, पुणे, महाराष्ट्र" },
    summary: {
      hi: "वारकरी भक्ति संप्रदाय के महान संत कवि, जिनके अभंग आज भी सरल भक्ति, करुणा और सत्य आचरण का मार्गदर्शन करते हैं।",
    },
    biography: {
      hi: "संत तुकाराम महाराज का जन्म पुणे के निकट देहू ग्राम में हुआ। भगवान विट्ठल के अनन्य भक्त के रूप में उन्होंने अत्यंत सरल लोकभाषा में हजारों अभंगों की रचना की, जिन्हें 'तुकाराम गाथा' के रूप में जाना जाता है। उन्होंने बाह्य आडंबर की अपेक्षा शुद्ध हृदय, दया, समता और ईश्वर-स्मरण को सच्चा धर्म बताया।",
    },
    keyTeachings: [
      { hi: "जे का रंजले गांजले, त्यासी म्हणे जो आपुले — जो दुःखी और पीड़ितों को अपना कहता है, वही सच्चा साधु है।" },
      { hi: "शुद्ध आचरण, विनम्रता और निरंतर नाम-स्मरण ही ईश्वर प्राप्ति का सरल मार्ग है।" },
      { hi: "वृक्षवल्ली आम्हा सोयरी वनचरे — प्रकृति, वृक्ष और समस्त प्राणी हमारे बंधु हैं।" },
    ],
    verification: {
      isVerified: true,
      verifiedBy: "TirthVani Editorial",
      verifiedAt: NOW,
      checklist: {
        versesChecked: true,
        meaningReviewed: true,
        mediaTagged: true,
        sourcesAdded: true,
        historySeparated: true,
      },
      sources: [{ title: "श्री तुकाराम महाराज गाथा (पारंपरिक संस्करण)" }],
    },
    seo: {
      metaTitle: { hi: "संत तुकाराम महाराज — जीवन परिचय एवं उपदेश | तीर्थवाणी" },
      metaDescription: { hi: "जगद्गुरु संत तुकाराम महाराज का संक्षिप्त जीवन परिचय और प्रमुख शिक्षाएँ हिंदी में।" },
      keywords: ["संत तुकाराम महाराज", "वारकरी संत", "अभंग"],
    },
    createdAt: NOW,
    updatedAt: NOW,
    publishedAt: NOW,
  },
];

export const STARTER_DAILY_FEED: DailyFeed = {
  id: "2026-12-08",
  status: "published",
  shloka: {
    original: "सर्वे भवन्तु सुखिनः सर्वे सन्तु निरामयाः।\nसर्वे भद्राणि पश्यन्तु मा कश्चिद्दुःखभाग्भवेत्॥",
    meaning: {
      hi: "सभी सुखी हों, सभी निरोगी हों, सभी मंगलमय के साक्षी बनें और किसी को भी दुःख का भागी न होना पड़े।",
    },
    source: "बृहदारण्यक / पारंपरिक शांति मंत्र",
  },
  reflection: {
    hi: "आज के दिन की शुरुआत करुणा और सबके कल्याण की प्रार्थना के साथ करें। जब मन दूसरों के मंगल की कामना करता है, तो भीतर स्वतः शांति उत्पन्न होती है।",
  },
  featuredContentSlug: "hanuman-chalisa",
  featuredModuleId: "chalisa",
};
