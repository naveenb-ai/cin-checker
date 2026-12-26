import { describe, it, expect } from 'vitest';
import { parseBulkInput } from '../src/utils/parse-bulk-input.js';

describe('parseBulkInput', () => {
  it('returns a single line for a single identifier', () => {
    const res = parseBulkInput('L17110MH1973PLC019786');
    expect(res.lines).toEqual(['L17110MH1973PLC019786']);
    expect(res.exceededLimit).toBe(false);
    expect(res.blankLineCount).toBe(0);
  });

  it('splits multiple lines with blank lines between them', () => {
    const res = parseBulkInput('AAA-1234\n\nBBB-2222\n\n');
    expect(res.lines).toEqual(['AAA-1234', 'BBB-2222']);
    // split() turns each trailing \n into an extra empty segment
    expect(res.blankLineCount).toBe(3);
    expect(res.exceededLimit).toBe(false);
  });

  it('returns empty lines and blankLineCount > 0 for all-blank input', () => {
    const res = parseBulkInput('\n\n\n');
    expect(res.lines).toEqual([]);
    expect(res.blankLineCount).toBe(4);
    expect(res.exceededLimit).toBe(false);
  });

  it('handles CRLF line endings', () => {
    const res = parseBulkInput('AAA-1234\r\nBBB-2222\r\n');
    expect(res.lines).toEqual(['AAA-1234', 'BBB-2222']);
  });

  it('trims leading/trailing whitespace on each line', () => {
    const res = parseBulkInput('  AAA-1234  \n  BBB-2222  ');
    expect(res.lines).toEqual(['AAA-1234', 'BBB-2222']);
  });

  it('keeps duplicates as separate rows', () => {
    const res = parseBulkInput('AAA-1234\nAAA-1234\nAAA-1234');
    expect(res.lines).toHaveLength(3);
    expect(res.lines).toEqual(['AAA-1234', 'AAA-1234', 'AAA-1234']);
  });

  it('preserves input order', () => {
    const res = parseBulkInput('ZZZ-9999\nAAA-1234\nMMM-5555');
    expect(res.lines).toEqual(['ZZZ-9999', 'AAA-1234', 'MMM-5555']);
  });

  it('sets exceededLimit to true when lines exceed the max', () => {
    const text = Array.from({ length: 501 }, (_, i) => `AAA-${String(i + 1).padStart(4, '0')}`).join('\n');
    const res = parseBulkInput(text, { maxLines: 500 });
    expect(res.exceededLimit).toBe(true);
    expect(res.lines).toHaveLength(501);
  });

  it('does not set exceededLimit at exactly the limit', () => {
    const text = Array.from({ length: 500 }, (_, i) => `AAA-${String(i + 1).padStart(4, '0')}`).join('\n');
    const res = parseBulkInput(text, { maxLines: 500 });
    expect(res.exceededLimit).toBe(false);
    expect(res.lines).toHaveLength(500);
  });

  it('handles non-string input gracefully', () => {
    const res = parseBulkInput(null);
    expect(res.lines).toEqual([]);
  });
});
