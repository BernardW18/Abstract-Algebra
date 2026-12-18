"""用一次 XeLaTeX 编译测量公式，生成 Office 可用的路径 SVG 和透明 PNG。"""

import json
from pathlib import Path
import re
import subprocess
import sys
import xml.etree.ElementTree as ET

import fitz


# PDF 坐标用 bp，TeX 日志中 \wd、\ht、\dp 的单位为 pt。
# picture 中左下角起算的 (4, 22) 对应 PDF 左上角起算的 (4, 34)。
PREAMBLE = r"""\documentclass{article}
\usepackage[paperwidth=620bp,paperheight=56bp,margin=0bp]{geometry}
\usepackage{amsmath,amssymb,lmodern,xcolor}
\pagestyle{empty}
\setlength{\parindent}{0pt}
\setlength{\unitlength}{1bp}
\newsavebox{\eqbox}
\newcommand{\eqpage}[2]{%
  \noindent\begin{picture}(620,56)%
  \put(4,22){\color[HTML]{#1}\fontsize{12bp}{14bp}\selectfont
    \sbox{\eqbox}{$\displaystyle #2$}%
    \typeout{EQBOX \the\wd\eqbox,\the\ht\eqbox,\the\dp\eqbox}%
    \usebox{\eqbox}}%
  \end{picture}\clearpage}
\begin{document}
"""


def vector(page):
    """展开字形引用，保留每个路径的位置变换，避免 Office 依赖字体或外部引用。"""
    ns = "{http://www.w3.org/2000/svg}"
    href = "{http://www.w3.org/1999/xlink}href"
    ET.register_namespace("", ns[1:-1])
    root = ET.fromstring(page.get_svg_image(text_as_path=True))
    defs = root.find(ns + "defs")
    if defs is not None:
        glyphs = {g.get("id"): g.get("d") for g in defs.iter(ns + "path")}
        for el in root.iter(ns + "use"):
            if "x" in el.attrib or "y" in el.attrib:
                raise ValueError("字形坐标不是预期的矩阵变换")
            ref = el.attrib.pop(href).removeprefix("#")
            el.tag = ns + "path"
            el.attrib.pop("data-text", None)
            el.set("d", glyphs[ref])
        root.remove(defs)
    for el in root.iter():
        el.attrib.pop("clip-path", None)
        if el.tag not in (ns + "svg", ns + "g", ns + "path"):
            raise ValueError(f"SVG 包含未展开的元素 {el.tag}")
    svg = ET.tostring(root, encoding="unicode")
    if "url(" in svg or "<path " not in svg:
        raise ValueError("SVG 未完全转换成独立路径")
    return svg


def render(folder):
    requests = json.loads((folder / "formulas.json").read_text(encoding="utf-8"))
    lines = [PREAMBLE]
    for key, item in requests.items():
        tex, color = item["tex"], item["color"]
        if not re.fullmatch("[0-9a-f]{24}", key) or not re.fullmatch("[0-9A-F]{6}", color):
            raise ValueError(f"无效的公式编号或颜色 {key} {color}")
        lines.append(rf"\eqpage{{{color}}}{{{tex}}}")
    lines.append(r"\end{document}")
    (folder / "eq.tex").write_text("\n".join(lines), encoding="utf-8")
    proc = subprocess.run(
        ["xelatex", "-no-shell-escape", "-halt-on-error", "-interaction=nonstopmode", "eq.tex"],
        cwd=folder, capture_output=True, text=True, timeout=90,
    )
    if proc.returncode:
        raise RuntimeError(proc.stdout[-2200:] + proc.stderr[-1200:])
    log = (folder / "eq.log").read_text(encoding="utf-8")
    if missing := re.search(r"Missing character:.*", log):
        raise ValueError(missing.group())
    sizes = re.findall(r"EQBOX ([.\d]+)pt,([.\d]+)pt,([.\d]+)pt", log)
    metrics = {}
    with fitz.open(folder / "eq.pdf") as doc:
        if not len(sizes) == len(doc) == len(requests):
            raise ValueError("公式数量、TeX 测量记录和 PDF 页数不一致")
        for page, (key, item), dims in zip(doc, requests.items(), sizes, strict=True):
            w, h, d = (float(pt) * 72 / 72.27 for pt in dims)
            # 某些字形（如 \Rightarrow）墨迹超出 TeX 盒。触边时对称扩边，保持字宽和基线位置。
            for pad in (1.15, 2.30, 3.45):
                box = fitz.Rect(4 - pad, 34 - h - pad, 4 + w + pad, 34 + d + pad)
                if not page.mediabox.contains(box):
                    raise ValueError(f"公式超过 TeX 画布 {item['tex']}")
                page.set_cropbox(box)
                pix = page.get_pixmap(matrix=fitz.Matrix(16, 16), alpha=True)
                if pix.n != 4 or not pix.alpha:
                    raise ValueError(f"PNG 缺少透明通道 {item['tex']}")
                alpha, stride = pix.samples[3::4], pix.width
                if not any(alpha[:stride] + alpha[-stride:] + alpha[::stride] + alpha[stride-1::stride]):
                    break
            else:
                raise ValueError(f"公式扩边后仍有墨迹触边 {item['tex']}")
            (folder / f"{key}.svg").write_text(vector(page), encoding="utf-8")
            pix.save(folder / f"{key}.png")
            metrics[key] = dict(**item, em=12, advance=w, baseline=h + pad,
                                pad=pad, width=page.rect.width, height=page.rect.height)
    (folder / "metrics.json").write_text(
        json.dumps(metrics, ensure_ascii=False, indent=2), encoding="utf-8"
    )


if __name__ == "__main__":
    render(Path(sys.argv[1]))
