import { describe, it, expect } from 'vitest';
import { normalize } from '../src/utils/normalize.js';

describe('normalize', () => {
  it('uppercases alphabetic characters', () => {
    const res = normalize('abc');
    expect(res.value).toBe('ABC');
    expect(res.wasChanged).toBe(true);
  });

  it('trims leading and trailing whitespace', () => {
    const res = normalize('  L17110MH1973PLC019786  ');
    expect(res.value).toBe('L17110MH1973PLC019786');
    expect(res.wasChanged).toBe(true);
  });

  it('flags internal whitespace without removing it', () => {
    const res = normalize('L17110 MH1973PLC019786');
    expect(res.hasInternalWhitespace).toBe(true);
    // Internal space preserved, not silently stripped
    expect(res.value).toBe('L17110 MH1973PLC019786');
  });

  it('handles empty string', () => {
    const res = normalize('');
    expect(res.value).toBe('');
    expect(res.wasChanged).toBe(false);
    expect(res.hasInternalWhitespace).toBe(false);
  });

  it('uppercases mixed-case input', () => {
    const res = normalize('l85110ka1981plc013115');
    expect(res.value).toBe('L85110KA1981PLC013115');
  });

  it('reports no change for already-clean input', () => {
    const res = normalize('AAA-1234');
    expect(res.value).toBe('AAA-1234');
    expect(res.wasChanged).toBe(false);
  });
});
