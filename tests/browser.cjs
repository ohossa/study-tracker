const assert = require("node:assert/strict");
const { createServer } = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");
const os = require("node:os");
const { chromium, webkit } = require("playwright");
const { buildRelease } = require("../tools/build-release.cjs");

const root = path.resolve(__dirname, "..");
const files = new Map([
  ["", "text/html"], ["index.html", "text/html"], ["style.css", "text/css"],
  ["icon.svg", "image/svg+xml"], ["assets/dm-sans.woff2", "font/woff2"],
  ["assets/instrument-serif.woff2", "font/woff2"], ["assets/share-preview.png", "image/png"],
  ["year-3-checklist.pdf", "application/pdf"], ["urogenital-final-checklist.pdf", "application/pdf"],
  ...["checklist", "exam-timings", "timeline", "theme", "app", "marks-presets", "marks-rules", "marks-ui", "sw"]
    .map(name => [`${name}.js`, "text/javascript"])
]);
const researchCard = '[data-exam="research"]';
const first = '[data-check="uro-1/39"]';
const schedules2 = [
  "10:40 AM–12:05 PM", "10:15 AM–11:15 AM", "2:20 PM–3:25 PM", "11:20 AM–1:25 PM", "3:35 PM–4:15 PM", "4:25 PM–4:55 PM"
];

async function scan(page) {
  if (!await page.evaluate(() => Boolean(window.axe))) await page.addScriptTag({ path: require.resolve("axe-core") });
  const issues = await page.evaluate(async () => (await axe.run({
    runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] }
  })).violations.map(({ id, nodes }) => [id, nodes.map(node => node.target)]));
  assert.deepEqual(issues, []);
}

async function main() {
  const prefix = "/study-tracker/";
  const initial = await buildRelease(8);
  const revised = await buildRelease(9, async file => {
    const content = await fs.readFile(path.join(root, file));
    if (file !== "checklist.js") return content;
    const exams = JSON.parse(content.toString().trim().slice("const EXAMS = ".length, -1));
    const source = exams.find(exam => exam.id === "git-2").sections.find(section => section.name === "Histology");
    const target = exams.find(exam => exam.id === "git-1").sections.find(section => section.name === "Histology");
    target.entries.push(...source.entries.splice(source.entries.findIndex(entry => entry.number === "46"), 1));
    return Buffer.from(`const EXAMS = ${JSON.stringify(exams)};
`);
  });
  let nextRelease = false;
  let staleAsset = false;
  const server = createServer(async (request, response) => {
    const url = new URL(request.url, "http://127.0.0.1");
    const file = url.pathname.startsWith(prefix) ? url.pathname.slice(prefix.length) : null;
    if (!files.has(file)) {
      response.writeHead(404).end();
      return;
    }
    response.writeHead(200, { "Content-Type": files.get(file) });
    const selectedRelease = nextRelease && !(staleAsset && file === "checklist.js" && url.searchParams.get("release") === "9")
      ? revised : initial;
    response.end(selectedRelease.get(file || "index.html"));
  });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const base = `http://127.0.0.1:${server.address().port}${prefix}`;
  const profile = await fs.mkdtemp(path.join(os.tmpdir(), "study-tracker-"));
  const previews = process.env.STUDY_PREVIEWS;
  let context;
  let safari;
  try {
    context = await chromium.launchPersistentContext(profile, { viewport: { width: 1440, height: 1050 } });
    const page = context.pages()[0];
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    page.setDefaultTimeout(7000);
    await page.clock.setFixedTime(new Date("2026-12-21T12:00:00Z"));
    await page.goto(base);
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
    await page.evaluate(() => document.fonts.ready);
    await page.emulateMedia({ colorScheme: "dark" });
    await page.waitForFunction(() => document.documentElement.dataset.theme === "dark");
    const toggle = page.getByRole("switch", { name: "Dark mode" });
    assert.equal(await toggle.getAttribute("aria-checked"), "true");
    await toggle.focus();
    await page.keyboard.press("Space");
    assert.equal(await toggle.getAttribute("aria-checked"), "false");
    await scan(page);
    await toggle.hover({ position: { x: 47, y: 14 } });
    assert.notEqual(await toggle.evaluate(button => button.style.getPropertyValue("--track-x")), "");
    await toggle.click();
    assert.equal(await toggle.getAttribute("aria-checked"), "true");
    await page.emulateMedia({ reducedMotion: "reduce" });
    assert.equal(await page.locator(".theme-orb").evaluate(orb => getComputedStyle(orb).transitionDuration), "0s");
    await page.emulateMedia({ reducedMotion: "no-preference", colorScheme: "light" });
    assert.equal(await page.locator(".lecture-label input").count(), 45);
    await page.locator('[data-exam="medical-ethics"]').click();
    assert.equal(await page.locator(".lecture-label input").count(), 9);
    assert.equal(await page.locator("#lecture-list a").count(), 0);
    assert.equal(await page.locator(".subject-group").count(), 4);
    assert.equal(await page.locator("#subject").isVisible(), false);
    await page.locator("#search").fill("conflict");
    assert.equal(await page.locator(".lecture-label input").count(), 1);
    await page.locator("#search").fill("");
    await page.locator('[data-check="medical-ethics/4"]').check();
    await page.reload();
    assert.equal(await page.locator('[data-check="medical-ethics/4"]').isChecked(), true);
    await page.locator('[data-check="medical-ethics/4"]').uncheck();
    assert.equal(await page.locator(".hero a").count(), 0);
    assert.equal(await page.locator(".exam-card").count(), 6);
    assert.equal(await page.locator(".timeline-day").count(), 5);
    for (const [exam, book] of [["git-1", "Book 1"], ["git-2", "Book 2"]]) {
      assert.equal(await page.locator(`[data-exam="${exam}"] .card-scope`).innerText(), book);
      await page.locator(`[data-exam="${exam}"]`).click();
      assert.equal(await page.locator("#selected-book").innerText(), book);
    }
    assert.equal(await page.locator(".timeline-day").last().locator(".exam-card").count(), 2);
    assert.match(await page.locator("#timeline-next").innerText(), /Urogenital 1/);
    assert.equal(await page.locator("#timeline-countdown").innerText(), "9 days left");
    await page.locator(researchCard).click();
    assert.equal(new URL(page.url()).hash, "#research");
    assert.equal(await page.locator("#selected-title").innerText(), "Research");
    assert.equal(await page.locator(".lecture-label input").count(), 7);
    assert.equal(await page.locator(researchCard).getAttribute("aria-current"), "true");
    await page.locator('[data-check="research/7"]').check();
    assert.equal(await page.locator(`${researchCard} .card-count`).innerText(), "1 / 7 done");
    assert.equal(await page.locator("#overall-count").innerText(), "1 / 201");
    assert.equal(await page.locator('#matrix [data-lecture="research/7"]').getAttribute("class"), "marked");
    await page.reload();
    assert.equal(await page.locator('[data-check="research/7"]').isChecked(), true);
    assert.equal(await page.locator(`${researchCard} progress`).getAttribute("value"), "1");
    assert.equal(await toggle.getAttribute("aria-checked"), "true");
    await page.locator('[data-exam="uro-2"]').click();
    assert.match(await page.locator("#scope-note").innerText(), /Paper 2 covers Study Guide Part 1/);
    assert.equal(await page.locator(".assessment-tag").filter({ hasText: /^Not / }).count(), 7);
    assert.equal(await page.getByText("Part 1 listed in Assessment 1", { exact: true }).count(), 0);
    assert.equal(await page.locator("#assessment-note").isVisible(), true);
    await scan(page);
    assert.equal(await page.locator(".lecture-label input").count(), 44);
    assert.equal(await page.getByRole("heading", { name: /^Clinical/ }).count(), 1);
    assert.equal(await page.getByRole("checkbox", { name: /Acute kidney injury/ }).count(), 1);
    assert.equal(await page.getByRole("checkbox", { name: /Renal radiology/ }).count(), 0);
    await page.locator('[data-exam="git-1"]').click();
    assert.equal(await page.getByRole("switch", { name: "Show assessment labels" }).isVisible(), false);
    assert.equal(await page.locator(".page-reference").count(), 46);
    assert.equal(await page.locator(".page-reference").filter({ hasText: "Book 1 · pp. 141–145" }).count(), 1);
    assert.equal(await page.locator(".page-reference").filter({ hasText: "Book 2 · pp. 214–216" }).count(), 1);
    assert.equal(await page.locator("#scope-note").isVisible(), true);
    await page.locator('[data-exam="uro-1"]').click();
    assert.equal(await page.locator(".assessment-tag").filter({ hasText: /^Not / }).count(), 19);
    assert.equal(await page.getByText("Male sexual act excluded in Assessment 2", { exact: true }).count(), 1);
    const assessmentLabels = page.getByRole("switch", { name: "Show assessment labels" });
    const excluded = page.locator('[data-check="uro-1/63"]');
    const included = page.locator(first);
    const background = input => input.evaluate(node => getComputedStyle(node.closest("label")).backgroundColor);
    assert.equal(await background(excluded), await background(included));
    await excluded.check();
    await included.check();
    await page.mouse.move(0, 0);
    assert.equal(await background(excluded), await background(included));
    await included.uncheck();
    await assessmentLabels.uncheck();
    assert.equal(await page.locator(".assessment-tag:visible").count(), 0);
    assert.equal(await excluded.isChecked(), true);
    await page.reload();
    assert.equal(await assessmentLabels.isChecked(), false);
    assert.equal(await page.locator(".assessment-tag:visible").count(), 0);
    assert.equal(await excluded.isChecked(), true);
    await page.locator('[data-exam="uro-2"]').click();
    assert.equal(await assessmentLabels.isChecked(), false);
    await assessmentLabels.check();
    assert.equal(await page.locator(".assessment-tag:visible").count(), 7);
    await page.locator('[data-exam="uro-1"]').click();
    await excluded.uncheck();
    await scan(page);
    await page.setViewportSize({ width: 635, height: 724 });
    assert.ok((await page.locator("#search").boundingBox()).width >= 400);
    await page.locator("#subject").selectOption({ label: "Anatomy & Embryology" });
    assert.equal(await page.locator(".lecture-label input").count(), 10);
    await page.locator("#status").selectOption("done");
    assert.equal(await page.locator(".lecture-label input").count(), 0);
    await page.locator("#status").selectOption("");
    await page.locator("#subject").selectOption("");
    await page.setViewportSize({ width: 1440, height: 1050 });
    await page.evaluate(() => scrollTo(0, 0));
    assert.deepEqual(await page.locator(".exam-card .card-range").allTextContents(), [
      "9:00 AM–10:25 AM", "9:00 AM–10:00 AM", "1:00 PM–2:05 PM", "9:00 AM–11:05 AM", "2:00 PM–2:40 PM", "2:50 PM–3:20 PM"
    ]);

    const legacy = Buffer.from(JSON.stringify({
      version: 1, completed: { "uro-1/39": true, "uro-1/39/anki": true, "uro-2/C1": true, "git-2/46": true, "git-2/46/cards": true },
      boxes: { "uro-1": [{ id: "anki", label: "Anki" }], "git-2": [{ id: "cards", label: "Flashcards" }] }
    }));
    await page.getByRole("button", { name: "Progress backup" }).click();
    await page.locator("#backup-file").setInputFiles({ name: "legacy.json", mimeType: "application/json", buffer: legacy });
    await page.getByRole("button", { name: "Replace current progress" }).click();
    await page.getByRole("button", { name: "Close progress backup" }).click();
    assert.equal(await page.locator(first).isChecked(), true);
    assert.equal(await page.locator('[data-check="uro-1/39/anki"]').isChecked(), true);
    assert.equal(await page.getByRole("checkbox", { name: "C1 Renal history and examination Not included in Assessment 2", exact: true }).isChecked(), true);
    assert.equal(await page.getByRole("checkbox", { name: "C4 Genital tract infection Not included in Assessment 2", exact: true }).count(), 1);
    assert.equal(await page.getByRole("checkbox", { name: /Acute kidney injury/ }).count(), 0);

    await page.locator("#session-toggle").hover();
    await page.getByRole("button", { name: "Session 2", exact: true }).click();
    assert.deepEqual(await page.locator(".exam-card .card-range").allTextContents(), schedules2);
    await page.reload();
    assert.deepEqual(await page.locator(".exam-card .card-range").allTextContents(), schedules2);
    await page.locator("#session-toggle").focus();
    await page.keyboard.press("Enter");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    assert.match(await page.locator(".exam-card .card-range").first().innerText(), /9:00 AM/);
    await page.locator("#session-toggle").hover();
    await page.getByRole("button", { name: "Session 2", exact: true }).click();
    await scan(page);
    if (previews) await page.screenshot({ path: path.join(previews, "Study Tracker dark mode.png") });

    await page.getByRole("button", { name: "Marks calculator" }).click();
    assert.equal(await page.locator("#marks-fields input").count(), 7);
    assert.match(await page.locator("#marks-pass-rule").innerText(), /120 overall and 32 \/ 80/);
    await page.getByLabel("Assessment 1", { exact: true }).fill("25");
    await page.getByLabel("Final — Paper 1").fill("30");
    await page.getByLabel("Final — Paper 2").fill("2");
    assert.match(await page.locator("#marks-gate").innerText(), /Requirement met/);
    assert.match(await page.locator("#marks-prediction").innerText(), /Guaranteed minimum: Fail/);
    await page.getByLabel("Final — Paper 2").fill("55");
    assert.equal(await page.getByLabel("Final — Paper 2").getAttribute("aria-invalid"), "true");
    assert.equal(await page.locator("#marks-prediction").innerText(), "");
    await page.getByLabel("Final — Paper 2").fill("2");
    await page.getByRole("button", { name: "GIT", exact: true }).click();
    assert.match(await page.locator("#marks-pass-rule").innerText(), /156 overall and 41.6 \/ 104/);
    await page.getByLabel("Final — Paper 1").fill("36");
    await page.getByLabel("Final — Paper 2").fill("5.60");
    assert.match(await page.locator("#marks-gate").innerText(), /Requirement met/);
    await page.getByRole("button", { name: "Urogenital", exact: true }).click();
    assert.equal(await page.getByLabel("Assessment 1", { exact: true }).inputValue(), "25");
    await scan(page);
    await page.setViewportSize({ width: 635, height: 724 });
    assert.equal(await page.locator("#marks-module button").count(), 2);
    assert.ok((await page.locator("#marks-module").boundingBox()).width >= 260);
    if (previews) await page.screenshot({ path: path.join(previews, "Marks calculator dark mode.png") });
    await page.setViewportSize({ width: 1440, height: 1050 });
    await page.getByRole("button", { name: "Close marks calculator" }).click();

    await page.locator(researchCard).click();
    await page.locator('[data-check="research/7"]').check();
    await page.getByRole("button", { name: "Progress backup" }).click();
    const downloading = page.waitForEvent("download");
    await page.getByRole("button", { name: "Download backup" }).click();
    const exported = await fs.readFile(await (await downloading).path());
    const saved = JSON.parse(exported);
    assert.match(await page.locator("#backup-status").innerText(), /4 lecture checkmarks/);
    assert.equal(saved.session, 2);
    assert.equal(saved.marks["MGL-3"]["git-final-2"], "5.60");
    assert.deepEqual(saved.completed, { "uro-1/39": true, "uro-1/39/anki": true, "uro-2/C1": true, "research/7": true, "git-2/46": true, "git-2/46/cards": true });
    assert.deepEqual(errors, []);
    await page.getByRole("button", { name: "Close progress backup" }).click();

    const secondTab = await context.newPage();
    await secondTab.goto(base);
    await secondTab.waitForFunction(() => navigator.serviceWorker.controller !== null);
    await page.bringToFront();
    await page.getByRole("button", { name: "Progress backup" }).click();
    nextRelease = true;
    staleAsset = true;
    const staleInstall = await page.evaluate(async () => {
      const registration = await navigator.serviceWorker.getRegistration();
      const result = new Promise(resolve => registration.addEventListener("updatefound", () => {
        const candidate = registration.installing;
        candidate.addEventListener("statechange", () => {
          if (["redundant", "activated"].includes(candidate.state)) resolve(candidate.state);
        });
      }, { once: true }));
      await registration.update().catch(() => {});
      return result;
    });
    assert.equal(staleInstall, "redundant", "A stale release file must prevent activation");
    assert.equal(await page.locator("html").getAttribute("data-release"), "8");
    staleAsset = false;
    const workerChanged = page.evaluate(() => new Promise(resolve => {
      navigator.serviceWorker.addEventListener("controllerchange", () => resolve(), { once: true });
    }));
    await page.evaluate(async () => (await navigator.serviceWorker.getRegistration()).update());
    await workerChanged;
    assert.equal(secondTab.isClosed(), false);
    assert.equal(await page.locator("#backup-dialog").isVisible(), true);
    assert.equal(await page.locator("html").getAttribute("data-release"), "8");
    await page.getByRole("button", { name: "Close progress backup" }).click();
    await page.waitForFunction(() => document.documentElement.dataset.release === "9", null, { timeout: 10000 });
    assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
    assert.equal(await page.locator('[data-check="research/7"]').isChecked(), true);
    await page.locator('[data-exam="git-1"]').click();
    assert.equal(await page.locator('[data-check="git-2/46"]').isChecked(), true);
    assert.equal(await page.locator('[data-check="git-2/46/cards"]').isChecked(), true);
    await page.getByRole("button", { name: "Marks calculator" }).click();
    await page.getByRole("button", { name: "GIT", exact: true }).click();
    assert.equal(await page.getByLabel("Final — Paper 2").inputValue(), "5.60");
    await page.getByRole("button", { name: "Close marks calculator" }).click();
    await context.close();
    context = null;
    const safari = await webkit.launch().catch(error => {
      console.warn("WebKit binary not installed; running the mobile checks in Chromium instead.");
      return chromium.launch();
    });
    const phone = await safari.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const mobile = await phone.newPage();
    mobile.setDefaultTimeout(7000);
    await mobile.goto(base);
    await mobile.getByRole("switch", { name: "Dark mode" }).tap();
    assert.equal(await mobile.locator("html").getAttribute("data-theme"), "dark");
    await mobile.locator("#session-toggle").tap();
    await mobile.getByRole("button", { name: "Session 2", exact: true }).tap();
    assert.deepEqual(await mobile.locator(".exam-card .card-range").allTextContents(), schedules2);
    await mobile.locator(researchCard).tap();
    assert.equal(await mobile.locator("#subject").isVisible(), false);
    for (const width of [320, 390, 590, 635, 768]) {
      await mobile.setViewportSize({ width, height: 900 });
      assert.equal(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `overflow at ${width}px`);
      assert.ok((await mobile.locator("#search").boundingBox()).width >= 210, `search space at ${width}px`);
    }
    await mobile.setViewportSize({ width: 390, height: 844 });
    await mobile.evaluate(() => document.fonts.ready);
    if (previews) await mobile.screenshot({ path: path.join(previews, "Study Tracker dark mobile.png") });
    await mobile.getByRole("button", { name: "Marks calculator" }).tap();
    await mobile.getByRole("button", { name: "GIT", exact: true }).click();
    await mobile.getByLabel("Final — Paper 1").fill("36");
    await mobile.getByLabel("Final — Paper 2").fill("5,6");
    assert.match(await mobile.locator("#marks-gate").innerText(), /Requirement met/);

    const laptop = await safari.newPage();
    laptop.setDefaultTimeout(7000);
    await laptop.goto(base + "#medical-ethics");
    await laptop.locator("#search").fill("not-visible");
    await laptop.getByRole("button", { name: "Progress backup" }).click();
    const fileInput = laptop.locator("#backup-file");
    const replace = laptop.getByRole("button", { name: "Replace current progress" });
    const putBackup = buffer => fileInput.setInputFiles({ name: "backup.json", mimeType: "application/json", buffer });
    const blankBackup = Buffer.from(JSON.stringify({ version: 1, completed: {}, boxes: {}, session: 1, marks: {} }));
    await laptop.getByRole("button", { name: "Download backup" }).click();
    assert.match(await laptop.locator("#backup-status").innerText(), /No progress to download/);
    await putBackup(Buffer.from("{"));
    await laptop.getByText(/not a valid Study Tracker backup/).waitFor();
    assert.equal(await replace.isVisible(), false);
    await putBackup(blankBackup);
    await laptop.getByText(/This backup has no saved progress/).waitFor();
    assert.equal(await replace.isVisible(), false);
    await putBackup(exported);
    await replace.waitFor();
    assert.match(await laptop.locator("#restore-summary").innerText(), /Urogenital 1: 2.*GIT 1: 1.*Research: 1/);
    assert.equal(await laptop.locator("#overall-count").innerText(), "0 / 201");
    await replace.click();
    assert.match(await laptop.locator("#backup-status").innerText(), /Backup restored\. 4 lecture checkmarks/);
    await laptop.getByRole("button", { name: "View Urogenital 1 checklist" }).click();
    assert.equal(await laptop.locator("#search").inputValue(), "");
    assert.equal(await laptop.locator(first).isChecked(), true);
    assert.equal(await laptop.locator('[data-check="uro-1/39/anki"]').isChecked(), true);
    assert.equal(await laptop.locator("#session-toggle").innerText(), "Session 2");
    await laptop.getByRole("button", { name: "Progress backup" }).click();
    await putBackup(blankBackup);
    await laptop.getByText(/This backup has no saved progress/).waitFor();
    assert.equal(await replace.isVisible(), false);
    await laptop.reload();
    assert.equal(await laptop.locator(first).isChecked(), true);
    assert.equal(await laptop.locator("#overall-count").innerText(), "4 / 201");
    await laptop.getByRole("button", { name: "Marks calculator" }).click();
    await laptop.getByRole("button", { name: "GIT", exact: true }).click();
    assert.equal(await laptop.getByLabel("Final — Paper 2").inputValue(), "5.60");

    const stopped = new Promise(resolve => server.close(resolve));
    server.closeAllConnections();
    await stopped;
    await assert.rejects(fetch(base));
    context = await chromium.launchPersistentContext(profile);
    const offline = context.pages()[0];
    offline.setDefaultTimeout(7000);
    assert.equal((await offline.goto(base + "#uro-1")).fromServiceWorker(), true);
    assert.equal(await offline.locator(first).isChecked(), true);
    assert.equal(await offline.locator("html").getAttribute("data-theme"), "dark");
    await offline.locator(researchCard).click();
    assert.equal(await offline.locator('[data-check="research/7"]').isChecked(), true);
    await offline.locator('[data-exam="uro-1"]').click();
    assert.deepEqual(await offline.locator(".exam-card .card-range").allTextContents(), schedules2);
    await offline.getByRole("button", { name: "Marks calculator" }).click();
    assert.equal(await offline.getByLabel("Assessment 1", { exact: true }).inputValue(), "25");
    await offline.getByLabel("Assessment 2", { exact: true }).fill("23");
    await offline.getByRole("button", { name: "Close marks calculator" }).click();
    await offline.locator(first).uncheck();
    assert.equal((await offline.reload()).fromServiceWorker(), true);
    assert.equal(await offline.locator(first).isChecked(), false);
    await offline.getByRole("button", { name: "Marks calculator" }).click();
    assert.equal(await offline.getByLabel("Assessment 2", { exact: true }).inputValue(), "23");
    await offline.getByRole("button", { name: "GIT", exact: true }).click();
    assert.equal(await offline.getByLabel("Final — Paper 2").inputValue(), "5.60");
    assert.equal(await offline.evaluate(async () => {
      const pdf = await fetch("./urogenital-final-checklist.pdf");
      return pdf.ok && pdf.headers.get("content-type") === "application/pdf";
    }), true);

    console.log("Chromium desktop + mobile passed. Theme switch and motion preferences, session switching, Research checklist, legacy backups, calculator, light/dark axe checks, verified release upgrade with a stale file, moved GIT progress, marks persistence, offline restart and PDF.");
  } finally {
    await safari?.close();
    await context?.close();
    server.close();
    await fs.rm(profile, { recursive: true, force: true });
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
