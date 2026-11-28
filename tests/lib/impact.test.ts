import { describe, it, expect } from "vitest";
import {
  calculateCommuteImpact,
  calculateMaskImpact,
  calculateIndoorAirImpact,
  calculateFuelImpact,
} from "@/lib/impact";

describe("impact calculations", () => {
  describe("calculateCommuteImpact", () => {
    it("computes CO2 and particulate savings for car commute", () => {
      const result = calculateCommuteImpact("car");
      expect(result).toContain("Approximately 2.5 kg CO₂ avoided");
      expect(result).toContain("particulate matter eliminated");
    });

    it("computes two-wheeler commute reduction", () => {
      const result = calculateCommuteImpact("two_wheeler");
      expect(result).toContain("Approximately 0.5 kg CO₂ avoided");
      expect(result).toContain("roadside NO₂");
    });

    it("handles public transit correctly", () => {
      const result = calculateCommuteImpact("bus_metro");
      expect(result).toContain("70% lower carbon footprint");
    });

    it("handles walk and bicycle modes", () => {
      expect(calculateCommuteImpact("walk")).toContain(
        "Zero direct tailpipe emissions"
      );
      expect(calculateCommuteImpact("bike")).toContain(
        "Zero direct tailpipe emissions"
      );
    });
  });

  describe("calculateMaskImpact", () => {
    it("calculates N95 fit exposure reduction based on ambient PM2.5", () => {
      const result = calculateMaskImpact(200);
      expect(result).toContain("85%");
      expect(result).toContain("from ~200 µg/m³ down to approximately 30 µg/m³");
    });

    it("safely handles 0 or negative PM2.5", () => {
      const result = calculateMaskImpact(-10);
      expect(result).toContain("85%");
      expect(result).toContain("from ~0 µg/m³");
    });
  });

  describe("calculateIndoorAirImpact", () => {
    it("reports HEPA room reduction", () => {
      expect(calculateIndoorAirImpact("hepa_purifier")).toContain(
        "80% to 85% reduction"
      );
    });

    it("reports wet mop reduction compared to dry sweeping", () => {
      expect(calculateIndoorAirImpact("wet_mop")).toContain(
        "50% lower airborne particulate"
      );
    });

    it("reports range hood aerosol reduction", () => {
      expect(calculateIndoorAirImpact("range_hood")).toContain(
        "65% reduction in fine cooking"
      );
    });

    it("reports weather seal infiltration reduction", () => {
      expect(calculateIndoorAirImpact("weather_seal")).toContain(
        "40% reduction in outdoor smog"
      );
    });
  });

  describe("calculateFuelImpact", () => {
    it("computes severe combustion savings for biomass and coal", () => {
      expect(calculateFuelImpact("biomass_wood")).toContain(
        "90% to 95% reduction in indoor toxic"
      );
      expect(calculateFuelImpact("coal_kerosene")).toContain("2.4 kg of daily CO₂");
    });

    it("computes gas to induction savings", () => {
      expect(calculateFuelImpact("lpg")).toContain(
        "80% reduction in indoor nitrogen dioxide"
      );
    });

    it("reports clean induction status", () => {
      expect(calculateFuelImpact("electric_induction")).toContain(
        "Zero in-kitchen combustion"
      );
    });
  });
});
