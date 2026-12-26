/**
 * Input normalization. Conservative and transparent: trims outer whitespace,
 * uppercases letters, and reports whether anything changed. Internal
 * whitespace is NOT removed — callers reject it at classification time.
 */
export function normalize(input) {
  if (typeof input !== 'string') {
    return { value: '', wasChanged: false, hasInternalWhitespace: false };
  }
  const trimmed = input.trim();
  const value = trimmed.toUpperCase();
  return {
    value,
    wasChanged: value !== input,
    hasInternalWhitespace: /\s/.test(trimmed),
  };
}

export default normalize;
