# Accessibility & performance audit

Date: 14 Aug 2026 · Scope: local app (this revision), not the older production build.

## Coverage (Vitest + v8, 14 Aug 2026)

```
src/components    100% statements / 100% lines
playground         69% statements / 72% lines
```

53 tests passing. Product components (search form, chrome, cards, aperture, synthesis banner, page shell, theme card) are fully covered. That meets “≥50% of components.”

## What I ran

1. **axe-core** in Vitest (`src/components/a11y.test.tsx`) on the search + confidence + disclosure cluster. Color-contrast is disabled in jsdom (no real layout/CSS cascade); contrast was checked against the tokens below instead.
2. **Keyboard check** of Disclosure, Tabs, and Modal (`playground/NOTES.md`): Tab, arrows, Enter/Space, Escape, visible focus rings.
3. **Lighthouse** should be re-run on the production URL after this revision is deployed (mobile + desktop). Target: 90+; bar to pass: 85+. Until that deploy, scores from the old live site are not evidence for this code.

## Contrast (WCAG 2.1 AA)

Paper `#faf8f3`. Old `--ink-faint` `#8a8478` was about **3.5:1** on paper (fail for small text). Old `--gap` `#ba7517` was similarly weak for “Thin evidence” labels. Cards also used **opacity 0.75–0.82**, which further washed body text.

## One concrete improvement from the audit

1. Darkened `--ink-faint` to `#5f5a52` and `--gap` to `#8a5410` so labels meet **≥4.5:1** on paper.
2. Removed card opacity (`confidence-low` / `confidence-unknown` now `opacity: 1`). Soft edges and dashed borders still signal low/unknown without lowering contrast.
3. Modal: added **`aria-describedby`** (screen readers get the body, not only the title) and **lock `body` scroll** while open — both gaps vs APG / the shadcn dialog notes in `playground/NOTES.md`.

## Other AA practices in this revision

- `html lang="en"`
- Skip link to `#main`
- Search input has a visible-name via `sr-only` label
- Primary nav `aria-label`
- Aperture uses `aria-label` (“Sources: 3 of 5”), not stars
- Loading region `aria-busy` / `aria-live`
- Error and 404 pages do not dump stack traces
- `/playground` is not in the header and 404s in production

## Residual risk

jsdom cannot prove color-contrast or Lighthouse performance. After deploy, run Lighthouse (mobile) and WAVE or axe DevTools on `/`, `/search?q=Bosnalijek`, and a briefing, and paste scores into this file.
