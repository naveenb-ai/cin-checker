import { describe, it, expect } from 'vitest';
import { checkIdentifiers } from '../src/engine/check-identifiers.js';

describe('checkIdentifiers', () => {
  it('produces a result for every non-empty line in a mixed batch', () => {
    const text = 'L17110MH1973PLC019786\nAAA-1234\nnot-an-identifier\nU62013XX2023PTC411571';
    const { results, summary } = checkIdentifiers(text);
    expect(results).toHaveLength(4);
    expect(summary.total).toBe(4);
    // First two valid, two invalid (unknown + unknown-state)
    expect(results[0].isValid).toBe(true);
    expect(results[0].type).toBe('CIN');
    expect(results[1].type).toBe('LLPIN');
    expect(results[2].type).toBe('UNKNOWN');
    expect(results[3].isValid).toBe(false);
  });

  it('derives summary counts from results (company vs LLP split)', () => {
    const text = 'L17110MH1973PLC019786\nU72200KA1996PTC013574\nAAA-1234';
    const { summary, results } = checkIdentifiers(text);
    expect(summary.companies).toBe(2);
    expect(summary.llps).toBe(1);
    expect(summary.valid).toBe(3);
    expect(summary.invalid).toBe(0);
    expect(summary.total).toBe(results.length);
  });

  it('rejects an identifier with internal spaces with a specific error', () => {
    const { results } = checkIdentifiers('L17110 MH1973PLC019786');
    expect(results).toHaveLength(1);
    expect(results[0].isValid).toBe(false);
    const codes = results[0].errors.map((e) => e.code);
    expect(codes).toContain('UNKNOWN_FORMAT');
    expect(results[0].errors[0].message).toMatch(/Internal spaces are not allowed/);
    // Must NOT be a length error
    expect(codes).not.toContain('CIN_INVALID_LENGTH');
  });

  it('reports exceededLimit and a message for 501 lines', () => {
    const text = Array.from({ length: 501 }, (_, i) => `AAA-${String(i + 1).padStart(4, '0')}`).join('\n');
    const { exceededLimit, limitMessage, results } = checkIdentifiers(text);
    expect(exceededLimit).toBe(true);
    expect(limitMessage).toMatch(/Input limit is 500 identifiers/);
    // Not silently truncated — all rows still processed
    expect(results).toHaveLength(501);
  });

  it('does not exceed the limit at exactly 500 lines', () => {
    const text = Array.from({ length: 500 }, (_, i) => `AAA-${String(i + 1).padStart(4, '0')}`).join('\n');
    const { exceededLimit, limitMessage } = checkIdentifiers(text);
    expect(exceededLimit).toBe(false);
    expect(limitMessage).toBeNull();
  });

  it('handles all-blank input: zero results, blank lines counted', () => {
    const { results, summary, blankLineCount, exceededLimit } = checkIdentifiers('   \n\n  \n');
    expect(results).toHaveLength(0);
    expect(summary.total).toBe(0);
    expect(blankLineCount).toBeGreaterThan(0);
    expect(exceededLimit).toBe(false);
  });

  it('keeps duplicates as separate rows', () => {
    const { results, summary } = checkIdentifiers('AAA-1234\nAAA-1234\nAAA-1234');
    expect(results).toHaveLength(3);
    expect(summary.total).toBe(3);
    expect(results.map((r) => r.normalizedInput)).toEqual(['AAA-1234', 'AAA-1234', 'AAA-1234']);
  });

  it('handles empty string input', () => {
    const { results, summary, exceededLimit } = checkIdentifiers('');
    expect(results).toHaveLength(0);
    expect(summary.total).toBe(0);
    expect(exceededLimit).toBe(false);
  });

  it('preserves the original input alongside the normalized value', () => {
    const { results } = checkIdentifiers('aaa-1234');
    expect(results[0].originalInput).toBe('aaa-1234');
    expect(results[0].normalizedInput).toBe('AAA-1234');
  });
});
