# Uvid

Job seekers in Bosnia and Herzegovina cannot trust Glassdoor-style scores that often do not exist for local employers. Uvid is for people deciding where to work: search a company, gather public talk about **pay, culture, and hours** (Plata.ba, Posao.ba, Bosnian “iskustva rada” search, Reddit, indexed Facebook posts, Wikipedia), and ask Gemini to write a briefing that shows what is supported, what is thin, and what is simply unknown. I chose this because inventing a review score would be worse than an empty card — especially when the public trail is sparse.

Live: [https://uvid-tau.vercel.app](https://uvid-tau.vercel.app) · GitHub: [asilajdzic/Uvid](https://github.com/asilajdzic/Uvid)

## Setup (local, under 5 minutes)

```bash
cp .env.example .env.local
# paste GEMINI_API_KEY from https://aistudio.google.com/apikey
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Search **Bosnalijek** or **Northwind Labs** (demo corpus). Without a key the UI still loads as an **unknown** briefing — it does not invent scores.

| Key | Scope | Notes |
| --- | --- | --- |
| `GEMINI_API_KEY` | Server | Required for live synthesis |
| `GEMINI_MODEL` | Server | `auto` (default) tries 3.5 Flash Lite, then 3.1 Flash Lite, then unused Flash SKUs. 3.5/3.6/3.7 Flash are 20 requests/day — pin one only if that bucket still has quota. |
| `NEXT_PUBLIC_APP_URL` | Public | Canonical URL in production |
| `NEWS_API_KEY` | Server | Optional |

Never commit `.env.local`.

## Architecture

| Part | What it does |
| --- | --- |
| `src/app` | App Router pages: search, briefing, sources, gaps, theme detail, about, methodology |
| `src/components` | Product UI: search form, confidence cards, source aperture, chrome |
| `playground/` | Hand-rolled APG Disclosure, Tabs, Modal used in the product |
| `src/lib/signals` | Gather public snippets (BiH web/Reddit, job boards, Wikipedia/Wikidata, optional news, demo corpus) |
| `src/lib/synthesis` | Gemini call + Zod schema + fail-closed unknown briefing |
| `src/lib/copy.ts` | User-facing labels; never show raw API errors |
| `/api/health` | Uptime probe `{ ok: true }` — no keys or env names |

Flow: **gather snippets → send only those snippets to Gemini as JSON → validate with Zod → render confidence UI**. Timeout, quota, bad JSON, or missing key → unknown briefing.

## How Gemini fits

Gemini is not a chat box. It only structures snippets the server already fetched. The prompt (in `src/lib/synthesis/gemini.ts`) tells the model to:

- Fill six themes, leading with compensation, culture, and work-life
- Treat unofficial talk (Reddit, forums, job ads, Plata.ba) as valid for those themes
- Quote BAM figures only when they appear in a snippet
- Never invent Glassdoor scores or salaries
- Cite source ids from the provided list only

Output is constrained with a JSON schema, then checked again with Zod. Source ids that were not gathered are stripped. If validation fails, the briefing stays unknown. That is why the LLM is in the loop: sparse BiH public text is messy; a schema-bound model can sort it without pretending it is complete.

## Known limitations & future work

- We do not log into Facebook groups or scrape Glassdoor/Indeed.
- Reddit comes from a public archive (PullPush), not live Reddit search.
- One anecdote stays **thin**; forum talk is never a salary survey.
- Gemini free-tier quota can delay a briefing; the page still fails closed.
- Encyclopedia pages describe the company, not pay or hours.
- **Later:** more BiH employers in the seed list, richer Plata.ba parsing when pages stay public, and a recorded Lighthouse run on the production URL after each deploy.

## Tests

```bash
npm test
npm run test:coverage
```

Unit tests cover gathering, Zod fail-closed behaviour, theme routing, and **custom UI components** (search, aperture, confidence card, chrome, modal, tabs, disclosure). `npm run test:coverage` writes `coverage/index.html`.

Latest run (14 Aug 2026): **53 tests passing**. Product UI under `src/components` is **100% statement coverage**. Playground APG components are ~70%. Unused shadcn primitives (`button`, `dialog`, `tabs`) are excluded. That is above the 50% component bar.

## Accessibility & performance

See [AUDIT.md](./AUDIT.md). Keyboard patterns live in `playground/` (Disclosure, Tabs, Modal). `/playground` is local-only and 404s in production.

## Deploy

See [DEPLOYMENT.md](./DEPLOYMENT.md). Reflection: [REFLECTION.md](./REFLECTION.md).
