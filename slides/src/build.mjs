// 从同一份页面数据生成可在本地 PowerPoint 中核验的课件副本。
import path from 'node:path';
import fs from 'node:fs/promises';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { buildPages } from './pages.mjs';
import { compose, extraLabels } from './compose.mjs';
import { prepareMath } from './math.mjs';

const skill = process.argv[2];
if (!skill) throw Error('请传入演示文稿技能目录。');
const root = fileURLToPath(new URL('../../', import.meta.url));
const dir = path.join(root, 'build', 'ppt-tex');
const here = createRequire(pathToFileURL(process.execPath));
const {Presentation, PresentationFile, FileBlob} =
  await import(pathToFileURL(here.resolve('@oai/artifact-tool')));
const {makeSpeakerNotesParagraphs} = await import(pathToFileURL(
  path.join(skill, 'container_tools', 'artifact_tool_utils.mjs')));
const pages = await buildPages(makeSpeakerNotesParagraphs);
const fontPolicy = {basis:'design',families:['Microsoft YaHei']};
await fs.mkdir(dir,{recursive:true});
const file = process.argv[3] || path.join(dir,'candidate.pptx');
if (!process.argv[3]) {
  const math = await prepareMath(pages,dir,extraLabels);
  const deck = Presentation.create({slideSize:{width:1280,height:720}});
  await compose({presentation:deck,input:{pages},math});
  await (await PresentationFile.exportPptx(deck)).save(file);
  // 在导出的 PNG 之外嵌入矢量公式。作者留空，与未署名报告一致。
  const archive = await here('jszip').loadAsync(await fs.readFile(file));
  const count = await math.embed(archive);
  console.log('Embedded',count,'LaTeX formulas');
  const prop = 'docProps/core.xml';
  const title = pages[0].title.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const metadata = (await archive.file(prop).async('string'))
    .replace(/<dc:creator>[^<]*<\/dc:creator>/,'<dc:creator/>')
    .replace(/<lastModifiedBy>[^<]*<\/lastModifiedBy>/,'<lastModifiedBy/>')
    .replace(/<dc:title>[^<]*<\/dc:title>/,'<dc:title>'+title+'</dc:title>');
  archive.file(prop,metadata);
  await fs.writeFile(file, await archive.generateAsync({type:'nodebuffer',compression:'DEFLATE'}));
}
const check = await PresentationFile.importPptx(await FileBlob.load(file));
if (check.slides.items.length !== pages.length) throw Error('页数与大纲不符');
for (const [i,slide] of check.slides.items.entries()){
  if (slide.tables.items.length !== pages[i].items.filter(x=>x.kind==='table').length)
    throw Error('表格数不符，第 '+(i+1)+' 页');
  const png=await check.export({slide,format:'png',scale:1});
  await fs.writeFile(path.join(dir,'reopen-'+(i+1)+'.png'),new Uint8Array(await png.arrayBuffer()));
}
console.log('Reopened',file,check.slides.items.length,'slides',fontPolicy.families[0]);
