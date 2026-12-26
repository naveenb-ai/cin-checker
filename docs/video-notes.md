# Demo video prep notes (5–10 min, screen + camera + voice)

Bullet notes only — no script. Use these as prompts while recording.

## What I built (show the app first, use it as a customer would)
- Open the page; walk through the layout top to bottom in one pass.
- Paste the sample batch → watch the summary counts derive live.
- Paste a bad CIN with an unknown state → show the specific error, not a generic one.
- Use the filters and search on the 500-identifier cap case.
- Copy-all and CSV download.

## Decisions I made
- Why vanilla JS: pure string validation needs no framework; the code is
  readable and easy to explain line by line.
- Why no API: format validation is deterministic and local; an API would
  only add secrets, rate limits, and a fake "verified" impression.
- Why format ≠ MCA verification: a valid pattern says nothing about the
  entity's current status; the disclaimer is on every card by design.
- The alias-union approach for state codes: MCA 2023 and Circular 12/2000
  disagree on some letters; we accept both and record the alias.
- Internal-space rejection lives in the pipeline, not the validator, so
  `validateCin` stays a pure 21-char checker.

## How I steered the AI
- Phase 1 research gate: no code until rules were documented and cited.
- Corrected the "no official state-code table exists" claim with the
  MCA Bulletin 2023 + Circular 12/2000 instruction.
- Corrected `FLC` = "Foreign Company (Public)" (MOSPI), not
  "Financial Lease Company".
- `UT` → Uttarakhand with an ambiguity warning, not a silent guess.

## What the AI got wrong and how I fixed it
- Initial research answer said no authoritative state-code table existed;
  I corrected it to use MCA Bulletin 2023 Table 17 + DCA Circular 12/2000
  Annexure-II, with the alias union documented in `src/data/state-codes.js`.
- The first pipeline version routed a 22-char CIN-shaped string to
  "unknown format" instead of a specific length error; fixed by widening
  the CIN candidate classification range.

## Live interview readiness (say this out loud)
- I can explain the architecture in 2 minutes: pipeline → validators →
  data tables → pure functions → UI.
- I can add a new state code on the spot: one entry in
  `state-codes.js`, one test, done.
- I can change a feature (e.g. add an entity-type filter) without
  touching the validation engine.
