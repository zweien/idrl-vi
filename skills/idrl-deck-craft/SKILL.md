---
name: idrl-deck-craft
description: >-
  End-to-end craftsmanship for IDRL and research-team executive presentations in native editable PPTX.
  Use when creating a technical/research leadership deck from scratch, restyling or unifying an existing PPTX to IDRL VI,
  converting architecture diagrams into native editable PowerPoint shapes, embedding playable MP4 demos into slides,
  auditing a deck for layout/OOXML/data consistency, or writing timed full and condensed speaker scripts.
---

# IDRL Deck Craft

Produce *fact-grounded*, *native-editable*, *audit-clean* presentations for leadership and technical reviews, paired with synchronized review PDFs and timed speaker scripts.

## Template selection

For research talks, use the academic sequence in [template profiles](references/templates.md). For project reviews, use the executive sequence. In the VI checkout or offline bundle, consult the matching PPTX and slide notes if present. Preserve editable tables, charts and their workbooks. The skill also works independently without these sample decks.

## Self-Contained Assets, References & Scripts

- **Brand & offline icon/diagram assets (offline-portable)**: `assets/tokens.json`, `assets/lockup-idrl.png`, `assets/lockup-idrl-reverse.png`, `assets/symbol-watermark-13pct.png`, `assets/blank-idrl-16x9.pptx`, **`assets/icons/` (162 SVGs covering aerospace/defense equipment, frontier AI/chips/quantum/AR, physics/math/3D, comms/energy/testing, architecture, research & office)**, **`assets/logos/` (25 AI/tech SVGs)**, `assets/icons-index.json` (187 total), and `assets/packs/` (`IDRL-离线图标与流程示意图库.pptx` [14 slides] + `IDRL-离线图标速查器.html`)
- **Visual grammar, IDRL VI palette, AI-to-native diagramming & logo rules**: [references/visual-system.md](references/visual-system.md)
- **Narrative arc, collaboration guardrails, leadership tone & timed scripts**: [references/content-and-narrative.md](references/content-and-narrative.md)
- **PowerPoint OOXML traps, native MP4 embedding & safe deck merging**: [references/ooxml-engineering.md](references/ooxml-engineering.md)
- **Offline deployment profile**: [DEPENDENCIES.md](DEPENDENCIES.md) & [requirements.txt](requirements.txt) (100% open-source, cross-platform Windows / Kylin / Ubuntu, zero proprietary runtimes required)
- **Runnable examples**: [examples/sample_impact_slide.py](examples/sample_impact_slide.py) (pure open-source `python-pptx`, recommended for air-gapped intranets), [examples/sample-impact-slide.mjs](examples/sample-impact-slide.mjs), [examples/sample-deck-outline.md](examples/sample-deck-outline.md)
- **Executable scripts** (all relative-path & cross-platform):
  - [scripts/idrl_slide_kit.py](scripts/idrl_slide_kit.py) — **Pure open-source Python VI library** (`python-pptx` + `Pillow` + native OOXML SVG icons; default for air-gapped Windows/Linux intranets)
  - [scripts/idrl-slide-kit.mjs](scripts/idrl-slide-kit.mjs) — Node VI library (`@oai/artifact-tool` fast-path when present)
  - [scripts/build_offline_pack.mjs](scripts/build_offline_pack.mjs) — Regenerate the 14-slide offline icon & diagram PPTX + single-file offline HTML icon picker after adding new SVGs
  - [scripts/embed_video.py](scripts/embed_video.py) — Native click-to-play MP4 video embedding CLI (Python stdlib, zero deps)
  - [scripts/merge_slides.py](scripts/merge_slides.py) — Safe atomic overlay merge + renumbering CLI (Python stdlib, zero deps)
  - [scripts/render_deck.py](scripts/render_deck.py) & [scripts/render_deck.mjs](scripts/render_deck.mjs) & [scripts/export_pdf.py](scripts/export_pdf.py) — 2× PNG rendering (LibreOffice + Poppler or `@oai/artifact-tool` auto-fallback) and raster review PDF export (`reportlab` or `Pillow` auto-fallback)
  - [scripts/audit_deck.py](scripts/audit_deck.py) — OOXML, broken-link, font, video, placeholder & stale-term auditor (Python stdlib, zero deps)
  - [scripts/extract_video_poster.py](scripts/extract_video_poster.py) (cross-platform `ffmpeg` → Windows WPF fallback via `extract_video_poster.ps1`)
  - [scripts/count_spoken_chars.py](scripts/count_spoken_chars.py) (cross-platform Python stdlib, zero deps; Windows companion `count_spoken_chars.ps1`)

## Workflow

Execute these phases in order. Satisfy each phase's completion criterion before advancing.

### Phase 1: Fact, Asset & Scope Grounding

1. Inspect real primary sources (local repositories, `git log` / `git tag` telemetry, existing slides, docs, or explicit user inputs) before drafting any claim.
2. Separate verified facts from unavailable data. Report inaccessible repositories or missing measurements transparently and mark pending areas as clean editable placeholders.
3. Preserve the user's untouched source PPTX as a `.build` backup before any edit, and record its baseline placeholder count (`audit_deck.py`) so user-owned placeholders stay intact.
4. When a task involves major structural restructuring, integrating a new external deck, or choosing between competing visual approaches, present a brief plan and confirm scope with the user first.

**Completion criterion**: Every version tag, commit/test count, hardware unit, and deployment status traces to a verified source or explicit placeholder; source backup exists if editing an existing PPTX.

### Phase 2: Narrative & Structural Blueprint

Read [references/content-and-narrative.md](references/content-and-narrative.md) (and [examples/sample-deck-outline.md](examples/sample-deck-outline.md) for a fresh deck).

1. Structure comprehensive executive reports around the 7-act executive arc:
   `Context & Architecture → Foundations & Proof → Dual-Track Matrix → Track 01 (Ops & R&D Paradigm) → Track 02 (Core Research) → Quantified Impact Ledger → 3-Slide Grounded Closing`.
2. Reserve slide canvas for crisp, scannable conclusions (*breathing room*); place extended context, anecdotes, and transitions in `speakerNotes` and the companion script.

**Completion criterion**: Every slide has a defined role, archetype, media slot, and verified key takeaway, with consistent terminology across the whole outline.

### Phase 3: Native VI Authoring & Diagramming

Read [references/visual-system.md](references/visual-system.md).

1. Build slides using [scripts/idrl_slide_kit.py](scripts/idrl_slide_kit.py) (pure open-source `python-pptx`, recommended for air-gapped intranets) or [scripts/idrl-slide-kit.mjs](scripts/idrl-slide-kit.mjs) (when `@oai/artifact-tool` is installed), keeping `Microsoft YaHei` across all text, tables, and charts on the `1280×720` grid.
2. Author architecture diagrams, timelines, comparison tables, and KPI cards as **native editable PowerPoint shapes, SVG icons, and tables**. When exploring a complex conceptual visual with an AI image generator first, specify 2K aspect-matched dimensions and convert final diagrams into native editable PPT shapes when editability is required.
3. Keep user-curated screenshots and placeholder slots untouched unless explicitly instructed to replace them. Keep visible slides free of raw GitHub/GitLab URLs.

**Completion criterion**: All new or redesigned slides render on the unified IDRL grid with native editable shapes, consistent `SECTION / NN` headers, `NN / TOTAL` footers, and synchronized `speakerNotes`.

### Phase 4: Media Embedding & Safe Assembly

Read [references/ooxml-engineering.md](references/ooxml-engineering.md).

1. Decode real MP4 poster frames with [scripts/extract_video_poster.py](scripts/extract_video_poster.py) (`ffmpeg` on Linux/Windows, automatic WPF fallback on Windows).
2. When updating an existing deck, merge newly authored overlay slides atomically via [scripts/merge_slides.py](scripts/merge_slides.py) so untouched slides, existing videos, and notes survive intact.
3. Attach click-to-play MP4 videos onto poster `<p:pic>` elements using [scripts/embed_video.py](scripts/embed_video.py).

**Completion criterion**: Target PPTX builds cleanly in place (or to output path) with every intended slide, note, and embedded video preserved.

### Phase 5: Programmatic & Visual Gate

1. Run [scripts/audit_deck.py](scripts/audit_deck.py) with `--expected-slides`, `--expected-videos`, `--require-font "Microsoft YaHei"`, `--expect-placeholders` (when preserving placeholders), and `--forbid` for any retired terms.
2. Render 2× PNG previews and export a font-independent raster review PDF via [scripts/render_deck.py](scripts/render_deck.py) (open-source LibreOffice + Poppler) or [scripts/render_deck.mjs](scripts/render_deck.mjs) (`--pdf`, auto-falls back to `render_deck.py` if `@oai/artifact-tool` is absent). Remove superseded older review PDFs.
3. Visually inspect the rendered PNG of **every** created or modified slide via image reading. Text overflow and awkward line breaks are invisible to XML checks and must be verified visually; fix and re-render until spotless.

**Completion criterion**: `audit_deck.py` exits `0` (`BadXML=0`, `BrokenLinks=0`, `LnSpcRisk=0`, `Issues=0`, all videos complete), and visual inspection confirms clean alignment and zero clipping on every touched slide.

### Phase 6: Synchronized Deliverables & Timed Scripts

1. Sync the companion Markdown outline, full speaker script, and PPT internal `speakerNotes` so slide numbers, titles, metrics, and video cues match 1-to-1.
2. When compressing talk duration (e.g., 25 min) without altering the PPTX, write a 1-to-1 mapped timed script with `★ 详讲 / ⏩ 快翻 / 🎬 边播边讲` cues, cumulative time anchors, and verify exact spoken length with [scripts/count_spoken_chars.py](scripts/count_spoken_chars.py) (~190 chars/min for Chinese).

**Completion criterion**: PPTX, raster review PDF, outline, internal notes, and timed script(s) agree on every figure and page number; spoken character count matches target minutes.

### Phase 7: Optional Delivery & Handoff

1. When delivering files via DingTalk (`dws`), load `dingtalk-chat` / `dingtalk-contact`, run `--dry-run` first, present target + file summary for explicit user confirmation, execute with `--yes`, and verify actual delivery status via `chat +messages-query-send-status`.
2. Return clickable `file://` links to the finalized PPTX, review PDF, key preview PNGs, and scripts.
