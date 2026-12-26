/**
 * Build a downloadable JSON export of the raw §9.1 result objects,
 * pretty-printed. `originalInput` / `normalizedInput` come straight from
 * user text, so both are formula-neutralized before serialization.
 * An empty result array yields no content.
 */

import { neutralizeFormula } from './export-cells.js';

export function exportJson(results) {
  if (!Array.isArray(results) || results.length === 0) {
    return '';
  }
  const payload = results.map((result) => ({
    ...result,
    originalInput: neutralizeFormula(result.originalInput),
    normalizedInput: neutralizeFormula(result.normalizedInput),
  }));
  return JSON.stringify(payload, null, 2);
}

export default exportJson;
