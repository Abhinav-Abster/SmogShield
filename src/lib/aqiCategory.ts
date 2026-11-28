import { AQI_THRESHOLDS, APP_CONFIG } from "@/config/constants";
import { getTranslations } from "@/i18n";
import type { AQICategory, Language, MemberType, OutdoorSafety } from "@/types";

export { AQI_THRESHOLDS };

export interface AQIMetadata {
  category: AQICategory;
  label: string;
  labelHindi: string;
  iconName: string;
  badgeBg: string;
  badgeText: string;
  darkBadgeBg: string;
  darkBadgeText: string;
  description: string;
}

/**
 * Categorizes a numeric US AQI score into SmogShield's 5 tiers aligned with
 * US EPA AQI breakpoints (40 CFR Part 58 Appendix G), combining Very Unhealthy
 * and Hazardous (>= 201) into `severe` for emergency health actionability.
 */
export function getAQICategory(aqi: number): AQICategory {
  if (aqi <= AQI_THRESHOLDS.GOOD_MAX) return "good";
  if (aqi <= AQI_THRESHOLDS.MODERATE_MAX) return "moderate";
  if (aqi <= AQI_THRESHOLDS.POOR_MAX) return "poor";
  if (aqi <= AQI_THRESHOLDS.VERY_POOR_MAX) return "very_poor";
  return "severe";
}

/**
 * Returns accessible styling, bilingual labels, and descriptions for an AQI category.
 */
export function getAQIMetadata(category: AQICategory): AQIMetadata {
  const enCategories = getTranslations("en").aqi.categories;
  const hiCategories = getTranslations("hi").aqi.categories;

  const styleMap: Record<
    AQICategory,
    Omit<AQIMetadata, "category" | "label" | "labelHindi" | "description">
  > = {
    good: {
      iconName: "Smile",
      badgeBg: "bg-emerald-100 text-emerald-900 border-emerald-300",
      badgeText: "text-emerald-800",
      darkBadgeBg: "dark:bg-emerald-950 dark:text-emerald-200 dark:border-emerald-700",
      darkBadgeText: "dark:text-emerald-300",
    },
    moderate: {
      iconName: "AlertCircle",
      badgeBg: "bg-amber-100 text-amber-950 border-amber-300",
      badgeText: "text-amber-900",
      darkBadgeBg: "dark:bg-amber-950 dark:text-amber-200 dark:border-amber-700",
      darkBadgeText: "dark:text-amber-300",
    },
    poor: {
      iconName: "ShieldAlert",
      badgeBg: "bg-orange-100 text-orange-950 border-orange-300",
      badgeText: "text-orange-900",
      darkBadgeBg: "dark:bg-orange-950 dark:text-orange-200 dark:border-orange-700",
      darkBadgeText: "dark:text-orange-300",
    },
    very_poor: {
      iconName: "AlertTriangle",
      badgeBg: "bg-red-100 text-red-950 border-red-300",
      badgeText: "text-red-900",
      darkBadgeBg: "dark:bg-red-950 dark:text-red-200 dark:border-red-700",
      darkBadgeText: "dark:text-red-300",
    },
    severe: {
      iconName: "Skull",
      badgeBg: "bg-purple-100 text-purple-950 border-purple-300",
      badgeText: "text-purple-900",
      darkBadgeBg: "dark:bg-purple-950 dark:text-purple-200 dark:border-purple-700",
      darkBadgeText: "dark:text-purple-300",
    },
  };

  return {
    category,
    label: enCategories[category].label,
    labelHindi: hiCategories[category].label,
    description: enCategories[category].description,
    ...styleMap[category],
  };
}

/**
 * Determines outdoor safety tier based on AQI category and household vulnerability.
 */
export function getOutdoorSafety(
  category: AQICategory,
  member: MemberType
): OutdoorSafety {
  const isVulnerable =
    member === "child" || member === "elderly" || member === "asthma_sensitive";

  if (category === "good") return "safe";
  if (category === "moderate") {
    return isVulnerable ? "caution" : "safe";
  }
  if (category === "poor") {
    return isVulnerable ? "unsafe" : "caution";
  }
  return "unsafe";
}

/**
 * Deterministically determines mask protection recommendation from verified AQI.
 */
export function getRecommendedMask(
  aqi: number,
  member: MemberType,
  language: Language
): string {
  const t = getTranslations(language).family.masks;
  const isVulnerable =
    member === "child" || member === "elderly" || member === "asthma_sensitive";

  if (
    aqi > APP_CONFIG.MASK_N95_AQI_THRESHOLD ||
    (isVulnerable && aqi > AQI_THRESHOLDS.GOOD_MAX)
  ) {
    return t.n95;
  }
  return t.clothOrNone;
}

/**
 * Deterministically returns an emergency notice when AQI is very poor or severe.
 */
export function getEmergencyNotice(
  category: AQICategory,
  language: Language
): string | undefined {
  if (category === "very_poor" || category === "severe") {
    return getTranslations(language).aqi.emergencyNoticeBody;
  }
  return undefined;
}
