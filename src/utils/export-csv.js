/**
 * Convert an array of validation result objects into a CSV string.
 *
 * Columns are fixed (originalInput, normalizedInput, type, isValid, errors,
 * warnings, entityType, and decoded fields). Fields containing commas,
 * quotes, or newlines are wrapped in double quotes; internal quotes are
 * doubled. There is deliberately NO "MCA status" column.
 */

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

function escapeCell(value) {
  const text = value == null ? '' : String(value);
  if (/[",\n\r]/.test(text)) {
    return '"' + text.replace(/"/g, '""') + '"';
  }
  return text;
}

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
  if (!Array.isArray(results)) {
    return COLUMNS.join(',');
  }
  const lines = [COLUMNS.join(',')];
  for (const result of results) {
    const values = rowValues(result);
    lines.push(COLUMNS.map((col) => escapeCell(values[col])).join(','));
  }
  return lines.join('\n');
}

export default exportCsv;
