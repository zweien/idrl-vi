# Content Strategy, Collaboration Guardrails & Timed Scripts

## 1. Fact-First Grounding & Collaboration Guardrails

- **Verify before claiming**: Inspect actual repositories, `git log` / `git tag` telemetry, test counts, deployed versions, and hardware counts directly.
- **Honest gaps**: When a repository is unreachable or an operational metric (monthly usage count, exact man-hours saved) has not been measured yet, state the gap plainly and report verified structural deltas (`2–6 个月 → 3–8 个活跃日`, `11 个微信群 → 1 个钉钉入口`, `7 类 Word → 1 源联动`, `内网手工重录 → 扫码直连 10 步建单`).
- **Discuss before large structural moves**: When integrating new decks, adding new chapters, or redesigning slide architecture, propose the concrete mapping and options first so the user confirms direction before bulk generation.
- **Respect user-owned regions**: Preserve user-curated screenshots, custom positioning, and placeholder slots (`待补充真实截图` / `配图占位`) untouched unless the user explicitly asks to change them. When auditing a deck, restrict edits strictly to the approved P0/P1 list.
- **Keep raw URLs off visible slides**: Keep GitHub/GitLab repository URLs in the companion Markdown outline appendix rather than on slide canvases.
- **Single canonical naming**: Use one consistent product name (e.g., `飞行器设计工作台` rather than mixing internal repo codes) and one consistent scale number (e.g., `70+ 技能` matching live screenshots) across all slides, charts, tables, and notes.

## 2. Seven-Act Executive Narrative Arc

See [../examples/sample-deck-outline.md](../examples/sample-deck-outline.md) for the compact skeleton.

1. **Opening & Architecture**: Frame real organizational tensions honestly (high mission intensity vs lean admin headcount; air-gapped intranet + compact compute vs frontier AI). Anchor the entire deck in one 4-layer architecture diagram.
2. **Foundations + Immediate Mini-Proof**: Present security boundaries, self-hosted models + **real compute inventory**, offline Coding Agents + Skill Hub, and structured/unstructured data brains. Close foundations with **one concrete end-to-end mini-case** (e.g., 1-sentence patent certificate generation) proving the stack works together.
3. **Dual-Track Overview Matrix**: Split the main body cleanly into Track 01 (Management & Office) and Track 02 (Core Scientific Research) so leadership sees both operational ROI and mission breakthroughs.
4. **Track 01 — Management, Office & AI-Native R&D Paradigm**:
   - Lead with an honest capability matrix distinguishing intranet-deployed, open-source ready, pilot, and consolidating systems.
   - Pair high-sensitivity domains (finance/reimbursement) with a dedicated **security guardrail slide** (enforce red lines in backend route code and audit snapshots, rather than relying on prompts).
   - Close Track 01 with **real Git telemetry** (commits, tags, net LOC, automated tests, multi-person parallel delivery) showing engineering discipline.
5. **Track 02 — Core Scientific Research**:
   - Contrast shallow chat/polishing against **deterministic solver orchestration** (`LLM orchestrates, professional engineering software computes`).
   - Feature physical fields, benchmark tables, tech-transfer milestones, on-orbit/production deployments, and playable embedded demo videos.
   - Tie research tools back to the shared intranet MCP/Agent foundation introduced in Act 2.
6. **Quantified Impact Ledger (Pre-Closing)**: One high-contrast dashboard slide summarizing verified gains across R&D velocity, repetitive-work compression, intranet asset growth, and core research outcomes directly before the closing slides.
7. **3-Slide Grounded Closing**:
   - **Slide 1 — Sober Reflection & Security Red Lines**: Surface 4 genuine bottlenecks (tool sprawl, multi-source data conflicts, part-time ops, non-coder adoption) paired with engineering fixes and L1/L2/L3 authorization tiers.
   - **Slide 2 — Concrete Next Priorities**: Focus on eliminating daily pain (e.g., ending repetitive material submissions so everyone finds accurate info and submits once error-free) and deepening core research lines.
   - **Slide 3 — Practical Roadmap**: 3 realistic time horizons (1–2m / 3–6m / 6–12m) + 3 plain-spoken commitments.

## 3. Tone & Technical Precision

- **Warm, direct researcher voice ("活人感")**: Write as practitioners who built and operate these tools daily. Use concrete, plain descriptions of outcomes and ownership ("踏实把事做深，让管理提质、科研提速") in place of inflated buzzwords or stiff bureaucratic formulas.
- **Constraint-as-Advantage framing ("戴着脚镣跳舞")**: Present physical-isolation and compact-compute realities (e.g., intranet 8× DGX Spark vs internet H200/A100 cluster) upfront, and connect them directly to pragmatic architecture choices (MoE lightweight models for concurrency, local rules before LLM calls, deterministic solvers for physics).
- **Accurate CLI vs UI layering**: Express both halves cleanly — keep the backend maximally **CLI/MCP-friendly** so Agents invoke capabilities reliably, while placing user-facing entry points inside **DingTalk chat and web UIs** so non-coders operate without touching a terminal.

## 4. Speaker Notes, Markdown Scripts & Timed Delivery

- **Single source of truth across PPT notes and Markdown script**: Treat PPT internal `speakerNotes` and the companion Markdown script as a synchronized pair. Whenever a statistic, product name, or technical phrasing changes, update both and verify both via `audit_deck.py --forbid "<retired term>"`.
- **Full Speaker Script (`40–50 min`)**: Per-slide visual bullets + natural spoken paragraphs + embedded video playback cues.
- **Condensed Speaker Script (e.g., `25 min`, leaving the PPTX untouched)**:
  - Map 1-to-1 to every slide (`P01–PN`) so flipping stays effortless.
  - Tag each slide explicitly: `★ 重点详讲`, `⏩ 快翻带过` (5–15s), or `🎬 边播边讲` (narrate over video playback rather than waiting in silence).
  - Include a 1-page pacing table with cumulative time anchors (`02:00`, `06:00`, `14:00`, `21:30`, `25:00`) and a 3-minute emergency compression card for mid-talk Q&A.
  - **Mandatory length verification**: Run [../scripts/count_spoken_chars.ps1](../scripts/count_spoken_chars.ps1) with `-TargetMinutes` (Chinese executive delivery runs ~190–200 chars/min; target `~4,400–4,600` spoken characters for a 25-minute talk with ~1.5 min buffer for slide clicks and video cues).
