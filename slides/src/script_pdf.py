"""用 XeLaTeX 将 slides/script.md 排成两张 A4 讲稿。"""

from pathlib import Path
import re
import subprocess


ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "build" / "ppt-v2" / "print"
SOURCE = ROOT / "slides" / "script.md"

PREAMBLE = r"""
\documentclass[UTF8,fontset=none,a4paper]{ctexart}
\defaultCJKfontfeatures{}
\setCJKmainfont{FandolSong-Regular.otf}[BoldFont=FandolSong-Bold.otf]
\setCJKsansfont{FandolHei-Regular.otf}[BoldFont=FandolHei-Bold.otf]
\setCJKmonofont{FandolFang-Regular.otf}
\usepackage[margin=16mm]{geometry}
\usepackage{xcolor}
\definecolor{ink}{HTML}{16354A}
\definecolor{accent}{HTML}{924217}
\definecolor{muted}{HTML}{496477}
\pagestyle{empty}
\linespread{1}
\setlength{\parindent}{0pt}
\newcommand{\sheet}[2]{%
  {\sffamily\bfseries\fontsize{16}{20}\selectfont #1\hfill
    \color{muted}\fontsize{11}{13}\selectfont #2\,/\,2\par}
  \vspace{5pt}\hrule height 1pt\vspace{12pt}}
\newcommand{\slide}[3]{%
  {\sffamily\bfseries\fontsize{14}{17}\selectfont
    \textcolor{accent}{#1}\quad #3\hfill #2\par}}
\newcommand{\cue}[1]{%
  {\sffamily\color{accent}\fontsize{11}{15}\selectfont
    \textbf{提示}\enspace #1\par}}
\begin{document}
\color{ink}
\fontsize{12.25}{20.5}\selectfont
"""


def inline(text: str) -> str:
    """讲稿只用行内代码标注二进制串。"""
    text = re.sub(r"`([01]+)`", r"\\mbox{\\texttt{\\textbf{\1}}}", text)
    return re.sub(r"\b([grx])\b", r"$\1$", text)


def render() -> str:
    title, *sections = SOURCE.read_text(encoding="utf-8").split("\n## ")
    if len(sections) != 8:
        raise ValueError("讲稿应包含八个二级标题")
    title = title.splitlines()[0].removeprefix("# ").replace("　", r"\quad ")
    tex = [PREAMBLE]
    for i, section in enumerate(sections, start=1):
        heading, *paragraphs = section.strip().split("\n\n")
        page, time, topic = heading.split("　")
        if page != f"第 {i} 页":
            raise ValueError(f"幻灯片序号不连续，见 {heading}")
        if i in (1, 5):
            tex.append(rf"\sheet{{{title}}}{{{1 if i == 1 else 2}}}")
        else:
            tex.append(r"\vfill")
        tex.extend([
            r"\begin{minipage}{\linewidth}\setlength{\parskip}{5pt}",
            rf"\slide{{{page}}}{{{time}}}{{{topic}}}",
        ])
        for p in paragraphs:
            if p.startswith("> "):
                tex.append(r"\cue{" + inline(p[2:]) + "}")
            else:
                tex.append(inline(p) + r"\par")
        tex.append(r"\end{minipage}\par")
        if i == 4:
            tex.append(r"\newpage")
    return "\n".join([*tex, r"\end{document}"])


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "演讲稿.tex").write_text(render(), encoding="utf-8")
    subprocess.run(
        ["xelatex", "-halt-on-error", "-interaction=nonstopmode", "演讲稿.tex"],
        cwd=OUT, check=True,
    )
    log = (OUT / "演讲稿.log").read_text(encoding="utf-8")
    if any(w in log for w in ("Overfull", "Missing character")) or "(2 pages" not in log:
        raise RuntimeError("检查演讲稿页数、溢出或缺字，见 " + str(OUT / "演讲稿.log"))
    print(OUT / "演讲稿.pdf")


if __name__ == "__main__":
    main()
