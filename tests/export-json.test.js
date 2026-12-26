import { describe, it, expect } from 'vitest';
import { exportJson } from '../src/utils/export-json.js';

function makeResult(over = {}) {
  return {
    originalInput: 'L17110MH1973PLC019786',
    normalizedInput: 'L17110MH1973PLC019786',
    type: 'CIN',
    isValid: true,
    errors: [],
    warnings: [],
    decoded: { entityType: 'Company', registrationNumber: '019786' },
    verification: { method: 'local-format-validation', mcaChecked: false },
    ...over,
  };
}

describe('exportJson', () => {
  it('pretty-prints the raw result objects as a JSON array', () => {
    const json = exportJson([makeResult()]);
    const parsed = JSON.parse(json);
    expect(parsed).toHaveLength(1);
    expect(parsed[0].normalizedInput).toBe('L17110MH1973PLC019786');
    // Pretty-printed: contains indentation.
    expect(json).toContain('\n  ');
  });

  it('preserves leading zeros in registration numbers', () => {
    const parsed = JSON.parse(exportJson([makeResult()])).at(0);
    expect(parsed.decoded.registrationNumber).toBe('019786');
  });

  it('neutralizes user-controlled formula-like inputs', () => {
    const parsed = JSON.parse(
      exportJson([makeResult({ originalInput: '=cmd(1)', normalizedInput: '+CMD(1)' })]),
    );
    expect(parsed.at(0).originalInput).toBe("'=cmd(1)");
    expect(parsed.at(0).normalizedInput).toBe("'+CMD(1)");
  });

  it('returns empty content for an empty results array', () => {
    expect(exportJson([])).toBe('');
  });

  it('returns empty content for a non-array input', () => {
    expect(exportJson(null)).toBe('');
  });
});
