# plan-with-me

AI Event Planner powered by three collaborating agents — **Mastermind**, **Workhorse**, and **Devil's Advocate** — that plan, validate, and refine a practical event schedule, budget split, and linked checklist in real time.

## Run Locally

```bash
npm ci
cp .env.example .env.local
# Add your GEMINI_API_KEY and optional GEMINI_MODEL to .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

| Variable | Required | Description |
| --- | --- | --- |
| `GEMINI_API_KEY` | Yes | Server-side Google Gemini API key |
| `GEMINI_MODEL` | No | Gemini model ID (defaults to `gemini-3.5-flash-lite`) |

## Deploy to Vercel

1. Push this repository to GitHub.
2. Import the project in [Vercel](https://vercel.com/new).
3. Add `GEMINI_API_KEY` (and optionally `GEMINI_MODEL`) in **Project Settings → Environment Variables**.
4. Deploy. The streaming route `/api/plan` is configured with `maxDuration = 60`.
