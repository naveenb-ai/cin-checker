/**
 * Classify a normalized (trimmed, uppercased) identifier string.
 *
 * Order: LLPIN pattern first (hyphen optional), then CIN candidate shape,
 * else UNKNOWN. Classification is separate from validity — a CIN candidate
 * still goes through the full validator, which is what produces the
 * segment-specific errors (including wrong-length CINs).
 */

// 3 letters, optional hyphen, 4 digits
const LLPIN_RE = /^[A-Z]{3}-?[0-9]{4}$/;
// All-alphanumeric strings of CIN-like length. Routed to the CIN validator
// so wrong-length and bad-segment inputs produce SPECIFIC errors
// (CIN_INVALID_LENGTH, CIN_INVALID_LISTING, …) rather than a generic
// "unknown format" — per PRD §10.1, classification ≠ validity.
const CIN_CANDIDATE_RE = /^[A-Z0-9]{15,25}$/;

export function classifyIdentifier(normalized) {
  if (typeof normalized !== 'string' || normalized.length === 0) {
    return { type: 'UNKNOWN', reason: 'Empty input is not a valid identifier.' };
  }

  if (LLPIN_RE.test(normalized)) {
    return { type: 'LLPIN', reason: 'Matches the documented LLPIN shape (3 letters + 4 digits, hyphen optional).' };
  }

  if (CIN_CANDIDATE_RE.test(normalized)) {
    return {
      type: 'CIN',
      reason: 'CIN-shaped input — routed to the CIN validator for segment-level checks (length and content are validated there).',
    };
  }

  return {
    type: 'UNKNOWN',
    reason:
      "Does not match a recognized CIN or LLPIN format. Expected: a 21-character CIN (L/U + 5 digits + 2 letters + 4 digits + 3 letters + 6 digits) or an LLPIN (3 letters + hyphen + 4 digits).",
  };
}

export default classifyIdentifier;
