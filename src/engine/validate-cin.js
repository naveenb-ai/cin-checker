import { lookupStateCode } from '../data/state-codes.js';
import { lookupCompanyCategoryCode } from '../data/company-category-codes.js';

/**
 * Validate and decode a normalized 21-character CIN string.
 *
 * Pure: same input → same output. No DOM, no network. Collects ALL
 * segment errors rather than stopping at the first, and preserves raw
 * segments that are themselves well-formed even when other segments fail.
 */
export function validateCin(normalized, { referenceYear = new Date().getFullYear() } = {}) {
  const errors = [];
  const decoded = { entityType: 'Company' };

  const addError = (code, field, message) => {
    errors.push({ code, field, message });
  };

  // Length
  if (normalized.length !== 21) {
    addError('CIN_INVALID_LENGTH', 'length', `CIN must contain exactly 21 characters (got ${normalized.length}).`);
  }

  // Only segment-check when the length allows the positions to exist.
  if (normalized.length === 21) {
    // 1. Listing status
    const listing = normalized[0];
    if (listing === 'L') {
      decoded.listingStatus = 'Listed';
    } else if (listing === 'U') {
      decoded.listingStatus = 'Unlisted';
    } else {
      decoded.listingStatus = null;
      addError('CIN_INVALID_LISTING', 'listingStatus', `Listing character must be L or U (got '${listing}').`);
    }

    // 2. Industry code (positions 2-6)
    const industry = normalized.slice(1, 6);
    if (/^[0-9]{5}$/.test(industry)) {
      decoded.industryCode = industry;
      if (industry === '00000') {
        decoded.industryLabel = 'Diversified';
      }
    } else {
      decoded.industryCode = industry;
      addError('CIN_INVALID_INDUSTRY', 'industryCode', 'Industry/activity segment must contain 5 digits.');
    }

    // 3. State/UT code (positions 7-8)
    const stateCode = normalized.slice(6, 8);
    const state = lookupStateCode(stateCode);
    if (state) {
      decoded.rawStateCode = state.code;
      decoded.stateCode = state.canonicalCode;
      decoded.stateName = state.name;
      decoded.aliasNote = state.isAlias
        ? `Historical alias: ${state.code} → ${state.canonicalCode}`
        : null;
      if (state.warning) {
        decoded.aliasNote = state.warning;
      }
    } else {
      decoded.rawStateCode = stateCode;
      decoded.stateName = 'Unrecognized';
      addError('CIN_UNKNOWN_STATE', 'stateCode', `State code '${stateCode}' is not recognized.`);
    }

    // 4. Incorporation year (positions 9-12)
    const year = normalized.slice(8, 12);
    if (/^[0-9]{4}$/.test(year)) {
      const yearNum = Number(year);
      if (yearNum > referenceYear) {
        addError(
          'CIN_FUTURE_YEAR',
          'incorporationYear',
          `Incorporation year ${year} is in the future relative to ${referenceYear} and is implausible.`,
        );
      }
      decoded.incorporationYear = year;
    } else {
      addError('CIN_INVALID_YEAR', 'incorporationYear', 'Incorporation year must contain 4 digits.');
    }

    // 5. Company category code (positions 13-15)
    const categoryCode = normalized.slice(12, 15);
    const category = lookupCompanyCategoryCode(categoryCode);
    decoded.companyCategoryCode = categoryCode;
    if (category) {
      decoded.companyCategoryName = category.name;
    } else {
      decoded.companyCategoryName = 'Unrecognized';
      addError('CIN_UNKNOWN_CATEGORY', 'companyCategoryCode', `Company category code '${categoryCode}' is not recognized.`);
    }

    // 6. Registration number (positions 16-21)
    const reg = normalized.slice(15, 21);
    if (/^[0-9]{6}$/.test(reg)) {
      // Keep as a string to preserve leading zeros.
      decoded.registrationNumber = reg;
    } else {
      decoded.registrationNumber = reg;
      addError('CIN_INVALID_REG', 'registrationNumber', 'Registration number must contain 6 digits.');
    }
  }

  return {
    originalInput: normalized,
    normalizedInput: normalized,
    type: 'CIN',
    isValid: errors.length === 0,
    errors,
    warnings: [],
    decoded,
    verification: {
      method: 'local-format-validation',
      mcaChecked: false,
    },
  };
}

export default validateCin;
