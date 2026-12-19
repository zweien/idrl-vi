"""Pack finalized 16:9 slide PNG previews into a font-independent raster review PDF.

Uses ReportLab when installed, and automatically falls back to Pillow (pure open-source)
so air-gapped intranet hosts never break if reportlab is absent.
"""

from __future__ import annotations

import argparse
from pathlib import Path


def export_with_reportlab(images: list[Path], output: Path, title: str, author: str) -> bool:
    try:
        from reportlab.pdfgen.canvas import Canvas  # type: ignore
    except ImportError:
        return False

    canvas = Canvas(str(output), pagesize=(960, 540))
    canvas.setTitle(title)
    canvas.setAuthor(author)
    canvas.setSubject("Font-independent raster review of finalized slide previews; editable source is the accompanying PPTX.")
    for img in images:
        canvas.drawImage(str(img), 0, 0, 960, 540)
        canvas.showPage()
    canvas.save()
    return True


def export_with_pillow(images: list[Path], output: Path) -> None:
    from PIL import Image

    rgb_pages = []
    for img_path in images:
        with Image.open(img_path) as im:
            rgb_pages.append(im.convert("RGB"))
    first, rest = rgb_pages[0], rgb_pages[1:]
    first.save(str(output), "PDF", resolution=150.0, save_all=True, append_images=rest)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--slides-dir", required=True, type=Path, help="Directory containing slide-01.png .. slide-NN.png")
    parser.add_argument("--output", required=True, type=Path, help="Output PDF path")
    parser.add_argument("--count", required=True, type=int, help="Total number of slides")
    parser.add_argument("--title", default="IDRL Presentation — Visual Review", help="PDF document title")
    parser.add_argument("--author", default="IDRL · 智能设计与鲁棒学习", help="PDF author metadata")
    args = parser.parse_args()

    images = [args.slides_dir / f"slide-{n:02d}.png" for n in range(1, args.count + 1)]
    missing = [str(img) for img in images if not img.is_file()]
    if missing:
        parser.error("Missing slide previews: " + ", ".join(missing))

    args.output.parent.mkdir(parents=True, exist_ok=True)
    if export_with_reportlab(images, args.output, args.title, args.author):
        print(f"Exported {len(images)} review pages (reportlab): {args.output}")
    else:
        export_with_pillow(images, args.output)
        print(f"Exported {len(images)} review pages (Pillow fallback): {args.output}")


if __name__ == "__main__":
    main()
