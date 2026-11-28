import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import HomePage from "@/app/page";
import { CleanAirPlan } from "@/types";

describe("HomePage Component Integration", () => {
  const mockAqi = {
    aqi: 72,
    pm25: 22,
    pm10: 45,
    no2: 20,
    o3: 30,
    so2: 4,
    co: 250,
    category: "moderate" as const,
    dominantPollutant: "PM2.5",
    cityName: "Paris, France",
    latitude: 48.85,
    longitude: 2.35,
    timestamp: new Date().toISOString(),
  };

  const mockPlan: CleanAirPlan = {
    summary: "Moderate air quality in Paris, France.",
    aqiLevel: "moderate",
    city: "Paris, France",
    dominantPollutant: "PM2.5",
    lowEmissionRoutines: [
      {
        id: "r1",
        title: "Cycle off-peak",
        description: "Ride along low-traffic streets.",
        impact: "Approximately 2.5 kg CO₂ avoided.",
        category: "commute",
      },
    ],
    indoorAirQualityHacks: [
      {
        id: "h1",
        title: "Ventilate midday",
        description: "Open windows when AQI dips.",
        impact: "Estimated 40% indoor air exchange improvement.",
        category: "ventilation",
      },
    ],
    sustainableAlternatives: [
      {
        id: "a1",
        title: "Induction cooking",
        description: "Continue zero-emission electric cooking.",
        impact: "Estimated 90% fewer indoor NO₂ emissions.",
        category: "fuel",
      },
    ],
    familyMode: [
      {
        memberType: "adult",
        safeToGoOutside: "safe",
        advice: "Safe for normal outdoor activities.",
        recommendedMask: "Cloth mask or none needed",
      },
    ],
    communityActions: [
      {
        id: "c1",
        action: "Share local AQI updates",
        collectiveImpact: "Helps neighbors plan outdoor exercise.",
      },
    ],
    cleanAirChallenge: [
      {
        id: "ch1",
        task: "Bike to work",
        impactLabel: "~2.5 kg CO₂ saved",
        points: 20,
      },
    ],
    disclaimer: "General guidance, not medical advice.",
    isFallback: false,
    generatedAt: new Date().toISOString(),
  };

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("renders page header, title, and profile form", () => {
    render(<HomePage />);
    expect(screen.getAllByText(/SmogShield/i).length).toBeGreaterThan(0);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/Breathe Easier/i);
    expect(screen.getByLabelText(/Target City or Region/i)).toBeInTheDocument();
  });

  it("handles successful submission and renders plan", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        data: {
          plan: mockPlan,
          aqiData: mockAqi,
        },
        isFallback: false,
      }),
    });

    render(<HomePage />);

    const submitBtn = screen.getByRole("button", { name: /Generate Today's Clean Air Plan/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText("Paris, France")).toBeInTheDocument();
      expect(screen.getByText("72")).toBeInTheDocument();
      expect(screen.getByText("Low-Emission Daily Routines")).toBeInTheDocument();
      expect(screen.getByText("Indoor Air Quality Hacks")).toBeInTheDocument();
      expect(screen.getByText("Sustainable Alternatives")).toBeInTheDocument();
      expect(screen.getByText("Family Mode")).toBeInTheDocument();
    });
  });

  it("displays error banner and retry option when API fails", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => ({
        success: false,
        error: "Server network timeout",
      }),
    });

    render(<HomePage />);

    const submitBtn = screen.getByRole("button", { name: /Generate Today's Clean Air Plan/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("Server network timeout");
      expect(screen.getByRole("button", { name: /Try Again/i })).toBeInTheDocument();
    });
  });
});
