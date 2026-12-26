/**
 * Split a multiline string into identifier lines for bulk processing.
 *
 * - Splits on `\n` and `\r\n`.
 * - Trims each line; ignores whitespace-only lines (but counts them).
 * - Preserves input order; duplicates are kept as separate rows.
 * - Flags (never silently truncates) when non-empty lines exceed maxLines.
 */
export function parseBulkInput(text, { maxLines = 500 } = {}) {
  if (typeof text !== 'string') {
    return { lines: [], blankLineCount: 0, exceededLimit: false };
  }

  const rawLines = text.split(/\r\n|\n/);
  const lines = [];
  let blankLineCount = 0;

  for (const raw of rawLines) {
    const trimmed = raw.trim();
    if (trimmed.length === 0) {
      blankLineCount++;
      continue;
    }
    lines.push(trimmed);
  }

  const exceededLimit = lines.length > maxLines;
  return { lines, blankLineCount, exceededLimit };
}

export default parseBulkInput;
