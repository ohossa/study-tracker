# Year 3 Finals

Use the [live checklist](https://ohossa.github.io/study-tracker/) or download the [Urogenital final checklist](https://ohossa.github.io/study-tracker/urogenital-final-checklist.pdf) or the [full checklist and timetable](https://ohossa.github.io/study-tracker/year-3-checklist.pdf).

| Exam | Book and scope | Date | Session 1 | Session 2 | Items |
| --- | --- | --- | --- | --- | ---: |
| Urogenital 1 | Book 2 · Genital system | Wed, 30 Dec 2026 | 9:00–10:25 AM | 10:40 AM–12:05 PM | 45 |
| Urogenital 2 | Book 1 · Urinary system | Mon, 4 Jan 2027 | 9:00–10:00 AM | 10:15–11:15 AM | 44 |
| GIT 1 | Book 1 | Sat, 9 Jan 2027 | 1:00–2:05 PM | 2:20–3:25 PM | 45 |
| GIT 2 | Book 2 | Sat, 16 Jan 2027 | 9:00–11:05 AM | 11:20 AM–1:25 PM | 51 |
| Medical Ethics | Nine textbook chapters | Wed, 20 Jan 2027 | 2:00–2:40 PM | 3:35–4:15 PM | 9 |
| Research | Seven weekly lectures | Wed, 20 Jan 2027 | 2:50–3:20 PM | 4:25–4:55 PM | 7 |

All times are in Cairo. Choose Session 1 or 2 above the exam timeline. The next exam and the days left use the Cairo calendar and the selected session. The picker works with a mouse, touch, and keyboard. Use the session you were assigned. The dates, two time windows and durations come from the supplied Year 3 first-semester timetable for 2026–27. The module coordinator confirmed that Urogenital Paper 1 covers Study Guide Part 2 and Paper 2 covers Study Guide Part 1. GIT 1 covers Book 1 and GIT 2 covers Book 2. The lecture rows and their cross-volume reading references come from the provisional student checklist. The dated clinical lists add genital tract infection, renal radiology, and renal history and examination on 30 December, and acute kidney injury, chronic kidney disease, and urinary tract infection on 4 January. The clinical notice numbers its papers separately from the main timetable. The Research card opens the seven supplied weekly lectures in the shared checklist. Its checkmarks count toward both its card progress and overall progress. Medical Ethics groups all nine textbook chapters by teaching week.

## Urogenital continuous assessment coverage

The website shows assessment status in optional badges. The Show assessment labels switch remembers the browser’s display preference across both Urogenital papers. The printable checklist uses shading.

Final 1 uses the red entries from the supplied Continuous Assessment 2 image. The source combines some topics that the tracker lists as separate lectures. Lecture 44 combines included testicular endocrine function with excluded male sexual act, so the tracker and PDF identify the excluded topic separately.

The Final 2 badges and printable shading identify lectures absent from the supplied Continuous Assessment 1 image. Its ECF regulation entry explicitly lists Part 1. The supplied renal pathology slides label Lecture IV “Systemic diseases and renal syndromes,” which matches the assessment’s Systemic diseases entry and the tracker’s second nephrotic-syndrome row. Urinary tract infection appears under Pharmacology and Clinical in the assessment image. The Microbiology lectures are flagged. The final checklist and existing progress keys are unaffected by these labels.

## Textbook page references

The labels use printed pages from the Urogenital Module Textbook (4th edition, Parts 1 and 2), GIT Module Textbook (5th edition, Parts 1 and 2), and the supplied Medical Ethics textbook. A range can identify a shared reading section. Where a lecture covers material in both GIT books, each reading shows its own book and pages. Clinical and Research entries have no printed reference in these sources.

When editing a reading, verify the topic and printed folio in the named edition. GIT Part 2 continues the numbering from Part 1 and has an unnumbered divider between printed pages 319 and 320. Use the printed folios for the `reading` entries in `checklist.js`.

## Marks and progress

The two marks presets use the [ASU.codes rules at revision 5fe1b99](https://github.com/ohossa/ASU-Medicine/blob/5fe1b9967c1bf35ed4d0a742262898675c12b1b4/src/app/lib/marksRules.ts). Both retain their seven components, paper labels, overall grade thresholds, and combined final-paper requirements. The Urogenital calculator uses a provisional 40-mark maximum for each final paper. Urogenital requires 120/200 overall and 32/80 across the final papers. GIT requires 156/260 overall and 41.6/104 across the final papers. Enter marks with up to two decimal places. Leave future marks blank to see potential grades and targets.

Checkmarks, custom boxes, session choice, and valid entered marks save in this browser, including offline. The release cache stores public website files. Clearing just that cache keeps saved marks and checkmarks. Clearing site data or using a different browser requires a backup to restore them. The sun-and-moon switch uses the system theme until a student chooses one. Their choice is saved, and the switch respects reduced-motion settings. Once the footer shows **Offline ready**, the application and PDF can reopen offline. Download a separate JSON copy using **Backup → Download backup** before clearing browser data or moving to another device. Check that the backup shows the expected lecture counts before transferring it. The restore dialog previews its contents and replaces current data only after confirmation. If the backup is empty, download a fresh one from the browser where the progress is visible. After restoring, use the checklist shortcut to see the restored lectures. Older Study Tracker backups can still be imported. Browser data stays tied to the website address, so use a backup to transfer progress from a local preview to GitHub Pages.

## Run and test

Preview the source locally from the repository root.

```bash
python3 -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000). For verification, use Node.js 24 and install the test dependencies.

```bash
npm ci
npx playwright install chromium webkit
npm test
npm run test:browser
```

The tests cover lecture counts, both sessions and durations, decimal marks, grade thresholds, final-paper pass rules, preview metadata, legacy backups, browser accessibility checks, and persistence after an offline restart. The browser test uses its own local server.

## Maintain and publish

- Edit `checklist.js` when the timetable or coverage changes. Keep exam IDs and lecture numbers stable. To move a numbered GIT lecture, move its existing entry between the GIT papers without changing its number. The tracker keeps its existing checkmark and shows earlier custom boxes alongside the moved lecture.
- Update `marks-presets.js` against the ASU.codes source if the marking scheme changes. Update the test expectations and README alongside it.
- Rebuild the PDF and preview from the same checklist and fonts. Each PDF uses one square per lecture. The Urogenital-only PDF has two pages. The full PDF has four module checklists and a timetable page with the Medical Ethics and Research checklists.

  ```bash
  python3 -m pip install "fonttools[woff]" pillow reportlab pymupdf
  python3 tools/build_assets.py
  python3 tools/verify_pdf.py
  ```

- Push updates to `main`. GitHub Actions runs the unit tests, assigns an increasing release number from the publishing workflow run, and deploys a static bundle. There is no manual cache-version edit for each release. Update the asset list in `sw.js` if public file names change.
- The online tracker checks when opened, brought to the foreground, reconnected, and every five minutes while visible. It verifies all release files before replacing the offline copy. If a file is unavailable or stale, it keeps the previous working copy and retries at the next check. A verified update reloads a visible tab automatically after any open dialog closes.
- To publish a fork, set the Pages source to GitHub Actions and replace the canonical URL and Open Graph URLs in `index.html` with the fork’s public Pages address. Check those URLs after deployment. [GitHub Pages publishing guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- The link preview image is `assets/share-preview.png` (1200 × 630). Messaging apps may keep an earlier preview for a previously shared URL.

Font licenses are included in `assets/`.
