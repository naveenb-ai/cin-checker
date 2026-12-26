import './styles/reset.css';
import './styles/variables.css';
import './styles/layout.css';
import './styles/components.css';
import './styles/responsive.css';

import { checkIdentifiers } from './engine/check-identifiers.js';
import { exportCsv } from './utils/export-csv.js';
import { exportJson } from './utils/export-json.js';
import { neutralizeFormula } from './utils/export-cells.js';
import { bindInputPanel } from './ui/input-panel.js';
import { renderSummaryPanel } from './ui/summary-panel.js';
import { renderResultList, filterResults } from './ui/result-list.js';

const LIMIT = 500;

// ---- Element refs ----
const inputEl = document.getElementById('identifiers');
const checkBtn = document.getElementById('check-btn');
const sampleBtn = document.getElementById('sample-btn');
const clearBtn = document.getElementById('clear-btn');
const lineCountEl = document.getElementById('line-count');

const summaryPanel = document.getElementById('summary-panel');
const summaryBody = document.getElementById('summary-body');

const resultsSection = document.getElementById('results-section');
const resultsContainer = document.getElementById('results');
const resultsEmpty = document.getElementById('results-empty');

const filterChips = Array.from(document.querySelectorAll('.chip[data-filter]'));
const entityFilter = document.getElementById('entity-filter');
const resultSearch = document.getElementById('result-search');

const copyAllBtn = document.getElementById('copy-all-btn');
const csvBtn = document.getElementById('csv-btn');
const jsonBtn = document.getElementById('json-btn');
const copyFeedback = document.getElementById('copy-feedback');

// ---- State (only the processed batch is kept; nothing is persisted) ----
let currentResults = [];
const filters = { status: 'all', entity: 'all', search: '' };

function updateExportButtons() {
  const hasResults = currentResults.length > 0;
  copyAllBtn.disabled = !hasResults;
  csvBtn.disabled = !hasResults;
  jsonBtn.disabled = !hasResults;
}

function resetFilters() {
  filters.status = 'all';
  filters.entity = 'all';
  filters.search = '';
  resultSearch.value = '';
  entityFilter.value = 'all';
  filterChips.forEach((c) => {
    const active = c.dataset.filter === 'all';
    c.classList.toggle('is-active', active);
    c.setAttribute('aria-pressed', String(active));
  });
  redrawResults();
}

function redrawResults() {
  const visible = filterResults(currentResults, filters);
  resultsEmpty.hidden = currentResults.length > 0;
  renderResultList(resultsContainer, visible, { onCopy: copyOne, onResetFilters: resetFilters });
}

function showCopyFeedback(message) {
  copyFeedback.textContent = message;
  // Clear the transient feedback after a moment
  window.clearTimeout(showCopyFeedback._t);
  showCopyFeedback._t = window.setTimeout(() => {
    copyFeedback.textContent = '';
  }, 2000);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Clipboard API unavailable (e.g. non-secure context); fall back.
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.append(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }
}

function copyOne(result, btn) {
  const summary = [
    `${result.normalizedInput}`,
    `status: ${result.isValid ? 'Valid format' : 'Invalid'}`,
    `type: ${result.type}`,
    ...(result.errors?.length ? [`errors: ${result.errors.map((e) => e.message).join(' | ')}`] : []),
  ].join('\n');
  copyText(summary).then((ok) => {
    btn.textContent = ok ? 'Copied' : 'Copy failed';
    window.setTimeout(() => (btn.textContent = 'Copy'), 1600);
  });
}

function copyAll() {
  // originalInput/normalizedInput are user-controlled — neutralize the
  // tab-separated text so it can't be executed as a formula if pasted into a sheet.
  const lines = currentResults.map((r) => [
    neutralizeFormula(r.originalInput),
    neutralizeFormula(r.normalizedInput),
    r.type,
    r.isValid ? 'Valid' : 'Invalid',
    neutralizeFormula((r.errors?.map((e) => e.message) || []).join('; ')),
  ].join('\t'));
  copyText(lines.join('\n')).then((ok) =>
    showCopyFeedback(ok ? `Copied ${currentResults.length} result${currentResults.length === 1 ? '' : 's'}.` : 'Copy failed.'),
  );
}

function downloadFile(content, filename, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function downloadCsv() {
  downloadFile(exportCsv(currentResults), 'cin-llpin-results.csv', 'text/csv;charset=utf-8;');
  showCopyFeedback('CSV downloaded.');
}

function downloadJson() {
  downloadFile(exportJson(currentResults), 'cin-llpin-results.json', 'application/json');
  showCopyFeedback('JSON downloaded.');
}

function runCheck(rawText) {
  const { results, summary, blankLineCount, limitMessage } = checkIdentifiers(rawText, { limit: LIMIT });
  currentResults = results;
  resetFilters();

  resultsSection.hidden = false;
  updateExportButtons();
  renderSummaryPanel(summaryBody, summary, { blankLineCount, limitMessage });
  summaryPanel.hidden = false;

  // Announce the outcome for assistive tech (aria-live polite)
  document.getElementById('results-announce').textContent =
    results.length === 0
      ? 'No identifiers to check.'
      : `Checked ${summary.total} identifier${summary.total === 1 ? '' : 's'}: ${summary.valid} valid format, ${summary.invalid} invalid.`;

  summaryPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ---- Wire up ----
bindInputPanel({
  inputEl,
  checkBtn,
  sampleBtn,
  clearBtn,
  lineCountEl,
  onCheck: runCheck,
});

filterChips.forEach((chip) => {
  chip.addEventListener('click', () => {
    filters.status = chip.dataset.filter;
    filterChips.forEach((c) => {
      const active = c === chip;
      c.classList.toggle('is-active', active);
      c.setAttribute('aria-pressed', String(active));
    });
    redrawResults();
  });
});

entityFilter.addEventListener('change', () => {
  filters.entity = entityFilter.value;
  redrawResults();
});

resultSearch.addEventListener('input', () => {
  filters.search = resultSearch.value;
  redrawResults();
});

copyAllBtn.addEventListener('click', copyAll);
csvBtn.addEventListener('click', downloadCsv);
jsonBtn.addEventListener('click', downloadJson);
