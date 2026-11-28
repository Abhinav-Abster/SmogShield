import "@testing-library/jest-dom";
import { vi } from "vitest";

// Mock matchMedia for tests
Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// Mock SpeechSynthesis for accessibility read-aloud tests
Object.defineProperty(window, "speechSynthesis", {
  writable: true,
  value: {
    speak: vi.fn(),
    cancel: vi.fn(),
    pause: vi.fn(),
    resume: vi.fn(),
    getVoices: vi.fn().mockReturnValue([]),
    speaking: false,
    pending: false,
    paused: false,
  },
});

// Mock SpeechSynthesisUtterance
(global as unknown as { SpeechSynthesisUtterance: unknown }).SpeechSynthesisUtterance =
  class {
    text: string;
    lang: string = "en";
    constructor(text: string) {
      this.text = text;
    }
  };
