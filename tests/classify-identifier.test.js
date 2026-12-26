import { describe, it, expect } from 'vitest';
import { classifyIdentifier } from '../src/engine/classify-identifier.js';

describe('classifyIdentifier', () => {
  it('classifies a valid CIN as CIN', () => {
    const res = classifyIdentifier('L17110MH1973PLC019786');
    expect(res.type).toBe('CIN');
  });

  it('classifies an LLPIN with hyphen as LLPIN', () => {
    const res = classifyIdentifier('AAA-1234');
    expect(res.type).toBe('LLPIN');
  });

  it('classifies an LLPIN without hyphen as LLPIN', () => {
    const res = classifyIdentifier('AAA1234');
    expect(res.type).toBe('LLPIN');
  });

  it('routes a CIN-shaped 20-char string to the CIN validator', () => {
    // PRD §10.1: classification is separate from validity — the CIN
    // validator is what reports the specific length error.
    const res = classifyIdentifier('L17110MH1973PLC01978');
    expect(res.type).toBe('CIN');
  });

  it('routes a CIN-shaped 22-char string to the CIN validator', () => {
    const res = classifyIdentifier('L17110MH1973PLC0197865');
    expect(res.type).toBe('CIN');
  });

  it('routes a 21-char string not starting with L/U to the CIN validator', () => {
    // The CIN validator reports the specific listing-character error.
    const res = classifyIdentifier('X17110MH1973PLC019786');
    expect(res.type).toBe('CIN');
  });

  it('classifies a short alphanumeric string as UNKNOWN', () => {
    const res = classifyIdentifier('L12345');
    expect(res.type).toBe('UNKNOWN');
  });

  it('classifies a hyphenated non-identifier as UNKNOWN', () => {
    const res = classifyIdentifier('not-an-identifier');
    expect(res.type).toBe('UNKNOWN');
  });

  it('classifies an empty string as UNKNOWN', () => {
    const res = classifyIdentifier('');
    expect(res.type).toBe('UNKNOWN');
  });
});
