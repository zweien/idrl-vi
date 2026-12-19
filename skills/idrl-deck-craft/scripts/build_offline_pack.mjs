/**
 * Generate offline-ready PPTX Asset Library (14 native editable slides: 187 icons/logos + 6 process/architecture diagram kits)
 * and a single-file offline HTML Icon Picker (zero network/CDN dependencies).
 *
 * Usage:
 *   node scripts/build_offline_pack.mjs --out-dir <targetDir>
 */
import fs from 'node:fs/promises';
import fsSync from 'node:fs';
import path from 'node:path';
import {
  C,
  ASSETS_DIR,
  openBlankDeck,
  loadBrandBlobs,
  loadIconCatalog,
  loadIcon,
  loadLogo,
  styleSlide,
  text,
  rect,
  panel,
  badge,
  iconTile,
  foot,
} from './idrl-slide-kit.mjs';

function parseArgs(argv) {
  let outDir = path.join(ASSETS_DIR, 'packs');
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--out-dir') outDir = argv[++i];
  }
  return { outDir };
}

const { outDir } = parseArgs(process.argv.slice(2));
await fs.mkdir(outDir, { recursive: true });

const catalog = loadIconCatalog();
const byCat = (cat) => catalog.items.filter((x) => x.category === cat);
const { logoLight, logoDark, watermark } = await loadBrandBlobs();
const TOTAL = 14;
const FOOTER_LEFT = 'IDRL · 智能设计与鲁棒学习  |  离线图标与流程示意图素材库';

const { pres, finalizeAndSave } = await openBlankDeck();

function drawSvg(s, svg, x, y, w, h, alt = 'icon') {
  s.images.add({ svg, alt, fit: 'contain', position: { left: x, top: y, width: w, height: h } });
}

// =========================================================================
// P01: Dark Cover
// =========================================================================
const s01 = pres.slides.add();
s01.background.fill = C.navy;
s01.images.add({ blob: logoDark, contentType: 'image/png', alt: 'IDRL', fit: 'contain', position: { left: 64, top: 30, width: 148, height: 45 } });
s01.images.add({ blob: watermark, contentType: 'image/png', alt: 'watermark', fit: 'contain', position: { left: 840, top: 150, width: 360, height: 240 } });
text(s01, 'ASSET LIBRARY  /  01', 880, 46, 336, 26, 15, C.cool, true, 'right');
rect(s01, 64, 94, 1152, 1, C.darkRule);
badge(s01, 64, 156, 236, 28, 'IDRL VI · 100% 内网离线可用', C.cyan, C.navy, 12.5);
text(s01, '离线图标与流程示意图素材库', 64, 200, 820, 62, 44, C.white, true);
text(s01, '187 枚离线矢量图标与常用生态 Logo（含空天/海陆装备与前沿科技） + 6 套全原生可编辑流程与架构示意图模板', 64, 274, 960, 34, 16.5, C.cool);
rect(s01, 64, 332, 72, 5, C.cyan);

[
  ['01 图标复制即用与改色', 'P02–P08 按 9 大类排布 187 枚 SVG 矢量图标（覆盖装备、AI/芯片/量子、物理场、通信能源、架构安全与生态 Logo）。PowerPoint 右键图标 →「转换为形状」即可任意改色。', 'jet-fighter'],
  ['02 流程与架构图整块复用', 'P09–P14 提供线性流程、闭环飞轮、四层架构、双网隔离摆渡、人机门控红线、多智能体拓扑与路线图 6 大套原生模板，框选复制即可直接双击改字。', 'workflow'],
  ['03 配套断网 HTML 速查器', '同目录附单文件《IDRL-离线图标速查器.html》，断网浏览器双击打开即可按中文检索全部 187 枚图标、一键切换 6 种 IDRL 品牌色并导出 SVG / 512px 透明 PNG。', 'search'],
].forEach(([h, d, ic], i) => {
  const x = 64 + i * 392;
  panel(s01, x, 396, 368, 206, C.darkCard, C.darkRule, 12);
  rect(s01, x, 396, 368, 4, i === 1 ? C.blue : C.cyan);
  iconTile(s01, loadIcon(ic, C.cyan), x + 20, 416, 34, '#17294d', C.darkRule, 8);
  text(s01, h, x + 64, 418, 286, 28, 15.5, C.white, true, 'left', { verticalAlignment: 'middle' });
  text(s01, d, x + 20, 466, 328, 120, 12.4, C.cool, false, 'left', { lineSpacing: 1.24 });
});

text(s01, FOOTER_LEFT, 64, 680, 960, 22, 13, C.cool);
text(s01, `01 / ${TOTAL}`, 1130, 680, 86, 22, 13, C.cool, false, 'right');

// Helper for 20-Icon Sticker Sheets (Light 5x4 + Dark Cyan 8 Featured)
function buildIconSheet(slideNum, section, title, sub, items, darkFeaturedIds) {
  const s = pres.slides.add();
  styleSlide(s, { slideNum, total: TOTAL, section, title, sub, footerLeft: FOOTER_LEFT, logoLight });

  // Left 5x4 grid (20 items, light mode)
  panel(s, 64, 196, 816, 434, C.pale, C.rule, 12);
  badge(s, 80, 208, 184, 22, '浅底深蓝版（直接复制）', C.navy, C.white, 11);
  text(s, 'PowerPoint 右键图标 →「转换为形状」即可自由改色', 280, 208, 584, 22, 11.2, C.muted, false, 'right', { verticalAlignment: 'middle' });

  items.slice(0, 20).forEach((item, idx) => {
    const col = idx % 5;
    const row = Math.floor(idx / 5);
    const x = 80 + col * 158;
    const y = 240 + row * 94;
    panel(s, x, y, 150, 86, C.white, C.rule, 8);
    drawSvg(s, loadIcon(item.id, C.navy), x + 57, y + 10, 36, 36, item.name);
    text(s, item.name, x + 6, y + 50, 138, 18, 11.2, C.ink, true, 'center');
    text(s, item.id, x + 6, y + 67, 138, 14, 9, C.muted, false, 'center');
  });

  // Right dark panel (8 featured dark-mode cyan icons)
  panel(s, 896, 196, 320, 434, C.navy, 'none', 12);
  rect(s, 896, 196, 320, 4, C.cyan);
  badge(s, 912, 208, 174, 22, '深底青蓝版（常用精选）', C.cyan, C.navy, 11);
  darkFeaturedIds.slice(0, 8).forEach((id, idx) => {
    const item = items.find((it) => it.id === id) || items[idx];
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = 912 + col * 148;
    const y = 240 + row * 94;
    panel(s, x, y, 140, 86, C.darkCard, C.darkRule, 8);
    drawSvg(s, loadIcon(item.id, C.cyan), x + 52, y + 10, 36, 36, item.name);
    text(s, item.name, x + 6, y + 50, 128, 18, 11.2, C.white, true, 'center');
    text(s, item.id, x + 6, y + 67, 128, 14, 9, C.cool, false, 'center');
  });

  foot(s, '离线调用提示：脚本中可直接调用 loadIcon("<英文ID>", C.navy / C.cyan)，或打开《IDRL-离线图标速查器.html》换任意颜色导出。');
}

buildIconSheet(
  2, 'EQUIPMENT',
  '空天与无人装备图标库（20 枚）',
  '覆盖战斗机、隐身轰炸机、固定翼/旋翼无人机、导弹/发射车/蜂群、运载火箭与在轨卫星星座',
  byCat('aerospace'),
  ['jet-fighter', 'stealth-bomber', 'drone', 'missile-launcher', 'missile-swarm', 'rocket', 'satellite', 'orbital']
);

buildIconSheet(
  3, 'EQUIPMENT',
  '海陆装备与感知指挥图标库（20 枚）',
  '覆盖航母、驱逐舰、潜艇/UUV、坦克、防空/激光炮塔、地面无人平台、具身机器人与雷达瞄准',
  byCat('defense'),
  ['carrier', 'battleship', 'submarine', 'battle-tank', 'laser-turret', 'robot', 'radar-sweep', 'crosshair']
);

buildIconSheet(
  4, 'FRONTIER TECH',
  '前沿 AI、算力硬件与量子/AR 图标库（20 枚）',
  '覆盖机器学习模型、量子电路、神经网络、边缘/超算集群、加速芯片、AR 空间计算与光场视觉感知',
  byCat('tech-ai'),
  ['ml-model', 'quantum-circuit', 'neural-topology', 'microchip', 'edge-cluster', 'supercomputer', 'ar-view', 'vision-sense']
);

buildIconSheet(
  5, 'FRONTIER TECH',
  '物理场、数学方程与三维几何图标库（20 枚）',
  '覆盖气动风洞、热控温度场、流体电磁、光计算棱镜、三维构型/坐标系、翼型曲线、PDE 方程与不确定性统计',
  byCat('tech-physics'),
  ['aerodynamics', 'thermal-heat', 'fluid-waves', 'optics-prism', 'cad-sphere', 'bezier-curve', 'math-fn', 'sigma-uq']
);

buildIconSheet(
  6, 'FRONTIER TECH',
  '通信导航、能源监测与工程测试图标库（20 枚）',
  '覆盖 5G 数链、空地广播、GNSS 定位制导、雷达/散点评测图、监控大屏、太阳翼储能、演化算法与自动化测试',
  byCat('tech-infra'),
  ['signal-5g', 'gps-nav', 'chart-radar', 'dashboard-ops', 'solar-wing', 'genetic-dna', 'webhook-event', 'test-suite']
);

// =========================================================================
// P07: Architecture, Security & Research Icons (42 icons in 7x6 clean grid)
// =========================================================================
const s04 = pres.slides.add();
styleSlide(s04, {
  slideNum: 7,
  total: TOTAL,
  section: 'TECH & SCI',
  title: '架构协议、双网安全与科研仿真图标库（42 枚）',
  sub: '统一 2px 极简线性风格（蓝色：架构/协议/安全 24 枚 · 深蓝：科研仿真/物理场/数据 18 枚）',
  footerLeft: FOOTER_LEFT,
  logoLight,
});

const archAndSci = [...byCat('architecture'), ...byCat('research')];
archAndSci.forEach((item, idx) => {
  const col = idx % 7;
  const row = Math.floor(idx / 7);
  const x = 64 + col * 166;
  const y = 198 + row * 73;
  const isArch = item.category === 'architecture';
  panel(s04, x, y, 156, 65, isArch ? C.pale : C.white, C.rule, 8);
  drawSvg(s04, loadIcon(item.id, isArch ? C.blue : C.navy), x + 12, y + 18, 28, 28, item.name);
  text(s04, item.name, x + 46, y + 12, 104, 22, 10.6, C.ink, true);
  text(s04, item.id, x + 46, y + 36, 104, 16, 8.8, C.muted);
});
foot(s04, '说明：全部图标采用统一 2px 等宽矢量描边，可直接配于四层架构图、闭环求解图、安全护栏卡与实验数据页。');

// =========================================================================
// P05: Office Icons (20) + AI/Tech Ecosystem Logos (25)
// =========================================================================
const s05 = pres.slides.add();
styleSlide(s05, {
  slideNum: 8,
  total: TOTAL,
  section: 'OFFICE & LOGO',
  title: '管理办公图标（20 枚）与常用模型/工程生态 Logo（25 枚）',
  sub: '左侧覆盖公文、报销、预算、审批、排班、团队协同；右侧内置主流开源模型、Agent 框架与工程栈透明矢量 Logo',
  footerLeft: FOOTER_LEFT,
  logoLight,
});

panel(s05, 64, 196, 520, 434, C.pale, C.rule, 12);
badge(s05, 80, 208, 170, 22, '管理与办公协同（20 枚）', C.navy, C.white, 11);
byCat('office').slice(0, 20).forEach((item, idx) => {
  const col = idx % 4;
  const row = Math.floor(idx / 4);
  const x = 80 + col * 124;
  const y = 238 + row * 77;
  panel(s05, x, y, 116, 70, C.white, C.rule, 8);
  drawSvg(s05, loadIcon(item.id, C.blue), x + 45, y + 8, 26, 26, item.name);
  text(s05, item.name, x + 4, y + 37, 108, 16, 10.2, C.ink, true, 'center');
  text(s05, item.id, x + 4, y + 53, 108, 13, 8.2, C.muted, false, 'center');
});

panel(s05, 600, 196, 616, 434, C.pale, C.rule, 12);
badge(s05, 616, 208, 268, 22, '大模型、Agent 与工程生态 Logo（25 枚）', C.blue, C.white, 11);
byCat('logos').slice(0, 25).forEach((item, idx) => {
  const col = idx % 5;
  const row = Math.floor(idx / 5);
  const x = 616 + col * 118;
  const y = 238 + row * 77;
  panel(s05, x, y, 110, 70, C.white, C.rule, 8);
  drawSvg(s05, loadLogo(item.id, C.navy), x + 41, y + 8, 28, 28, item.name);
  text(s05, item.name, x + 4, y + 39, 102, 16, 10, C.ink, true, 'center');
  text(s05, item.id.replace(/^logo-/, ''), x + 4, y + 54, 102, 13, 8.2, C.muted, false, 'center');
});

foot(s05, '提示：右侧 Logo 均已归一化为透明矢量 SVG，内网断网即可直接复用；新增 Logo 放入 assets/logos/ 重跑脚本即自动同步。');

// =========================================================================
// P06: Process Template 1 — Linear 3-Step / 4-Step / 5-Step Flows
// =========================================================================
const s06 = pres.slides.add();
styleSlide(s06, {
  slideNum: 9,
  total: TOTAL,
  section: 'FLOW TEMPLATES',
  title: '流程模板一：线性阶段流程（3 步 / 4 步 / 5 步）',
  sub: '全原生可编辑图形，直接框选对应行复制粘贴到目标汇报页，双击即可替换步骤标题、图标与说明',
  footerLeft: FOOTER_LEFT,
  logoLight,
});

// Row 1: 3-Step Progression Bar (Evolution)
badge(s06, 64, 200, 180, 22, '模板 A · 三步演进/采集分诊流', C.navy, C.white, 11);
[
  ['01 采集接入', '多源数据/消息安全采集与预处理', C.pale, C.ink, C.muted, C.rule, 'radar', C.blue],
  ['02 智能分诊编排', '规则优先过滤 + 大模型语义理解', C.blue, C.white, C.cool, 'none', 'brain-circuit', C.white],
  ['03 闭环执行留痕', '自动派单执行 + 审计回流验证', C.navy, C.white, C.cool, 'none', 'check-circle', C.cyan],
].forEach(([h, d, bg, fg, subFg, bd, ic, icCol], i) => {
  const x = 64 + i * 394;
  panel(s06, x, 228, 364, 96, bg, bd, 12);
  iconTile(s06, loadIcon(ic, icCol), x + 16, 246, 36, i === 0 ? C.white : '#17294d', i === 0 ? C.rule : C.darkRule, 8);
  text(s06, h, x + 64, 244, 284, 24, 16, fg, true);
  text(s06, d, x + 64, 272, 284, 38, 12, subFg, false, 'left', { lineSpacing: 1.2 });
  if (i < 2) text(s06, '→', x + 366, 260, 26, 30, 22, C.blue, true, 'center', { verticalAlignment: 'middle' });
});

// Row 2: 4-Step Deterministic Engineering Loop
badge(s06, 64, 342, 190, 22, '模板 B · 四步确定性工程闭环', C.blue, C.white, 11);
[
  ['01 需求澄清', '自然语言约束解析\n缺省参数显式补全', 'message-square', C.blue],
  ['02 参数化建模', '调用专业 CAD/构型\n自动生成标准模型', 'box', C.navy],
  ['03 确定性求解', '直连物理场/算法库\n产出可复现结果', 'atom', C.blue],
  ['04 对比与评审', 'v1/v2 指标自动比选\n证据链完整归档', 'clipboard-check', C.success],
].forEach(([h, d, ic, bar], i) => {
  const x = 64 + i * 294;
  panel(s06, x, 370, 270, 118, C.pale, C.rule, 10);
  rect(s06, x, 370, 270, 4, bar);
  iconTile(s06, loadIcon(ic, bar), x + 14, 386, 30, C.white, C.rule, 7);
  text(s06, h, x + 52, 388, 206, 24, 14.5, C.navy, true, 'left', { verticalAlignment: 'middle' });
  text(s06, d, x + 14, 426, 242, 52, 11.8, C.muted, false, 'left', { lineSpacing: 1.22 });
  if (i < 3) text(s06, '→', x + 272, 414, 20, 28, 18, C.blue, true, 'center', { verticalAlignment: 'middle' });
});

// Row 3: 5-Step Compact Pipeline (Skill Chain)
badge(s06, 64, 506, 210, 22, '模板 C · 五步标准化技能/流水线', C.success, C.white, 11);
panel(s06, 64, 534, 1152, 96, C.navy, 'none', 12);
[
  ['01 复现测试', '验证核心指标'],
  ['02 标准开发', '统一接口规范'],
  ['03 版权文档', '补齐双语说明'],
  ['04 代码审查', '安全与质量门禁'],
  ['05 归档入库', '沉淀团队资产'],
].forEach(([h, d], i) => {
  const x = 82 + i * 226;
  panel(s06, x, 550, 204, 64, C.darkCard, C.darkRule, 8);
  text(s06, h, x + 10, 558, 184, 22, 13.5, C.cyan, true, 'center');
  text(s06, d, x + 10, 584, 184, 20, 11.2, C.cool, false, 'center');
  if (i < 4) text(s06, '→', x + 205, 568, 20, 26, 16, C.cyan, true, 'center', { verticalAlignment: 'middle' });
});
foot(s06, '用法：直接按需整行框选复制到你的 PPT 中，图标和配色均已对齐 IDRL VI。');

// =========================================================================
// P07: Process Template 2 — Closed-Loop Flywheel + 5-Role Multi-Agent Cycle
// =========================================================================
const s07 = pres.slides.add();
styleSlide(s07, {
  slideNum: 10,
  total: TOTAL,
  section: 'CYCLE TEMPLATES',
  title: '流程模板二：闭环飞轮图与多智能体求解闭环',
  sub: '左区适用“经验沉淀 / 持续进化 / PDCA”四步闭环飞轮；右区适用“科研求解 / 自动编程 / 优化反馈”五角色闭环',
  footerLeft: FOOTER_LEFT,
  logoLight,
});

// Left: 4-Node Closed-Loop Flywheel
panel(s07, 64, 196, 560, 434, C.pale, C.rule, 12);
rect(s07, 64, 196, 560, 4, C.blue);
badge(s07, 82, 210, 204, 22, '模板 D · 四步共享闭环飞轮', C.navy, C.white, 11);

const fwNodes = [
  { x: 82, y: 248, n: '01 个人探索验证', d: '梳理数据源、业务口径\n与人工复核标准', ic: 'compass', bar: C.blue },
  { x: 360, y: 248, n: '02 封装标准资产', d: '沉淀脚本、模板与约束\n消除个人隐性经验', ic: 'blocks', bar: C.navy },
  { x: 360, y: 468, n: '03 入库评审托管', d: '版本化管理与安全扫描\n统一纳入团队资产库', ic: 'shield-check', bar: C.success },
  { x: 82, y: 468, n: '04 全员一键复用', d: '自然语言按同口径执行\n反馈反哺持续迭代', ic: 'users', bar: C.cyan },
];
fwNodes.forEach((n) => {
  panel(s07, n.x, n.y, 246, 142, C.white, C.rule, 10);
  rect(s07, n.x, n.y, 246, 4, n.bar);
  iconTile(s07, loadIcon(n.ic, n.bar === C.cyan ? C.navy : n.bar), n.x + 14, n.y + 16, 30, C.pale, C.rule, 7);
  text(s07, n.n, n.x + 52, n.y + 18, 184, 24, 14, C.navy, true, 'left', { verticalAlignment: 'middle' });
  text(s07, n.d, n.x + 14, n.y + 58, 218, 70, 11.8, C.muted, false, 'left', { lineSpacing: 1.24 });
});
// Center hub + directional arrows
panel(s07, 272, 398, 144, 62, C.navy, 'none', 12);
text(s07, '持续演进飞轮', 278, 408, 132, 22, 13, C.cyan, true, 'center');
text(s07, '越用越准 · 不断档', 278, 432, 132, 18, 10.5, C.cool, false, 'center');
text(s07, '→', 330, 304, 28, 28, 22, C.blue, true, 'center', { verticalAlignment: 'middle' });
text(s07, '↓', 468, 412, 28, 32, 22, C.blue, true, 'center', { verticalAlignment: 'middle' });
text(s07, '←', 330, 524, 28, 28, 22, C.blue, true, 'center', { verticalAlignment: 'middle' });
text(s07, '↑', 190, 412, 28, 32, 22, C.blue, true, 'center', { verticalAlignment: 'middle' });

// Right: 5-Role Closed-Loop Multi-Agent Solver
panel(s07, 642, 196, 574, 434, C.navy, 'none', 12);
rect(s07, 642, 196, 574, 4, C.cyan);
badge(s07, 660, 210, 238, 22, '模板 E · 五角色多智能体闭环求解', C.cyan, C.navy, 11);

[
  ['React 理解', '拆解任务约束', 'brain-circuit'],
  ['Retriever 检索', '文献/图谱/规则', 'search'],
  ['Solver 执行', '调求解器/编码', 'code'],
  ['Reviewer 评估', '残差与收敛核验', 'activity'],
].forEach(([h, d, ic], i) => {
  const x = 660 + i * 136;
  panel(s07, x, 254, 124, 140, C.darkCard, C.darkRule, 10);
  iconTile(s07, loadIcon(ic, C.cyan), x + 44, 270, 36, '#17294d', C.darkRule, 8);
  text(s07, h, x + 6, 316, 112, 22, 12.2, C.white, true, 'center');
  text(s07, d, x + 6, 342, 112, 38, 10.6, C.cool, false, 'center', { lineSpacing: 1.2 });
  if (i < 3) text(s07, '→', x + 123, 308, 14, 26, 15, C.cyan, true, 'center', { verticalAlignment: 'middle' });
});

// Knowledge & CodeBank + Optimizer Feedback Loop Bar
panel(s07, 660, 418, 262, 74, '#17294d', C.darkRule, 10);
iconTile(s07, loadIcon('book-open', C.cyan), 674, 438, 32, C.darkCard, C.darkRule, 7);
text(s07, '领域知识库与算法代码库', 714, 430, 198, 20, 12.5, C.cyan, true);
text(s07, '教材图谱 · 专家经验 · 标准算子库', 714, 454, 198, 26, 10.8, C.cool);

panel(s07, 938, 418, 260, 74, C.blue, 'none', 10);
iconTile(s07, loadIcon('sliders', C.white), 952, 438, 32, '#174f8a', 'none', 7);
text(s07, 'Optimizer 反馈调优闭环', 992, 430, 198, 20, 12.5, C.white, true);
text(s07, '依据残差与历史轨迹自动更新配置', 992, 454, 198, 26, 10.8, C.cool);

panel(s07, 660, 514, 538, 96, C.darkCard, C.darkRule, 10);
text(s07, '可信输出与证据链沉淀', 678, 526, 500, 22, 14, C.cyan, true);
text(s07, '• 达标自动归档：完整输出求解结果、收敛曲线、参数配置与复现脚本\n• 异常自动回退：残差不收敛或报错时触发自修复，超限转交人工介入', 678, 554, 500, 46, 11.8, C.cool, false, 'left', { lineSpacing: 1.24 });

foot(s07, '用法：左/右两块均为独立原生组合，按场景选择其一复制到报告页中修改文字即可。');

// =========================================================================
// P08: Architecture Template 3 — 4-Layer Technology Stack
// =========================================================================
const s08 = pres.slides.add();
styleSlide(s08, {
  slideNum: 11,
  total: TOTAL,
  section: 'ARCH TEMPLATES',
  title: '架构模板三：四层标准技术架构栈（全原生可编辑）',
  sub: '标准“演进顶栏 + 应用层 / 深蓝中枢层 / 底座支撑层 / 安全边界层”结构，适用任何系统或平台总体设计汇报',
  footerLeft: FOOTER_LEFT,
  logoLight,
});

// Top evolution strip
[
  ['1.0 基础在线 · 数据集中与标准化', C.pale, C.navy, C.rule],
  ['2.0 智能增强 · 模型与工具敏捷补齐', C.blue, C.white, 'none'],
  ['3.0 协议串联 · Agent 协同与资产复用', C.navy, C.white, 'none'],
].forEach(([lbl, bg, fg, bd], i) => {
  const x = 64 + i * 394;
  panel(s08, x, 198, 364, 34, bg, bd, 8);
  text(s08, lbl, x + 8, 198, 348, 34, 12.8, fg, true, 'center', { verticalAlignment: 'middle' });
  if (i < 2) text(s08, '→', x + 366, 198, 26, 34, 18, C.blue, true, 'center', { verticalAlignment: 'middle' });
});

const archLayers = [
  {
    y: 244, h: 86, bg: C.pale, bd: C.rule, dark: false, pill: '应用赋能层 · 业务与科研场景', pillBg: C.navy, pillFg: C.white,
    cards: [
      ['核心科研赋能', '概念设计 · 布局优化 · 求解规划', 'jet-fighter'],
      ['日常管理赋能', '预算 · 报销 · 门户 · 考评', 'wallet'],
      ['办公协同赋能', '模板自动填报 · 办会 · 通知督办', 'file-text'],
    ],
  },
  {
    y: 342, h: 88, bg: C.navy, bd: 'none', dark: true, pill: 'Agent 能力中枢 · 协议串联层', pillBg: C.blue, pillFg: C.white,
    cards: [
      ['智能体执行工具链', '离线多框架运行时统一接入', 'terminal'],
      ['团队技能与资产库', '标准化 Skill 沉淀与一键复用', 'blocks'],
      ['MCP 统一协议总线', '分级授权 + 服务端硬拦截护栏', 'plug'],
    ],
  },
  {
    y: 442, h: 86, bg: C.pale, bd: C.rule, dark: false, pill: '模型、数据与知识底座', pillBg: C.navy, pillFg: C.white,
    cards: [
      ['自主模型与算力网关', '多模型调度 · 配额与成本观测', 'cpu'],
      ['结构化协同数据中心', '唯一权威源台账 + 标准接口', 'database'],
      ['非结构化知识库', 'Agentic RAG 检索 · 原文溯源', 'book-open'],
    ],
  },
  {
    y: 540, h: 86, bg: C.pale, bd: C.rule, dark: false, pill: '基础设施与安全边界底盘', pillBg: C.navy, pillFg: C.white,
    cards: [
      ['隔离内网自治域', '统一单点登录 + 内网协同存储', 'lock'],
      ['单向合规交换通道', '审批脱敏 · 二维码摆渡 · 零直连', 'arrow-right-left'],
      ['外网协作与预研域', '日常审批入口 · 开源生态同步', 'cloud'],
    ],
  },
];

archLayers.forEach((layer, li) => {
  panel(s08, 64, layer.y, 1152, layer.h, layer.bg, layer.bd, 12);
  badge(s08, 514, layer.y - 10, 252, 22, layer.pill, layer.pillBg, layer.pillFg, 11);
  layer.cards.forEach(([h, d, ic], ci) => {
    const cx = 82 + ci * 380;
    const cy = layer.y + 18;
    panel(s08, cx, cy, 356, layer.h - 28, layer.dark ? C.darkCard : C.white, layer.dark ? C.darkRule : C.rule, 8);
    iconTile(s08, loadIcon(ic, layer.dark ? C.cyan : C.blue), cx + 12, cy + 12, 32, layer.dark ? '#17294d' : C.pale, layer.dark ? C.darkRule : C.rule, 7);
    text(s08, h, cx + 54, cy + 8, 290, 22, 13.5, layer.dark ? C.white : C.navy, true);
    text(s08, d, cx + 54, cy + 32, 290, 20, 11.2, layer.dark ? C.cool : C.muted);
    if (layer.dark && ci < 2) {
      text(s08, '→', cx + 357, cy + 16, 22, 26, 16, C.cyan, true, 'center', { verticalAlignment: 'middle' });
    }
  });
  if (li < 3) {
    text(s08, '↓', 260, layer.y + layer.h - 2, 24, 16, 13, C.navy, true, 'center');
    text(s08, '↓', 996, layer.y + layer.h - 2, 24, 16, 13, C.navy, true, 'center');
  }
});
foot(s08, '说明：整张四层架构图由 100% 原生形状构成，任意文字、图标与层级颜色均可在 PowerPoint 中直接编辑。');

// =========================================================================
// P09: Architecture Template 4 — Air-Gapped Dual-Network Boundary
// =========================================================================
const s09 = pres.slides.add();
styleSlide(s09, {
  slideNum: 12,
  total: TOTAL,
  section: 'ARCH TEMPLATES',
  title: '架构模板四：双网物理隔离与单向合规摆渡图',
  sub: '适用涉密/科研内网场景：清晰表达“内网自治闭环 ← 合规单向摆渡（严禁反向外传）← 外网协作预研”安全边界',
  footerLeft: FOOTER_LEFT,
  logoLight,
});

// Left: Air-Gapped Intranet (Dark Navy Hero)
panel(s09, 64, 204, 464, 422, C.navy, 'none', 14);
rect(s09, 64, 204, 464, 6, C.cyan);
iconTile(s09, loadIcon('lock', C.cyan), 84, 224, 34, C.darkCard, C.darkRule, 8);
badge(s09, 128, 228, 200, 26, '科研内网 · 物理隔离自治域', C.cyan, C.navy, 12);
text(s09, '核心数据、算法与财务绝不出内网', 84, 268, 424, 24, 15, C.white, true);

[
  ['自主算力与开源模型', '本地算力单元独立支撑推理与 Agent 调用', 'cpu'],
  ['内网 Skill Hub 与镜像站', '离线 npm/PyPI 镜像 + 团队技能资产库', 'boxes'],
  ['核心业务与科研系统', '预算、扫码建单、建模仿真与装备求解器', 'jet-fighter'],
  ['统一认证与全链路审计', '内网单点登录 + 服务端硬拦截与快照留痕', 'shield-check'],
].forEach(([h, d, ic], i) => {
  const y = 304 + i * 76;
  panel(s09, 84, y, 424, 66, C.darkCard, C.darkRule, 8);
  iconTile(s09, loadIcon(ic, C.cyan), 96, y + 17, 32, '#17294d', C.darkRule, 7);
  text(s09, h, 140, y + 10, 356, 22, 13.5, C.white, true);
  text(s09, d, 140, y + 35, 356, 20, 11.4, C.cool);
});

// Center: One-Way Compliance Transfer Barrier
panel(s09, 546, 204, 188, 422, C.accentBg, C.blue, 14, 1.5);
badge(s09, 566, 224, 148, 26, '物理隔离边界', C.blue, C.white, 12);
panel(s09, 560, 272, 160, 134, C.white, C.blue, 10, 1.2);
drawSvg(s09, loadIcon('qr-code', C.blue), 622, 286, 36, 36, 'qr');
text(s09, '← 单向合规导入', 568, 328, 144, 22, 13, C.navy, true, 'center');
text(s09, '审批脱敏 · 离线包\nA4 分片二维码摆渡\n双轨安全扫描审计', 568, 352, 144, 48, 10.6, C.muted, false, 'center', { lineSpacing: 1.2 });

panel(s09, 560, 434, 160, 110, C.dangerBg, C.danger, 10, 1.2);
drawSvg(s09, loadIcon('shield-alert', C.danger), 622, 448, 34, 34, 'block');
text(s09, '禁止反向外传', 568, 488, 144, 22, 13, C.dangerText, true, 'center');
text(s09, '零跨网直连\n内网数据零出网', 568, 510, 144, 28, 10.6, C.dangerText, false, 'center', { lineSpacing: 1.18 });

text(s09, '◀━━━', 568, 568, 144, 30, 20, C.blue, true, 'center', { verticalAlignment: 'middle' });

// Right: Internet / External Collaboration Side
panel(s09, 752, 204, 464, 422, C.pale, C.rule, 14);
rect(s09, 752, 204, 464, 6, C.blue);
iconTile(s09, loadIcon('cloud', C.blue), 772, 224, 34, C.white, C.rule, 8);
badge(s09, 816, 228, 200, 26, '互联网侧 · 日常协作与预研', C.blue, C.white, 12);
text(s09, '非涉密协同、票据预处理与开源增量同步', 772, 268, 424, 24, 15, C.navy, true);

[
  ['日常组织协同与审批', '移动免登、考勤、OA 流程与通知收口', 'message-square'],
  ['AI 票据读数与脱敏预处理', '多模态读票核对、脱敏占位与生成二维码单', 'receipt'],
  ['开源生态增量打包验证', '定期拉取开源 Skill/依赖并在外网沙箱验证', 'folder-sync'],
  ['非涉密算力预研环境', '跟踪前沿开源模型与算法，严守数据隔离', 'sparkles'],
].forEach(([h, d, ic], i) => {
  const y = 304 + i * 76;
  panel(s09, 772, y, 424, 66, C.white, C.rule, 8);
  iconTile(s09, loadIcon(ic, C.blue), 784, y + 17, 32, C.pale, C.rule, 7);
  text(s09, h, 828, y + 10, 356, 22, 13.5, C.navy, true);
  text(s09, d, 828, y + 35, 356, 20, 11.4, C.muted);
});

foot(s09, '说明：整页为可编辑双网安全架构母版，支持直接替换左右两侧模块名称与图标。');

// =========================================================================
// P10: Governance Template 5 — Human Gate + L1/L2/L3 + Before/After
// =========================================================================
const s10 = pres.slides.add();
styleSlide(s10, {
  slideNum: 13,
  total: TOTAL,
  section: 'GOVERNANCE',
  title: '治理模板五：人机门控、三级安全红线与双轨对比',
  sub: '涵盖汇报中最常用的三类治理表达组件：两阶段人工门控流、传统 vs 智能对比卡、L1/L2/L3 分级授权红线',
  footerLeft: FOOTER_LEFT,
  logoLight,
});

// Top: Two-Stage Human Gate Bar
panel(s10, 64, 198, 1152, 124, C.navy, 'none', 12);
rect(s10, 64, 198, 1152, 4, C.cyan);
badge(s10, 82, 212, 232, 22, '模板 F · 两阶段人工门控（机器执行人把关）', C.cyan, C.navy, 11);
text(s10, '方案任何修改即失效审定，必须重新审批', 850, 212, 348, 22, 11.5, C.cool, false, 'right', { verticalAlignment: 'middle' });
[
  ['阶段 1 · 智能体产出方案', '精读资料与查真数生成草案，缺项标“待确认”绝不猜', 'bot', C.darkCard],
  ['人工审定门控闸门', '专家审定批准后方可放行，未获批严禁触发写入归档', 'user-check', C.blue],
  ['阶段 2 · 确定性自动执行', '按审定方案触发标准技能链/求解器执行并留存全链路审计', 'check-circle', C.darkCard],
].forEach(([h, d, ic, bg], i) => {
  const x = 82 + i * 380;
  panel(s10, x, 244, 356, 64, bg, i === 1 ? 'none' : C.darkRule, 8);
  iconTile(s10, loadIcon(ic, i === 1 ? C.white : C.cyan), x + 12, 260, 32, i === 1 ? '#174f8a' : '#17294d', i === 1 ? 'none' : C.darkRule, 7);
  text(s10, h, x + 54, 250, 290, 20, 13, C.white, true);
  text(s10, d, x + 54, 272, 290, 30, 10.6, i === 1 ? C.white : C.cool, false, 'left', { lineSpacing: 1.18 });
  if (i < 2) text(s10, '→', x + 357, 262, 22, 26, 18, C.cyan, true, 'center', { verticalAlignment: 'middle' });
});

// Bottom-Left: Before vs After Contrast Card
panel(s10, 64, 340, 640, 290, C.pale, C.rule, 12);
rect(s10, 64, 340, 640, 4, C.blue);
badge(s10, 82, 354, 216, 22, '模板 G · 传统模式 vs 智能赋能对照', C.navy, C.white, 11);

panel(s10, 82, 386, 286, 226, C.white, C.rule, 10);
badge(s10, 96, 400, 120, 22, '过去 · 人工模式', C.warningBg, C.warningText, 11);
text(s10, '• 多表散落各自电脑，口径打架\n• 重复搬运排版，耗时且易漏改\n• 外购软件周期长、难按需调整\n• 依赖人工盯群与事后人工抽查', 96, 434, 258, 164, 12.2, C.muted, false, 'left', { lineSpacing: 1.26, spacingAfter: 8 });

text(s10, '→', 370, 484, 28, 30, 22, C.blue, true, 'center', { verticalAlignment: 'middle' });

panel(s10, 400, 386, 286, 226, C.accentBg, C.blue, 10, 1.2);
badge(s10, 414, 400, 136, 22, '现在 · Agent 赋能', C.blue, C.white, 11);
text(s10, '• 唯一权威源 + MCP 按权取真数\n• 一源联动出稿，指纹防版本错乱\n• 敏捷自研天级上线、测试兜底\n• 规则优先分诊，消息主动找人', 414, 434, 258, 164, 12.2, C.navy, true, 'left', { lineSpacing: 1.26, spacingAfter: 8 });

// Bottom-Right: L1/L2/L3 Security Guardrail Card
panel(s10, 722, 340, 494, 290, C.navy, 'none', 12);
rect(s10, 722, 340, 494, 4, C.cyan);
iconTile(s10, loadIcon('shield-check', C.cyan), 740, 352, 28, C.darkCard, C.darkRule, 7);
badge(s10, 776, 354, 210, 22, '模板 H · L1/L2/L3 分级授权红线', C.cyan, C.navy, 11);

[
  ['L1 只读查询 · 默认放开', '按原系统权限支持跨台账统计、检索与带出处溯源问答', C.cyan],
  ['L2 草稿生成 · 人工复核', '自动生成表单、证明、报告与设计方案草稿，强制人工确认', '#8eb2df'],
  ['L3 高危动作 · 服务端永久硬拦截', '审批、作废、改权限、删项目由后端路由层硬拒绝机器凭证', '#ef8b8b'],
].forEach(([h, d, bar], i) => {
  const y = 392 + i * 76;
  panel(s10, 740, y, 458, 66, '#17294d', C.darkRule, 8);
  rect(s10, 740, y, 5, 66, bar);
  text(s10, h, 756, y + 8, 432, 22, 13.2, C.white, true);
  text(s10, d, 756, y + 32, 432, 26, 11.2, C.cool);
});

foot(s10, '用法：三块治理组件互相独立，可任意拆出单个组件复用到安全、管理或科研方法页。');

// =========================================================================
// P11: Topology & Roadmap Template 6 — 1+N Multi-Agent + 3-Horizon Roadmap
// =========================================================================
const s11 = pres.slides.add();
styleSlide(s11, {
  slideNum: 14,
  total: TOTAL,
  section: 'TOPOLOGY & PLAN',
  title: '拓扑与规划模板六：1+N 多智能体协同拓扑与路线图',
  sub: '上区为“主编排智能体 → 协议总线 → 多领域子智能体与装备/求解节点”拓扑；下区为三阶段演进路线图',
  footerLeft: FOOTER_LEFT,
  logoLight,
});

// Top: 1 + N Multi-Agent + Equipment Orchestration Topology
panel(s11, 64, 196, 1152, 232, C.pale, C.rule, 12);
rect(s11, 64, 196, 1152, 4, C.blue);
badge(s11, 82, 208, 240, 22, '模板 I · 1+N 多智能体与装备协同拓扑', C.navy, C.white, 11);

// Left Hub: Master Orchestrator
panel(s11, 82, 246, 224, 164, C.navy, 'none', 12);
iconTile(s11, loadIcon('brain-circuit', C.cyan), 174, 264, 40, C.darkCard, C.darkRule, 10);
text(s11, '主编排智能体', 92, 314, 204, 24, 15.5, C.white, true, 'center');
text(s11, '意图拆解 · 任务路由\n只编排不替求解器猜数', 92, 342, 204, 48, 11.4, C.cool, false, 'center', { lineSpacing: 1.22 });

text(s11, '→', 308, 314, 26, 28, 22, C.blue, true, 'center', { verticalAlignment: 'middle' });

// Middle Bus: MCP / Protocol Bus
panel(s11, 336, 246, 120, 164, C.blue, 'none', 12);
drawSvg(s11, loadIcon('plug', C.white), 378, 272, 36, 36, 'mcp');
text(s11, 'MCP\n协议总线', 344, 318, 104, 44, 14, C.white, true, 'center', { lineSpacing: 1.15 });
text(s11, '统一工具契约', 344, 372, 104, 20, 10.5, C.cool, false, 'center');

text(s11, '→', 458, 314, 26, 28, 22, C.blue, true, 'center', { verticalAlignment: 'middle' });

// Right Grid: 4 Domain Sub-Agents / Equipment Nodes (2x2)
[
  ['空天飞行器设计节点', '驱动三维建模与气动物理场求解', 'jet-fighter', C.blue],
  ['卫星星座与在轨监测', '多源遥测异常感知与健康值班', 'satellite', C.navy],
  ['海陆平台与态势感知', '多域协同规划与雷达目标推演', 'radar-sweep', C.success],
  ['物理 AI 与优化求解器', '确定性方程求解与多目标优化', 'atom', C.blue],
].forEach(([h, d, ic, bar], i) => {
  const col = i % 2;
  const row = Math.floor(i / 2);
  const x = 488 + col * 360;
  const y = 246 + row * 86;
  panel(s11, x, y, 346, 76, C.white, C.rule, 10);
  rect(s11, x, y, 5, 76, bar);
  iconTile(s11, loadIcon(ic, bar), x + 16, y + 20, 36, C.pale, C.rule, 8);
  text(s11, h, x + 62, y + 12, 272, 22, 13.5, C.navy, true);
  text(s11, d, x + 62, y + 38, 272, 24, 11.4, C.muted);
});

// Bottom: 3-Horizon Roadmap
badge(s11, 64, 442, 200, 22, '模板 J · 三阶段推进路线图', C.blue, C.white, 11);
[
  ['近期 1–2 个月 · 先理顺', '夯实底座与权威数据源', '• 定清主账本与统一编号\n• 补齐高频模板与标准口径', C.pale, C.navy, C.muted, C.rule, C.navy, C.white],
  ['中期 3–6 个月 · 再用顺', '跑进日常并规模复用', '• 核心业务闭环全员顺手用\n• 更多专业求解器接入总线', C.blue, C.white, C.cool, 'none', C.cyan, C.navy],
  ['远期 6–12 个月 · 往深走', '沉淀资产与范式跃迁', '• 夜间批量仿真与经验反哺\n• 形成团队不断档长久资产', C.navy, C.white, C.cool, 'none', C.cyan, C.navy],
].forEach(([tag, h, b, bg, fg, subFg, bd, tBg, tFg], i) => {
  const x = 64 + i * 392;
  panel(s11, x, 470, 368, 160, bg, bd, 12);
  badge(s11, x + 18, 484, 166, 24, tag, tBg, tFg, 11);
  text(s11, h, x + 18, 516, 332, 24, 16, fg, true);
  text(s11, b, x + 18, 548, 332, 68, 12.2, subFg, false, 'left', { lineSpacing: 1.24, spacingAfter: 6 });
});

foot(s11, '说明：全部 10 套流程/架构/治理/拓扑模板均可整块复制改字，图标可随时从 P02–P08 替换。');

const outPptx = path.join(outDir, 'IDRL-离线图标与流程示意图库.pptx');
const slideCount = await finalizeAndSave(outPptx);
console.log(`Generated offline PPTX asset library: ${outPptx} (${slideCount} slides)`);

// =========================================================================
// Generate Single-File Offline HTML Icon Picker (Zero CDN / Zero Network)
// =========================================================================
const embeddedItems = catalog.items.map((item) => {
  const abs = path.join(ASSETS_DIR, item.file);
  const svg = fsSync.readFileSync(abs, 'utf8').replaceAll('\r\n', '\n');
  return { ...item, svg };
});

const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>IDRL 离线图标与 Logo 速查器（187 枚矢量断网可用）</title>
<style>
  :root { --navy:${C.navy}; --blue:${C.blue}; --cyan:${C.cyan}; --bg:${C.bg}; --ink:${C.ink}; --muted:${C.muted}; --rule:${C.rule}; }
  * { box-sizing: border-box; }
  body { margin:0; font-family: "Microsoft YaHei", "PingFang SC", system-ui, sans-serif; background:var(--bg); color:var(--ink); }
  header { background:var(--navy); color:#fff; padding:18px 28px; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:14px; }
  header h1 { margin:0; font-size:20px; letter-spacing:.3px; }
  header p { margin:4px 0 0; font-size:12.5px; color:${C.cool}; }
  .toolbar { position:sticky; top:0; z-index:10; background:#fff; border-bottom:1px solid var(--rule); padding:12px 28px; display:flex; flex-wrap:wrap; align-items:center; gap:12px; }
  .search { flex:1; min-width:240px; padding:9px 14px; border:1px solid #b9c7da; border-radius:8px; font-size:14px; outline:none; }
  .search:focus { border-color:var(--blue); box-shadow:0 0 0 3px rgba(35,109,185,.14); }
  .cats { display:flex; flex-wrap:wrap; gap:6px; }
  .cat-btn { border:1px solid var(--rule); background:var(--bg); color:var(--ink); padding:6px 12px; border-radius:999px; font-size:12.5px; cursor:pointer; }
  .cat-btn.active { background:var(--navy); color:#fff; border-color:var(--navy); font-weight:700; }
  .swatches { display:flex; align-items:center; gap:7px; padding-left:8px; border-left:1px solid var(--rule); }
  .swatch { width:24px; height:24px; border-radius:50%; border:2px solid #cbd5e1; cursor:pointer; }
  .swatch.active { transform:scale(1.16); border-color:${C.ink}; box-shadow:0 0 0 2px #fff inset; }
  main { padding:20px 28px 40px; }
  .meta { font-size:12.5px; color:var(--muted); margin-bottom:14px; display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px; }
  .grid { display:grid; grid-template-columns:repeat(auto-fill, minmax(168px, 1fr)); gap:12px; }
  .card { background:#fff; border:1px solid var(--rule); border-radius:10px; padding:14px 10px 10px; display:flex; flex-direction:column; align-items:center; gap:6px; transition:transform .12s, box-shadow .12s; }
  .card:hover { transform:translateY(-2px); box-shadow:0 6px 18px rgba(32,54,99,.08); border-color:var(--blue); }
  .preview { width:72px; height:72px; border-radius:10px; display:flex; align-items:center; justify-content:center; background:var(--bg); }
  .preview.dark { background:var(--navy); }
  .preview svg { width:44px; height:44px; }
  .name { font-size:13px; font-weight:700; text-align:center; }
  .id { font-size:10.5px; color:var(--muted); font-family:Consolas, monospace; }
  .actions { display:flex; gap:5px; width:100%; margin-top:4px; }
  .btn { flex:1; border:1px solid var(--rule); background:var(--bg); color:var(--navy); font-size:11px; padding:5px 4px; border-radius:6px; cursor:pointer; font-weight:600; }
  .btn:hover { background:var(--blue); color:#fff; border-color:var(--blue); }
  .toast { position:fixed; bottom:20px; right:20px; background:var(--navy); color:#fff; padding:10px 16px; border-radius:8px; font-size:13px; opacity:0; pointer-events:none; transition:opacity .2s; box-shadow:0 8px 24px rgba(0,0,0,.2); }
  .toast.show { opacity:1; }
</style>
</head>
<body>
<header>
  <div>
    <h1>IDRL 离线图标与生态 Logo 速查器</h1>
    <p>100% 单文件零联网 · 含空天/海陆装备、前沿 AI/芯片/量子、物理场/数学、通信能源、架构办公与 25 枚生态 Logo · 导出 SVG/PNG 直接拖入 PowerPoint</p>
  </div>
  <div style="font-size:12px;color:${C.navyOnDark}">PowerPoint 技巧：拖入 SVG 后右键「转换为形状」即可自由改色</div>
</header>

<div class="toolbar">
  <input id="q" class="search" type="search" placeholder="输入中英文检索：如 战斗机、量子、芯片、气动、风洞、AR、5G、雷达、太阳翼、deepseek..." />
  <div id="cats" class="cats"></div>
  <div class="swatches" title="一键切换 IDRL 品牌色">
    <span style="font-size:12px;color:var(--muted)">配色</span>
    <button class="swatch active" data-color="${C.navy}" data-dark="0" style="background:${C.navy}" title="IDRL 深蓝 ${C.navy}"></button>
    <button class="swatch" data-color="${C.blue}" data-dark="0" style="background:${C.blue}" title="IDRL 主蓝 ${C.blue}"></button>
    <button class="swatch" data-color="${C.cyan}" data-dark="1" style="background:${C.cyan}" title="IDRL 青蓝(深底) ${C.cyan}"></button>
    <button class="swatch" data-color="${C.success}" data-dark="0" style="background:${C.success}" title="成功绿 ${C.success}"></button>
    <button class="swatch" data-color="${C.danger}" data-dark="0" style="background:${C.danger}" title="警示红 ${C.danger}"></button>
    <button class="swatch" data-color="${C.white}" data-dark="1" style="background:${C.white}" title="纯白(深底) ${C.white}"></button>
  </div>
</div>

<main>
  <div class="meta">
    <span id="count"></span>
    <span>许可证：MIT / ISC / Apache-2.0 / CC0 / CC-BY-3.0（Game-Icons）</span>
  </div>
  <div id="grid" class="grid"></div>
</main>
<div id="toast" class="toast"></div>

<script>
const DATA = ${JSON.stringify({ categories: catalog.categories, items: embeddedItems })};
let activeCat = 'all';
let activeColor = '${C.navy}';
let darkPreview = false;

const toastEl = document.getElementById('toast');
let toastTimer;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 1800);
}

function colorize(svg, color) {
  return svg.includes('currentColor') ? svg.replaceAll('currentColor', color) : svg;
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function downloadSvg(item) {
  const svg = colorize(item.svg, activeColor);
  downloadBlob(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }), item.id + '.svg');
  showToast('已下载 SVG：' + item.id + '.svg');
}

function downloadPng(item) {
  const svg = colorize(item.svg, activeColor).replace(/width="64"/, 'width="512"').replace(/height="64"/, 'height="512"');
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, 512, 512);
    c.toBlob((pngBlob) => {
      downloadBlob(pngBlob, item.id + '.png');
      showToast('已导出 512px 透明 PNG：' + item.id + '.png');
      URL.revokeObjectURL(url);
    }, 'image/png');
  };
  img.src = url;
}

function copySvg(item) {
  const svg = colorize(item.svg, activeColor);
  navigator.clipboard.writeText(svg).then(() => showToast('已复制 SVG 代码：' + item.name));
}

function renderCats() {
  const wrap = document.getElementById('cats');
  const all = [{ id: 'all', label: '全部 (' + DATA.items.length + ')' }, ...DATA.categories.map(c => ({
    id: c.id,
    label: c.label + ' (' + DATA.items.filter(x => x.category === c.id).length + ')'
  }))];
  wrap.innerHTML = '';
  all.forEach(c => {
    const b = document.createElement('button');
    b.className = 'cat-btn' + (c.id === activeCat ? ' active' : '');
    b.textContent = c.label;
    b.onclick = () => { activeCat = c.id; renderCats(); renderGrid(); };
    wrap.appendChild(b);
  });
}

function renderGrid() {
  const kw = document.getElementById('q').value.trim().toLowerCase();
  const filtered = DATA.items.filter(it => {
    if (activeCat !== 'all' && it.category !== activeCat) return false;
    if (!kw) return true;
    return (it.name + ' ' + it.id + ' ' + it.keywords).toLowerCase().includes(kw);
  });
  document.getElementById('count').textContent = '当前显示 ' + filtered.length + ' / ' + DATA.items.length + ' 枚离线图标';
  const grid = document.getElementById('grid');
  grid.innerHTML = '';
  filtered.forEach(it => {
    const card = document.createElement('div');
    card.className = 'card';
    const prev = document.createElement('div');
    prev.className = 'preview' + (darkPreview ? ' dark' : '');
    prev.innerHTML = colorize(it.svg, activeColor);
    const nm = document.createElement('div'); nm.className = 'name'; nm.textContent = it.name;
    const id = document.createElement('div'); id.className = 'id'; id.textContent = it.id;
    const acts = document.createElement('div'); acts.className = 'actions';
    const b1 = document.createElement('button'); b1.className = 'btn'; b1.textContent = 'SVG'; b1.onclick = () => downloadSvg(it);
    const b2 = document.createElement('button'); b2.className = 'btn'; b2.textContent = 'PNG'; b2.onclick = () => downloadPng(it);
    const b3 = document.createElement('button'); b3.className = 'btn'; b3.textContent = '复制'; b3.onclick = () => copySvg(it);
    acts.append(b1, b2, b3);
    card.append(prev, nm, id, acts);
    grid.appendChild(card);
  });
}

document.getElementById('q').addEventListener('input', renderGrid);
document.querySelectorAll('.swatch').forEach(sw => {
  sw.onclick = () => {
    document.querySelectorAll('.swatch').forEach(x => x.classList.remove('active'));
    sw.classList.add('active');
    activeColor = sw.dataset.color;
    darkPreview = sw.dataset.dark === '1';
    renderGrid();
  };
});

renderCats();
renderGrid();
</script>
</body>
</html>`;

const outHtml = path.join(outDir, 'IDRL-离线图标速查器.html');
await fs.writeFile(outHtml, html, 'utf8');
console.log(`Generated offline HTML icon picker: ${outHtml} (${Math.round(Buffer.byteLength(html) / 1024)} KB)`);
process.exit(0);
