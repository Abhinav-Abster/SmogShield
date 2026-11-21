import { describe, it, expect } from "vitest";
import {
  getAQICategory,
  getAQIMetadata,
  getOutdoorSafety,
  AQI_THRESHOLDS,
} from "@/lib/aqiCategory";

describe("aqiCategory", () => {
  describe("getAQICategory boundaries", () => {
    it("classifies 0 as good", () => {
      expect(getAQICategory(0)).toBe("good");
    });

    it("classifies threshold 50 as good", () => {
      expect(getAQICategory(AQI_THRESHOLDS.GOOD_MAX)).toBe("good");
    });

    it("classifies 51 as moderate", () => {
      expect(getAQICategory(51)).toBe("moderate");
    });

    it("classifies threshold 100 as moderate", () => {
      expect(getAQICategory(AQI_THRESHOLDS.MODERATE_MAX)).toBe("moderate");
    });

    it("classifies 101 as poor", () => {
      expect(getAQICategory(101)).toBe("poor");
    });

    it("classifies threshold 150 as poor", () => {
      expect(getAQICategory(AQI_THRESHOLDS.POOR_MAX)).toBe("poor");
    });

    it("classifies 151 as very_poor", () => {
      expect(getAQICategory(151)).toBe("very_poor");
    });

    it("classifies threshold 200 as very_poor", () => {
      expect(getAQICategory(AQI_THRESHOLDS.VERY_POOR_MAX)).toBe("very_poor");
    });

    it("classifies 201 and beyond as severe", () => {
      expect(getAQICategory(201)).toBe("severe");
      expect(getAQICategory(450)).toBe("severe");
    });
  });

  describe("getAQIMetadata", () => {
    it("returns metadata with WCAG accessible badges for every category", () => {
      const categories = ["good", "moderate", "poor", "very_poor", "severe"] as const;
      for (const cat of categories) {
        const meta = getAQIMetadata(cat);
        expect(meta.category).toBe(cat);
        expect(meta.label).toBeDefined();
        expect(meta.labelHindi).toBeDefined();
        expect(meta.badgeBg).toBeDefined();
        expect(meta.iconName).toBeDefined();
        expect(meta.description).toBeDefined();
      }
    });
  });

  describe("getOutdoorSafety", () => {
    it("allows everyone outside during good AQI", () => {
      expect(getOutdoorSafety("good", "adult")).toBe("safe");
      expect(getOutdoorSafety("good", "child")).toBe("safe");
      expect(getOutdoorSafety("good", "elderly")).toBe("safe");
      expect(getOutdoorSafety("good", "asthma_sensitive")).toBe("safe");
    });

    it("gives caution to sensitive members during moderate AQI", () => {
      expect(getOutdoorSafety("moderate", "adult")).toBe("safe");
      expect(getOutdoorSafety("moderate", "child")).toBe("caution");
      expect(getOutdoorSafety("moderate", "elderly")).toBe("caution");
      expect(getOutdoorSafety("moderate", "asthma_sensitive")).toBe("caution");
    });

    it("marks unsafe for sensitive groups during poor AQI", () => {
      expect(getOutdoorSafety("poor", "child")).toBe("unsafe");
      expect(getOutdoorSafety("poor", "asthma_sensitive")).toBe("unsafe");
      expect(getOutdoorSafety("poor", "adult")).toBe("caution");
    });

    it("marks unsafe for all individuals in very_poor or severe AQI", () => {
      expect(getOutdoorSafety("very_poor", "adult")).toBe("unsafe");
      expect(getOutdoorSafety("very_poor", "child")).toBe("unsafe");
      expect(getOutdoorSafety("severe", "adult")).toBe("unsafe");
      expect(getOutdoorSafety("severe", "elderly")).toBe("unsafe");
    });
  });
});
