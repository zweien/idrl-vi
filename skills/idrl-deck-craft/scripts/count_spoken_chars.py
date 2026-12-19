"""Cross-platform zero-dependency spoken character counter for Markdown speaker scripts.

Works identically on Windows, Kylin (银河麒麟), Ubuntu Linux, and macOS.
Usage:
    python scripts/count_spoken_chars.py deck_25min.md --target-minutes 25
"""

from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

META_QUOTE_RE = re.compile(r"^\s*>\s+\*\*[^*]{2,14}\*\*[：:]")
STAGE_CUE_RE = re.compile(r"\*\([^)]*\)\*|\*（[^）]*）\*")
STRIP_RE = re.compile(r"[>*`_（）()\[\]—\-·\s]")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("script", type=Path, help="Path to Markdown speaker script")
    parser.add_argument("--target-minutes", type=float, default=0.0, help="Target briefing duration in minutes")
    parser.add_argument("--video-buffer", type=float, default=1.5, help="Transition/video buffer minutes (default 1.5)")
    parser.add_argument("--all-lines", action="store_true", help="Count all lines rather than only '> ' spoken blocks")
    args = parser.parse_args()

    if not args.script.is_file():
        print(f"Script file not found: {args.script}", file=sys.stderr)
        sys.exit(2)

    lines = args.script.read_text(encoding="utf-8").splitlines()
    if not args.all_lines:
        lines = [ln for ln in lines if re.match(r"^\s*>\s+", ln) and not META_QUOTE_RE.match(ln)]

    raw = "".join(lines)
    clean = STRIP_RE.sub("", STAGE_CUE_RE.sub("", raw))
    chars = len(clean)

    m180 = round(chars / 180.0, 1)
    m190 = round(chars / 190.0, 1)
    m200 = round(chars / 200.0, 1)
    total_est = round(m190 + args.video_buffer, 1)

    print(f"Spoken chars : {chars}")
    print(f"Speech only  : {m180} min (@180/m) | {m190} min (@190/m) | {m200} min (@200/m)")
    print(f"With +{args.video_buffer}m transitions/videos: ~{total_est} min")

    if args.target_minutes > 0:
        delta = round(total_est - args.target_minutes, 1)
        if abs(delta) <= 1.5:
            print(f"Target check : ON TARGET ({total_est} min vs target {args.target_minutes} min, delta {delta:+.1f} min)")
        elif delta > 0:
            trim = int(round(delta * 190))
            print(f"Target check : OVER BUDGET by +{delta:.1f} min (~trim {trim} spoken chars)")
        else:
            print(f"Target check : UNDER BUDGET by {delta:.1f} min (comfortable pacing margin)")


if __name__ == "__main__":
    main()
