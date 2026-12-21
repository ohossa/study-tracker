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
            assert exam["name"] in text and (exam.get("bookLabel") or f'Study Guide Part {exam["book"]}') in text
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
            if exam.get("supplementary"):
                assert all(entry["title"] not in text for entry in exam["supplementary"] if entry["number"] != "C2")
        schedule_page = document[4]
        schedule_text = schedule_page.get_text()
        additional = read_additional_exams()
        for exam in exams + additional:
            assert exam["name"] in schedule_text
            for session in exam["sessions"]:
                assert " – ".join(map(time_label, session)) in schedule_text
        boxes = sorted(
            (drawing["rect"] for drawing in schedule_page.get_drawings()
             if abs(drawing["rect"].width - 10) < .01 and abs(drawing["rect"].height - 10) < .01),
            key=lambda box: (round(box.x0), box.y0),
        )
        entries = [entry for exam in additional for section in exam["sections"] for entry in section["entries"]]
        assert len(boxes) == len(entries) == 16
        for index, (box, entry) in enumerate(zip(boxes, entries, strict=True)):
            next_box = boxes[index + 1] if index + 1 < len(boxes) else None
            bottom = next_box.y0 - 2 if next_box and abs(box.x0 - next_box.x0) < .1 else schedule_page.rect.height - 49
            edge = schedule_page.rect.width / 2 if box.x0 < schedule_page.rect.width / 2 else schedule_page.rect.width - 30
            text = schedule_page.get_text(clip=fitz.Rect(box.x1 + 1, box.y0 - 2, edge, bottom))
            assert normalize(text).startswith(normalize(f'{entry["number"]} {entry["title"]}')), (entry["title"], text)
        print("Verified five Year 3 pages, all twelve session windows, and 195 one-checkbox rows.")
    with fitz.open(ROOT / "urogenital-final-checklist.pdf") as document:
        assert len(document) == 2
        assert [row[1] for row in document.get_toc()] == ["Urogenital 1", "Urogenital 2"]
        for index, exam in enumerate(exams[:2]):
            page = document[index]
            text = page.get_text()
            assert f'Study Guide Part {exam["book"]}' in text
            assert f"Paper {index + 1}" in text
            assert "Coordinator:" not in text
            assert "GIT" not in text and "Research" not in text and "Ethics" not in text
            count = sum(abs(drawing["rect"].width - 10) < .01 and abs(drawing["rect"].height - 10) < .01
                        for drawing in page.get_drawings())
            assert count == [42, 41][index]
            for session in exam["sessions"]:
                assert " – ".join(map(time_label, session)) in text
        print("Verified two Urogenital final pages and 83 one-checkbox rows.")
    with Image.open(ROOT / "assets" / "share-preview.png") as preview:
        assert preview.size == (1200, 630)
        preview.verify()


if __name__ == "__main__":
    main()
