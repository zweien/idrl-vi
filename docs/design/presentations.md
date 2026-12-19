# IDRL 演示系统

## 选用模板

| 场合 | 可编辑文件 | 页面和讲解提纲 |
| --- | --- | --- |
| 组会、学术交流、论文评审 | [科研学术汇报 v6](../../output/research-template/idrl-research-template-v6.pptx) | [16 页画廊](../../output/research-template/index.html) · [讲解提纲](../../output/research-template/notes.md) |
| 阶段总结、项目评审、成果展示 | [综合工作汇报 v1](../../output/work-template/idrl-work-template-v1.pptx) | [14 页画廊](../../output/work-template/index.html) · [讲解提纲](../../output/work-template/notes.md) |

学术汇报先提出可检验的假设，再用实验解释证据和适用边界。工作汇报用一个具体案例串联任务交接和实验复核，最后列出需要决定的事项。两套模板可以按页复用。复制后要校对页眉章节、页码、总页数和备注。数字均为示例，替换数据时同时更新图表旁的差值文字。

## 共享版式

以 1280 × 720 px 画布为准。左右各留 64 px。浅页用彩色横向字标，藏蓝底用反色字标，封面和章节页可叠加 13% 透明度水印。正文保留浅色背景，深色面板用于核心机制、对照或关键结论。状态必须配文字。

| 元素 | 位置及用法 |
| --- | --- |
| 身份与章节 | 左上角 (64, 30) 放 148 × 45 px 等比字标，右侧章节标签右对齐，分隔线 y=94 |
| 标题及导语 | 从 y=110 和 y=160 起排。标题 34 px，导语 16.5 px。正文页在 PowerPoint 共用“IDRL 正文”版式 |
| 正文 | y=196–636，双栏各 564 px，中缝 24 px。表格和图表用原生对象，流程图按步骤拆为可编辑形状 |
| 结论和页脚 | y=642 起留一行给结论、来源或局限。y=680 放团队与汇报类型，右侧页码为 NN / TOTAL |

PPT 使用微软雅黑，未嵌入字体。两套绘图工具的文字函数按 96 dpi 设计，1 px 等于 0.75 pt，写入时四舍五入至半磅。34 px 标题对应 25.5 pt。完整规则见 [Skill 视觉规范](../../skills/idrl-deck-craft/references/visual-system.md)。公式为可编辑文本。PDF 供看版，修改请使用 PPTX。

## 图形资产

从[离线速查器](../../skills/idrl-deck-craft/assets/packs/IDRL-离线图标速查器.html)检索 162 个专业图标和 25 个第三方标志，或从[图标与流程示意图库](../../skills/idrl-deck-craft/assets/packs/IDRL-离线图标与流程示意图库.pptx)复制原生流程与架构图。投影时优先选用对比清楚的颜色，青蓝适合深底。发布前查看[逐项来源与许可](../../skills/idrl-deck-craft/assets/icons-index.json)及[授权说明](../../skills/idrl-deck-craft/LICENSE)，保留适用的署名和商标信息。

## 维护与离线分发

仓库内 [idrl-deck-craft](../../skills/idrl-deck-craft/SKILL.md) 从独立仓库提交 `4b3a78329f227e937ba666fd22b6cbd56806e775` 引入。VI 仓库维护演示规范、绘图代码、索引和图形原件，单独安装的 Skill 使用随包快照。无需访问个人技能目录。

1. 在 [品牌 token](../../assets/brand/tokens.json) 修改公共数值。若标志变化，先重建品牌资产。运行 `npm run deck:sync`，单向更新仓库内 Skill 的 token 和两版字标。
2. 图标原件放入 Skill 的 `assets/icons/` 或 `assets/logos/`，同步更新索引及图册布局。图标或配色变化后运行 `node skills/idrl-deck-craft/scripts/build_offline_pack.mjs` 重建离线素材包。检查水印及空白模板是否也涉及本次变更。
3. 按[构建说明](asset-build.md)重新生成受影响的模板。检查每页、媒体、备注和数据，更新[资产索引](../../assets/brand/reuse-manifest.json)。保持科研、综合、品牌和 UI 版本相互独立。
4. 运行 `npm run deck:pack`。全仓检查通过后输出 `output/deck-kit/idrl-deck-kit.zip`，包含 Skill、图形资产、当期两套 PPTX、PDF、说明与提纲。解压后可单独复制技能目录。制作环境见[离线依赖说明](../../skills/idrl-deck-craft/DEPENDENCIES.md)。分发包不包含 Python、Office 或字体安装程序。

## 本次验证

在 PowerPoint 16.0 中用临时副本修改两套模板全部 8 张表格的首末单元格，调整科研版 3 张图表的尺寸与系列名称，保存后重开并核实单元格和系列名称。30 页已逐页查看渲染结果。未在其他演示软件中验证。工作汇报第 9 页预留真实截图或录屏位置，未嵌入媒体。
