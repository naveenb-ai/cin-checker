# Design & Technical Decisions

## Why a static front end
- All validation is pure, deterministic, string-based logic. No server state or persistence is needed.
- A static site (Vite build → `dist/`) can be hosted on any CDN / Pages service with zero backend cost.
- Keeps the demo easy to explain: one artifact, one data flow, no infrastructure.

## Why no API keys
- The MVP only checks **format and embedded structure** of identifiers, which requires no external data.
- Removing API keys removes secrets, rate limits, auth, and third-party dependency risk from the core path.
- Live MCA verification is intentionally a future enhancement and would be a separate, clearly-labeled feature.

## Why format validation ≠ MCA verification
- A structurally valid CIN/LLPIN only proves the identifier *matches the documented pattern*; it says nothing about whether the entity currently exists, is active, or in good standing.
- Claiming otherwise would be misleading to professional users (CAs, lawyers, CSs).
- The UI therefore always shows: "Format validated locally. MCA records have not been checked."

## Design & accessibility choices
- Single page, strong hierarchy: input → summary → results → how-it-works.
- Results render via `textContent` / DOM APIs, never `innerHTML` with user data (prevents XSS).
- Status conveyed by text + icon, not color alone; visible focus states; keyboard operable.
- Mobile-first: wide results tables collapse to stacked cards; no horizontal overflow at 360–1440px.
- Reduced-motion respected via CSS `prefers-reduced-motion`.

## Why the pipeline rejects internal spaces explicitly
In Phase 3, `validateCin` alone treated a 22-character string containing an internal space as a length failure — misleading to the user. The pipeline in `check-identifiers.js` now runs `normalize` **before** classification; `normalize` flags `hasInternalWhitespace` and the pipeline short-circuits to a specific `UNKNOWN_FORMAT` error ("Internal spaces are not allowed in identifiers…") before the string reaches the CIN validator. This is the only place that rejection lives, so the validator itself stays a pure 21-char checker.

## Why the cap is 500 (and why it truncates, not warns)
PRD §5.1C sets a "reasonable MVP cap, e.g. 500 non-empty lines." 500 is the value chosen: at roughly 21 characters per CIN, that is ~10 KB of input and ~10 K result objects in the DOM — comfortably fast for a static browser page, and a hard ceiling that prevents the user from accidentally pasting 50 000 rows and freezing the tab.

`checkIdentifiers` processes the **first 500** non-empty identifiers and skips the rest. This is a deliberate product decision, not an MCA rule: processing all 50 000 lines in the DOM is the very freeze the cap exists to prevent, and "we warned you but did it anyway" gives the user no real information. Instead the summary panel shows an explicit note — "Processed 500 of N — M skipped (limit is 500 per check.)" — so nothing is silent, and the skipped count tells the user exactly how much they should paste next time.

## Why duplicates are tagged, not deduplicated
If the same normalized identifier appears on more than one line, subsequent occurrences are flagged with a "Duplicate" tag and counted in the summary ("N duplicates"). Each row keeps its own result: deduplicating silently would hide lines the user actually pasted, and a bulk check is the place to *show* repeated identifiers, not to remove them.

## Why `FLC` = "Foreign Company (Public)" and not "Financial Lease Company"
A common misreading of the 3-letter CIN segment treats `FLC` as "Financial Lease Company." MOSPI's CIN documentation explicitly defines `FLC` as the classification code for a **public limited foreign company incorporated in India** (e.g., a foreign PLC that has registered with the RoC). This project follows that definition. If a different meaning is later confirmed in an MCA source, the data entry in `company-category-codes.js` is the single place to update.

## Why `UT` maps to Uttarakhand with an ambiguity warning
MCA Bulletin Jan 2023 Table 17 uses `UT` as the state code for **Uttarakhand**. However, in some older CINs predating that table, `UT` appears as a generic "Union Territory" catch-all for entities registered under the central RoC without a specific state/UT code. The implementation follows the MCA 2023 table (canonical: `UK`, alias: `UT` → Uttarakhand) and carries a `warning` string in the data entry so the UI can surface the ambiguity to the user rather than silently resolving it.

## Trade-offs / limitations
- Industry codes shown as raw values (no NIC description dataset bundled) — kept honest per PRD.
- State/category codes limited to the documented MCA tables; anything else is an explicit "unrecognized" error, never a guess.
- Internal-space rejection happens at the pipeline layer, not inside `validateCin`; callers that invoke `validateCin` directly with a string containing spaces will see a length error instead of the pipeline's specific message. The UI always goes through `checkIdentifiers`, so users are never shown the misleading error.
