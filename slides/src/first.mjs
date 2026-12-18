const line = (name, x, y, w, h, pt, text, color = 'ink', bold = false, align = 'left') =>
  ({ kind: 'text', name, x, y, w, h, pt, text, color, bold, align });

// 三个表格列宽相同，便于放映时逐行出现，静态导出时拼成一张表。
const parity = (name, y, row, header = false) => ({
  kind: 'table', name, type: 'parity', header, x: 64, y,
  widths: [168, ...Array(7).fill(96), 184, 128],
  heights: header ? [52, 65] : [65],
  rows: header ? [['位置', ...'1234567', '取出的四位', '奇偶'], row] : [row],
});

export const first = [
  {
    title: '有限域上线性码的代数构造——循环码与理想的联系',
    cues: [
      '假设我们知道编码规则，收到七位串 1101001。传输中至多有一位翻转，能判断哪一位错了吗？',
    ],
    sources: ['课程报告第二版封面及引言。'],
    items: [],
  },
  {
    title: '反复查同四个位置，能找到错误吗？',
    cues: [
      '先试一条偶校验规则。从左往右数，取第 1、3、4、5 位。接收串中这四位是 1010，有两个 1，检查通过。',
      '循环右移一位再查，得到 1101，有三个 1。错误就在原来的第 7、2、3、4 位中。第一次为偶，排除第 3、4 位，只剩第 2、7 位。',
      '右移两位后，查的是原来的第 6、1、2、3 位，结果为偶。至多错一位，因此排除第 2 位，锁定第 7 位。为什么右移后还能用同一条规则？',
    ],
    sources: [
      '课程报告第二版引言、第 2.4 节式（2.2）及第 3.4 节。',
      'UC San Diego, ECE 259A, Lecture 18, p. 8. https://cseweb.ucsd.edu/classes/fa21/ece259-a/Lectures/lecture18-handout.pdf#page=8',
    ],
    items: [
      line('Parity condition', 64, 136, 1152, 52, 22,
        '合法码字的第 1、3、4、5 位中，1 的个数为偶数。', 'muted'),
      parity('接收串检查', 202, ['接收串', ...'1101001', '1010', '偶'], true),
      parity('右移一位检查', 319, ['右移一位', ...'1110100', '1101', '奇']),
      parity('右移两位检查', 384, ['右移两位', ...'0111010', '0110', '偶']),
      line('Candidate reasoning', 64, 468, 1152, 50, 22,
        '第二次查原串第 7、2、3、4 位。第一次为偶，排除第 3、4 位，只剩第 2、7 位。'),
      line('Parity conclusion', 64, 523, 1152, 55, 24,
        '第三次查原串第 6、1、2、3 位，结果为偶。排除第 2 位，错在第 7 位。', 'orange', true),
      line('Next question', 64, 599, 1152, 64, 27,
        '为什么循环右移后还能用同一条检查规则？', 'ink', true),
    ],
  },
  {
    title: '循环码为什么恰好对应商环的理想？',
    cues: [
      '我们希望合法码字循环右移后仍然合法。把最左位当作常数项，七位串就给出一个次数小于七的多项式。每个剩余类恰有一个这样的代表元，这个对应保持线性。',
      '在商环 R 中，x 的七次方等于一。乘 x 时，原来六次项的系数乘上 x 的七次方，恰好回到常数项，所以乘 x 就是循环右移。',
      '如果 C 是循环码，码字 c 的各次移位都在 C 里。任意环元 a 乘 c 都能写成这些移位的线性组合，仍在 C 里。这就说明 C 是理想。',
      '反过来，理想是加法子群，对乘常数和乘 x 都封闭，因而同时具有线性和循环性。接下来怎样从理想构造具体的码？',
    ],
    sources: [
      '课程报告第二版第 1.1–1.3 节，式（1.1）及定理 1.2。',
      'UC San Diego, ECE 259A, Lecture 17, pp. 4–7. https://cseweb.ucsd.edu/classes/fa21/ece259-a/Lectures/lecture17-handout.pdf#page=4',
    ],
    items: [
      line('Quotient ring', 64, 140, 490, 62, 29, String.raw`$R=\mathbb{F}_2[x]/(x^7-1)$`, 'ink', true),
      line('Wrap around', 565, 140, 651, 62, 22, String.raw`最左位是常数项。由 $x^7=1$，乘 $x$ 即右移。`, 'muted'),
      {
        kind: 'table', name: '商环中乘 x 的系数变化', type: 'shift', x: 64, y: 223,
        widths: [200, ...Array(7).fill(136)], heights: [67, 67],
        rows: [
          [String.raw`码字 $c$`, String.raw`$c_0$`, String.raw`$c_1$`, String.raw`$c_2$`,
            String.raw`$c_3$`, String.raw`$c_4$`, String.raw`$c_5$`, String.raw`$c_6$`],
          [String.raw`右移后 $xc$`, String.raw`$c_6$`, String.raw`$c_0$`, String.raw`$c_1$`,
            String.raw`$c_2$`, String.raw`$c_3$`, String.raw`$c_4$`, String.raw`$c_5$`],
        ],
      },
      line('Forward direction', 64, 396, 300, 57, 25, String.raw`循环码 $\Rightarrow$ 理想`, 'orange', true),
      line('Linear shifts', 383, 396, 833, 57, 22, String.raw`若 $c\in C$，各次移位都在 $C$ 中。对任意 $a\in R$，由线性得`),
      line('Absorption', 383, 454, 833, 66, 28, String.raw`$ac=a_0c+a_1xc+\cdots+a_6x^6c\in C$`, 'ink', true),
      line('Reverse direction', 64, 561, 300, 57, 25, String.raw`理想 $\Rightarrow$ 循环码`, 'orange', true),
      line('Linearity', 383, 561, 833, 57, 22, '理想对加法和数乘封闭，因而是线性码。'),
      line('Shift closure', 383, 620, 833, 57, 22, String.raw`理想也对乘 $x$ 封闭，因而对循环右移封闭。`),
    ],
  },
  {
    title: '怎样从理想求出生成多项式和维数？',
    cues: [
      '把商环中的理想 I 沿自然投影拉回多项式环。域上多项式环是主理想整环，所以原像有唯一的首一生成元 g。',
      '原像包含投影的核，故 g 整除 x 的七次方减一。投影回去，I 就由 g 的剩余类生成。反过来，任何这样的首一因子都能生成相应的码理想。',
      '令 g 的次数为 r。每个次数小于七的码字代表元都在原像中，能写成 m 乘 g，其中 m 的次数小于七减 r。因此前七减 r 个移位张成整个码。',
      '这些多项式次数互异且都小于七，非平凡线性组合的最高项不会抵消，对 x 的七次方减一取模也不会变成零。因此它们是一组基，维数就是七减 r。',
    ],
    sources: [
      '课程报告第二版第 1.3–1.4 节，定理 1.2、命题 1.3 及推论 1.4。',
      'T. W. Judson, Abstract Algebra: Theory and Applications (2012), pp. 254, 281. https://www.math.colostate.edu/~pries/467/Judson12.pdf#page=264',
      'UC San Diego, ECE 259A, Lecture 17, pp. 8–13. https://cseweb.ucsd.edu/classes/fa21/ece259-a/Lectures/lecture17-handout.pdf#page=8',
    ],
    items: [
      line('Panel heading', 64, 151, 560, 60, 26, String.raw`沿自然投影取理想 $I$ 的原像`, 'orange', true),
      line('Projection', 64, 226, 560, 65, 29, String.raw`$\pi\colon\mathbb{F}_2[x]\to R$`, 'ink', true),
      line('Principal ideal', 64, 307, 560, 54, 22, String.raw`原像是主理想，取首一生成元 $g$。`),
      line('Preimage', 64, 375, 560, 62, 28, String.raw`$(x^7-1)\subseteq\pi^{-1}(I)=(g)$`),
      line('Ideal generator', 64, 461, 560, 61, 28, String.raw`$g\mid x^7-1,\quad I=(\pi(g))$`, 'ink', true),
      line('Panel heading', 660, 151, 556, 60, 26, String.raw`用 $g$ 的移位构造一组基`, 'orange', true),
      line('Shift basis', 660, 226, 556, 65, 28, String.raw`$x^i g\quad(0\le i<7-r)$`, 'ink', true),
      line('Span', 660, 307, 556, 54, 22, String.raw`令 $r=\deg g$。每个码字可写作 $mg$，`),
      line('Message degree', 660, 366, 556, 54, 22, String.raw`$\deg m<7-r$，故这些移位张成全码。`),
      line('Independence', 660, 441, 556, 54, 22, '各次移位的次数互异且都小于 7，'),
      line('Leading term', 660, 500, 556, 54, 22, '最高项不会抵消，故线性无关。'),
      line('Dimension formula', 64, 590, 1152, 74, 29,
        String.raw`码长为 7 时，$k=7-r$。一般地，$k=n-\deg g$。`, 'ink', true),
    ],
  },
];
