import { createRequire } from "node:module";
import tseslint from "typescript-eslint";
import sonarjs from "eslint-plugin-sonarjs";
import prettierConfig from "eslint-config-prettier";

const require = createRequire(import.meta.url);
const nextRequire = createRequire(require.resolve("eslint-config-next"));

const nextPlugin = nextRequire("@next/eslint-plugin-next");
const reactPlugin = nextRequire("eslint-plugin-react");
const reactHooksPlugin = nextRequire("eslint-plugin-react-hooks");
const jsxA11yPlugin = nextRequire("eslint-plugin-jsx-a11y");

const eslintConfig = [
  {
    ignores: [
      ".next/**",
      "node_modules/**",
      "coverage/**",
      ".agents/**",
      "next-env.d.ts",
      "postcss.config.js",
    ],
  },
  reactPlugin.configs.flat.recommended,
  reactPlugin.configs.flat["jsx-runtime"],
  reactHooksPlugin.configs["recommended-latest"],
  jsxA11yPlugin.flatConfigs.recommended,
  nextPlugin.flatConfig.coreWebVitals,
  ...tseslint.configs.recommended,
  sonarjs.configs.recommended,
  {
    settings: {
      react: {
        version: "detect",
      },
    },
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      "react/prop-types": "off",
      "sonarjs/cognitive-complexity": ["warn", 15],
      "sonarjs/no-duplicate-string": ["warn", { threshold: 4 }],
    },
  },
  {
    files: ["tests/**/*.{ts,tsx}"],
    rules: {
      "sonarjs/no-duplicate-string": "off",
      "sonarjs/no-hardcoded-ip": "off",
    },
  },
  prettierConfig,
];

export default eslintConfig;
