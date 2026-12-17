// All dimensions are in CSS pixels on a 1280 × 720 canvas. Type sizes are points.
const line = (name, x, y, w, h, pt, text, color = 'ink', bold = false, align = 'left') =>
  ({ kind: 'text', name, x, y, w, h, pt, text, color, bold, align });

const positions = ['1', '2', '3', '4', '5', '6', '7'];

export const first = [
  {
    title: '有限域上线性码的代数构造——循环码与理想的联系',
    cues: [
      '假设你只收到七位串 1101001，知道编码规则，也知道至多有一位翻转。你能判断该翻回哪一位吗？',
    ],
    sources: ['《有限域上线性码的代数构造——循环码与理想的联系》引言及封面。'],
    items: [],
  },
  {
    title: '一次偶校验通过，就能断定没有出错吗？',
    cues: [
      '先试一条规则。从左往右查第 1、3、4、5 位。接收串里这四位有两个 1，检查通过。',
      '把末位移到最前面，再查同样四个位置。这次有三个 1，说明出了错。',
      '第二次查的是原来的第 7、2、3、4 位。第 2 位和第 7 位都只参加了第二次检查，暂时分不清。为什么移位后还能用同一条规则？',
    ],
    sources: [
      '课程报告引言的两次奇偶检查、第二章表 2.1 和式（2.2）。',
      'UC San Diego, ECE 259A, Lecture 18, p. 8. https://cseweb.ucsd.edu/classes/fa21/ece259-a/Lectures/lecture18-handout.pdf#page=8',
    ],
    items: [
      line('Parity condition', 64, 144, 1152, 52, 22,
        '合法码字的第 1、3、4、5 位中，1 的个数一定是偶数。', 'muted'),
      {
        kind: 'table', name: '两次偶校验', type: 'parity', x: 64, y: 234,
        widths: [168, ...Array(7).fill(96), 184, 128], heights: [62, 88, 88],
        rows: [
          ['位置', ...positions, '取出的四位', '奇偶'],
          ['接收串', ...'1101001', '1010', '偶'],
          ['右移一位', ...'1110100', '1101', '奇'],
        ],
      },
      line('Candidate reasoning', 64, 507, 1152, 50, 22,
        '原来的第 2 位和第 7 位都只参加了第二次检查。'),
      line('Candidate question', 64, 574, 1152, 68, 29,
        '出错的是第 2 位还是第 7 位？', 'orange', true),
    ],
  },
  {
    title: '为什么循环右移后还能用同一条检查规则？',
    cues: [
      '我们希望每个合法码字右移后仍然合法。把最左一位当作常数项，右移就像乘 x，只差把最后一位送回开头。',
      '在商环里，x⁷ 等于 1，所以 c₆x⁷ 正好回到常数项。对一个线性码，只要移位后仍是码字，移位结果的线性组合就仍是码字。',
      '任意多项式乘码字都能写成这样的组合，这就是理想的吸收性。反过来，理想对加法、乘常数和乘 x 封闭，因此给出线性循环码。',
    ],
    sources: [
      '课程报告第 1.1–1.2 节，式（1.1）及定理 1.2。',
      'UC San Diego, ECE 259A, Lecture 17, pp. 4–7. https://cseweb.ucsd.edu/classes/fa21/ece259-a/Lectures/lecture17-handout.pdf#page=4',
    ],
    items: [
      line('Coefficient convention', 64, 144, 1152, 52, 22,
        '把码字写成多项式，最左位对应常数项。乘以 x 后，每项的次数都增加 1。', 'muted'),
      {
        kind: 'table', name: '商环中乘 x 的系数变化', type: 'shift', x: 64, y: 218,
        widths: [200, ...Array(7).fill(136)], heights: [76, 76],
        rows: [
          ['码字 c', 'c₀', 'c₁', 'c₂', 'c₃', 'c₄', 'c₅', 'c₆'],
          ['右移后 xc', 'c₆', 'c₀', 'c₁', 'c₂', 'c₃', 'c₄', 'c₅'],
        ],
      },
      line('Quotient ring', 64, 408, 514, 68, 29, 'R = F₂[x] / (x⁷ − 1)', 'ink', true),
      line('Wrap around', 64, 486, 514, 54, 22, '在 R 中，x⁷ = 1，末位回到首位。'),
      line('Linear combination example', 604, 408, 612, 68, 29,
        '(1 + x)c = c + xc', 'ink', true),
      line('Absorption', 604, 486, 612, 54, 22, '乘任意多项式就是将各次移位线性组合。'),
      line('Ideal correspondence', 64, 574, 1152, 68, 27,
        '七位二元循环码与商环 R 的理想一一对应。', 'orange', true),
    ],
  },
  {
    title: '怎样构造能传四位消息的七位汉明循环码？',
    cues: [
      '每个码理想都由 x⁷ − 1 的一个首一因子的剩余类生成。由维数公式，四位消息需要三次因子。两个三次因子都可选，我们取 1 + x + x³。',
      '按低次项在前读消息，1000 表示多项式 1。乘 g 后把系数补足七位，就得到 1101000。',
      'g、xg、x²g、x³g 是一组基。每个基向量在指定四位上都有两个 1，所以任意线性组合都通过偶校验。既然所有码字都是 g 的倍数，接收方可以怎样利用它？',
    ],
    sources: [
      '课程报告命题 1.3、第二章式（2.1）与表 2.1。仿真码字表 results/tables/codewords.csv，消息 1000。',
      'T. W. Judson, Abstract Algebra: Theory and Applications (2012), pp. 366–367. https://www.math.colostate.edu/~pries/467/Judson12.pdf#page=376',
    ],
    items: [
      line('Generator criterion', 64, 144, 1152, 52, 22,
        '构造二元 [7,4] 汉明循环码，先选 x⁷ − 1 的因子 g，用它的剩余类生成理想。', 'muted'),
      line('Dimension formula', 64, 245, 545, 69, 31, 'k = n − deg g', 'ink', true),
      line('Generator degree', 64, 343, 545, 64, 28, 'deg g = 7 − 4 = 3'),
      line('Chosen generator', 64, 443, 545, 70, 31, 'g = 1 + x + x³', 'orange', true),
      line('Encoding example', 656, 245, 560, 69, 26, '消息 1000 表示 m = 1'),
      line('Encoding product', 656, 343, 560, 64, 28, 'c = mg = 1 + x + x³'),
      line('Encoded example', 656, 443, 560, 70, 31, '码字  1101000', 'orange', true),
      line('Decoder motivation', 64, 574, 1152, 68, 25,
        '所有码字都是 g 的倍数。把接收串除以 g，会剩下什么？', 'ink', true),
    ],
  },
  {
    title: '用余数判断，错在第 2 位还是第 7 位？',
    cues: [
      '接收多项式 y 等于码字 mg 加上错误 e。模 g 取余，码字这一项就消失了。这个余数叫校验子。',
      '七种单错对应 1 到 x⁶ 的七个幂。把它们分别除以 g，得到七个互不相同的非零余数。第二位对应 010，第七位对应 101。',
      '把 1101001 写成 1 + x + x³ + x⁶。前三项正好是 g，剩下 x⁶。由于 x³ 与 1 + x 模 g 同余，两边平方得到余数 1 + x²。按低次项在前读作 101，定位到第七位。若有两位同时翻转会怎样？',
    ],
    sources: [
      '课程报告第 3.1–3.2 节，表 3.1 与例 3.1。仿真校验子表 results/tables/syndromes.csv。',
      'UC San Diego, ECE 259A, Lecture 18, pp. 2–3. https://cseweb.ucsd.edu/classes/fa21/ece259-a/Lectures/lecture18-handout.pdf#page=2',
    ],
    items: [
      line('Received polynomial', 64, 146, 430, 64, 30, 'y = mg + e', 'ink', true),
      line('Syndrome identity', 512, 146, 704, 64, 30, 'y mod g = e mod g', 'ink', true),
      line('Syndrome definition', 64, 222, 1152, 52, 22,
        '余数叫作校验子。七个位置的单错给出七个不同的非零余数。', 'muted'),
      {
        kind: 'table', name: '单错位置与校验子', type: 'syndrome', x: 64, y: 302,
        widths: [172, ...Array(7).fill(140)], heights: [64, 84],
        rows: [
          ['出错位置', ...positions],
          ['校验子', '100', '010', '001', '110', '011', '111', '101'],
        ],
      },
      line('Syndrome calculation', 64, 489, 1152, 64, 24,
        '收到 1101001，y = g + x⁶，余数 1 + x² 对应 101。', 'orange', true),
      line('Recovered message', 64, 574, 1152, 68, 24,
        '翻回第 7 位得到 1101000，再除以 g，恢复消息 1000。', 'ink', true),
    ],
  },
];
