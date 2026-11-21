import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { AQIHeader } from "@/components/AQIHeader";
import { PlanSection } from "@/components/PlanSection";
import { FamilyMode } from "@/components/FamilyMode";
import { CommunitySection } from "@/components/CommunitySection";
import { AQIData, CleanAirPlan } from "@/types";
import { generateFallbackPlan } from "@/lib/fallback";
import { Bike } from "lucide-react";

describe("Plan Rendering Components", () => {
  const mockAqi: AQIData = {
    aqi: 220,
    pm25: 140,
    pm10: 210,
    no2: 65,
    o3: 40,
    so2: 12,
    co: 450,
    category: "severe",
    dominantPollutant: "PM2.5",
    cityName: "New Delhi, India",
    latitude: 28.61,
    longitude: 77.23,
    timestamp: new Date().toISOString(),
  };

  const samplePlan: CleanAirPlan = generateFallbackPlan(
    {
      city: "New Delhi",
      commuteType: "car",
      homeType: "apartment",
      fuelType: "lpg",
      householdMembers: ["child", "adult", "elderly", "asthma_sensitive"],
      language: "en",
    },
    mockAqi
  );

  it("renders AQIHeader with numeric AQI, text label, and emergency notice", () => {
    render(
      <AQIHeader
        aqiData={mockAqi}
        language="en"
        emergencyNotice="Emergency medical warning"
        isFallback={false}
      />
    );

    expect(screen.getByText("220")).toBeInTheDocument();
    expect(screen.getByText(/Severe \(Hazardous\)/i)).toBeInTheDocument();
    expect(screen.getByText("New Delhi, India")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Emergency medical warning");
  });

  it("renders PlanSection with mandatory Direct Impact lines", () => {
    render(
      <PlanSection
        title="Low-Emission Daily Routines"
        subtitle="Optimized daily actions"
        items={samplePlan.lowEmissionRoutines}
        icon={<Bike data-testid="routine-icon" />}
        language="en"
      />
    );

    expect(screen.getByText("Low-Emission Daily Routines")).toBeInTheDocument();
    const impactElements = screen.getAllByText(/Direct Impact:/i);
    expect(impactElements.length).toBe(samplePlan.lowEmissionRoutines.length);
  });

  it("renders Family Mode with 'Safe to go outside?' indicator and mask shield", () => {
    render(
      <FamilyMode
        familyAdvice={samplePlan.familyMode}
        language="en"
      />
    );

    expect(screen.getByText("Family Mode")).toBeInTheDocument();
    expect(screen.getByText(/Children & Youth/i)).toBeInTheDocument();
    expect(screen.getByText(/Persons with Asthma/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Unsafe: Remain Indoors/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Mask Shield:/i).length).toBe(4);
  });

  it("renders Community section with challenge items", () => {
    render(
      <CommunitySection
        communityActions={samplePlan.communityActions}
        cleanAirChallenge={samplePlan.cleanAirChallenge}
        language="en"
      />
    );

    expect(screen.getByText(/Community & Clean Air Challenge/i)).toBeInTheDocument();
    expect(screen.getByText(/Neighborhood Action Tips/i)).toBeInTheDocument();
    expect(screen.getByText(/Daily Clean Air Challenge/i)).toBeInTheDocument();
  });
});
