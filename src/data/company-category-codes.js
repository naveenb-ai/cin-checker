/**
 * Company classification/category code mapping for CIN positions 13-15.
 *
 * Source: DCA General Circular 12/2000 / MOSPI, plus MCA Gazette-listed
 * CINs (for OPC). No codes are invented beyond this list.
 *
 * Entry shape: { code, name, source }
 */

const CIRC_2000 = 'DCA General Circular 12/2000 / MOSPI';
const GAZETTE = 'MCA Gazette';

const COMPANY_CATEGORY_CODES = {
  GOI: { code: 'GOI', name: 'Government of India', source: CIRC_2000 },
  SGC: { code: 'SGC', name: 'State Government Company', source: CIRC_2000 },
  PLC: { code: 'PLC', name: 'Public Limited Company', source: CIRC_2000 },
  PTC: { code: 'PTC', name: 'Private Limited Company', source: CIRC_2000 },
  // FLC = public limited foreign company incorporated in India (per MOSPI).
  // This is NOT a "financial lease company".
  FLC: {
    code: 'FLC',
    name: 'Foreign Company (Public)',
    source: CIRC_2000,
  },
  FTC: {
    code: 'FTC',
    name: 'Foreign Company (Private)',
    source: CIRC_2000,
  },
  ULL: {
    code: 'ULL',
    name: 'Unlimited Liability Company (Public)',
    source: CIRC_2000,
  },
  ULT: {
    code: 'ULT',
    name: 'Unlimited Liability Company (Private)',
    source: CIRC_2000,
  },
  GAP: { code: 'GAP', name: 'General Association Public', source: CIRC_2000 },
  GAT: { code: 'GAT', name: 'General Association Private', source: CIRC_2000 },
  NPL: { code: 'NPL', name: 'Not for Profit', source: CIRC_2000 },
  // OPC is not in the 2000 annexure; it appears in Gazette-listed CINs.
  OPC: { code: 'OPC', name: 'One Person Company', source: GAZETTE },
};

/**
 * Look up a 3-letter company category code. Returns the entry object, or
 * `null` if the code is not in the documented list (callers raise
 * CIN_UNKNOWN_CATEGORY).
 */
export function lookupCompanyCategoryCode(code) {
  return COMPANY_CATEGORY_CODES[code] ?? null;
}

export { COMPANY_CATEGORY_CODES };
