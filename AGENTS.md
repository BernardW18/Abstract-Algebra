# 抽象代数课程项目协作说明

## 项目约定

- Python 统一使用 WSL2 Ubuntu-24.04 中的 `/mnt/d/Mathmatics/.venv/bin/python`，工作目录为 `/mnt/d/Mathmatics/Abstract Algebra`。
- 码字、消息、校验子的系数均按低次在前排列。第 1 位对应常数项，生成多项式为 $g=1+x+x^3$。区分检出非零校验子与恢复原消息。
- 保留工作稿中从具体传输问题引出商环、理想和译码的行文顺序。`archive/` 保存本地只读原稿，`submission/` 存放本地提交副本，两者均不随 Git 同步。跨对话所需的说明和结果放在项目的可跟踪目录中。
- [REQUIREMENTS.md](REQUIREMENTS.md)，其中保存了课程题目、提交要求和报告模板原文。[README.md](README.md) 的进度清单和实际文件确认已验收的内容，按 [PLAN.md](PLAN.md) 定位用户本次要求的阶段。计划中的章节安排、拓展、实验规模均为项目组的选择。
- [Markdown 主稿](report/报告.md)与 [LaTeX 完整稿](report/latex/main.tex)同步维护引言、五章正文和结论。目录、中英文摘要、附录和参考文献在完整稿中维护。封面和 PDF 元数据暂不署名，保留可选的 `\reportauthor`。
- 维护仿真时同时读 [simulation/README.md](simulation/README.md)，以程序生成的表核对文中数据。修改报告或程序后按[编译说明](report/latex/README.md)重建 PDF 和程序附件。
- 汇报由一人讲 5 分钟，答辩另计 3 分钟。按[汇报说明](slides/README.md)维护 8 页课件（含未署名封面）、单人讲稿与独立答辩提要。用同一算例讲清思路与尝试，只在末页简短拓展，不添加答疑备用页。
- 第二版课件沿用原页序、时间分配及第 2 页两次点击。改公式时编辑 `slides/src/` 下的 `compose.mjs`（封面）、`first.mjs` 或 `last.mjs`（正文），保留 `String.raw` 与成对的 `$...$`，按[本机重建说明](slides/README.md#本机重建)生成课件。表内公式为独立图形，移动表格时连同公式一起选中。
