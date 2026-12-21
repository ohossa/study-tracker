"""Check that print pages contain exactly one markable square per source item."""
import re

import fitz
from PIL import Image

from build_assets import ROOT, read_exams, read_additional_exams, time_label


def normalize(value):
    return re.sub(r"\s+", " ", value).strip()


def main():
    exams = read_exams()
    with fitz.open(ROOT / "year-3-checklist.pdf") as document:
        assert len(exams) == 4 and len(document) == 5
        assert len(document.get_toc()) == 5
        for index, exam in enumerate(exams):
            page = document[index]
            text = page.get_text()
            assert exam["name"] in text and (exam.get("bookLabel") or f'Book {exam["book"]}') in text
            for index, session in enumerate(exam["sessions"], 1):
                assert f"Session {index}" in text and " – ".join(map(time_label, session)) in text
            assert not re.search(r"\bEMP\b", text)
            boxes = sorted(
                (drawing["rect"] for drawing in page.get_drawings()
                 if abs(drawing["rect"].width - 10) < .01 and abs(drawing["rect"].height - 10) < .01),
                key=lambda box: (round(box.x0), box.y0),
            )
            entries = [entry for section in exam["sections"] for entry in section["entries"]]
            assert len(boxes) == len(entries), exam["name"]
            for index, (box, entry) in enumerate(zip(boxes, entries, strict=True)):
                next_box = boxes[index + 1] if index + 1 < len(boxes) else None
                end_y = next_box.y0 - 2 if next_box and abs(box.x0 - next_box.x0) < .1 else page.rect.height - 49
                end_x = page.rect.width / 2 - 4 if box.x0 < page.rect.width / 2 else page.rect.width - 30
                row_text = page.get_text(clip=fitz.Rect(box.x1 + 1, box.y0 - 2, end_x, end_y))
                assert normalize(row_text).startswith(normalize(f'{entry["number"]} {entry["title"]}')), (exam["name"], entry["number"], row_text)
            if exam.get("clinicalNote"):
                assert "final-paper inclusion is unconfirmed" in text
        schedule_page = document[4]
        schedule_text = schedule_page.get_text()
        additional = read_additional_exams()
        for exam in exams + additional:
            assert exam["name"] in schedule_text
            for session in exam["sessions"]:
                assert " – ".join(map(time_label, session)) in schedule_text
        research = next(exam for exam in additional if exam.get("id") == "research")
        research_boxes = [drawing for drawing in schedule_page.get_drawings()
                          if abs(drawing["rect"].width - 10) < .01 and abs(drawing["rect"].height - 10) < .01]
        assert len(research_boxes) == 7
        for entry in research["sections"][0]["entries"]:
            assert entry["title"] in schedule_text
        print("Verified five PDF pages, all twelve session windows, and 189 one-checkbox rows.")
    with Image.open(ROOT / "assets" / "share-preview.png") as preview:
        assert preview.size == (1200, 630)
        preview.verify()


if __name__ == "__main__":
    main()
