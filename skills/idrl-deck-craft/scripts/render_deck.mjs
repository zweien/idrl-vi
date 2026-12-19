/**
 * Render PPTX slides to 2x PNG previews and optionally pack into a font-independent raster review PDF.
 * Automatically uses @oai/artifact-tool when available, and gracefully falls back to open-source
 * LibreOffice + Poppler (`scripts/render_deck.py`) on air-gapped intranet hosts without @oai/artifact-tool.
 *
 * Usage:
 *   node render_deck.mjs deck.pptx --out-dir ./previews [--slides 1,3,39] [--pdf ./review.pdf] [--scale 2]
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { loadArtifactTool } from './idrl-slide-kit.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function parseArgs(argv) {
  const args = { pptx: null, outDir: null, pdf: null, slides: null, scale: 2, clean: false, title: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--out-dir') args.outDir = argv[++i];
    else if (a === '--pdf') args.pdf = argv[++i];
    else if (a === '--slides') args.slides = argv[++i].split(',').map((s) => Number(s.trim())).filter(Boolean);
    else if (a === '--scale') args.scale = Number(argv[++i]);
    else if (a === '--title') args.title = argv[++i];
    else if (a === '--clean') args.clean = true;
    else if (!args.pptx) args.pptx = a;
  }
  if (!args.pptx || !args.outDir) {
    console.error('Usage: node render_deck.mjs <deck.pptx> --out-dir <dir> [--slides 1,2] [--pdf <out.pdf>] [--clean]');
    process.exit(2);
  }
  return args;
}

const args = parseArgs(process.argv.slice(2));

let tool = null;
try {
  tool = await loadArtifactTool();
} catch {
  // Air-gapped intranet fallback: delegate to pure open-source LibreOffice + Poppler renderer
  const pyBin = process.env.IDRL_PYTHON || (process.platform === 'win32' ? 'python' : 'python3');
  const pyArgs = [path.join(__dirname, 'render_deck.py'), args.pptx, '--out-dir', args.outDir];
  if (args.clean) pyArgs.push('--clean');
  if (args.pdf) pyArgs.push('--pdf', args.pdf);
  if (args.title) pyArgs.push('--title', args.title);
  console.log('[@oai/artifact-tool unavailable] Falling back to open-source LibreOffice renderer (render_deck.py)...');
  execFileSync(pyBin, pyArgs, { stdio: 'inherit' });
  process.exit(0);
}

const { PresentationFile, FileBlob, python } = tool;

if (args.clean) {
  await fs.rm(args.outDir, { recursive: true, force: true });
}
await fs.mkdir(args.outDir, { recursive: true });

const pres = await PresentationFile.importPptx(await FileBlob.load(args.pptx));
const total = pres.slides.items.length;
const targets = args.slides ?? Array.from({ length: total }, (_, idx) => idx + 1);

for (const num of targets) {
  if (num < 1 || num > total) {
    throw new Error(`Slide ${num} out of range (total=${total})`);
  }
  const png = await pres.export({ slide: pres.slides.items[num - 1], format: 'png', scale: args.scale });
  const outPng = path.join(args.outDir, `slide-${String(num).padStart(2, '0')}.png`);
  await fs.writeFile(outPng, new Uint8Array(await png.arrayBuffer()));
}
console.log(`Rendered ${targets.length} slide PNG(s) (deck total=${total}) -> ${args.outDir}`);

if (args.pdf) {
  const pyArgs = [
    path.join(__dirname, 'export_pdf.py'),
    '--slides-dir', args.outDir,
    '--output', args.pdf,
    '--count', String(total),
  ];
  if (args.title) pyArgs.push('--title', args.title);
  execFileSync(python, pyArgs, { stdio: 'inherit' });
}
process.exit(0);
