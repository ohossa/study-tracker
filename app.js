"use strict";

const byId = id => document.getElementById(id);
const STORAGE_KEY = "emp-study-tracker-2026-27-v1";
const ASSESSMENT_LABELS_KEY = "study-tracker-assessment-labels";
// Preserve the existing key and accept older version 1 backups.
const emptyProgress = () => ({ version: 1, completed: {}, boxes: {}, session: 1, marks: {} });
const checklistExams = [...EXAMS, ...ADDITIONAL_EXAMS];
const examsById = new Map(checklistExams.map(exam => [exam.id, exam]));
const entriesByExam = new Map(checklistExams.map(exam => [exam.id, exam.sections.flatMap(section => section.entries)]));
const identifier = /^[a-zA-Z0-9][a-zA-Z0-9-]{0,63}$/;
const entryNumber = /^[A-Z]?\d{1,4}$/;
const dateFormat = new Intl.DateTimeFormat("en-GB", { weekday: "short", month: "short", day: "numeric", timeZone: "Africa/Cairo" });
const timeFormat = new Intl.DateTimeFormat("en-GB", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Africa/Cairo" });

let selected = examsById.get(location.hash.slice(1)) ?? EXAMS[0];
let progress = emptyProgress();
let storageAvailable = true;
let unreadableSave = false;
let offlineReady = false;
let editingBox = null;
let pendingRestore = null;
let restoreRequest = 0;

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function savedPaper(exam, entry) {
  if (entry.progressPaper) return entry.progressPaper;
  // Use the original GIT IDs so changing papers does not change a saved lecture key.
  const number = Number(entry.number);
  if (["git-1", "git-2"].includes(exam.id) && Number.isInteger(number) && number >= 1 && number <= 96) {
    return number <= 45 ? "git-1" : "git-2";
  }
  return exam.id;
}

function keyFor(exam, entry, extraId) {
  return [extraId ? exam.id : savedPaper(exam, entry), entry.number, extraId].filter(Boolean).join("/");
}

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function parseProgress(text) {
  const data = JSON.parse(text);
  if (data?.version !== 1 || !isRecord(data.completed) || !isRecord(data.boxes)) {
    throw new Error("Invalid progress file.");
  }
  const clean = emptyProgress();
  const extrasByExam = new Map();
  for (const [examId, boxes] of Object.entries(data.boxes)) {
    if (!identifier.test(examId) || !Array.isArray(boxes)) throw new Error("Invalid checkbox list.");
    const ids = new Set();
    const labels = new Set();
    clean.boxes[examId] = boxes.map(box => {
      if (!isRecord(box) || typeof box.id !== "string" || !identifier.test(box.id) ||
          ids.has(box.id) || typeof box.label !== "string" || !box.label.trim() || box.label.length > 32 ||
          labels.has(box.label.trim().toLowerCase())) {
        throw new Error("Invalid custom checkbox.");
      }
      ids.add(box.id);
      labels.add(box.label.trim().toLowerCase());
      return { id: box.id, label: box.label.trim() };
    });
    extrasByExam.set(examId, ids);
  }
  for (const [key, checked] of Object.entries(data.completed)) {
    const [examId, number, extraId, ...rest] = key.split("/");
    if (checked !== true || rest.length || !identifier.test(examId) || !entryNumber.test(number ?? "") ||
        (extraId !== undefined && !extrasByExam.get(examId)?.has(extraId))) {
      throw new Error("Invalid completed item.");
    }
    clean.completed[key] = true;
  }
  if (data.session !== undefined) {
    if (![1, 2].includes(data.session)) throw new Error("Invalid exam session.");
    clean.session = data.session;
  }
  if (data.marks !== undefined) {
    if (!isRecord(data.marks)) throw new Error("Invalid saved marks.");
    for (const [id, scores] of Object.entries(data.marks)) {
      if (!identifier.test(id) || !isRecord(scores)) throw new Error("Invalid marks preset.");
      clean.marks[id] = {};
      for (const [sectionId, score] of Object.entries(scores)) {
        if (!identifier.test(sectionId) || scoreInCents(score, Number.MAX_SAFE_INTEGER / 100) === null) throw new Error("Invalid saved mark.");
        clean.marks[id][sectionId] = score;
      }
    }
  }
  return clean;
}

function readSavedProgress() {
  let value;
  try {
    value = localStorage.getItem(STORAGE_KEY);
  } catch {
    storageAvailable = false;
    return;
  }
  try {
    progress = value === null ? emptyProgress() : parseProgress(value);
    storageAvailable = true;
    unreadableSave = false;
  } catch {
    storageAvailable = false;
    unreadableSave = true;
  }
}

function showSaveStatus() {
  const message = byId("save-status");
  const warning = byId("storage-warning");
  warning.hidden = storageAvailable;
  warning.textContent = storageAvailable ? "" : "Browser storage is unavailable. Download a progress backup before closing.";
  message.textContent = offlineReady ? "Offline ready" : "";
  if (storageAvailable) {
    message.textContent = offlineReady ? "Progress saved in this browser · Offline ready" : "Progress saved in this browser";
  }
}

function saveProgress(update, { restoring = false } = {}) {
  // Pull the latest saved state before editing so alternating tabs retain each other's changes.
  if (storageAvailable) readSavedProgress();
  update(progress);
  if (unreadableSave && !restoring) {
    showSaveStatus();
    return;
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    storageAvailable = true;
    unreadableSave = false;
  } catch {
    storageAvailable = false;
  }
  showSaveStatus();
}

function sessionDates(exam) {
  return exam.sessions[progress.session - 1].map(value => new Date(value));
}

function examScope(exam) {
  const book = exam.book ? exam.bookLabel ?? `Book ${exam.book}` : "";
  return [book, exam.scope].filter(Boolean).join(" · ");
}

function timingRange(session) {
  const range = element("span", "card-range");
  range.append(element("time"), document.createTextNode("–"), element("time"));
  if (session) {
    session.forEach((value, index) => {
      const time = range.children[index];
      time.dateTime = value;
      time.textContent = timeFormat.format(new Date(value)).toUpperCase();
    });
  }
  return range;
}

function updateSessionTimes() {
  byId("session-toggle").textContent = `Session ${progress.session}`;
  for (const option of byId("session-options").querySelectorAll("button")) {
    option.setAttribute("aria-pressed", String(Number(option.dataset.session) === progress.session));
  }
  for (const exam of checklistExams) {
    const card = document.querySelector(`[data-exam="${exam.id}"]`);
    const [start, end] = sessionDates(exam);
    const [from, to] = card.querySelectorAll("time");
    from.dateTime = exam.sessions[progress.session - 1][0];
    from.textContent = timeFormat.format(start).toUpperCase();
    to.dateTime = exam.sessions[progress.session - 1][1];
    to.textContent = timeFormat.format(end).toUpperCase();
  }
  updateTimeline();
}

function updateTimeline() {
  const timeline = examTimeline(checklistExams, progress.session);
  const next = timeline.find(item => item.status !== "finished");
  for (const item of timeline) {
    const card = document.querySelector(`[data-exam="${item.exam.id}"]`);
    const status = card.querySelector(".timeline-status");
    card.dataset.timing = item.status;
    card.dataset.next = String(item === next);
    status.textContent = { active: "In progress", today: "Today", finished: "Finished" }[item.status]
      ?? `${item.days} ${item.days === 1 ? "day" : "days"} left`;
  }
  const context = byId("timeline-context");
  const title = byId("timeline-next");
  const countdown = byId("timeline-countdown");
  context.textContent = next?.status === "active" ? "Under way" : next ? "Next exam" : "First semester";
  title.textContent = next
    ? `${next.exam.name} · ${dateFormat.format(next.start)}`
    : "All scheduled exams have ended";
  const label = next?.status === "active" ? "In progress"
    : next?.status === "today" ? `Today at ${timeFormat.format(next.start).toUpperCase()}`
    : next ? `${next.days} ${next.days === 1 ? "day" : "days"} left` : "";
  if (countdown.textContent !== label) countdown.textContent = label;
}

function isChecked(key) {
  return progress.completed[key] === true;
}

function countCompleted(exam, entries = entriesByExam.get(exam.id)) {
  return entries.filter(entry => isChecked(keyFor(exam, entry))).length;
}

function buildOverview() {
  let previousDate;
  let cards;
  for (const { exam, start } of examTimeline(checklistExams, 1)) {
    const dateKey = exam.sessions[0][0].slice(0, 10);
    if (dateKey !== previousDate) {
      const day = element("li", "timeline-day");
      const date = element("time", "timeline-date", dateFormat.format(start));
      date.dateTime = dateKey;
      cards = element("div", "timeline-cards");
      day.append(date, cards);
      byId("exams").append(day);
      previousDate = dateKey;
    }
    const count = entriesByExam.get(exam.id).length;
    const card = element("button", "exam-card");
    card.type = "button";
    card.dataset.exam = exam.id;
    card.style.setProperty("--swatch", exam.color);
    const bar = element("progress", "card-bar");
    bar.max = count;
    bar.setAttribute("aria-label", `${exam.name} progress`);
    const schedule = element("span", "card-schedule");
    schedule.append(timingRange());
    card.append(
      element("span", "card-title", exam.name),
      element("span", "timeline-status"),
      element("span", "card-scope", examScope(exam)),
      schedule,
      bar,
      element("span", "card-count")
    );
    card.addEventListener("click", () => openChecklist(exam));
    cards.append(card);
    const matrix = element("div", "matrix-unit");
    matrix.style.setProperty("--swatch", exam.color);
    for (const entry of entriesByExam.get(exam.id)) {
      const cell = element("span");
      cell.dataset.lecture = keyFor(exam, entry);
      matrix.append(cell);
    }
    byId("matrix").append(matrix);
  }
}

function openChecklist(exam) {
  if (selected.id !== exam.id) {
    history.pushState(null, "", `#${exam.id}`);
    selectExam(exam);
  }
  byId("checklist").focus({ preventScroll: true });
  byId("checklist").scrollIntoView({ block: "start" });
}

function updateOverview() {
  let done = 0;
  let total = 0;
  for (const exam of checklistExams) {
    const count = countCompleted(exam);
    const size = entriesByExam.get(exam.id).length;
    const card = document.querySelector(`[data-exam="${exam.id}"]`);
    card.setAttribute("aria-current", String(exam.id === selected.id));
    card.querySelector("progress").value = count;
    card.querySelector(".card-count").textContent = `${count} / ${size} done`;
    done += count;
    total += size;
  }
  updateSessionTimes();
  byId("overall-count").replaceChildren(document.createTextNode(String(done)), element("span", "", ` / ${total}`));
  byId("overall-percent").textContent = `${Math.round(done * 100 / total)}%`;
  for (const cell of byId("matrix").querySelectorAll("[data-lecture]")) {
    cell.classList.toggle("marked", isChecked(cell.dataset.lecture));
  }
  const size = entriesByExam.get(selected.id).length;
  byId("selected-meta").textContent = `${countCompleted(selected)} of ${size} items complete`;
  for (const count of document.querySelectorAll(".group-count")) {
    const section = selected.sections[Number(count.dataset.section)];
    if (section) count.textContent = `${countCompleted(selected, section.entries)} / ${section.entries.length} done`;
  }
}

function selectExam(exam) {
  selected = exam;
  byId("selected-book").textContent = examScope(exam);
  byId("selected-title").textContent = exam.name;
  byId("checklist-pdf").hidden = !exam.id.startsWith("uro-");
  const note = byId("scope-note");
  note.hidden = !exam.scopeNote;
  note.textContent = exam.scopeNote ?? "";
  byId("search").value = "";
  byId("status").value = "";
  const subjects = [...new Set(entriesByExam.get(exam.id).map(entry => entry.subject))].sort();
  if (subjects.includes("Anatomy")) subjects[subjects.indexOf("Anatomy")] = "Anatomy & Embryology";
  byId("subject-filter").hidden = subjects.length < 2;
  byId("subject").replaceChildren(new Option("All subjects", ""), ...subjects.map(subject => new Option(subject)));
  const readingNote = byId("reading-note");
  const hasPages = entriesByExam.get(exam.id).some(entry => entry.reading || entry.reference?.startsWith("Book p."));
  readingNote.hidden = !hasPages;
  byId("assessment-controls").hidden = !exam.assessmentNumber;
  readingNote.textContent = hasPages
    ? "Use the printed page number in your study guide. Lectures taught from a shared section can have the same page range."
    : "";
  renderLectures();
  updateOverview();
}

function createCheckbox(key) {
  const input = element("input");
  input.type = "checkbox";
  input.checked = isChecked(key);
  input.dataset.check = key;
  return input;
}

function lectureRow(entry, boxes) {
  const row = element("div", "lecture-row");
  const label = element("label", "lecture-label");
  const title = element("span", "lecture-title", entry.title);
  if (entry.reading) {
    const references = element("span", "reading-references");
    for (const { book, pages, topic } of entry.reading) {
      const pageLabel = /^\d+$/.test(pages) ? "p." : "pp.";
      const label = `${topic ? `${topic} · ` : ""}Book ${book} · ${pageLabel} ${pages}`;
      references.append(element("small", "page-reference", label));
    }
    title.append(references);
  } else if (entry.reference) {
    title.append(element("small", "page-reference", entry.reference));
  }
  if (entry.assessmentExcluded || entry.assessmentDetail) {
    const status = entry.assessmentDetail ?? (selected.assessmentNumber === 1 ? "Not listed" : "Not included");
    title.append(element("small", "assessment-tag", `${status} in Assessment ${selected.assessmentNumber}`));
  }
  label.append(createCheckbox(keyFor(selected, entry)), element("span", "lecture-number", entry.number), title);
  row.append(label);
  const originatingPaper = savedPaper(selected, entry);
  const extraOptions = boxes.map(box => ({ key: keyFor(selected, entry, box.id), label: box.label }));
  if (originatingPaper !== selected.id) {
    const original = examsById.get(originatingPaper);
    for (const box of progress.boxes[originatingPaper] ?? []) {
      extraOptions.push({ key: keyFor(original, entry, box.id), label: `${box.label} (${original.name})` });
    }
  }
  if (extraOptions.length) {
    const options = element("div", "extra-options");
    for (const box of extraOptions) {
      const option = element("label");
      const input = createCheckbox(box.key);
      input.setAttribute("aria-label", `${box.label} for ${entry.number} ${entry.title}`);
      option.append(input, element("span", "", box.label));
      options.append(option);
    }
    row.append(options);
  }
  return row;
}

function renderLectures() {
  const query = byId("search").value.trim().toLowerCase().replace(/^#/, "");
  const numberQuery = /^c?\d+$/.test(query) ? query.replace(/^(c?)0+(?=\d)/, "$1") : "";
  const subject = byId("subject").value.replace("Anatomy & Embryology", "Anatomy");
  const status = byId("status").value;
  const boxes = progress.boxes[selected.id] ?? [];
  const groups = document.createDocumentFragment();
  let visibleCount = 0;

  for (const [index, section] of selected.sections.entries()) {
    const entries = section.entries.filter(entry => {
      const checked = isChecked(keyFor(selected, entry));
      const matchesSearch = numberQuery
        ? entry.number.toLowerCase() === numberQuery
        : `${entry.number} ${entry.title} ${entry.subject}`.toLowerCase().includes(query);
      return matchesSearch && (!subject || entry.subject === subject) && (!status || checked === (status === "done"));
    });
    if (!entries.length) continue;
    visibleCount += entries.length;
    const group = element("section", "subject-group");
    const heading = element("h3", "group-heading", section.name);
    const summary = element("span", "group-count", `${countCompleted(selected, section.entries)} / ${section.entries.length} done`);
    summary.dataset.section = index;
    heading.append(summary);
    group.append(heading);
    group.append(...entries.map(entry => lectureRow(entry, boxes)));
    groups.append(group);
  }
  if (!visibleCount) {
    const empty = element("div", "notice");
    const clear = element("button", "secondary", "Clear filters");
    clear.type = "button";
    clear.addEventListener("click", () => {
      selectExam(selected);
      byId("search").focus();
    });
    empty.append(element("p", "", "No checklist items match these filters."), clear);
    groups.append(empty);
  }
  byId("lecture-list").replaceChildren(groups);
  byId("results-status").textContent = `${visibleCount} checklist items shown.`;
}

byId("lecture-list").addEventListener("change", event => {
  const input = event.target;
  const key = input.dataset.check;
  if (!key) return;
  const [examId, , extraId] = key.split("/");
  saveProgress(state => {
    if (extraId && !state.boxes[examId]?.some(box => box.id === extraId)) return;
    if (input.checked) state.completed[key] = true;
    else delete state.completed[key];
  });
  updateOverview();
  if (byId("status").value && !extraId) {
    const mainInputs = [...byId("lecture-list").querySelectorAll(".lecture-label input")];
    const index = mainInputs.indexOf(input);
    renderLectures();
    const remaining = byId("lecture-list").querySelectorAll(".lecture-label input");
    (remaining[index] ?? remaining[index - 1] ?? byId("status")).focus();
  }
});

const assessmentLabels = byId("assessment-labels");
try {
  assessmentLabels.checked = localStorage.getItem(ASSESSMENT_LABELS_KEY) !== "off";
} catch {
  // The default remains available when browser storage is blocked.
}
byId("checklist").classList.toggle("hide-assessment-labels", !assessmentLabels.checked);
assessmentLabels.addEventListener("change", () => {
  byId("checklist").classList.toggle("hide-assessment-labels", !assessmentLabels.checked);
  try {
    localStorage.setItem(ASSESSMENT_LABELS_KEY, assessmentLabels.checked ? "on" : "off");
  } catch {
    // The switch still works for the current visit.
  }
});

byId("search").addEventListener("input", renderLectures);
byId("subject").addEventListener("change", renderLectures);
byId("status").addEventListener("change", renderLectures);
window.addEventListener("popstate", () => selectExam(examsById.get(location.hash.slice(1)) ?? EXAMS[0]));
window.addEventListener("storage", event => {
  if (event.key !== STORAGE_KEY && event.key !== null) return;
  readSavedProgress();
  const focusedKey = document.activeElement?.dataset.check;
  renderLectures();
  updateOverview();
  showSaveStatus();
  if (focusedKey) {
    byId("lecture-list").querySelector(`[data-check="${focusedKey}"]`)?.focus();
  }
  if (byId("extras-dialog").open) renderExtraSettings();
});

function resetExtraForm() {
  editingBox = null;
  byId("extra-form").reset();
  byId("extra-label").setCustomValidity("");
  byId("extra-form").querySelector("label").textContent = "New checkbox label";
  byId("extra-form").querySelector("button").textContent = "Add box";
}

function renderExtraSettings() {
  const list = byId("extra-boxes");
  list.replaceChildren();
  for (const box of progress.boxes[selected.id] ?? []) {
    const setting = element("div", "extra-setting");
    const rename = element("button", "secondary", "Rename");
    const remove = element("button", "secondary", "Remove");
    rename.type = remove.type = "button";
    rename.setAttribute("aria-label", `Rename ${box.label}`);
    remove.setAttribute("aria-label", `Remove ${box.label}`);
    rename.addEventListener("click", () => {
      editingBox = box.id;
      byId("extra-label").setCustomValidity("");
      byId("extra-label").value = box.label;
      byId("extra-form").querySelector("label").textContent = `Rename ${box.label}`;
      byId("extra-form").querySelector("button").textContent = "Save label";
      byId("extra-label").select();
    });
    remove.addEventListener("click", () => {
      if (!window.confirm(`Remove “${box.label}” and its checkmarks from ${selected.name}?`)) return;
      saveProgress(state => {
        state.boxes[selected.id] = (state.boxes[selected.id] ?? []).filter(item => item.id !== box.id);
        for (const key of Object.keys(state.completed)) {
          const [examId, , extraId] = key.split("/");
          if (examId === selected.id && extraId === box.id) delete state.completed[key];
        }
      });
      resetExtraForm();
      renderExtraSettings();
      renderLectures();
      byId("extra-label").focus();
    });
    setting.append(element("strong", "", box.label), rename, remove);
    list.append(setting);
  }
}

byId("extras-open").addEventListener("click", () => {
  resetExtraForm();
  byId("extras-exam").textContent = selected.name;
  renderExtraSettings();
  byId("extras-dialog").showModal();
  byId("extra-label").focus();
});

byId("extra-label").addEventListener("input", event => event.target.setCustomValidity(""));
byId("extra-form").addEventListener("submit", event => {
  event.preventDefault();
  const input = byId("extra-label");
  const label = input.value.trim();
  if (storageAvailable) readSavedProgress();
  const boxes = progress.boxes[selected.id] ?? [];
  const duplicate = boxes.some(box => box.id !== editingBox && box.label.toLowerCase() === label.toLowerCase());
  if (!label || duplicate) {
    input.setCustomValidity(duplicate ? "This checkbox label is already in use." : "Enter a checkbox label.");
    input.reportValidity();
    return;
  }
  saveProgress(state => {
    const current = state.boxes[selected.id] ?? [];
    state.boxes[selected.id] = editingBox
      ? current.map(box => box.id === editingBox ? { ...box, label } : box)
      : [...current, { id: globalThis.crypto?.randomUUID?.() ?? `box-${Date.now()}-${Math.random().toString(36).slice(2)}`, label }];
  });
  resetExtraForm();
  renderExtraSettings();
  renderLectures();
  byId("extra-label").focus();
});

function backupMessage(message, error = false) {
  const status = byId("backup-status");
  status.hidden = !message;
  status.textContent = message;
  status.dataset.error = String(error);
}

function backupDetails(state) {
  const papers = checklistExams.map(exam => ({ exam, count: entriesByExam.get(exam.id)
    .filter(entry => state.completed[keyFor(exam, entry)] === true).length })).filter(paper => paper.count);
  const checkmarks = papers.reduce((total, paper) => total + paper.count, 0);
  const customCheckmarks = Object.keys(state.completed).filter(key => key.split("/").length === 3).length;
  const olderCheckmarks = Object.keys(state.completed).length - checkmarks - customCheckmarks;
  const boxes = Object.values(state.boxes).reduce((total, group) => total + group.length, 0);
  const marks = Object.values(state.marks).reduce((total, scores) => total + Object.keys(scores).length, 0);
  const completed = [`${checkmarks} lecture checkmarks`, `${boxes} custom boxes`, `${customCheckmarks} custom checkmarks`,
    `${marks} mark entries`, `Session ${state.session}`];
  if (olderCheckmarks) completed.push(`${olderCheckmarks} checkmarks for items outside the current checklist`);
  const paperCounts = papers.map(({ exam, count }) => `${exam.name}: ${count}`).join(", ");
  return {
    text: `${completed.join(" · ")}.${paperCounts ? ` Checked lectures by exam: ${paperCounts}.` : ""}`,
    empty: !checkmarks && !customCheckmarks && !olderCheckmarks && !boxes && !marks && state.session === 1,
    exam: papers.find(paper => paper.exam === selected)?.exam ?? papers[0]?.exam,
  };
}

function resetRestore() {
  restoreRequest++;
  pendingRestore = null;
  byId("restore-review").hidden = true;
  byId("view-restored-checklist").hidden = true;
  backupMessage("");
}

byId("backup-open").addEventListener("click", () => {
  resetRestore();
  if (storageAvailable) readSavedProgress();
  const details = backupDetails(progress);
  byId("backup-contents").textContent = details.empty
    ? "This browser has no saved progress to back up. Open the tracker in the browser where you checked off lectures or entered marks."
    : `Saved in this browser: ${details.text}`;
  byId("backup-dialog").showModal();
});

byId("export-progress").addEventListener("click", () => {
  if (storageAvailable) readSavedProgress();
  const details = backupDetails(progress);
  if (details.empty) {
    backupMessage("No progress to download from this browser. Open the tracker in the browser where your progress is visible.", true);
    return;
  }
  const blob = new Blob([JSON.stringify(progress, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = element("a");
  link.href = url;
  link.download = `study-tracker-progress-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
  backupMessage(`Backup download requested. The file contains ${details.text}`);
});

byId("import-progress").addEventListener("click", () => byId("backup-file").click());
byId("backup-file").addEventListener("change", async event => {
  const file = event.target.files[0];
  event.target.value = "";
  if (!file) return;
  resetRestore();
  const request = restoreRequest;
  try {
    const restored = parseProgress(await file.text());
    if (request !== restoreRequest || !byId("backup-dialog").open) return;
    const details = backupDetails(restored);
    if (details.empty) {
      backupMessage("This backup has no saved progress. Download a fresh backup from the browser where your progress is visible.", true);
      return;
    }
    pendingRestore = restored;
    byId("restore-summary").textContent = `This file contains ${details.text} Restoring replaces the progress in this browser.`;
    byId("restore-review").hidden = false;
  } catch {
    if (request !== restoreRequest || !byId("backup-dialog").open) return;
    backupMessage("This file is not a valid Study Tracker backup. Choose the JSON file you downloaded from the tracker.", true);
  }
});

byId("confirm-restore").addEventListener("click", () => {
  if (!pendingRestore) return;
  saveProgress(() => { progress = pendingRestore; }, { restoring: true });
  resetRestore();
  selectExam(selected);
  const details = backupDetails(progress);
  byId("backup-contents").textContent = "";
  const outcome = storageAvailable ? "Backup restored." : "Backup loaded for this visit. Browser storage is unavailable.";
  backupMessage(`${outcome} ${details.text}`, !storageAvailable);
  const view = byId("view-restored-checklist");
  if (details.exam) {
    view.textContent = `View ${details.exam.name} checklist`;
    view.dataset.exam = details.exam.id;
    view.hidden = false;
    view.focus();
  } else {
    byId("import-progress").focus();
  }
});

byId("view-restored-checklist").addEventListener("click", event => {
  byId("backup-dialog").close();
  openChecklist(examsById.get(event.currentTarget.dataset.exam));
});

const sessionToggle = byId("session-toggle");
const sessionPicker = byId("session-picker");
const sessionOptions = byId("session-options");
let sessionMenuPinned = false;

function showSessionMenu(open) {
  sessionOptions.hidden = !open;
  sessionToggle.setAttribute("aria-expanded", String(open));
  if (!open) sessionMenuPinned = false;
}

sessionPicker.addEventListener("pointerenter", event => {
  if (event.pointerType === "mouse") showSessionMenu(true);
});
sessionPicker.addEventListener("pointerleave", () => {
  if (!sessionMenuPinned && !sessionOptions.contains(document.activeElement)) showSessionMenu(false);
});
sessionToggle.addEventListener("click", () => {
  if (sessionMenuPinned) {
    showSessionMenu(false);
  } else {
    sessionMenuPinned = true;
    showSessionMenu(true);
  }
});
sessionOptions.addEventListener("click", event => {
  const option = event.target.closest("button[data-session]");
  if (!option) return;
  saveProgress(state => { state.session = Number(option.dataset.session); });
  updateSessionTimes();
  showSessionMenu(false);
  sessionToggle.focus();
});
document.addEventListener("pointerdown", event => {
  if (!sessionPicker.contains(event.target)) showSessionMenu(false);
});
sessionPicker.addEventListener("focusout", event => {
  if (!sessionPicker.contains(event.relatedTarget)) showSessionMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !sessionOptions.hidden) {
    const hadFocus = sessionPicker.contains(document.activeElement);
    showSessionMenu(false);
    if (hadFocus) sessionToggle.focus();
  }
});

readSavedProgress();
buildOverview();
selectExam(selected);
showSaveStatus();
window.setInterval(updateTimeline, 30000);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) updateTimeline();
});

if ("serviceWorker" in navigator && ["http:", "https:"].includes(location.protocol)) {
  const worker = navigator.serviceWorker;
  const pageRelease = Number(document.documentElement.dataset.release);
  let registration;
  let pendingUpdate = false;
  let reloading = false;

  function applyUpdate() {
    if (!pendingUpdate || reloading || document.hidden || !storageAvailable || document.querySelector("dialog[open]")) return;
    reloading = true;
    location.reload();
  }

  function checkForUpdate() {
    if (document.hidden) return;
    applyUpdate();
    worker.controller?.postMessage("tracker-release");
    registration?.update().catch(() => {});
  }

  worker.addEventListener("message", event => {
    if (event.source !== worker.controller || event.data?.type !== "tracker-release" || !(event.data.release > pageRelease)) return;
    pendingUpdate = true;
    applyUpdate();
  });
  worker.addEventListener("controllerchange", () => worker.controller?.postMessage("tracker-release"));
  for (const dialog of document.querySelectorAll("dialog")) {
    dialog.addEventListener("close", applyUpdate);
  }
  document.addEventListener("visibilitychange", checkForUpdate);
  window.addEventListener("online", checkForUpdate);
  window.addEventListener("pageshow", checkForUpdate);
  window.setInterval(checkForUpdate, 5 * 60 * 1000);

  worker.register("./sw.js", { updateViaCache: "none" })
    .then(result => {
      registration = result;
      checkForUpdate();
      return worker.ready;
    })
    .then(() => {
      offlineReady = true;
      showSaveStatus();
    })
    .catch(() => {
      // The live checklist and browser storage still work if this browser blocks offline caching.
    });
}
