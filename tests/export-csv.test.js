import { describe, it, expect } from 'vitest';
import { exportCsv } from '../src/utils/export-csv.js';

function makeResult(over = {}) {
  return {
    originalInput: 'L17110MH1973PLC019786',
    normalizedInput: 'L17110MH1973PLC019786',
    type: 'CIN',
    isValid: true,
    errors: [],
    warnings: [],
    decoded: {
      entityType: 'Company',
      listingStatus: 'Listed',
      industryCode: '17110',
      stateCode: 'MH',
      stateName: 'Maharashtra',
      incorporationYear: '1973',
      companyCategoryCode: 'PLC',
      companyCategoryName: 'Public Limited Company',
      registrationNumber: '019786',
    },
    ...over,
  };
}

describe('exportCsv', () => {
  it('emits a header row plus one data row for a single result', () => {
    const csv = exportCsv([makeResult()]);
    const lines = csv.split('\n');
    expect(lines[0]).toBe(
      'originalInput,normalizedInput,type,isValid,errors,warnings,entityType,listingStatus,industryCode,stateCode,stateName,incorporationYear,companyCategoryCode,companyCategoryName,registrationNumber',
    );
    expect(lines).toHaveLength(2);
    expect(lines[1]).toContain('L17110MH1973PLC019786');
    expect(lines[1]).toContain('Maharashtra');
  });

  it('has no MCA status column', () => {
    const header = exportCsv([makeResult()]).split('\n')[0];
    expect(header).not.toMatch(/mca/i);
  });

  it('wraps fields containing commas in double quotes', () => {
    const r = makeResult();
    r.decoded.stateName = 'Maharashtra, Mumbai';
    const row = exportCsv([r]).split('\n')[1];
    expect(row).toContain('"Maharashtra, Mumbai"');
  });

  it('escapes internal quotes by doubling them', () => {
    const r = makeResult();
    r.decoded.stateName = 'Says "Hi"';
    const row = exportCsv([r]).split('\n')[1];
    expect(row).toContain('"Says ""Hi"""');
  });

  it('joins multiple error messages with semicolons and quotes them', () => {
    const r = makeResult({
      isValid: false,
      errors: [
        { code: 'CIN_UNKNOWN_STATE', message: "State code 'XX' is not recognized." },
        { code: 'CIN_INVALID_REG', message: 'Registration number must contain 6 digits.' },
      ],
    });
    const row = exportCsv([r]).split('\n')[1];
    // Semicolon-joined; single quotes don't require CSV quoting, so it's unquoted
    expect(row).toContain('State code \'XX\' is not recognized.; Registration number must contain 6 digits.');
  });

  it('quotes the errors cell when a message contains a comma', () => {
    const r = makeResult({
      isValid: false,
      errors: [{ code: 'CIN_INVALID_REG', message: 'must be, 6 digits' }],
    });
    const row = exportCsv([r]).split('\n')[1];
    expect(row).toContain('"must be, 6 digits"');
  });

  it('renders null/undefined decoded fields as empty cells', () => {
    const r = makeResult();
    r.decoded.listingStatus = null;
    r.decoded.industryCode = undefined;
    const row = exportCsv([r]).split('\n')[1];
    // Neither should emit "null" / "undefined"
    expect(row).not.toContain('null');
    expect(row).not.toContain('undefined');
  });

  it('returns just the header for a non-array input', () => {
    expect(exportCsv(null)).toContain('originalInput');
  });
});
