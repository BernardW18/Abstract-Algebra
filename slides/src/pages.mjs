// 从逐页内容准备 Artifact Session 输入，并在生成前交叉检查三张正式结果表。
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

export async function buildPages(makeSpeakerNotesParagraphs) {
  const pages = [...first, ...last];
  assert.equal(pages.length, 7);
  const [words, syndromes, trials] = await Promise.all(
    ['codewords','syndromes','transmissions'].map(csv));
  const table = (n,type) => pages[n-1].items.find(t => t.type===type).rows;
  const word = words.find(w=>w.message==='1000').codeword;
  assert.equal(word,'1101000');
  const received = word.slice(0,6)+'1';
  const shifted = received.slice(-1)+received.slice(0,-1);
  const parity = table(2,'parity');
  for(const [i,y] of [received,shifted].entries()){
    const bits = [0,2,3,4].map(j=>y[j]).join('');
    assert.equal(parity[i+1].slice(1,8).join(''),y);
    assert.equal(parity[i+1][8],bits);
    const ones = [...bits].filter(bit=>bit==='1').length;
    assert.equal(parity[i+1][9],ones%2?'奇':'偶');
  }
  const nonzero = syndromes.filter(s=>s.position);
  assert.deepEqual(table(5,'syndrome')[0].slice(1), nonzero.map(s=>s.position));
  assert.deepEqual(table(5,'syndrome')[1].slice(1), nonzero.map(s=>s.syndrome));
  assert.deepEqual(table(6,'stats').slice(1).map(row=>row.slice(1).map(String)),
    trials.map(r=>[r.cases,r.detected,r.recovered,r.miscorrected]));
  assert.deepEqual(table(6,'error').map(row=>row.slice(1).join('')),
    [word,'0001000','0000000']);
  return pages.map(({cues,sources,...data},index)=>({
    ...data,number:index+1,notes:makeSpeakerNotesParagraphs({cues,sources})
  }));
}
