import type { Translations } from "./types";

export const hi: Translations = {
  nav: {
    brandName: "SmogShield",
    brandTag: "स्मॉग नेविगेटर",
    readAloud: "सुनें",
    stopReadAloud: "रोकें",
    readAloudAria: "योजना बोलकर सुनाएं",
    stopReadAloudAria: "आवाज बंद करें",
    switchLightAria: "लाइट थीम पर जाएं",
    switchDarkAria: "डार्क थीम पर जाएं",
  },
  home: {
    heroBadge: "सर्दियों के स्मॉग से सुरक्षा",
    heroTitle: "स्वच्छ वायु, सुरक्षित परिवार",
    heroDescription:
      "गंभीर प्रदूषण और स्मॉग के दौरान परिवारों और समुदायों के लिए व्यक्तिगत कम-उत्सर्जन दिनचर्या, इनडोर वायु सुरक्षा उपाय और स्थायी विकल्प।",
    loadingAnnouncement: "वायु गुणवत्ता डेटा प्राप्त हो रहा है और योजना तैयार की जा रही है...",
    errorTitle: "योजना प्राप्त करने में समस्या",
    tryAgain: "पुनः प्रयास करें",
    environmentalBrief: "आज का दैनिक अवलोकन",
    routinesTitle: "कम-उत्सर्जन दैनिक दिनचर्या",
    routinesSubtitle:
      "स्मॉग के चरम घंटों में अपने व्यक्तिगत उत्सर्जन और संपर्क को न्यूनतम करने के उपाय।",
    hacksTitle: "इनडोर वायु गुणवत्ता उपाय",
    hacksSubtitle:
      "घर के अंदर हवा को साफ रखने और प्रदूषण के प्रवेश को रोकने की व्यावहारिक तकनीकें।",
    alternativesTitle: "टिकाऊ व स्वच्छ विकल्प",
    alternativesSubtitle:
      "ईंधन, ऊर्जा और जीवनशैली में दीर्घकालिक स्वच्छ विकल्प जिनका स्पष्ट प्रभाव है।",
  },
  form: {
    ariaLabel: "घरेलू प्रोफ़ाइल फ़ॉर्म",
    title: "अपना घरेलू प्रोफ़ाइल सेट करें",
    subtitle: "अपने शहर और जीवनशैली की जानकारी दें ताकि AI आपके लिए व्यक्तिगत योजना बना सके।",
    cityLabel: "शहर का नाम",
    cityPlaceholder: "उदा. नई दिल्ली, मुंबई...",
    cityRequiredError: "कृपया शहर का नाम दर्ज करें",
    memberRequiredError: "कम से कम एक सदस्य का चयन आवश्यक है",
    popularLabel: "सुझाव:",
    commuteLegend: "दैनिक आवागमन का साधन",
    homeLegend: "आवास का प्रकार",
    fuelLegend: "रसोई व हीटिंग ईंधन",
    membersLegend: "परिवार के सदस्य (फैमिली मोड)",
    membersHint:
      "उन सभी का चयन करें जो आपके घर में रहते हैं। प्रत्येक सदस्य के लिए व्यक्तिगत सुरक्षा सलाह तैयार की जाएगी।",
    memberIncluded: "शामिल है",
    memberAdd: "जोड़ें",
    submitIdle: "आज की स्वच्छ वायु योजना बनाएं",
    submitLoading: "वायु गुणवत्ता का विश्लेषण हो रहा है...",
    commuteOptions: {
      walk: "पैदल",
      bike: "साइकिल",
      bus_metro: "बस / मेट्रो",
      car: "कार",
      two_wheeler: "दोपहिया",
    },
    homeOptions: {
      apartment: "अपार्टमेंट / फ्लैट",
      house: "स्वतंत्र घर",
    },
    fuelOptions: {
      lpg: "एलपीजी गैस",
      electric_induction: "इंडक्शन / बिजली",
      biomass_wood: "लकड़ी / उपले",
      coal_kerosene: "कोयला / मिट्टी का तेल",
    },
    memberOptions: {
      child: "बच्चे (<12 वर्ष)",
      adult: "वयस्क",
      elderly: "बुजुर्ग (60+)",
      asthma_sensitive: "अस्थमा / सांस की संवेदनशीलता",
    },
  },
  aqi: {
    ariaLabel: "वायु गुणवत्ता रिपोर्ट",
    emergencyTitle: "आपातकालीन स्वास्थ्य चेतावनी",
    emergencyNoticeBody:
      "यदि किसी को सांस लेने में कठिनाई, सीने में जकड़न या घरघराहट हो, तो तुरंत चिकित्सा सहायता लें।",
    liveTelemetry: "अपडेट:",
    staleTelemetryWarning: "डेटा 6 घंटे से अधिक पुराना है",
    dominantPollutantLabel: "मुख्य वायु प्रदूषक",
    dominantPollutantNote: "यह प्रदूषक वर्तमान में स्थानीय वायु विषाक्तता का मुख्य कारक है।",
    recommendedMaskLabel: "अनुशंसित बाहरी मास्क",
    n95Title: "प्रमाणित N95 / FFP2 मास्क",
    clothMaskTitle: "सामान्य कपड़े का मास्क या आवश्यकता नहीं",
    n95Note: "सामान्य कपड़ा या सर्जिकल मास्क सूक्ष्म PM2.5 कणों को नहीं रोक सकता।",
    clothMaskNote: "सामान्य परिस्थितियों में मास्क अनिवार्य नहीं है।",
    pollutantMatrixTitle: "विस्तृत प्रदूषक सांद्रता (µg/m³)",
    feedSource: "Open-Meteo लाइव डेटा",
    unavailable: "उपलब्ध नहीं",
    categories: {
      good: {
        label: "अच्छा",
        description: "वायु गुणवत्ता संतोषजनक है और प्रदूषण से बहुत कम या कोई जोखिम नहीं है।",
      },
      moderate: {
        label: "मध्यम",
        description:
          "वायु गुणवत्ता स्वीकार्य है। अत्यधिक संवेदनशील व्यक्तियों को हल्की असुविधा हो सकती है।",
      },
      poor: {
        label: "खराब",
        description:
          "संवेदनशील समूहों के स्वास्थ्य पर प्रभाव पड़ सकता है। आम लोगों पर प्रभाव की संभावना कम है।",
      },
      very_poor: {
        label: "बहुत खराब",
        description:
          "प्रत्येक व्यक्ति स्वास्थ्य प्रभाव महसूस कर सकता है; संवेदनशील समूहों के लिए अधिक गंभीर जोखिम।",
      },
      severe: {
        label: "गंभीर",
        description:
          "आपातकालीन स्वास्थ्य चेतावनी। पूरी आबादी के इससे प्रभावित होने की प्रबल संभावना है।",
      },
    },
  },
  plan: {
    actionsCountSuffix: "उपाय",
    directImpactLabel: "Direct Impact:",
  },
  family: {
    ariaLabel: "फैमिली मोड: सदस्यवार सलाह",
    title: "फैमिली मोड (Family Mode)",
    subtitle: "परिवार के प्रत्येक सदस्य के लिए विशेष सुरक्षा स्तर और 'बाहर जाना सुरक्षित है?' संकेतक।",
    maskShieldLabel: "मास्क सुरक्षा:",
    safetyLabels: {
      safe: "बाहर जाना सुरक्षित",
      caution: "सावधानी: सीमित समय",
      unsafe: "असुरक्षित: घर के अंदर रहें",
    },
    memberNames: {
      child: "बच्चे और किशोर",
      adult: "स्वस्थ वयस्क",
      elderly: "बुजुर्ग सदस्य (60+ वर्ष)",
      asthma_sensitive: "अस्थमा या श्वसन संवेदनशीलता वाले व्यक्ति",
    },
    masks: {
      n95: "प्रमाणित N95 / FFP2",
      clothOrNone: "कपड़े का मास्क या आवश्यकता नहीं",
    },
  },
  community: {
    ariaLabel: "सामुदायिक पहल व स्वच्छ वायु चुनौती",
    title: "सामुदायिक पहल व स्वच्छ वायु चुनौती",
    subtitle:
      "पड़ोस स्तर की सामूहिक गतिविधियां और दैनिक स्वच्छ वायु प्रतिज्ञा (बिना किसी खाते या व्यक्तिगत डेटा के)।",
    tipsHeading: "पड़ोस में सामूहिक उपाय",
    collectiveImpactLabel: "सामूहिक प्रभाव:",
    challengeHeading: "दैनिक स्वच्छ वायु चुनौती",
    pointsUnit: "अंक",
    dailyResetNote: "प्रतिदिन रीसेट",
  },
  footer: {
    healthTitle: "महत्वपूर्ण स्वास्थ्य डिस्क्लेमर",
    healthBody:
      "यह सामान्य मार्गदर्शन है, चिकित्सा सलाह नहीं। SmogShield केवल पर्यावरण और जीवनशैली से संबंधित सुझाव देता है। यदि परिवार में किसी को सांस लेने में तकलीफ, गंभीर खांसी या सीने में जकड़न हो, तो तुरंत योग्य चिकित्सक या आपातकालीन अस्पताल से संपर्क करें।",
    privacyTitle: "गोपनीयता नीति:",
    privacyBody:
      "कोई व्यक्तिगत डेटा संगृहीत नहीं किया जाता। केवल शहर-स्तरीय स्थान का उपयोग होता है और कोई ट्रैकिंग नहीं की जाती।",
    scienceTitle: "पारदर्शी गणनाएं:",
    scienceBody: "सभी प्रभाव आंकड़े वैज्ञानिक अनुसंधान और EPA/IPCC मानकों पर आधारित हैं।",
    colophon: "SmogShield • Open-Meteo टेलीमेट्री और Google Gemini योजना इंजन",
    mandatoryDisclaimer: "सामान्य मार्गदर्शन, चिकित्सा सलाह नहीं।",
  },
};
