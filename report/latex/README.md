# 编译课程报告与验证仿真附件

[main.tex](main.tex) 是完整报告入口。[Markdown 主稿](../报告.md)和 [chapters/](chapters/) 下对应的 TeX 文件同步维护引言、第一至五章和结论。完整稿另含封面、目录、中英文摘要、附录与参考文献，编排依据见[课程模板](../../REQUIREMENTS.md)。

## 一次生成报告与程序包

在 Windows PowerShell 中运行以下命令。

```powershell
wsl.exe -d Ubuntu-24.04 --cd "/mnt/d/Mathmatics/Abstract Algebra" --exec /mnt/d/Mathmatics/.venv/bin/python -B report/build.py
```

在 WSL2 Ubuntu-24.04 中也可以直接运行。

```bash
cd "/mnt/d/Mathmatics/Abstract Algebra"
/mnt/d/Mathmatics/.venv/bin/python -B report/build.py
```

[构建脚本](../build.py)将 PDF 和 `编码仿真程序.zip` 写入 [report/output/](../output/)。在命令末尾加 `--program-only` 可以单独生成并验证程序包。程序包解压后的 `README.txt` 给出独立运行方法，只需要 Python 3.12 标准库。

1. **验证附件**　在临时目录解压程序包，运行编解码示例、穷举实验、导出程序和测试。将三张 CSV 表和一张 SVG 图逐字节对照 [results/](../../results/)。若实验有意变动，先按[仿真说明](../../simulation/README.md)更新正式结果，再核对两份报告中的数字。
2. **生成图表**　[prepare_results.py](prepare_results.py) 从上述结果计算距离分布、排版传输统计，并用校验子核对双错图中的 42 个数字。两张表和转换为 PDF 的矢量图保存在 [generated/](generated/)，下次构建会重新生成。
3. **编译完整稿**　`latexmk` 调用 XeLaTeX 和 Biber 生成 `build/main.pdf` 并处理交叉引用。脚本将编译结果按项目题目命名，复制到输出目录。只在编辑器中编译时，输出目录中的副本不会更新。

## 修改与预览

- **署名**　[main.tex](main.tex) 中的 `\newcommand{\reportauthor}{}` 留空时，封面和 PDF 作者字段均不署名。需要署名时在第二对花括号内填写成员信息。
- **正文与排版**　[cover.tex](cover.tex) 绘制封面，[preamble.tex](preamble.tex) 统一设置字体、数学环境、页眉页脚和书目格式。中英文摘要同在 [abstracts.tex](chapters/abstracts.tex)。
- **文献与附录**　书目来自 [references.bib](../../references/references.bib)，引文页码见[核对表](../../references/README.md)。附录直接引用 [codec.py](../../simulation/codec.py) 的代码行，调整源码后请核对 [appendix.tex](chapters/appendix.tex) 的行号和说明。

在 Windows PowerShell 中打开本项目的 WSL 工作区。

```powershell
code --remote wsl+Ubuntu-24.04 "/mnt/d/Mathmatics/Abstract Algebra"
```

窗口左下角应显示 WSL 的 Ubuntu-24.04。本机已在 Ubuntu 端配置 LaTeX Workshop。以 `Abstract Algebra/` 为根目录打开项目后，保存 TeX 源码时会触发编译，也可按 `Ctrl+Alt+B`。PDF 和 SyncTeX 文件位于本目录的 `build/` 中。

只改动正文、图表源数据不变时，也可在 WSL 中直接预览编译。

```bash
cd "/mnt/d/Mathmatics/Abstract Algebra/report/latex"
latexmk -xelatex -synctex=1 -interaction=nonstopmode -file-line-error -halt-on-error -outdir=build main.tex
```

## 在新的 Ubuntu 24.04 环境复现

本机使用 TeX Live 2023、XeLaTeX、CTeX、Fandol 字体、latexmk 4.83 和 Biber 2.19。书目采用 `biblatex` 的 `gb7714-2015` 样式，SVG 转换使用 `rsvg-convert`。

```bash
sudo apt-get update
sudo apt-get install --no-install-recommends \
  texlive-xetex texlive-lang-chinese texlive-fonts-recommended lmodern \
  latexmk texlive-bibtex-extra biber librsvg2-bin
```

使用 VS Code 时，在 Windows 端安装 WSL 扩展，在远端安装 `James-Yu.latex-workshop`。系统排版工具与 Python 环境分开管理，项目 Python 任务统一使用 `/mnt/d/Mathmatics/.venv/bin/python`。
