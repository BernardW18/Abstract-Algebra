# 文献与论点核对

完整书目见 [references.bib](references.bib)。论文和教材用印刷页码，讲义从封面起按 PDF 页序计数。在线资料于 2026 年 12 月 16 日核对，12 月 17 日按第二版正文补核。下表按正文顺序列出各处引文的依据。

| 使用位置 | 引用键与原文 | 可核查的内容 |
| --- | --- | --- |
| 引言 | hamming1950 · [论文第 152–153 页，表 II、III](https://zoo.cs.yale.edu/classes/cs323/doc/Hamming.pdf#page=6) | 四个信息位、三个校验位组成的七位单错纠正码，以及按校验结果定位出错位的算例。卷期、起止页和 DOI 见[原刊记录](https://onlinelibrary.wiley.com/doi/abs/10.1002/j.1538-7305.1950.tb00463.x)。 |
| 第一章 | ucsd17 · [第 4–7 页](https://cseweb.ucsd.edu/classes/fa21/ece259-a/Lectures/lecture17-handout.pdf#page=4)、[第 8–13 页](https://cseweb.ucsd.edu/classes/fa21/ece259-a/Lectures/lecture17-handout.pdf#page=8) | 一般有限域上的向量与多项式表示、循环右移和乘 $x$、线性循环码与理想的等价性，以及生成多项式、乘数次数界与移位基。零码在报告中单独处理。 |
| 第一章 | judson2012 · [第 254 页定理 16.15](https://www.math.colostate.edu/~pries/467/Judson12.pdf#page=264)、[第 281 页定理 17.12](https://www.math.colostate.edu/~pries/467/Judson12.pdf#page=291) | 商环的理想与包含投影核的理想一一对应。域上多项式环的每个理想都是主理想。 |
| 第 2.1 节 | hamming1950 · [第 150 页](https://zoo.cs.yale.edu/classes/cs323/doc/Hamming.pdf#page=4)、[第 157–158 页](https://zoo.cs.yale.edu/classes/cs323/doc/Hamming.pdf#page=11) | 原文以 $m$ 表示信息位数。第 150 页通过校验结果计数得 $2^m\le 2^n/(n+1)$。第 157–158 页给出半径为 1 的汉明球互不相交的几何论证。本文取 $m=4$，据此得 $16(n+1)\le 2^n$。 |
| 第 2.2 节 | judson2012 · [第 366–367 页定理 22.10、例 6](https://www.math.colostate.edu/~pries/467/Judson12.pdf#page=376) | 二元循环码的理想刻画、$x^7-1$ 的分解和 $1+x+x^3$ 的生成矩阵。该书将基向量排成列，转置后可与报告的四行基向量对照。 |
| 第 2.3、3.3 节 | ucsd18 · [第 2–3 页](https://cseweb.ucsd.edu/classes/fa21/ece259-a/Lectures/lecture18-handout.pdf#page=2) | 二元汉明码的校验矩阵。取 $\alpha^3+\alpha+1=0$，第 3 页的生成矩阵与校验矩阵分别对应本文的 $G$ 与 $H$。前者的第一行是 1101000，后者的七列依次是表 3.1 的单错校验子。 |
| 第 2.4、3.4 节 | ucsd18 · [第 5–7 页](https://cseweb.ucsd.edu/classes/fa21/ece259-a/Lectures/lecture18-handout.pdf#page=5)、[第 8 页](https://cseweb.ucsd.edu/classes/fa21/ece259-a/Lectures/lecture18-handout.pdf#page=8) | 校验多项式 $h=(x^n-1)/g$ 与码字判据 $c(x)h(x)\equiv 0\pmod{x^n-1}$，以及由乘积系数得到的校验矩阵。第 8 页给出 $h=1+x+x^2+x^4$，另一校验矩阵 $H'$ 的末行 1011100 对应第 1、3、4、5 位的偶校验。 |
| 第 3.1 节 | judson2012 · [第 254 页定理 16.12](https://www.math.colostate.edu/~pries/467/Judson12.pdf#page=264) | 环的第一同构定理。本文对校验子映射 $s$ 求核与像，由此得到 $R_7/I\cong\mathbb F_2[x]/(g)$。 |
| 第 3.2、5.2 节 | judson2012 · [第 281 页定理 17.13](https://www.math.colostate.edu/~pries/467/Judson12.pdf#page=291)、[第 339 页命题 21.4、定理 21.5](https://www.math.colostate.edu/~pries/467/Judson12.pdf#page=349)、[第 97 页定理 6.5、推论 6.6](https://www.math.colostate.edu/~pries/467/Judson12.pdf#page=107) | 不可约多项式生成极大理想，扩域的商环表示及幂基。第 5.2 节另用拉格朗日定理说明非零元素的乘法阶整除群阶 $2^d-1$。 |

## 版本和位序

- Hamming 的原始七位例子把第 1、2、4 位设为校验位。本文采用低次项在前的循环坐标，以 $m(x)g(x)$ 编码。两个例子的码字表和检查位置应按各自约定阅读。
- [Judson 书名页](https://www.math.colostate.edu/~pries/467/Judson12.pdf#page=1)标明 2012 年 8 月 11 日。其他版本的编号可能变化。书名页上的 Stephen F. Austin State University 为作者单位，Colorado State University 托管这份副本，书目中未推定出版者。
- [加州大学圣迭戈分校 ECE 259A 课程](https://cseweb.ucsd.edu/classes/fa21/ece259-a/)的[师资页](https://cseweb.ucsd.edu/classes/fa21/ece259-a/Main/Staff.html)注明 2021 年秋季由 Alexander Vardy 授课。两份讲义封面均列课程名，书目按课程所属机构著录，讲次取自文件名。

## 报告中的推导与仿真

- 本文在上述一般定理与七位码构造的基础上，给出校验子在允许错误集合上为单射的纠错判据，推导三次循环校验与校验子系数的互换公式，并由陪集代表解释双错时的误纠。第四章中码距分布与重量分布的关系、每个位置对应三对双错的计数，以及第五章二元九位循环码的维数分类，均在正文中展开证明。
- 第四章的实验数据来自[本项目仿真](../simulation/README.md)。[码字表](../results/tables/codewords.csv)用于核对 16 个码字和 120 对码字的距离，[校验子表](../results/tables/syndromes.csv)对应表 3.1，[传输统计表](../results/tables/transmissions.csv)汇总 464 次传输，[双错位置图](../results/figures/double_errors.svg)列出全部 21 对出错位置及其对应的误翻位置。
