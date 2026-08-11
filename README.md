# Uvid

Employer signal synthesis. Search a company; Uvid gathers public signals (reviews, LinkedIn, news, forums) and uses an LLM to produce a structured, confidence-scored, source-cited briefing — explicit about what is well supported, thin, or unknown.

## Stack

- Next.js App Router (Server Components by default)
- Tailwind CSS v4 + design tokens
- TypeScript
- Vercel for preview/production deployments

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Landing + company search |
| `/search` | Disambiguation / results |
| `/company/[slug]` | Synthesized briefing |
| `/company/[slug]/themes/[theme]` | Theme detail |
| `/company/[slug]/sources` | Source citations |
| `/company/[slug]/gaps` | Unknowns inventory |
| `/methodology` | Confidence & aperture explanation |
| `/about` | Product stance |
| `/health` | Live health check (fetched data) |
| `/api/health` | JSON health endpoint |

Demo briefing: [`/company/northwind-labs`](/company/northwind-labs)

## Design tokens

- Paper `#FAF8F3`, ink `#1C1A17`
- Verified / high confidence `#0F6E56`
- Gap / low confidence `#BA7517`
- Editorial voice: Source Serif 4
- System voice: DM Sans
- Source count: aperture dots (`●●●○○`), never stars

## Local development

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment variables

Mirror `.env.example` in Vercel → Project → Settings → Environment Variables for **Production**, **Preview**, and **Development**:

| Key | Scope | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_APP_URL` | Public | Canonical app URL |
| `LLM_API_KEY` | Server | Synthesis provider secret |
| `LLM_MODEL` | Server | Model id |
| `SERP_API_KEY` | Server | Optional search provider |
| `NEWS_API_KEY` | Server | Optional news provider |

Never commit `.env.local`. Preview deployments inherit Preview-scoped vars automatically on each push.

## Deploy (Vercel)

Connected project: [asilajdzics-projects/uvid](https://vercel.com/asilajdzics-projects/uvid)  
GitHub: [asilajdzic/Uvid](https://github.com/asilajdzic/Uvid)  
Production: [https://uvid-tau.vercel.app](https://uvid-tau.vercel.app)

- Pushes to `main` → Production deployment
- Pushes to other branches / PRs → Preview deployment
- Confirm any deploy via `/health` or `/api/health`

Secrets still to add in Vercel (Production + Preview): `LLM_API_KEY`, optional `SERP_API_KEY`, `NEWS_API_KEY`. Update `NEXT_PUBLIC_APP_URL` to your final custom domain when ready.
