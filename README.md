# CIN & LLPIN Checker

A fast, professional, browser-based tool that validates the **format** and
**decodes** the embedded structure of Indian Corporate Identification Numbers
(CIN) and Limited Liability Partnership Identification Numbers (LLPIN).

Built as a take-home assignment for FileSure's college placement process.

> **Format validation only.** This tool does **not** query MCA records. A
> structurally valid identifier does not prove a company/LLP is active,
> genuine, or currently registered.

## Who it's for

Chartered accountants, company secretaries, lawyers, corporate
professionals, founders, and anyone who regularly handles Indian company
identifiers and wants a quick, trustworthy format check plus a plain-language
breakdown of each field.

## Features

- **Bulk input** — paste many CINs and LLPINs, one per line (500-identifier cap).
- **Structured validation** — every segment checked; specific, actionable error messages.
- **Decoding** — listing status, state/UT (with historical-alias support), incorporation year, company classification, registration number.
- **LLPIN handling** — canonical `AAA-1234` form; unencoded fields shown as "Not encoded in LLPIN" rather than guessed.
- **Bulk summary** — total / valid / invalid / company / LLP counts, derived from the results.
- **Filters, search, copy, CSV export** — find and export what you need.
- **Runs 100% in the browser** — no API keys, no server, no data leaves your machine.

## Tech stack

- **Vite** — dev server and production build
- **Vanilla JavaScript (ES modules)** — pure, framework-free validation engine
- **HTML5 / CSS3** — semantic, accessible, responsive single page
- **Vitest** — unit tests for every validation rule
- **ESLint + Prettier** — consistent, linted code

Zero runtime dependencies.

## Requirements

- **Node.js 18 or later** (Vite 5 requirement).

## Installation & local run

```bash
npm install
npm run dev        # starts the Vite dev server (http://localhost:5173)
```

## Testing

```bash
npm test           # run the full Vitest suite once
npm run test:watch # run in watch mode
```

The suite currently covers **91 tests across 10 files**, spanning every
validation rule, the bulk pipeline (cap, duplicates, whitespace
rejection), export formatting (CSV/JSON, formula neutralization), and the
filter/search logic. There is no CI pipeline or badge in this repository —
run `npm test` locally before committing.

## Build

```bash
npm run build      # outputs a production bundle to dist/
npm run preview    # preview the production build locally
```

## Deployment

The app is a static Vite build — deploy `dist/` anywhere.

**Vercel (recommended):** connect the GitHub repo, use the Vite preset,
build command `npm run build`, output directory `dist`. No environment
variables required.

**Netlify:** build command `npm run build`, publish directory `dist`.

**GitHub Pages:** set `base: '/<repo-name>/'` in `vite.config.js`, run
`npm run build`, and publish `dist/` to `gh-pages`.

## Validation scope & limitations

- Validates **structure and documented code segments only** — it does not
  look up live MCA master data, status, or registered names.
- State and category codes are limited to the documented MCA tables
  (MCA Bulletin Jan 2023 Table 17 + DCA General Circular 12/2000
  Annexure-II). Unrecognized codes produce a specific error, never a guess.
- Industry codes are shown as raw 5-digit values (`00000` labeled
  "Diversified"); no NIC description dataset is bundled.
- **This tool does not query MCA records.**

## Sources

Full rules, state/category code tables, and source URLs with access dates
are documented in [`docs/validation-rules.md`](docs/validation-rules.md).
Design and trade-off decisions are in [`docs/decisions.md`](docs/decisions.md),
and the test/acceptance checklist is in [`docs/test-cases.md`](docs/test-cases.md).

## Repository layout

```
src/engine/     pure validation pipeline (classify, validate, check-identifiers)
src/data/       state & company-category code tables (single source of truth)
src/utils/      normalize, parse-bulk-input, export-csv, format-result
src/ui/         input / summary / result-list / result-card components
src/styles/     reset, variables, layout, components, responsive
tests/          Vitest unit tests
docs/           validation-rules, test-cases, decisions
ai-chats/       genuine AI conversation exports (submission requirement)
```
