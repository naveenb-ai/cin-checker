# CIN & LLPIN Validation Rules & Research

This document records the official validation rules, format structures, source URLs, and authoritative state/UT and company classification tables adopted for the FileSure CIN & LLPIN Checker, in accordance with Phase 1.

> **Sources consulted:** Dec 26, 2026.
>
> Primary public references:
> - [MCA "Find LLPIN" service](https://www.mca.gov.in/content/mca/global/en/mca/fo-llp-services/find-llpin.html)
> - [MCA Master Data Services](https://www.mca.gov.in/content/mca/global/hi/mca/master-data/MDS.html)
> - [MoSPI ASI Instruction Manual 2023–24, p. 23](https://mospi.gov.in/sites/default/files/asi_results/Instruction-Manual-2023-24.pdf) — CIN 21-character structure
>
> State/UT and classification-code tables are drawn from **MCA Bulletin Jan 2023 (Table 17)** and **DCA General Circular 12/2000 (Annexure-II)**, per the instruction in the Phase 1 correction. Where no stable public URL exists for those two documents, the adopted rule is documented inline with the table name and date.

---

## 1. Corporate Identification Number (CIN) Structure

A CIN is exactly **21 characters** long, structured into 6 segments:

`L/U` + `XXXXX` + `XX` + `YYYY` + `XXX` + `XXXXXX`

| Positions | Length | Meaning | Example |
|-----------|--------|---------|---------|
| 1 | 1 | Listing status: `L` listed / `U` unlisted | `L` |
| 2–6 | 5 | Industry / activity code (NIC-based) | `17110` |
| 7–8 | 2 | State / UT code | `MH` |
| 9–12 | 4 | Incorporation year | `1973` |
| 13–15 | 3 | Company classification code | `PLC` |
| 16–21 | 6 | RoC registration number (string, preserves leading zeroes) | `019786` |

### 1.1 Listing status

- `L` = listed · `U` = unlisted. This is the **listing character encoded in the CIN**, not a real-time exchange check.

### 1.2 Industry / activity code

- Exactly 5 numeric characters. Displayed as the raw code.
- `00000` = **Diversified** (per DCA General Circular 12/2000). All other codes are shown raw with no NIC description (MVP scope — no NIC dataset is bundled).
- *Source:* [MoSPI ASI Instruction Manual 2023–24, p. 23](https://mospi.gov.in/sites/default/files/asi_results/Instruction-Manual-2023-24.pdf).

### 1.3 State / UT codes

Union of **MCA Bulletin Jan 2023 Table 17** and **DCA General Circular 12/2000 Annexure-II**. Where the two tables document the same state under different letters, all documented codes are accepted as **aliases** of one canonical code; the alias relationship is recorded in `src/data/state-codes.js`.

Canonical codes and their aliases (as implemented in `src/data/state-codes.js`):

| State / UT | Canonical | Aliases |
|---|---|---|
| Andhra Pradesh | `AP` | — |
| Assam | `AS` | — |
| Bihar | `BR` | — |
| Chandigarh | `CH` | — |
| Chhattisgarh | `CG` | `CT` |
| Dadra & Nagar Haveli and Daman & Diu | `DD` | `DH`, `DN` |
| Delhi | `DE` | — |
| Gujarat | `GA` | — |
| Himachal Pradesh | `HP` | — |
| Jammu & Kashmir | `JK` | — |
| Jharkhand | `JH` | — |
| Karnataka | `KA` | — |
| Kerala | `KL` | — |
| Ladakh | `LA` | — |
| Maharashtra | `MH` | — |
| Madhya Pradesh | `MP` | — |
| Manipur | `MN` | — |
| Meghalaya | `ML` | — |
| Nagaland | `NA` | — |
| Odisha | `OR` | `OD` |
| Punjab | `PB` | — |
| Rajasthan | `RJ` | — |
| Sikkim | `SK` | — |
| Tamil Nadu | `TN` | — |
| Telangana | `TG` | `TS` |
| Tripura | `TR` | — |
| Uttarakhand | `UK` | `UR`, `UT` |
| Uttar Pradesh | `UP` | — |
| West Bengal | `WB` | — |

**Note on `UT`:** In MCA Bulletin 2023 `UT` is used for **Uttarakhand**. In some older CINs it appears as a generic "Union Territory" catch-all. This implementation maps `UT` → Uttarakhand (canonical `UK`) and records the ambiguity in the data file's `warning` field so the UI can surface it.

Unrecognized codes → specific `CIN_UNKNOWN_STATE` error, never a guess.

### 1.4 Incorporation year

- Exactly 4 digits.
- A year later than the current calendar year is rejected as implausible (`CIN_FUTURE_YEAR`).
- Displayed exactly as encoded.

### 1.5 Company classification codes

Drawn from **DCA General Circular 12/2000 Annexure-II / MOSPI**, plus MCA Gazette for `OPC`:

| Code | Name |
|---|---|
| `GOI` | Government of India |
| `SGC` | State Government Company |
| `PLC` | Public Limited Company |
| `PTC` | Private Limited Company |
| `FLC` | Foreign Company (Public) — public limited foreign company incorporated in India (per MOSPI), **not** "financial lease company" |
| `FTC` | Foreign Company (Private) |
| `ULL` | Unlimited Liability Company (Public) |
| `ULT` | Unlimited Liability Company (Private) |
| `GAP` | General Association Public |
| `GAT` | General Association Private |
| `NPL` | Not for Profit |
| `OPC` | One Person Company (Gazette-listed CINs) |

Any unrecognized 3-letter code → `CIN_UNKNOWN_CATEGORY` error with the raw code preserved.

### 1.6 Registration number

- Exactly 6 digits, stored as a **string** to preserve leading zeroes.

---

## 2. LLPIN Structure

- **Canonical form:** `AAA-1234` (3 letters + hyphen + 4 digits).
- **Normalization:** Hyphenless input `AAA1234` is accepted and normalized to `AAA-1234`, with a warning added to the result. Normalization (trim → uppercase → hyphen insertion) runs *before* validation; the validator itself only ever sees the canonical shape, which keeps `validateLlpin` a pure format check.
- **`AAA-1234` is a synthetic test shape, not a real LLP.** It is used in samples and tests purely as a documented, unambiguous *shape* of a valid LLPIN; it does not identify any specific LLP, and this tool does not claim otherwise.
- **Fields not encoded:** LLPINs do not encode state, year, listing status, or company category. These fields are displayed as "Not encoded in LLPIN", never guessed.
- *Source:* [MCA Find LLPIN service](https://www.mca.gov.in/content/mca/global/en/mca/fo-llp-services/find-llpin.html).

---

## 3. Key Distinctions & Limitations

1. **Format validation ≠ MCA verification.** A structurally valid identifier proves only that it matches the documented pattern. It does **not** prove the entity exists, is active, or is in good standing. The UI displays: *"Format validated locally. MCA records have not been checked."* on every result.
2. **Unrecognized codes** produce a specific error rather than a guess. The raw code is preserved in the result.
3. **No live MCA lookup.** This MVP has zero network calls; all validation is client-side.
4. **Duplicate tagging and the 500-identifier cap are product decisions, not MCA rules.** No MCA source says "an identifier may appear N times" or "only check 500 identifiers." The app *chooses* to tag repeated identifiers as duplicates and to process only the first 500 non-empty lines (skipping the rest, with an explicit note), because that is the safe, fast behavior for a static browser page. These choices are documented in [`decisions.md`](./decisions.md), not in any MCA document.

---

## 4. Test fixtures (from MCA examples and documented public companies)

| CIN | Decoded |
|---|---|
| `L17110MH1973PLC019786` | Listed, Maharashtra, 1973, Public Limited |
| `U62013MH2023PTC411571` | Unlisted, Maharashtra, 2023, Private Limited |
| `L85110KA1981PLC013115` | Listed, Karnataka, 1981, Public Limited |
| `U72200KA1996PTC013574` | Unlisted, Karnataka, 1996, Private Limited |
| `AAA-1234` | LLP, valid LLPIN |
| `AAS-4092` | LLP, valid LLPIN (known MCA form example) |
