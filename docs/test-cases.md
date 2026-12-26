# Test Cases

Documents the test fixtures and expected behaviors for the validation engine and utilities. Populated in Phase 3.

## Classification routing (PRD §10.1)

Any all-alphanumeric string of 15–25 characters is routed to the CIN
validator so that wrong-length (20/22) and bad-segment inputs produce
**specific** CIN errors rather than a generic "unknown format". Inputs that
are not all-alphanumeric (hyphens, spaces, symbols) or that fall outside
that length band stay `UNKNOWN`. Classification is separate from validity —
a routed CIN candidate is still fully validated.

## CIN Fixtures

### Valid CINs
- `L17110MH1973PLC019786` — listed, MH, 1973, Public Limited
- `U62013MH2023PTC411571` — unlisted, MH, 2023, Private Limited
- `L85110KA1981PLC013115` — listed, KA, 1981, Public Limited
- `U72200KA1996PTC013574` — unlisted, KA, 1996, Private Limited

### Invalid CINs (one specific failure each)
- `L17110MH1973PLC01978` — 20 chars (`CIN_INVALID_LENGTH`)
- `L17110MH1973PLC0197865` — 22 chars (`CIN_INVALID_LENGTH`)
- `X17110MH1973PLC019786` — invalid listing char (`CIN_INVALID_LISTING`)
- `L1711AMH1973PLC019786` — non-numeric industry (`CIN_INVALID_INDUSTRY`)
- `L17110XX1973PLC019786` — unknown state `XX` (`CIN_UNKNOWN_STATE`)
- `L17110MH1973ABC019786` — non-numeric category (`CIN_UNKNOWN_CATEGORY`)
- `L17110MH1973PLC01978A` — non-numeric reg number (`CIN_INVALID_REG`)
- `L17110MH2099PLC019786` — future year (`CIN_FUTURE_YEAR`)

### Historical Alias Cases
- `U62013OR2020PTC000001` — `OR` = Odisha (canonical, no alias note)
- `U62013CG2019PTC000002` — `CG` = Chhattisgarh (canonical, no alias note)
- `U62013TS2015PTC000003` — `TS` alias → Telangana (`TG`)

### Edge Cases
- `l17110mh1973plc019786` — lowercase, valid after normalization
- `L17110 MH1973PLC019786` — internal space → pipeline error "Internal spaces are not allowed in identifiers"
- `L17110MH1973PLC0019786` — 7-digit registration segment: routed to the CIN validator, fails with `CIN_INVALID_LENGTH` (22 chars). Leading-zero preservation itself is covered by `L17110MH1973PLC019786` (reg `019786`) and the unit test in `tests/validate-cin.test.js`.

## LLPIN Fixtures

### Valid
- `AAA-1234`, `AAS-4092`, `BZZ-0001`

### Invalid
- `AA-1234` (2-letter prefix), `AAAA-1234` (4-letter prefix), `AAA-123` (3-digit suffix), `AAA-12345` (5-digit suffix), `AAA1234X` (invalid char)

### Normalization
- `aaa-1234` → `AAA-1234`
- `aaa1234` → `AAA-1234` + warning
- ` AAA-1234 ` → `AAA-1234` (trimmed)

## Bulk Input
- Single line, multiple lines with blanks, all-blank, 500 lines (at limit), 501 lines (`exceededLimit`), order preserved, duplicates kept.

## Pipeline (`checkIdentifiers`)
- Mixed valid/invalid batch → one result per non-empty line, summary derived from results.
- Line with internal spaces → `UNKNOWN_FORMAT` error "Internal spaces are not allowed…" (not a length error).
- 501 lines → `exceededLimit: true` + limit message; all rows still processed.
- All-blank input → zero results, blanks counted.
- Duplicates kept as separate rows; original + normalized values preserved.

## CSV Export
- Quoting of commas, escaping of quotes, semicolon-joined errors, null field handling.

---

## Phase 5 — Manual Acceptance Checklist (PRD §13)

Verified in the dev server, Dec 26 2026. All items **pass** unless noted.

### CIN (§13.1)
- [x] `L17110MH1973PLC019786` → valid, listed, MH, 1973, PLC
- [x] `U62013MH2023PTC411571` → valid, unlisted, MH, 2023, PTC
- [x] 20-char CIN → "CIN must contain exactly 21 characters (got 20)."
- [x] 22-char CIN → "CIN must contain exactly 21 characters (got 22)."
- [x] Invalid listing char (`X`) → "Listing character must be L or U (got 'X')."
- [x] Non-numeric industry → "Industry/activity segment must contain 5 digits."
- [x] Unknown state `XX` → "State code 'XX' is not recognized." (raw preserved)
- [x] Non-numeric year → "Incorporation year must contain 4 digits."
- [x] Future year `2099` → "Incorporation year 2099 is in the future relative to 2026 and is implausible."
- [x] Unknown category → "Company category code 'ZZZ' is not recognized." (raw preserved)
- [x] Non-numeric reg number → "Registration number must contain 6 digits."
- [x] Lowercase `l17110mh1973plc019786` → normalized, valid; original shown alongside
- [x] Surrounding whitespace → trimmed, valid
- [x] Internal space → "Internal spaces are not allowed in identifiers." (pipeline error, not a length error)
- [x] Empty input → "Your results will appear here."
- [x] Leading zero in reg number → preserved as string `019786`

### LLPIN (§13.2)
- [x] `AAA-1234`, `AAS-4092` → valid LLP
- [x] 2-letter / 4-letter prefix, 3-digit / 5-digit suffix, invalid char → specific "LLPIN must match…" error
- [x] Lowercase `aaa-1234` → `AAA-1234`, original shown
- [x] Hyphenless `AAA1234` → `AAA-1234` + warning "Hyphen missing in LLPIN input…"
- [x] ` AAA-1234 ` → trimmed, valid

### Bulk / UI (§13.3)
- [x] 1 valid CIN / 1 valid LLPIN / mixed batch → one result per line
- [x] Blank lines ignored and counted in the summary note
- [x] Duplicates kept as separate rows
- [x] 500 lines (at limit) → works; 501 lines → "Input limit is 500 identifiers — 501 provided…", all rows still processed
- [x] All-invalid batch → shown normally, summary reflects it
- [x] Empty textarea → empty state
- [x] Copy-all → clipboard receives TSV (3 rows, tab-separated verified by capturing `writeText` payload)
- [x] CSV download → correct quoting/escaping (unit-tested), no MCA column
- [x] Filters All/Valid/Invalid and entity filter + search-within-results all work
- [x] `aria-live` region announces "Checked N identifiers: X valid format, Y invalid."

### Visual / accessibility
- [x] No horizontal overflow at 360px and 390px (measured); 768/1280/1440 constrained by 1080px container, no fixed widths
- [x] Keyboard: skip link → textarea → actions → filters → search → copy/CSV → result copy buttons in tab order
- [x] `:focus-visible` outline on all interactive elements
- [x] Status shown by text badge + left border color (not color alone)
- [x] `prefers-reduced-motion` disables transitions and smooth scroll
- [x] Mobile touch targets raised to ≥ 44px (chips, inputs, buttons)

### Security / privacy (§12)
- [x] Zero external resource requests (`performance.getEntriesByType('resource')` shows no non-localhost fetches)
- [x] No user identifiers logged to console
- [x] No `localStorage` writes
- [x] All user content rendered via `textContent` / DOM APIs
- [x] CSV has no "MCA status" or "verified" column

### Disclaimer
- [x] "Format validated locally. MCA records have not been checked." on every result card
- [x] Footer: "A format and decoding utility; not an MCA record lookup."
- [x] No "100% accurate" / "official verification" claims anywhere
- [x] No claim of being an official FileSure product

### Known limitation (documented, not a defect)
- The embedded preview environment denies programmatic clipboard access (`NotAllowedError`), so the copy path was verified by capturing the `writeText` payload instead of reading it back; in a real browser (https) `navigator.clipboard.writeText` works and the `execCommand` fallback covers non-secure contexts.
