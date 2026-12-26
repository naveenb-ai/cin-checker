# Product Requirements Document (PRD)

## FileSure-style CIN & LLPIN Checker

**Document version:** 1.0\
**Project type:** Front-end web application\
**Primary audience:** Chartered accountants, company secretaries,
lawyers, founders, business owners, students\
**Target deployment:** Public HTTPS website\
**Status:** Implementation-ready product specification

------------------------------------------------------------------------

## 1. Product summary

Build a fast, trustworthy, responsive web application that accepts
multiple Indian Corporate Identity Numbers (CINs) and Limited Liability
Partnership Identification Numbers (LLPINs), one identifier per line,
validates their **format and embedded structure**, and explains each
identifier in a readable result.

The application must clearly distinguish:

-   **Format validation:** whether the identifier matches the documented
    CIN or LLPIN structure.
-   **Decoded information:** facts encoded in the identifier, such as
    entity type, state code and incorporation year.
-   **Official/current verification:** whether the entity is currently
    active, its registered name, directors, filings or other MCA
    master-data facts. This project does **not** perform this
    verification unless a future, authorized MCA/FileSure data API is
    integrated.

Never imply that a structurally valid identifier proves that a company
is active, genuine, compliant, or currently registered.

### 1.1 Primary user story

> As a professional or business user, I want to paste a list of CINs and
> LLPINs and quickly understand which identifiers have valid formats,
> what their components mean, and exactly why any invalid entry failed.

### 1.2 Success criteria

-   A first-time user can understand the page without instructions.
-   Users can paste one or many identifiers.
-   Each non-empty input receives an individual result.
-   Valid identifiers are decoded consistently.
-   Invalid identifiers show actionable, specific error messages.
-   The interface works on mobile and desktop.
-   No API key or account is required for core functionality.
-   The application does not fabricate MCA status or company records.
-   All core validation works offline in the browser.

------------------------------------------------------------------------

## 2. Scope

### 2.1 In scope (MVP)

1.  Single-page checker.
2.  Multiline input: one CIN or LLPIN per line.
3.  Input normalization that is conservative and transparent.
4.  CIN structural validation and decoding.
5.  LLPIN structural validation and decoding where the format
    specification is sufficiently established.
6.  Per-row valid/invalid status.
7.  Detailed validation errors.
8.  Company/LLP classification.
9.  Listed/unlisted classification for CIN based on the listing
    character.
10. State/UT decoding from the CIN state code.
11. Incorporation year decoding.
12. Company category/type decoding from the CIN company-status segment.
13. Bulk result summary.
14. Copy results and CSV export.
15. Empty, loading/processing, error, and large-input states.
16. Responsive accessible interface.
17. Unit tests for validation and decoding.
18. README with setup, rules, limitations and deployment instructions.

### 2.2 Explicitly out of scope

-   MCA login, scraping, CAPTCHA bypass or automated access to protected
    services.
-   Fetching live company master data.
-   Confirming company/LLP active, struck-off, dissolved or closed
    status.
-   Confirming actual registered name, directors, address, charges,
    filings or financials.
-   Legal, tax, compliance or investment advice.
-   User accounts, authentication, database, saved history or payments.
-   Uploading documents.
-   Claiming that a valid format means an identifier exists in MCA
    records.

### 2.3 Future enhancements (not MVP)

-   Official/licensed company-data API integration, after API terms and
    credentials are confirmed.
-   Optional live record lookup with a separate "Verified against
    source" status and timestamp.
-   XLSX upload, PDF report and shareable results.
-   Recent local history (only with explicit user consent).
-   International company identifier support.

------------------------------------------------------------------------

## 3. CIN and LLPIN domain rules

**Implementation rule:** Treat the official MCA documentation or another
authoritative, current source as the source of truth. Record source URLs
and the date checked in `docs/validation-rules.md`. Do not rely only on
examples from blogs or assume every code list is exhaustive.

### 3.1 CIN structure

A CIN is commonly represented as 21 characters:

`L/U` + 5-digit industry/activity code + 2-letter state code + 4-digit
incorporation year + 3-letter ownership/listing-related segment +
6-digit registration number.

Illustrative example:

`L17110MH1973PLC019786`

Expected positions (1-based):

  Positions     Length Meaning                        Example
  ----------- -------- ------------------------------ ----------
  1                  1 Listing status character       `L`
  2--6               5 Industry/activity code         `17110`
  7--8               2 State/UT code                  `MH`
  9--12              4 Incorporation year             `1973`
  13--15             3 Company category/status code   `PLC`
  16--21             6 Registration number            `019786`

The segments must be decoded separately. Do not label the 3-character
segment as simply "ownership" without explaining the exact
interpretation adopted by the source/rules.

#### Listing status

-   `L` = listed.
-   `U` = unlisted.

This indicates the listing character encoded in the CIN. It is not a
real-time stock-exchange listing check.

#### State/UT code

Maintain a centralized, documented mapping table for recognized MCA CIN
state/UT codes. At minimum, research and test all supported codes,
including historical/legacy codes if authoritative references establish
them.

Examples: - `MH` --- Maharashtra - `DL` --- Delhi - `TN` --- Tamil
Nadu - `KA` --- Karnataka

Unknown state codes must return a specific error or "Unrecognized state
code"; do not guess.

#### Company category/status segment

Create a documented lookup table based on authoritative references.
Common examples include: - `PLC` --- Public Limited Company - `PTC` ---
Private Limited Company - `OPC` --- One Person Company (confirm exact
source terminology and applicability)

Other codes may represent government companies, Section 8 companies, or
other legal/company classifications. Do not infer unsupported
categories. If a syntactically valid but unmapped segment is
encountered, show "Unrecognized company category code" and preserve the
raw code.

#### Industry/activity code

-   Validate that the segment is exactly five numeric characters.
-   Do not claim to decode its business description unless a verified,
    complete classification dataset is included.
-   MVP may display "Industry/activity code: 17110" without inventing a
    description.
-   If a reliable official mapping is researched and bundled, display
    the description and cite its source in the documentation.

#### Incorporation year

-   Must be four digits.
-   Apply a sensible range check only if supported by authoritative
    rules. Avoid assuming a hard-coded current-year limit will remain
    correct forever.
-   A future year should be rejected or flagged as implausible, not
    silently accepted.
-   Display the year exactly as encoded.

#### Registration number

-   Must be six numeric characters.
-   Preserve leading zeroes. Treat it as a string, never as a number.

### 3.2 LLPIN structure

The commonly used LLPIN format is 3 letters, a hyphen, and 4 digits,
e.g. `AAA-1234`. Research and verify this against authoritative MCA
documentation before implementation.

MVP handling: - Normalize case to uppercase. - Permit an optional hyphen
only if the authoritative format confirms whether it is mandatory;
preferred canonical display is `AAA-1234`. - Validate the three-letter
prefix and four-digit numeric suffix. - Do not decode the prefix into a
state, year, listing status or company type unless an authoritative
specification explicitly supports that meaning. - Result entity type:
"LLP". - Fields not encoded or not supported must display "Not encoded
in LLPIN" rather than guessed values.

### 3.3 Validation result semantics

Use three distinct concepts:

1.  **Valid format** --- structure and recognized coded segments pass
    local validation.
2.  **Invalid format** --- structural issue or unsupported/invalid code
    detected.
3.  **Not verified against MCA** --- always visible as a disclaimer for
    the MVP.

Do not use "MCA verified", "active", "registered", or "genuine" as a
result unless a future trusted data source actually checks that fact.

### 3.4 Normalization policy

For each line: - Trim leading/trailing whitespace. - Convert alphabetic
characters to uppercase. - Preserve internal characters initially so
malformed input can be explained. - Do not silently remove arbitrary
punctuation or characters. - If spaces occur inside an identifier,
either reject with a clear message or apply a clearly documented
normalization rule; prefer rejecting internal whitespace to avoid
changing user input unexpectedly. - Blank lines are ignored and are not
counted as invalid records. - Duplicate identifiers are retained as
separate input rows in the MVP; optionally mark duplicates in a later
enhancement.

------------------------------------------------------------------------

## 4. Users and UX principles

### 4.1 Target users

-   CAs and CA-firm staff
-   Company Secretaries
-   Corporate/legal professionals
-   Founders and business owners
-   Students and researchers

### 4.2 UX principles

-   Professional, calm, precise and information-dense without feeling
    crowded.
-   Strong hierarchy: page purpose → input → action → summary → detailed
    results.
-   Use clear labels, not unexplained jargon.
-   Use status text and icons in addition to color.
-   Errors should explain both the problem and the expected format.
-   Never show fake loading or fake API verification.
-   Avoid marketing claims such as "100% accurate" or "official
    verification".

### 4.3 Visual direction

Use a clean business-intelligence aesthetic suitable for a corporate
data product: - Light neutral background. - White or near-white
surfaces. - Dark charcoal/navy text. - One restrained green/teal accent
for primary actions and valid states. - Red/orange only for errors or
warnings. - Subtle borders, moderate corner radii, restrained shadows. -
Clear sans-serif typography (system font stack is acceptable). -
Consistent spacing scale and readable line lengths.

Do not copy FileSure branding, logo, proprietary assets or exact website
layout. Create an original interface that feels appropriate for a
professional business-data product.

------------------------------------------------------------------------

## 5. Information architecture and page specification

The MVP is a **single-page application**. Do not create unnecessary
routes or login pages.

### 5.1 Page: CIN / LLPIN Checker (`/`)

#### A. Header

-   Product name: "CIN & LLPIN Checker".
-   Short descriptor: "Decode and validate Indian company identifiers".
-   Small "Format checker" label or equivalent.
-   Optional compact "About" anchor linking to the explanation section.
-   No login/signup controls.

#### B. Hero / introduction

-   Headline explaining the benefit.
-   One-sentence instruction: paste one CIN or LLPIN per line.
-   A concise note that the tool checks identifier format and decodes
    embedded fields; it does not verify live MCA records.

#### C. Input panel

-   Multiline textarea with a helpful placeholder containing one CIN and
    one LLPIN example.
-   Label: "Enter CINs or LLPINs".
-   Helper text: "One identifier per line. Blank lines are ignored."
-   Character/line count where useful.
-   Primary button: "Check identifiers".
-   Secondary action: "Load sample".
-   Clear button, disabled when input is empty.
-   Keyboard accessibility; button activation by keyboard.
-   Input limit: set a reasonable MVP cap, e.g. 500 non-empty lines.
    Explain the cap before processing. Do not freeze the browser on very
    large input.

#### D. Summary panel

Shown after processing: - Total identifiers processed. - Valid format
count. - Invalid count. - Company count. - LLP count. - Optional note if
blank lines were ignored. Summary counts must be derived from actual
result objects, never separately maintained in a way that can become
inconsistent.

#### E. Results section

-   Heading: "Results".
-   Filter controls: All, Valid, Invalid; optional Company/LLP filter if
    it remains simple.
-   Search within results (optional but recommended for bulk lists).
-   Responsive table on desktop and stacked result cards on mobile.
-   Each result includes:
    -   Original input (or normalized display plus original if changed).
    -   Valid/invalid status.
    -   Entity type if determinable.
    -   Decoded fields.
    -   Specific validation messages.
    -   "Format only --- not MCA verified" note.
-   Provide a clear empty state before any validation: "Your results
    will appear here."
-   If all rows are invalid, show the results normally; do not hide
    them.

#### F. Result details

For a valid CIN: - Identifier - Status: Valid format - Entity type:
Company - Listing status: Listed / Unlisted - State/UT - Incorporation
year - Company category/type (decoded from the 3-letter segment) -
Industry/activity code (raw code; description only if supported) -
Registration number - Verification note: "Format validated locally. MCA
records have not been checked."

For a valid LLPIN: - Identifier - Status: Valid format - Entity type:
LLP - LLPIN prefix (raw) - Numeric suffix (raw) - Any additional field
only if authoritative documentation confirms it - Fields not encoded:
"Not encoded in LLPIN" - Same verification note.

For an invalid identifier: - Status: Invalid - Detected type, if
confidently detectable; otherwise "Unknown" - One or more specific
errors, such as: - "CIN must contain exactly 21 characters." - "Listing
character must be L or U." - "Industry/activity segment must contain 5
digits." - "State code 'XX' is not recognized." - "Incorporation year
must contain 4 digits." - "Company category code 'XYZ' is not
recognized." - "Registration number must contain 6 digits." - "LLPIN
must match the documented 3-letter/4-digit format." - "Internal spaces
are not allowed." - Where practical, show expected structure.

#### G. Result actions

-   Copy all results as tab-separated text or a readable summary.
-   Download CSV.
-   Copy individual identifier/result.
-   Buttons must work and provide accessible success feedback
    (e.g. "Copied").
-   CSV must escape commas, quotes and line breaks correctly.
-   Export should include original input, normalized identifier, type,
    validity, decoded fields and error messages.
-   Do not export a fake "MCA status" field.

#### H. Educational "How it works" section

-   Briefly explain CIN segments.
-   Explain LLPIN at a high level.
-   Explain format validation versus official verification.
-   Link to the sources documented in `docs/validation-rules.md`.
-   Keep the main task above this section.

#### I. Footer

-   Product name.
-   "A format and decoding utility; not an MCA record lookup."
-   GitHub repository link after repository is created.
-   No invented company affiliation or claim that this is an official
    FileSure product.

### 5.2 Other routes

No other pages are required for MVP. The "How it works" content can be
an in-page section or expandable panel. A custom 404 page is unnecessary
for a one-page static deployment, but the app should not break if an
unknown path is opened.

------------------------------------------------------------------------

## 6. Functional requirements

  -----------------------------------------------------------------------
  ID                      Requirement             Priority
  ----------------------- ----------------------- -----------------------
  FR-01                   Accept multiline        Must
                          CIN/LLPIN input         

  FR-02                   Ignore blank lines      Must

  FR-03                   Normalize case and      Must
                          outer whitespace        

  FR-04                   Identify CIN vs LLPIN   Must

  FR-05                   Validate CIN length and Must
                          segment structure       

  FR-06                   Validate LLPIN          Must
                          structure against       
                          researched rules        

  FR-07                   Decode listing status   Must

  FR-08                   Decode recognized state Must
                          code                    

  FR-09                   Decode incorporation    Must
                          year                    

  FR-10                   Decode recognized       Must
                          company category code   

  FR-11                   Preserve industry code  Must
                          and registration number 
                          as strings              

  FR-12                   Return specific error   Must
                          messages                

  FR-13                   Display a result for    Must
                          every non-empty line    

  FR-14                   Display summary counts  Must

  FR-15                   Copy results            Should

  FR-16                   Export CSV              Should

  FR-17                   Filter valid/invalid    Should
                          results                 

  FR-18                   Load sample input       Should

  FR-19                   Handle large input      Must
                          safely                  

  FR-20                   Explain that no MCA     Must
                          lookup occurs           
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 7. Technical architecture

### 7.1 Recommended stack

Use a small static front-end application:

-   **Vite** --- development server and production build.
-   **Vanilla JavaScript (ES modules)** --- validation logic and UI
    behavior.
-   **HTML5** --- semantic structure.
-   **CSS3** --- responsive styling.
-   **Vitest** --- unit tests for validation functions.
-   **ESLint** --- basic JavaScript linting (optional but recommended).
-   **Prettier** --- consistent formatting (optional).

Why this stack: - No backend is required for local format validation. -
No API key or database is needed. - Lightweight and fast. - Easy to
explain and modify in a live interview. - Easy to deploy to GitHub
Pages, Netlify or Vercel.

Do not add React, Tailwind, a database, authentication, or a server
unless there is a concrete requirement. Avoid unnecessary dependencies.

### 7.2 API keys and external services

**MVP requires zero API keys.**

No API calls are needed to validate the structure or decode fields
embedded in a CIN/LLPIN.

Deployment may require a free account with the chosen host and GitHub,
but no secret key should be committed to the repository.

If a future official/company-data API is considered: - First confirm
that FileSure or the API provider offers an authorized endpoint for this
use. - Confirm terms, rate limits, permitted use and attribution. -
Store secrets only in host environment variables or a secure backend. -
Never place private API keys in browser JavaScript or commit them to
Git. - Separate "local format validation" from "live record lookup" in
the UI. - Do not invent endpoint URLs, credentials, response formats or
API availability.

### 7.3 Data flow

1.  User enters multiline text.
2.  UI splits it into lines.
3.  Blank lines are discarded; original line numbers are retained for
    diagnostics if useful.
4.  Each input is normalized conservatively.
5.  Identifier classifier determines CIN, LLPIN or unknown.
6.  Appropriate pure validation function runs.
7.  Decoder returns structured fields and errors.
8.  UI renders one result per non-empty input.
9.  Summary is derived from results.
10. User may copy or export results.

All validation functions should be pure: same input → same output, with
no DOM access or network calls.

------------------------------------------------------------------------

## 8. Repository and file structure

Create the following structure:

``` text
cinsight-checker/
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── .gitignore
├── .editorconfig
├── .prettierrc.json
├── eslint.config.js
├── README.md
├── LICENSE
├── public/
│   └── favicon.svg
├── src/
│   ├── main.js
│   ├── styles/
│   │   ├── reset.css
│   │   ├── variables.css
│   │   ├── layout.css
│   │   ├── components.css
│   │   └── responsive.css
│   ├── data/
│   │   ├── state-codes.js
│   │   └── company-category-codes.js
│   ├── utils/
│   │   ├── normalize.js
│   │   ├── classify-identifier.js
│   │   ├── validate-cin.js
│   │   ├── validate-llpin.js
│   │   ├── parse-bulk-input.js
│   │   ├── export-csv.js
│   │   └── format-result.js
│   └── components/
│       ├── input-panel.js
│       ├── summary-panel.js
│       ├── result-list.js
│       └── result-card.js
├── tests/
│   ├── normalize.test.js
│   ├── classify-identifier.test.js
│   ├── validate-cin.test.js
│   ├── validate-llpin.test.js
│   ├── parse-bulk-input.test.js
│   └── export-csv.test.js
├── docs/
│   ├── validation-rules.md
│   ├── test-cases.md
│   └── decisions.md
└── ai-chats/
    └── README.md
```

Notes: - `ai-chats/` must contain genuine, unedited Markdown exports of
the actual AI conversations used for the project. Do not fabricate or
reconstruct transcripts. - Keep the state and category mappings in data
files rather than scattering `if` statements throughout the app. -
`docs/validation-rules.md` must list the authoritative references, exact
rules adopted, date checked, and any unresolved ambiguity. - `LICENSE`
should use a license you are comfortable publishing under; do not claim
third-party datasets are yours.

------------------------------------------------------------------------

## 9. Data contracts

### 9.1 Validation result object

Use a consistent object shape:

``` js
{
  originalInput: "L17110MH1973PLC019786",
  normalizedInput: "L17110MH1973PLC019786",
  type: "CIN", // "LLPIN" | "UNKNOWN"
  isValid: true,
  errors: [],
  warnings: [],
  decoded: {
    entityType: "Company",
    listingStatus: "Listed",
    industryCode: "17110",
    stateCode: "MH",
    stateName: "Maharashtra",
    incorporationYear: "1973",
    companyCategoryCode: "PLC",
    companyCategoryName: "Public Limited Company",
    registrationNumber: "019786"
  },
  verification: {
    method: "local-format-validation",
    mcaChecked: false
  }
}
```

For LLPIN, only populate fields established by authoritative
documentation. Use `null` for fields that are not encoded, not guessed
values.

For unknown input, use `type: "UNKNOWN"`, `isValid: false`, a clear
error and an empty or null `decoded` object.

### 9.2 Error model

Errors should be structured internally:

``` js
{
  code: "INVALID_STATE_CODE",
  field: "stateCode",
  message: "State code 'XX' is not recognized."
}
```

The UI displays `message`; tests assert stable `code` values.

------------------------------------------------------------------------

## 10. Validation logic requirements

### 10.1 Classification

Do not classify solely by length if a safer pattern check is possible.

Suggested order: 1. Normalize. 2. If it matches the documented LLPIN
shape, route to LLPIN validator. 3. Else if length/shape suggests CIN,
route to CIN validator so it can return segment-specific errors. 4.
Otherwise return a helpful unsupported-format error.

Avoid a classifier that labels every 21-character random string as a CIN
without validation; classification and validity are separate.

### 10.2 CIN validation

Validation should collect multiple errors where possible rather than
stopping at the first failure.

Checks: - Exactly 21 characters. - Character 1 is `L` or `U`. -
Characters 2--6 are digits. - Characters 7--8 are in the documented
state-code mapping. - Characters 9--12 are digits and a plausible year
under documented rules. - Characters 13--15 are in the documented
category-code mapping, or produce a clear unknown-code error. -
Characters 16--21 are digits. - Preserve raw segments in the result even
if another segment is invalid, when safe to do so.

A structurally correct CIN with an unknown category/state code must not
be marked fully valid.

### 10.3 LLPIN validation

-   Implement only after confirming the authoritative LLPIN
    specification.
-   Validate exact canonical pattern and allowed characters.
-   Return LLP entity type when the pattern is recognized.
-   Do not invent a state, year, listing status or company category from
    LLPIN.
-   If source documentation reveals additional rules, document and test
    them.

### 10.4 Bulk processing

-   Split on newline.
-   Preserve input order.
-   Ignore empty/whitespace-only lines.
-   Set a documented maximum (recommended 500 non-empty rows).
-   If limit exceeded, show a clear message and do not silently
    truncate.
-   Handle duplicates deterministically.
-   A malformed row must not prevent other rows from being processed.

------------------------------------------------------------------------

## 11. Accessibility and responsive requirements

-   Semantic headings and landmarks.
-   Every textarea/button/filter has an accessible name.
-   Keyboard-only operation.
-   Visible focus states.
-   Sufficient text/background contrast.
-   Do not communicate validity by color alone.
-   Use `aria-live` for concise processing/result announcements where
    appropriate.
-   Respect reduced-motion preferences.
-   On narrow screens, convert wide tables to stacked cards or a
    deliberate horizontally scrollable region.
-   Touch targets should be comfortable.
-   No horizontal page overflow at common mobile widths.

Test at approximately: - 360px mobile width. - 390px mobile width. -
768px tablet width. - 1280px desktop width. - 1440px wide desktop width.

------------------------------------------------------------------------

## 12. Performance, privacy and security

-   No server and no network request for core validation.
-   No user input sent to analytics or third parties.
-   Do not store pasted identifiers in local storage by default.
-   Avoid logging user-entered identifiers to the console.
-   Render user input using safe text APIs (`textContent`), not
    unsanitized `innerHTML`.
-   CSV export must correctly escape values.
-   Avoid evaluating input as code.
-   Limit bulk rows to prevent accidental browser overload.
-   Keep dependencies minimal and current.
-   Do not include secrets in source control.

------------------------------------------------------------------------

## 13. Test plan and acceptance criteria

### 13.1 CIN tests

Use documented test fixtures, including: - A known correctly structured
listed CIN. - A known correctly structured unlisted CIN. - Wrong length
(20 and 22 characters). - Invalid listing character. - Non-numeric
industry code. - Unknown state code. - Non-numeric year. -
Future/implausible year according to documented policy. - Unknown
category code. - Non-numeric registration number. - Lowercase input. -
Leading/trailing whitespace. - Internal whitespace. - Empty input. -
Leading zero in registration number.

### 13.2 LLPIN tests

-   Known valid LLPIN fixture from an authoritative source.
-   Too few/many prefix letters.
-   Too few/many digits.
-   Missing or misplaced hyphen, according to documented canonical rule.
-   Lowercase input.
-   Whitespace.
-   Invalid characters.
-   Empty input.

### 13.3 Bulk/UI tests

-   One valid CIN.
-   One valid LLPIN.
-   Mixed valid and invalid identifiers.
-   Blank lines between identifiers.
-   Duplicate identifiers.
-   500 rows.
-   More than 500 rows.
-   All-invalid batch.
-   Empty textarea.
-   Copy and CSV export.
-   Mobile layout and keyboard navigation.

### 13.4 Definition of done

The project is ready to submit only when: - \[ \] All documented
validation rules are implemented. - \[ \] All test cases pass. - \[ \]
No unsupported decoding claims are shown. - \[ \] Every non-empty input
gets a result. - \[ \] Empty and oversized input are handled clearly. -
\[ \] Copy and CSV actions work. - \[ \] Layout is responsive and
accessible. - \[ \] Public live URL works without login. - \[ \] Public
GitHub repository contains the complete source. - \[ \] README explains
installation, testing, deployment and limitations. - \[ \]
`docs/validation-rules.md` includes authoritative sources. - \[ \]
Original AI conversation exports are saved in `ai-chats/`. - \[ \]
Demonstration video is recorded and publicly accessible by link.

------------------------------------------------------------------------

## 14. Local development and commands

Expected setup:

``` bash
npm install
npm run dev
```

Expected scripts in `package.json`:

``` json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest",
    "lint": "eslint .",
    "format": "prettier --write ."
  }
}
```

Suggested dependencies: - Runtime: none required for the validation
engine. - Development: `vite`, `vitest`, `eslint`, `prettier`.

Install only the tools actually used. Do not add a large UI framework
for this small application.

------------------------------------------------------------------------

## 15. Deployment

Recommended options: 1. **Vercel** --- connect the public GitHub
repository; use the Vite preset; build command `npm run build`; output
directory `dist`. 2. **Netlify** --- connect GitHub; build command
`npm run build`; publish directory `dist`. 3. **GitHub Pages** ---
possible with a Vite base-path configuration matching the repository
path.

Deployment requirements: - HTTPS. - Public access without signing in. -
No environment variables required for MVP. - Verify the production URL
in a private/incognito browser. - Test mobile layout on the deployed
site, not only localhost. - Confirm refresh/direct navigation does not
produce a 404.

------------------------------------------------------------------------

## 16. Project documentation

### README.md must contain

-   Project overview.
-   Features.
-   Screenshots or GIF (optional).
-   Tech stack.
-   Requirements.
-   Installation and local run commands.
-   Test commands.
-   Build command.
-   Deployment steps.
-   Validation scope and limitations.
-   Sources for CIN/LLPIN rules.
-   A clear note that it does not query MCA records.

### docs/validation-rules.md must contain

-   Source name and URL.
-   Date accessed.
-   Exact CIN structure.
-   State/UT code mapping and source.
-   Category-code mapping and source.
-   LLPIN format and source.
-   Any uncertain or unsupported fields.
-   Examples used for tests.

### docs/decisions.md must contain

-   Why a static front end was chosen.
-   Why no API key/backend is needed.
-   Why format validation is separated from official verification.
-   Design choices and accessibility decisions.
-   Any trade-offs or limitations.

------------------------------------------------------------------------

## 17. AI-assisted development expectations

Use AI as a development partner, not as an unquestioned source of truth.

Workflow: 1. Ask AI to research the official format and provide source
links. 2. Independently inspect the sources and record the adopted
rules. 3. Ask AI to implement small, reviewable modules. 4. Request
tests alongside validation logic. 5. Run tests and inspect edge cases.
6. Challenge any unsupported assumptions or invented code mappings. 7.
Keep the genuine, unedited AI chat exports required by the hiring task.
8. Be prepared to explain the architecture and change a feature live.

Do not ask AI to fabricate chat transcripts, test results, API
availability, official verification, or source citations.

------------------------------------------------------------------------

## 18. Implementation sequence for the coding agent

Build in this order and do not skip validation research:

**Phase 1 --- Research** - Verify CIN and LLPIN formats from
authoritative sources. - Verify all state/UT and category mappings. -
Write `docs/validation-rules.md`. - List unresolved ambiguities rather
than guessing.

**Phase 2 --- Project scaffold** - Create Vite project and the agreed
file structure. - Add scripts and test configuration. - Confirm
`npm run dev` and `npm run build` work.

**Phase 3 --- Validation engine** - Implement normalization and
classification. - Implement CIN validator and decoder. - Implement LLPIN
validator. - Add unit tests and fixtures. - Do not build the full UI
until tests establish the rules.

**Phase 4 --- Interface** - Build semantic page structure. - Implement
input, sample data, results, summaries and errors. - Add filters, copy
and CSV export. - Add mobile and accessibility refinements.

**Phase 5 --- Quality assurance** - Run all tests and lint. - Test all
acceptance cases manually. - Verify no false claims of MCA
verification. - Check responsive behavior and performance.

**Phase 6 --- Release** - Write README. - Push public GitHub
repository. - Deploy. - Test public URL in an incognito window and on
mobile. - Export actual AI chats into `ai-chats/`. - Record the
demonstration video.

------------------------------------------------------------------------

## 19. Instructions to the AI coding agent

You are helping implement this PRD. Follow these rules:

1.  Read the entire PRD before writing code.
2.  Do not blindly assume that example formats or code mappings are
    complete.
3.  Research and cite authoritative CIN/LLPIN rules before implementing
    them.
4.  Do not invent API endpoints, API keys, MCA statuses, state codes or
    company category codes.
5.  Keep format validation separate from live record verification.
6.  Prefer small modules and pure functions.
7.  Write unit tests for every validation rule and edge case.
8.  Explain important implementation decisions briefly.
9.  Do not create unnecessary frameworks, backend services or
    dependencies.
10. Do not claim a feature is complete until it has been run and tested.
11. If a rule is uncertain, stop and report the uncertainty instead of
    guessing.
12. Preserve this PRD's scope. Ask before adding major features.
13. Optimize for a polished, professional, responsive result that a CA
    or legal professional can use confidently.
14. At each phase, summarize files changed, commands run, test outcomes
    and remaining work.

**First task for the coding agent:** Complete Phase 1 (research) and
produce `docs/validation-rules.md` with source URLs and a concise list
of confirmed rules and unresolved questions. Do not start implementation
until the rules are documented.
