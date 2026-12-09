# Progress Log - plan-with-me

## Step 1 - Project Scaffold
- **Built:** Initialized Next.js (App Router, TypeScript strict mode, Tailwind CSS, ESLint, `src/` directory) named `plan-with-me`. Installed `framer-motion` and `zod` (using plain `fetch` for the Gemini REST API). Created the required `src/` and `docs/` folder layout, `.env.example` (`GEMINI_API_KEY`, `GEMINI_MODEL`), and replaced the default starter page/layout/styles with a minimal blank page.
- **Files created/changed:** `package.json`, `package-lock.json`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `.gitignore`, `.env.example`, `AGENTS.md`, `README.md`, `src/app/page.tsx`, `src/app/layout.tsx`, `src/app/globals.css`, `docs/PROGRESS.md`, and directories `src/components/`, `src/lib/agents/`, `src/lib/llm/`, `src/lib/validators/`, `src/lib/schemas/`, `src/lib/orchestrator/`.
- **Verification (Part A):** `npx tsc --noEmit` passed; `npm run lint` passed; `npm run build` passed; dev server started on port 3099 and served `/` with HTTP 200.
- **Regression (Part B):** Confirmed `PROMPT.txt` and `docs/PROGRESS.md` exist.

## Step 2 - Data Contracts
- **Built:** Created strict Zod schemas and inferred TypeScript types in `src/lib/schemas/` for `EventInput`, `Task`/`TaskPlan`, `Schedule`, `Budget`, `Checklist`, `Plan`, `Critique`/`CritiqueIssue`, and `AgentEvent` (discriminated union).
- **Files created/changed:** `src/lib/schemas/event-input.ts`, `src/lib/schemas/task-plan.ts`, `src/lib/schemas/plan.ts`, `src/lib/schemas/critique.ts`, `src/lib/schemas/agent-event.ts`, `src/lib/schemas/index.ts`, `docs/PROGRESS.md`.
- **Verification (Part A):** `npx tsc --noEmit` passed; throwaway schema test script verified rejection of past dates, negative budgets, and zero guests, and acceptance of valid `EventInput`, `Plan`, `Critique`, and `AgentEvent` payloads (`ALL_SCHEMA_CHECKS_PASSED`), then deleted.
- **Regression (Part B):** `npm run lint`, `npm run build`, and dev server (`HTTP 200` on `/`) all passed.

## Step 3 - LLM Adapter
- **Built:** Created server-side Gemini REST adapter in `src/lib/llm/` (`errors.ts`, `gemini.ts`, `index.ts`). Supports `GEMINI_API_KEY` and `GEMINI_MODEL` (default `gemini-3.5-flash-lite`), `responseMimeType: "application/json"`, markdown code-fence stripping, up to 2 validation/JSON self-correction retries, request timeout (`AbortController`), and typed `LLMError` codes (`missing_key`, `network_error`, `rate_limit`, `timeout`, `invalid_output`, `api_error`). Configured `.env.local` (git-ignored).
- **Files created/changed:** `src/lib/llm/errors.ts`, `src/lib/llm/gemini.ts`, `src/lib/llm/index.ts`, `.env.local` (git-ignored), `docs/PROGRESS.md`.
- **Verification (Part A):** Missing-key check passed (`MISSING_KEY_PATH_OK`); live Gemini API call with trivial Zod schema returned validated object (`LIVE_GEMINI_OK {"status":"ok","sum":5}`).
- **Regression (Part B):** `npx tsc --noEmit`, `npm run lint`, and `npm run build` all passed; Steps 1–2 files intact.

## Step 4 - Deterministic Validators
- **Built:** Implemented pure deterministic validators in `src/lib/validators/` (`budget.ts`, `schedule.ts`, `checklist.ts`, `cross-checks.ts`, `index.ts`) returning `CritiqueIssue[]` plus a combined `validatePlan` runner with `ValidatorCheck[]` summaries.
- **Files created/changed:** `src/lib/validators/budget.ts`, `src/lib/validators/schedule.ts`, `src/lib/validators/checklist.ts`, `src/lib/validators/cross-checks.ts`, `src/lib/validators/index.ts`, `docs/PROGRESS.md`.
- **Verification (Part A):** Programmatic validator test suite confirmed schedule overlap, bad budget sum, and uncovered checklist slot are caught, and a valid plan yields zero issues (`ALL_VALIDATOR_CHECKS_PASSED`), then deleted.
- **Regression (Part B):** `npx tsc --noEmit`, `npm run lint`, and `npm run build` all passed; Steps 1–3 intact.

## Step 5 - Agent Prompts and Runners
- **Built:** Implemented Mastermind, Workhorse, and Devil's Advocate system prompts and typed runners in `src/lib/agents/` (`mastermind.ts`, `workhorse.ts`, `devils-advocate.ts`, `index.ts`). Added transient 429/500/502/503/504 backoff retry in `src/lib/llm/gemini.ts` after hitting a transient 503 during live verification.
- **Files created/changed:** `src/lib/agents/mastermind.ts`, `src/lib/agents/workhorse.ts`, `src/lib/agents/devils-advocate.ts`, `src/lib/agents/index.ts`, `src/lib/llm/gemini.ts`, `docs/PROGRESS.md`.
- **Verification (Part A):** Live end-to-end agent test against Gemini passed (`MASTERMIND_OK tasks=4`, `WORKHORSE_OK schedule=6 budget=4 checklist=5`, `DEVILS_ADVOCATE_OK verdict=revise issues=4`), then deleted.
- **Regression (Part B):** `npx tsc --noEmit`, `npm run lint`, and `npm run build` all passed; Steps 1–4 intact.

## Step 6 - Orchestrator Loop
- **Built:** Implemented `runPlanningLoop` in `src/lib/orchestrator/` (`run-planning.ts`, `index.ts`). Coordinates Mastermind -> Workhorse -> Deterministic Validators -> Devil's Advocate with up to 3 revision rounds (`DEFAULT_MAX_REVISION_ROUNDS = 3`), a 50s default time budget (`DEFAULT_TIME_BUDGET_MS = 50_000`), `AbortSignal` support, live `AgentEvent` callbacks, and `FinalResult` with unresolved issue flagging when cap or time budget is reached.
- **Files created/changed:** `src/lib/orchestrator/run-planning.ts`, `src/lib/orchestrator/index.ts`, `docs/PROGRESS.md`.
- **Verification (Part A):** Live orchestrator test ran 3 rounds (initial + 2 revisions, `maxRevisionRounds: 2`), emitted 27 ordered `AgentEvent`s from `run_started` through `revision_started` to `final_plan`, respected the round cap, and flagged `unresolved=1` (`ORCHESTRATOR_OK rounds=3 events=27 passed=false unresolved=1`), then deleted.
- **Regression (Part B):** `npx tsc --noEmit`, `npm run lint`, and `npm run build` all passed; Steps 1–5 intact.

## Step 7 - API Route (Streaming)
- **Built:** Implemented `POST /api/plan` in `src/app/api/plan/route.ts` with Zod validation (`400` on invalid input), `maxDuration = 60` (exceeding the 50s orchestrator budget), live SSE streaming of `AgentEvent`s, client disconnect handling via `AbortController`, clean stream closure, and sanitized error events with no stack traces or secrets.
- **Files created/changed:** `src/app/api/plan/route.ts`, `docs/PROGRESS.md`.
- **Verification (Part A):** Live dev server test confirmed `400` rejection on past date (`date: Date cannot be in the past`), live incremental SSE stream of 27 events ending with `final_plan`, and clean `error` SSE event without secrets/stack traces when overriding `GEMINI_API_KEY` with an invalid key.
- **Regression (Part B):** `npx tsc --noEmit`, `npm run lint`, and `npm run build` all passed; `/` returned `HTTP 200`; Steps 1–6 intact.

## Step 8 - Design System and App Shell
- **Built:** Established dark-theme design tokens, `next/font` typography (`Space Grotesk`, `Plus Jakarta Sans`, `JetBrains Mono`), reduced-motion-safe ambient background, shared motion config (`src/components/ui/motion.ts`) + `AGENT_IDENTITY` tokens, reusable primitives (`Button`, `Input`, `Card`, `Badge`, `IconWrapper`, `AnimatedNumber`), minimal `AppShell` header, and a 3D glossy vector SVG logo (`src/components/Logo.tsx`, `public/logo.svg`) with matching favicons (`src/app/icon.svg`, `src/app/favicon.ico`, `src/app/apple-icon.png`).
- **Files created/changed:** `src/app/globals.css`, `src/app/layout.tsx`, `src/app/page.tsx`, `public/logo.svg`, `src/app/icon.svg`, `src/app/favicon.ico`, `src/app/apple-icon.png`, `src/components/Logo.tsx`, `src/components/AppShell.tsx`, `src/components/ui/motion.ts`, `src/components/ui/Button.tsx`, `src/components/ui/Input.tsx`, `src/components/ui/Card.tsx`, `src/components/ui/Badge.tsx`, `src/components/ui/IconWrapper.tsx`, `src/components/ui/AnimatedNumber.tsx`, `src/components/ui/index.ts`, `docs/PROGRESS.md`.
- **Verification (Part A):** Dev server served `/`, `/logo.svg`, `/icon.svg`, `/favicon.ico`, and `/apple-icon.png` with HTTP 200 and rendered the `plan-with-me` wordmark (`HAS_WORDMARK=True`).
- **Regression (Part B):** `npx tsc --noEmit`, `npm run lint`, `npm run build`, and `POST /api/plan` validation (`API400=400`) all passed; Steps 1–7 intact.

## Step 9 - Input Experience
- **Built:** Implemented `EventInputForm` (`src/components/EventInputForm.tsx`) and `PlannerWorkspace` (`src/components/PlannerWorkspace.tsx`) wired into `src/app/page.tsx`. Includes empty initial fields (no prefilled demo values), quick-select event-type chips, past-date-blocking date input, live-formatted budget input with locale-detected currency selector (`useSyncExternalStore`), guest stepper with direct typing, live `EventInputSchema` validation with animated inline errors, disabled submit until valid, and compact summary transition on submit.
- **Files created/changed:** `src/components/EventInputForm.tsx`, `src/components/PlannerWorkspace.tsx`, `src/app/page.tsx`, `docs/PROGRESS.md`.
- **Verification (Part A):** `npx tsc --noEmit`, `npm run lint`, and `npm run build` passed; dev server rendered all 4 form inputs, currency selector, and submit button (`HAS_FIELDS=True`).
- **Regression (Part B):** `POST /api/plan` validation (`API400=400`) and Steps 1–8 intact.

## Step 10 - Live Agent Stage
- **Built:** Implemented `usePlanRun` streaming SSE hook (`src/components/usePlanRun.ts`), `AgentStage` live visualizer (`src/components/AgentStage.tsx`), and integrated both into `PlannerWorkspace` (`src/components/PlannerWorkspace.tsx`). Features 3 connected agent nodes with identity colors/pulsing states, animated forward & return work-pass indicators, round badge, live validator check pills, animated Devil's Advocate issue chips that resolve across rounds, compact `aria-live="polite"` activity feed, and stop/retry controls.
- **Files created/changed:** `src/components/usePlanRun.ts`, `src/components/AgentStage.tsx`, `src/components/PlannerWorkspace.tsx`, `docs/PROGRESS.md`.
- **Verification (Part A):** `npx tsc --noEmit`, `npm run lint`, and `npm run build` passed; live dev server served `/` (`HOME_HTTP=200`) and streamed a full `/api/plan` run to `final_plan` (`SSE_FINAL=True`). (Interactive browser subagent was stopped per user takeover; no screenshots taken.)
- **Regression (Part B):** Steps 1–9 intact; `EventInputForm` and `POST /api/plan` unchanged and verified.

## Step 11 - Result View
- **Built:** Implemented `ResultView` (`src/components/ResultView.tsx`) and `formatPlanAsMarkdown` (`src/lib/export-plan.ts`), wired into `PlannerWorkspace` (`src/components/PlannerWorkspace.tsx`). Includes animated Schedule vertical timeline, animated SVG Budget donut chart with hover breakdown, animated numbers, and total/remaining check, grouped Checklist with animated tick interactions and live progress ring, compact "Checked by Devil's Advocate" audit summary with unresolved issue callouts, and Copy / Download `.md` / Plan another event actions.
- **Files created/changed:** `src/lib/export-plan.ts`, `src/components/ResultView.tsx`, `src/components/PlannerWorkspace.tsx`, `docs/PROGRESS.md`.
- **Verification (Part A):** `npx tsc --noEmit`, `npm run lint` (0 warnings, 0 errors), and `npm run build` passed; live `/api/plan` run returned a complete `FinalResult` (`RESULT_OK slots=6 budget_sum=600 checklist=7 rounds=2`) matching the requested budget.
- **Regression (Part B):** Steps 1–10 intact; form, SSE stream, and AgentStage build and run cleanly.

## Step 12 - Cross-Element Sync
- **Built:** Unified `checkedIds` and `toggleChecklistItem` into `usePlanRun` (`src/components/usePlanRun.ts`) as the single source of truth alongside run state, `trackedIssues`, `validatorChecks`, and `finalResult`. Added bidirectional hover and click-to-pin cross-highlighting across Schedule slots, Budget donut/rows, and Checklist items in `ResultView` (`src/components/ResultView.tsx`), plus live schedule-slot task-readiness counters (`done/total`) and summary-bar readiness counts that update instantaneously on tick and clear together on reset.
- **Files created/changed:** `src/components/usePlanRun.ts`, `src/components/ResultView.tsx`, `src/components/PlannerWorkspace.tsx`, `docs/PROGRESS.md`.
- **Verification (Part A):** `npx tsc --noEmit`, `npm run lint` (0 errors, 0 warnings), and `npm run build` passed.
- **Regression (Part B):** Steps 1–11 intact; all components read from `usePlanRun` without duplicated state.

## Step 13 - Polish, Responsiveness, Accessibility, Performance
- **Built:** Added keyboard-focusable `<button>` triggers with `onFocus`/`onBlur` and `aria-pressed` on Schedule slots and Budget rows in `ResultView` (`src/components/ResultView.tsx`), skip-to-content link and `#main-content` target in `AppShell` (`src/components/AppShell.tsx`), `aria-busy` on `AgentStage` (`src/components/AgentStage.tsx`), `next/dynamic` lazy loading for `ResultView` in `PlannerWorkspace` (`src/components/PlannerWorkspace.tsx`), and Open Graph metadata in `src/app/layout.tsx`.
- **Files created/changed:** `src/app/layout.tsx`, `src/components/AppShell.tsx`, `src/components/PlannerWorkspace.tsx`, `src/components/AgentStage.tsx`, `src/components/ResultView.tsx`, `docs/PROGRESS.md`.
- **Verification (Part A):** `npx tsc --noEmit`, `npm run lint` (0 errors, 0 warnings), and `npm run build` passed; `next start` served `/` with verified `<title>plan-with-me</title>`, `og:title`, `Skip to content`, `icon.svg`, and `apple-icon.png` (`TITLE=True OG=True SKIP=True ICON=True APPLE=True`).
- **Regression (Part B):** Steps 1–12 intact; all routes build and serve cleanly.

## Step 14 - Full Regression Pass
- **Built:** No code changes required; executed full clean-install, regression, failure-mode, and codebase audit pass.
- **Verification (Part A):**
  1. Clean install (`Remove-Item node_modules` + `npm ci`), `npx tsc --noEmit`, `npm run lint` (0 errors, 0 warnings), and `npm run build` all passed.
  2. Three diverse live runs against production `next start`:
     - `UI Design Workshop` (15 guests, 500 USD): `rounds=2`, `events=19`, `slots=5`, `budget=500/500 (100%)`, `checklist=5`, `unresolved=0`.
     - `College Tech Fest` (250 guests, 5000 USD): `rounds=3`, `events=27`, `slots=6`, `budget=5000/5000 (100%)`, `checklist=7`, `unresolved=0`.
     - `Birthday Party` (12 guests, 150 USD): `rounds=3`, `events=27`, `slots=5`, `budget=150/150 (100%)`, `checklist=7`, `unresolved=0`.
  3. Failure modes verified: invalid input (`400`), mid-run client abort, missing/invalid API key (`error` SSE event without secrets), rate limit (`error` SSE event), and submit button disabled during active run.
  4. Codebase audit of `src/` and `public/`: 0 matches for `console.log`, `TODO`, `FIXME`, `lorem ipsum`, or `mock`; no unused files.
- **Regression (Part B):** Walkthrough of Steps 1–13 deliverables confirmed all files, exports, routes, schemas, validators, agents, orchestrator, UI primitives, 3D logo/favicons, form, live agent stage, result view, and cross-element sync are intact.

## Step 15 - Deployment (Completed)
- **Built:** Replaced boilerplate `README.md` with concise project overview, local setup, environment variables (`GEMINI_API_KEY`, `GEMINI_MODEL`), and Vercel deployment steps. Confirmed `maxDuration = 60` on `src/app/api/plan/route.ts` (with 50s orchestrator budget) and `.env.example` documents both env vars without values.
- **Files created/changed:** `README.md`, `docs/PROGRESS.md`.
- **Verification (Part A):** Live production deployment at `https://plan-with-me-rho.vercel.app/` verified:
  - `/` returned `HTTP 200` with `<title>plan-with-me</title>`, `/icon.svg`, and `/apple-icon.png` (`HTTP 200`).
  - Inspected HTML, 9 client JS chunks, and SSE stream frames — zero leaked `GEMINI_API_KEY` or secret values.
  - Invalid input rejected with `HTTP 400`.
  - Live SSE planning run completed end-to-end (`PROD_SSE_OK rounds=3 events=27 slots=7 budget=750/750 checklist=8 unresolved=0`).
- **Regression (Part B):** `npx tsc --noEmit`, `npm run lint`, and `npm run build` passed; Steps 1–14 intact.

## UI Redesign Addendum - Royal Purple & Living Interactive Background
- **Built:** Replaced the prior indigo/cyan palette with a royal dark-purple & near-black palette (`#07040d` canvas, `#120a1f`–`#1e1033` aubergine/violet surfaces, `#7c3aed`/`#6d28d9` primary, `#a78bfa` orchid highlights, sparing `#d4af37` muted-gold hairlines on focus rings/logo rim/completion accents). Updated agent identities (Mastermind `#8b5cf6` royal violet, Workhorse `#e879f9` orchid/magenta-lilac, Devil's Advocate `#e11d48` crimson-rose), 3D logo (`Logo.tsx`, `public/logo.svg`), and all favicons (`icon.svg`, `apple-icon.png`, `favicon.ico`). Implemented `LivingBackground` (`src/components/LivingBackground.tsx`) with a drifting deep-violet field, eased pointer/touch aurora spotlight, 2-layer parallax constellation particles with attraction/repulsion and connecting lines, click/tap ripples, live agent-state color & pulse/crimson-flash syncing, `visibilitychange` pause, and `prefers-reduced-motion` / low-power static gradient fallback.
- **Files created/changed:** `src/components/LivingBackground.tsx`, `src/app/globals.css`, `src/app/layout.tsx`, `src/components/ui/motion.ts`, `src/components/ui/Button.tsx`, `src/components/ui/Input.tsx`, `src/components/ui/Badge.tsx`, `src/components/ui/IconWrapper.tsx`, `src/components/Logo.tsx`, `src/components/AppShell.tsx`, `src/components/PlannerWorkspace.tsx`, `src/components/EventInputForm.tsx`, `src/components/AgentStage.tsx`, `src/components/ResultView.tsx`, `public/logo.svg`, `src/app/icon.svg`, `src/app/apple-icon.png`, `src/app/favicon.ico`, `docs/PROGRESS.md`.
- **Verification (Part A):** Zero leftover blue/teal/grey tokens found in `src/` or `public/`. `npx tsc --noEmit`, `npm run lint` (0 errors, 0 warnings), and `npm run build` passed. Browser acceptance checks on `next start -p 3088` confirmed 0 console errors, full-viewport `<canvas>` (`1280x800`), pointer/click interaction, live agent stage (`Round 1 · Mastermind active`), completed result view (`Round 2 · Plan verified`, 6 slots, 800 USD budget, 7 checklist items), and zero horizontal overflow on `390x844` mobile. (Note: `page.evaluate` and `page.emulateMedia` are unsupported in the browser subagent sandbox, so reduced-motion `<canvas>` omission was verified by code inspection rather than media emulation.)
- **Regression (Part B):** All Steps 1–15 deliverables, API streaming, validators, and builds remain intact.

## Accessibility & Testing Pass (Preserving Current Black + Wine UI)
- **Baseline Screenshots:** Saved 6 baseline screenshots (`1440x900` and `390x844` for landing, running, and result states) in `docs/ui-baseline/` prior to any edits.
- **Accessibility Fixes (Invisible / Non-Visual):**
  - `src/app/globals.css`: Added wine-rose `:focus-visible` ring (`2px solid var(--accent-secondary)` + `box-shadow: 0 0 0 4px rgba(255, 255, 255, 0.14)`) for keyboard-focused links, buttons, and `<select>`, while keeping `input:focus-visible` outline suppressed (handled by underline).
  - `src/components/Logo.tsx`: Added `role="img"` and `aria-label="plan-with-me"` on the icon-only logo.
  - `src/components/AppShell.tsx`: Added `tabIndex={-1}` and `focus:outline-none` on `<main id="main-content">` for skip-link targeting.
  - `src/components/EventInputForm.tsx`: Wired `aria-describedby` from all 4 fields to their error `<p id="...">` elements, plus `aria-label="Event summary"` and `aria-label="Edit event details"` on the compact summary bar.
  - `src/components/AgentStage.tsx`: Added `aria-live="polite"` on the active-agent status text, `aria-label` on each agent card (`name, role: active/idle`), and `sr-only` `Passed:` / `Failed:` prefixes on validator check badges.
  - `src/components/ResultView.tsx`: Added `aria-hidden="true"` on decorative `·` separators, `role="status"` `aria-live="polite"` clipboard confirmation, and `role="img"` + descriptive `aria-label` on the Budget donut and Checklist progress ring SVGs.
- **Colour Audit & Changed Colours:**
  - Verified all text tokens against `#000000` / `#0a0a0a` / `#881337`: `#ffffff` (21.0:1), `rgba(255,255,255,0.78)` (12.2:1), `rgba(255,255,255,0.54)` (6.07:1), `text-rose-300` (10.7:1), `text-rose-200` (14.3:1), `#ffffff` on `#881337` (9.56:1).
  - **Changed colours:** None (0 palette/token colours needed adjustment).
- **Post-Change Comparison & Functional Testing:**
  - Re-captured all 6 screenshots (`1440x900` and `390x844`) and visually compared against `docs/ui-baseline/`: layout, typography, black + wine palette, 3D icon, floating underline inputs, and interactive `<canvas>` background remain visually identical.
  - Keyboard navigation (`Tab` through all fields, currency `<select>`, buttons), checklist toggle (updating progress ring, summary bar, and schedule slot readiness), schedule pin-highlight + `Clear highlight`, `Copy plan` -> `Copied`, and `Plan another event` reset all passed with **0 console errors**.
  - Minor observation noted on `390x844` mobile result view: sticky top-left icon sits near the `Workshop` / `Edit` summary row when scrolled to the top (kept unchanged per no-visual-change instruction).
- **Files created/changed:** `docs/ui-baseline/*`, `src/app/globals.css`, `src/components/Logo.tsx`, `src/components/AppShell.tsx`, `src/components/EventInputForm.tsx`, `src/components/AgentStage.tsx`, `src/components/ResultView.tsx`, `docs/PROGRESS.md`.

## Final Release Pass (Full Audit & README)
- **Fixes:** Fixed Schedule timeline dot left-edge clipping and `390x844` mobile Page 1 overflow/scroll boundary handling in `src/components/ResultView.tsx`.
- **README & Screenshots:** Saved all 9 user-provided screenshots into `docs/screenshots/` and rewrote `README.md` with problem statement, 9-step visual guide, Mermaid architecture diagram, tech stack, local setup, real Part 1 test/accessibility numbers, Vercel deploy steps, structure, limitations, and credits.
- **Audit Results (Part 1):**
  - Clean install (`Remove-Item node_modules, .next` + `npm ci`): 356 packages, 0 vulnerabilities; `npm run lint` (0 errors, 0 warnings); `npx tsc --noEmit` (0 errors); `npm run build` (7 static pages + `/api/plan` dynamic route).
  - 3 diverse live production runs (`next start -p 3086`): `Workshop` (`rounds=3`, `budget=500/500`, `unresolved=0`), `College Fest` (`rounds=2`, `budget=5000/5000`, `unresolved=3`), `Birthday Party` (`rounds=2`, `budget=150/150`, `unresolved=0`).
  - Failure modes & security: 5 invalid inputs (`400`), mid-run abort, `Stop` -> `Retry`, 9 client JS chunks + SSE streams + git history scanned for `GEMINI_API_KEY` / `AQ.Ab8RN6` (0 leaks), `.env.example` names only.
  - UI & responsiveness: `1440x900`, `768x1024`, `390x844` tested with 0 console errors.
