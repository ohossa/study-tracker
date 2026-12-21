const assert = require("node:assert/strict");
const { createServer } = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");
const os = require("node:os");
const { chromium, webkit } = require("playwright");

const root = path.resolve(__dirname, "..");
const files = new Map([
  ["", "text/html"], ["index.html", "text/html"], ["style.css", "text/css"],
  ["icon.svg", "image/svg+xml"], ["assets/dm-sans.woff2", "font/woff2"],
  ["assets/instrument-serif.woff2", "font/woff2"], ["assets/share-preview.png", "image/png"],
  ["year-3-checklist.pdf", "application/pdf"],
  ...["checklist", "app", "marks-presets", "marks-rules", "marks-ui", "sw"]
    .map(name => [`${name}.js`, "text/javascript"])
]);
const first = '[data-check="uro-1/39"]';
const schedules2 = [
  "10:40 AM–12:05 PM", "10:15 AM–11:15 AM", "2:20 PM–3:25 PM", "11:20 AM–1:25 PM"
];

async function scan(page) {
  await page.addScriptTag({ path: require.resolve("axe-core") });
  const issues = await page.evaluate(async () => (await axe.run({
    runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] }
  })).violations.map(({ id, nodes }) => [id, nodes.map(node => node.target)]));
  assert.deepEqual(issues, []);
}

async function main() {
  const prefix = "/study-tracker/";
  const server = createServer(async (request, response) => {
    const url = new URL(request.url, "http://127.0.0.1");
    const file = url.pathname.startsWith(prefix) ? url.pathname.slice(prefix.length) : null;
    if (!files.has(file)) {
      response.writeHead(404).end();
      return;
    }
    response.writeHead(200, { "Content-Type": files.get(file) });
    response.end(await fs.readFile(path.join(root, file || "index.html")));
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
    await page.goto(base);
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.locator(".lecture-label input").count(), 42);
    assert.deepEqual(await page.locator(".card-range").allTextContents(), [
      "9:00 AM–10:25 AM", "9:00 AM–10:00 AM", "1:00 PM–2:05 PM", "9:00 AM–11:05 AM"
    ]);

    const legacy = Buffer.from(JSON.stringify({
      version: 1, completed: { "uro-1/39": true, "uro-1/39/anki": true },
      boxes: { "uro-1": [{ id: "anki", label: "Anki" }] }
    }));
    await page.getByRole("button", { name: "Progress backup" }).click();
    await page.locator("#backup-file").setInputFiles({ name: "legacy.json", mimeType: "application/json", buffer: legacy });
    await page.getByRole("button", { name: "Replace current progress" }).click();
    await page.getByRole("button", { name: "Close progress backup" }).click();
    assert.equal(await page.locator(first).isChecked(), true);
    assert.equal(await page.locator('[data-check="uro-1/39/anki"]').isChecked(), true);

    await page.locator("#session-toggle").hover();
    await page.getByRole("button", { name: "Session 2", exact: true }).click();
    assert.deepEqual(await page.locator(".card-range").allTextContents(), schedules2);
    await page.reload();
    assert.deepEqual(await page.locator(".card-range").allTextContents(), schedules2);
    await page.locator("#session-toggle").focus();
    await page.keyboard.press("Enter");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    assert.match(await page.locator(".card-range").first().innerText(), /9:00 AM/);
    await page.locator("#session-toggle").hover();
    await page.getByRole("button", { name: "Session 2", exact: true }).click();
    await scan(page);
    if (previews) await page.screenshot({ path: path.join(previews, "Study Tracker desktop.png") });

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
    await page.locator("#marks-module").selectOption("MGL-3");
    assert.match(await page.locator("#marks-pass-rule").innerText(), /156 overall and 41.6 \/ 104/);
    await page.getByLabel("Final — Paper 1").fill("36");
    await page.getByLabel("Final — Paper 2").fill("5.60");
    assert.match(await page.locator("#marks-gate").innerText(), /Requirement met/);
    await page.locator("#marks-module").selectOption("MUG-3");
    assert.equal(await page.getByLabel("Assessment 1", { exact: true }).inputValue(), "25");
    await scan(page);
    if (previews) await page.screenshot({ path: path.join(previews, "Marks calculator preview.png") });
    await page.getByRole("button", { name: "Close marks calculator" }).click();

    await page.getByRole("button", { name: "Progress backup" }).click();
    const downloading = page.waitForEvent("download");
    await page.getByRole("button", { name: "Download backup" }).click();
    const saved = JSON.parse(await fs.readFile(await (await downloading).path(), "utf8"));
    assert.equal(saved.session, 2);
    assert.equal(saved.marks["MGL-3"]["git-final-2"], "5.60");
    assert.deepEqual(saved.completed, { "uro-1/39": true, "uro-1/39/anki": true });
    assert.deepEqual(errors, []);
    await context.close();
    context = null;

    safari = await webkit.launch();
    const phone = await safari.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const mobile = await phone.newPage();
    mobile.setDefaultTimeout(7000);
    await mobile.goto(base);
    await mobile.locator("#session-toggle").tap();
    await mobile.getByRole("button", { name: "Session 2", exact: true }).tap();
    assert.deepEqual(await mobile.locator(".card-range").allTextContents(), schedules2);
    for (const width of [320, 390, 590, 768]) {
      await mobile.setViewportSize({ width, height: 900 });
      assert.equal(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `overflow at ${width}px`);
    }
    await mobile.setViewportSize({ width: 390, height: 844 });
    await mobile.evaluate(() => document.fonts.ready);
    if (previews) await mobile.screenshot({ path: path.join(previews, "Study Tracker mobile.png") });
    await mobile.getByRole("button", { name: "Marks calculator" }).tap();
    await mobile.locator("#marks-module").selectOption("MGL-3");
    await mobile.getByLabel("Final — Paper 1").fill("36");
    await mobile.getByLabel("Final — Paper 2").fill("5,6");
    assert.match(await mobile.locator("#marks-gate").innerText(), /Requirement met/);
    await safari.close();
    safari = null;

    const stopped = new Promise(resolve => server.close(resolve));
    server.closeAllConnections();
    await stopped;
    await assert.rejects(fetch(base));
    context = await chromium.launchPersistentContext(profile);
    const offline = context.pages()[0];
    offline.setDefaultTimeout(7000);
    assert.equal((await offline.goto(base + "#uro-1")).fromServiceWorker(), true);
    assert.equal(await offline.locator(first).isChecked(), true);
    assert.deepEqual(await offline.locator(".card-range").allTextContents(), schedules2);
    await offline.getByRole("button", { name: "Marks calculator" }).click();
    assert.equal(await offline.getByLabel("Assessment 1", { exact: true }).inputValue(), "25");
    await offline.getByLabel("Assessment 2", { exact: true }).fill("23");
    await offline.getByRole("button", { name: "Close marks calculator" }).click();
    await offline.locator(first).uncheck();
    assert.equal((await offline.reload()).fromServiceWorker(), true);
    assert.equal(await offline.locator(first).isChecked(), false);
    await offline.getByRole("button", { name: "Marks calculator" }).click();
    assert.equal(await offline.getByLabel("Assessment 2", { exact: true }).inputValue(), "23");
    assert.equal(await offline.evaluate(async () => {
      const pdf = await fetch("./year-3-checklist.pdf");
      return pdf.ok && pdf.headers.get("content-type") === "application/pdf";
    }), true);

    console.log("Chromium and WebKit passed. Session switching by hover, keyboard and touch, legacy backup restore, presets and grade gates, axe checks, offline restart and writes, and offline PDF.");
  } finally {
    await context?.close();
    await safari?.close();
    server.close();
    await fs.rm(profile, { recursive: true, force: true });
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
