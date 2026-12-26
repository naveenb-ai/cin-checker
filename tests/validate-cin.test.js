import { describe, it, expect } from 'vitest';
import { validateCin } from '../src/engine/validate-cin.js';

// referenceYear fixed so the "future year" check is deterministic in tests.
const REF = { referenceYear: 2026 };

describe('validateCin - valid inputs', () => {
  const validCins = [
    ['L17110MH1973PLC019786', 'MH', 'Maharashtra', 'PLC'],
    ['U62013MH2023PTC411571', 'MH', 'Maharashtra', 'PTC'],
    ['L85110KA1981PLC013115', 'KA', 'Karnataka', 'PLC'],
    ['U72200KA1996PTC013574', 'KA', 'Karnataka', 'PTC'],
  ];

  for (const [cin, stateCode, stateName, cat] of validCins) {
    it(`${cin} is valid with correct decoded fields`, () => {
      const res = validateCin(cin, REF);
      expect(res.isValid).toBe(true);
      expect(res.errors).toHaveLength(0);
      expect(res.type).toBe('CIN');
      expect(res.decoded.entityType).toBe('Company');
      expect(res.decoded.stateCode).toBe(stateCode);
      expect(res.decoded.stateName).toBe(stateName);
      expect(res.decoded.companyCategoryCode).toBe(cat);
      // Registration number preserved as a string
      expect(typeof res.decoded.registrationNumber).toBe('string');
      expect(res.verification.mcaChecked).toBe(false);
    });
  }

  it('lists/unlists based on the first character', () => {
    expect(validateCin('L17110MH1973PLC019786', REF).decoded.listingStatus).toBe('Listed');
    expect(validateCin('U62013MH2023PTC411571', REF).decoded.listingStatus).toBe('Unlisted');
  });

  it('labels industry code 00000 as Diversified', () => {
    const res = validateCin('U00000MH1999PTC012345', REF);
    expect(res.isValid).toBe(true);
    expect(res.decoded.industryCode).toBe('00000');
    expect(res.decoded.industryLabel).toBe('Diversified');
  });
});

describe('validateCin - invalid inputs', () => {
  const invalidCases = [
    ['L17110MH1973PLC01978', 'CIN_INVALID_LENGTH'],
    ['L17110MH1973PLC0197865', 'CIN_INVALID_LENGTH'],
    ['X17110MH1973PLC019786', 'CIN_INVALID_LISTING'],
    ['L1711AMH1973PLC019786', 'CIN_INVALID_INDUSTRY'],
    ['L17110XX1973PLC019786', 'CIN_UNKNOWN_STATE'],
    ['L17110MH1973ABC019786', 'CIN_UNKNOWN_CATEGORY'],
    ['L17110MH1973PLC01978A', 'CIN_INVALID_REG'],
    ['L17110MH2099PLC019786', 'CIN_FUTURE_YEAR'],
  ];

  for (const [cin, code] of invalidCases) {
    it(`${cin} is invalid with ${code}`, () => {
      const res = validateCin(cin, REF);
      expect(res.isValid).toBe(false);
      const codes = res.errors.map((e) => e.code);
      expect(codes).toContain(code);
      // Each error carries a human-readable message
      expect(res.errors.find((e) => e.code === code).message).toBeTruthy();
    });
  }

  it('collects multiple errors instead of stopping at the first', () => {
    // Bad listing + unknown state + unknown category, all in one row
    const res = validateCin('X99999XX9999ZZZ999999', REF);
    const codes = res.errors.map((e) => e.code);
    expect(codes).toContain('CIN_INVALID_LISTING');
    expect(codes).toContain('CIN_UNKNOWN_STATE');
    expect(codes).toContain('CIN_UNKNOWN_CATEGORY');
  });
});

describe('validateCin - historical aliases', () => {
  it('OR resolves to Odisha (canonical)', () => {
    const res = validateCin('U62013OR2020PTC000001', REF);
    expect(res.decoded.stateName).toBe('Odisha');
    expect(res.decoded.aliasNote).toBeNull();
  });

  it('CG resolves to Chhattisgarh (canonical)', () => {
    const res = validateCin('U62013CG2019PTC000002', REF);
    expect(res.decoded.stateName).toBe('Chhattisgarh');
    expect(res.decoded.aliasNote).toBeNull();
  });

  it('TS resolves to Telangana with an alias note', () => {
    const res = validateCin('U62013TS2015PTC000003', REF);
    expect(res.decoded.stateName).toBe('Telangana');
    expect(res.decoded.aliasNote).toMatch(/TS → TG/);
  });
});

describe('validateCin - edge cases', () => {
  it('lowercase input is valid after uppercasing', () => {
    const res = validateCin('l17110mh1973plc019786'.toUpperCase(), REF);
    expect(res.isValid).toBe(true);
  });

  it('internal space makes the identifier invalid (length check)', () => {
    // With the space preserved, the string is 22 chars, so the length check
    // fires. Internal-space rejection is a pipeline concern (Phase 4); the
    // pure validator here simply reports it invalid.
    const res = validateCin('L17110 MH1973PLC019786'.toUpperCase(), REF);
    expect(res.isValid).toBe(false);
    expect(res.errors.map((e) => e.code)).toContain('CIN_INVALID_LENGTH');
  });

  it('preserves a leading zero in the registration number as a string', () => {
    const res = validateCin('L17110MH1973PLC019786', REF);
    expect(res.decoded.registrationNumber).toBe('019786');
    expect(typeof res.decoded.registrationNumber).toBe('string');
  });
});
