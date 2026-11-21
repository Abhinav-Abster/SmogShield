import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ProfileForm } from "@/components/ProfileForm";

describe("ProfileForm Component", () => {
  it("renders all form elements with accessible labels", () => {
    const handleSubmit = vi.fn();
    render(
      <ProfileForm
        language="en"
        onSubmit={handleSubmit}
        isLoading={false}
      />
    );

    expect(screen.getByLabelText(/Target City or Region/i)).toBeInTheDocument();
    expect(screen.getByText(/Primary Daily Commute Mode/i)).toBeInTheDocument();
    expect(screen.getByText(/Dwelling Type/i)).toBeInTheDocument();
    expect(screen.getByText(/Cooking & Domestic Fuel/i)).toBeInTheDocument();
    expect(screen.getByText(/Household Members \(Family Mode\)/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Generate Today's Clean Air Plan/i })).toBeInTheDocument();
  });

  it("submits valid profile data when filled and submitted", () => {
    const handleSubmit = vi.fn();
    render(
      <ProfileForm
        language="en"
        onSubmit={handleSubmit}
        isLoading={false}
      />
    );

    const cityInput = screen.getByLabelText(/Target City or Region/i);
    fireEvent.change(cityInput, { target: { value: "London" } });

    const submitBtn = screen.getByRole("button", { name: /Generate Today's Clean Air Plan/i });
    fireEvent.click(submitBtn);

    expect(handleSubmit).toHaveBeenCalledTimes(1);
    expect(handleSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        city: "London",
        commuteType: "bus_metro",
        homeType: "apartment",
        fuelType: "lpg",
        language: "en",
      })
    );
  });

  it("shows validation error when city is empty", () => {
    const handleSubmit = vi.fn();
    render(
      <ProfileForm
        language="en"
        onSubmit={handleSubmit}
        isLoading={false}
      />
    );

    const cityInput = screen.getByLabelText(/Target City or Region/i);
    fireEvent.change(cityInput, { target: { value: "   " } });

    const form = screen.getByRole("form");
    fireEvent.submit(form);

    expect(handleSubmit).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent(/Please enter a city name/i);
  });

  it("updates city input when a popular city chip is clicked", () => {
    const handleSubmit = vi.fn();
    render(
      <ProfileForm
        language="en"
        onSubmit={handleSubmit}
        isLoading={false}
      />
    );

    const beijingChip = screen.getByRole("button", { name: "Beijing" });
    fireEvent.click(beijingChip);

    const cityInput = screen.getByLabelText(/Target City or Region/i) as HTMLInputElement;
    expect(cityInput.value).toBe("Beijing");
  });
});
