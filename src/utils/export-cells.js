/**
 * Shared export helpers.
 *
 * `neutralizeFormula` guards spreadsheet formula injection: any user
 * -controlled value that starts with `=`, `+`, `-`, `@` or a tab is
 * prefixed with a single apostrophe so Excel/Sheets treat it as text.
 *
 * `quoteCell` wraps a value in double quotes, doubling any internal
 * quotes, after applying the neutralization.
 */

export function neutralizeFormula(value) {
  const text = value == null ? '' : String(value);
  return /^[=+\-@\t]/.test(text) ? `'${text}` : text;
}

export function quoteCell(value) {
  const text = value == null ? '' : String(value);
  return '"' + neutralizeFormula(text).replace(/"/g, '""') + '"';
}
