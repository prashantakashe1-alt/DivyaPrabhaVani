import type { ContentItem } from "@/lib/schemas/spiritual";

const NOW = "2026-12-08T18:00:00.000Z";

/**
 * 8 Pan-India Saint Stories (मनोहर प्रसंग ३–१०)
 * Completing all 10 verified topics of Section 4 (मनोहर संग्रह एवं संगीत).
 */
export const EXTRA_MANOHAR_PRASANG: ContentItem[] = [
  // 3. जगद्गुरु महात्मा बसवेश्वर महाराज
  {
    id: "basaveshwar-kayakave-kailasa",
    slug: "basaveshwar-kayakave-kailasa",
    moduleId: "manohar-prasang",
    categoryIds: [],
    deity: "जगद्गुरु महात्मा बसवेश्वर महाराज (कर्नाटक)",
    ritualSlot: [],
    relatedTempleSlug: "kudalasangama",
    order: 3,
    status: "published",
    availableLocales: ["hi"],
    title: {
      hi: "महात्मा बसवेश्वर महाराज — 'कायकवे कैलास' और अनुभव मंडप का प्रसंग",
      en: "Mahatma Basaveshwara — Kayakave Kailasa & Anubhava Mantapa",
    },
    subtitle: { hi: "१२वीं शताब्दी, कर्नाटक — ईमानदार परिश्रम ही ईश्वर की सच्ची पूजा है" },
    summary: {
      hi: "जगद्गुरु बसवण्णा का अमर संदेश 'कायकवे कैलास' (सत्कर्म ही कैलास है) और कल्याणी के अनुभव मंडप में समता व श्रम की गरिमा का प्रेरणादायक प्रसंग।",
    },
    readingTimeMin: 4,
    hasSubsections: false,
    blocks: [
      {
        id: "bsvp-verse",
        type: "verse_block",
        label: "पावन वचन सार",
        originalText:
          "कायकवे कैलास॥\nदयाविल्लद धर्मव्यावुदय्या?\nसकल प्राणिगलल्लि दयेयिरबेकु, दयेये धर्मद मूलवय्या, कुडलसंगमदेवा॥",
        meaning: {
          hi: "ईमानदारी और निष्ठा से किया गया परिश्रम (कायक) ही साक्षात कैलास है। हे कुडलसंगमदेव, जिसमें दया न हो वह कैसा धर्म? समस्त प्राणियों के प्रति करुणा और दया ही धर्म का वास्तविक मूल है।",
        },
      },
      {
        id: "bsvp-story",
        type: "rich_text",
        heading: { hi: "प्रसंग" },
        body: {
          hi: "१२वीं शताब्दी में जब जगद्गुरु महात्मा बसवेश्वर महाराज कल्याणी के कलचुरि राज्य में महामंत्री थे, तब उन्होंने 'अनुभव मंडप' की स्थापना की — जिसे भारत की प्राचीनतम आध्यात्मिक संसद माना जाता है। वहाँ राजा, किसान, बुनकर, चर्मकार, महिलाएँ और विद्वान — सभी एक ही आसन पर बैठकर आध्यात्मिक संवाद करते थे।\n\nएक बार एक व्यक्ति अनुभव मंडप में आया और बोला — 'महाराज, मैं संसार के सब काम छोड़कर केवल भिक्षा माँगकर भगवान का भजन करना चाहता हूँ।' बसवण्णा ने अत्यंत विनम्रता से उत्तर दिया — 'ईश्वर को आलस्य नहीं, ईमानदार परिश्रम प्रिय है। यदि कोई व्यक्ति शुद्ध भाव से अपना काम (कायक) करता है और उसका लाभ समाज के साथ बाँटता है (दासोह), तो उसके कार्यस्थल पर ही साक्षात कैलास प्रकट हो जाता है।'",
        },
      },
      {
        id: "bsvp-callout",
        type: "callout",
        variant: "significance",
        title: { hi: "जीवन संदेश" },
        body: {
          hi: "सच्ची आध्यात्मिकता कर्म से भागने में नहीं, बल्कि अपने दैनिक कर्तव्य को ईश्वर-समर्पित भाव से करने और समाज के प्रति करुणा रखने में है।",
        },
      },
      {
        id: "bsvp-refs",
        type: "references",
        items: [
          { title: "बसवण्णा वचन साहित्य — कुडलसंगम एवं बसव कल्याण परंपरा (१२वीं शताब्दी, Public Domain)" },
        ],
      },
    ],
    verification: {
      isVerified: true,
      verifiedBy: "TirthPrabhaVani Editorial",
      verifiedAt: NOW,
      checklist: {
        versesChecked: true,
        meaningReviewed: true,
        mediaTagged: true,
        sourcesAdded: true,
        historySeparated: true,
      },
      sources: [{ title: "महात्मा बसवेश्वर वचन साहित्य परंपरा" }],
    },
    seo: {
      metaTitle: { hi: "महात्मा बसवेश्वर — कायकवे कैलास और अनुभव मंडप प्रसंग | तीर्थ प्रभा वाणी" },
      metaDescription: { hi: "जगद्गुरु बसवेश्वर महाराज का 'कायकवे कैलास' प्रसंग, दया धर्म वचन और हिंदी भावार्थ।" },
      keywords: ["बसवेश्वर प्रसंग", "कायकवे कैलास", "अनुभव मंडप", "मनोहर प्रसंग"],
    },
    createdAt: NOW,
    updatedAt: NOW,
    publishedAt: NOW,
  },

  // 4. संत ज्ञानेश्वर महाराज
  {
    id: "dnyaneshwar-pasaydan-prasang",
    slug: "dnyaneshwar-pasaydan-prasang",
    moduleId: "manohar-prasang",
    categoryIds: [],
    deity: "संत ज्ञानेश्वर महाराज (महाराष्ट्र)",
    ritualSlot: [],
    order: 4,
    status: "published",
    availableLocales: ["hi"],
    title: {
      hi: "संत ज्ञानेश्वर महाराज — 'पसायदान' और समस्त विश्व के कल्याण की प्रार्थना",
      en: "Sant Dnyaneshwar Maharaj — Pasaydan Prayer for Universal Welfare",
    },
    subtitle: { hi: "१३वीं शताब्दी, नेवासा एवं आळंदी — जब संत ने अपने लिए कुछ नहीं, केवल जगत का मंगल माँगा" },
    summary: {
      hi: "श्रीमद्भगवद्गीता पर 'ज्ञानेश्वरी' की रचना पूर्ण होने पर संत ज्ञानेश्वर महाराज द्वारा गाए गए अमर 'पसायदान' का भावपूर्ण प्रसंग और हिंदी अर्थ।",
    },
    readingTimeMin: 4,
    hasSubsections: false,
    blocks: [
      {
        id: "dny-verse",
        type: "verse_block",
        label: "पावन पसायदान (ज्ञानेश्वरी, अध्याय १८)",
        originalText:
          "आता विश्वात्मके देवे। येणे वाग्यज्ञे तोषावे।\nतोषोनि मज द्यावे। पसायदान हे॥\nजे खळांची व्यंकटी सांडो। तया सत्कर्मी रती वाढो।\nभूता परस्परे जडो। मैत्र जीवांचे॥",
        meaning: {
          hi: "अब संपूर्ण विश्व के आत्मा स्वरूप परमेश्वर इस वाणी-यज्ञ से प्रसन्न हों और मुझे यही कृपा-प्रसाद (पसायदान) दें — कि दुष्टों की कुटिलता समाप्त हो, उनमें सत्कर्मों के प्रति प्रेम बढ़े, और सृष्टि के समस्त प्राणियों के बीच परस्पर हृदय की मित्रता जुड़ जाए।",
        },
      },
      {
        id: "dny-story",
        type: "rich_text",
        heading: { hi: "प्रसंग" },
        body: {
          hi: "तेरहवीं शताब्दी में नेवासा में लगभग १६ वर्ष की आयु में संत ज्ञानेश्वर महाराज ने भगवान श्रीकृष्ण की गीता का मर्म जनसामान्य की सरल भाषा में 'भावार्थ दीपिका' (ज्ञानेश्वरी) के रूप में प्रस्तुत किया। जब अठारहवें अध्याय की समाप्ति हुई, तब उनके बड़े भाई एवं सद्गुरु श्री निवृत्तिनाथ जी ने कहा — 'ज्ञानदेव, तुमने इतना महान वाग्यज्ञ पूर्ण किया है; अब विश्वेश्वर से अपने लिए कुछ वरदान माँगो।'\n\nज्ञानी होते हुए भी ज्ञानेश्वर महाराज ने अपने लिए न धन माँगा, न कीर्ति, न मुक्ति। उन्होंने हाथ जोड़कर केवल यही माँगा कि संसार के प्रत्येक प्राणी के मन से अज्ञान का अंधकार मिटे, सज्जनों का संग मिले और संपूर्ण विश्व में शांति व प्रेम का सूर्योदय हो। यही पावन प्रार्थना 'पसायदान' के नाम से युगों से गाई जा रही है।",
        },
      },
      {
        id: "dny-callout",
        type: "callout",
        variant: "significance",
        title: { hi: "जीवन संदेश" },
        body: {
          hi: "सच्ची प्रार्थना वह है जिसमें हम शत्रु के भी नाश की नहीं, बल्कि उसके हृदय-परिवर्तन और समस्त जीवों के मंगल की कामना करते हैं।",
        },
      },
      {
        id: "dny-refs",
        type: "references",
        items: [
          { title: "संत ज्ञानेश्वर महाराज विरचित श्री ज्ञानेश्वरी (भावार्थ दीपिका), अध्याय १८ (१२९० ई., Public Domain)" },
        ],
      },
    ],
    verification: {
      isVerified: true,
      verifiedBy: "TirthPrabhaVani Editorial",
      verifiedAt: NOW,
      checklist: {
        versesChecked: true,
        meaningReviewed: true,
        mediaTagged: true,
        sourcesAdded: true,
        historySeparated: true,
      },
      sources: [{ title: "श्री ज्ञानेश्वरी — पसायदान (Public Domain)" }],
    },
    seo: {
      metaTitle: { hi: "संत ज्ञानेश्वर महाराज — पसायदान प्रसंग और हिंदी अर्थ | तीर्थ प्रभा वाणी" },
      metaDescription: { hi: "संत ज्ञानेश्वर महाराज के विश्व-कल्याणकारी पसायदान का पावन प्रसंग और सरल हिंदी भावार्थ।" },
      keywords: ["संत ज्ञानेश्वर", "पसायदान हिंदी अर्थ", "मनोहर प्रसंग"],
    },
    createdAt: NOW,
    updatedAt: NOW,
    publishedAt: NOW,
  },

  // 5. संत कबीर दास
  {
    id: "kabir-prem-samata-prasang",
    slug: "kabir-prem-samata-prasang",
    moduleId: "manohar-prasang",
    categoryIds: [],
    deity: "संत कबीर दास (काशी, उत्तर प्रदेश)",
    ritualSlot: [],
    order: 5,
    status: "published",
    availableLocales: ["hi"],
    title: {
      hi: "संत कबीर दास — 'ढाई आखर प्रेम का' और भीतर के ईश्वर की खोज",
      en: "Sant Kabir Das — The Two and a Half Letters of Love",
    },
    subtitle: { hi: "१५वीं शताब्दी, काशी — ज्ञान का सच्चा सार प्रेम, विनम्रता और आत्म-खोज है" },
    summary: {
      hi: "संत कबीर दास के प्रसिद्ध दोहे 'पोथी पढ़ि पढ़ि जग मुआ' और 'कस्तूरी कुंडल बसै' से जुड़ा प्रेरणादायक प्रसंग एवं हिंदी भावार्थ।",
    },
    readingTimeMin: 4,
    hasSubsections: false,
    blocks: [
      {
        id: "kbr-v1",
        type: "verse_block",
        label: "पावन साखी १",
        originalText:
          "पोथी पढ़ि पढ़ि जग मुआ, पंडित भया न कोय।\nढाई आखर प्रेम का, पढ़े सो पंडित होय॥",
        meaning: {
          hi: "बड़े-बड़े ग्रंथ पढ़ते-पढ़ते अनेक लोग जीवन बिता देते हैं, किंतु केवल पुस्तकीय ज्ञान से कोई सच्चा ज्ञानी नहीं बनता। जो व्यक्ति 'प्रेम' के ढाई अक्षरों को अपने आचरण और हृदय में उतार लेता है, वही वास्तव में सच्चा पंडित (ज्ञानी) है।",
        },
      },
      {
        id: "kbr-v2",
        type: "verse_block",
        label: "पावन साखी २",
        originalText:
          "कस्तूरी कुंडल बसै, मृग ढूँढै बन माँहि।\nऐसे घटि घटि राम हैं, दुनिया देखै नाँहि॥",
        meaning: {
          hi: "जिस प्रकार सुगंधित कस्तूरी हिरण की अपनी नाभि में ही होती है, पर वह उसे पूरे वन में खोजता फिरता है; ठीक उसी प्रकार ईश्वर प्रत्येक प्राणी के हृदय में विराजमान हैं, किंतु अज्ञानवश मनुष्य उन्हें बाहर खोजता रहता है।",
        },
      },
      {
        id: "kbr-story",
        type: "rich_text",
        heading: { hi: "प्रसंग" },
        body: {
          hi: "काशी में करघे पर कपड़ा बुनते हुए संत कबीर दास सहज भाव से जीवन के गहनतम सत्य कह दिया करते थे। एक बार एक शास्त्रार्थी विद्वान अपने ज्ञान के अभिमान में कबीर जी से वाद-विवाद करने पहुँचा। उसने अनेक कठिन ग्रंथों के नाम गिनाए।\n\nकबीर जी ने शांत स्वर में करघा रोककर कहा — 'भाई, इतने भारी ग्रंथों को सिर पर ढोने से यदि हृदय में करुणा, विनम्रता और सबके प्रति प्रेम नहीं जागा, तो वह ज्ञान केवल भार है। सच्चा ज्ञान तो भीतर के अहंकार को गलाकर हर हृदय में राम का दर्शन करना है।' विद्वान का अभिमान शांत हो गया और वह कबीर जी के चरणों में झुक गया।",
        },
      },
      {
        id: "kbr-refs",
        type: "references",
        items: [
          { title: "कबीर बीजक एवं कबीर ग्रंथावली — पारंपरिक साखी संग्रह (Public Domain)" },
        ],
      },
    ],
    verification: {
      isVerified: true,
      verifiedBy: "TirthPrabhaVani Editorial",
      verifiedAt: NOW,
      checklist: {
        versesChecked: true,
        meaningReviewed: true,
        mediaTagged: true,
        sourcesAdded: true,
        historySeparated: true,
      },
      sources: [{ title: "कबीर ग्रंथावली (Public Domain)" }],
    },
    seo: {
      metaTitle: { hi: "संत कबीर दास — ढाई आखर प्रेम का प्रसंग और साखी अर्थ | तीर्थ प्रभा वाणी" },
      metaDescription: { hi: "संत कबीर दास के प्रसिद्ध दोहे और काशी का प्रेरणादायक प्रसंग सरल हिंदी भावार्थ के साथ।" },
      keywords: ["संत कबीर दोहे", "ढाई आखर प्रेम का", "मनोहर प्रसंग"],
    },
    createdAt: NOW,
    updatedAt: NOW,
    publishedAt: NOW,
  },

  // 6. संत मीराबाई
  {
    id: "meerabai-bhakti-prasang",
    slug: "meerabai-bhakti-prasang",
    moduleId: "manohar-prasang",
    categoryIds: [],
    deity: "संत मीराबाई (मेवाड़, राजस्थान)",
    ritualSlot: [],
    order: 6,
    status: "published",
    availableLocales: ["hi"],
    title: {
      hi: "संत मीराबाई — 'पायो जी मैंने राम रतन धन पायो' और अनन्य भक्ति",
      en: "Sant Meerabai — The Priceless Treasure of Devotion",
    },
    subtitle: { hi: "१६वीं शताब्दी, राजस्थान — जब सांसारिक वैभव से ऊपर ईश्वर-भक्ति का धन चुना गया" },
    summary: {
      hi: "संत मीराबाई का अमर भक्ति पद 'पायो जी मैंने राम रतन धन पायो' और कठिनाइयों के बीच भी अडिग प्रेम-भक्ति का प्रेरणादायक प्रसंग।",
    },
    readingTimeMin: 4,
    hasSubsections: false,
    blocks: [
      {
        id: "mrb-verse",
        type: "verse_block",
        label: "पावन भजन पद",
        originalText:
          "पायो जी मैंने राम रतन धन पायो।\nवस्तु अमोलक दी मेरे सतगुरु, किरपा कर अपनायो॥\nखरचै न खूटै, चोर न लूटै, दिन-दिन बढ़त सवायो।\nसत की नाव खेवटिया सतगुरु, भवसागर तर आयो॥",
        meaning: {
          hi: "मैंने भगवान के नाम रूपी अमूल्य रत्न-धन को प्राप्त कर लिया है। मेरे सद्गुरु ने कृपा करके यह अनमोल भक्ति-धन मुझे दिया है। यह ऐसा धन है जो खर्च करने (बाँटने) से घटता नहीं, कोई चोर इसे चुरा नहीं सकता, बल्कि यह प्रतिदिन सवाया बढ़ता ही जाता है। सत्य की नौका और सद्गुरु रूपी खेवनहार के सहारे मैं इस संसार-सागर से पार उतर गई हूँ।",
        },
      },
      {
        id: "mrb-story",
        type: "rich_text",
        heading: { hi: "प्रसंग" },
        body: {
          hi: "मेवाड़ के राजपरिवार में रहते हुए भी संत मीराबाई का हृदय सांसारिक ऐश्वर्य और राजसी ठाठ-बाट से परे भगवान श्रीकृष्ण (गिरधर गोपाल) की भक्ति में रमा रहता था। उन्हें अनेक सामाजिक विरोधों और कष्टों का सामना करना पड़ा, किंतु उनका विश्वास कभी नहीं डिगा।\n\nपारंपरिक वृत्तांतों के अनुसार जब उनसे पूछा गया कि राजमहल के सुख छोड़कर भजन-सत्संग में तुम्हें क्या मिलता है, तब मीराबाई ने एकतारा बजाते हुए गाया कि संसार का धन तो नष्ट हो जाता है, पर सद्गुरु की कृपा से मिला प्रभु-नाम का धन अखंड है — जो मन को सच्चा आनंद और निर्भयता देता है।",
        },
      },
      {
        id: "mrb-refs",
        type: "references",
        items: [
          { title: "मीराबाई पदावली — पारंपरिक भक्ति पद संकलन (Public Domain)" },
        ],
      },
    ],
    verification: {
      isVerified: true,
      verifiedBy: "TirthPrabhaVani Editorial",
      verifiedAt: NOW,
      checklist: {
        versesChecked: true,
        meaningReviewed: true,
        mediaTagged: true,
        sourcesAdded: true,
        historySeparated: true,
      },
      sources: [{ title: "मीराबाई पदावली (Public Domain)" }],
    },
    seo: {
      metaTitle: { hi: "संत मीराबाई — पायो जी मैंने राम रतन धन पायो प्रसंग | तीर्थ प्रभा वाणी" },
      metaDescription: { hi: "संत मीराबाई का अनन्य भक्ति प्रसंग और प्रसिद्ध पद 'पायो जी मैंने राम रतन धन पायो' का हिंदी अर्थ।" },
      keywords: ["संत मीराबाई", "पायो जी मैंने राम रतन धन पायो", "मनोहर प्रसंग"],
    },
    createdAt: NOW,
    updatedAt: NOW,
    publishedAt: NOW,
  },

  // 7. संत रविदास (रैदास) महाराज
  {
    id: "ravidas-man-changa-prasang",
    slug: "ravidas-man-changa-prasang",
    moduleId: "manohar-prasang",
    categoryIds: [],
    deity: "संत रविदास महाराज (काशी, उत्तर प्रदेश)",
    ritualSlot: [],
    order: 7,
    status: "published",
    availableLocales: ["hi"],
    title: {
      hi: "संत रविदास महाराज — 'मन चंगा तो कठौती में गंगा' और आंतरिक शुद्धि",
      en: "Sant Ravidas Maharaj — Purity of Heart",
    },
    subtitle: { hi: "१५वीं–१६वीं शताब्दी, काशी — सच्चा तीर्थ मनुष्य का निर्मल हृदय है" },
    summary: {
      hi: "संत शिरोमणि रविदास जी का प्रसिद्ध प्रसंग 'मन चंगा तो कठौती में गंगा' तथा उनका अमर भक्ति पद 'प्रभु जी तुम चंदन हम पानी'।",
    },
    readingTimeMin: 4,
    hasSubsections: false,
    blocks: [
      {
        id: "rvd-verse",
        type: "verse_block",
        label: "पावन पद",
        originalText:
          "प्रभु जी तुम चंदन हम पानी, जाकी अंग-अंग बास समानी।\nप्रभु जी तुम घन बन हम मोरा, जैसे चितवत चंद चकोरा॥\nप्रभु जी तुम दीपक हम बाती, जाकी जोति बरै दिन राती।",
        meaning: {
          hi: "हे प्रभु, आप सुगंधित चंदन हैं और मैं जल हूँ — आपके संग से मेरे रोम-रोम में आपकी भक्ति की सुगंध बस गई है। आप वर्षा के मेघ हैं और मैं वन का मोर हूँ। आप दीपक हैं और मैं उसकी बाती हूँ, जिसकी भक्ति-ज्योति दिन-रात प्रज्वलित रहती है।",
        },
      },
      {
        id: "rvd-story",
        type: "rich_text",
        heading: { hi: "प्रसंग" },
        body: {
          hi: "संत रविदास महाराज काशी में ईमानदारी से अपने कर्म करते हुए सदैव ईश्वर के स्मरण में लीन रहते थे। एक बार गंगा स्नान के पर्व पर एक परिचित ने उनसे साथ चलने को कहा। संत रविदास ने विनम्रता से कहा कि आज एक जरूरतमंद व्यक्ति को वचन दिया हुआ काम समय पर पूरा कर देना है — यदि वचन तोड़कर गंगा जाऊँगा तो मन शांत नहीं रहेगा।\n\nउन्होंने सरलता से कहा — 'यदि हृदय शुद्ध, सत्यनिष्ठ और निष्कपट हो, तो अपने कर्म के स्थान पर रखी जल की कठौती में ही माँ गंगा की पावनता विद्यमान रहती है — मन चंगा तो कठौती में गंगा।' यह वचन आज भी कर्तव्यनिष्ठा और अंतःकरण की पवित्रता का अमर प्रतीक है।",
        },
      },
      {
        id: "rvd-refs",
        type: "references",
        items: [
          { title: "संत रविदास वाणी (श्री गुरु ग्रंथ साहिब एवं पारंपरिक पद संकलन, Public Domain)" },
        ],
      },
    ],
    verification: {
      isVerified: true,
      verifiedBy: "TirthPrabhaVani Editorial",
      verifiedAt: NOW,
      checklist: {
        versesChecked: true,
        meaningReviewed: true,
        mediaTagged: true,
        sourcesAdded: true,
        historySeparated: true,
      },
      sources: [{ title: "संत रविदास वाणी परंपरा (Public Domain)" }],
    },
    seo: {
      metaTitle: { hi: "संत रविदास — मन चंगा तो कठौती में गंगा प्रसंग एवं पद | तीर्थ प्रभा वाणी" },
      metaDescription: { hi: "संत रविदास महाराज का प्रसिद्ध प्रसंग और 'प्रभु जी तुम चंदन हम पानी' का सरल हिंदी अर्थ।" },
      keywords: ["संत रविदास प्रसंग", "मन चंगा तो कठौती में गंगा", "मनोहर प्रसंग"],
    },
    createdAt: NOW,
    updatedAt: NOW,
    publishedAt: NOW,
  },

  // 8. गोस्वामी तुलसीदास
  {
    id: "tulsidas-ramcharitmanas-prasang",
    slug: "tulsidas-ramcharitmanas-prasang",
    moduleId: "manohar-prasang",
    categoryIds: [],
    deity: "गोस्वामी तुलसीदास (अयोध्या एवं काशी)",
    ritualSlot: [],
    order: 8,
    status: "published",
    availableLocales: ["hi"],
    title: {
      hi: "गोस्वामी तुलसीदास — 'सीय राम मय सब जग जानी' और लोकभाषा में भक्ति",
      en: "Goswami Tulsidas — Seeing the Divine in All Creation",
    },
    subtitle: { hi: "१६वीं शताब्दी — जब रामकथा को जनसामान्य के हृदय की भाषा में रचा गया" },
    summary: {
      hi: "महाकवि गोस्वामी तुलसीदास द्वारा लोकभाषा अवधी में श्रीरामचरितमानस की रचना का प्रसंग और सब में ईश्वर-दर्शन का पावन संदेश।",
    },
    readingTimeMin: 4,
    hasSubsections: false,
    blocks: [
      {
        id: "tsd-verse",
        type: "verse_block",
        label: "श्रीरामचरितमानस (बालकांड)",
        originalText:
          "सीय राम मय सब जग जानी।\nकरउँ प्रनाम जोरि जुग पानी॥",
        meaning: {
          hi: "मैं संपूर्ण चराचर जगत को माता सीता और प्रभु श्री राम से व्याप्त जानकर दोनों हाथ जोड़कर सबको प्रणाम करता हूँ।",
        },
      },
      {
        id: "tsd-story",
        type: "rich_text",
        heading: { hi: "प्रसंग" },
        body: {
          hi: "१६वीं शताब्दी में जब गोस्वामी तुलसीदास जी ने संस्कृत के बजाय जनसामान्य की सरल अवधी भाषा में 'श्रीरामचरितमानस' लिखना आरंभ किया, तब कुछ रूढ़िवादी विद्वानों ने आपत्ति जताई कि पावन रामकथा को लोकभाषा में क्यों लिखा जा रहा है।\n\nतुलसीदास जी ने बड़ी विनम्रता से उत्तर दिया — 'भाव सच्चा हो तो भाषा कोई भी हो, प्रभु उसे स्वीकार करते हैं। जैसे मिट्टी के दीपक में जलने वाला प्रकाश भी अंधकार दूर करता है, वैसे ही सरल भाषा में रची रामकथा हर घर, किसान, माता और बालक के हृदय तक धर्म, मर्यादा और करुणा का प्रकाश पहुँचाएगी।' आज शताब्दियों बाद भी मानस और हनुमान चालीसा करोड़ों लोगों के जीवन का संबल बने हुए हैं।",
        },
      },
      {
        id: "tsd-refs",
        type: "references",
        items: [
          { title: "गोस्वामी तुलसीदास विरचित श्रीरामचरितमानस, बालकांड (१५७४ ई., Public Domain)" },
        ],
      },
    ],
    verification: {
      isVerified: true,
      verifiedBy: "TirthPrabhaVani Editorial",
      verifiedAt: NOW,
      checklist: {
        versesChecked: true,
        meaningReviewed: true,
        mediaTagged: true,
        sourcesAdded: true,
        historySeparated: true,
      },
      sources: [{ title: "श्रीरामचरितमानस — बालकांड (Public Domain)" }],
    },
    seo: {
      metaTitle: { hi: "गोस्वामी तुलसीदास — सीय राम मय सब जग जानी प्रसंग | तीर्थ प्रभा वाणी" },
      metaDescription: { hi: "गोस्वामी तुलसीदास द्वारा लोकभाषा में श्रीरामचरितमानस की रचना का प्रेरणादायक प्रसंग।" },
      keywords: ["गोस्वामी तुलसीदास प्रसंग", "रामचरितमानस", "मनोहर प्रसंग"],
    },
    createdAt: NOW,
    updatedAt: NOW,
    publishedAt: NOW,
  },

  // 9. आदि गुरु शंकराचार्य
  {
    id: "adi-shankaracharya-advaita-prasang",
    slug: "adi-shankaracharya-advaita-prasang",
    moduleId: "manohar-prasang",
    categoryIds: [],
    deity: "आदि गुरु शंकराचार्य (कालड़ी, केरल से संपूर्ण भारत)",
    ritualSlot: [],
    order: 9,
    status: "published",
    availableLocales: ["hi"],
    title: {
      hi: "आदि गुरु शंकराचार्य — काशी का 'मनीषा पंचकम्' प्रसंग और भारत की एकात्मता",
      en: "Adi Shankaracharya — Manisha Panchakam & Cultural Unity of India",
    },
    subtitle: { hi: "८वीं शताब्दी — जब काशी के घाट पर अद्वैत ज्ञान ने हर भेदभाव को मिटा दिया" },
    summary: {
      hi: "आदि गुरु शंकराचार्य के जीवन का प्रसिद्ध काशी प्रसंग, जिससे 'मनीषा पंचकम्' स्तोत्र प्रकट हुआ, तथा भारत की चारों दिशाओं में चार मठों की स्थापना।",
    },
    readingTimeMin: 4,
    hasSubsections: false,
    blocks: [
      {
        id: "ash-verse",
        type: "verse_block",
        label: "मनीषा पंचकम् (सार श्लोक)",
        originalText:
          "चण्डालोऽस्तु स तु द्विजोऽस्तु गुरुरित्येषा मनीषा मम॥",
        meaning: {
          hi: "जिसके हृदय में यह दृढ़ बोध है कि एक ही अद्वैत ब्रह्म समस्त प्राणियों में व्याप्त है — वह चाहे किसी भी कुल या वर्ग का हो, वह मेरा गुरु है; यही मेरा निश्चित मत (मनीषा) है।",
        },
      },
      {
        id: "ash-story",
        type: "rich_text",
        heading: { hi: "प्रसंग" },
        body: {
          hi: "पारंपरिक जीवन-चरित्र 'माधवीय शंकर दिग्विजय' के अनुसार एक दिन प्रातः गंगा स्नान के पश्चात काशी विश्वनाथ दर्शन के लिए जाते समय मार्ग में एक सामान्य व्यक्ति सामने आ गया। जब आचार्य शंकर ने उसे हटने का संकेत किया, तो उस व्यक्ति ने गंभीर प्रश्न पूछा — 'हे महात्मन, आप किसे हटने को कह रहे हैं? इस पंचमहाभूतों के शरीर को, या भीतर स्थित उस एक ही चैतन्य आत्मा को जो आपमें और मुझमें एक समान है?'\n\nयह सुनते ही आचार्य शंकर का हृदय विनम्रता और आनंद से भर उठा। उन्होंने उस व्यक्ति को प्रणाम किया और वहीं पाँच पावन श्लोकों की रचना की, जो 'मनीषा पंचकम्' कहलाते हैं। बाद में आचार्य ने केरल से बद्रीनाथ, द्वारका, पुरी और श्रृंगेरी — भारत के चारों कोनों में चार पीठों की स्थापना कर संपूर्ण देश को आध्यात्मिक एकता के सूत्र में बाँधा।",
        },
      },
      {
        id: "ash-refs",
        type: "references",
        items: [
          { title: "आदि शंकराचार्य विरचित मनीषा पंचकम् एवं माधवीय शंकर दिग्विजय परंपरा (Public Domain)" },
        ],
      },
    ],
    verification: {
      isVerified: true,
      verifiedBy: "TirthPrabhaVani Editorial",
      verifiedAt: NOW,
      checklist: {
        versesChecked: true,
        meaningReviewed: true,
        mediaTagged: true,
        sourcesAdded: true,
        historySeparated: true,
      },
      sources: [{ title: "मनीषा पंचकम् — आदि गुरु शंकराचार्य (Public Domain)" }],
    },
    seo: {
      metaTitle: { hi: "आदि गुरु शंकराचार्य — मनीषा पंचकम् और काशी प्रसंग | तीर्थ प्रभा वाणी" },
      metaDescription: { hi: "आदि गुरु शंकराचार्य का प्रसिद्ध काशी प्रसंग, मनीषा पंचकम् का संदेश और चार मठों की स्थापना।" },
      keywords: ["आदि शंकराचार्य प्रसंग", "मनीषा पंचकम्", "अद्वैत दर्शन", "मनोहर प्रसंग"],
    },
    createdAt: NOW,
    updatedAt: NOW,
    publishedAt: NOW,
  },

  // 10. स्वामी विवेकानंद एवं श्री रामकृष्ण परमहंस
  {
    id: "vivekananda-seva-prasang",
    slug: "vivekananda-seva-prasang",
    moduleId: "manohar-prasang",
    categoryIds: [],
    deity: "स्वामी विवेकानंद एवं श्री रामकृष्ण परमहंस (बंगाल)",
    ritualSlot: [],
    order: 10,
    status: "published",
    availableLocales: ["hi"],
    title: {
      hi: "श्री रामकृष्ण परमहंस एवं स्वामी विवेकानंद — 'जीव ही शिव है' (सेवा का मंत्र)",
      en: "Sri Ramakrishna & Swami Vivekananda — Service to Humanity as Worship",
    },
    subtitle: { hi: "१९वीं शताब्दी, दक्षिणेश्वर — दया नहीं, ईश्वर-भाव से जीव की सेवा ही सच्ची साधना है" },
    summary: {
      hi: "दक्षिणेश्वर में श्री रामकृष्ण परमहंस के एक ही वाक्य ने युवा नरेंद्र (स्वामी विवेकानंद) को मानव-सेवा का जीवन-मंत्र कैसे दिया — एक प्रेरणादायक प्रसंग।",
    },
    readingTimeMin: 4,
    hasSubsections: false,
    blocks: [
      {
        id: "sv-verse",
        type: "verse_block",
        label: "कठोपनिषद १.३.१४ (स्वामी विवेकानंद का प्रेरक उद्घोष)",
        originalText:
          "उत्तिष्ठत जाग्रत प्राप्य वरान्निबोधत॥",
        meaning: {
          hi: "उठो, जागो और जब तक लक्ष्य (आत्मज्ञान व श्रेष्ठ कर्तव्य) की प्राप्ति न हो जाए, तब तक रुको मत।",
        },
      },
      {
        id: "sv-story",
        type: "rich_text",
        heading: { hi: "प्रसंग" },
        body: {
          hi: "दक्षिणेश्वर में एक दिन भक्तों के बीच वैष्णव धर्म के सिद्धांतों — नाम-रुचि, वैष्णव-पूजा और 'जीव पर दया' — की चर्चा हो रही थी। 'जीव पर दया' शब्द सुनते ही श्री रामकृष्ण परमहंस भाव-विभोर हो उठे और बोले — 'जीव पर दया? तुम तुच्छ मनुष्य जीव पर दया करने वाले कौन होते हो? नहीं, दया नहीं — शिव-ज्ञान से जीव की सेवा करो! प्रत्येक जीव में साक्षात शिव का निवास है।'\n\nवहाँ बैठे युवा नरेंद्रनाथ (जो आगे चलकर स्वामी विवेकानंद बने) इस एक वाक्य से भीतर तक जाग उठे। बाहर आकर उन्होंने साथियों से कहा — 'आज ठाकुर के मुख से अद्भुत प्रकाश मिला है। यदि ईश्वर ने अवसर दिया, तो मैं इसी सत्य — शिव-भाव से जीव-सेवा — को संपूर्ण जगत में पहुँचाऊँगा।' यही विचार रामकृष्ण मिशन और आधुनिक भारतीय सेवा-संस्कृति की आधारशिला बना।",
        },
      },
      {
        id: "sv-refs",
        type: "references",
        items: [
          { title: "श्री रामकृष्ण वचनामृत (कथामृत) एवं स्वामी विवेकानंद साहित्य — बेलूर मठ अभिलेख" },
        ],
      },
    ],
    verification: {
      isVerified: true,
      verifiedBy: "TirthPrabhaVani Editorial",
      verifiedAt: NOW,
      checklist: {
        versesChecked: true,
        meaningReviewed: true,
        mediaTagged: true,
        sourcesAdded: true,
        historySeparated: true,
      },
      sources: [{ title: "श्री रामकृष्ण कथामृत एवं कठोपनिषद १.३.१४" }],
    },
    seo: {
      metaTitle: { hi: "स्वामी विवेकानंद एवं श्री रामकृष्ण परमहंस — जीव ही शिव है प्रसंग | तीर्थ प्रभा वाणी" },
      metaDescription: { hi: "दक्षिणेश्वर का प्रसिद्ध प्रसंग जिसमें श्री रामकृष्ण परमहंस ने स्वामी विवेकानंद को शिव-भाव से जीव-सेवा का मंत्र दिया।" },
      keywords: ["स्वामी विवेकानंद प्रसंग", "रामकृष्ण परमहंस", "जीव ही शिव है", "मनोहर प्रसंग"],
    },
    createdAt: NOW,
    updatedAt: NOW,
    publishedAt: NOW,
  },
];
