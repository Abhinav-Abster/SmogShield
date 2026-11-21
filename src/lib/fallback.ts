import {
  AQIData,
  CleanAirPlan,
  FamilyMemberAdvice,
  HouseholdProfile,
  MemberType,
  PlanItem,
} from "@/types";
import { getOutdoorSafety } from "./aqiCategory";
import {
  calculateCommuteImpact,
  calculateFuelImpact,
  calculateIndoorAirImpact,
  calculateMaskImpact,
} from "./impact";

/**
 * Builds family member specific guidance based on vulnerability and air toxicity.
 */
function buildMemberAdvice(
  member: MemberType,
  aqiData: AQIData,
  isHindi: boolean
): FamilyMemberAdvice {
  const safety = getOutdoorSafety(aqiData.category, member);
  const mask = aqiData.aqi > 100 ? "Certified N95 / FFP2" : "Cloth mask or none needed";

  const adviceMapEn: Record<MemberType, string> = {
    child:
      safety === "unsafe"
        ? "Keep children indoors. Avoid outdoor sports or physical exertion during peak smog hours (morning & evening)."
        : "Outdoor activity acceptable; prefer indoor play during morning traffic spikes.",
    elderly:
      safety === "unsafe"
        ? "Stay indoors with windows closed. Keep regular medications accessible and avoid morning walks in smog."
        : "Gentle outdoor walks are fine; avoid brisk exertion along heavy traffic arteries.",
    asthma_sensitive:
      safety === "unsafe"
        ? "Keep quick-relief inhaler on hand at all times. Use indoor air purifier and avoid all outdoor exposure."
        : "Carry prescribed inhaler. Wear N95 respirator if traveling near high traffic or industrial corridors.",
    adult:
      safety === "unsafe"
        ? "Limit outdoor cardio. Commute via closed transit or carpool, wearing a snug-fit N95 respirator."
        : "Standard daily outdoor activities are fine. Stay hydrated and monitor regional AQI shifts.",
  };

  const adviceMapHi: Record<MemberType, string> = {
    child:
      safety === "unsafe"
        ? "बच्चों को घर के अंदर रखें। सुबह और शाम के समय बाहरी खेल और भारी गतिविधियों से बचें।"
        : "बाहर खेलना ठीक है, लेकिन सुबह के समय घर के अंदर ही खेलें।",
    elderly:
      safety === "unsafe"
        ? "खिड़कियां बंद रखकर घर के भीतर रहें। सुबह की सैर से बचें और नियमित दवाएं पास रखें।"
        : "हल्की सैर सुरक्षित है; व्यस्त सड़कों के किनारे चलने से बचें।",
    asthma_sensitive:
      safety === "unsafe"
        ? "इन्हेलर हर समय साथ रखें। एयर प्यूरीफायर चलाएं और बाहर जाने से पूरी तरह बचें।"
        : "इन्हेलर पास रखें और व्यस्त सड़कों पर N95 मास्क पहनें।",
    adult:
      safety === "unsafe"
        ? "भारी व्यायाम से बचें। बाहर निकलते समय N95 मास्क पहनें और सार्वजनिक परिवहन का उपयोग करें।"
        : "दैनिक गतिविधियां सुरक्षित हैं। पानी पीते रहें और वायु गुणवत्ता पर नजर रखें।",
  };

  return {
    memberType: member,
    safeToGoOutside: safety,
    advice: isHindi ? adviceMapHi[member] : adviceMapEn[member],
    recommendedMask: mask,
  };
}

/**
 * Generates a deterministic, rule-based CleanAirPlan tailored to profile and AQI.
 * Used whenever external AI or APIs are unavailable or fail validation.
 * 
 * @param profile - Validated household profile.
 * @param aqiData - Real or baseline AQI telemetry.
 * @returns Fully schema-compliant CleanAirPlan.
 */
export function generateFallbackPlan(
  profile: HouseholdProfile,
  aqiData: AQIData
): CleanAirPlan {
  const isHindi = profile.language === "hi";

  const routines: PlanItem[] = [
    {
      id: "routine-commute",
      title: isHindi
        ? "कम-उत्सर्जन आवागमन और समय का चयन"
        : "Low-Emission Commute & Timing Optimization",
      description: isHindi
        ? "सुबह 7-10 बजे के स्मॉग पीक के दौरान यात्रा से बचें। यदि संभव हो तो मेट्रो, बस या साझा सवारी चुनें।"
        : "Shift non-essential travel outside the 7-10 AM winter thermal inversion peak. Favor electrified mass transit.",
      impact: calculateCommuteImpact(profile.commuteType),
      category: "commute",
    },
    {
      id: "routine-ventilation",
      title: isHindi
        ? "वेंटिलेशन विंडो मैनेजमेंट"
        : "Strategic Window & Airflow Management",
      description: isHindi
        ? "दोपहर 12 से 4 बजे के बीच ही खिड़कियां खोलें जब धूप से प्रदूषण सतह से ऊपर उठ जाता है।"
        : "Seal windows tightly during early mornings and nights. Open slightly only between 12 PM and 3 PM when solar mixing lifts surface smog.",
      impact: calculateIndoorAirImpact("weather_seal"),
      category: "ventilation",
    },
    {
      id: "routine-mask",
      title: isHindi ? "व्यक्तिगत श्वसन सुरक्षा" : "Personal Respiratory Protection",
      description: isHindi
        ? "बाहर जाते समय सर्टिफाइड N95 रेस्पिरेटर का उपयोग करें। कपड़े के मास्क PM2.5 को नहीं रोक पाते।"
        : "Don a well-fitted certified N95/FFP2 respirator whenever stepping outdoors. Simple cloth bandanas do not filter sub-micron soot.",
      impact: calculateMaskImpact(aqiData.pm25),
      category: "protection",
    },
  ];

  const hacks: PlanItem[] = [
    {
      id: "hack-wet-mop",
      title: isHindi ? "गीला पोछा तकनीक (नो ड्राई स्वीपिंग)" : "Wet Mop Protocol (No Dry Sweeping)",
      description: isHindi
        ? "झाड़ू लगाने से धूल हवा में उड़ती है। इसके बजाय गीले माइक्रोफाइबर कपड़े से पोंछें।"
        : "Never dry sweep floors during smog alerts as it resuspends settled fine particulates. Wet-mop with a damp microfiber cloth.",
      impact: calculateIndoorAirImpact("wet_mop"),
      category: "cleaning",
    },
    {
      id: "hack-cooking-exhaust",
      title: isHindi ? "रसोई वेंटिलेशन और ढक्कन का उपयोग" : "Cookware Lids & Forced Kitchen Exhaust",
      description: isHindi
        ? "खाना बनाते समय बर्तनों को ढककर रखें और एग्जॉस्ट फैन तुरंत चालू करें।"
        : "Always cook with lids secured on pots and engage kitchen exhaust hoods at medium-high speed to vent ultrafine oil aerosols.",
      impact: calculateIndoorAirImpact("range_hood"),
      category: "kitchen",
    },
    {
      id: "hack-diy-purifier",
      title: isHindi
        ? "कमरे की वायु शुद्धि या DIY प्यूरीफायर"
        : "Living Space Purification or DIY Box Filter",
      description: isHindi
        ? "यदि वाणिज्यिक प्यूरीफायर नहीं है, तो कमरे के पंखे के पीछे MERV-13 फिल्टर लगाकर हवा साफ करें।"
        : "Operate a HEPA purifier in the primary bedroom. Alternatively, assemble a low-cost Corsi-Rosenthal box using a box fan and MERV-13 filters.",
      impact: calculateIndoorAirImpact("hepa_purifier"),
      category: "purification",
    },
  ];

  const alternatives: PlanItem[] = [
    {
      id: "alt-fuel",
      title: isHindi
        ? "स्वच्छ घरेलू ईंधन और इंडक्शन कुकिंग"
        : "Transition to Clean Induction & Electric Heating",
      description: isHindi
        ? "बायोमास या खुले गैस बर्नर के स्थान पर बिजली/इंडक्शन का उपयोग करें जो इनडोर वायु को विषैला नहीं करता।"
        : "Swap fossil fuel combustion for tabletop induction stoves and ceramic space heaters to completely eliminate open flames indoors.",
      impact: calculateFuelImpact(profile.fuelType),
      category: "fuel",
    },
    {
      id: "alt-community-compost",
      title: isHindi
        ? "अपशिष्ट जलाने का पूर्ण निषेध"
        : "Zero Open Waste Burning & Community Composting",
      description: isHindi
        ? "सर्दियों में पत्तियां या कचरा बिल्कुल न जलाएं। गीले कचरे को खाद बनाएं और सूखे कचरे को रीसायकल करें।"
        : "Never burn dry garden leaves or domestic refuse. Divert biomass to community mulch pits or municipal green composting.",
      impact:
        "Eliminates up to 15 kg of toxic volatile organic compounds and black carbon soot per residential pile",
      category: "community",
    },
    {
      id: "alt-carpool",
      title: isHindi ? "पड़ोस में साझा आवागमन (कारपूल)" : "Hyper-Local Commute Pooling & Micro-Hubs",
      description: isHindi
        ? "काम और स्कूल के लिए पड़ोसियों के साथ कारपूल करें ताकि सड़कों पर गाड़ियां कम हों।"
        : "Form neighborhood carpools or school van pools to reduce morning traffic density along residential corridors.",
      impact:
        "Approximately 50% to 75% reduction in individual trip vehicle kilometers and localized street-level emissions",
      category: "transport",
    },
  ];

  const familyAdvice: FamilyMemberAdvice[] = profile.householdMembers.map((member) =>
    buildMemberAdvice(member, aqiData, isHindi)
  );

  const communityActions = [
    {
      id: "comm-1",
      action: isHindi
        ? "पड़ोस में कचरा जलाने की सूचना तुरंत स्थानीय हेल्पलाइन पर दें"
        : "Report open biomass or trash fires immediately to local municipal smog hotlines",
      collectiveImpact:
        "Prevents intense ground-level smoke plumes in neighborhood residential zones",
    },
    {
      id: "comm-2",
      action: isHindi
        ? "कच्ची सड़कों और बालकनियों पर पानी का छिड़काव करें ताकि धूल न उड़े"
        : "Sprinkle water on unpaved pathways and balconies to suppress airborne road dust",
      collectiveImpact:
        "Estimated 35% reduction in local resuspension of coarse PM10 dust",
    },
    {
      id: "comm-3",
      action: isHindi
        ? "सुरक्षा कर्मियों और डिलीवरी पार्टनर्स को अतिरिक्त N95 मास्क उपलब्ध कराएं"
        : "Distribute spare N95 respirators to outdoor security guards and delivery riders",
      collectiveImpact:
        "Protects high-exposure frontline workers during extreme smog hours",
    },
  ];

  const challenge = [
    {
      id: "chal-1",
      task: isHindi
        ? "आज निजी कार के बजाय सार्वजनिक परिवहन या साइकिल का उपयोग करें"
        : "Take public transit, walk, or cycle instead of driving solo today",
      impactLabel: "~2.5 kg CO₂ saved",
      points: 25,
    },
    {
      id: "chal-2",
      task: isHindi
        ? "घर में झाड़ू के बजाय गीले कपड़े से पोछा लगाएं"
        : "Complete wet-mopping instead of dry-sweeping in all living areas",
      impactLabel: "~50% less resuspended indoor dust",
      points: 15,
    },
    {
      id: "chal-3",
      task: isHindi
        ? "प्रदूषण के पीक घंटों (सुबह 7-10 बजे) में खिड़कियां बंद रखें"
        : "Keep all street-facing windows sealed during peak smog hours",
      impactLabel: "Prevents indoor PM2.5 spike",
      points: 20,
    },
  ];

  const summary = isHindi
    ? `आज ${aqiData.cityName} में वायु गुणवत्ता स्तर "${aqiData.category}" (AQI ~${aqiData.aqi}) है। मुख्य प्रदूषक ${aqiData.dominantPollutant} है। आपकी जीवनशैली और परिवार के लिए तैयार की गई कार्ययोजना नीचे दी गई है।`
    : `Today in ${aqiData.cityName}, the air quality tier is "${aqiData.category.replace(
        "_",
        " "
      )}" (AQI ~${aqiData.aqi}) dominated by ${
        aqiData.dominantPollutant
      }. Follow these targeted routines, indoor hacks, and alternatives to protect your household and minimize your emissions.`;

  const emergencyNotice =
    aqiData.category === "severe" || aqiData.category === "very_poor"
      ? isHindi
        ? "चेतावनी: गंभीर वायु प्रदूषण स्तर। यदि परिवार में किसी को सांस लेने में कठिनाई या सीने में दर्द हो, तो तुरंत आपातकालीन चिकित्सा सहायता लें।"
        : "Health Warning: Severe pollution levels detected. If anyone experiences trouble breathing, chest tightness, or wheezing, seek immediate medical care."
      : undefined;

  return {
    summary,
    aqiLevel: aqiData.category,
    city: aqiData.cityName,
    dominantPollutant: aqiData.dominantPollutant,
    lowEmissionRoutines: routines,
    indoorAirQualityHacks: hacks,
    sustainableAlternatives: alternatives,
    familyMode: familyAdvice,
    communityActions,
    cleanAirChallenge: challenge,
    emergencyNotice,
    disclaimer: "General guidance, not medical advice.",
    isFallback: true,
    generatedAt: new Date().toISOString(),
  };
}
