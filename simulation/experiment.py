"""穷举二元 [7,4,3] 循环码的消息与错误模式。"""

from dataclasses import dataclass
from itertools import combinations, product

from simulation.codec import K, N, decode, encode, flip, rotate_right, syndrome


def codebook() -> dict[str, str]:
    """按系数串字典序列出消息及其码字，保留前导零。"""
    messages = map("".join, product("01", repeat=K))
    return {m: encode(m) for m in messages}


def syndrome_table() -> dict[int | None, str]:
    """无错用 None 表示，其余键是从 1 开始的单错位置。"""
    zero = "0" * N
    table = {None: syndrome(zero)}
    for p in range(1, N + 1):
        table[p] = syndrome(flip(zero, p))
    return table


def distances(book: dict[str, str]) -> list[int]:
    """每一对不同消息只比较一次，直接数两个码字的相异位。"""
    return [sum(x != y for x, y in zip(a, b, strict=True))
            for a, b in combinations(book.values(), 2)]


def trials(book: dict[str, str], weight: int):
    """同一接收向量可能来自不同传输，每种消息和翻转位置组合各算一次。"""
    for message, sent in book.items():
        for errors in combinations(range(1, N + 1), weight):
            received = flip(sent, *errors)
            yield message, errors, received, decode(received)


@dataclass
class Counts:
    cases: int = 0
    detected: int = 0
    recovered: int = 0
    miscorrected: int = 0
    undetected: int = 0


def summarize(book: dict[str, str], weight: int) -> Counts:
    counts = Counts()
    for message, errors, received, result in trials(book, weight):
        counts.cases += 1
        if result.syndrome != "000":
            counts.detected += 1
        elif errors:
            counts.undetected += 1
        if result.message == message:
            counts.recovered += 1
        elif result.corrected != received:
            counts.miscorrected += 1
    return counts


if __name__ == "__main__":
    book = codebook()
    words = set(book.values())
    closed = all(rotate_right(word) in words for word in words)
    pairs = distances(book)
    print(f"消息 {len(book)} 条，不同码字 {len(words)} 个，循环右移封闭：{closed}")
    print(f"比较 {len(pairs)} 对码字，最小汉明距离为 {min(pairs)}")
    print("翻转位数  用例  非零校验子  恢复原消息  误纠  漏检")
    total = 0
    for weight in (0, 1, 2):
        row = summarize(book, weight)
        total += row.cases
        print(f"{weight:>8}  {row.cases:>4}  {row.detected:>10}  "
              f"{row.recovered:>10}  {row.miscorrected:>4}  {row.undetected:>4}")
    print(f"共 {total} 组传输")
