import { parseBulkInput } from '../utils/parse-bulk-input.js';
import { normalize } from '../utils/normalize.js';
import { classifyIdentifier } from './classify-identifier.js';
import { validateCin } from './validate-cin.js';
import { validateLlpin } from './validate-llpin.js';

/**
 * End-to-end pipeline: raw multiline text → per-line results + derived
 * summary. Per PRD §7.3: split/trim/drop-blanks (parseBulkInput) →
 * normalize → reject internal whitespace → classify → validate.
 *
 * `summary` is always derived from `results` — never maintained
 * separately.
 */

function unknownResult(line, value, message) {
  return {
    originalInput: line,
    normalizedInput: value,
    type: 'UNKNOWN',
    isValid: false,
    errors: [{ code: 'UNKNOWN_FORMAT', field: 'input', message }],
    warnings: [],
    decoded: {},
    verification: { method: 'local-format-validation', mcaChecked: false },
  };
}

function processLine(line) {
  const { value, hasInternalWhitespace } = normalize(line);

  // Blank/whitespace-only lines never reach here (parseBulkInput drops
  // them). Internal spaces inside an identifier are rejected with a
  // specific error — not a misleading length/structure failure.
  if (hasInternalWhitespace) {
    return unknownResult(
      line,
      value,
      'Internal spaces are not allowed in identifiers. Remove the spaces or split the value onto one line each.',
    );
  }

  const { type, reason } = classifyIdentifier(value);
  let result;
  if (type === 'CIN') {
    result = validateCin(value);
  } else if (type === 'LLPIN') {
    result = validateLlpin(value);
  } else {
    return unknownResult(line, value, reason);
  }

  // The validators set originalInput to the normalized value; the
  // pipeline restores the true original so the UI can show both.
  result.originalInput = line;
  result.normalizedInput = value;
  return result;
}

function deriveSummary(results) {
  const total = results.length;
  const valid = results.filter((r) => r.isValid).length;
  return {
    total,
    valid,
    invalid: total - valid,
    duplicates: results.filter((r) => r.isDuplicate).length,
    companies: results.filter((r) => r.decoded?.entityType === 'Company').length,
    llps: results.filter((r) => r.decoded?.entityType === 'LLP').length,
  };
}

export function checkIdentifiers(rawText, { limit = 500 } = {}) {
  const { lines, blankLineCount } = parseBulkInput(rawText, { maxLines: limit });

  // Cap: process the first `limit` lines, skip the rest, and say so.
  const skipped = lines.length - limit;
  const seen = new Set();
  const results = lines.slice(0, limit).map((line) => {
    const result = processLine(line);
    if (seen.has(result.normalizedInput)) {
      result.isDuplicate = true;
    } else {
      seen.add(result.normalizedInput);
    }
    return result;
  });

  const summary = deriveSummary(results);
  const limitMessage =
    skipped > 0
      ? `Processed ${limit} of ${lines.length} — ${skipped} skipped (limit is ${limit} per check.)`
      : null;

  return { results, summary, blankLineCount, exceededLimit: skipped > 0, limitMessage };
}

export default checkIdentifiers;
