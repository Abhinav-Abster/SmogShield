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
        cream: {
          50: "#faf8f5",
          100: "#f5f0e8",
          200: "#eae0d0",
          300: "#dccdb4",
          400: "#c7b192",
          500: "#af9374",
        },
        sage: {
          50: "#f3f7f4",
          100: "#e3eee6",
          200: "#c8ded0",
          500: "#49795d",
          600: "#366047",
          700: "#2d4e3a",
          800: "#273f31",
          900: "#22352a",
        },
        aqi: {
          good: "#15803d",
          "good-bg": "#dcfce7",
          moderate: "#b45309",
          "moderate-bg": "#fef3c7",
          poor: "#c2410c",
          "poor-bg": "#ffedd5",
          veryPoor: "#b91c1c",
          "veryPoor-bg": "#fee2e2",
          severe: "#6b21a8",
          "severe-bg": "#f3e8ff",
        },
      },
      borderRadius: {
        "3xl": "1.75rem",
        "4xl": "2.25rem",
      },
      boxShadow: {
        soft: "0 4px 20px -2px rgba(44, 39, 36, 0.06), 0 2px 6px -1px rgba(44, 39, 36, 0.04)",
        elevated: "0 12px 32px -4px rgba(44, 39, 36, 0.1), 0 4px 12px -2px rgba(44, 39, 36, 0.05)",
      },
    },
  },
  plugins: [],
};

export default config;
