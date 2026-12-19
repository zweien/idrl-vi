/**
 * Minimal runnable example using only idrl-deck-craft's self-contained kit and assets.
 * Run: node examples/sample-impact-slide.mjs <out.pptx>
 */
import path from 'node:path';
import {
  C,
  ICONS,
  openBlankDeck,
  loadBrandBlobs,
  styleSlide,
  kpiCard,
  panel,
  rect,
  badge,
  iconTile,
  text,
  foot,
} from '../scripts/idrl-slide-kit.mjs';

const outPath = process.argv[2] || path.resolve('sample-impact-slide.pptx');
const { pres, finalizeAndSave } = await openBlankDeck();
const { logoLight } = await loadBrandBlobs();

const s = pres.slides.add();
styleSlide(s, {
  slideNum: 1,
  total: 1,
  section: 'IMPACT',
  title: '赋能成效全景：研发提速、管理减负与科研突破',
  sub: '以真实工程遥测与业务流程压缩为依据，一屏直观呈现数字化转型核心收益',
  notes: '示例讲稿：本页用顶部四组核心量化卡片与下方双栏对比，集中呈现管理减负、研发提速与核心科研突破。',
  footerLeft: 'IDRL · 智能设计与鲁棒学习  |  示例演示稿',
  logoLight,
});

// Top 4 KPI cards (w=276, gap=16 -> total 1152)
[
  { tag: '研发交付提速', metric: '2–6 月 → 3–8 天', sub: '小团队快速交付生产版\n高频微迭代 + 自动化测试兜底', bar: C.blue, tagBg: C.blue, iconSvg: ICONS.boltBlue },
  { tag: '重复搬运压缩', metric: '7 合 1 · 11 群收口', sub: '一源多用自动出稿防漏改\n消息收口待办与扫码直连建单', bar: C.success, tagBg: C.success, iconSvg: ICONS.checkGreen },
  { tag: '内网资产增量', metric: '70+ 技能 · 624 算法', sub: '离线插件与知识图谱持续沉淀\n形成团队换届不断档资产', bar: C.cyan, tagBg: C.navy, iconSvg: ICONS.layersBlue },
  { tag: '核心科研成效', metric: '97.6% · 100% · 转化', sub: '多星在轨值班 · 基准求解全优\n核心软件实现公开挂牌转化', dark: true, bar: C.cyan, tagBg: C.cyan, tagFg: C.navy, iconSvg: ICONS.targetCyan },
].forEach((k, i) => kpiCard(s, { ...k, x: 64 + i * 292, y: 196 }));

// Bottom left comparison table
panel(s, 64, 316, 708, 316, C.pale, C.rule, 12);
rect(s, 64, 316, 708, 4, C.blue);
badge(s, 80, 328, 224, 22, '管理、办公与研发 · 前后对比', C.navy, C.white, 11);
panel(s, 78, 356, 680, 28, C.navy, 'none', 6);
text(s, '赋能方面', 88, 356, 114, 28, 11.5, C.white, true, 'left', { verticalAlignment: 'middle' });
text(s, '过去人工模式', 208, 356, 214, 28, 11.5, C.white, true, 'left', { verticalAlignment: 'middle' });
text(s, 'Agent 赋能后实效', 430, 356, 320, 28, 11.5, C.white, true, 'left', { verticalAlignment: 'middle' });

[
  ['01 研发迭代', '外购周期 2–6 月、难二次定制', '3–8 活跃日上线，配套自动化测试护城河'],
  ['02 财务报销', '手核限额、内网手工重敲录入', 'AI 原图读票硬规则核对 + 扫码直连零重录'],
  ['03 办会文档', '手改 7 份文档、逐份找 PDF 贴图', '一源联动 7 类 Word + 专利证明一句话直出'],
  ['04 通知排班', '人工盯多群易漏看、催办靠手问', '多群自动分诊派办 + 每日体检，消息找人'],
  ['05 人力释放', '骨干与兼职行政被填表对账挤压', '机械搬运转交工具链，人聚焦把关与科研'],
].forEach(([dim, before, after], i) => {
  const y = 388 + i * 48;
  panel(s, 78, y, 680, 44, i % 2 === 0 ? C.white : '#f4f7fb', C.rule, 6);
  text(s, dim, 88, y, 114, 44, 12.2, C.navy, true, 'left', { verticalAlignment: 'middle' });
  text(s, before, 208, y, 214, 44, 11.2, C.muted, false, 'left', { verticalAlignment: 'middle' });
  text(s, after, 430, y, 320, 44, 11.4, C.ink, true, 'left', { verticalAlignment: 'middle' });
});

// Bottom right dark research panel
panel(s, 788, 316, 428, 316, C.navy, 'none', 12);
rect(s, 788, 316, 428, 4, C.cyan);
iconTile(s, ICONS.boltCyan, 804, 326, 26, C.darkCard, C.darkRule, 6);
badge(s, 838, 328, 168, 22, '核心科研 · 智能化跃升', C.cyan, C.navy, 11);

[
  ['概念设计与物理场', '自然语言直驱三维建模与确定性气动求解，沉淀教材图谱与部件库', C.cyan],
  ['智能布局与转化', '大模型人机共创多学科三维布局，核心软件实现公开挂牌转化', '#8eb2df'],
  ['算法生态与在轨实战', '统一算法库 + MCP 编排 + 门控复现平台，支撑多星在轨值班', '#67d5a8'],
  ['物理 AI 与规划求解', '多智能体闭环求解偏微分方程基准全优，同步拓展任务规划闭环', '#f0c36d'],
].forEach(([h, d, bar], i) => {
  const y = 360 + i * 66;
  panel(s, 804, y, 396, 58, C.darkCard, C.darkRule, 8);
  rect(s, 804, y, 4, 58, bar);
  text(s, h, 818, y + 6, 372, 18, 12.8, C.white, true);
  text(s, d, 818, y + 26, 372, 28, 11, C.cool, false, 'left', { lineSpacing: 1.18 });
});

foot(s, '整体收益：以极小团队与紧凑算力，实现“交付从月级压缩到天级、搬运大幅减负、科研成果实战转化”。');

const count = await finalizeAndSave(outPath);
console.log(`Generated sample slide deck: ${outPath} (${count} slide)`);
process.exit(0);
