/**
 * State / UT code mapping for CIN positions 7-8.
 *
 * Source: union of MCA Bulletin Jan 2023 (Table 17) and DCA General
 * Circular 12/2000 (Annexure-II). Where the two tables document the same
 * state under different letters, all codes are accepted as aliases of the
 * same canonical code. No codes are invented beyond these two tables.
 *
 * Entry shape:
 *   { code, name, isAlias, canonicalCode, source, [warning] }
 */

const MCA_2023 = 'MCA Bulletin Jan 2023 Table 17';
const CIRC_2000 = 'DCA General Circular 12/2000 Annexure-II';

// [code, name, source]
const CANONICAL = [
  ['AP', 'Andhra Pradesh', CIRC_2000],
  ['AS', 'Assam', CIRC_2000],
  ['BR', 'Bihar', CIRC_2000],
  ['CH', 'Chandigarh', CIRC_2000],
  ['CG', 'Chhattisgarh', CIRC_2000],
  ['DD', 'Dadra and Nagar Haveli and Daman and Diu', MCA_2023],
  ['DE', 'Delhi', MCA_2023],
  ['GA', 'Gujarat', CIRC_2000],
  ['HP', 'Himachal Pradesh', CIRC_2000],
  ['JK', 'Jammu and Kashmir', CIRC_2000],
  ['JH', 'Jharkhand', MCA_2023],
  ['KA', 'Karnataka', CIRC_2000],
  ['KL', 'Kerala', CIRC_2000],
  ['LA', 'Ladakh', MCA_2023],
  ['MH', 'Maharashtra', CIRC_2000],
  ['MP', 'Madhya Pradesh', CIRC_2000],
  ['MN', 'Manipur', CIRC_2000],
  ['ML', 'Meghalaya', CIRC_2000],
  ['NA', 'Nagaland', CIRC_2000],
  ['OR', 'Odisha', CIRC_2000],
  ['PB', 'Punjab', CIRC_2000],
  ['RJ', 'Rajasthan', CIRC_2000],
  ['SK', 'Sikkim', CIRC_2000],
  ['TN', 'Tamil Nadu', CIRC_2000],
  ['TG', 'Telangana', MCA_2023],
  ['TR', 'Tripura', CIRC_2000],
  ['UK', 'Uttarakhand', MCA_2023],
  ['UP', 'Uttar Pradesh', CIRC_2000],
  ['WB', 'West Bengal', CIRC_2000],
];

// [code, canonicalCode, source, warning?]
// `UT` is documented in MCA Bulletin 2023 as Uttarakhand, but in some older
// CINs it is used as a generic "Union Territory" catch-all. We adopt the
// MCA 2023 interpretation (Uttarakhand) as canonical and record the
// ambiguity in `warning` so downstream UI can surface it.
const ALIASES = [
  ['OD', 'OR', CIRC_2000],
  ['CT', 'CG', CIRC_2000],
  ['UR', 'UK', CIRC_2000],
  ['UT', 'UK', MCA_2023, 'UT is ambiguous: MCA 2023 uses it for Uttarakhand; some older CINs use it as a generic Union Territory. Mapped here as Uttarakhand.'],
  ['DH', 'DD', CIRC_2000],
  ['DN', 'DD', CIRC_2000],
  ['TS', 'TG', MCA_2023],
];

const STATE_CODES = {};

for (const [code, name, source] of CANONICAL) {
  STATE_CODES[code] = {
    code,
    name,
    isAlias: false,
    canonicalCode: code,
    source,
  };
}

for (const [code, canonicalCode, source, warning] of ALIASES) {
  STATE_CODES[code] = {
    code,
    name: STATE_CODES[canonicalCode].name,
    isAlias: true,
    canonicalCode,
    source,
    ...(warning ? { warning } : {}),
  };
}

/**
 * Look up a 2-letter state/UT code. Returns the entry object, or `null` if
 * the code is not in the documented MCA tables (callers raise
 * CIN_UNKNOWN_STATE).
 */
export function lookupStateCode(code) {
  return STATE_CODES[code] ?? null;
}

export { STATE_CODES };
