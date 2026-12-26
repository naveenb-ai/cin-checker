import { describe, it, expect } from 'vitest';
import { formatResult } from '../src/utils/format-result.js';

function makeResult(over = {}) {
  return {
    originalInput: 'L85110XX1981PLC013115',
    normalizedInput: 'L85110XX1981PLC013115',
    type: 'CIN',
    isValid: false,
    errors: [{ code: 'CIN_UNKNOWN_STATE', field: 'stateCode', message: "State code 'XX' is not recognized." }],
    warnings: [],
    decoded: {
      entityType: 'Company',
      listingStatus: 'Listed',
      industryCode: '85110',
      rawStateCode: 'XX',
      stateName: 'Unrecognized',
      incorporationYear: '1981',
      companyCategoryCode: 'PLC',
      companyCategoryName: 'Public Limited Company',
      registrationNumber: '013115',
    },
    verification: { method: 'local-format-validation', mcaChecked: false },
    ...over,
  };
}

describe('formatResult', () => {
  it('flags invalid records with decoded fields as a partial decode', () => {
    const view = formatResult(makeResult());
    expect(view.partialDecode).toBe(true);
  });

  it('does not flag valid records as partial decodes', () => {
    const view = formatResult(makeResult({ isValid: true, errors: [] }));
    expect(view.partialDecode).toBe(false);
  });

  it('does not flag unknown-format records as partial decodes', () => {
    const view = formatResult(
      makeResult({ type: 'UNKNOWN', decoded: {} }),
    );
    expect(view.partialDecode).toBe(false);
  });

  it('does not flag an invalid record with no decoded fields as a partial decode', () => {
    const view = formatResult(makeResult({ decoded: {} }));
    expect(view.partialDecode).toBe(false);
  });

  it('still carries the status label and verification note', () => {
    const view = formatResult(makeResult());
    expect(view.statusLabel).toBe('Invalid');
    expect(view.verificationNote).toMatch(/MCA records have not been checked/i);
  });
});
