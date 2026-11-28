import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/**/*.test.{ts,tsx}"],
    coverage: {
      provider: "v8",
      reporter: ["text", "json", "html"],
      include: [
        "src/lib/**/*.ts",
        "src/prompts/**/*.ts",
        "src/hooks/**/*.ts",
        "src/i18n/**/*.ts",
        "src/config/**/*.ts",
        "src/app/api/**/*.ts",
        "src/components/**/*.{ts,tsx}",
      ],
      exclude: ["src/i18n/types.ts"],
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
