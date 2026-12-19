# Offline & Air-Gapped Intranet Deployment Guide

`idrl-deck-craft` runs **100% offline** on Windows, Kylin (银河麒麟), and Ubuntu Linux with **zero proprietary dependencies**.

For older viewers without SVG support, install CairoSVG and its runtime libraries before authoring with the Python kit. Otherwise the PNG fallback is transparent. The prebuilt templates and icon sheets can be used directly in current PowerPoint. Rebuilding the bundled icon sheets requires the Node toolchain and @oai/artifact-tool.

## 1. Zero-Dependency Components (Copy & Run Immediately)

- All brand & icon assets under `assets/` (187 offline SVGs, 14-slide PPTX asset library, 191 KB single-file HTML icon picker, 19 KB blank 16:9 template).
- Pure Python 3 standard-library CLIs (no `pip install` required):
  - `scripts/audit_deck.py`
  - `scripts/embed_video.py`
  - `scripts/merge_slides.py`
  - `scripts/count_spoken_chars.py`

## 2. Recommended Open-Source Python Stack (Intranet Default)

Install from your intranet `pypiserver` mirror (`requirements.txt`):
```bash
pip install -r requirements.txt
```
- `python-pptx` + `Pillow` power `scripts/idrl_slide_kit.py` (pure open-source VI slide authoring with native OOXML `<asvg:svgBlip>` vector SVG icons) and `scripts/export_pdf.py` (automatic Pillow fallback if `reportlab` is absent).

## 3. Optional System Utilities (For Visual PNG Inspection & Video Posters)

All three are standard open-source tools already available in the intranet `mirror-portal` offline package bundle:

| Tool | Used By | Purpose |
| :--- | :--- | :--- |
| **LibreOffice (`soffice`)** + **Poppler (`pdftoppm`)** | `scripts/render_deck.py` | Render PPTX slides to PNG previews and review PDFs on Linux/Windows without `@oai/artifact-tool` |
| **FFmpeg (`ffmpeg`)** | `scripts/extract_video_poster.py` | Extract real decoded MP4 poster frames on Linux & Windows (Windows falls back to native WPF automatically if `ffmpeg` is absent) |
| **Font `Microsoft YaHei` (`msyh.ttc`)** | LibreOffice on Linux | Install into `/usr/local/share/fonts/` + `fc-cache -fv` on Kylin/Ubuntu hosts so LibreOffice renders exact Windows line wraps |

## 4. Optional Fast-Path (`@oai/artifact-tool`)

If a host already has `@oai/artifact-tool` installed (or `IDRL_ARTIFACT_TOOL` configured), `scripts/idrl-slide-kit.mjs` and `scripts/render_deck.mjs` use it automatically; otherwise use `scripts/idrl_slide_kit.py` + `scripts/render_deck.py` (and `render_deck.mjs` auto-delegates to `render_deck.py`).
