# 🛡️ SmogShield

> **A GenAI-powered web assistant that empowers families and communities to navigate severe winter smog and urban air pollution through tailored low-emission routines, indoor air quality hacks, and sustainable alternatives with transparent impact estimates.**

Built with Next.js 15 (App Router), TypeScript (strict mode), Tailwind CSS, Open-Meteo Air Quality & Geocoding APIs, and Google Gemini GenAI (`@google/genai`).

---

## 📌 Problem Statement & Architecture Mapping

> _"Create a GenAI-powered assistant that helps families and communities navigate severe winter smog and urban air pollution. The application should suggest low-emission daily routines, indoor air quality hacks, and sustainable alternatives tailored to their location and lifestyle, while clearly explaining the direct impact of their choices."_

| Requirement                      | Implementation                                                                                                                                                                                                                        | Key Modules                                                                        |
| :------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :--------------------------------------------------------------------------------- |
| **Families & Communities**       | **Family Mode** merges deterministic safety classifications (`safe` / `caution` / `unsafe`) and mask specs with Gemini-personalized guidance. **Community** provides neighborhood tips and a daily-resetting **Clean Air Challenge**. | `FamilyMode.tsx`, `CommunitySection.tsx`, `useDailyChallenge.ts`, `aqiCategory.ts` |
| **Live Smog Telemetry**          | Fetches real-time **US AQI**, **PM2.5**, **PM10**, **NO₂**, **O₃**, **SO₂**, and **CO** (`µg/m³`) from Open-Meteo with runtime Zod validation, explicit handling of missing (`null`) pollutants, and stale-data (>6h) warnings.       | `src/lib/aqi.ts`, `src/lib/http.ts`, `AQIHeader.tsx`                               |
| **Personalized Guidance**        | Gemini generates tailored routines, indoor air hacks, sustainable alternatives, and member advice from a single canonical Zod schema (`GeminiPlanOutputSchema`) converted via `zodToGeminiSchema`.                                    | `src/lib/ai.ts`, `src/lib/geminiSchema.ts`, `src/prompts/`                         |
| **Deterministic Facts & Impact** | City canonicalization, AQI tiers, outdoor safety ratings, N95 recommendations, emergency alerts, and baseline scientific impact calculations are computed deterministically on the server.                                            | `src/lib/planAssembler.ts`, `src/lib/impact.ts`, `src/config/constants.ts`         |
| **Bilingual Localization**       | Strongly typed English (`en`) and Hindi (`hi`) dictionaries enforce compile-time parity across all UI components and safety labels.                                                                                                   | `src/i18n/types.ts`, `src/i18n/en.ts`, `src/i18n/hi.ts`                            |

---

## 🏗️ Architecture

```mermaid
flowchart TD
    User([User Browser]) -->|1. Submit Profile & City| Hook[useCleanAirPlan Hook + AbortController]
    Hook -->|2. POST /api/plan| APIRoute[API Route: src/app/api/plan/route.ts]

    subgraph Server Protection & Telemetry
        APIRoute -->|3. Rate Limit| RateLimiter[Bounded Sliding Window Rate Limiter]
        APIRoute -->|4. Validate & Sanitize| ZodValidator[validatePlanRequest + XSS/Injection Scrubber]
        APIRoute -->|5. Bounded 30-min Cache| ServerCache[LRU MemoryCache]
        ServerCache -.->|Cache Miss| OpenMeteo[Open-Meteo Geocoding & Air Quality APIs]
    end

    subgraph AI & Deterministic Assembly
        APIRoute -->|6. Verified Telemetry + Profile| GeminiAI[Google Gemini via @google/genai]
        GeminiAI -->|Canonical responseSchema + 1-shot retry| PlanAssembler[Deterministic Plan Assembler]
        PlanAssembler -->|Verified Tiers, Masks & Impact| Response[Discriminated PlanResponse]
        GeminiAI -.->|Missing Key / Timeout / Error| TypedErrors[Typed AppError -> Safe HTTP 4xx/5xx]
    end

    Response -->|7. Runtime Zod Validation| Hook
    TypedErrors -->|Error Alert Banner + Retry| Hook
```

### Folder Structure

```text
cleanair-companion/
├── .github/workflows/
│   └── ci.yml                       # Automated typecheck, lint, format, coverage, and build CI
├── src/
│   ├── app/
│   │   ├── api/plan/route.ts        # Server-side API route with typed errors & structured logging
│   │   ├── globals.css              # Claymorphism tokens, focus rings & reduced-motion support
│   │   ├── layout.tsx               # Root layout with SSR-safe theme initialization & skip link
│   │   └── page.tsx                 # Main application dashboard
│   ├── components/
│   │   ├── community/               # NeighborhoodTipsCard & ChallengeChecklistCard
│   │   ├── profile/                 # CitySelector subcomponent
│   │   ├── ui/                      # Reusable ErrorAlert, LoadingSpinner, SectionHeader, SelectableCard, StatusBadge
│   │   ├── AQIHeader.tsx            # AQI dial, pollutant concentrations, stale telemetry & emergency alerts
│   │   ├── CommunitySection.tsx     # Community tips & daily-resetting challenge checklist
│   │   ├── DisclaimerFooter.tsx     # Medical disclaimer, privacy & methodology notes
│   │   ├── FamilyMode.tsx           # Household vulnerability triage cards
│   │   ├── Navbar.tsx               # Bilingual toggle (EN/HI), theme switcher & Web Speech Read Aloud
│   │   ├── PlanResults.tsx          # Composed plan results view
│   │   ├── PlanSection.tsx          # Recommendation grid with Direct Impact callouts
│   │   └── ProfileForm.tsx          # Accessible household profile setup form
│   ├── config/
│   │   └── constants.ts             # Centralized domain, threshold, API, cache, and impact constants
│   ├── hooks/
│   │   ├── useCleanAirPlan.ts       # Async plan fetching with AbortController & stale-request guard
│   │   └── useDailyChallenge.ts     # Schema-validated localStorage persistence with daily reset
│   ├── i18n/
│   │   ├── en.ts / hi.ts / index.ts # Strongly typed English & Hindi translation dictionaries
│   │   └── types.ts                 # Shared Translations interface
│   ├── lib/
│   │   ├── ai.ts                    # Google Gemini client with error classification & targeted retry
│   │   ├── aqi.ts                   # Open-Meteo geocoding & telemetry client (no fabricated defaults)
│   │   ├── aqiCategory.ts           # US EPA-aligned AQI tiers, outdoor safety, mask & emergency rules
│   │   ├── cache.ts                 # Bounded LRU TTL MemoryCache
│   │   ├── errors.ts                # Typed AppError hierarchy & safe HTTP response mapper
│   │   ├── geminiSchema.ts          # Canonical Zod-to-Gemini Schema converter
│   │   ├── http.ts                  # Consolidated timeout-protected fetch + Zod validation helper
│   │   ├── impact.ts                # Deterministic scientific impact calculators
│   │   ├── logger.ts                # Structured JSON logger with secret key redaction
│   │   ├── planAssembler.ts         # Deterministic telemetry/safety/impact merger
│   │   ├── rateLimit.ts             # Bounded sliding window IP rate limiter with inactive-client eviction
│   │   └── validation.ts            # Input sanitization & Zod request validation
│   ├── prompts/
│   │   ├── systemPrompt.ts          # Gemini instructions focused on personalization & safety rules
│   │   └── userPrompt.ts            # Structured telemetry & profile payload builder
│   └── types/
│       └── index.ts                 # Canonical Zod schemas, TypeScript types & discriminated unions
└── tests/                           # Vitest + React Testing Library test suite (13 files, 88 tests)
```

---

## ⚡ Quick Start & Setup

### Prerequisites

- Node.js >= 20.0.0
- npm >= 10.0.0 (or pnpm)

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
# Required for Google Gemini GenAI plan generation
GEMINI_API_KEY=your_gemini_api_key_here

# Optional overrides
GEMINI_MODEL=gemini-2.0-flash
GEMINI_TIMEOUT_MS=60000
RATE_LIMIT_MAX_REQUESTS=20
RATE_LIMIT_WINDOW_MS=900000
```

### 3. Run Development Server & Quality Gates

```bash
npm run dev          # Start Next.js dev server at http://localhost:3000
npm run typecheck    # Strict TypeScript check (tsc --noEmit)
npm run lint         # ESLint + TypeScript ESLint + JSX A11y + SonarJS
npm run format:check # Prettier formatting check
npm run test:coverage# Vitest unit & component suite with V8 coverage
npm run build        # Production Next.js build
```

---

## 🧪 Verified Test & Coverage Results

- **Test Suite**: **13 test files, 88 tests passing** (`vitest run --coverage`)
- **Overall Coverage** across `src/lib`, `src/prompts`, `src/hooks`, `src/i18n`, `src/config`, `src/app/api`, and `src/components`:
  - **92.07% Statements / Lines**, **77.46% Branches**, **89.52% Functions**

---

## 📊 Scientific Assumptions, Units & References

- **AQI Classification (`src/config/constants.ts`, `src/lib/aqiCategory.ts`)**:
  - Uses Open-Meteo `us_aqi` mapped to US EPA AQI breakpoints (40 CFR Part 58 Appendix G): `0–50` Good, `51–100` Moderate, `101–150` Poor (Sensitive Groups), `151–200` Very Poor (Unhealthy), and `201+` Severe (combining EPA Very Unhealthy `201–300` and Hazardous `301+` into one emergency tier for acute intervention).
  - Open-Meteo reports `pm2_5`, `pm10`, `nitrogen_dioxide`, `ozone`, `sulphur_dioxide`, and `carbon_monoxide` concentrations in **`µg/m³`**. Missing secondary measurements are explicitly surfaced as `N/A` rather than defaulted.
- **Impact Estimates (`src/lib/impact.ts`)**:
  - **Commute Shift**: Based on IPCC passenger car (~170 g CO₂/km) vs. electric rail/metro (~45 g CO₂/passenger-km) over an illustrative 20 km round-trip (~2.5 kg CO₂/day).
  - **N95 / FFP2 Mask**: NIOSH / EN149 specifies >= 95% laboratory filtration at 0.3 µm; estimates use an illustrative 85% effective real-world exposure reduction factor accounting for typical facial fit.
  - **Indoor Interventions**: Illustrative reductions (~50% dust resuspension via wet mopping, ~65% cooking aerosol reduction via exterior-vented range hood, ~80–85% indoor PM2.5 reduction via HEPA filtration) are intended as approximate educational guidance, not site-specific clinical measurements.

---

## ⚠️ Known Limitations

1. **In-Memory Server State**: Both `MemoryCache` (Open-Meteo responses) and `RateLimiter` (per-IP request counts) live in process memory. In multi-instance or serverless deployments, cache hits and rate limits are per-instance and reset on cold starts.
2. **External API Dependency**: Plan generation requires an active `GEMINI_API_KEY` and reachable Open-Meteo / Gemini APIs. Errors (missing key, invalid city, network failure, or `504 DEADLINE_EXCEEDED`) are explicitly displayed in the UI rather than masked by synthetic fallback plans.
3. **Telemetry Coverage & Staleness**: Open-Meteo combines regional atmospheric models and monitoring stations; some pollutants may be `null` depending on region, and timestamps older than 6 hours trigger a stale-data notice.
4. **Client-Side Challenge Persistence**: Daily Clean Air Challenge completions are stored in browser `localStorage` and reset automatically by local calendar date (`YYYY-MM-DD`). Clearing browser storage clears challenge history.
5. **Client IP Detection**: `x-forwarded-for` / `x-real-ip` headers rely on trusted reverse-proxy configuration in production.

---

## 📜 License

MIT License.
