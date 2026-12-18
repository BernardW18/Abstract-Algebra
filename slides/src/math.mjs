// 页内用 $...$ 标记 TeX。原生文本、表格由 compose 负责，公式按 TeX 实测字宽和基线定位。
import {execFile} from 'node:child_process';
import {createHash} from 'node:crypto';
import fs from 'node:fs/promises';
import {createRequire} from 'node:module';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {promisify} from 'node:util';

const root = fileURLToPath(new URL('../../', import.meta.url));
const here = createRequire(pathToFileURL(process.execPath));
const ctx = here('@napi-rs/canvas').createCanvas(1, 1).getContext('2d');
const colors = {ink:'16354A', muted:'496477', orange:'924217', white:'FFFFFF'};
const sum = values => values.reduce((a,b) => a+b, 0);

function hex(tone='ink') {
  const rgb = colors[tone] ?? tone.replace(/^#/, '').toUpperCase();
  if (!/^[0-9A-F]{6}$/.test(rgb)) throw Error('无法识别公式颜色 ' + tone);
  return rgb;
}

function keyFor(tex, color) {
  // 全小写编号避免 Windows 将 I 与 i、C 与 c 的资源文件混用。
  return createHash('sha256').update(hex(color) + tex).digest('hex').slice(0,24);
}

function split(text) {
  const fields = text.split('$');
  if (fields.length % 2 !== 1 || /[\x00-\x1f]/.test(text))
    throw Error('请用 String.raw 和成对的 $ 标记单行公式 ' + JSON.stringify(text));
  return fields.map((field,i) => {
    const value = field.trim();
    if (i%2 && !value) throw Error('公式为空 ' + text);
    return i%2 ? {tex:value} : {text:value};
  }).filter(p => p.tex || p.text);
}

async function render(pages, dir, extraLabels) {
  // 同一 TeX 和同一颜色只编译一次。每次构建重新测量，避免沿用旧版字体或宏包的缓存。
  const requests = new Map();
  function collect(text, tones) {
    if (typeof text !== 'string' || !text.includes('$')) return;
    for (const {tex} of split(text)) if (tex) {
      for (const tone of tones) requests.set(keyFor(tex,tone), {tex,color:hex(tone)});
    }
  }
  for (const item of [...pages.flatMap(p=>p.items), ...extraLabels]) {
    if (item.kind==='table') {
      // 表格的实际颜色由 compose 在逐格着色时确定。
      for (const text of item.rows.flat()) collect(text, ['ink','muted','orange']);
    } else collect(item.text,[item.color]);
  }
  if (!requests.size) return requests;
  const folder = path.resolve(dir,'tex');
  await fs.mkdir(folder,{recursive:true});
  await fs.writeFile(path.join(folder,'formulas.json'), JSON.stringify(Object.fromEntries(requests),null,2));
  const rel = path.relative(root,folder).split(path.sep).join('/');
  const python = '/mnt/d/Mathmatics/.venv/bin/python';
  const args = [python, '-B', 'slides/src/tex_render.py', rel];
  if (process.platform==='win32') {
    await promisify(execFile)('wsl.exe', ['-d','Ubuntu-24.04','--cd','/mnt/d/Mathmatics/Abstract Algebra',
      '--exec', ...args], {cwd:root, windowsHide:true});
  } else await promisify(execFile)(python,args.slice(1),{cwd:root});
  const metrics = JSON.parse(await fs.readFile(path.join(folder,'metrics.json'),'utf8'));
  for (const [key,request] of requests) {
    const m = metrics[key];
    if (m?.tex !== request.tex || m.color !== request.color) throw Error('公式度量不匹配 ' + request.tex);
    const svg = await fs.readFile(path.join(folder,key+'.svg'),'utf8');
    const png = await fs.readFile(path.join(folder,key+'.png'));
    requests.set(key,{...m,key,svg,png});
  }
  return requests;
}

// 公式前后的空白由相邻字符决定，不把源码中分隔中英文的空格重复计入宽度。
function gap(prev, current) {
  if (!prev) return 0;
  if (current.tex) return /[，。；、：？！“（]$/.test(prev.text) ? 0.10 : 0.18;
  return /^[，。；、：？！）”]/.test(current.text) ? 0.10 : 0.17;
}

function layout(item, formulas) {
  const {name,x,y,w,h,pt,text,bold,align='left',color,mathScale=1.1} = item;
  const em = pt*96/72;
  const parts = split(text);
  const pure = parts.length===1 && parts[0].tex;
  ctx.font = (bold?'bold ':'') + '100px "Microsoft YaHei"';
  let advance = 0;
  for (const [i,p] of parts.entries()) {
    advance += gap(parts[i-1], p)*em;
    p.x = advance;
    if (p.tex) {
      const m = formulas.get(keyFor(p.tex,color));
      if (!m) throw Error(name + ' 未登记公式或颜色 ' + p.tex + ' #' + hex(color));
      p.asset = m;
      p.scale = mathScale*em/m.em;
      p.width = m.advance*p.scale;
    } else p.width = ctx.measureText(p.text).width*em/100;
    advance += p.width;
  }
  const offset = {left:0,center:0.5,right:1}[align];
  if (offset===undefined || !Number.isFinite(advance) || advance>w+0.01)
    throw Error(name + ' 排版宽度 ' + advance.toFixed(1) + ' px，可用 ' + w + ' px，' + text);
  for (const p of parts) {
    p.x += x + (w-advance)*offset;
    if (!p.tex) continue;
    const {scale:u,asset:m} = p;
    const baseline = y+h/2 + em*(pure ? 0.29*mathScale : 0.35);
    // 空单元格和封面孤立公式按整个公式居中。句中所有公式共享一条基线。
    const top = pure && align==='center' ? y+(h-m.height*u)/2 : baseline-m.baseline*u;
    p.position = {left:p.x-m.pad*u, top, width:m.width*u, height:m.height*u};
    if (top+m.pad*u < y-0.5 || top+(m.height-m.pad)*u > y+h+0.5)
      throw Error(name + ' 公式超出行高 ' + h + ' px，' + p.tex);
  }
  return parts;
}

const xmlEscape = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;')
  .replaceAll('>','&gt;').replaceAll('"','&quot;');

// Artifact Tool 导出 PNG 后，用图片的唯一名称定位公式，保留非公式图片及其关系不变。
async function embed(zip, drawings) {
  if (!drawings.size) return 0;
  const types = '[Content_Types].xml';
  const content = await zip.file(types).async('string');
  if (!/<Default\b[^>]*\bExtension="svg"/i.test(content))
    zip.file(types,content.replace('</Types>','<Default Extension="svg" ContentType="image/svg+xml"/></Types>'));
  const seen = new Set();
  for (const file of zip.file(/^ppt\/slides\/slide\d+\.xml$/)) {
    const relName = 'ppt/slides/_rels/'+path.posix.basename(file.name)+'.rels';
    const source = await file.async('string');
    const media = new Map();
    let rel = await zip.file(relName).async('string');
    let seq = 0;
    const xml = source.replace(/<p:pic\b[^>]*>[\s\S]*?<\/p:pic>/g, pic => {
      const name = pic.match(/<p:cNvPr\b[^>]*\bname="([^"]*)"/)?.[1];
      const m = drawings.get(name);
      if (!m) return pic;
      if (seen.has(name)) throw Error('公式图片重名 ' + name);
      seen.add(name);
      // 各页独立创建关系，同页相同公式可共享一个关系。各页共用同一份 SVG。
      if (!media.has(m.key)) {
        let id;
        do id = 'rTex'+(++seq); while (rel.includes('Id="'+id+'"'));
        media.set(m.key,id);
        const asset = 'tex-'+m.key+'.svg';
        zip.file('ppt/media/'+asset,m.svg);
        rel = rel.replace('</Relationships>', '<Relationship Id="'+id+'" '+
          'Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" '+
          'Target="../media/'+asset+'"/></Relationships>');
      }
      const ext = '<a:extLst><a:ext uri="{96DAC541-7B7A-43D3-8B79-37D633B846F1}">'+
        '<asvg:svgBlip xmlns:asvg="http://schemas.microsoft.com/office/drawing/2016/SVG/main" '+
        'r:embed="'+media.get(m.key)+'"/></a:ext></a:extLst>';
      const out = pic.replace(/<a:blip\b([^>]*?)\s*\/>/, (_,attrs)=>'<a:blip'+attrs+'>'+ext+'</a:blip>')
        .replace(/<p:cNvPr\b([^>]*?)(\/?)>/, (_,attrs,slash)=>'<p:cNvPr'+
          attrs.replace(/ descr="[^"]*"/g,'')+' descr="'+xmlEscape(m.tex)+'"'+slash+'>');
      if (!out.includes(ext)) throw Error('无法为公式嵌入 SVG ' + m.tex);
      return out;
    });
    if (media.size) {
      zip.file(file.name,xml);
      zip.file(relName,rel);
    }
  }
  if (seen.size!==drawings.size) throw Error('公式图片数量不符 '+seen.size+'/'+drawings.size);
  return seen.size;
}

// extraLabels 供封面等不在 page.items 里的内容使用。所有调用均只读取原始页面数据。
export async function prepareMath(pages, dir, extraLabels=[]) {
  const formulas = await render(pages,dir,extraLabels);
  const drawings = new Map();
  function label(slide, item, plainLabel) {
    if (!item.text.includes('$')) return plainLabel(slide,item);
    for (const p of layout(item,formulas)) {
      if (p.tex) {
        const m = p.asset;
        const image = slide.images.add({blob:m.png,contentType:'image/png',alt:m.tex,position:p.position});
        const name = 'TeX '+(drawings.size+1)+' '+m.key;
        image.name = name;
        drawings.set(name,m);
      } else {
        // PowerPoint 的 BoundWidth 包含约 0.3 em 末尾空白。仅放宽透明框，后续位置按字宽算。
        plainLabel(slide,{...item,text:p.text,x:p.x,w:p.width+0.34*item.pt*96/72,align:'left'});
      }
    }
  }
  function values(item) {
    return item.rows.map(row=>row.map(text=>
      typeof text==='string' && text.includes('$') ? split(text).find(p=>p.text)?.text ?? '' : text));
  }
  function cell(slide, item, i, j, style, plainLabel) {
    const text = item.rows[i][j];
    if (typeof text!=='string' || !text.includes('$')) return;
    const {cell,...font} = style;
    const x = item.x+sum(item.widths.slice(0,j)), y = item.y+sum(item.heights.slice(0,i));
    const w = item.widths[j], h = item.heights[i];
    const name = item.name+'['+i+','+j+']';
    let native = true;
    label(slide,{...font,name,x,y,w,h,align:'center',text},(s,run)=>{
      if (!native) return plainLabel(s,run);
      // 混排时将首段文字留在原生居中单元格，调整内边距给公式让位。
      native = false;
      const width = run.w-0.34*run.pt*96/72;
      const shift = 2*(run.x-x)+width-w;
      cell.margins = {top:0,bottom:0,left:Math.max(0,shift),right:Math.max(0,-shift)};
    });
  }
  return {label,values,cell,embed:zip=>embed(zip,drawings)};
}
