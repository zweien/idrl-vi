"""Cross-platform MP4 video poster frame extractor.

Strategy:
1. Prefer `ffmpeg` (works identically on Linux/银河麒麟, macOS, and Windows).
2. Fall back to native Windows WPF `extract_video_poster.ps1` if `ffmpeg` is absent on Windows.

Usage:
    python scripts/extract_video_poster.py demo.mp4 poster.png --at-seconds 8
"""

from __future__ import annotations

import argparse
import os
import shutil
import subprocess
import sys
from pathlib import Path


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("video", type=Path, help="Input .mp4 video path")
    parser.add_argument("out_png", type=Path, help="Output .png poster path")
    parser.add_argument("--at-seconds", type=float, default=5.0, help="Timestamp in seconds to decode (default 5.0)")
    parser.add_argument("--max-width", type=int, default=1280, help="Maximum output width in pixels")
    args = parser.parse_args()

    if not args.video.is_file():
        print(f"Video not found: {args.video}", file=sys.stderr)
        sys.exit(2)

    args.out_png.parent.mkdir(parents=True, exist_ok=True)
    ffmpeg = shutil.which("ffmpeg")
    if ffmpeg:
        cmd = [
            ffmpeg,
            "-y",
            "-ss",
            str(args.at_seconds),
            "-i",
            str(args.video),
            "-frames:v",
            "1",
            "-vf",
            f"scale='min({args.max_width},iw)':-2",
            str(args.out_png),
        ]
        res = subprocess.run(cmd, capture_output=True, text=True)
        if res.returncode == 0 and args.out_png.is_file():
            print(f"Extracted poster via ffmpeg: {args.out_png}")
            return
        print(f"ffmpeg failed ({res.returncode}): {res.stderr[-300:]}", file=sys.stderr)

    if os.name == "nt":
        ps_script = Path(__file__).resolve().parent / "extract_video_poster.ps1"
        cmd = [
            "powershell",
            "-ExecutionPolicy",
            "Bypass",
            "-File",
            str(ps_script),
            "-VideoPath",
            str(args.video),
            "-OutPng",
            str(args.out_png),
            "-AtSeconds",
            str(args.at_seconds),
            "-MaxWidth",
            str(args.max_width),
        ]
        res = subprocess.run(cmd)
        sys.exit(res.returncode)

    print(
        "Unable to extract video poster: install ffmpeg (available in intranet mirror-portal offline bundle).",
        file=sys.stderr,
    )
    sys.exit(1)


if __name__ == "__main__":
    main()
