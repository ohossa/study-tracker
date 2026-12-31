const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { resolve } = require("node:path");
const presets = require("../marks-presets.js");
const { evaluateMarks, scoreInCents } = require("../marks-rules.js");

const read = name => readFileSync(resolve(__dirname, "..", name), "utf8");
const exams = JSON.parse(read("checklist.js").trim().slice("const EXAMS = ".length, -1));
const [uro, git] = presets;
const { examTimeline } = require("../timeline.js");
const extras = JSON.parse(read("exam-timings.js").trim().slice("const ADDITIONAL_EXAMS = ".length, -1));

test("the paper scopes contain all 179 numbered lectures and six dated clinical topics", () => {
  assert.deepEqual(exams.map(exam => [exam.name, exam.book]), [
    ["Urogenital 1", 2], ["Urogenital 2", 1], ["GIT 1", 1], ["GIT 2", 2]
  ]);
  assert.deepEqual(exams.map(exam => exam.sections.flatMap(section => section.entries).length), [45, 44, 45, 51]);
  for (const [start, end, count] of [[0, 2, 83], [2, 4, 96]]) {
    const entries = exams.slice(start, end).flatMap(exam => exam.sections.flatMap(section => section.entries));
    const numbers = entries.map(entry => entry.number).filter(number => !number.startsWith("C")).map(Number);
    assert.deepEqual(numbers.sort((left, right) => left - right), Array.from({ length: count }, (_, i) => i + 1));
  }
  const [genital, urinary] = exams.slice(0, 2).map(exam => exam.sections.at(-1));
  assert.equal(genital.name, "Clinical");
  assert.equal(urinary.name, "Clinical");
  assert.deepEqual(genital.entries.map(entry => entry.title), ["Genital tract infection", "Renal radiology", "Renal history and examination"]);
  assert.deepEqual(urinary.entries.map(entry => entry.title), ["Acute kidney injury", "Chronic kidney disease", "Urinary tract infection"]);
  assert.equal(genital.entries.find(entry => entry.number === "C1").progressPaper, "uro-2");
  assert.equal(genital.entries.find(entry => entry.number === "C3").progressPaper, "uro-2");
});

test("both Cairo windows match the timetable for each exam", () => {
  assert.deepEqual(exams.map(exam => exam.sessions.flat().map(value => value.slice(0, 16))), [
    ["2026-12-30T09:00", "2026-12-30T10:25", "2026-12-30T10:40", "2026-12-30T12:05"],
    ["2027-01-04T09:00", "2027-01-04T10:00", "2027-01-04T10:15", "2027-01-04T11:15"],
    ["2027-01-09T13:00", "2027-01-09T14:05", "2027-01-09T14:20", "2027-01-09T15:25"],
    ["2027-01-16T09:00", "2027-01-16T11:05", "2027-01-16T11:20", "2027-01-16T13:25"]
  ]);
  for (const [index, exam] of exams.entries()) {
    for (const [start, end] of exam.sessions) {
      assert.ok([start, end].every(time => time.endsWith("+02:00")));
      assert.equal((Date.parse(end) - Date.parse(start)) / 60000, [85, 60, 65, 125][index]);
    }
  }
});

test("ASU.codes preset sections, grade thresholds and final gates match", () => {
  assert.deepEqual(uro.sections.map(section => section.max), [25, 25, 50, 10, 10, 45, 35]);
  assert.deepEqual(git.sections.map(section => section.max), [34, 34, 58, 20, 10, 36, 68]);
  assert.deepEqual(uro.boundaries, { A: 170, B: 150, C: 130, D: 120 });
  assert.deepEqual(git.boundaries, { A: 221, B: 195, C: 169, D: 156 });
  assert.equal(evaluateMarks(uro, {}).total, 20000);
  assert.equal(evaluateMarks(git, {}).total, 26000);
  assert.equal(evaluateMarks(uro, {}).needsFinal, 3200);
  assert.equal(evaluateMarks(git, {}).needsFinal, 4160);
});

test("exact final thresholds pass and one cent below fails even at passing overall totals", () => {
  for (const preset of [uro, git]) {
    const [paper1, paper2] = preset.finalPass.sectionIds;
    const maxPaper1 = preset.sections.find(section => section.id === paper1).max;
    const scores = Object.fromEntries(preset.sections.map(section => [section.id, String(section.max)]));
    const paper1Score = Math.min(maxPaper1, preset.finalPass.minimum - 1);
    scores[paper1] = String(paper1Score);
    scores[paper2] = (preset.finalPass.minimum - paper1Score - .01).toFixed(2);
    const below = evaluateMarks(preset, scores);
    assert.equal(below.gate, "failed");
    assert.equal(below.potential, "Fail");
    assert.ok(below.entered >= preset.boundaries.D * 100);
    scores[paper2] = (preset.finalPass.minimum - paper1Score).toFixed(2);
    assert.equal(evaluateMarks(preset, scores).gate, "passed");
  }
  assert.equal(evaluateMarks(uro, { "mug-final-1": "30", "mug-final-2": "2" }).guaranteed, "Fail");
});

test("targets require enough marks overall and enough marks still available in the finals", () => {
  const completed = Object.fromEntries(uro.sections.slice(0, 5).map(section => [section.id, String(section.max)]));
  const result = evaluateMarks(uro, completed);
  assert.equal(result.targets.find(target => target.grade === "A").needed, 5000);
  assert.equal(result.targets.find(target => target.grade === "D").needed, 3200);
  assert.equal(result.guaranteed, "Fail");
  assert.equal(result.potential, "A");
  const impossible = evaluateMarks(git, { "git-final-2": "0" });
  assert.equal(impossible.gate, "failed");
  assert.ok(impossible.targets.every(target => target.status === "out-of-reach"));
});

test("valid decimal scores use exact arithmetic and invalid input is identified", () => {
  for (const [raw, value] of [["0", 0], ["5.60", 560], ["5,6", 560], [".5", 50], ["36", 3600]]) {
    assert.equal(scoreInCents(raw, 36), value);
  }
  for (const raw of ["", " ", "36.01", "-1", "NaN", "Infinity", "2.005", "3e1", "invalid"]) {
    assert.equal(scoreInCents(raw, 36), null);
  }
  assert.deepEqual(evaluateMarks(git, { "git-final-1": "37" }).invalid, ["git-final-1"]);
  assert.equal(evaluateMarks(uro, { "mug-final-1": "45", "mug-final-2": "35" }).finalEarned, 8000);
  assert.deepEqual(evaluateMarks(uro, { "mug-final-2": "35.01" }).invalid, ["mug-final-2"]);
});

test("the share metadata points at a real image with the declared size", () => {
  const page = read("index.html");
  const png = readFileSync(resolve(__dirname, "../assets/share-preview.png"));
  assert.match(page, /property="og:image" content="https:\/\/ohossa\.github\.io\/study-tracker\/assets\/share-preview\.png\?v=\d+"/);
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
  assert.doesNotMatch(page, /\bEMP\b/);
  assert.match(page, /property="og:title" content="Year 3 Finals"/);
  assert.match(page, /<h1 id="page-title">Year 3<br>Finals<\/h1>/);
});

test("Medical Ethics and Research timings match the January 20 notice", () => {
  assert.deepEqual(extras.map(exam => exam.sessions.flat().map(value => value.slice(0, 16))), [
    ["2027-01-20T14:00", "2027-01-20T14:40", "2027-01-20T15:35", "2027-01-20T16:15"],
    ["2027-01-20T14:50", "2027-01-20T15:20", "2027-01-20T16:25", "2027-01-20T16:55"]
  ]);
  assert.deepEqual(extras[0].sections.map(section => section.entries.length), [2, 2, 2, 3]);
  const chapters = extras[0].sections.flatMap(section => section.entries);
  assert.deepEqual(chapters.map(entry => entry.number), ["1", "2", "3", "4", "5", "6", "7", "8", "9"]);
  assert.deepEqual(chapters.map(entry => entry.reference), [1, 4, 9, 12, 17, 23, 28, 30, 37].map(page => `Book p. ${page}`));
  assert.equal(chapters[3].title, "Confidentiality & Conflict of Interest");
  for (const file of ["index.html", "app.js", "exam-timings.js", "checklist.js"]) {
    assert.doesNotMatch(read(file), /asu2learn|moodle/i);
  }
  assert.deepEqual(extras[1].sections[0].entries.map(entry => entry.number), ["1", "2", "3", "4", "5", "6", "7"]);
});

test("GIT cross-volume readings and Urogenital study-guide assignments remain visible", () => {
  const volume2 = exams[2].sections.flatMap(section => section.entries)
    .filter(entry => entry.reference === "Book 2").map(entry => Number(entry.number));
  assert.deepEqual(volume2.sort((a, b) => a - b), [15, 20, 29, 33, 38, 39, 40, 41, 43, 44, 45]);
  for (const [examIndex, number] of [[2, "32"], [3, "51"]]) {
    const entry = exams[examIndex].sections.flatMap(section => section.entries).find(item => item.number === number);
    assert.equal(entry.reference, "Books 1 & 2");
    assert.equal(exams[examIndex].bookLabel, `Book ${examIndex - 1}`);
    assert.match(exams[examIndex].scopeNote, /The lecture list is a draft/);
  }
  assert.match(exams[0].scopeNote, /Paper 1 covers Study Guide Part 2, confirmed/);
  assert.match(exams[1].scopeNote, /Paper 2 covers Study Guide Part 1, confirmed/);
  assert.ok(exams.slice(0, 2).every(exam => exam.sections.at(-1).name === "Clinical"));
});

test("Final 2 highlights the rows absent from the Assessment 1 checklist", () => {
  const rows = exams[1].sections.flatMap(section => section.entries);
  assert.deepEqual(rows.filter(row => row.assessmentExcluded).map(row => row.number),
    ["20", "26", "27", "30", "38", "41", "47"]);
  assert.deepEqual(rows.filter(row => row.assessmentDetail).map(row => row.number), []);
  // Lecture 36 corresponds to Systemic Diseases. Clinical UTI is listed separately from microbiology UTI.
  for (const number of ["36", "34", "C2"]) assert.equal(rows.find(row => row.number === number).assessmentExcluded, undefined);
  assert.equal(exams[1].assessmentNumber, 1);
});

test("Final 1 uses the Assessment 2 red entries and identifies mixed lecture 44", () => {
  const rows = exams[0].sections.flatMap(section => section.entries);
  assert.equal(exams[0].assessmentNumber, 2);
  assert.deepEqual(rows.filter(row => row.assessmentExcluded).map(row => row.number),
    ["63", "64", "57", "58", "71", "72", "74", "79", "80", "83", "76", "81", "82", "75", "77", "78", "C4", "C3", "C1"]);
  assert.deepEqual(rows.filter(row => row.assessmentDetail).map(row => [row.number, row.assessmentDetail]),
    [["44", "Male sexual act excluded"]]);
  assert.equal(rows.find(row => row.number === "44").assessmentExcluded, undefined);
});

test("numbered lectures have printed page references for their study guides", () => {
  const lecture = (examIndex, number) => exams[examIndex].sections.flatMap(section => section.entries)
    .find(entry => entry.number === number);
  for (const exam of exams) {
    for (const entry of exam.sections.flatMap(section => section.entries)) {
      if (entry.number.startsWith("C")) {
        assert.equal(entry.reading, undefined);
        continue;
      }
      assert.ok(entry.reading.length > 0);
      for (const { book, pages } of entry.reading) {
        assert.ok([1, 2].includes(book));
        for (const span of pages.split(", ")) {
          assert.match(span, /^[1-9]\d*(–[1-9]\d*)?$/);
          const [start, end = start] = span.split("–").map(Number);
          assert.ok(start <= end);
        }
      }
    }
  }
  assert.deepEqual(lecture(0, "39").reading, [{ book: 2, pages: "1–14" }]);
  assert.deepEqual(lecture(2, "32").reading.map(({ book, pages }) => [book, pages]), [[1, "141–145"], [2, "214–216"]]);
  assert.deepEqual(lecture(3, "61").reading, [{ book: 2, pages: "317–319" }]);
});

test("the exam timeline uses Cairo midnight, the active session, and exam end times", () => {
  const all = [...exams, ...extras];
  const at = (iso, session = 1) => examTimeline(all, session, new Date(iso));
  const next = rows => rows.find(item => item.status !== "finished")?.exam.id;
  const [today] = at("2026-12-29T22:30:00Z");
  assert.equal(today.days, 0);
  assert.equal(today.status, "today");
  assert.equal(at("2026-12-30T07:00:00Z")[0].status, "active");
  assert.equal(at("2026-12-30T07:00:00Z", 2)[0].status, "today");
  assert.equal(next(at("2026-12-30T08:25:00Z")), "uro-2");
  assert.equal(next(at("2027-01-20T12:45:00Z")), "research");
  assert.equal(next(at("2027-01-20T12:45:00Z", 2)), "medical-ethics");
  assert.equal(next(at("2027-01-20T14:55:00Z", 2)), undefined);
});

test("the document identifies its offline release", () => {
  const version = /const RELEASE = (\d+);/.exec(read("sw.js"))[1];
  assert.ok(read("index.html").includes(`data-release="${version}"`));
});


test("Pages publishes a numbered and verified bundle from the tracked source", async () => {
  const { buildRelease } = require("../tools/build-release.cjs");
  const { createHash } = require("node:crypto");
  const files = await buildRelease(51);
  const worker = files.get("sw.js").toString();
  assert.match(worker, /const RELEASE = 51;/);
  assert.match(files.get("index.html").toString(), /data-release="51"/);
  assert.match(files.get("index.html").toString(), /share-preview\.png\?v=51/);
  const manifest = JSON.parse(/const ASSET_HASHES = ({.*});/.exec(worker)[1]);
  assert.equal(Object.keys(manifest).length, files.size - 1);
  for (const [name, content] of files) {
    if (name !== "sw.js") assert.equal(manifest[name], createHash("sha256").update(content).digest("hex"));
  }
  assert.equal(files.has("README.md"), false);
});
