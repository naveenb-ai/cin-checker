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
  it('emits a header row plus one quoted data row for a single result', () => {
    const csv = exportCsv([makeResult()]);
    const lines = csv.split('\n');
    expect(lines[0]).toBe(
      'originalInput,normalizedInput,type,isValid,errors,warnings,entityType,listingStatus,industryCode,stateCode,stateName,incorporationYear,companyCategoryCode,companyCategoryName,registrationNumber',
    );
    expect(lines).toHaveLength(2);
    // Every data cell is now wrapped in double quotes, including plain ones.
    expect(lines[1]).toContain('"L17110MH1973PLC019786"');
    expect(lines[1]).toContain('"Maharashtra"');
    expect(lines[1]).toContain('"Company"');
  });

  it('has no MCA status column', () => {
    const header = exportCsv([makeResult()]).split('\n')[0];
    expect(header).not.toMatch(/mca/i);
  });

  it('quotes fields containing commas and doubles internal quotes', () => {
    const r = makeResult();
    r.decoded.stateName = 'Maharashtra, Mumbai';
    const row = exportCsv([r]).split('\n')[1];
    expect(row).toContain('"Maharashtra, Mumbai"');

    const r2 = makeResult();
    r2.decoded.stateName = 'Says "Hi"';
    expect(exportCsv([r2]).split('\n')[1]).toContain('"Says ""Hi"""');
  });

  it('neutralizes formula-like values with a leading apostrophe (CSV + JSON)', () => {
    const r = makeResult({ originalInput: '=cmd(1)', normalizedInput: '=CMD(1)' });
    const row = exportCsv([r]).split('\n')[1];
    expect(row).toContain(`"'=cmd(1)"`);
    expect(row).toContain(`"'=CMD(1)"`);
  });

  it('preserves leading zeros in registration numbers as quoted text', () => {
    const r = makeResult({ decoded: { ...makeResult().decoded, registrationNumber: '0019786' } });
    const row = exportCsv([r]).split('\n')[1];
    // Cell is quoted; the value round-trips with its leading zeros intact.
    expect(row).toContain('"0019786"');
  });

  it('joins multiple error messages with semicolons inside one quoted cell', () => {
    const r = makeResult({
      isValid: false,
      errors: [
        { code: 'CIN_UNKNOWN_STATE', message: "State code 'XX' is not recognized." },
        { code: 'CIN_INVALID_REG', message: 'Registration number must contain 6 digits.' },
      ],
    });
    const row = exportCsv([r]).split('\n')[1];
    expect(row).toContain('"State code \'XX\' is not recognized.; Registration number must contain 6 digits."');
  });

  it('renders null/undefined decoded fields as empty quoted cells', () => {
    const r = makeResult();
    r.decoded.listingStatus = null;
    r.decoded.industryCode = undefined;
    const row = exportCsv([r]).split('\n')[1];
    expect(row).not.toContain('null');
    expect(row).not.toContain('undefined');
  });

  it('returns empty content for an empty results array', () => {
    expect(exportCsv([])).toBe('');
  });

  it('returns empty content for a non-array input', () => {
    expect(exportCsv(null)).toBe('');
  });
});
