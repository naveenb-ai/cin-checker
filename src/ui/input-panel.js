/**
 * Input panel behavior: live count, sample, clear, and the check action.
 * All DOM writes use textContent — user data never reaches innerHTML.
 */

export const SAMPLE_INPUT = `L17110MH1973PLC019786
AAA-1234
L85110XX1981PLC013115`;

export function bindInputPanel({ inputEl, checkBtn, sampleBtn, clearBtn, lineCountEl, onCheck }) {
  const updateCount = () => {
    const lines = inputEl.value
      .split(/\r\n|\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0);
    const over = lines.length > 500;
    lineCountEl.textContent = over
      ? `${lines.length} identifiers — exceeds the 500 limit`
      : `${lines.length} of 500 identifiers`;
    clearBtn.disabled = inputEl.value.length === 0;
  };

  inputEl.addEventListener('input', updateCount);
  updateCount();

  checkBtn.addEventListener('click', () => onCheck(inputEl.value));

  sampleBtn.addEventListener('click', () => {
    inputEl.value = SAMPLE_INPUT;
    inputEl.focus();
    updateCount();
  });

  clearBtn.addEventListener('click', () => {
    inputEl.value = '';
    inputEl.focus();
    updateCount();
  });
}
