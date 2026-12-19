# Visual System, Diagramming & Slide Archetypes (IDRL VI)

Live brand tokens live inside this skill at `assets/tokens.json` (synced from `idrl-vi` v0.2.1). To adapt this skill for another team, swap `assets/tokens.json` and the two lockup PNGs (`assets/lockup-idrl.png`, `assets/lockup-idrl-reverse.png`) while keeping the layout grammar unchanged.

## 1. Color Tokens

| Role | Hex | Usage |
| :--- | :--- | :--- |
| Brand Navy | `#203663` | Dark slides (cover, dividers, closing), hero dark cards, table headers, primary headings |
| Brand Blue | `#236db9` | Primary accent bars, active step cards, primary badges, callout highlights |
| Brand Cyan | `#56c0e5` | Dark-background accents, icons on dark cards, secondary highlights (pair with dark backgrounds) |
| Navy on Dark | `#8fb8dc` | Reverse logo navy segments on dark backgrounds |
| Light Background | `#f5f8fc` / `#edf3fa` | Background (`bg`) / subtle fills (`pale`) and alternating rows |
| Surface White | `#ffffff` | Slide canvas on content pages, inner sub-cards |
| Ink / Body | `#182a43` | Slide titles, primary body text |
| Muted Text | `#52637a` | Subtitles, secondary descriptions, footers, captions |
| Border / Rule | `#dce4ef` | Header divider lines, card outlines |
| Dark Card / Rule | `#2a4475` / `#405780` | Elevated sub-cards and borders on `#203663` dark panels |
| Semantic Status | Success `#16734a` (`#e4f2eb`), Warning `#8a5200` (`#f6eee2`), Danger `#b5343b` (`#f8e8e9`) | Status pills, guardrail tiers (L1/L2/L3), verification badges |

**Brand identity rules**: Light backgrounds use colored lockup (`assets/lockup-idrl.png`); dark `#203663` backgrounds use reverse lockup (`assets/lockup-idrl-reverse.png`). Keep original logo proportions and use the exact official team name (`IDRL · 智能设计与鲁棒学习`).

## 2. Typography & Breathing Room

- **Font**: `Microsoft YaHei` (`微软雅黑`) across all text, tables, and charts for zero-install Windows/Office fidelity.
- **Canvas**: 16:9 (`1280 × 720` px / `13.333 × 7.5` in).
- **Safe Margins**: Left/Right `64px` (`x = 64..1216`, usable width `1152px`); Top chrome `y = 30..188`; Content zone `y = 196..636` (`440px`); Takeaway line `y = 642–668`; Page footer `y = 680`.
- **Type Scale** (CSS px on this grid, converted to PowerPoint pt at 0.75 and rounded to the nearest 0.5 pt by both text helpers):
  - Top-right section tag (`SECTION / NN`): `15px` bold, `#52637a` (light) or `#c7d6ea` (dark), right-aligned.
  - Slide title: `33–34px` bold, `#182a43` (light) or `#ffffff` (dark).
  - Subtitle (1-line conclusion): `16–16.5px` regular, `#52637a` (light) or `#c7d6ea` (dark).
  - Card heading: `14–16.5px` bold; Hero KPI stat: `19.5–28px` bold.
  - Body text / table cells: `11.2–13px`, `lineSpacing` `1.20–1.25` **on multi-line boxes only**, `spacingAfter` `5–6px` between paragraphs.
  - Footer / page stamp (`NN / TOTAL`): `13px` regular.
- **Projection templates**: use 19–23px for body and tables and 22–30px for card headings where space permits. Reserve small sizes for the dense icon sheets and compact annotations.
- **Breathing room**: Target ≤2 concise lines per bullet or table cell; move detailed context into `speakerNotes`.

## 3. Consistent Slide Chrome

Implemented directly in `scripts/idrl-slide-kit.mjs` (`styleSlide` and `dividerSlide`):
- Top-left logo: `x=64, y=30, w=148, h=45`
- Top-right section tag: `x=880, y=46, w=336, h=26` (`OPENING`, `CONTEXT`, `ARCHITECTURE`, `FOUNDATION`, `OVERVIEW`, `MANAGEMENT`, `PARADIGM`, `RESEARCH`, `IMPACT`, `REFLECTION`, `OUTLOOK`, `CLOSING`)
- Horizontal rule: `x=64, y=94, w=1152, h=1`
- Title: `x=64, y=110, w=1152, h=48` | Subtitle: `x=64, y=160, w=1152, h=28`
- Bottom takeaway: `x=64, y=642, w=1152, h=26` | Footer: `y=680`, page stamp `NN / TOTAL` at `x=1130, w=86`

## 4. Proven Slide Archetypes

1. **Dark Cover / Section Divider (`dividerSlide`)**: `#203663` background, oversized numeral (`01`, `02`), pre-baked 13% alpha watermark (`assets/symbol-watermark-13pct.png`), and bottom 2-card "Old Approach → New Paradigm" contrast bar.
2. **4-Layer Native Architecture Stack**: Horizontal progression (`1.0 → 2.0 → 3.0`) over 4 stacked full-width containers with centered pill headers, 24×24 outline SVG icon tiles, vertical arrows, and `#203663` emphasis on the core orchestration tier.
3. **Dual-Pillar Overview Matrix**: Symmetric 2-column split (`w=564` each) — Left light panel (Track 01) vs Right dark `#203663` panel (Track 02), 4 icon rows + 1 bottom capability bar per column.
4. **Stack + Hardware Inventory + Screenshot Split**: Left model/module stack with logos; right top compact hardware card (e.g., actual compute units); right bottom framed screenshot or dashed placeholder slot (`screenshotSlot`).
5. **Engineering Telemetry Dashboard**: Top 5 KPI cards over a 2-column lower zone (left multi-project swimlane timeline + right monthly bar pulse and dark quality-benchmark card).
6. **Research System + Playable Video Hero**: Left 3-tier stacked cards (Architecture / Human Gate / Core Engine); right dark `#203663` showcase card with cyan play pill, real decoded 16:9 video poster frame, and 1-line demo caption.
7. **Quantified Impact Bento (`examples/sample-impact-slide.mjs`)**: Top 4 hero KPI cards (`kpiCard`, 3 light + 1 dark highlight) over bottom-left 5-row Before/After table and bottom-right dark research highlights card.
8. **Content Placeholder Slide**: Left 3 numbered `【待补充】` cards (`痛点 → 方法 → 成效`) + right dashed `16:9` `screenshotSlot`.
9. **3-Slide Grounded Closing**:
   - *Reflection*: Left 2×2 bottleneck cards (Pain + Concrete Fix) + right dark Guardrail card (Human/Program split + L1/L2/L3).
   - *Next Priorities*: Left 4-row operational table + right dark 4-card research deepening stack.
   - *Roadmap (Dark `#203663` bg)*: 3 horizon cards (1–2m / 3–6m / 6–12m, middle highlighted in `#236db9`), 3 icon-anchored commitments, warm closing line.

## 5. AI Concept Diagrams vs Native Editable Shapes

- **Direct native-editable default**: Author architecture stacks, flowcharts, comparison tables, and KPI dashboards directly with PowerPoint native shapes and vector SVG icons via `idrl-slide-kit.mjs` so text stays crisp at any zoom and remains editable in PowerPoint.
- **When using AI image generation (`image-generator` / Nano Banana)**:
  - Use it for organic conceptual illustrations or initial visual exploration when requested.
  - Request **2K resolution** and explicitly match the target container aspect ratio (e.g., `21:9` or `16:9` widescreen to fill the slide cleanly without awkward letterbox margins), matching the `#203663` / `#236db9` / `#56c0e5` IDRL palette.
  - **Converting an AI diagram to native editable PPT**: Decompose the raster layout into structural tiers/cards on the `1280×720` grid, rebuild every box, arrow, badge, and label with `panel()` / `badge()` / `iconTile()` / `text()`, and visually compare the rendered PNG against the original concept to preserve hierarchy while making 100% of text editable.

## 6. Offline Icon Library, Equipment Silhouettes & Third-Party Logos

- **Bundled offline vector catalog (`assets/icons-index.json`, 187 SVGs across 9 categories)**:
  - **空天与无人装备 (`aerospace`, 20)**: `jet-fighter`, `stealth-bomber`, `bomber`, `light-fighter`, `air-force`, `drone`, `quadcopter`, `helicopter`, `plane`, `missile`, `missile-launcher`, `missile-pod`, `missile-swarm`, `submarine-missile`, `torpedo`, `rocket`, `satellite`, `satellite-dish`, `orbital`, `orbital-rays`.
  - **海陆装备与感知指挥 (`defense`, 20)**: `carrier`, `battleship`, `warship`, `ship`, `submarine`, `mini-submarine`, `tank`, `battle-tank`, `turret`, `laser-turret`, `cannon`, `artillery-shell`, `battle-mech`, `robot`, `radar-sweep`, `radar-dish`, `radar`, `antenna`, `crosshair`, `target`.
  - **前沿 AI、算力与智能硬件 (`tech-ai`, 20)**: `ml-model`, `quantum-circuit`, `neural-topology`, `cluster-star`, `ring-sync`, `decision-tree`, `circuit-board`, `microchip`, `memory-stick`, `hard-drive`, `edge-cluster`, `edge-node`, `supercomputer`, `iot-platform`, `ar-view`, `ar-spatial`, `vision-sense`, `biometric`, `binary-code`, `api-gateway`.
  - **物理场、数学与三维几何 (`tech-physics`, 20)**: `atom-quantum`, `orbit-mech`, `wave-sine`, `wave-pulse`, `waveform`, `aerodynamics`, `thermal-heat`, `temperature`, `fluid-waves`, `electromagnet`, `optics-prism`, `telescope`, `cad-sphere`, `axis-3d`, `rotate-3d`, `bezier-curve`, `math-fn`, `math-integral`, `matrix-fem`, `sigma-uq`.
  - **通信导航、能源与工程测试 (`tech-infra`, 20)**: `signal-5g`, `broadcast`, `radio-tower`, `wifi-mesh`, `gps-nav`, `guidance-nav`, `locate-fixed`, `global-net`, `chart-radar`, `chart-scatter`, `chart-area`, `dashboard-ops`, `solar-wing`, `battery-power`, `nuclear-env`, `genetic-dna`, `webhook-event`, `bug-repair`, `test-suite`, `microservices`.
  - **架构协议、科研仿真与管理办公 (`architecture` 24 / `research` 18 / `office` 20)**: uniform 2px Lucide outline SVGs (`bot`, `brain-circuit`, `cpu`, `database`, `plug`, `shield-check`, `lock`, `qr-code`, `atom`, `waypoints`, `receipt`, `wallet`, etc.).
  - **大模型与工程生态 Logo (`logos`, 25)**: `deepseek`, `zhipu`, `qwen`, `newapi`, `opencode`, `hermes`, `pi`, `github`, `gitlab`, `docker`, `python`, `linux`, `ubuntu`, `nvidia`, `pytorch`, `postgresql`, `sqlite`, `redis`, `fastapi`, `vue`, `react`, `tauri`, `wechat`, `kubernetes`, `ollama`.
- **Programmatic usage**: Call `loadIcon('<id>', C.navy | C.blue | C.cyan)` or `loadLogo('<id>', C.navy)` from `scripts/idrl-slide-kit.mjs`, and place inside `iconTile()` (`26–36px`, `radius 6–8px`).
- **Human offline packs (`assets/packs/`)**:
  - `IDRL-离线图标与流程示意图库.pptx` (14 slides): 7 icon/logo sticker sheets (right-click SVG → "Convert to Shape" in PowerPoint to recolor) + 6 native editable process/architecture/guardrail/topology diagram sheets.
  - `IDRL-离线图标速查器.html` (~191 KB single file): zero-network Chinese search across all 187 SVGs, 6 IDRL color swatches, SVG copy/download, and 512×512 transparent PNG export.
  - Adding new SVGs: drop into `assets/icons/` or `assets/logos/`, register in `assets/icons-index.json`, and run `node scripts/build_offline_pack.mjs` to rebuild both packs.
- **Adding new third-party logos**: Prefer official clean SVG or transparent PNG assets (`@lobehub/icons`, Simple Icons); normalize `width="1em"` to explicit `width="64" height="64"` and place inside uniform neutral tiles using `fit: 'contain'`.
