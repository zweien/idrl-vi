# PowerPoint OOXML, Media & Visual Verification Engineering

Battle-tested engineering rules and bundled CLIs for building, merging, and verifying `.pptx` decks cleanly on Windows/Linux without PowerPoint repair dialogs or layout drift.

## 1. Runtime & Air-Gapped Intranet Portability

See [../DEPENDENCIES.md](../DEPENDENCIES.md) and [../requirements.txt](../requirements.txt). Two authoring backends share the exact same `1280×720` grid, tokens, and 187 offline icons:
- **Air-gapped intranet default (`scripts/idrl_slide_kit.py`)**: Pure open-source `python-pptx` + `Pillow` (MIT/HPND), works identically on Windows, Kylin (银河麒麟), and Ubuntu Linux with **zero proprietary runtimes**. Embeds true vector SVGs via OOXML `<asvg:svgBlip>` (`image/svg+xml` part + PNG fallback) and writes `<a:latin>`, `<a:ea>`, `<a:cs>` explicitly as `Microsoft YaHei`.
- **Optional fast-path (`scripts/idrl-slide-kit.mjs`)**: Uses `@oai/artifact-tool` when present (`IDRL_ARTIFACT_TOOL` or `~/.cache/codex-runtimes/...`).
- **Rendering fallback**: `scripts/render_deck.py` renders PPTX → PDF → PNG via open-source **LibreOffice (`soffice --headless`) + Poppler (`pdftoppm`)** (or PyMuPDF); `scripts/render_deck.mjs` automatically delegates to `render_deck.py` if `@oai/artifact-tool` is absent. `scripts/export_pdf.py` automatically falls back from `reportlab` to `Pillow` if `reportlab` is absent.

## 2. Preventing PowerPoint Text Sink (Single-Line `lnSpc` Bug)

PowerPoint shifts single-line text downward inside tight shapes or badges when `<a:lnSpc>` is set alongside vertical centering or tight height.
- `idrl-slide-kit.mjs`'s `text()` helper handles this automatically: it applies `lineSpacing` (`1.20–1.25`) **only** when text wraps (`\n` or estimated width > `0.94 × boxWidth`) **and** `verticalAlignment !== 'middle'` **and** `boxHeight > fontSize × 2.15`.
- On single-line titles, badges, table headers, and vertically centered single-line cells, omit `lineSpacing`.

## 3. Clean Deck Authoring & Fork Runner Exit

- **Blank 16:9 bootstrap**: Call `openBlankDeck()` from `scripts/idrl-slide-kit.mjs`. It loads the bundled 19 KB `assets/blank-idrl-16x9.pptx` (matching `slideLayout6.xml` and IDRL `theme1.xml`), lets you append slides, and deletes the bootstrap slide cleanly in `finalizeAndSave(outPath)`.
- **Fork runner exit**: If a build script runs via `child_process.fork` and emits `process.send({ kind: 'complete' })`, ensure the parent kills the worker on `complete` (`c.kill(); process.exit(0);`) so it exits cleanly instead of hanging on an open IPC handle.
- **Translucent watermarks**: Pre-bake target alpha directly into the PNG channel (bundled as `assets/symbol-watermark-13pct.png`) since shape-level image opacity may be ignored on PPTX export.

## 4. Native MP4 Video Embedding

Use the bundled two-step pipeline:
1. Extract a real decoded PNG poster frame (avoiding OS generic file icons):
   ```powershell
   powershell -ExecutionPolicy Bypass -File scripts/extract_video_poster.ps1 -VideoPath demo.mp4 -OutPng poster.png -AtSeconds 8
   ```
2. Place `poster.png` onto the slide (`w >= 480px`, i.e., `>= 4,572,000 EMU`), then wire click-to-play MP4 playback with:
   ```bash
   python scripts/embed_video.py deck.pptx --slide 36 --video demo.mp4 --min-width-emu 4500000
   ```
   `embed_video.py` enforces every PowerPoint OOXML invariant automatically:
   - `<a:hlinkClick r:id="" action="ppaction://media"/>` inserted strictly **before** `<a:extLst>` inside `<p:cNvPr>`
   - Explicit `xmlns:a`, `xmlns:r`, `xmlns:p14` namespaces (no broken `ns0:` prefixes on `.rels` or `[Content_Types].xml`)
   - Paired `relationships/video` + `relationships/media`, `<a:videoFile>`, `<p14:media>`, and `<p:timing>` targeting the poster `spid`
   - `.mp4` stored as `ZIP_STORED` (`compress_type=0`) with `<Default Extension="mp4" ContentType="video/mp4"/>`

## 5. Safe In-Place Overlay Merging

When modifying a user-edited PPTX while preserving untouched slides, screenshots, and existing videos:
```bash
python scripts/merge_slides.py \
  --base backup.pptx \
  --overlay newly-authored.pptx \
  --map "5:1,12:2,39:3" \
  --total 42 \
  --tags-json section-tags.json \
  --out target.pptx
```
`merge_slides.py` writes atomically via a temp file, prefixes overlaid media (`ov_pNN_<base>`) to avoid filename collisions, preserves or replaces `notesSlides` cleanly, removes dropped trailing slides from `presentation.xml` / `.rels` / `[Content_Types].xml`, and renumbers `SECTION / NN` + `NN / TOTAL` across all slides.

## 6. Two-Layer Verification Gate (Programmatic + Visual)

1. **Programmatic audit** (`scripts/audit_deck.py`):
   ```bash
   python scripts/audit_deck.py deck.pptx \
     --expected-slides 42 \
     --expected-videos 31 32 35 36 \
     --require-font "Microsoft YaHei" \
     --expect-placeholders 8 \
     --forbid "OldTerm1" --forbid "OldTerm2"
   ```
   Verifies `BadXML=0`, `BrokenLinks=0` (every internal slide relationship target exists in the ZIP), exact slide & placeholder counts, uniform font family, complete video OOXML + `ZIP_STORED`, `LnSpcRisk=0`, and zero stale terms across both slides and speaker notes.
2. **Visual PNG & Review PDF gate** (`scripts/render_deck.mjs`):
   ```bash
   node scripts/render_deck.mjs deck.pptx --out-dir ./previews --clean --pdf ./deck-review.pdf
   ```
   **Important limitation**: Text overflow, cramped margins, orphan punctuation wraps, and contrast issues **cannot** be proved absent from OOXML alone. Always visually inspect the rendered PNG of every created or modified slide via image reading before finalizing.
