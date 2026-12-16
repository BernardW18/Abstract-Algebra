# 有限域上线性码的代数构造——循环码与理想的联系

抽象代数课程项目。通过二元 $[7,4]$ 汉明循环码，说明商环 $\mathbb F_q[x]/(x^n-1)$ 中的理想如何用于编码和纠错。

**[Markdown 主稿](report/报告.md)维护主要内容，[LaTeX 目录](report/latex/)维护完整报告和排版。** 课程要求同时提交研究报告和汇报 PPT，报告须附编码仿真程序。

## 跨对话接续

先读 [课程题目与报告模板原文](REQUIREMENTS.md)，再对照[进度清单](#课程要求与进度)和[分阶段执行方案](PLAN.md)。[协作说明](AGENTS.md)记录环境、位序与工作稿位置。课程规定和项目组拟定的章节安排分别保存。

**当前进度**　阶段一至四已验收。下一步为阶段五，制作汇报 PPT 并联合检查提交材料。数学推导见[主稿](report/报告.md)，实验与图表见[运行说明](simulation/README.md)，引文定位见[文献核对表](references/README.md)。

**阶段四成果**　[完整报告 PDF（18 页）](report/output/有限域上线性码的代数构造——循环码与理想的联系.pdf) · [编码仿真程序 ZIP](report/output/编码仿真程序.zip) · [重建与修改说明](report/latex/README.md)

**署名约定**　封面与 PDF 元数据暂不署名。如需加入成员信息，在 [main.tex](report/latex/main.tex) 中填写 `\reportauthor`。

## 阶段一至三的验收结果

- **理论与手算**　已证明循环码与商环理想的对应、维数公式和 $d_{\min}=3$。报告中的单错、双错例子与程序输出一致。
- **穷举实验**　[16 个码字](results/tables/codewords.csv)对循环右移封闭，120 对码字的最小距离为 3。[校验子表](results/tables/syndromes.csv)覆盖无错和七种单错。
- **译码边界**　[464 组传输统计](results/tables/transmissions.csv)中，16 组无错和 112 组单错均恢复了原消息。336 组双错的校验子均非零，按单错表自动纠正时全部误纠。[双错位置图](results/figures/double_errors.svg)给出每对出错位置对应的误翻位。
- **复现检查**　在指定的 Python 3.12.3 环境完整运行两轮，16 项测试每轮全部通过。三张表和一张图的 SHA-256 值逐一相同。

## 文件放在哪里

| 路径 | 用途 |
| --- | --- |
| [report/报告.md](report/报告.md) | Markdown 主稿，涵盖数学推导、示例、实验和分析 |
| [report/latex/main.tex](report/latex/main.tex) | 完整报告入口，见[编译说明](report/latex/README.md) |
| [report/build.py](report/build.py) | 验证仿真附件、生成排版用图表并将 PDF 和程序包写入 [report/output/](report/output/) |
| [slides/](slides/) | 汇报 PPT 的可编辑源文件及讲稿 |
| [simulation/](simulation/) | 编解码程序、运行说明和 `tests/` 测试用例。见[仿真约定](simulation/README.md) |
| [results/tables/](results/tables/) | 程序生成的校验子表、码字表和实验统计 |
| [results/figures/](results/figures/) | 双错位置图的 SVG 原图，Markdown 直接引用，LaTeX 使用程序转换的矢量 PDF |
| [references/](references/) | 书目信息、引用页码和阅读笔记 |
| `archive/2026-12-13/报告.md` | 仅本地保留的只读原稿，目录日期取自文件最后修改时间 |
| `submission/` | 本地待交文件夹。定稿后集中放入报告、程序和 PPT 的提交副本 |

## 课程要求与进度

- [x] 说明循环移位对应于商环中乘 $x$，给出循环码与理想的双向对应。
- [x] 构造二元 $[7,4]$ 汉明循环码，说明单错校验子能够定位错误。
- [x] 将七位例子的论证推广到一般码长，证明生成多项式的唯一性及维数公式。
- [x] 补全校验子表、译码示例、最小距离证明和双错分析。
- [x] 3.1　实现编解码程序，核验手算例子与单元测试。
- [x] 3.2　完成正式穷举实验，核对码距、循环性和传输统计。
- [x] 3.3　整理实验图表与说明，确认结果可重复生成。
- [x] 4.1–4.3　建立中文数学模板，核实四项文献，同步两份稿件中的理论章节。
- [x] 4.4–4.6　完成实验分析及其余章节，核对中英文摘要、附录、正文引文与程序输出。对全部 128 个七位向量核验三次奇偶检查还原校验子的公式。
- [x] 4.7　逐页核验完整报告。空目录重建的 18 页文字和渲染结果与正式版一致。附件独立解压后通过 16 项测试，所生成的三张表和一张图均与项目结果逐字节一致。
- [ ] 制作汇报 PPT，检查公式、图表和实验数据与报告一致。
- [ ] 在 `submission/` 中逐项检查报告、可运行的仿真程序和汇报 PPT。

## 工作约定

- 项目根目录是 `Abstract Algebra/`。Python 统一使用上级 `Mathmatics/` 的 WSL 虚拟环境，见[运行环境](simulation/README.md#运行环境)。
- 日常修订沿用同一文件名，用 Git 保存版本。原稿仅用于回查。图表从程序重新生成后，在报告和 PPT 中同步更新。
- Git 保留源稿、程序、测试及正文引用的图表。缓存、临时导出和 `submission/` 中的副本由 `.gitignore` 排除。新检出项目时，可在交付前创建空的 `submission/`。
