/**
 * Validate and decode a normalized LLPIN.
 *
 * Canonical form: AAA-1234 (3 letters + hyphen + 4 digits). A hyphenless
 * input AAA1234 is accepted, normalized to canonical form, and carries a
 * warning. LLPINs do not encode state/year/listing/category — those
 * fields read "Not encoded in LLPIN".
 */
const LLPIN_CANONICAL_RE = /^[A-Z]{3}-[0-9]{4}$/;
const LLPIN_HYPHENLESS_RE = /^[A-Z]{3}[0-9]{4}$/;

export function validateLlpin(normalized) {
  const errors = [];
  const warnings = [];
  const decoded = { entityType: 'LLP' };

  let canonical = normalized;

  if (LLPIN_HYPHENLESS_RE.test(normalized)) {
    canonical = normalized.slice(0, 3) + '-' + normalized.slice(3);
    warnings.push(`Hyphen missing in LLPIN input. Normalized to ${canonical} format.`);
  }

  const notEncoded = 'Not encoded in LLPIN';
  decoded.llpinPrefix = canonical.slice(0, 3);
  decoded.llpinNumericSuffix = canonical.slice(4);
  decoded.stateName = notEncoded;
  decoded.incorporationYear = notEncoded;
  decoded.listingStatus = notEncoded;
  decoded.companyCategoryName = notEncoded;

  if (!LLPIN_CANONICAL_RE.test(canonical)) {
    errors.push({
      code: 'LLPIN_INVALID_FORMAT',
      field: 'llpin',
      message: 'LLPIN must match the documented 3-letter/4-digit format (AAA-1234).',
    });
  }

  return {
    originalInput: normalized,
    normalizedInput: canonical,
    type: 'LLPIN',
    isValid: errors.length === 0,
    errors,
    warnings,
    decoded,
    verification: {
      method: 'local-format-validation',
      mcaChecked: false,
    },
  };
}

export default validateLlpin;
