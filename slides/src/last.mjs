const line = (name, x, y, w, h, pt, text, color = 'ink', bold = false, align = 'left') =>
  ({ kind: 'text', name, x, y, w, h, pt, text, color, bold, align });

export const last = [
  {
    title: '检出了错误，就能恢复原消息吗？',
    cues: [
      '仍发送 1101000，这次同时翻转前两位。收到的 0001000 也可能是全零码字只翻转了第四位。',
      '这两种情况的校验子都是 110。查单错表，译码器会翻转原本正确的第四位，把消息 1000 译成 0000。',
      '这个码的最小距离为 3。我们对每条消息试遍无错、七种单错和二十一种双错。112 次单错都纠正了。336 次双错都能检出，但按单错表纠正时全部误纠。',
    ],
    sources: [
      '课程报告第 3.3 节命题 3.2、例 3.3，第四章表 4.1、表 4.2。',
      '本项目仿真 results/tables/transmissions.csv 第 2–4 行及 results/tables/syndromes.csv 第 4 位。统计共 16 × (1 + 7 + 21) = 464 次。',
    ],
    items: [
      line('Transmission count', 64, 144, 680, 52, 22, '16 条消息，共 464 次传输', 'muted', true),
      line('Double error example', 784, 144, 432, 52, 22, '前两位同时翻转', 'muted', true),
      {
        kind: 'table', name: '穷举传输结果', type: 'stats', x: 64, y: 218,
        widths: [106, 116, 146, 192, 120], heights: [60, 68, 68, 68],
        rows: [
          ['情形', '次数', '检出错误', '恢复原消息', '误纠'],
          ['无错', '16', '0', '16', '0'],
          ['单错', '112', '112', '112', '0'],
          ['双错', '336', '336', '0', '336'],
        ],
      },
      {
        kind: 'table', name: '前两位翻转后误翻第四位', type: 'error', x: 784, y: 218,
        widths: [96, ...Array(7).fill(48)], heights: [88, 88, 88],
        rows: [
          ['发送', ...'1101000'],
          ['接收', ...'0001000'],
          ['误纠', ...'0000000'],
        ],
      },
      line('Shared syndrome', 64, 507, 1152, 50, 22,
        '前两位同时出错与第 4 位单错的校验子都是 110，译码器误翻了第 4 位。'),
      line('Decoding limit', 64, 574, 1152, 68, 25,
        '336 次双错全都检出，但按单错表纠正时全部误纠。', 'orange', true),
    ],
  },
  {
    title: '码长改为 9，还能构造四维二元循环码吗？',
    cues: [
      '用刚才选生成多项式的办法，九位传四位需要五次因子。三个不可约因子的次数是 1、2、6。不选六次因子，最多三次。选了它，至少六次。于是二元 [9,4] 循环码不存在。',
    ],
    sources: [
      '课程报告第 5.1 节推论 5.1、第 5.2 节二元九位循环码的维数限制。维数公式见命题 1.3。',
    ],
    items: [
      line('Irreducible factorization', 64, 144, 1152, 52, 22,
        '在二元域上，x⁹ − 1 的不可约分解为 (x + 1)(x² + x + 1)(x⁶ + x³ + 1)。', 'muted'),
      line('Dimension formula', 64, 245, 545, 69, 31, 'k = n − deg g', 'ink', true),
      line('Generator degree', 64, 343, 545, 64, 28, 'deg g = 9 − 4 = 5'),
      line('Required divisor', 64, 443, 545, 70, 28, '需要五次因子', 'orange', true),
      line('Factor degrees', 656, 245, 560, 69, 25, '不可约因子次数为 1、2、6'),
      line('Degree gap', 656, 343, 560, 64, 28, '1 + 2 = 3 < 5 < 6'),
      line('Missing divisor', 656, 443, 560, 70, 28, '没有五次因子', 'orange', true),
      line('Nonexistence', 64, 574, 1152, 68, 27,
        '因此，二元 [9,4] 循环码不存在。', 'ink', true),
    ],
  },
];
