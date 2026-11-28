import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Bike } from "lucide-react";
import { AQIHeader } from "@/components/AQIHeader";
import { CommunitySection } from "@/components/CommunitySection";
import { FamilyMode } from "@/components/FamilyMode";
import { PlanSection } from "@/components/PlanSection";
import type { AQIData, CleanAirPlan } from "@/types";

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
    isStale: false,
  };

  const samplePlan: CleanAirPlan = {
    summary: "Severe air quality in New Delhi, India.",
    aqiLevel: "severe",
    city: "New Delhi, India",
    dominantPollutant: "PM2.5",
    lowEmissionRoutines: [
      {
        id: "r1",
        title: "Avoid peak smog commute",
        description: "Shift travel outside 7-10 AM.",
        impact: "Approximately 40% less roadside PM2.5 inhalation.",
        category: "commute",
      },
    ],
    indoorAirQualityHacks: [
      {
        id: "h1",
        title: "Seal window gaps",
        description: "Use draft stoppers on doors and windows.",
        impact: "Estimated 60% reduction in outdoor smog infiltration.",
        category: "sealing",
      },
    ],
    sustainableAlternatives: [
      {
        id: "a1",
        title: "Use electric induction",
        description: "Minimize indoor combustion.",
        impact: "Estimated 90% lower indoor particulate spikes.",
        category: "fuel",
      },
    ],
    familyMode: [
      {
        memberType: "child",
        safeToGoOutside: "unsafe",
        advice: "Keep children indoors.",
        recommendedMask: "Certified N95 / FFP2",
      },
      {
        memberType: "adult",
        safeToGoOutside: "unsafe",
        advice: "Avoid outdoor exertion.",
        recommendedMask: "Certified N95 / FFP2",
      },
      {
        memberType: "elderly",
        safeToGoOutside: "unsafe",
        advice: "Stay indoors with filtered air.",
        recommendedMask: "Certified N95 / FFP2",
      },
      {
        memberType: "asthma_sensitive",
        safeToGoOutside: "unsafe",
        advice: "Keep rescue inhaler nearby and remain indoors.",
        recommendedMask: "Certified N95 / FFP2",
      },
    ],
    communityActions: [
      {
        id: "c1",
        action: "Report open waste burning",
        collectiveImpact: "Prevents toxic local PM2.5 plumes.",
      },
    ],
    cleanAirChallenge: [
      {
        id: "daily-challenge-1",
        task: "Run HEPA purifier",
        impactLabel: "~85% indoor PM2.5 drop",
        points: 25,
      },
    ],
    emergencyNotice: "Emergency medical warning",
    disclaimer: "General guidance, not medical advice.",
    generatedAt: new Date().toISOString(),
  };

  it("renders AQIHeader with numeric AQI, text label, and emergency notice", () => {
    render(
      <AQIHeader
        aqiData={mockAqi}
        language="en"
        emergencyNotice="Emergency medical warning"
      />
    );

    expect(screen.getByText("220")).toBeInTheDocument();
    expect(screen.getByText(/Severe \(Hazardous\)/i)).toBeInTheDocument();
    expect(screen.getByText("New Delhi, India")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Emergency medical warning");
  });

  it("renders N/A for missing secondary pollutants and displays stale warning when stale", () => {
    render(
      <AQIHeader
        aqiData={{
          ...mockAqi,
          so2: null,
          co: null,
          isStale: true,
        }}
        language="en"
      />
    );

    expect(screen.getAllByText("N/A")).toHaveLength(2);
    expect(screen.getByText(/Telemetry is older than 6 hours/i)).toBeInTheDocument();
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
    expect(impactElements).toHaveLength(samplePlan.lowEmissionRoutines.length);
  });

  it("renders Family Mode with 'Safe to go outside?' indicator and mask shield", () => {
    render(<FamilyMode familyAdvice={samplePlan.familyMode} language="en" />);

    expect(screen.getByText("Family Mode")).toBeInTheDocument();
    expect(screen.getByText(/Children & Youth/i)).toBeInTheDocument();
    expect(screen.getByText(/Persons with Asthma/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Unsafe: Remain Indoors/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Mask Shield:/i)).toHaveLength(4);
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
