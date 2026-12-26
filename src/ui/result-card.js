import { formatResult } from '../utils/format-result.js';

/**
 * Render one result card. Every user-provided value reaches the DOM via
 * textContent only. `onCopy` receives the result object for the copy
 * action.
 */

function fieldRow(label, value, extra = '') {
  const row = document.createElement('div');
  row.className = 'field-row';
  const labelEl = document.createElement('dt');
  labelEl.className = 'field-label';
  labelEl.textContent = label;
  const valueEl = document.createElement('dd');
  valueEl.className = 'field-value';
  valueEl.textContent = value == null || value === '' ? '—' : String(value);
  if (extra) {
    const note = document.createElement('span');
    note.className = 'field-note';
    note.textContent = extra;
    valueEl.append(' ', note);
  }
  row.append(labelEl, valueEl);
  return row;
}

export function renderResultCard(result, onCopy) {
  const view = formatResult(result);
  const tone = view.isValid ? 'valid' : 'invalid';

  const card = document.createElement('article');
  card.className = `result-card result-${tone}`;

  // Header: identifier + status badge + copy button
  const header = document.createElement('div');
  header.className = 'card-header';

  const idBlock = document.createElement('div');
  idBlock.className = 'card-id';
  const idValue = document.createElement('code');
  idValue.textContent = view.normalizedInput;
  idBlock.append(idValue);
  if (view.originalInput !== view.normalizedInput) {
    const original = document.createElement('span');
    original.className = 'card-original';
    original.textContent = `original: ${view.originalInput}`;
    idBlock.append(document.createTextNode(' '), original);
  }

  const badge = document.createElement('span');
  badge.className = `badge badge-${tone}`;
  badge.textContent = view.statusLabel;

  const badges = [badge];
  if (result.isDuplicate) {
    const dup = document.createElement('span');
    dup.className = 'badge badge-duplicate';
    dup.textContent = 'Duplicate';
    badges.push(dup);
  }
  if (view.partialDecode) {
    const partial = document.createElement('span');
    partial.className = 'badge badge-partial';
    partial.title = 'This record failed format validation; the decoded fields below are best-effort and may be unreliable.';
    partial.textContent = 'Partial decode — record is invalid, fields may be unreliable';
    badges.push(partial);
  }

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'btn btn-ghost btn-small card-copy';
  copyBtn.textContent = 'Copy';
  copyBtn.setAttribute('aria-label', `Copy result for ${view.normalizedInput}`);

  header.append(idBlock, ...badges, copyBtn);
  card.append(header);

  const meta = document.createElement('p');
  meta.className = 'card-meta';
  meta.textContent = `Entity: ${view.decoded?.entityType ?? 'Unknown'} · Type: ${view.type}`;
  card.append(meta);

  // Decoded fields
  const d = view.decoded || {};
  const fields = document.createElement('dl');
  fields.className = 'card-fields';
  const aliasNote = d.aliasNote ? 'Historical alias' : '';
  const industryLabel = d.industryLabel ? `(${d.industryLabel})` : '';
  const rows = [];
  if (d.listingStatus != null) rows.push(fieldRow('Listing status', d.listingStatus));
  rows.push(fieldRow('Industry / activity code', d.industryCode, industryLabel));
  if (d.rawStateCode != null) {
    rows.push(
      fieldRow('State / UT', `${d.rawStateCode} — ${d.stateName ?? 'Unrecognized'}`, aliasNote || d.aliasNote || ''),
    );
  } else if (d.stateCode) {
    rows.push(fieldRow('State / UT', `${d.stateCode} — ${d.stateName ?? ''}`));
  }
  if (d.incorporationYear != null) rows.push(fieldRow('Incorporation year', d.incorporationYear));
  if (d.companyCategoryCode != null) {
    rows.push(fieldRow('Company classification', `${d.companyCategoryCode} — ${d.companyCategoryName ?? ''}`));
  }
  if (d.registrationNumber != null) rows.push(fieldRow('Registration number', d.registrationNumber));
  if (d.llpinPrefix != null) {
    rows.push(fieldRow('LLPIN prefix (raw)', d.llpinPrefix));
    rows.push(fieldRow('LLPIN numeric suffix (raw)', d.llpinNumericSuffix));
  }
  if (rows.length > 0) fields.append(...rows);
  if (rows.length > 0) card.append(fields);

  // Warnings
  if (view.warnings?.length > 0) {
    const warn = document.createElement('p');
    warn.className = 'card-warning';
    warn.textContent = view.warnings.join(' ');
    card.append(warn);
  }

  // Errors
  if (view.errorsText) {
    const errList = document.createElement('ul');
    errList.className = 'card-errors';
    for (const err of view.errors) {
      const li = document.createElement('li');
      li.textContent = err.message;
      errList.append(li);
    }
    card.append(errList);
  }

  const note = document.createElement('p');
  note.className = 'card-verification';
  note.textContent = view.verificationNote;
  card.append(note);

  copyBtn.addEventListener('click', () => onCopy(result, copyBtn));

  return card;
}
