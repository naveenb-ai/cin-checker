import { describe, it, expect } from 'vitest';
import { filterResults } from '../src/ui/result-list.js';

function makeResult(over = {}) {
  return {
    originalInput: 'AAA-1234',
    normalizedInput: 'AAA-1234',
    type: 'LLPIN',
    isValid: true,
    errors: [],
    warnings: [],
    decoded: { entityType: 'LLP' },
    verification: { method: 'local-format-validation', mcaChecked: false },
    ...over,
  };
}

describe('filterResults', () => {
  it('treats search as a plain case-insensitive substring', () => {
    const results = [makeResult(), makeResult({ originalInput: 'BBB-2222', normalizedInput: 'BBB-2222' })];
    expect(filterResults(results, { search: 'bbB' }).length).toBe(1);
  });

  it('does not interpret search input as a regex (no crash, no matching)', () => {
    const results = [makeResult(), makeResult({ originalInput: 'CCC-3333', normalizedInput: 'CCC-3333' })];
    expect(filterResults(results, { search: '.*' })).toEqual([]);
    expect(filterResults(results, { search: '(abc' })).toEqual([]);
    // A literal query still matches as text.
    expect(filterResults(results, { search: 'aaa-1234' }).length).toBe(1);
  });
});
