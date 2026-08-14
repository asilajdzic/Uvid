# Accessibility & performance audit

Date: 15 Aug 2026 · Live URL: [https://uvid-tau.vercel.app](https://uvid-tau.vercel.app)

## Lighthouse (mobile)

Tool: Lighthouse 13.4.1 (headless Chrome, mobile preset) · axe-core 4.13.0 inside Lighthouse.  
Page: `/` (home). Summary: [docs/lighthouse-home-mobile-summary.json](./docs/lighthouse-home-mobile-summary.json).

| Category | Score |
| --- | ---: |
| Performance | **95** |
| Accessibility | **98** |
| Best practices | **100** |
| SEO | **100** |

Mobile metrics: FCP 1.4s · LCP 2.4s · TBT 90ms · CLS 0 · Speed Index 3.9s.

Target was 90+. Home meets it on all four categories. A company briefing can score lower on performance because gather + Gemini may take tens of seconds; that is data work, not the shell.

## Accessibility (axe)

**Lighthouse / axe-core 4.13.0 on production home — 21 passes, 1 fail.**

Passes include: `color-contrast`, `document-title`, `html-has-lang`, `label`, `link-name`, `button-name`, `skip-link`, `landmark-one-main`, `target-size`, and ARIA name/role/attribute checks.

Fail: `heading-order` — home is `h1` then confidence cards use `h3`, so `h2` is skipped. Not a contrast or keyboard failure. Residual.

**Vitest axe** (`src/components/a11y.test.tsx`): 15 Aug 2026, **1 passed**. Cluster: search form, confidence card, aperture, disclosure. Color-contrast is off in jsdom (no real CSS); Lighthouse above is the contrast proof (`color-contrast` score 1).

WAVE was not run; Lighthouse’s axe engine is the submitted output.

## One concrete improvement from the audit

**Contrast on faint labels.** Old `--ink-faint` `#8a8478` was about **3.5:1** on paper `#faf8f3` (fail for small text). Cards also used opacity 0.75–0.82, which washed body text further.

Change:

- `--ink-faint` → `#5f5a52` (**6.44:1** on paper)
- `--gap` → `#8a5410` (**5.90:1**) for “Thin evidence”
- Card opacity → `1` (soft corners / dashed border still mark low/unknown)

WCAG 2.1 AA for normal text is **4.5:1**. After the change, Lighthouse `color-contrast` passes.

Also from the same pass: modal `aria-describedby` and lock body scroll while open.

## Other AA in the app

- `html lang="en"`
- Skip link to `#main`
- Search input named with an `sr-only` label
- Primary nav `aria-label`
- Aperture `aria-label` (“Sources: 3 of 5”), not stars
- Error / 404 pages do not dump stack traces

## Tests / coverage

See [TESTING.md](./TESTING.md). `src/components` is 100% statements (63 tests, 15 Aug 2026).
