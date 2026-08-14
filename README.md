# Uvid

Search a Bosnian employer and get a briefing on **pay, culture, and hours** from public snippets (Plata.ba, Posao.ba, Reddit, news, Wikipedia). Gemini only structures what we fetched. If the trail is thin, the UI stays **unknown** — it does not invent scores.

Live: [https://uvid-tau.vercel.app](https://uvid-tau.vercel.app) · GitHub: [asilajdzic/Uvid](https://github.com/asilajdzic/Uvid)

## Run locally (under 5 minutes)

You need **Node.js 20+**. Check with `node -v`.

```bash
git clone https://github.com/asilajdzic/Uvid.git
cd Uvid
```

Copy the env file:

```bash
# macOS / Linux
cp .env.example .env.local

# Windows (PowerShell or cmd)
copy .env.example .env.local
```

Open `.env.local` and paste a key from [Google AI Studio](https://aistudio.google.com/apikey):

```
GEMINI_API_KEY=your_key_here
GEMINI_MODEL=auto
```

Then:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Search **Bosnalijek** or **Northwind Labs**.

Without `GEMINI_API_KEY` the site still runs; briefings show as unknown instead of a fake score. Leave `NEWS_API_KEY` empty. Do not commit `.env.local`.

| Key | Required locally? | Notes |
| --- | --- | --- |
| `GEMINI_API_KEY` | For a real briefing | Free tier from AI Studio |
| `GEMINI_MODEL` | No (`auto` is fine) | Walks lite models first; Flash SKUs are 20 requests/day |
| `NEXT_PUBLIC_APP_URL` | No | Defaults to `http://localhost:3000` |
| `NEWS_API_KEY` | No | Optional news search |

## Architecture

| Part | What it does |
| --- | --- |
| `src/app` | Pages: search, briefing, sources, gaps, theme detail, about, methodology |
| `src/components` | Search form, confidence cards, source aperture, chrome |
| `playground/` | Disclosure, Tabs, Modal used in the product |
| `src/lib/signals` | Gather public snippets (BiH web/Reddit, job boards, Wikipedia, optional news) |
| `src/lib/synthesis` | Gemini + Zod; fail closed to unknown |
| `src/lib/copy.ts` | User-facing labels; never show raw API errors |
| `/api/health` | `{ ok: true }` — no keys |

Flow: **gather snippets → Gemini JSON → Zod → confidence UI**. Timeout, quota, bad JSON, or missing key → unknown briefing.

Gemini is not a chat box. It only structures snippets the server already fetched. It must quote pay figures when they appear, treat Reddit/Plata.ba as valid for pay/culture/hours, and never invent salaries or star ratings.

## Tests

```bash
npm test
npm run test:coverage
```

**24 files, 63 tests passing** (15 Aug 2026). Product UI under `src/components` is 100% statement coverage. Full output: [TESTING.md](./TESTING.md). HTML report (local): `coverage/index.html`.

## Limits

- No Facebook login, no Glassdoor/Indeed scrape.
- Reddit comes from a public archive, not live Reddit search.
- One comment stays **thin**; it is not a salary survey.
- Free-tier Gemini quota can make a briefing unknown; that is expected.

## More

- Deploy: [DEPLOYMENT.md](./DEPLOYMENT.md)
- Accessibility audit: [AUDIT.md](./AUDIT.md) — mobile Lighthouse 95 / 98 / 100 / 100
- Reflection: [REFLECTION.md](./REFLECTION.md)
