import { renderResultCard } from './result-card.js';

/**
 * Render a list of result cards. Filtering/search happen here by reading
 * each result's own fields — the data is never mutated.
 */
export function renderResultList(container, results, { onCopy } = {}) {
  container.replaceChildren();

  if (results.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'empty-state';
    empty.textContent = 'No results match the current filters.';
    container.append(empty);
    return;
  }

  for (const result of results) {
    container.append(renderResultCard(result, onCopy));
  }
}

/** Decide which results pass the active status + entity + search filters. */
export function filterResults(results, { status = 'all', entity = 'all', search = '' }) {
  const q = search.trim().toLowerCase();
  return results.filter((r) => {
    if (status === 'valid' && !r.isValid) return false;
    if (status === 'invalid' && r.isValid) return false;
    if (entity !== 'all' && r.decoded?.entityType !== entity) return false;
    if (q) {
      const hay = `${r.originalInput} ${r.normalizedInput} ${r.type}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}
