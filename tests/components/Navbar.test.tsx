import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { it, expect, vi } from "vitest";
import { Navbar } from "@/components/Navbar";

it("requests Hindi and reflects the active language accessibly", async () => {
  const user = userEvent.setup();
  const onLanguageChange = vi.fn();
  const { rerender } = render(
    <Navbar language="en" onLanguageChange={onLanguageChange} />
  );
  const hindi = screen.getByRole("button", { name: "हिन्दी में बदलें" });

  await user.click(hindi);
  expect(onLanguageChange).toHaveBeenCalledWith("hi");

  rerender(<Navbar language="hi" onLanguageChange={onLanguageChange} />);
  expect(hindi).toHaveAttribute("aria-pressed", "true");
});
