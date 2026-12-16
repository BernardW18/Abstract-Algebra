"""从项目仿真结果重建第四章的两张表和矢量图。"""

import csv
import os
import subprocess
from collections import Counter
from itertools import combinations
from pathlib import Path
from xml.etree import ElementTree

HERE = Path(__file__).resolve().parent
RESULTS = HERE.parents[1] / "results"
OUTPUT = HERE / "generated"


def read_rows(name):
    with (RESULTS / "tables" / name).open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def tabular(name, header, rows):
    columns = "c" * len(header)
    lines = [r"\begin{tabular*}{.94\linewidth}{@{\extracolsep{\fill}}" + columns + r"@{}}",
             r"\toprule", " & ".join(header) + r" \\", r"\midrule"]
    lines.extend(" & ".join(map(str, row)) + r" \\" for row in rows)
    lines.extend([r"\bottomrule", r"\end{tabular*}"])
    (OUTPUT / name).write_text("\n".join(lines) + "\n", encoding="utf-8")


def main():
    OUTPUT.mkdir(exist_ok=True)
    words = [row["codeword"] for row in read_rows("codewords.csv")]
    weights = Counter(w.count("1") for w in words if "1" in w)
    distances = Counter(sum(x != y for x, y in zip(a, b, strict=True))
                        for a, b in combinations(words, 2))
    tabular("distances.tex", ["$d$", "重量为 $d$ 的非零码字数", "距离为 $d$ 的码字对数"],
            [(d, weights[d], distances[d]) for d in sorted(distances)])
    fields = ("weight", "cases", "detected", "recovered", "miscorrected", "undetected")
    tabular("transmissions.tex", ["翻转位数", "传输次数", "非零校验子", "恢复原消息", "误纠", "漏检"],
            [[int(row[k]) for k in fields] for row in read_rows("transmissions.csv")])

    # 用单错校验子逐格核对原图，再将图片转为 XeLaTeX 可插入的矢量 PDF。
    svg = RESULTS / "figures" / "double_errors.svg"
    matrix = ElementTree.parse(svg)
    h = {int(r["position"]): int(r["syndrome"], 2)
         for r in read_rows("syndromes.csv") if r["position"]}
    for i, j in combinations(range(1, 8), 2):
        for a, b in ((i, j), (j, i)):
            k = int(matrix.findtext(f".//*[@id='pair-{a}-{b}']"))
            if h[i] ^ h[j] != h[k]:
                raise ValueError(f"图中位置 ({a}, {b}) 与校验子表不符")
    subprocess.run(["rsvg-convert", "--format=pdf1.5", "-o", OUTPUT / "double_errors.pdf", svg],
                   check=True, env={**os.environ, "SOURCE_DATE_EPOCH": "0"})


if __name__ == "__main__":
    main()
