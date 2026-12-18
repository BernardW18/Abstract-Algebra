// 从逐页内容准备课件输入，并在生成前交叉检查三张正式结果表。
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import { first } from './first.mjs';
import { last } from './last.mjs';

async function csv(name) {
  const url = new URL('../../results/tables/' + name + '.csv', import.meta.url);
  const text = await fs.readFile(url, 'utf8');
  const [header, ...lines] = text.trim().split(/\r?\n/);
  const columns = header.split(',');
  return lines.map(line => {
    const fields = line.split(',');
    return Object.fromEntries(columns.map((key, i) => [key, fields[i]]));
  });
}

const shift = s => s.slice(-1) + s.slice(0,-1);
const selected = s => [0,2,3,4].map(i => s[i]).join('');
const weight = s => [...s].filter(b => b==='1').length;
const parity = s => weight(selected(s)) % 2;
const checks = s => [s,shift(s),shift(shift(s))].map(parity).join('');
const xor = (a,b) => [...a].map((bit,i) => bit ^ b[i]).join('');

function checkStructure(pages) {
  assert.equal(pages.length, 8);
  const tables = pages.map(p => p.items.filter(t => t.kind==='table'));
  assert.deepEqual(tables.map(list => list.map(t => t.type)), [
    [], ['parity','parity','parity'], ['shift'], [], ['basis'], ['syndrome'], ['stats','error'], [],
  ]);
  for (const [i,page] of pages.entries()) {
    const headings = page.items.filter(t => ['Title','Subtitle','Panel heading'].includes(t.name));
    const titles = i===0 ? page.title.split('——') : [page.title];
    if (i===0) assert.equal(titles.length,2);
    for (const text of [...titles, ...headings.map(h=>h.text)]) {
      assert.ok(text.trim() && !/[。．.]$/.test(text.trim()), '第 '+(i+1)+' 页标题有误 '+text);
    }
    for (const t of tables[i]) {
      assert.equal(t.heights.length,t.rows.length,t.name);
      assert.ok(t.rows.every(row => row.length===t.widths.length),t.name);
    }
  }
  return tables;
}

export async function buildPages(makeSpeakerNotesParagraphs) {
  const pages = [...first, ...last];
  const tables = checkStructure(pages);
  const [words, syndromes, trials] = await Promise.all(
    ['codewords','syndromes','transmissions'].map(csv));
  const code = new Map(words.map(w => [w.message,w.codeword]));
  assert.equal(code.size,16);
  assert.equal(new Set(code.values()).size,16);
  const word = code.get('1000');
  assert.equal(word,'1101000');
  assert.equal(code.get('0000'),'0000000');
  assert.equal(Math.min(...[...code.values()].map(weight).filter(Boolean)),3);
  assert.ok([...code.values()].every(w => checks(w)==='000'));

  // 第 2 页按放映顺序检查三张独立原生表。第 3 页直接对系数下标作一次右移。
  const positions = [...'1234567'];
  const received = xor(word,'0000001');
  const rows = [received,shift(received),shift(shift(received))];
  const labels = ['接收串','右移一位','右移两位'];
  for (const [i,t] of tables[1].entries()) {
    assert.equal(t.header,i===0);
    assert.deepEqual(t.widths,[168,...Array(7).fill(96),184,128]);
    const row = [labels[i],...rows[i],selected(rows[i]),parity(rows[i])?'奇':'偶'];
    assert.deepEqual(t.rows, i===0 ? [['位置',...positions,'取出的四位','奇偶'],row] : [row]);
  }
  const coefficients = positions.map((_,i) => String.raw`$c_`+i+'$');
  assert.deepEqual(tables[2][0].rows,[
    [String.raw`码字 $c$`,...coefficients],
    [String.raw`右移后 $xc$`,coefficients.at(-1),...coefficients.slice(0,-1)],
  ]);

  // 第 5 页以四个单位消息取生成矩阵，第 6 页把单错分别代入三次检查与校验子表。
  const basis = ['1000','0100','0010','0001'].map(m => code.get(m));
  assert.deepEqual(basis.map(selected),['1010','0101','0110','0011']);
  const shifts = [String.raw`$g$`,String.raw`$xg$`,String.raw`$x^2 g$`,String.raw`$x^3 g$`];
  assert.deepEqual(tables[4][0].rows,[
    ['位置',...positions], ...shifts.map((label,i)=>[label,...basis[i]]),
  ]);
  assert.deepEqual(syndromes.map(r=>r.position),['',...positions]);
  assert.equal(syndromes[0].syndrome,'000');
  const nonzero = syndromes.slice(1).map(r=>r.syndrome);
  const singleChecks = positions.map((_,i)=>checks('0'.repeat(i)+'1'+'0'.repeat(6-i)));
  assert.deepEqual(tables[5][0].rows,[
    ['单错位置',...positions],['三次检查',...singleChecks],['校验子',...nonzero],
  ]);
  assert.equal(checks(received),'010');
  assert.equal(singleChecks.indexOf('010'),6);
  assert.equal(nonzero[6],'101');

  // 第 7 页先由单错表求误翻位置，再复核统计表和双错示例。
  assert.deepEqual(trials.map(r=>r.weight),['0','1','2']);
  assert.equal(trials.reduce((total,r)=>total+Number(r.cases),0),464);
  assert.deepEqual(tables[6][0].rows,[
    ['情形','次数','检出错误','恢复原消息','误纠'],
    ...trials.map(r=>[['无错','单错','双错'][r.weight],r.cases,r.detected,r.recovered,r.miscorrected]),
  ]);
  const syndrome = xor(nonzero[0],nonzero[1]);
  assert.equal(syndrome,'110');
  assert.equal(nonzero.indexOf(syndrome)+1,4);
  const damaged = xor(word,'1100000');
  assert.equal(xor(damaged,'0001000'), code.get('0000'));
  assert.deepEqual(tables[6][1].rows,[
    ['发送',...word],['接收',...damaged],['误纠',...code.get('0000')],
  ]);
  return pages.map(({cues,sources,...data},index)=>({
    ...data,number:index+1,notes:makeSpeakerNotesParagraphs({cues,sources})
  }));
}
