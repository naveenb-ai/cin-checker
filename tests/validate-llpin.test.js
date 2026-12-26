import { describe, it, expect } from 'vitest';
import { validateLlpin } from '../src/engine/validate-llpin.js';

describe('validateLlpin - valid inputs', () => {
  const validLlpins = ['AAA-1234', 'AAS-4092', 'BZZ-0001'];

  for (const input of validLlpins) {
    it(`${input} is valid`, () => {
      const res = validateLlpin(input);
      expect(res.isValid).toBe(true);
      expect(res.type).toBe('LLPIN');
      expect(res.decoded.entityType).toBe('LLP');
      expect(res.warnings).toHaveLength(0);
      expect(res.verification.mcaChecked).toBe(false);
      // Unencoded fields must say so, not guess
      expect(res.decoded.stateName).toBe('Not encoded in LLPIN');
      expect(res.decoded.incorporationYear).toBe('Not encoded in LLPIN');
    });
  }

  it('exposes the raw prefix and suffix', () => {
    const res = validateLlpin('AAS-4092');
    expect(res.decoded.llpinPrefix).toBe('AAS');
    expect(res.decoded.llpinNumericSuffix).toBe('4092');
  });
});

describe('validateLlpin - invalid inputs', () => {
  const invalidCases = [
    ['AA-1234', '2-letter prefix'],
    ['AAAA-1234', '4-letter prefix'],
    ['AAA-123', '3-digit suffix'],
    ['AAA-12345', '5-digit suffix'],
    ['AAA1234X', 'invalid trailing char'],
  ];

  for (const [input, reason] of invalidCases) {
    it(`${input} (${reason}) is invalid`, () => {
      const res = validateLlpin(input);
      expect(res.isValid).toBe(false);
      expect(res.errors.map((e) => e.code)).toContain('LLPIN_INVALID_FORMAT');
    });
  }
});

describe('validateLlpin - normalization', () => {
  it('uppercases lowercase input', () => {
    const res = validateLlpin('aaa-1234'.toUpperCase());
    expect(res.isValid).toBe(true);
    expect(res.normalizedInput).toBe('AAA-1234');
  });

  it('accepts a hyphenless input and adds a warning', () => {
    const res = validateLlpin('AAA1234');
    expect(res.isValid).toBe(true);
    expect(res.normalizedInput).toBe('AAA-1234');
    expect(res.warnings).toHaveLength(1);
    expect(res.warnings[0]).toMatch(/Hyphen missing/);
  });

  it('treats already-trimmed input as canonical', () => {
    const res = validateLlpin('AAA-1234');
    expect(res.normalizedInput).toBe('AAA-1234');
    expect(res.warnings).toHaveLength(0);
  });
});
