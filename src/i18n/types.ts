import type {
  AQICategory,
  CommuteType,
  FuelType,
  HomeType,
  MemberType,
  OutdoorSafety,
} from "@/types";

export interface Translations {
  nav: {
    brandName: string;
    brandTag: string;
    readAloud: string;
    stopReadAloud: string;
    readAloudAria: string;
    stopReadAloudAria: string;
    switchLightAria: string;
    switchDarkAria: string;
  };
  home: {
    heroBadge: string;
    heroTitle: string;
    heroDescription: string;
    loadingAnnouncement: string;
    errorTitle: string;
    tryAgain: string;
    environmentalBrief: string;
    routinesTitle: string;
    routinesSubtitle: string;
    hacksTitle: string;
    hacksSubtitle: string;
    alternativesTitle: string;
    alternativesSubtitle: string;
  };
  form: {
    ariaLabel: string;
    title: string;
    subtitle: string;
    cityLabel: string;
    cityPlaceholder: string;
    cityRequiredError: string;
    memberRequiredError: string;
    popularLabel: string;
    commuteLegend: string;
    homeLegend: string;
    fuelLegend: string;
    membersLegend: string;
    membersHint: string;
    memberIncluded: string;
    memberAdd: string;
    submitIdle: string;
    submitLoading: string;
    commuteOptions: Record<CommuteType, string>;
    homeOptions: Record<HomeType, string>;
    fuelOptions: Record<FuelType, string>;
    memberOptions: Record<MemberType, string>;
  };
  aqi: {
    ariaLabel: string;
    emergencyTitle: string;
    emergencyNoticeBody: string;
    liveTelemetry: string;
    staleTelemetryWarning: string;
    dominantPollutantLabel: string;
    dominantPollutantNote: string;
    recommendedMaskLabel: string;
    n95Title: string;
    clothMaskTitle: string;
    n95Note: string;
    clothMaskNote: string;
    pollutantMatrixTitle: string;
    feedSource: string;
    unavailable: string;
    categories: Record<AQICategory, { label: string; description: string }>;
  };
  plan: {
    actionsCountSuffix: string;
    directImpactLabel: string;
  };
  family: {
    ariaLabel: string;
    title: string;
    subtitle: string;
    maskShieldLabel: string;
    safetyLabels: Record<OutdoorSafety, string>;
    memberNames: Record<MemberType, string>;
    masks: {
      n95: string;
      clothOrNone: string;
    };
  };
  community: {
    ariaLabel: string;
    title: string;
    subtitle: string;
    tipsHeading: string;
    collectiveImpactLabel: string;
    challengeHeading: string;
    pointsUnit: string;
    dailyResetNote: string;
  };
  footer: {
    healthTitle: string;
    healthBody: string;
    privacyTitle: string;
    privacyBody: string;
    scienceTitle: string;
    scienceBody: string;
    colophon: string;
    mandatoryDisclaimer: string;
  };
}
