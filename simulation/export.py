"""从编解码穷举实验生成三张 CSV 表和双错位置图。"""

import csv
from dataclasses import astuple
from itertools import combinations
from pathlib import Path

from simulation.codec import N, decode, flip
from simulation.experiment import codebook, summarize, syndrome_table, trials


def double_errors(book: dict[str, str]) -> dict[tuple[int, int], int]:
    """每对出错位须覆盖所有消息，且指定同一个误纠位置。"""
    observed = {pair: {} for pair in combinations(range(1, N + 1), 2)}
    for message, pair, _, result in trials(book, 2):
        k = result.position
        if k is None or k in pair or result.message == message:
            raise ValueError(f"双错 {pair} 在消息 {message} 上未产生预期的误纠")
        observed[pair][message] = k

    positions = {}
    for pair, by_message in observed.items():
        if by_message.keys() != book.keys() or len(set(by_message.values())) != 1:
            raise ValueError(f"双错 {pair} 的样本不全或翻转位置不一致")
        positions[pair] = next(iter(by_message.values()))
    return positions


def matrix_svg(book: dict[str, str]) -> str:
    """行列给出真实的两个出错位置，数字为译码器误翻的位置。"""
    positions = double_errors(book)
    example = (1, 2)
    sent = book["1000"]
    received = flip(sent, *example)
    result = decode(received)
    cells = []
    for i in range(1, N + 1):
        center = 130 + 56 * (i - 1)
        cells.append(f'<text x="{center}" y="134">{i}</text>')
        cells.append(f'<text x="76" y="{center + 55}">{i}</text>')
        for j in range(1, N + 1):
            if i == j:
                continue
            pair = tuple(sorted((i, j)))
            bg, ink = ("#984311", "white") if pair == example else ("#E4F0F4", "#153B52")
            x, y = 130 + 56 * (j - 1), center + 47
            cells.append(
                f'<rect x="{x-26}" y="{y-26}" width="52" height="52" rx="4" fill="{bg}"/>'
                f'<text id="pair-{i}-{j}" x="{x}" y="{y+9}" font-size="26" '
                f'fill="{ink}">{positions[pair]}</text>'
            )
    grid = "\n".join(cells)
    return f"""<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="612"
    viewBox="0 0 1000 612" role="img" aria-labelledby="title desc"
    font-family="Arial, Microsoft YaHei, PingFang SC, Noto Sans CJK SC, sans-serif"
    font-size="20" fill="#16354A">
<title id="title">两位出错时，单错译码器会误翻哪一位？</title>
<desc id="desc">行、列分别对应两个出错位置。第 1、2 位出错时会误翻第 {result.position} 位。</desc>
<rect width="1000" height="612" fill="white"/>
<text x="44" y="49" font-size="31" font-weight="bold">两位出错时，单错译码器会误翻哪一位？</text>
<text x="44" y="86">行、列表示实际出错的两个位置，交叉处的数字表示译码器按校验子翻转的位置。</text>
<g text-anchor="middle" font-weight="bold" fill="#416578">
<text x="76" y="134" font-size="18">i / j</text>
{grid}
</g>
<path d="M536 126V543" stroke="#BCD1DA" stroke-width="2"/>
<g transform="translate(578 0)">
<text y="155" fill="#984311" font-size="25" font-weight="bold">第 1、2 位出错，误翻第 {result.position} 位</text>
<g font-size="21">
<text y="217">发送码字</text>
<text y="266">接收向量</text>
<text y="315">校验子</text>
<text y="364">纠正后码字</text>
</g>
<g font-family="Consolas, Courier New, monospace" font-size="26" letter-spacing="5">
<text x="158" y="217">{sent}</text>
<text x="158" y="266">{received}</text>
<text x="158" y="315" fill="#984311">{result.syndrome}</text>
<text x="158" y="364">{result.corrected}</text>
</g>
<path d="M0 397H370" stroke="#BCD1DA" stroke-width="2"/>
<text y="448">每对出错位置均测试了 {len(book)} 条消息。</text>
<text y="485">只要出错位置相同，译码器就会</text>
<text y="522">翻转同一个原本正确的位。</text>
</g>
<text x="44" y="586" font-size="18" fill="#416578">对称的两格代表同一对出错位置。共 {len(positions)} 对，合计 {len(book)*len(positions)} 组双错传输。</text>
</svg>
"""


def write_table(path: Path, fields, rows) -> None:
    with path.open("w", encoding="utf-8", newline="") as stream:
        writer = csv.writer(stream, lineterminator="\n")
        writer.writerow(fields)
        writer.writerows(rows)


def export(root: Path) -> None:
    tables, figures = root / "tables", root / "figures"
    tables.mkdir(parents=True, exist_ok=True)
    figures.mkdir(parents=True, exist_ok=True)
    book = codebook()
    write_table(tables / "codewords.csv", ("message", "codeword"), book.items())
    write_table(tables / "syndromes.csv", ("position", "syndrome"), syndrome_table().items())
    write_table(
        tables / "transmissions.csv",
        ("weight", "cases", "detected", "recovered", "miscorrected", "undetected"),
        ((w, *astuple(summarize(book, w))) for w in range(3)),
    )
    (figures / "double_errors.svg").write_text(matrix_svg(book), encoding="utf-8", newline="\n")


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1] / "results"
    export(root)
    print(f"三张统计表和双错位置图已写入 {root}")
