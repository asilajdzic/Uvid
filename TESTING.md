# Testing evidence

Date: 15 Aug 2026. Command: `npm test` / `npm run test:coverage`.

## Unit tests (components)

Vitest + Testing Library. Examples:

| File | What it checks |
| --- | --- |
| `src/components/ui/confidence-card.test.tsx` | High confidence reads “Well supported”; 0 sources never look sharp |
| `src/components/search-form.test.tsx` | Accessible name; submit goes to `/search?q=…` |
| `src/components/site-chrome.test.tsx` | Primary nav; no Playground/Health in the header |
| `src/components/a11y.test.tsx` | axe-core on search + confidence + disclosure (no serious/critical) |
| `playground/Modal.test.tsx` | Dialog, `aria-describedby`, focus trap, scroll lock |

`ConfidenceCard` (excerpt): a card with `confidence="high"` and `sourceCount={0}` must show **Unknown**, not **Well supported**.

```bash
npm test
```

**24 files, 63 tests, all passing.**

## Coverage output

`coverage/` is gitignored (HTML report after `npm run test:coverage`). The run below is the submitted evidence.

```
 Test Files  24 passed (24)
      Tests  63 passed (63)

 % Coverage report from v8
-------------------|---------|----------|---------|---------|
File               | % Stmts | % Branch | % Funcs | % Lines |
-------------------|---------|----------|---------|---------|
All files          |   34.79 |    26.34 |   47.82 |   36.61 |
 playground        |   69.36 |    54.54 |   86.95 |   71.69 |
 src/components    |     100 |    76.19 |     100 |     100 |
 src/lib           |    51.4 |    42.68 |      50 |    53.6 |
 src/lib/signals   |   17.28 |    14.28 |   24.56 |    18.7 |
 src/lib/synthesis |   55.69 |    43.24 |   65.45 |    54.5 |
-------------------|---------|----------|---------|---------|

Coverage summary
Statements   : 34.79% ( 421/1210 )
Branches     : 26.34% ( 211/801 )
Functions    : 47.82% ( 110/230 )
Lines        : 36.61% ( 390/1065 )
```

**Product UI** under `src/components` is **100% statements / 100% lines** (search, cards, chrome, aperture, banner). Playground keyboard components are ~70%. Live fetchers (`gather.ts`, Wikipedia, Gemini HTTP) are not unit-tested; they fail closed in the app.

No end-to-end suite. Critical flow is covered by component tests (search submit) plus a real deploy: open `/`, search a company, open a briefing.
