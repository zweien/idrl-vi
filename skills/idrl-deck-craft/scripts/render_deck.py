"""Cross-platform open-source PPTX -> PNG preview & review PDF renderer (LibreOffice + Poppler/PyMuPDF).

Zero proprietary dependencies. Works on Windows, Kylin (银河麒麟), and Ubuntu Linux using
LibreOffice (`soffice --headless --convert-to pdf`) + Poppler (`pdftoppm -png`) or PyMuPDF (`fitz`).

Usage:
    python scripts/render_deck.py deck.pptx --out-dir ./previews [--clean] [--dpi 150] [--pdf ./review.pdf]
"""

from __future__ import annotations

import argparse
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path


def find_soffice() -> str | None:
    env_bin = os.environ.get("IDRL_SOFFICE")
    if env_bin and Path(env_bin).is_file():
        return env_bin
    for name in ("soffice", "libreoffice"):
        found = shutil.which(name)
        if found:
            return found
    for win_path in (
        r"C:\Program Files\LibreOffice\program\soffice.exe",
        r"C:\Program Files (x86)\LibreOffice\program\soffice.exe",
    ):
        if Path(win_path).is_file():
            return win_path
    return None


def pdf_to_pngs(pdf_path: Path, out_dir: Path, dpi: int) -> int:
    pdftoppm = shutil.which("pdftoppm")
    if pdftoppm:
        prefix = out_dir / "_page"
        cmd = [pdftoppm, "-png", "-r", str(dpi), str(pdf_path), str(prefix)]
        res = subprocess.run(cmd, capture_output=True, text=True)
        if res.returncode != 0:
            raise RuntimeError(f"pdftoppm failed: {res.stderr}")
        generated = sorted(out_dir.glob("_page-*.png"))
        for idx, src in enumerate(generated, 1):
            dst = out_dir / f"slide-{idx:02d}.png"
            if dst.exists():
                dst.unlink()
            src.rename(dst)
        return len(generated)

    try:
        import fitz  # type: ignore

        doc = fitz.open(str(pdf_path))
        count = len(doc)
        for i, page in enumerate(doc, 1):
            pix = page.get_pixmap(dpi=dpi)
            pix.save(str(out_dir / f"slide-{i:02d}.png"))
        doc.close()
        return count
    except ImportError:
        pass

    raise RuntimeError(
        "Neither `pdftoppm` (Poppler) nor `PyMuPDF` (`fitz`) is installed. "
        "Install Poppler from the intranet mirror-portal offline bundle or `pip install pymupdf`."
    )


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("pptx", type=Path, help="Input PPTX path")
    parser.add_argument("--out-dir", required=True, type=Path, help="Output PNG directory")
    parser.add_argument("--pdf", type=Path, default=None, help="Optional output review PDF path")
    parser.add_argument("--dpi", type=int, default=150, help="Raster DPI for PNG previews (default 150)")
    parser.add_argument("--title", default=None, help="Optional review PDF title")
    parser.add_argument("--clean", action="store_true", help="Clean --out-dir before rendering")
    args = parser.parse_args()

    if not args.pptx.is_file():
        print(f"PPTX not found: {args.pptx}", file=sys.stderr)
        sys.exit(2)

    soffice = find_soffice()
    if not soffice:
        print(
            "LibreOffice (`soffice`) not found. Install LibreOffice from the intranet mirror-portal "
            "offline bundle or set IDRL_SOFFICE=/path/to/soffice.",
            file=sys.stderr,
        )
        sys.exit(1)

    if args.clean and args.out_dir.exists():
        shutil.rmtree(args.out_dir)
    args.out_dir.mkdir(parents=True, exist_ok=True)

    with tempfile.TemporaryDirectory(prefix="idrl_render_") as tmp:
        tmp_dir = Path(tmp)
        res = subprocess.run(
            [soffice, "--headless", "--convert-to", "pdf", "--outdir", str(tmp_dir), str(args.pptx)],
            capture_output=True,
            text=True,
        )
        if res.returncode != 0:
            print(f"LibreOffice conversion failed: {res.stderr or res.stdout}", file=sys.stderr)
            sys.exit(res.returncode)

        pdf_candidates = list(tmp_dir.glob("*.pdf"))
        if not pdf_candidates:
            print("LibreOffice did not produce a PDF file.", file=sys.stderr)
            sys.exit(1)
        tmp_pdf = pdf_candidates[0]

        count = pdf_to_pngs(tmp_pdf, args.out_dir, args.dpi)
        print(f"Rendered {count} slide PNG(s) via LibreOffice -> {args.out_dir}")

        if args.pdf:
            export_script = Path(__file__).resolve().parent / "export_pdf.py"
            py_cmd = [
                sys.executable,
                str(export_script),
                "--slides-dir",
                str(args.out_dir),
                "--output",
                str(args.pdf),
                "--count",
                str(count),
            ]
            if args.title:
                py_cmd.extend(["--title", args.title])
            subprocess.run(py_cmd, check=True)


if __name__ == "__main__":
    main()
