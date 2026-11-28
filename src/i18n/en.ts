import type { Translations } from "./types";

export const en: Translations = {
  nav: {
    brandName: "SmogShield",
    brandTag: "Smog & Pollution Navigator",
    readAloud: "Read Aloud",
    stopReadAloud: "Stop",
    readAloudAria: "Read plan aloud",
    stopReadAloudAria: "Stop read aloud",
    switchLightAria: "Switch to light theme",
    switchDarkAria: "Switch to dark theme",
  },
  home: {
    heroBadge: "Winter Smog & Pollution Navigator",
    heroTitle: "Breathe Easier. Emit Less.",
    heroDescription:
      "A GenAI assistant helping families and communities navigate severe winter smog with low-emission daily routines, indoor air quality hacks, and sustainable alternatives with clear direct impact.",
    loadingAnnouncement:
      "Fetching air quality telemetry and generating your tailored plan...",
    errorTitle: "Unable to load Clean Air Plan",
    tryAgain: "Try Again",
    environmentalBrief: "Today's Environmental Brief",
    routinesTitle: "Low-Emission Daily Routines",
    routinesSubtitle:
      "Optimized daily actions to reduce your personal footprint and minimize toxic roadside exposure.",
    hacksTitle: "Indoor Air Quality Hacks",
    hacksSubtitle:
      "Practical dwelling interventions to prevent outdoor smog infiltration and purify indoor air.",
    alternativesTitle: "Sustainable Alternatives",
    alternativesSubtitle:
      "Cleaner fuel, heating, and neighborhood habits that directly cut urban smog at the source.",
  },
  form: {
    ariaLabel: "Household Profile Setup",
    title: "Configure Household Profile",
    subtitle:
      "Enter your city and daily lifestyle factors to generate tailored, low-emission advice.",
    cityLabel: "Target City or Region",
    cityPlaceholder: "e.g. New Delhi, London, Beijing...",
    cityRequiredError: "Please enter a city name",
    memberRequiredError: "Select at least one household member type",
    popularLabel: "Popular:",
    commuteLegend: "Primary Daily Commute Mode",
    homeLegend: "Dwelling Type",
    fuelLegend: "Cooking & Domestic Fuel",
    membersLegend: "Household Members (Family Mode)",
    membersHint:
      "Select all that apply. Tailored safety advisories and mask guidelines will be built for each group.",
    memberIncluded: "Included",
    memberAdd: "Add",
    submitIdle: "Generate Today's Clean Air Plan",
    submitLoading: "Analyzing Air Quality & Generating Plan...",
    commuteOptions: {
      walk: "Walk",
      bike: "Bicycle",
      bus_metro: "Bus / Metro",
      car: "Private Car",
      two_wheeler: "Two-Wheeler",
    },
    homeOptions: {
      apartment: "Apartment",
      house: "Independent House",
    },
    fuelOptions: {
      lpg: "LPG Gas",
      electric_induction: "Induction / Electric",
      biomass_wood: "Biomass / Wood",
      coal_kerosene: "Coal / Kerosene",
    },
    memberOptions: {
      child: "Children (<12y)",
      adult: "Healthy Adult",
      elderly: "Elderly (60+)",
      asthma_sensitive: "Asthma / Sensitivity",
    },
  },
  aqi: {
    ariaLabel: "Air Quality Summary",
    emergencyTitle: "Emergency Health Warning",
    emergencyNoticeBody:
      "If someone has trouble breathing, chest tightness, or wheezing, seek immediate medical care.",
    liveTelemetry: "Live Telemetry:",
    staleTelemetryWarning:
      "Telemetry is older than 6 hours and may not reflect current conditions",
    dominantPollutantLabel: "Dominant Pollutant",
    dominantPollutantNote:
      "Primary driver of local inhalation exposure and respiratory risk today.",
    recommendedMaskLabel: "Recommended Mask Protection",
    n95Title: "Certified N95 / FFP2 Respirator",
    clothMaskTitle: "Standard Cloth Mask or None",
    n95Note: "Cloth bandanas do not stop sub-micron winter smog particles.",
    clothMaskNote: "Air is clean enough for standard outdoor movement.",
    pollutantMatrixTitle: "Detailed Pollutant Concentrations (µg/m³)",
    feedSource: "Open-Meteo Live Feed",
    unavailable: "N/A",
    categories: {
      good: {
        label: "Good",
        description:
          "Air quality is considered satisfactory, and air pollution poses little or no risk.",
      },
      moderate: {
        label: "Moderate",
        description:
          "Air quality is acceptable. Unusually sensitive individuals may experience mild irritation.",
      },
      poor: {
        label: "Poor (Sensitive Groups)",
        description:
          "Members of sensitive groups may experience health effects. General public less likely affected.",
      },
      very_poor: {
        label: "Very Poor (Unhealthy)",
        description:
          "Everyone may begin to experience health effects; members of sensitive groups may experience more serious effects.",
      },
      severe: {
        label: "Severe (Hazardous)",
        description:
          "Health warning of emergency conditions. The entire population is likely to be affected.",
      },
    },
  },
  plan: {
    actionsCountSuffix: "Actions",
    directImpactLabel: "Direct Impact:",
  },
  family: {
    ariaLabel: "Family Mode: Member Guidance",
    title: "Family Mode",
    subtitle:
      "Specific safety advice and 'Safe to go outside?' indicator tailored to each household vulnerability profile.",
    maskShieldLabel: "Mask Shield:",
    safetyLabels: {
      safe: "Safe for Outdoors",
      caution: "Caution: Limit Exertion",
      unsafe: "Unsafe: Remain Indoors",
    },
    memberNames: {
      child: "Children & Youth",
      adult: "Healthy Adults",
      elderly: "Elderly Family Members (60+)",
      asthma_sensitive: "Persons with Asthma / Breathing Sensitivity",
    },
    masks: {
      n95: "Certified N95 / FFP2",
      clothOrNone: "Cloth mask or none needed",
    },
  },
  community: {
    ariaLabel: "Community Actions & Clean Air Challenge",
    title: "Community & Clean Air Challenge",
    subtitle:
      "Neighborhood-level collective smog mitigation tips and a shared daily challenge checklist (no accounts, no tracking).",
    tipsHeading: "Neighborhood Action Tips",
    collectiveImpactLabel: "Collective Impact:",
    challengeHeading: "Daily Clean Air Challenge",
    pointsUnit: "Pts",
    dailyResetNote: "Resets daily",
  },
  footer: {
    healthTitle: "Important Health & Safety Disclaimer",
    healthBody:
      "General guidance, not medical advice. SmogShield provides environmental heuristics and lifestyle mitigation routines. If anyone experiences acute respiratory distress, severe wheezing, or chest pain, seek immediate professional medical attention.",
    privacyTitle: "Privacy Commitment:",
    privacyBody:
      "Zero personal data stored. Location is queried strictly at the city-level with no persistent tracking or user profile logging.",
    scienceTitle: "Transparent Scientific Impact:",
    scienceBody:
      "All emissions avoided and exposure reduction numbers are calculated using documented IPCC and WHO air quality research.",
    colophon: "SmogShield • Open-Meteo Telemetry & Google Gemini Plan Engine",
    mandatoryDisclaimer: "General guidance, not medical advice.",
  },
};
