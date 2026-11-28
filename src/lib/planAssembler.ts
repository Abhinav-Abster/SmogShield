import { getTranslations } from "@/i18n";
import {
  getEmergencyNotice,
  getOutdoorSafety,
  getRecommendedMask,
} from "./aqiCategory";
import {
  calculateCommuteImpact,
  calculateFuelImpact,
  calculateMaskImpact,
} from "./impact";
import {
  CleanAirPlanSchema,
  type AQIData,
  type CleanAirPlan,
  type FamilyMemberAdvice,
  type GeminiPlanOutput,
  type HouseholdProfile,
  type MemberType,
  type OutdoorSafety,
} from "@/types";

function getDefaultMemberAdvice(
  safety: OutdoorSafety,
  member: MemberType,
  language: HouseholdProfile["language"]
): string {
  const t = getTranslations(language);
  const memberName = t.family.memberNames[member];
  if (language === "hi") {
    if (safety === "unsafe") {
      return `${memberName} के लिए बाहर जाने से बचें और घर के अंदर स्वच्छ हवा बनाए रखें।`;
    }
    if (safety === "caution") {
      return `${memberName} के लिए भारी बाहरी व्यायाम सीमित रखें और चरम स्मॉग घंटों से बचें।`;
    }
    return `${memberName} के लिए सामान्य बाहरी गतिविधियाँ सुरक्षित हैं।`;
  }

  if (safety === "unsafe") {
    return `Avoid prolonged outdoor exposure for ${memberName.toLowerCase()} and prioritize filtered indoor air.`;
  }
  if (safety === "caution") {
    return `Limit strenuous outdoor exertion for ${memberName.toLowerCase()} during peak smog hours.`;
  }
  return `Standard outdoor routines remain safe for ${memberName.toLowerCase()} under current conditions.`;
}

/**
 * Merges Gemini's personalized natural-language output with deterministic
 * telemetry fields, EPA safety classifications, verified scientific impact
 * statements, emergency notices, and stable daily challenge IDs.
 */
export function assembleCleanAirPlan(
  geminiOutput: GeminiPlanOutput,
  profile: HouseholdProfile,
  aqiData: AQIData
): CleanAirPlan {
  const t = getTranslations(profile.language);
  const adviceByMember = new Map<MemberType, string>();
  for (const item of geminiOutput.familyAdvice) {
    if (!adviceByMember.has(item.memberType)) {
      adviceByMember.set(item.memberType, item.advice);
    }
  }

  const uniqueMembers = Array.from(new Set(profile.householdMembers));
  const familyMode: FamilyMemberAdvice[] = uniqueMembers.map((memberType) => {
    const safeToGoOutside = getOutdoorSafety(aqiData.category, memberType);
    const recommendedMask = getRecommendedMask(
      aqiData.aqi,
      memberType,
      profile.language
    );
    const advice =
      adviceByMember.get(memberType) ??
      getDefaultMemberAdvice(safeToGoOutside, memberType, profile.language);

    return {
      memberType,
      safeToGoOutside,
      advice,
      recommendedMask,
    };
  });

  // Anchor verified scientific impact metrics deterministically for primary commute,
  // protection, and fuel recommendations in English while preserving Hindi translations.
  const lowEmissionRoutines = geminiOutput.lowEmissionRoutines.map((item) => {
    if (profile.language === "en" && item.category === "commute") {
      return {
        ...item,
        impact: `${item.impact} (Verified baseline: ${calculateCommuteImpact(
          profile.commuteType
        )})`,
      };
    }
    if (
      profile.language === "en" &&
      item.category === "protection" &&
      aqiData.aqi > 100
    ) {
      return {
        ...item,
        impact: `${item.impact} (Verified baseline: ${calculateMaskImpact(
          aqiData.pm25
        )})`,
      };
    }
    return item;
  });

  const sustainableAlternatives = geminiOutput.sustainableAlternatives.map((item) => {
    if (profile.language === "en" && item.category === "fuel") {
      return {
        ...item,
        impact: `${item.impact} (Verified baseline: ${calculateFuelImpact(
          profile.fuelType
        )})`,
      };
    }
    return item;
  });

  // Assign deterministic, stable IDs so daily localStorage tracking persists cleanly
  const cleanAirChallenge = geminiOutput.cleanAirChallenge.map((item, index) => ({
    ...item,
    id: `daily-challenge-${index + 1}`,
  }));

  const assembled: CleanAirPlan = {
    summary: geminiOutput.summary,
    aqiLevel: aqiData.category,
    city: aqiData.cityName,
    dominantPollutant: aqiData.dominantPollutant,
    lowEmissionRoutines,
    indoorAirQualityHacks: geminiOutput.indoorAirQualityHacks,
    sustainableAlternatives,
    familyMode,
    communityActions: geminiOutput.communityActions,
    cleanAirChallenge,
    emergencyNotice: getEmergencyNotice(aqiData.category, profile.language),
    disclaimer: t.footer.mandatoryDisclaimer,
    generatedAt: new Date().toISOString(),
  };

  return CleanAirPlanSchema.parse(assembled);
}
