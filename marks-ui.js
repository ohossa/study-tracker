"use strict";

const marksDialog = byId("marks-dialog");
const marksModule = byId("marks-module");
const marksFields = byId("marks-fields");
let selectedModule = MARKS_PRESETS[0];
const marksFormat = new Intl.NumberFormat("en", { maximumFractionDigits: 2 });

function formatMarks(cents) {
  return marksFormat.format(cents / 100);
}

function selectedPreset() {
  return selectedModule;
}

function renderMarksFields() {
  const preset = selectedPreset();
  const scores = progress.marks[preset.id] ?? {};
  marksFields.replaceChildren();
  for (const section of preset.sections) {
    const group = element("div", "marks-field");
    const label = element("label", "", section.name);
    const input = element("input");
    const error = element("span", "marks-error");
    input.id = `score-${section.id}`;
    input.name = section.id;
    input.type = "text";
    input.inputMode = "decimal";
    input.autocomplete = "off";
    input.maxLength = 9;
    input.value = scores[section.id] ?? "";
    label.htmlFor = input.id;
    error.id = `${input.id}-error`;
    error.hidden = true;
    input.setAttribute("aria-describedby", error.id);
    const field = element("div", "marks-input");
    field.append(input, element("span", "", `/ ${section.max}`));
    group.append(label, field, error);
    marksFields.append(group);
  }
  renderMarksSummary();
}

function renderMarksSummary() {
  const preset = selectedPreset();
  const fields = [...marksFields.querySelectorAll("input")];
  const scores = Object.fromEntries(fields.map(input => [input.name, input.value.trim()]));
  const result = evaluateMarks(preset, scores);

  for (const [index, input] of fields.entries()) {
    const invalid = result.invalid.includes(input.name);
    input.setAttribute("aria-invalid", String(invalid));
    const error = byId(`${input.id}-error`);
    error.hidden = !invalid;
    error.textContent = invalid ? `Enter 0–${preset.sections[index].max}, up to two decimal places.` : "";
  }
  byId("marks-summary-total").textContent = `${formatMarks(result.entered)} / ${formatMarks(result.total)} marks entered`;
  byId("marks-pass-rule").textContent = `Pass requires ${preset.boundaries.D} overall and ${preset.finalPass.minimum} / ${formatMarks(result.finalTotal)} across both final papers.`;
  const gate = byId("marks-gate");
  gate.dataset.gate = result.invalid.length ? "invalid" : result.gate;
  const finalProgress = `Final papers: ${formatMarks(result.finalEarned)} / ${formatMarks(result.finalTotal)}`;
  const gateText = {
    invalid: "Correct the highlighted marks to see your grade estimates.",
    passed: `${finalProgress} · Requirement met`,
    pending: `${finalProgress} · Need ${formatMarks(result.needsFinal)} more final marks`,
    failed: `${finalProgress} · Requirement not met`
  };
  gate.textContent = gateText[gate.dataset.gate];
  const prediction = byId("marks-prediction");
  prediction.replaceChildren();
  if (!result.invalid.length) {
    prediction.append(
      element("p", "", `Guaranteed minimum: ${result.guaranteed}`),
      element("p", "", `Maximum potential: ${result.potential}`)
    );
  }

  const targets = byId("marks-targets");
  targets.replaceChildren();
  for (const target of result.targets) {
    const row = element("tr");
    const grade = element("th", "", target.grade);
    grade.scope = "row";
    let status = "Fix invalid marks";
    if (!result.invalid.length) {
      if (target.status === "achieved") status = "Achieved";
      else if (target.status === "out-of-reach") status = "Out of reach";
      else status = `+${formatMarks(target.needed)} needed`;
    }
    row.append(grade, element("td", "", String(target.threshold)), element("td", "", status));
    targets.append(row);
  }
}

for (const [index, preset] of MARKS_PRESETS.entries()) {
  const button = element("button", "", index === 0 ? "Urogenital" : "GIT");
  button.type = "button";
  button.setAttribute("aria-pressed", String(selectedModule === preset));
  button.addEventListener("click", () => {
    if (selectedModule === preset) return;
    selectedModule = preset;
    marksModule.querySelector('[aria-pressed="true"]').setAttribute("aria-pressed", "false");
    button.setAttribute("aria-pressed", "true");
    renderMarksFields();
  });
  marksModule.append(button);
}
byId("marks-open").addEventListener("click", () => {
  renderMarksFields();
  marksDialog.showModal();
  marksModule.querySelector('[aria-pressed="true"]').focus();
});

marksFields.addEventListener("input", event => {
  const input = event.target;
  const preset = selectedPreset();
  const section = preset.sections.find(item => item.id === input.name);
  const raw = input.value.trim();
  if (!raw || scoreInCents(raw, section.max) !== null) {
    saveProgress(state => {
      const saved = state.marks[preset.id] ??= {};
      if (raw) saved[section.id] = raw;
      else delete saved[section.id];
    });
  }
  renderMarksSummary();
});

window.addEventListener("storage", event => {
  if (!marksDialog.open || (event.key !== STORAGE_KEY && event.key !== null)) return;
  const saved = progress.marks[selectedPreset().id] ?? {};
  for (const input of marksFields.querySelectorAll("input")) {
    if (input !== document.activeElement) input.value = saved[input.name] ?? "";
  }
  renderMarksSummary();
});
