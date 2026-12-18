// 封面不走正文的 items，单独登记单项式和中心等式，保证测量、排版使用同一份公式。
const powers = [
  String.raw`$1$`, String.raw`$x$`, String.raw`$x^2$`, String.raw`$x^3$`,
  String.raw`$x^4$`, String.raw`$x^5$`, String.raw`$x^6$`,
].map((text,i)=>({text,color:i?'ink':'orange'}));
const identity = {text:String.raw`$x^7=1$`,color:'ink'};
export const extraLabels = [...powers,identity];

// 坐标为 1280 × 720 画布上的像素，字号为磅。
export async function compose({ presentation: deck, input, math }) {
  const font = 'Microsoft YaHei';
  const ink = '#16354A', muted = '#496477', orange = '#924217', white = '#FFFFFF';
  const colors = { ink, muted, orange, white };
  const invisible = {style:'solid', fill:'none', width:0};
  const frame = (left, top, width, height) => ({left, top, width, height});
  const textStyle = (pt, tone, bold=false, align='left') => ({
    typeface:font, fontSize:pt+'pt', bold, color:colors[tone] || tone || ink,
    alignment:align, verticalAlignment:'middle', wrap:'none', autoFit:'none', insets:0,
  });
  const label = (slide,item) => math.label(slide,item,plainLabel);
  function plainLabel(slide, {name,x,y,w,h,pt,text,color='ink',bold=false,align='left'}) {
    const s = slide.shapes.add({name, geometry:'textbox',position:frame(x,y,w,h),
      line:invisible, fill:'none'});
    s.text = text;
    s.text.style = textStyle(pt,color,bold,align);
    return s;
  }
  function cover(slide, record) {
    const [main,sub] = record.title.split('——');
    label(slide,{name:'Course',x:66,y:163,w:600,h:48,pt:20,text:'抽象代数课程汇报',color:'orange',bold:true});
    label(slide,{name:'Title',x:62,y:239,w:715,h:100,pt:42,text:main,bold:true});
    label(slide,{name:'Subtitle',x:62,y:344,w:700,h:82,pt:35,text:'——'+sub});
    label(slide,{name:'Question',x:66,y:489,w:700,h:66,pt:21,text:'收到 1101001，至多错一位。哪一位错了？',color:'muted'});

    // 沿用报告封面的循环构图。七个点准确落在同一个圆上，每点标出对应的单项式。
    const cx=991, cy=360, radius=168;
    const circle=(name,x,y,r,fill,line)=>slide.shapes.add({
      name,geometry:'ellipse',position:frame(x-r,y-r,2*r,2*r),fill,line});
    circle('循环右移轨道',cx,cy,radius,'none',{style:'solid',fill:'#7B9BAE',width:2.2});
    powers.forEach((power,i)=>{
      const a = i*2*Math.PI/7, dx=Math.sin(a), dy=-Math.cos(a);
      circle('位置 '+(i+1),cx+radius*dx,cy+radius*dy,i?7:11,i?ink:orange,invisible);
      label(slide,{name:'单项式 '+i,x:cx+(radius+49)*dx-41,y:cy+(radius+47)*dy-29,
        w:82,h:58,pt:24,...power,bold:true,align:'center'});
    });
    label(slide,{name:'循环恒等式',x:cx-125,y:cy-52,w:250,h:104,pt:41,...identity,bold:true,align:'center'});
  }
  function table(slide,item){
    const {name,x,y,widths,heights,rows,type,header=true}=item;
    const sum = a=>a.reduce((s,v)=>s+v,0);
    if (heights.length!==rows.length || rows.some(r=>r.length!==widths.length)) throw Error(name);
    const t=slide.tables.add({rows:rows.length,columns:widths.length,left:x,top:y,
      width:sum(widths),height:sum(heights),columnWidths:widths,values:math.values(item)});
    t.name=name;
    t.styleOptions={headerRow:false,bandedRows:false,firstColumn:false,lastColumn:false,
      bandedColumns:false,totalRow:false};
    const hair={style:'solid',width:1.4,fill:'#BBCFD8'};
    const fine={style:'solid',width:1,fill:'#D1DFE5'};
    const n = rows.length-1;
    rows.forEach((row,i)=>{
      t.rows[i].height=heights[i];
      row.forEach((v,j)=>{
        const heading=header && i===0;
        let pt=heading?18:26, bold=heading, col=heading?muted:ink, fill=heading?'#EAF1F4':white,align='center';
        if(j===0) {pt=type==='basis'&&!heading?22:18; bold=true;}
        const code = type==='shift'||type==='error';
        if(code){fill=white;col=ink;pt=j===0?18:25;bold=j===0;}
        const pick = (type==='parity'||type==='basis') && [1,3,4,5].includes(j);
        if(pick||type==='syndrome'&&j===7) {
          col=orange; bold=true;fill=heading?'#F9E4D4':'#FFF5EC';
        }
        if(type==='parity' && j>=8 && !heading){pt=22;bold=true;col=row[9]==='奇'?orange:ink;}
        if(type==='syndrome'&&j===2) {fill=i?'#EFF5F8':'#DBE9F0';col=ink;bold=true;}
        if(type==='shift'&&(i===0&&j===row.length-1||i===1&&j===1)) {
          col=orange;bold=true;fill='#FFF1E5';
        }
        if(type==='stats') {
          pt=i&&j?22:18;
          if(j)align='right';
          if(i===n&&(j===0||j===2||j===4)){col=orange;bold=true;}
        }
        if(type==='error') {
          pt=j?22:18;
          if(i===1&&[1,2].includes(j)||i===2&&j===4){col=orange;bold=true;fill='#FFF1E5';}
        }
        const cell = t.getCell(i,j);
        cell.fill=fill;
        cell.margins={top:0,bottom:0,left:3,right:align==='right'?15:3};
        cell.anchor='center';
        cell.borders={top:i===0?hair:fine,bottom:i===n?hair:fine,left:invisible,right:invisible};
        cell.text.style=textStyle(pt,col,bold,align);
        math.cell(slide,item,i,j,{pt,color:col,bold,cell},plainLabel);
      });
    });
  }
  let layout=deck.layouts.items.find(l=>l.name==='正文问题');
  if(!layout && input.pages.some(p=>p.number>1)){
    const master=deck.masters.add('抽象代数');
    layout=deck.layouts.add('正文问题');
    layout.setParentLayoutId(master.id);
    const title = layout.placeholders.add({name:'Title',type:'title',index:0,
      position:frame(64,48,1152,76),geometry:'textbox',text:'标题'});
    title.text.style=textStyle(34,ink,true);
    for (let level=0;level<=9;level++) title.levelsStyles.push({
      level,paragraphStyle:{tabStops:[],bulletCharacter:''}});
  }
  for(const page of input.pages){
    let slide;
    const exists=deck.slides.items[page.number-1];
    if(exists){
      if(page.number!==1&&!input.revise)throw Error('页面已存在');
      slide=exists;
      if(input.revise){
        for(const image of [...slide.images.items]) if(image.name.startsWith('TeX ')) image.delete();
        for(const t of [...slide.tables.items]) t.delete();
        for(const s of [...slide.shapes.items]) s.delete();
      }
    } else {
      if(deck.slides.items.length!==page.number-1) throw Error('页序有误');
      slide=deck.slides.add({width:1280,height:720,...(page.number===1?{}:{layoutId:layout.id})});
    }
    slide.background.fill=white;
    if(page.number===1)cover(slide,page);
    else {
      slide.placeholders.add({name:'Title',type:'title',index:0,text:page.title});
      for(const item of page.items) item.kind==='table'?table(slide,item):label(slide,item);
    }
    slide.speakerNotes.text = page.notes;
  }
  return deck.slides.items.map(s=>[s.shapes.items.length,s.tables.items.length]);
}
