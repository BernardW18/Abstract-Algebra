# 编解码仿真

[codec.py](codec.py) 实现二元 $[7,4,3]$ 汉明循环码的编码、错误注入、校验子计算与单错译码。程序只用 Python 标准库。[单元测试](tests/test_codec.py) 用[报告第二、三章](../report/报告.md)的手算结果核对位序、基向量、移位、校验子和译码结果，并检查非法输入。

## 运行环境

在 Windows PowerShell 中依次检查环境、运行报告中的两个示例、执行正式穷举实验和测试，最后导出结果。

```powershell
wsl.exe -d Ubuntu-24.04 --cd "/mnt/d/Mathmatics/Abstract Algebra" --exec /mnt/d/Mathmatics/.venv/bin/python --version
wsl.exe -d Ubuntu-24.04 --cd "/mnt/d/Mathmatics/Abstract Algebra" --exec /mnt/d/Mathmatics/.venv/bin/python -B -m simulation.codec
wsl.exe -d Ubuntu-24.04 --cd "/mnt/d/Mathmatics/Abstract Algebra" --exec /mnt/d/Mathmatics/.venv/bin/python -B -m simulation.experiment
wsl.exe -d Ubuntu-24.04 --cd "/mnt/d/Mathmatics/Abstract Algebra" --exec /mnt/d/Mathmatics/.venv/bin/python -B -m unittest discover -s simulation/tests -v
wsl.exe -d Ubuntu-24.04 --cd "/mnt/d/Mathmatics/Abstract Algebra" --exec /mnt/d/Mathmatics/.venv/bin/python -B -m simulation.export
```

在 WSL2 Ubuntu-24.04 中可直接运行以下命令。

```bash
cd "/mnt/d/Mathmatics/Abstract Algebra"
/mnt/d/Mathmatics/.venv/bin/python -B -m simulation.codec
/mnt/d/Mathmatics/.venv/bin/python -B -m simulation.experiment
/mnt/d/Mathmatics/.venv/bin/python -B -m unittest discover -s simulation/tests -v
/mnt/d/Mathmatics/.venv/bin/python -B -m simulation.export
```

只需重新生成图表时，直接执行最后一条命令。[导出程序](export.py) 会重新计算实验结果，并覆盖下方列出的四个文件。测试在临时目录中验证导出，不会改动正式结果。

## 编码约定

- 系数从左到右按次数递增排列，最左端对应常数项。第 $i+1$ 位翻转对应错误多项式 $x^i$。
- 在 $\mathbb F_2$ 上取 $g(x)=1+x+x^3$，编码为 $c(x)=m(x)g(x)$，校验子为 $s(y)=y(x)\bmod g(x)$。
- 译码时根据非零校验子定位单错，翻转相应位，再除以 $g(x)$ 恢复消息。测试时分别统计检出错误和恢复原消息的次数。

## 复现报告中的传输示例

两次都发送消息 `1000` 对应的码字 `1101000`。

| 实际翻转位置 | 接收向量 | 校验子 | 译码器翻转位置 | 译码后码字 | 译出消息 | 结果 |
| --- | --- | --- | --- | --- | --- | --- |
| 第 7 位 | `1101001` | `101` | 第 7 位 | `1101000` | `1000` | 正确恢复 |
| 第 1、2 位 | `0001000` | `110` | 第 4 位 | `0000000` | `0000` | 误纠 |

以下代码在项目根目录运行。只有测试端知道原消息和实际翻转位置，译码器只拿到七位接收向量。

```python
from simulation.codec import decode, encode, flip

sent = encode("1000")
for positions in [(7,), (1, 2)]:
    received = flip(sent, *positions)
    result = decode(received)
    print(received, result.syndrome, result.position, result.corrected, result.message)
```

`result.position` 表示译码器按单错表选择翻转的位，校验子为 `000` 时取 `None`。还可用 `rotate_right(word)` 将七位串循环右移一位，`divide_by_g(word)` 计算四位商和三位余数，`syndrome(word)` 单独取余。传入的系数串必须具有规定的长度，`flip` 接受互不重复的 1 至 7 的整数位置，省略位置表示不翻转。

## 正式穷举实验

[experiment.py](experiment.py) 枚举四位消息得到 16 个不同的码字。实测每个码字循环右移一位后仍在码字集合内。逐对比较全部 120 对码字，最小汉明距离为 3。

对每条消息分别取 1 种无错、7 种单错、21 种双错模式，合计 464 组传输。即使接收向量相同，原消息或翻转位置不同的传输仍分别计数。以下为实际运行结果。

| 翻转位数 | 用例 | 非零校验子 | 恢复原消息 | 误纠 | 漏检 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 0 | 16 | 0 | 16 | 0 | 0 |
| 1 | 112 | 112 | 112 | 0 | 0 |
| 2 | 336 | 336 | 0 | 336 | 0 |

非零校验子表示发现错误，漏检指实际发生翻转但校验子为零。译出消息与原消息相同才计为恢复。若译码器改变了接收向量却译出错误消息，计为误纠。因此一组双错传输可以同时被检出和误纠。

[实验测试](tests/test_experiment.py) 逐项核对真实翻转位置和译码器选择的位置。单错时两者一致，双错时译码器总会翻转另一个原本正确的位置。另用全零码字的三错模式单独测试漏检计数，这些测试不计入 464 组正式传输。

## 结果表与双错位置图

| 输出文件 | 字段与读法 |
| --- | --- |
| [码字表](../results/tables/codewords.csv) | `message` 是四位消息，`codeword` 是对应的七位码字，共 16 行数据 |
| [校验子表](../results/tables/syndromes.csv) | `position` 为单错位置 1 至 7，首行留空表示无错。`syndrome` 是三位校验子 |
| [传输统计表](../results/tables/transmissions.csv) | `weight` 为翻转位数。`cases`、`detected`、`recovered`、`miscorrected`、`undetected` 依次为用例数、非零校验子数、恢复原消息数、误纠数、漏检数 |

CSV 使用 UTF-8。导入电子表格时将 `message`、`codeword` 和 `syndrome` 列设为文本，保留前导零。

在[双错位置图](../results/figures/double_errors.svg)中，行、列是两个出错的位置，交叉处的数字是译码器误翻的位置。第 1 行、第 2 列的 4 对应报告第三章中前两位同时翻转的例子。对调行列代表同一对错误，主对角线留空。

![双错位置和单错译码器误翻位置的对应关系](../results/figures/double_errors.svg)

导出时按出错位置对 336 组双错传输分组，检查每一组位置在全部 16 条消息上产生相同的误翻位置。[导出测试](tests/test_export.py) 还用两个单错校验子的模二和独立核对图中 42 个数字。
