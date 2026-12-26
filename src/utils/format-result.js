/**
 * Turn a raw validation result object into a display-ready shape.
 *
 * Adds a `statusLabel`, a joined human-readable `errorsText`, and the
 * mandatory `verificationNote`. Keeps all original fields so the UI can
 * also read structured `errors` / `decoded` directly.
 */
const VERIFICATION_NOTE = 'Format validated locally. MCA records have not been checked.';

export function formatResult(result) {
  if (!result || !result.type) {
    return {
      originalInput: result?.originalInput ?? '',
      statusLabel: 'Unknown format',
      errorsText: 'No result was produced for this input.',
      verificationNote: VERIFICATION_NOTE,
      result,
    };
  }

  let statusLabel;
  if (result.isValid) {
    statusLabel = 'Valid format';
  } else if (result.type === 'UNKNOWN') {
    statusLabel = 'Unknown format';
  } else {
    statusLabel = 'Invalid';
  }

  const decoded = result.decoded || {};
  // An invalid record can still carry decoded fields ("partial decode") —
  // the UI flags these so users know the fields may be unreliable.
  const partialDecode = !result.isValid && result.type !== 'UNKNOWN' && Object.keys(decoded).length > 1;

  return {
    ...result,
    statusLabel,
    errorsText: (result.errors || []).map((e) => e.message).join(' '),
    warningsText: (result.warnings || []).join(' '),
    verificationNote: VERIFICATION_NOTE,
    partialDecode,
  };
}

export default formatResult;
