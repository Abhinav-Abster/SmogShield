import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        clay: {
          light: "#eef2f9",
          surface: "#f7f9fd",
          well: "#e3e9f4",
          dark: "#151824",
          "dark-surface": "#1f2437",
          "dark-well": "#121520",
        },
        aqi: {
          good: "#10b981",
          "good-bg": "#064e3b",
          moderate: "#f59e0b",
          "moderate-bg": "#451a03",
          poor: "#f97316",
          "poor-bg": "#431407",
          veryPoor: "#ef4444",
          "veryPoor-bg": "#450a0a",
          severe: "#a855f7",
          "severe-bg": "#3b0764",
        },
      },
      fontFamily: {
        mono: [
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Monaco",
          "Consolas",
          '"Liberation Mono"',
          '"Courier New"',
          "monospace",
        ],
      },
    },
  },
  plugins: [],
};

export default config;
