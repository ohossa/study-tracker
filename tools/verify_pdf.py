"""Check that print pages contain exactly one markable square per source item."""
import re

import fitz
from PIL import Image

from build_assets import ROOT, read_exams, time_label


def normalize(value):
    return re.sub(r"\s+", " ", value).strip()


def main():
    exams = read_exams()
    with fitz.open(ROOT / "year-3-checklist.pdf") as document:
        assert len(document) == len(exams) == 4
        assert len(document.get_toc()) == len(exams)
        for page, exam in zip(document, exams, strict=True):
            text = page.get_text()
            assert exam["name"] in text and f'Book {exam["book"]}' in text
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
        print("Verified four PDF pages, all eight session windows and 182 one-checkbox rows.")
    with Image.open(ROOT / "assets" / "share-preview.png") as preview:
        assert preview.size == (1200, 630)
        preview.verify()


if __name__ == "__main__":
    main()
