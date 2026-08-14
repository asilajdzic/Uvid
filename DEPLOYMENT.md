# Deployment checklist

Signed off for this revision (local): 14 Aug 2026.

## Build

- [x] `npm test` passes locally
- [x] `npm run build` passes locally
- [x] No secrets in git (`.env.local` is gitignored)

## Vercel env (Production, Preview, Development)

Set these in Vercel before promoting this revision (names changed from the scaffold `LLM_*` keys):

- [ ] `GEMINI_API_KEY` set (Google AI Studio)
- [ ] `GEMINI_MODEL=auto` (3.5 Flash Lite → 3.1 Flash Lite → unused Flash; do not pin 3.5/3.6/3.7 Flash after their 20/day cap)
- [ ] Settings → Functions → **Function Max Duration** at least **180** seconds (Hobby allows 300). Briefings now gather like local and need that budget.
- [ ] `NEXT_PUBLIC_APP_URL` set to `https://uvid-tau.vercel.app`
- [ ] `NEWS_API_KEY` only if you opted into NewsAPI

## After this revision is on Production

- [ ] `/api/health` returns `{ "ok": true }` (no keys or env names)
- [ ] `/playground` is not in the header and 404s
- [ ] Search `Northwind Labs` → briefing renders
- [ ] Search a BiH employer (e.g. Bosnalijek) → pay/culture/hours cards can fill from public talk
- [ ] Search a nonsense name → unknown briefing, not a fake score
- [ ] Failed synthesis shows a plain unknown message, not a Gemini/JSON error
- [ ] Keyboard: Tab through search, open a briefing, Escape on the “Why?” modal if fallback shows
- [ ] Re-run Lighthouse (mobile) and paste scores into `AUDIT.md`

## Monitoring

- `/api/health` is the uptime probe
- Synthesis failures stay `unknown` with user-facing copy (no model IDs or API errors)
- Gemini free-tier 429s look like unknown, not a crash

## Rollback

Redeploy the previous Production deployment in Vercel, or revert the GitHub `main` commit and let Vercel rebuild. The app without `GEMINI_API_KEY` still serves unknown briefings — it does not invent scores.

## Fail-safe

| Failure | What the user sees |
| --- | --- |
| Missing/invalid Gemini key | Unknown briefing, “Why?” explains data gap |
| Quota / timeout / bad JSON | Same unknown briefing, no raw API JSON |
| No public snippets | Unknown themes; gaps list what is missing |
| Page throw | `error.tsx`: retry or back to search, no stack trace |
| Unknown route | `not-found.tsx` |
