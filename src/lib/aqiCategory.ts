import { AQICategory, MemberType, OutdoorSafety } from "@/types";

/**
 * Standard US AQI numerical thresholds.
 */
export const AQI_THRESHOLDS = {
  GOOD_MAX: 50,
  MODERATE_MAX: 100,
  POOR_MAX: 150,
  VERY_POOR_MAX: 200,
  SEVERE_MIN: 201,
} as const;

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
 * Categorizes a numeric AQI score into standardized tiers.
 * 
 * @param aqi - Numerical Air Quality Index value (US standard).
 * @returns Standardized AQICategory ('good' | 'moderate' | 'poor' | 'very_poor' | 'severe').
 */
export function getAQICategory(aqi: number): AQICategory {
  if (aqi <= AQI_THRESHOLDS.GOOD_MAX) return "good";
  if (aqi <= AQI_THRESHOLDS.MODERATE_MAX) return "moderate";
  if (aqi <= AQI_THRESHOLDS.POOR_MAX) return "poor";
  if (aqi <= AQI_THRESHOLDS.VERY_POOR_MAX) return "very_poor";
  return "severe";
}

/**
 * Returns human-readable metadata, accessible styling, and icons for an AQI category.
 * Contrast ratios meet WCAG 2.1 AA (at least 4.5:1 text-to-background).
 * 
 * @param category - Standardized AQI category.
 * @returns Metadata including bilingual labels, accessible badges, and descriptions.
 */
export function getAQIMetadata(category: AQICategory): AQIMetadata {
  const metadataMap: Record<AQICategory, AQIMetadata> = {
    good: {
      category: "good",
      label: "Good",
      labelHindi: "अच्छा",
      iconName: "Smile",
      badgeBg: "bg-emerald-100 text-emerald-900 border-emerald-300",
      badgeText: "text-emerald-800",
      darkBadgeBg: "dark:bg-emerald-950 dark:text-emerald-200 dark:border-emerald-700",
      darkBadgeText: "dark:text-emerald-300",
      description: "Air quality is considered satisfactory, and air pollution poses little or no risk.",
    },
    moderate: {
      category: "moderate",
      label: "Moderate",
      labelHindi: "मध्यम",
      iconName: "AlertCircle",
      badgeBg: "bg-amber-100 text-amber-950 border-amber-300",
      badgeText: "text-amber-900",
      darkBadgeBg: "dark:bg-amber-950 dark:text-amber-200 dark:border-amber-700",
      darkBadgeText: "dark:text-amber-300",
      description: "Air quality is acceptable. Unusually sensitive individuals may experience mild irritation.",
    },
    poor: {
      category: "poor",
      label: "Poor (Sensitive Groups)",
      labelHindi: "खराब",
      iconName: "ShieldAlert",
      badgeBg: "bg-orange-100 text-orange-950 border-orange-300",
      badgeText: "text-orange-900",
      darkBadgeBg: "dark:bg-orange-950 dark:text-orange-200 dark:border-orange-700",
      darkBadgeText: "dark:text-orange-300",
      description: "Members of sensitive groups may experience health effects. General public less likely affected.",
    },
    very_poor: {
      category: "very_poor",
      label: "Very Poor (Unhealthy)",
      labelHindi: "बहुत खराब",
      iconName: "AlertTriangle",
      badgeBg: "bg-red-100 text-red-950 border-red-300",
      badgeText: "text-red-900",
      darkBadgeBg: "dark:bg-red-950 dark:text-red-200 dark:border-red-700",
      darkBadgeText: "dark:text-red-300",
      description: "Everyone may begin to experience health effects; members of sensitive groups may experience more serious effects.",
    },
    severe: {
      category: "severe",
      label: "Severe (Hazardous)",
      labelHindi: "गंभीर",
      iconName: "Skull",
      badgeBg: "bg-purple-100 text-purple-950 border-purple-300",
      badgeText: "text-purple-900",
      darkBadgeBg: "dark:bg-purple-950 dark:text-purple-200 dark:border-purple-700",
      darkBadgeText: "dark:text-purple-300",
      description: "Health warning of emergency conditions. The entire population is likely to be affected.",
    },
  };

  return metadataMap[category];
}

/**
 * Determines outdoor safety tier based on AQI category and vulnerability of household member.
 * 
 * @param category - Standardized AQI tier.
 * @param member - Specific member classification.
 * @returns 'safe' | 'caution' | 'unsafe'.
 */
export function getOutdoorSafety(
  category: AQICategory,
  member: MemberType
): OutdoorSafety {
  const isVulnerable = member === "child" || member === "elderly" || member === "asthma_sensitive";

  if (category === "good") return "safe";
  if (category === "moderate") {
    return isVulnerable ? "caution" : "safe";
  }
  if (category === "poor") {
    return isVulnerable ? "unsafe" : "caution";
  }
  // very_poor and severe are unsafe for everyone or vulnerable
  return "unsafe";
}
