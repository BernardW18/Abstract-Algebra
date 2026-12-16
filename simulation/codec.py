"""二元 [7,4,3] 汉明循环码。所有系数串的第一个字符都是常数项。"""

from typing import NamedTuple


G = (1, 1, 0, 1)  # g(x) = 1 + x + x³
N, K = 7, 4


def _check(bits: str, width: int) -> None:
    if not isinstance(bits, str) or len(bits) != width or set(bits) - {"0", "1"}:
        raise ValueError(f"输入须为 {width} 位二进制字符串")


def encode(message: str) -> str:
    """计算 m(x)g(x)。每个非零消息位贡献一个移位后的 g。"""
    _check(message, K)
    word = [0] * N
    for i, bit in enumerate(message):
        if bit == "1":
            for j, coefficient in enumerate(G):
                word[i + j] ^= coefficient  # 模二加法
    return "".join(map(str, word))


def divide_by_g(word: str) -> tuple[str, str]:
    """二元多项式长除法，返回四位商和三位余数。"""
    _check(word, N)
    remainder = list(map(int, word))
    quotient = [0] * K
    degree = len(G) - 1
    # 从最高次项向常数项消元。减去 x^i g 与加上它相同。
    for i in reversed(range(K)):
        if remainder[i + degree]:
            quotient[i] = 1
            for j, coefficient in enumerate(G):
                remainder[i + j] ^= coefficient
    return "".join(map(str, quotient)), "".join(map(str, remainder[:degree]))


def rotate_right(word: str) -> str:
    """循环右移一位，等价于在商环中乘 x。"""
    _check(word, N)
    return word[-1] + word[:-1]


def flip(word: str, *positions: int) -> str:
    """翻转指定位置，位置从 1 开始。省略位置表示无错传输。"""
    _check(word, N)
    if any(type(p) is not int or not 1 <= p <= N for p in positions):
        raise ValueError(f"位置须为 1 至 {N} 的整数")
    if len(set(positions)) != len(positions):
        raise ValueError("翻转位置不能重复")
    bits = list(word)
    for p in positions:
        bits[p - 1] = "1" if bits[p - 1] == "0" else "0"
    return "".join(bits)


def syndrome(word: str) -> str:
    """计算 s(y) = y mod g。"""
    return divide_by_g(word)[1]


# 第 p 位单错对应 x^(p-1)，对七个单项式分别取余，反查应翻转的位置。
SINGLE_ERRORS = {syndrome(flip("0" * N, p)): p for p in range(1, N + 1)}


class Decoded(NamedTuple):
    syndrome: str
    position: int | None  # 译码器翻转的位置，校验子为零时不翻转
    corrected: str
    message: str


def decode(received: str) -> Decoded:
    """仅根据七位接收向量按单错表译码，双错时会误纠。"""
    s = syndrome(received)
    position = None if s == "000" else SINGLE_ERRORS[s]
    corrected = received if position is None else flip(received, position)
    message, _ = divide_by_g(corrected)
    return Decoded(s, position, corrected, message)


if __name__ == "__main__":
    original = "1000"
    sent = encode(original)
    print(f"原消息 {original}，发送码字 {sent}")
    for errors in [(7,), (1, 2)]:
        received = flip(sent, *errors)
        result = decode(received)
        outcome = "恢复原消息" if result.message == original else "误纠"
        print(
            f"传输中翻转第 {'、'.join(map(str, errors))} 位，收到 {received}，"
            f"校验子 {result.syndrome}，按表翻转第 {result.position} 位，"
            f"得到 {result.corrected}，译出 {result.message}（{outcome}）"
        )
