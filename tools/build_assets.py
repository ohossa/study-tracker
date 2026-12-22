"""Build the printable checklist and the link preview from the site's assets."""
import json
from datetime import datetime
from pathlib import Path
from tempfile import TemporaryDirectory
from zoneinfo import ZoneInfo

from fontTools.ttLib import TTFont as SourceFont
from fontTools.varLib.instancer import instantiateVariableFont
from PIL import Image, ImageDraw, ImageFont
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import simpleSplit
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

ROOT = Path(__file__).resolve().parents[1]
CHECKLIST = ROOT / "checklist.js"
PAPER = "#ffffff"
INK = "#251e37"
MUTED = "#5e566d"
VIOLET = "#5638b5"
NIGHT = "#21153d"
LINE = "#ded8e9"
PALE = "#f0edf7"
CAIRO = ZoneInfo("Africa/Cairo")


def read_exams():
    return json.loads(CHECKLIST.read_text().removeprefix("const EXAMS = ").strip().removesuffix(";"))


def read_additional_exams():
    path = ROOT / "exam-timings.js"
    return json.loads(path.read_text().removeprefix("const ADDITIONAL_EXAMS = ").strip().removesuffix(";"))


def compile_font(source, destination, weight=None):
    font = SourceFont(ROOT / "assets" / source)
    if weight is not None:
        font = instantiateVariableFont(font, {"wght": weight}, inplace=True)
    font.flavor = None
    font.save(destination)


def color(page, value):
    page.setFillColor(HexColor(value))


def label(page, text, x, y, size=10, font="Regular", fill=INK):
    color(page, fill)
    page.setFont(font, size)
    page.drawString(x, y, text)


def time_label(value):
    return datetime.fromisoformat(value).astimezone(CAIRO).strftime("%I:%M %p").lstrip("0")


def draw_pdf(exams, fonts, filename, *, include_timetable):
    for name, path in fonts.items():
        pdfmetrics.registerFont(TTFont(name, path))
    page = canvas.Canvas(str(ROOT / filename), pagesize=A4, pageCompression=1, invariant=1)
    page.setTitle("Year 3 Exam Checklist" if include_timetable else "Urogenital Final | Paper 1 and Paper 2")
    page.setSubject("Printable Year 3 study checklist, 2026–27")
    width, height = A4
    margin = 34
    inner = width - margin * 2
    gap = 20
    column = (inner - gap) / 2
    text_width = column - 43
    font_size = 9.1
    line_height = 10.8

    def section_height(section):
        return 19 + sum(
            max(15.5, len(simpleSplit(entry["title"], "Regular", font_size, text_width)) * line_height + 4.5)
            for entry in section["entries"]
        ) + 3

    additional = read_additional_exams()
    page_count = len(exams) + int(include_timetable)
    for index, exam in enumerate(exams, 1):
        total = sum(len(section["entries"]) for section in exam["sections"])
        page.bookmarkPage(exam["id"])
        page.addOutlineEntry(exam["name"], exam["id"], level=0)
        color(page, NIGHT)
        page.roundRect(margin, height - 146, inner, 112, 10, fill=1, stroke=0)
        color(page, exam["color"])
        page.roundRect(margin + 17, height - 60, 7, 7, 2, fill=1, stroke=0)
        label(page, "Year 3 exam checklist  /  2026–27" if include_timetable else f"Urogenital final  /  Paper {index}", margin + 31, height - 60, 9, "Bold", "#ece3ff")
        label(page, exam["name"], margin + 17, height - 109, 42, "Display", PAPER)
        book = exam.get("bookLabel") or f'Study Guide Part {exam["book"]}'
        subtitle = " · ".join(filter(None, (book, exam["scope"])))
        label(page, subtitle, margin + 18, height - 130, 10, "Regular", "#ece3ff")
        color(page, PALE)
        page.roundRect(margin, height - 207, inner, 50, 7, fill=1, stroke=0)
        date = datetime.fromisoformat(exam["sessions"][0][0]).astimezone(CAIRO)
        label(page, "Exam date · Cairo time", margin + 13, height - 174, 8.3, "Bold", VIOLET)
        label(page, date.strftime("%a, %d %b %Y").replace(", 0", ", "), margin + 13, height - 191, 10.4, "Bold")
        for session_index, session in enumerate(exam["sessions"], 1):
            x = margin + inner * session_index / 3 + 9
            label(page, f"Session {session_index}", x, height - 174, 8.3, "Bold", VIOLET)
            label(page, f"{time_label(session[0])} – {time_label(session[1])}", x, height - 191, 10.4, "Bold")
        label(page, f"{total} checklist items", margin, height - 226, 9, "Bold", MUTED)

        sections = exam["sections"]
        candidates = [(sections[:i], sections[i:]) for i in range(1, len(sections))]
        for i, section in enumerate(sections):
            entries = section["entries"]
            for j in range(2, len(entries) - 1):
                first = {**section, "entries": entries[:j]}
                second = {"name": f'{section["name"]} (continued)', "entries": entries[j:]}
                candidates.append((sections[:i] + [first], [second] + sections[i + 1:]))

        def column_height(group):
            return sum(section_height(section) for section in group)

        def split_cost(pair):
            heights = [column_height(group) for group in pair]
            continued = pair[1][0]["name"].endswith("(continued)")
            return max(heights) + (14 if continued else 0)

        columns = min(candidates, key=split_cost)
        page.setStrokeColor(HexColor(LINE))
        page.setLineWidth(.5)
        page.line(width / 2, 58, width / 2, height - 237)
        for column_index, group in enumerate(columns):
            x = margin + column_index * (column + gap)
            top = height - 237
            for section in group:
                color(page, PALE)
                page.roundRect(x, top - 16, column, 16, 4, fill=1, stroke=0)
                count = len(section["entries"])
                label(page, section["name"], x + 7, top - 12, 8.4, "Bold")
                color(page, MUTED)
                page.setFont("Bold", 8)
                page.drawRightString(x + column - 7, top - 12, str(count))
                top -= 19
                for entry in section["entries"]:
                    lines = simpleSplit(entry["title"], "Regular", font_size, text_width)
                    row_height = max(15.5, len(lines) * line_height + 4.5)
                    if entry.get("assessmentExcluded"):
                        color(page, "#fdf1f3")
                        page.rect(x, top - row_height + 1.5, column, row_height, fill=1, stroke=0)
                        color(page, "#b87b88")
                        page.rect(x, top - row_height + 1.5, 1.6, row_height, fill=1, stroke=0)
                    page.setStrokeColor(HexColor("#574969"))
                    page.setLineWidth(.75)
                    page.roundRect(x + 3, top - 13, 10, 10, 1.6, fill=0, stroke=1)
                    label(page, entry["number"], x + 20, top - 11.5, 8.4, "Bold", VIOLET)
                    for line_index, text in enumerate(lines):
                        label(page, text, x + 41, top - 11.5 - line_index * line_height, font_size)
                    top -= row_height
                    page.setStrokeColor(HexColor(LINE))
                    page.setLineWidth(.35)
                    page.line(x + 1, top + 1.5, x + column - 1, top + 1.5)
                top -= 3
            assert top > 62, f"Content exceeds printable page for {exam['name']}."
        if exam.get("assessmentNumber"):
            details = [f'Lecture {entry["number"]}: {entry["assessmentDetail"]}.'
                       for section in sections for entry in section["entries"]
                       if entry.get("assessmentDetail")]
            legend = "  ".join([f'Shaded rows were outside Assessment {exam["assessmentNumber"]}.',
                                *details, "All rows are on the final checklist."])
            label(page, legend, margin, 55, 8.1, "Regular", MUTED)
        if exam["id"].startswith("git") and "scopeNote" in exam:
            label(page, exam["scopeNote"], margin, 55, 8.1, "Regular", MUTED)
        page.setStrokeColor(HexColor(LINE))
        page.setLineWidth(.7)
        page.line(margin, 48, width - margin, 48)
        label(page, "Urogenital & GIT  /  Year 3" if include_timetable else "Urogenital final  /  Year 3", margin, 34, 8.5, "Regular", MUTED)
        color(page, MUTED)
        page.setFont("Bold", 8.5)
        page.drawRightString(width - margin, 34, f"{index} / {page_count}")
        page.showPage()
    if not include_timetable:
        page.save()
        return
    page.bookmarkPage("exam-timetable")
    page.addOutlineEntry("Exam timetable & Research", "exam-timetable", level=0)
    color(page, NIGHT)
    page.roundRect(margin, height - 146, inner, 112, 10, fill=1, stroke=0)
    label(page, "Year 3  /  2026–27", margin + 18, height - 60, 9, "Bold", "#ece3ff")
    label(page, "Exam timetable", margin + 17, height - 109, 42, "Display", PAPER)
    label(page, "First-semester exams · Cairo time", margin + 18, height - 130, 10, "Regular", "#ece3ff")
    header_top = height - 167
    columns = [margin + 12, margin + 146, margin + 268, margin + 394]
    color(page, PALE)
    page.roundRect(margin, header_top - 23, inner, 23, 5, fill=1, stroke=0)
    for x, heading in zip(columns, ("Exam", "Date", "Session 1", "Session 2"), strict=True):
        label(page, heading, x, header_top - 15, 9, "Bold", VIOLET)
    top = header_top - 25
    for exam in exams + additional:
        date = datetime.fromisoformat(exam["sessions"][0][0]).astimezone(CAIRO)
        values = [exam["name"], date.strftime("%a, %d %b %Y").replace(", 0", ", ")]
        values.extend(" – ".join(map(time_label, session)) for session in exam["sessions"])
        for x, value in zip(columns, values, strict=True):
            label(page, value, x, top - 15, 9, "Bold" if x == columns[0] else "Regular")
        top -= 25
        page.setStrokeColor(HexColor(LINE))
        page.setLineWidth(.5)
        page.line(margin, top, width - margin, top)
    label(page, "Use the session you were assigned.", margin + 12, top - 20, 9, "Regular", MUTED)

    for column_index, exam in enumerate(additional):
        x = margin + column_index * (column + gap)
        y = top - 61
        label(page, f'{exam["name"]} checklist', x, y, 25, "Display")
        label(page, exam["scope"], x, y - 17, 9, "Regular", MUTED)
        y -= 28
        for section in exam["sections"]:
            if len(exam["sections"]) > 1:
                label(page, section["name"], x, y - 11, 8.7, "Bold", VIOLET)
                y -= 17
            for entry in section["entries"]:
                lines = simpleSplit(entry["title"], "Regular", 9.1, column - 46)
                page.setStrokeColor(HexColor("#574969"))
                page.setLineWidth(.75)
                page.roundRect(x + 3, y - 14, 10, 10, 1.6, fill=0, stroke=1)
                label(page, entry["number"], x + 21, y - 12.5, 8.7, "Bold", VIOLET)
                for line_index, line in enumerate(lines):
                    label(page, line, x + 42, y - 12.5 - line_index * 11, 9.1, "Regular")
                y -= max(22, 11 * len(lines) + 7)
                page.setStrokeColor(HexColor(LINE))
                page.setLineWidth(.4)
                page.line(x, y, x + column, y)
        assert y > 48, f'Content exceeds printable page for {exam["name"]}.'
    label(page, "Year 3 exam checklist  /  2026–27", margin, 34, 8.5, "Regular", MUTED)
    color(page, MUTED)
    page.setFont("Bold", 8.5)
    page.drawRightString(width - margin, 34, f"{page_count} / {page_count}")
    page.showPage()
    page.save()


def draw_preview(exams, fonts):
    image = Image.new("RGB", (1200, 630), NIGHT)
    draw = ImageDraw.Draw(image)
    for x in range(24, 1200, 48):
        draw.line((x, 0, x, 630), fill="#2c1f49")
    for y in range(24, 630, 48):
        draw.line((0, y, 1200, y), fill="#2c1f49")
    draw.rounded_rectangle((78, 93, 127, 142), radius=11, fill="#7355c8")
    for i, (dx, dy) in enumerate([(0, 0), (1, 0), (0, 1), (1, 1)]):
        x, y = 89 + dx * 15, 104 + dy * 15
        draw.rounded_rectangle((x, y, x + 11, y + 11), radius=2, fill="#cbb8ff" if i == 3 else PAPER)
    draw.text((145, 117), "FIRST SEMESTER  /  2026–27", font=ImageFont.truetype(fonts["Bold"], 23), fill="#eaddff", anchor="lm")
    display = ImageFont.truetype(fonts["Display"], 142)
    draw.text((75, 185), "Year 3", font=display, fill=PAPER, anchor="lt")
    draw.text((75, 319), "Finals", font=display, fill=PAPER, anchor="lt")
    draw.text((82, 499), "Exam schedule & study checklists", font=ImageFont.truetype(fonts["Regular"], 30), fill="#eaddff", anchor="lt")
    draw.rounded_rectangle((626, 163, 1118, 467), radius=21, fill="#1b112f", outline="#523e79", width=2)
    for i, exam in enumerate(exams + read_additional_exams()):
        hue = exam["color"]
        x0, y0 = 652 + i % 2 * 226, 198 + i // 2 * 82
        total = sum(len(section["entries"]) for section in exam["sections"])
        for n in range(total):
            x, y = x0 + n % 13 * 16, y0 + n // 13 * 16
            draw.rounded_rectangle((x, y, x + 11, y + 11), radius=2, fill=hue if n < 8 else "#403255")
    image.save(ROOT / "assets" / "share-preview.png", optimize=True)


def main():
    exams = read_exams()
    with TemporaryDirectory() as tmp:
        fonts = {name: str(Path(tmp) / f"{name}.ttf") for name in ("Regular", "Bold", "Display")}
        compile_font("dm-sans.woff2", fonts["Regular"], 400)
        compile_font("dm-sans.woff2", fonts["Bold"], 700)
        compile_font("instrument-serif.woff2", fonts["Display"])
        draw_pdf(exams, fonts, "year-3-checklist.pdf", include_timetable=True)
        draw_pdf(exams[:2], fonts, "urogenital-final-checklist.pdf", include_timetable=False)
        draw_preview(exams, fonts)


if __name__ == "__main__":
    main()
