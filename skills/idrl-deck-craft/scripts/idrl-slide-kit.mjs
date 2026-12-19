/**
 * Portable IDRL VI presentation authoring kit.
 * Uses only relative paths under ../assets/ so the skill works offline or inside an intranet Skill Hub.
 */
import fs from 'node:fs/promises';
import fsSync from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const SKILL_ROOT = path.resolve(__dirname, '..');
export const ASSETS_DIR = path.join(SKILL_ROOT, 'assets');
export const FONT = 'Microsoft YaHei';

const tokens = JSON.parse(fsSync.readFileSync(path.join(ASSETS_DIR, 'tokens.json'), 'utf8'));

/** Brand palette derived from assets/tokens.json (edit tokens.json to re-theme for another team). */
export function presentationPalette(tokens) {
  return {
    soft: tokens.brand.navyOnDark,
    navy: tokens.brand.navy,
    blue: tokens.brand.blue,
    cyan: tokens.brand.cyan,
    navyOnDark: tokens.brand.navyOnDark,
    white: tokens.light.surface,
    bg: tokens.light.background,
    pale: tokens.light.surfaceSubtle,
    ink: tokens.light.foreground,
    muted: tokens.light.mutedForeground,
    cool: '#c7d6ea',
    rule: tokens.light.border,
    controlBorder: tokens.light.controlBorder,
    accentBg: tokens.light.accent,
    success: tokens.light.success,
    successText: tokens.light.successText,
    successBg: '#e4f2eb',
    warning: tokens.light.warning,
    warningText: tokens.light.warningText,
    warningBg: '#f6eee2',
    danger: tokens.light.destructive,
    dangerText: tokens.light.destructiveText,
    dangerBg: '#f8e8e9',
    darkCard: '#2a4475',
    darkRule: '#405780',
  };
}
export const C = presentationPalette(tokens);

export const ASSETS = {
  tokensPath: path.join(ASSETS_DIR, 'tokens.json'),
  iconsIndexPath: path.join(ASSETS_DIR, 'icons-index.json'),
  iconsDir: path.join(ASSETS_DIR, 'icons'),
  logosDir: path.join(ASSETS_DIR, 'logos'),
  blankTemplatePath: path.join(ASSETS_DIR, 'blank-idrl-16x9.pptx'),
  logoLightPath: path.join(ASSETS_DIR, 'lockup-idrl.png'),
  logoDarkPath: path.join(ASSETS_DIR, 'lockup-idrl-reverse.png'),
  watermarkPath: path.join(ASSETS_DIR, 'symbol-watermark-13pct.png'),
};

/** Load the offline Chinese-indexed icon & logo catalog (187 bundled SVGs). */
export function loadIconCatalog() {
  return JSON.parse(fsSync.readFileSync(ASSETS.iconsIndexPath, 'utf8'));
}

/** Load any bundled offline icon SVG by id (e.g. 'jet-fighter', 'missile-launcher', 'shield-check') and recolor it. */
export function loadIcon(id, colorHex = C.navy) {
  const cleanId = id.replace(/^icons\//, '').replace(/\.svg$/, '');
  const svgPath = path.join(ASSETS.iconsDir, `${cleanId}.svg`);
  const raw = fsSync.readFileSync(svgPath, 'utf8');
  return raw.includes('currentColor') ? raw.replace(/currentColor/g, colorHex) : raw;
}

/** Load any bundled offline model/tool logo SVG by id (e.g. 'deepseek', 'gitlab', 'docker', 'nvidia'). */
export function loadLogo(id, colorHex = C.navy) {
  const cleanId = id.replace(/^logo-/, '').replace(/^logos\//, '').replace(/\.svg$/, '');
  const svgPath = path.join(ASSETS.logosDir, `${cleanId}.svg`);
  const raw = fsSync.readFileSync(svgPath, 'utf8');
  return raw.includes('currentColor') ? raw.replace(/currentColor/g, colorHex) : raw;
}

export const ICONS = {
  chartNavy: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${C.navy}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><rect x="7" y="12" width="3" height="5" rx="0.5"/><rect x="12" y="8" width="3" height="9" rx="0.5"/><rect x="17" y="5" width="3" height="12" rx="0.5"/></svg>`,
  gridBlue: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${C.blue}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>`,
  chatBlue: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${C.blue}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 8.6 8.6 0 0 1-3.8-.9L3 21l1.9-5.7a8.5 8.5 0 1 1 16.1-3.8z"/></svg>`,
  boltBlue: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${C.blue}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
  boltCyan: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${C.cyan}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
  planeCyan: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${C.cyan}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>`,
  layersBlue: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${C.blue}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 3 21 8 12 13 3 8 12 3"/><polyline points="3 12.5 12 17.5 21 12.5"/><polyline points="3 17 12 22 21 17"/></svg>`,
  layersCyan: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${C.cyan}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 3 21 8 12 13 3 8 12 3"/><polyline points="3 12.5 12 17.5 21 12.5"/><polyline points="3 17 12 22 21 17"/></svg>`,
  radarCyan: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${C.cyan}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 12l5-5"/></svg>`,
  cpuCyan: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${C.cyan}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="6" width="12" height="12" rx="2"/><rect x="10" y="10" width="4" height="4"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/></svg>`,
  shieldCyan: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${C.cyan}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z"/><path d="M9 12l2 2 4-4"/></svg>`,
  shieldGreen: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${C.success}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z"/><path d="M9 12l2 2 4-4"/></svg>`,
  dbBlue: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${C.blue}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/></svg>`,
  syncNavy: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${C.navy}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.5"/><path d="M20 4v4.5h-4.5"/><path d="M20 12a8 8 0 0 1-13.7 5.6L4 15.5"/><path d="M4 20v-4.5h4.5"/></svg>`,
  usersGreen: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${C.success}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  plugCyan: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${C.cyan}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v4a6 6 0 0 1-12 0V8z"/></svg>`,
  plugBlue: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${C.blue}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v4a6 6 0 0 1-12 0V8z"/></svg>`,
  scaleCyan: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${C.cyan}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M5 7h14M7 7l-3 6h6l-3-6zm10 0l-3 6h6l-3-6z"/></svg>`,
  targetCyan: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${C.cyan}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="${C.cyan}"/></svg>`,
  checkGreen: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${C.success}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/></svg>`,
  codeNavy: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${C.navy}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`,
};

/**
 * Locate @oai/artifact-tool and optional bundled Python executable across Windows/Linux machines.
 * Override with IDRL_ARTIFACT_TOOL=/abs/path/to/artifact_tool.mjs when deployed in custom air-gapped hosts.
 */
export function resolveRuntimePaths() {
  const candidates = [];
  if (process.env.IDRL_ARTIFACT_TOOL) {
    candidates.push(process.env.IDRL_ARTIFACT_TOOL);
  }
  const home = os.homedir();
  const codexDeps = path.join(home, '.cache', 'codex-runtimes', 'codex-primary-runtime', 'dependencies');
  candidates.push(path.join(codexDeps, 'node', 'node_modules', '@oai', 'artifact-tool', 'dist', 'artifact_tool.mjs'));

  // Optional fallback via local idrl-vi checkout if present
  const idrlViRuntime = path.join(home, 'Documents', 'idrl-vi', 'scripts', 'asset-runtime.cjs');
  let pythonBin = process.env.IDRL_PYTHON || null;
  if (fsSync.existsSync(idrlViRuntime)) {
    try {
      const req = createRequire(import.meta.url);
      const env = req(idrlViRuntime).presentationEnvironment();
      if (env?.runtime) {
        candidates.push(path.join(env.runtime, 'node', 'node_modules', '@oai', 'artifact-tool', 'dist', 'artifact_tool.mjs'));
      }
      if (!pythonBin && env?.python) pythonBin = env.python;
    } catch {
      // Ignore optional fallback errors
    }
  }

  const artifactTool = candidates.find((p) => p && fsSync.existsSync(p));
  if (!artifactTool) {
    throw new Error(
      'Unable to locate @oai/artifact-tool. Set IDRL_ARTIFACT_TOOL=/path/to/artifact_tool.mjs, ' +
      'or fall back to python-pptx using the exact coordinates in references/visual-system.md.'
    );
  }

  if (!pythonBin) {
    const winPy = path.join(codexDeps, 'python', 'python.exe');
    const nixPy = path.join(codexDeps, 'python', 'bin', 'python3');
    pythonBin = fsSync.existsSync(winPy) ? winPy : (fsSync.existsSync(nixPy) ? nixPy : 'python3');
  }
  return { artifactTool, python: pythonBin };
}

export async function loadArtifactTool() {
  const { artifactTool, python } = resolveRuntimePaths();
  const mod = await import(pathToFileURL(artifactTool).href);
  return { PresentationFile: mod.PresentationFile, FileBlob: mod.FileBlob, python };
}

export async function loadBrandBlobs() {
  const [logoLight, logoDark, watermark] = await Promise.all([
    fs.readFile(ASSETS.logoLightPath),
    fs.readFile(ASSETS.logoDarkPath),
    fs.readFile(ASSETS.watermarkPath),
  ]);
  return {
    logoLight: new Uint8Array(logoLight),
    logoDark: new Uint8Array(logoDark),
    watermark: new Uint8Array(watermark),
  };
}

/** Open the bundled 16:9 blank IDRL template and return { pres, finalizeAndSave(outPath) }. */
export async function openBlankDeck(templatePath = ASSETS.blankTemplatePath) {
  const { PresentationFile, FileBlob } = await loadArtifactTool();
  const pres = await PresentationFile.importPptx(await FileBlob.load(templatePath));
  const origCount = pres.slides.items.length;

  async function finalizeAndSave(outPath) {
    for (let i = origCount - 1; i >= 0; i--) {
      pres.slides.items[i].delete();
    }
    await fs.mkdir(path.dirname(path.resolve(outPath)), { recursive: true });
    await (await PresentationFile.exportPptx(pres)).save(outPath);
    return pres.slides.items.length;
  }

  return { pres, finalizeAndSave };
}

function estLineWidth(str, fontSize) {
  let w = 0;
  for (const ch of str) {
    w += ch.charCodeAt(0) > 127 ? fontSize * 1.02 : fontSize * 0.56;
  }
  return w;
}

/** Add Microsoft YaHei text box with built-in PowerPoint single-line lnSpc vertical-sink protection. */
export function text(s, t, x, y, w, h, size = 18, color = C.ink, bold = false, align = 'left', opts = {}) {
  const a = s.shapes.add({
    geometry: 'textbox',
    position: { left: x, top: y, width: w, height: h },
    fill: 'none',
    line: { fill: 'none', width: 0 },
  });
  a.text = t;
  a.text.insets = 0;
  const isLight = color === C.muted || color === C.cool;
  const hasNewline = t.includes('\n');
  const wraps = hasNewline || estLineWidth(t, size) > w * 0.94;
  const style = { typeface: FONT, fontSize: Math.round(size * 1.5) / 1.5, color, bold, alignment: align };
  if (opts.verticalAlignment) style.verticalAlignment = opts.verticalAlignment;
  const isSingleLineBox = opts.verticalAlignment === 'middle' || h <= size * 2.15;
  if (wraps && !isSingleLineBox) {
    const ls = opts.lineSpacing !== undefined ? Math.min(opts.lineSpacing, 1.26) : (isLight ? 1.24 : 1.2);
    if (ls > 1.01) style.lineSpacing = ls;
  }
  a.text.style = style;
  const ps = a.text?.paragraphs?.items ?? (Array.isArray(a.text?.paragraphs) ? a.text.paragraphs : null);
  if (ps && ps.length > 1) {
    const gap = opts.spacingAfter !== undefined ? opts.spacingAfter : (size <= 15.5 ? (isLight ? 6 : 5) : 0);
    if (gap > 0) {
      for (let i = 0; i < ps.length - 1; i++) ps[i].spacingAfter = gap;
    }
  }
  return a;
}

export function rect(s, x, y, w, h, fill, line = 'none', radius = 0, lineWidth = 1, lineStyle = 'solid') {
  return s.shapes.add({
    geometry: radius ? 'roundRect' : 'rect',
    borderRadius: radius,
    position: { left: x, top: y, width: w, height: h },
    fill,
    line: { fill: line, width: line === 'none' ? 0 : lineWidth, style: lineStyle },
  });
}

export function panel(s, x, y, w, h, fill = C.pale, lineColor = null, radius = 12, lineWidth = 1) {
  const border = lineColor ?? (fill === C.pale || fill === C.white || fill === C.bg ? C.rule : 'none');
  return rect(s, x, y, w, h, fill, border, radius, lineWidth);
}

export function badge(s, x, y, w, h, label, bg = C.accentBg, fg = C.navy, size = 12.5) {
  rect(s, x, y, w, h, bg, 'none', Math.min(6, Math.floor(h / 2)));
  text(s, label, x + 4, y, w - 8, h, size, fg, true, 'center', { verticalAlignment: 'middle' });
}

export function iconTile(s, svg, x, y, size = 32, bg = C.white, border = C.rule, radius = 8) {
  panel(s, x, y, size, size, bg, border, radius);
  const pad = Math.round(size * 0.2);
  s.images.add({
    svg,
    alt: 'icon',
    fit: 'contain',
    position: { left: x + pad, top: y + pad, width: size - pad * 2, height: size - pad * 2 },
  });
}

export function foot(s, t) {
  text(s, t, 64, 642, 1152, 26, 13.8, C.muted, false, 'left');
}

export function screenshotSlot(s, x, y, w, h, title, hint, ratio = '16:9') {
  rect(s, x, y, w, h, C.bg, C.controlBorder, 12, 1.5, 'dashed');
  const bw = Math.min(164, w - 32);
  badge(s, x + 18, y + 14, bw, 26, '待补充真实截图', C.accentBg, C.navy, 12.5);
  if (w >= 260) {
    text(s, `建议比例 ${ratio}`, x + w - 138, y + 17, 122, 20, 11.5, C.muted, false, 'right');
  }
  const midY = y + Math.floor(h * 0.44);
  text(s, title, x + 20, midY - 12, w - 40, 28, 16.5, C.navy, true, 'center');
  text(s, hint, x + 24, midY + 22, w - 48, Math.max(38, h - (midY - y) - 30), 12.5, C.muted, false, 'center');
}

/** Shared frame. Coordinates and numeric type sizes are in CSS pixels. */
export const headingSlots = [
  {name:'Title', type:'title', top:110, height:48, size:34, color:'ink'},
  {name:'Subtitle', type:'subtitle', top:160, height:28, size:16.5, color:'muted'},
];

export function styleSlide(s, {
  slideNum, total, section, title, sub, notes = '',
  footerLeft = 'IDRL · 智能设计与鲁棒学习  |  工作汇报',
  logoLight, logoDark, dark = false, palette = C, fillHeading,
}) {
  const color = dark ? palette.cool : palette.muted;
  const number = String(slideNum).padStart(2, '0');
  s.background.fill = dark ? palette.navy : palette.white;
  const logo = dark ? logoDark : logoLight;
  if (logo) s.images.add({
    blob: logo, contentType: 'image/png', alt: 'IDRL', fit: 'contain',
    position: { left: 64, top: 30, width: 148, height: 45 },
  });
  text(s, section + '  /  ' + number, 880, 46, 336, 26, 15, color, true, 'right');
  rect(s, 64, 94, 1152, 1, dark ? palette.darkRule : palette.rule);
  if (!dark) headingSlots.forEach((spec, i) => {
    const value = i ? sub : title;
    if (!value) return;
    if (fillHeading) fillHeading(i, value);
    else text(s, value, 64, spec.top, 1152, spec.height, spec.size, palette[spec.color], !i).name = spec.name;
  });
  text(s, footerLeft, 64, 680, 960, 22, 13, color);
  text(s, number + ' / ' + total, 1130, 680, 86, 22, 13, color, false, 'right');
  if (notes) s.speakerNotes.text = notes;
}

/** Apply dark #203663 section divider slide with pre-baked translucent watermark. */
export function dividerSlide(
  s,
  {
    slideNum,
    total,
    section,
    chapterNo,
    title,
    sub,
    leftLabel,
    leftBody,
    rightLabel,
    rightBody,
    notes = '',
    footerLeft = 'IDRL · 智能设计与鲁棒学习  |  工作汇报',
    logoDark,
    watermark,
  }
) {
  styleSlide(s, {slideNum, total, section, notes, footerLeft, logoDark, dark:true});
  if (watermark) {
    s.images.add({
      blob: watermark,
      contentType: 'image/png',
      alt: 'IDRL watermark',
      fit: 'contain',
      position: { left: 860, top: 205, width: 340, height: 220 },
    });
  }
  text(s, chapterNo, 64, 188, 160, 108, 78, C.navyOnDark, true);
  text(s, title, 280, 210, 640, 64, 44, C.white, true);
  text(s, sub, 280, 290, 760, 40, 18, C.cool);
  rect(s, 280, 354, 56, 5, C.cyan);

  if (leftLabel && rightLabel) {
    panel(s, 280, 420, 420, 130, C.darkCard, C.darkRule, 12);
    text(s, leftLabel, 304, 438, 372, 24, 15, C.cool, true);
    text(s, leftBody, 304, 472, 372, 64, 13.5, C.cool, false, 'left', { lineSpacing: 1.24 });

    text(s, '→', 706, 468, 36, 30, 22, C.cyan, true, 'center', { verticalAlignment: 'middle' });

    panel(s, 748, 420, 468, 130, C.blue, 'none', 12);
    text(s, rightLabel, 772, 438, 420, 24, 15, C.white, true);
    text(s, rightBody, 772, 472, 420, 64, 13.5, C.white, false, 'left', { lineSpacing: 1.24 });
  }


}

/** Render a standard KPI metric card (top accent bar + pill tag + icon tile + hero stat + 2-line caption). */
export function kpiCard(s, { x, y, w = 276, h = 106, tag, metric, sub, dark = false, bar = C.blue, tagBg = C.blue, tagFg = C.white, iconSvg }) {
  panel(s, x, y, w, h, dark ? C.navy : C.pale, dark ? 'none' : C.rule, 10);
  rect(s, x, y, w, 4, bar);
  badge(s, x + 14, y + 12, Math.min(112, w - 64), 22, tag, tagBg, tagFg, 11);
  if (iconSvg) {
    iconTile(s, iconSvg, x + w - 40, y + 10, 26, dark ? C.darkCard : C.white, dark ? C.darkRule : C.rule, 6);
  }
  text(s, metric, x + 14, y + 38, w - 28, 28, 19.5, dark ? C.white : C.navy, true);
  text(s, sub, x + 14, y + 68, w - 28, Math.max(28, h - 72), 11.2, dark ? C.cool : C.muted, false, 'left', { lineSpacing: 1.22 });
}
