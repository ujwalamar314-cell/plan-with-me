<div align="center">
  <img src="public/logo.svg" alt="plan-with-me logo" width="72" height="72" />
  <h1>plan-with-me</h1>
  <p>An AI event planner where three specialized agents collaborate in real time to build, audit, and refine a practical event schedule, budget split, and checklist.</p>
</div>

## What it does

Organising an event—whether a college fest, hackathon, workshop, or birthday party—requires coordinating a non-overlapping schedule, splitting a strict budget, and tracking dozens of preparation tasks. A single AI prompt can draft a plan quickly, but it frequently misses math errors, clashing timings, or forgotten logistics.

**plan-with-me** solves this with **The Agent Trio** plus deterministic code validators:
- **Mastermind** breaks the event into tailored tasks across schedule, budget, and checklist based on event type, calendar date, guest count, and budget.
- **Workhorse** executes those tasks into a complete, cross-linked plan.
- **Deterministic Validators** verify in pure code that budget categories sum to the exact budget, percentages total 100%, schedule slots are chronological without overlaps, and every slot and budget line is covered by the checklist.
- **Devil's Advocate** audits the draft using the validator evidence and sends issues back to Workhorse (or Mastermind) for up to 3 revision rounds before finalizing.

---

## How to use it

1. **Enter your event details**  
   Open the app and fill in the four required fields—**Event type**, **Event date** (past dates are blocked), **Guests**, and **Total budget** with your currency—then click **Assemble the Trio**.  
   ![Event input form filled with Hackathon details](docs/screenshots/01-form-filled.png)  
   *Next: the form compacts into a summary bar and the live agent stage opens.*

2. **Mastermind plans the strategy**  
   **Mastermind** analyzes your event type, date, guest count, and budget to assign concrete tasks for Workhorse.  
   ![Mastermind active in Round 1](docs/screenshots/02-mastermind-active.png)  
   *Next: Mastermind hands the task plan off to Workhorse.*

3. **Workhorse drafts the plan**  
   **Workhorse** builds the chronological schedule, budget allocation, and linked checklist items.  
   ![Workhorse active in Round 1](docs/screenshots/03-workhorse-active.png)  
   *Next: deterministic validators run automatically on the draft before Devil's Advocate reviews it.*

4. **Validators & Devil's Advocate audit the draft**  
   Code-based **Checks** verify Budget, Schedule, Checklist, and Cross-checks, and **Devil's Advocate** inspects for realistic costs, timing gaps, and missing logistics.  
   ![Devil's Advocate auditing Round 1 with validator checks](docs/screenshots/04-devils-advocate-active.png)  
   *Next: if any critical or major issues are found, work is sent back for revision.*

5. **Watch revisions resolve issues live**  
   During revision rounds, **Devil's Advocate** sends flagged **Audit Issues** back to **Workhorse**, and the live **Activity** log updates as issues are resolved across rounds.  
   ![Round 2 revision with Audit Issues and Activity log](docs/screenshots/05-revision-round.png)  
   *Next: once approved (or the 3-revision cap / time budget is reached), the stage transitions to the final plan.*

6. **Review your Schedule and Budget**  
   The first result screen displays your chronological **Schedule** alongside the interactive **Budget** donut chart and category breakdown.  
   ![Final Schedule and Budget breakdown](docs/screenshots/06-result-schedule-budget.png)  
   *Next: hover or click any schedule slot or budget category to inspect linked items.*

7. **Inspect cross-linked items**  
   Selecting a schedule slot highlights its linked budget categories and checklist tasks (and vice versa) so you can see how timings, costs, and tasks connect.  
   ![Cross-highlighted Schedule slot and linked Budget categories](docs/screenshots/07-result-schedule-budget-link.png)  
   *Next: scroll down or click the bottom chevron to move to your checklist.*

8. **Track preparation on the Checklist**  
   The second screen groups your **Checklist** by category and priority; ticking items updates the circular progress ring, the readiness summary, and linked schedule slot counters in real time.  
   ![Checklist page with progress ring and ticked items](docs/screenshots/08-result-checklist.png)  
   *Next: scroll down or click the bottom chevron to reach the audit summary and export actions.*

9. **Verify, copy, download, or start another plan**  
   The final screen shows the **Checked by Devil's Advocate** summary (rounds taken, issues fixed, and any unresolved notes) along with **Copy plan**, **Download .md**, and **Plan another event**.  
   ![Devil's Advocate summary and Copy/Download/Reset actions](docs/screenshots/09-result-audit-export.jpg)  
   *Next: copy the Markdown summary, download a `.md` file, or reset cleanly for a new event.*

---

## How it works

1. The client submits a validated `EventInput` via `POST /api/plan`.
2. The Next.js Route Handler runs `runPlanningLoop` and streams `AgentEvent`s over Server-Sent Events (SSE).
3. All Gemini API calls run exclusively on the server behind a typed Zod-validating adapter with JSON retry recovery and transient backoff.

```mermaid
flowchart LR
  U["EventInput (Zod)"] --> M["Mastermind (TaskPlan)"]
  M --> W["Workhorse (Plan Draft)"]
  W --> V["Deterministic Validators"]
  V --> D["Devil's Advocate (Critique)"]
  D -->|Revise (up to 3 rounds)| W
  D -->|TaskPlan flawed| M
  D -->|Approve or Cap Reached| F["FinalResult (SSE Stream)"]
  F --> UI["3-Page Result UI"]
```

---

## Tech stack

- **Framework:** Next.js 16 (App Router, Turbopack), React 19, TypeScript (strict mode)
- **Styling & Motion:** Tailwind CSS v4, Framer Motion, HTML5 Canvas interactive background
- **Validation & Contracts:** Zod v4
- **LLM:** Google Gemini REST API (`gemini-3.5-flash-lite` default, server-side only)
- **Streaming & Hosting:** Server-Sent Events (SSE), Vercel

---

## Run locally

### Prerequisites
- Node.js 20+ and npm
- A Google Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey)

### Setup

```bash
npm ci
cp .env.example .env.local
```

Add your values to `.env.local` (never commit `.env.local`):

```env
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
```

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Testing and Accessibility

- **Build & Static Checks:** `npm ci` (356 packages, 0 vulnerabilities), `npm run lint` (0 errors, 0 warnings), `npx tsc --noEmit` (0 errors), and `npm run build` (7 static pages + dynamic `/api/plan`) all pass.
- **End-to-End Live Runs (Production `next start`):** Verified against 3 diverse scenarios (`Workshop` 500 USD / 3 rounds / 0 unresolved; `College Fest` 5000 USD / 2 rounds / 3 unresolved flagged; `Birthday Party` 150 USD / 2 rounds / 0 unresolved) plus failure-mode checks (5 invalid inputs returning `400`, mid-run abort, missing/invalid key returning sanitized `error` SSE event, stop/retry UI).
- **Accessibility & Responsive Checks:** Verified across `1440x900`, `768x1024`, and `390x844` viewports with 0 console errors, semantic landmarks (`Skip to content`, `aria-live="polite"`, `aria-describedby`, `aria-pressed`), keyboard `Tab` / `PageUp` / `PageDown` navigation, `prefers-reduced-motion` fallback, and WCAG AA contrast ratios (`6.07:1` to `21:0:1`).

---

## Deploy

Deploy directly to **Vercel**:
1. Push the repository to GitHub.
2. Import the project in [Vercel](https://vercel.com/new):
   - **Framework Preset:** Next.js
   - **Root Directory:** `.`
   - **Build Command:** `npm run build` (default)
3. Add Environment Variables in **Project Settings → Environment Variables**:
   - `GEMINI_API_KEY` (required)
   - `GEMINI_MODEL` (`gemini-3.5-flash-lite`, optional)
4. Deploy. `/api/plan` is configured with `maxDuration = 60` (and a `52s` orchestrator budget).

---

## Project structure

```text
src/
  app/
    api/plan/route.ts       # Streaming SSE endpoint (maxDuration = 60)
    globals.css             # Pure black + wine design tokens & autofill rules
    layout.tsx              # Fonts, metadata, favicon wiring
    page.tsx                # Entry page
  components/
    ui/                     # Button, Input, Card, Badge, IconWrapper, AnimatedNumber, motion tokens
    AgentStage.tsx          # Live 3-agent node stage, validator checks, audit feed
    AppShell.tsx            # Fixed icon-only header & background wrapper
    EventInputForm.tsx      # Floating-underline form with live Zod validation
    LivingBackground.tsx    # Interactive canvas spotlight, parallax particles & ripples
    Logo.tsx                # Animated 3D vector SVG mark
    PlannerWorkspace.tsx    # Top-level state coordinator
    ResultView.tsx          # 3-page non-scrolling result & scroll-chevron navigator
    usePlanRun.ts           # Single-source-of-truth SSE run state hook
  lib/
    agents/                 # Mastermind, Workhorse, Devil's Advocate prompts & runners
    llm/                    # Gemini REST adapter with retries & typed errors
    orchestrator/           # Multi-round review loop with time budget
    schemas/                # Zod schemas & inferred TypeScript types
    validators/             # Pure budget, schedule, checklist & cross-check validators
    export-plan.ts          # Markdown plan formatter
docs/
  PROGRESS.md               # Step-by-step build & verification log
  screenshots/              # README walkthrough screenshots
  ui-baseline/              # Visual regression baseline screenshots
```

---

## Limitations

- Plans are not persisted to a database; refreshing the browser clears the current session.
- Complex multi-day events or strict free-tier API rate limits may reach the 3-revision cap or 52s time budget, in which case remaining issues are flagged under unresolved notes.

---

## Credits

Built for **PromptWars x Syntax Squad** (**Hack2Skill**).
