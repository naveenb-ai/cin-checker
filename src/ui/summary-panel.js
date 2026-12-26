/**
 * Summary panel: renders derived counts as a stat grid.
 * Numbers come from the pipeline summary, never from separate state.
 */

function statCard(label, value, tone = 'default') {
  const card = document.createElement('div');
  card.className = `stat-card stat-${tone}`;
  const valueEl = document.createElement('span');
  valueEl.className = 'stat-value';
  valueEl.textContent = String(value);
  const labelEl = document.createElement('span');
  labelEl.className = 'stat-label';
  labelEl.textContent = label;
  card.append(valueEl, labelEl);
  return card;
}

export function renderSummaryPanel(container, summary, { blankLineCount, limitMessage }) {
  container.hidden = false;
  container.replaceChildren();

  const grid = document.createElement('div');
  grid.className = 'stat-grid';
  grid.append(
    statCard('Processed', summary.total),
    statCard('Valid format', summary.valid, 'valid'),
    statCard('Invalid', summary.invalid, summary.invalid > 0 ? 'invalid' : 'default'),
    statCard('Duplicates', summary.duplicates ?? 0, (summary.duplicates ?? 0) > 0 ? 'invalid' : 'default'),
    statCard('Companies', summary.companies),
    statCard('LLPs', summary.llps),
  );
  container.append(grid);

  const notes = [];
  if (limitMessage) {
    notes.push(limitMessage);
  }
  if (blankLineCount > 0) {
    notes.push(`${blankLineCount} blank line${blankLineCount === 1 ? '' : 's'} ignored.`);
  }
  if (notes.length > 0) {
    const note = document.createElement('p');
    note.className = 'summary-note';
    note.textContent = notes.join(' ');
    container.append(note);
  }
}
