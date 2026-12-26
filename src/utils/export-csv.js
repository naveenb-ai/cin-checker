/**
 * Convert an array of validation result objects into a CSV string.
 *
 * Columns are fixed (originalInput, normalizedInput, type, isValid, errors,
 * warnings, entityType, and decoded fields). EVERY data cell is wrapped in
 * double quotes; internal quotes are doubled. Values starting with
 * `=`, `+`, `-`, `@` or a tab are apostrophe-prefixed so spreadsheets
 * cannot execute them as formulas. There is deliberately NO "MCA status"
 * column. An empty result array yields no content (the UI disables the
 * button instead of downloading a header-only file).
 */

import { quoteCell } from './export-cells.js';

const COLUMNS = [
  'originalInput',
  'normalizedInput',
  'type',
  'isValid',
  'errors',
  'warnings',
  'entityType',
  'listingStatus',
  'industryCode',
  'stateCode',
  'stateName',
  'incorporationYear',
  'companyCategoryCode',
  'companyCategoryName',
  'registrationNumber',
];

function rowValues(result) {
  const d = result.decoded || {};
  return {
    originalInput: result.originalInput,
    normalizedInput: result.normalizedInput,
    type: result.type,
    isValid: result.isValid,
    // Errors joined with "; " per the export spec.
    errors: (result.errors || []).map((e) => e.message).join('; '),
    warnings: (result.warnings || []).join('; '),
    entityType: d.entityType,
    listingStatus: d.listingStatus,
    industryCode: d.industryCode,
    stateCode: d.stateCode ?? d.rawStateCode,
    stateName: d.stateName,
    incorporationYear: d.incorporationYear,
    companyCategoryCode: d.companyCategoryCode,
    companyCategoryName: d.companyCategoryName,
    registrationNumber: d.registrationNumber,
  };
}

export function exportCsv(results) {
  if (!Array.isArray(results) || results.length === 0) {
    // No data to download — the UI disables the button in this case.
    return '';
  }
  const lines = [COLUMNS.join(',')];
  for (const result of results) {
    const values = rowValues(result);
    lines.push(COLUMNS.map((col) => quoteCell(values[col])).join(','));
  }
  return lines.join('\n');
}

export default exportCsv;
