# Year 3 Study Tracker

Use the [live checklist](https://ohossa.github.io/study-tracker/) or download the [Urogenital final checklist](https://ohossa.github.io/study-tracker/urogenital-final-checklist.pdf) or the [full checklist and timetable](https://ohossa.github.io/study-tracker/year-3-checklist.pdf).

| Exam | Book and scope | Date | Session 1 | Session 2 | Items |
| --- | --- | --- | --- | --- | ---: |
| Urogenital 1 | Book 2 · Genital system | Wed, 30 Dec 2026 | 9:00–10:25 AM | 10:40 AM–12:05 PM | 42 |
| Urogenital 2 | Book 1 · Urinary system | Mon, 4 Jan 2027 | 9:00–10:00 AM | 10:15–11:15 AM | 41 |
| GIT 1 | Books 1 & 2 · Upper GIT & liver basics | Sat, 9 Jan 2027 | 1:00–2:05 PM | 2:20–3:25 PM | 45 |
| GIT 2 | Mainly Book 2 · Hepatobiliary, small & large intestine | Sat, 16 Jan 2027 | 9:00–11:05 AM | 11:20 AM–1:25 PM | 51 |
| Medical Ethics | Nine textbook chapters | Wed, 20 Jan 2027 | 2:00–2:40 PM | 3:35–4:15 PM | 9 |
| Research | Seven weekly lectures | Wed, 20 Jan 2027 | 2:50–3:20 PM | 4:25–4:55 PM | 7 |

All times are in Cairo. Choose Session 1 or 2 above the exam cards. The picker works with a mouse, touch, and keyboard. Use the session you were assigned. The dates, two time windows and durations come from the supplied Year 3 first-semester timetable for 2026–27. The module coordinator confirmed that Urogenital Paper 1 covers Study Guide Part 2 and Paper 2 covers Study Guide Part 1. The GIT exam groupings follow the supplied checklist. Book references show cross-volume reading, and a current faculty scope notice is needed to confirm the GIT paper boundaries. The three separately scheduled urinary clinical sessions are listed for reference outside the final-paper checklist. The Research card opens the seven supplied weekly lectures in the shared checklist. Its checkmarks count toward both its card progress and overall progress. Medical Ethics groups all nine textbook chapters by the supplied Moodle teaching weeks. Chapter 4 keeps a single checkbox with both Moodle recordings linked.

## Marks and progress

The two marks presets use the [ASU.codes rules at revision 60db268](https://github.com/ohossa/ASU-Medicine/blob/60db268c0c38aa3efc054f572ba78dedf39547c0/src/app/lib/marksRules.ts). Both retain their seven components, paper labels, overall grade thresholds, and combined final-paper requirements. Urogenital requires 120/200 overall and 32/80 across the final papers. GIT requires 156/260 overall and 41.6/104 across the final papers. Enter marks with up to two decimal places. Leave future marks blank to see potential grades and targets.

Checkmarks, custom boxes, session choice, and entered marks save in this browser. The sun-and-moon switch uses the system theme until a student chooses one. Their choice is saved, and the switch respects reduced-motion settings. Once the footer shows **Offline ready**, the application and PDF can reopen offline. Download a separate JSON copy using **Backup → Download backup** before clearing browser data or moving to another device. Restoring a backup replaces the current data after confirmation. Older Study Tracker backups can still be imported. Browser data stays tied to the website address, so use a backup to transfer progress from a local preview to GitHub Pages.

## Run and test

The site has no production build step. Preview it locally from the repository root.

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

- Edit `checklist.js` when the timetable or coverage changes. Keep exam IDs and lecture numbers stable so existing progress still matches.
- Update `marks-presets.js` against the ASU.codes source if the marking scheme changes. Update the test expectations and README alongside it.
- Rebuild the PDF and preview from the same checklist and fonts. Each PDF uses one square per lecture. The Urogenital-only PDF has two pages. The full PDF has four module checklists and a timetable page with the Medical Ethics and Research checklists.

  ```bash
  python3 -m pip install "fonttools[woff]" pillow reportlab pymupdf
  python3 tools/build_assets.py
  python3 tools/verify_pdf.py
  ```

- Increment `RELEASE` in `sw.js` and match `data-release` in `index.html` whenever a cached asset changes. Update the precache list if file names change. An online tracker checks for releases when opened, brought to the foreground, reconnected, and every five minutes while visible. After a newer release has downloaded, the tracker reloads automatically when visible and outside an open dialog. Checkmarks and settings remain in local storage.
- Push to `main`. This GitHub Pages site deploys from `main` at `/(root)`. To publish a fork, enable GitHub Pages in repository settings and replace the canonical URL and Open Graph URLs in `index.html` with the fork’s public Pages address. Check those URLs after deployment. [GitHub Pages publishing guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- The link preview image is `assets/share-preview.png` (1200 × 630). Messaging apps may keep an earlier preview for a previously shared URL.

Font licenses are included in `assets/`.
