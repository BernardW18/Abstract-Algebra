# 文献与论点核对

完整书目见 [references.bib](references.bib)。下表按报告的论证顺序列出引用键和查阅位置。论文和教材用印刷页码，讲义从封面起按 PDF 页序计数。在线资料核对日期为 2026 年 12 月 16 日。

| 使用位置 | 引用键与原文 | 可核查的内容 |
| --- | --- | --- |
| 引言 | hamming1950 · [论文第 152–153 页，表 II、III](https://zoo.cs.yale.edu/classes/cs323/doc/Hamming.pdf#page=6) | 四个信息位、三个校验位组成的七位单错纠正码，以及按校验结果定位出错位的算例。卷期、起止页和 DOI 见[原刊记录](https://onlinelibrary.wiley.com/doi/abs/10.1002/j.1538-7305.1950.tb00463.x)。 |
| 第一章 | ucsd17 · [第 4–7 页](https://cseweb.ucsd.edu/classes/fa21/ece259-a/Lectures/lecture17-handout.pdf#page=4)、[第 8–13 页](https://cseweb.ucsd.edu/classes/fa21/ece259-a/Lectures/lecture17-handout.pdf#page=8) | 一般有限域上的向量与多项式表示、循环右移和乘 $x$、线性循环码与理想的等价性，以及生成多项式、乘数次数界与移位基。零码在报告中单独处理。 |
| 第一章 | judson2012 · [第 254 页定理 16.15](https://www.math.colostate.edu/~pries/467/Judson12.pdf#page=264)、[第 281 页定理 17.12、17.13](https://www.math.colostate.edu/~pries/467/Judson12.pdf#page=291) | 商环理想对应定理，域上多项式环的每个理想均为主理想，不可约多项式生成极大理想。 |
| 第二章 | judson2012 · [第 366–367 页定理 22.10、例 6](https://www.math.colostate.edu/~pries/467/Judson12.pdf#page=376) | 二元循环码的理想刻画、$x^7-1$ 的分解和 $1+x+x^3$ 的生成矩阵。该书将基向量排成列，转置后可与报告的四行基向量对照。 |
| 第二、三章 | ucsd18 · [第 2–3 页](https://cseweb.ucsd.edu/classes/fa21/ece259-a/Lectures/lecture18-handout.pdf#page=2)、[第 8 页](https://cseweb.ucsd.edu/classes/fa21/ece259-a/Lectures/lecture18-handout.pdf#page=8) | 取 $\alpha^3+\alpha+1=0$，第 3 页生成矩阵的第一行是 1101000，校验矩阵七列恰为本文七个单错校验子。第 8 页另一校验矩阵的末行是 1011100，得到第 1、3、4、5 位的奇偶检查。 |
| 第三、五章 | judson2012 · [第 339 页命题 21.4、定理 21.5](https://www.math.colostate.edu/~pries/467/Judson12.pdf#page=349)、[第 97 页定理 6.5、推论 6.6](https://www.math.colostate.edu/~pries/467/Judson12.pdf#page=107) | 扩域的商环表示、幂基和群元素的阶整除群阶。由此可对 $d$ 次不可约二元多项式的非零根使用 $2^d-1$ 的整除条件。 |

## 版本、位序和引用范围

- Hamming 的原始七位例子把第 1、2、4 位设为校验位。本文采用低次项在前的循环坐标，以 $m(x)g(x)$ 编码。两个例子的码字表和检查位置应按各自约定阅读。
- [Judson 书名页](https://www.math.colostate.edu/~pries/467/Judson12.pdf#page=1)标明 2012 年 8 月 11 日。其他版本的编号可能变化。书名页上的 Stephen F. Austin State University 为作者单位，Colorado State University 托管这份副本，书目中未推定出版者。
- [加州大学圣迭戈分校 ECE 259A 课程](https://cseweb.ucsd.edu/classes/fa21/ece259-a/)的[师资页](https://cseweb.ucsd.edu/classes/fa21/ece259-a/Main/Staff.html)注明 2021 年秋季由 Alexander Vardy 授课。两份讲义封面均列课程名，书目按课程所属机构著录，讲次取自文件名。
- 文献提供所用的一般定理与构造。本文从奇偶和 $s_0+s_2$ 推导三次检查还原校验子的公式，解释按单错表处理双错时为何必然误纠，并证明二元 $[9,4]$ 循环码不存在。第四章的 464 组传输及其统计出自[本项目仿真](../simulation/README.md)，依据[码字表](../results/tables/codewords.csv)、[校验子表](../results/tables/syndromes.csv)和[传输统计表](../results/tables/transmissions.csv)核对。
