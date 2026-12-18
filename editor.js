import { catalog, icons } from './catalog.js';
// Drawvoco — independent local SVG editor.
const $=id=>document.getElementById(id), svg=$('canvas'), world=$('world'), ns='http://www.w3.org/2000/svg', key='drawvoco-pro-svg-v1';
let objects=[], tool='select', selected=new Set(), drag=null, z=1, pan={x:0,y:0}, past=[], next=[];
try{objects=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(objects))objects=[]}catch{objects=[]}
let propertiesOpen=false;
const initialDefaults=Object.freeze({color:'#000000',width:2,fill:'transparent',style:'solid',fontSize:18,fontFamily:'sans',rounded:false});
const defaults={...initialDefaults};
// Pending appearance applies only to the next newly created object.
function resetDefaults(){for(const k of Object.keys(defaults))delete defaults[k];Object.assign(defaults,initialDefaults);lastFillColor='#ffffff'}
function chooseTool(id){finishStrokeSession();finishFillSession();if(id==='erase'&&selected.size){if(drag||textEdit)return;resetDefaults();propertiesOpen=false;tool='select';deleteSelection();return}resetDefaults();propertiesOpen=false;tool=id;selectOnly();render()}
const fontSizes=[14,18,28], fontFamilies={sans:'system-ui, sans-serif',serif:'Georgia, serif'};
const textSize=o=>fontSizes.includes(o.fontSize)?o.fontSize:18;
const textFamily=o=>o.fontFamily==='serif'?fontFamilies.serif:fontFamilies.sans;
const textLine=o=>Math.ceil(textSize(o)*1.22);
const drawingTools=new Set(['rect','ellipse','arrow','line','pen','text']);
const supportedKinds=new Set([...drawingTools,'diamond']); // Preserve previously saved diamonds.
const fillTools=new Set(['rect','ellipse','diamond']);
let lastFillColor='#ffffff', fillSession=null, strokeSession=null;
const validFillColor=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v);
const fillTargets=()=>selected.size?objects.filter(o=>selected.has(o.id)&&fillTools.has(o.kind)):(fillTools.has(tool)?[defaults]:[]);
const fillColor=o=>validFillColor(o?.fill)?o.fill:validFillColor(o?.lastFillColor)?o.lastFillColor:lastFillColor;
function renderFillControls(){
  const targets=fillTargets(), first=targets[0];
  const noFill=targets.length>0&&targets.every(o=>!validFillColor(o.fill));
  const mixed=targets.some(o=>validFillColor(o.fill))&&!targets.every(o=>o.fill===first.fill);
  for(const suffix of ['', '-multi']){
    const row=$('fill-row'+suffix),picker=$('fill'+suffix),toggle=$('transparent'+suffix);
    row.hidden=!targets.length;
    if(!targets.length)continue;
    if(fillSession?.picker!==picker)picker.value=fillColor(first);
    toggle.setAttribute('aria-pressed',String(noFill));
    toggle.title=noFill?'Restaurar relleno':'Sin relleno';
    toggle.setAttribute('aria-label',toggle.title);
    row.dataset.mixed=String(mixed);
    updatePalette('palette-fill'+suffix,noFill||mixed?null:fillColor(first));
  }
}
function finishStrokeSession(){
  if(!strokeSession)return;
  const old=strokeSession.old;strokeSession=null;commit(old);
}
function applyStrokeColor(picker,final=false){
  const value=picker.value;
  if(!validFillColor(value))return;
  finishFillSession();
  const o=selectedObject();
  if(!o&&(selected.size||!drawingTools.has(tool)))return;
  if(!strokeSession)strokeSession={old:snap()};
  if(o)o.color=value;else defaults.color=value;
  if(final)finishStrokeSession();else render();
}
function finishFillSession(){
  if(!fillSession)return;
  const old=fillSession.old;fillSession=null;
  commit(old);
}
function applyFillColor(picker,final=false){
  const value=picker.value;
  if(!validFillColor(value))return;
  finishStrokeSession();
  if(fillSession&&fillSession.picker!==picker)finishFillSession();
  if(!fillSession)fillSession={picker,old:snap()};
  lastFillColor=value;
  for(const o of fillTargets()){o.fill=value;o.lastFillColor=value}
  if(final)finishFillSession();else render();
}
function toggleFill(){
  finishFillSession();
  const targets=fillTargets();
  if(!targets.length)return;
  const old=snap(),enable=targets.every(o=>!validFillColor(o.fill));
  for(const o of targets){
    if(enable)o.fill=fillColor(o);
    else{if(validFillColor(o.fill))o.lastFillColor=o.fill;o.fill='transparent'}
  }
  commit(old);
}
const snap=()=>JSON.stringify(objects);
// Session-local clipboard: copies are independent of later edits to the originals.
let clipboard=[],pasteCount=0;
function copySelection(){
  const source=objects.filter(o=>selected.has(o.id));
  if(!source.length)return false;
  clipboard=JSON.parse(JSON.stringify(source));pasteCount=0;return true;
}
function pasteSelection(){
  if(!clipboard.length||objects.length+clipboard.length>2000)return false;
  const old=snap(),offset=20*(++pasteCount)/z;
  const copies=JSON.parse(JSON.stringify(clipboard)).map(o=>({...o,id:crypto.randomUUID(),x:o.x+offset,y:o.y+offset}));
  objects.push(...copies);selected=new Set(copies.map(o=>o.id));tool='select';commit(old);return true;
}
function historyStep(from,to){
  if(drag||textEdit||touches.size||mouseTextTap)return false;
  finishStrokeSession();finishFillSession();
  if(!from.length)return false;
  to.push(snap());objects=JSON.parse(from.pop());selectOnly();save();render();return true;
}
function undo(){return historyStep(past,next)}
function redo(){return historyStep(next,past)}
const selectOnly=id=>{selected=new Set(id?[id]:[])};
const selectedObject=()=>selected.size===1?objects.find(o=>selected.has(o.id)):undefined;
const selectionBox=(a,b)=>({x:Math.min(a.x,b.x),y:Math.min(a.y,b.y),width:Math.abs(b.x-a.x),height:Math.abs(b.y-a.y)});
// Transform SVG bounding boxes into scene coordinates, including rotated rectangles.
function sceneBounds(g){
  const b=g.getBBox(),m=g.transform.baseVal.consolidate()?.matrix;
  const points=[[b.x,b.y],[b.x+b.width,b.y],[b.x,b.y+b.height],[b.x+b.width,b.y+b.height]].map(([x,y])=>m?{x:m.a*x+m.c*y+m.e,y:m.b*x+m.d*y+m.f}:{x,y});
  const xs=points.map(p=>p.x),ys=points.map(p=>p.y);
  return {x:Math.min(...xs),y:Math.min(...ys),width:Math.max(...xs)-Math.min(...xs),height:Math.max(...ys)-Math.min(...ys)};
}
function marqueeSelection(a,b){
  const r=selectionBox(a,b),eps=1/z;
  return new Set([...world.children].filter(g=>g.hasAttribute('data-id')).filter(g=>{
    const q=sceneBounds(g);
    return q.x>=r.x-eps&&q.y>=r.y-eps&&q.x+q.width<=r.x+r.width+eps&&q.y+q.height<=r.y+r.height+eps;
  }).map(g=>g.getAttribute('data-id')));
}
function deleteSelection(){
  if(!selected.size||drag||textEdit)return;
  const old=snap();objects=objects.filter(o=>!selected.has(o.id));selectOnly();commit(old);
}
function save(){try{localStorage.setItem(key,snap())}catch{$('notice').textContent='Error de guardado local'}}
function commit(old){if(old!==snap()){past.push(old);next=[];save()}render()}
function node(tag,a,p){const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(a))n.setAttribute(k,v);p.append(n);return n}
const tools=[['select','Selección',null],['hand','Mover lienzo','✥'],['rect','Rectángulo','□'],['ellipse','Elipse','○'],['arrow','Flecha','↗'],['line','Línea','╱'],['pen','Dibujo libre','✎'],['text','Texto','T'],['erase','Borrador',null]];
for(const [id,label,icon] of tools){let b=document.createElement('button');if(id==='select'){const s=node('svg',{viewBox:'0 0 24 24','aria-hidden':'true',focusable:'false'},b);node('path',{d:'M4 3l15 10-7 1.5-3 6.5L4 3Z'},s)}else if(id==='erase'){const s=node('svg',{viewBox:'0 0 24 24','aria-hidden':'true',focusable:'false'},b);node('path',{d:'M7 20 3.8 16.8a2 2 0 0 1 0-2.8L14 3.8a2 2 0 0 1 2.8 0l4.4 4.4a2 2 0 0 1 0 2.8L12.2 20H7Z M9 9l8 8 M12 20h9'},s)}else{b.textContent=icon;b.style.fontSize='22px'};b.title=label;b.setAttribute('aria-label',label);b.dataset.tool=id;b.onclick=()=>chooseTool(id);$('tools').append(b)}
function bounds(o){return {x:Math.min(o.x,o.x+o.w),y:Math.min(o.y,o.y+o.h),width:Math.abs(o.w),height:Math.abs(o.h)}}

// Geometry is stored in scene coordinates; rotation uses the object's local center.
function localBounds(o){
  if(o.kind==='pen'&&o.points?.length){
    let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
    for(const p of o.points){minX=Math.min(minX,p.x);minY=Math.min(minY,p.y);maxX=Math.max(maxX,p.x);maxY=Math.max(maxY,p.y)}
    return {x:o.x+minX,y:o.y+minY,width:maxX-minX,height:maxY-minY};
  }
  return bounds(o);
}
const centerOf=b=>({x:b.x+b.width/2,y:b.y+b.height/2});
function rotateVector(x,y,a){const t=a*Math.PI/180,c=Math.cos(t),s=Math.sin(t);return {x:x*c-y*s,y:x*s+y*c}}
function rotatePoint(p,c,a){const v=rotateVector(p.x-c.x,p.y-c.y,a);return {x:c.x+v.x,y:c.y+v.y}}
function objectAngle(o){return Number.isFinite(o.rotation)?o.rotation:0}
function worldBounds(o){
  const b=localBounds(o),c=centerOf(b),a=objectAngle(o);
  const pts=[[b.x,b.y],[b.x+b.width,b.y],[b.x,b.y+b.height],[b.x+b.width,b.y+b.height]].map(([x,y])=>rotatePoint({x,y},c,a));
  const xs=pts.map(p=>p.x),ys=pts.map(p=>p.y);
  return {x:Math.min(...xs),y:Math.min(...ys),width:Math.max(...xs)-Math.min(...xs),height:Math.max(...ys)-Math.min(...ys)};
}
function selectionFrame(items){
  if(items.length===1){const b=localBounds(items[0]);return {...b,angle:objectAngle(items[0])}}
  const bs=items.map(worldBounds),x=Math.min(...bs.map(b=>b.x)),y=Math.min(...bs.map(b=>b.y));
  return {x,y,width:Math.max(...bs.map(b=>b.x+b.width))-x,height:Math.max(...bs.map(b=>b.y+b.height))-y,angle:0};
}
const isLine=o=>o.kind==='line'||o.kind==='arrow';
const proportional=o=>['icon','text','pen'].includes(o.kind);
function framePoint(f,nx,ny){return rotatePoint({x:f.x+f.width*nx,y:f.y+f.height*ny},centerOf(f),f.angle)}
function drawHandles(){
  const items=objects.filter(o=>selected.has(o.id));if(!items.length||tool!=='select'||textEdit||drag?.kind==='marquee')return;
  const f=selectionFrame(items),c=centerOf(f),layer=node('g',{'data-selection-ui':'true'},world);
  const outline=node('rect',{x:f.x,y:f.y,width:Math.max(.01,f.width),height:Math.max(.01,f.height),stroke:'#778495','stroke-width':1/z,'stroke-dasharray':4/z+' '+3/z,fill:'none','pointer-events':'none'},layer);
  if(f.angle)outline.setAttribute('transform','rotate('+f.angle+' '+c.x+' '+c.y+')');
  const handle=(p,name,cursor,round=false)=>{
    const g=node('g',{'data-handle':name,'style':'cursor:'+cursor},layer);
    node('circle',{cx:p.x,cy:p.y,r:14/z,fill:'transparent','pointer-events':'all'},g);
    if(round)node('circle',{cx:p.x,cy:p.y,r:5/z,fill:'#fff',stroke:'#778495','stroke-width':1.4/z,'pointer-events':'none'},g);
    else node('rect',{x:p.x-4/z,y:p.y-4/z,width:8/z,height:8/z,rx:1/z,fill:'#fff',stroke:'#778495','stroke-width':1.4/z,'pointer-events':'none'},g);
  };
  if(items.length===1&&isLine(items[0])){
    const o=items[0],b=localBounds(o),cc=centerOf(b);
    handle(rotatePoint({x:o.x,y:o.y},cc,f.angle),'start','crosshair');
    handle(rotatePoint({x:o.x+o.w,y:o.y+o.h},cc,f.angle),'end','crosshair');
  }else{
    const handles=[['nw',0,0,'nwse-resize'],['ne',1,0,'nesw-resize'],['se',1,1,'nwse-resize'],['sw',0,1,'nesw-resize']];
    if(items.length===1&&!proportional(items[0]))handles.push(['n',.5,0,'ns-resize'],['s',.5,1,'ns-resize'],['w',0,.5,'ew-resize'],['e',1,.5,'ew-resize']);
    for(const [name,nx,ny,cursor] of handles)handle(framePoint(f,nx,ny),name,cursor);
  }
  const top=framePoint(f,.5,0),v=rotateVector(0,-29/z,f.angle),rot={x:top.x+v.x,y:top.y+v.y};
  node('line',{x1:top.x,y1:top.y,x2:rot.x,y2:rot.y,stroke:'#778495','stroke-width':1/z,'pointer-events':'none'},layer);
  handle(rot,'rotate','grab',true);
}
function beginTransform(name,p,old){
  const items=JSON.parse(JSON.stringify(objects.filter(o=>selected.has(o.id))));
  const f=selectionFrame(items),c=centerOf(f);
  return {kind:'transform',name,items,frame:f,center:c,start:p,old,previous:new Set(selected)};
}
function scaleObject(o,sx,sy){
  if(o.kind==='pen'){o.points=o.points.map(p=>({x:p.x*sx,y:p.y*sy}));o.w*=sx;o.h*=sy}
  else {o.w*=sx;o.h*=sy}
  if(o.kind==='text')o.textScale=(o.textScale||1)*sx;
}
function moveCenter(o,c){const now=centerOf(localBounds(o));o.x+=c.x-now.x;o.y+=c.y-now.y}
function applyTransform(d,p,shift){
  const f=d.frame,c=d.center,originals=d.items;
  if(d.name==='rotate'){
    let delta=(Math.atan2(p.y-c.y,p.x-c.x)-Math.atan2(d.start.y-c.y,d.start.x-c.x))*180/Math.PI;
    if(shift)delta=Math.round((f.angle+delta)/15)*15-f.angle;
    for(const original of originals){
      const o=JSON.parse(JSON.stringify(original)),cc=centerOf(localBounds(original));
      o.rotation=(objectAngle(original)+delta)%360;
      moveCenter(o,rotatePoint(cc,c,delta));
      Object.assign(objects.find(v=>v.id===o.id),o);
    }
    return;
  }
  if(d.name==='start'||d.name==='end'){
    const original=originals[0],o=JSON.parse(JSON.stringify(original)),cc=centerOf(localBounds(original));
    const a=rotatePoint({x:original.x,y:original.y},cc,f.angle),b=rotatePoint({x:original.x+original.w,y:original.y+original.h},cc,f.angle);
    const target=d.name==='start'?a:b;
    target.x+=p.x-d.start.x;target.y+=p.y-d.start.y;
    if(shift){const fixed=d.name==='start'?b:a,len=Math.hypot(target.x-fixed.x,target.y-fixed.y),ang=Math.round(Math.atan2(target.y-fixed.y,target.x-fixed.x)/(Math.PI/12))*Math.PI/12;target.x=fixed.x+len*Math.cos(ang);target.y=fixed.y+len*Math.sin(ang)}
    Object.assign(o,{x:a.x,y:a.y,w:b.x-a.x,h:b.y-a.y,rotation:0});Object.assign(objects.find(v=>v.id===o.id),o);return;
  }
  const h=d.name,hx=h.includes('w')?0:h.includes('e')?1:.5,hy=h.includes('n')?0:h.includes('s')?1:.5;
  const anchor=framePoint(f,1-hx,1-hy),v=rotateVector(p.x-d.start.x,p.y-d.start.y,-f.angle);
  const w=Math.max(f.width,.01),hh=Math.max(f.height,.01);
  let sx=hx===.5?1:Math.max(.03,(w+v.x*(hx===0?-1:1))/w),sy=hy===.5?1:Math.max(.03,(hh+v.y*(hy===0?-1:1))/hh);
  if(originals.length>1||proportional(originals[0])||shift){
    const dx=(hx-.5)*2*w,dy=(hy-.5)*2*hh,den=dx*dx+dy*dy;
    const k=den?Math.max(.03,1+(v.x*dx+v.y*dy)/den):1;sx=sy=k;
  }
  sx=Math.min(sx,100);sy=Math.min(sy,100);
  for(const original of originals){
    const o=JSON.parse(JSON.stringify(original)),cc=centerOf(localBounds(original)),q=rotateVector(cc.x-anchor.x,cc.y-anchor.y,-f.angle);
    const dest=rotateVector(q.x*sx,q.y*sy,f.angle);
    scaleObject(o,sx,sy);moveCenter(o,{x:anchor.x+dest.x,y:anchor.y+dest.y});
    Object.assign(objects.find(v=>v.id===o.id),o);
  }
}

function paint(o,p){const g=node('g',{'data-id':o.id,stroke:o.color,'stroke-width':o.width,'stroke-dasharray':o.style==='dash'?`${4*o.width} ${2.5*o.width}`:o.style==='dot'?`${Math.max(.1,o.width*.15)} ${2.5*o.width}`:'none',fill:'none','stroke-linejoin':'round','stroke-linecap':'round'},p),b=bounds(o);
const cc=centerOf(localBounds(o));if(objectAngle(o)%360)g.setAttribute('transform',`rotate(${objectAngle(o)} ${cc.x} ${cc.y})`);
if(o.kind==='rect'){node('rect',{...b,rx:o.rounded===true?Math.min(12,b.width/2,b.height/2):0,fill:o.fill||'transparent'},g)}
if(o.kind==='ellipse')node('ellipse',{cx:b.x+b.width/2,cy:b.y+b.height/2,rx:b.width/2,ry:b.height/2,fill:o.fill||'transparent'},g);
if(o.kind==='diamond')node('polygon',{points:[ [b.x+b.width/2,b.y],[b.x+b.width,b.y+b.height/2],[b.x+b.width/2,b.y+b.height],[b.x,b.y+b.height/2]].map(a=>a.join(',')).join(' '),fill:o.fill||'transparent'},g);
if(['line','arrow'].includes(o.kind)){let x=o.x+o.w,y=o.y+o.h;node('line',{x1:o.x,y1:o.y,x2:x,y2:y},g);if(o.kind==='arrow'){let a=Math.atan2(o.h,o.w);node('polyline',{points:[[x-12*Math.cos(a-.45),y-12*Math.sin(a-.45)],[x,y],[x-12*Math.cos(a+.45),y-12*Math.sin(a+.45)]].map(a=>a.join(',')).join(' ')},g)}}
if(o.kind==='pen')node('polyline',{points:o.points.map(a=>(a.x+o.x)+','+(a.y+o.y)).join(' ')},g);
if(o.kind==='text'){const t=node('text',{x:o.x,y:o.y+textSize(o)*(o.textScale||1),fill:o.color,stroke:'none','font-size':textSize(o)*(o.textScale||1),'font-family':textFamily(o),'xml:space':'preserve'},g);o.text.split('\n').forEach((line,i)=>{node('tspan',{x:o.x,dy:i?textLine(o)*(o.textScale||1):0},t).textContent=line||' '})}
if(o.kind==='icon' && icons.has(o.icon)){const b=bounds(o);const inner=node('svg',{x:b.x,y:b.y,width:b.width,height:b.height,viewBox:'0 0 24 24',overflow:'visible'},g);node('rect',{x:0,y:0,width:24,height:24,fill:'transparent',stroke:'none','pointer-events':'all'},inner);node('path',{d:icons.get(o.icon).path,'vector-effect':'non-scaling-stroke'},inner)}
return g}
function render(){world.replaceChildren();world.setAttribute('transform','translate('+pan.x+' '+pan.y+') scale('+z+')');for(const o of objects)paint(o,world);drawHandles();if(drag?.kind==='marquee'){node('rect',{...selectionBox(drag.start,drag.end),fill:'#57C4E5','fill-opacity':'.12',stroke:'#5796b0','stroke-width':1/z,'stroke-dasharray':(4/z)+' '+(3/z),'pointer-events':'none'},world)}
const o=selectedObject(), settings=o||defaults, kind=o?.kind||tool;
const multiple=selected.size>1,available=multiple||!!o||drawingTools.has(tool);if(!available)propertiesOpen=false;$('properties-toggle').disabled=!available;$('properties-toggle').setAttribute('aria-expanded',String(propertiesOpen&&available));$('properties').hidden=!propertiesOpen||multiple||!available;$('multi-properties').hidden=!propertiesOpen||!multiple;$('selection-count').textContent=selected.size+' objetos';if(!strokeSession)$('color').value=settings.color;updatePalette('palette-stroke',settings.color);$('corner-row').hidden=kind!=='rect';updateChoices('corners',settings.rounded===true?'rounded':'square');updateChoices('width',settings.width);for(const b of $('style').children)b.setAttribute('aria-pressed',String(b.dataset.style===(settings.style||'solid')));renderFillControls();$('width-row').hidden=kind==='text';$('style-row').hidden=kind==='text';$('font-size-row').hidden=kind!=='text';$('font-family-row').hidden=kind!=='text';updateChoices('font-size',textSize(settings));updateChoices('font-family',settings.fontFamily==='serif'?'serif':'sans');$('delete').hidden=!o;for(const b of $('tools').children)b.setAttribute('aria-pressed',String(b.dataset.tool===tool));$('zoom').textContent=Math.round(z*100)+'%';$('undo').disabled=!past.length;$('redo').disabled=!next.length}
function pos(e){const r=svg.getBoundingClientRect();return {x:(e.clientX-r.left-pan.x)/z,y:(e.clientY-r.top-pan.y)/z}}
// Inline HTML text editor, positioned in screen coordinates above the SVG.
let textEdit=null, mouseTextTap=null;
const measure=document.createElement('canvas').getContext('2d');
function textMetrics(value,style=defaults){
  const lines=value.split('\n'),scale=style.textScale||1;measure.font=textSize(style)*scale+'px '+textFamily(style);
  return {w:Math.max(1,...lines.map(line=>measure.measureText(line).width)),h:lines.length*textLine(style)*scale};
}
function positionTextEditor(){
  if(!textEdit)return;
  const {input,point,style}=textEdit,r=svg.getBoundingClientRect();
  const x=r.left+pan.x+point.x*z,y=r.top+pan.y+point.y*z;
  const m=textMetrics(input.value,style);
  const available=Math.max(32,r.right-x-8);
  Object.assign(input.style,{left:x+'px',top:y+'px',fontSize:(textSize(style)*(style.textScale||1)*z)+'px',lineHeight:(textLine(style)*(style.textScale||1)*z)+'px',fontFamily:textFamily(style),width:Math.min(available,Math.max(100*z,m.w*z+12))+'px',height:Math.max(24,m.h*z+8)+'px'});
  input.style.height=Math.max(input.scrollHeight,24,m.h*z+8)+'px';
}
function finishTextEditor(cancel=false){
  if(!textEdit)return;
  const {input,point,object,style}=textEdit;textEdit=null;
  const value=input.value.replace(/\r\n?/g,'\n');input.remove();
  if(cancel||!value.trim()){render();return}
  const old=snap(),m=textMetrics(value,style);
  if(object){const current=objects.find(o=>o.id===object.id);if(current)Object.assign(current,{text:value,...m})}
  else {const created={id:crypto.randomUUID(),kind:'text',...point,...style,...m,text:value};objects.push(created);selectOnly(created.id);resetDefaults();}
  if(object)selectOnly(object.id);
  tool='select';propertiesOpen=false;commit(old);
}
function openTextEditor(point,object=null){
  finishTextEditor();
  const input=document.createElement('textarea');
  input.id='inline-text-editor';input.setAttribute('aria-label','Editar texto del lienzo');input.spellcheck=false;input.wrap='off';input.rows=1;
  input.value=object?.text||'';
  const style={...defaults,color:object?.color||defaults.color,fontSize:textSize(object||defaults),textScale:object?.textScale||1,fontFamily:(object||defaults).fontFamily==='serif'?'serif':'sans'};
  Object.assign(input.style,{position:'fixed',zIndex:'10',margin:'0',padding:'0',border:'0',outline:'1px dashed #778495',borderRadius:'2px',background:'#fafafa',color:style.color,fontFamily:textFamily(style),resize:'none',overflow:'hidden',boxSizing:'content-box',touchAction:'auto'});
  document.body.append(input);textEdit={input,point:object?{x:object.x,y:object.y}:point,object,style};
  if(object){const existing=[...world.children].find(n=>n.getAttribute('data-id')===object.id);if(existing)existing.style.visibility='hidden'}
  positionTextEditor();
  input.addEventListener('input',positionTextEditor);
  input.addEventListener('blur',()=>finishTextEditor());
  input.addEventListener('keydown',e=>{if(e.isComposing)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();finishTextEditor(true)}else if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();finishTextEditor()}});
  input.focus({preventScroll:true});if(object)input.setSelectionRange(input.value.length,input.value.length);
}
svg.addEventListener('dblclick',e=>{if(tool!=='select'&&tool!=='text')return;const id=e.target.closest('[data-id]')?.dataset.id;const o=objects.find(o=>o.id===id&&o.kind==='text');if(o){e.preventDefault();openTextEditor({x:o.x,y:o.y},o)}});
window.addEventListener('resize',positionTextEditor);
function singleDown(e){if(drag||e.button!==0)return;finishFillSession();finishStrokeSession();

const p=pos(e),id=e.target.closest('[data-id]')?.dataset.id,old=snap();if(tool==='hand'){drag={kind:'pan',x:e.clientX,y:e.clientY,pan:{...pan}}}else if(tool==='select'){
  const previous=new Set(selected),handle=e.target.closest('[data-handle]')?.dataset.handle;
  if(handle&&selected.size)drag=beginTransform(handle,p,old);
  else if(id){if(!selected.has(id))selectOnly(id);drag={kind:'move',ids:new Set(selected),p,old,previous}}
  else{selectOnly();drag={kind:'marquee',start:p,end:p,previous}}
}else if(tool==='erase'){objects=objects.filter(o=>o.id!==id);selectOnly();commit(old)}else if(tool==='text'){const existing=objects.find(o=>o.id===id&&o.kind==='text');openTextEditor(p,existing);return}else{const o={id:crypto.randomUUID(),kind:tool,...p,w:0,h:0,...defaults,points:[{x:0,y:0}]};objects.push(o);drag={kind:'draw',id:o.id,p,old}}if(drag){drag.pointer=e.pointerId;if(!svg.hasPointerCapture(e.pointerId))svg.setPointerCapture(e.pointerId)}render()}
function singleMove(e){if(!drag||drag.pointer!==e.pointerId)return;const p=pos(e);if(drag.kind==='pan'){pan={x:drag.pan.x+e.clientX-drag.x,y:drag.pan.y+e.clientY-drag.y}}else if(drag.kind==='marquee'){drag.end=p;selected=marqueeSelection(drag.start,p)}
else if(drag.kind==='transform'){applyTransform(drag,p,e.shiftKey)}
else if(drag.kind==='move'){const dx=p.x-drag.p.x,dy=p.y-drag.p.y;for(const o of objects)if(drag.ids.has(o.id)){o.x+=dx;o.y+=dy}drag.p=p}
else{const o=objects.find(o=>o.id===drag.id);if(!o)return;if(o.kind==='pen'){o.points.push({x:p.x-o.x,y:p.y-o.y})}else{o.w=p.x-o.x;o.h=p.y-o.y;if(o.kind==='rect'&&e.shiftKey){const side=Math.max(Math.abs(o.w),Math.abs(o.h));o.w=(o.w<0?-1:1)*side;o.h=(o.h<0?-1:1)*side}}}render()}
function singleUp(e){if(!drag||drag.pointer!==e.pointerId)return;const d=drag;drag=null;if(d.kind==='marquee'){
  const p=pos(e);
  if(Math.hypot(p.x-d.start.x,p.y-d.start.y)*z<4)selectOnly();else selected=marqueeSelection(d.start,p);
  render();
}else if(d.old!==undefined){if(d.kind==='draw')resetDefaults();commit(d.old)}else render()}function singleCancel(e){if(!drag||drag.pointer!==e.pointerId)return;if(drag.old!==undefined)objects=JSON.parse(drag.old);if(drag.previous)selected=drag.previous;drag=null;render()}

/* Touch gestures belong to the SVG only. Defer the first touch until movement
   or release so a two-finger gesture cannot accidentally erase or add text. */
const touches=new Map();
let pinch=null, pendingTouch=null, multiTouch=false;
function localTouch(e){const r=svg.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}}
function touchPair(){return [...touches.values()].slice(0,2)}
function pairGeometry(pair){const [a,b]=pair;return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}}
function startPinch(){
  pendingTouch=null;
  if(drag){if(drag.old!==undefined)objects=JSON.parse(drag.old);else if(drag.kind==='pan')pan={...drag.pan};if(drag.previous)selected=drag.previous;drag=null}
  const g=pairGeometry(touchPair());
  pinch={distance:g.d,scale:z,anchorX:(g.x-pan.x)/z,anchorY:(g.y-pan.y)/z};
  multiTouch=true;render();
}
function updatePinch(){
  if(!pinch||touches.size<2)return;
  const g=pairGeometry(touchPair());
  z=Math.max(.15,Math.min(5,pinch.scale*g.d/pinch.distance));
  pan={x:g.x-pinch.anchorX*z,y:g.y-pinch.anchorY*z};
  render();
}
function rememberTouch(e){
  return {clientX:e.clientX,clientY:e.clientY,pointerId:e.pointerId,button:0,target:e.target};
}
svg.onpointerdown=e=>{
  if(textEdit){e.preventDefault();finishTextEditor();return}
  if(e.pointerType!=='touch'){
    if(touches.size)return;
    if(tool==='text'&&e.button===0){e.preventDefault();mouseTextTap=rememberTouch(e);svg.setPointerCapture(e.pointerId);return}
    singleDown(e);return
  }
  e.preventDefault();
  touches.set(e.pointerId,localTouch(e));
  svg.setPointerCapture(e.pointerId);
  if(touches.size>=2){if(!pinch)startPinch();return}
  if(!multiTouch)pendingTouch=rememberTouch(e);
};
svg.onpointermove=e=>{
  if(e.pointerType!=='touch'){if(!touches.size)singleMove(e);return}
  if(!touches.has(e.pointerId))return;
  e.preventDefault();touches.set(e.pointerId,localTouch(e));
  if(touches.size>=2){updatePinch();return}
  if(multiTouch)return;
  if(pendingTouch){
    if(tool==='text')return;
    if(Math.hypot(e.clientX-pendingTouch.clientX,e.clientY-pendingTouch.clientY)<4)return;
    const first=pendingTouch;pendingTouch=null;singleDown(first);
  }
  singleMove(e);
};
function finishTouch(e,cancelled){
  if(!touches.has(e.pointerId))return;
  e.preventDefault();touches.delete(e.pointerId);
  if(multiTouch){
    if(touches.size>=2)startPinch();
    else pinch=null;
    if(!touches.size){multiTouch=false;pendingTouch=null}
    return;
  }
  if(pendingTouch){
    const first=pendingTouch;pendingTouch=null;
    if(!cancelled&&(tool!=='text'||Math.hypot(e.clientX-first.clientX,e.clientY-first.clientY)<8)){
      // Capture is already active; complete a tap before implicit release.
      singleDown(first);singleUp(e);
    }
  }else if(cancelled)singleCancel(e);else singleUp(e);
}
svg.onpointerup=e=>{
  if(e.pointerType==='touch'){finishTouch(e,false);return}
  if(mouseTextTap?.pointerId===e.pointerId){const first=mouseTextTap;mouseTextTap=null;e.preventDefault();if(tool==='text'&&Math.hypot(e.clientX-first.clientX,e.clientY-first.clientY)<8)singleDown(first);return}
  singleUp(e)
};
svg.onpointercancel=e=>{if(mouseTextTap?.pointerId===e.pointerId)mouseTextTap=null;if(e.pointerType==='touch')finishTouch(e,true);else singleCancel(e)};
svg.addEventListener('lostpointercapture',e=>{if(e.pointerType==='touch'&&touches.has(e.pointerId))finishTouch(e,true)});
/* Safari's legacy gesture events must not zoom the browser over the canvas. */
for(const type of ['gesturestart','gesturechange','gestureend'])svg.addEventListener(type,e=>e.preventDefault(),{passive:false});
function zoom(f){z=Math.max(.15,Math.min(5,z*f));render()}
$('plus').onclick=()=>zoom(1.2);$('minus').onclick=()=>zoom(1/1.2);$('zoom').onclick=()=>{z=1;pan={x:0,y:0};render()};
$('undo').onclick=undo;$('redo').onclick=redo;


$('delete').onclick=deleteSelection;$('delete-multi').onclick=deleteSelection;
function setting(k,v){const o=selectedObject();if(o){const old=snap();o[k]=v;if(o.kind==='text'&&(k==='fontSize'||k==='fontFamily')){if(k==='fontSize')o.textScale=1;Object.assign(o,textMetrics(o.text,o))}commit(old)}else{defaults[k]=v;render()}}
function updateChoices(id,value){for(const b of $(id).children)b.setAttribute('aria-pressed',String(b.dataset.value===String(value)))}
for(const [id,k,convert] of [['corners','rounded',v=>v==='rounded'],['width','width',Number],['font-size','fontSize',Number],['font-family','fontFamily',v=>v]])for(const b of $(id).children)b.onclick=()=>setting(k,convert(b.dataset.value));
// Update the selected object's stroke live, keeping one undo entry per picker session.
$('color').addEventListener('input',e=>applyStrokeColor(e.target));
$('color').addEventListener('change',e=>applyStrokeColor(e.target,true));
$('color').addEventListener('blur',finishStrokeSession);

for(const b of $('style').children)b.onclick=()=>setting('style',b.dataset.style);
for(const suffix of ['', '-multi']){
  const picker=$('fill'+suffix);
  picker.addEventListener('input',()=>applyFillColor(picker));
  picker.addEventListener('change',()=>applyFillColor(picker,true));
  picker.addEventListener('blur',finishFillSession);
  $('transparent'+suffix).onclick=toggleFill;
}
document.addEventListener('pointerdown',e=>{if(fillSession&&e.target!==fillSession.picker)finishFillSession();if(strokeSession&&e.target!==$('color'))finishStrokeSession()},true);
window.addEventListener('pagehide',()=>{if(fillSession)finishFillSession();if(strokeSession)finishStrokeSession()});
/* Native fullscreen: capability detection, no scene or history changes. */
const fullscreenButton=$('fullscreen-toggle'),fullscreenRoot=document.documentElement;
const fullscreenRequest=fullscreenRoot.requestFullscreen||fullscreenRoot.webkitRequestFullscreen;
const fullscreenExit=document.exitFullscreen||document.webkitExitFullscreen;
const fullscreenElement=()=>document.fullscreenElement||document.webkitFullscreenElement||null;
const fullscreenAvailable=()=>Boolean(typeof fullscreenRequest==='function'&&typeof fullscreenExit==='function'&&(document.fullscreenEnabled??document.webkitFullscreenEnabled??true));
let fullscreenPending=false;
function syncFullscreen(){
  const active=Boolean(fullscreenElement()),label=active?'Salir de pantalla completa':'Pantalla completa';
  fullscreenButton.hidden=!active&&!fullscreenAvailable();
  fullscreenButton.disabled=fullscreenPending;
  fullscreenButton.setAttribute('aria-pressed',String(active));
  fullscreenButton.setAttribute('aria-label',label);
  fullscreenButton.title=label;
  $('fullscreen-icon').setAttribute('d',active?'M3 8h5V3m13 5h-5V3M8 21v-5H3m13 5v-5h5':'M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5');
  positionTextEditor();
}
fullscreenButton.onclick=async()=>{
  if(fullscreenPending||(!fullscreenElement()&&!fullscreenAvailable()))return;
  fullscreenPending=true;fullscreenButton.disabled=true;
  try{
    if(fullscreenElement())await fullscreenExit.call(document);
    else await fullscreenRequest.call(fullscreenRoot);
  }catch{
    $('notice').textContent='El navegador no permite cambiar a pantalla completa.';
  }finally{fullscreenPending=false;syncFullscreen()}
};
for(const event of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(event,syncFullscreen);
for(const event of ['fullscreenerror','webkitfullscreenerror'])document.addEventListener(event,()=>{fullscreenPending=false;syncFullscreen();$('notice').textContent='El navegador no permite cambiar a pantalla completa.'});
syncFullscreen();
function setPropertiesOpen(open){propertiesOpen=open;render()}
$('properties-toggle').onclick=()=>setPropertiesOpen(!propertiesOpen);
for(const id of ['properties-close','multi-properties-close'])$(id).onclick=()=>{setPropertiesOpen(false);$('properties-toggle').focus({preventScroll:true})};
function menu(open){$('menu-panel').hidden=!open;$('menu').setAttribute('aria-expanded',String(open))}
$('menu').onclick=()=>menu($('menu-panel').hidden);
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#menu-panel,.top'))menu(false)});
document.addEventListener('keydown',e=>{
  if($('export-dialog').open||e.defaultPrevented||e.isComposing||e.target.isContentEditable||e.target.closest?.('input,textarea,select,[contenteditable]:not([contenteditable="false"])'))return;
  if(drag||textEdit||touches.size||mouseTextTap)return;
  finishStrokeSession();finishFillSession();
  const key=e.key.toLowerCase(),modifier=(e.ctrlKey||e.metaKey)&&!e.altKey;
  if(modifier){
    if(key==='c'&&!e.shiftKey&&selected.size){e.preventDefault();if(!e.repeat)copySelection()}
    else if(key==='v'&&!e.shiftKey&&clipboard.length){e.preventDefault();if(!e.repeat)pasteSelection()}
    else if(key==='z'){e.preventDefault();if(e.shiftKey)redo();else undo()}
    else if(key==='y'&&!e.shiftKey){e.preventDefault();redo()}
    return;
  }
  if(e.key==='Delete'&&selected.size){e.preventDefault();deleteSelection()}
  if(e.key==='Escape'){menu(false);library(false);propertiesOpen=false;selectOnly();render()}
});
$('save-editable').onclick=()=>openExport('json');
$('load-editable').onclick=()=>{menu(false);$('file').click()};
$('file').onchange=async e=>{try{const f=e.target.files[0];if(!f)return;if(f.size>5000000)throw Error('Archivo demasiado grande');const data=JSON.parse(await f.text());if(data.version!==1||!Array.isArray(data.objects)||data.objects.length>2000)throw Error('Formato incompatible');const valid=data.objects.every(o=>o&&(supportedKinds.has(o.kind)||(o.kind==='icon'&&icons.has(o.icon)&&o.w>0&&o.h>0))&&(o.rotation===undefined||Number.isFinite(o.rotation))&&(o.textScale===undefined||(Number.isFinite(o.textScale)&&o.textScale>0))&&typeof o.id==='string'&&[o.x,o.y,o.w,o.h,o.width].every(Number.isFinite)&&typeof o.color==='string'&&/^#[0-9a-f]{6}$/i.test(o.color)&&(!o.fill||o.fill==='transparent'||/^#[0-9a-f]{6}$/i.test(o.fill))&&(!o.style||['solid','dash','dot'].includes(o.style))&&(o.kind!=='text'||typeof o.text==='string')&&(o.kind!=='pen'||Array.isArray(o.points)&&o.points.every(p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y))));if(!valid)throw Error('Dibujo no válido');if(objects.length&&!confirm('¿Reemplazar la pizarra actual?'))return;const old=snap();objects=data.objects;selectOnly();commit(old)}catch(err){$('notice').textContent='No se pudo abrir el dibujo.'}finally{e.target.value=''}};

$('clear').onclick=()=>{menu(false);if(objects.length&&confirm('¿Nueva pizarra?')){const old=snap();objects=[];selectOnly();commit(old)}};
// Export the local scene without selection handles or viewport transforms.
const exportDialog=$('export-dialog'),exportForm=$('export-form');let exportMode='png',exportBusy=false,lastFilename='Mi pizarra';
function filename(value,format){const base=value.trim().replace(/[\\/:*?"<>|\x00-\x1f]/g,'-').replace(/\.(json|png|svg)$/i,'').replace(/[. ]+$/,'').trim();return (base||'Mi pizarra')+'.'+format}
function syncExport(){const json=exportMode==='json';$('export-heading').textContent=json?'Guardar pizarra':'Exportar imagen';$('export-extension').textContent='.'+exportMode;$('export-background').hidden=json;$('export-format-row').hidden=json;$('export-confirm').textContent=json?'Guardar':'Exportar'}
function openExport(format){if(exportBusy||exportDialog.open)return;menu(false);finishStrokeSession();finishFillSession();if(textEdit)finishTextEditor();if(format!=='json'&&!objects.length){$('notice').textContent='La pizarra está vacía.';return}exportMode=format;exportForm.elements.format.value=format==='json'?'png':format;exportForm.elements.background.value='transparent';$('export-name').value=lastFilename;$('export-error').textContent='';syncExport();exportDialog.showModal();$('export-name').select()}
function downloadBlob(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}
function exportScene(white){const out=document.createElementNS(ns,'svg');out.setAttribute('xmlns',ns);for(const o of objects)paint(o,out);svg.append(out);let b;try{b=out.getBBox()}finally{out.remove()}const margin=Math.max(16,...objects.map(o=>o.width/2+2));const x=b.x-margin,y=b.y-margin,w=Math.max(1,Math.ceil(b.width+2*margin)),h=Math.max(1,Math.ceil(b.height+2*margin));if(![x,y,w,h].every(Number.isFinite))throw Error('Dimensiones no válidas.');out.setAttribute('viewBox',[x,y,w,h].join(' '));out.setAttribute('width',w);out.setAttribute('height',h);if(white){const bg=document.createElementNS(ns,'rect');for(const [k,v] of Object.entries({x,y,width:w,height:h,fill:'#fff'}))bg.setAttribute(k,v);out.prepend(bg)}return {blob:new Blob([new XMLSerializer().serializeToString(out)],{type:'image/svg+xml;charset=utf-8'}),w,h}}
async function pngBlob(scene){const scale=Math.min(1,4096/Math.max(scene.w,scene.h),Math.sqrt(12000000/(scene.w*scene.h)));const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.floor(scene.w*scale));canvas.height=Math.max(1,Math.floor(scene.h*scale));const ctx=canvas.getContext('2d');if(!ctx)throw Error('PNG no disponible.');const url=URL.createObjectURL(scene.blob);try{const img=new Image();await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=()=>reject(Error('No se pudo generar la imagen.'));img.src=url});ctx.drawImage(img,0,0,canvas.width,canvas.height);return await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('No se pudo generar el PNG.')),'image/png'))}finally{URL.revokeObjectURL(url)}}
$('download').onclick=()=>openExport('png');$('export-png').onclick=()=>openExport('png');$('export-svg').onclick=()=>openExport('svg');
exportForm.addEventListener('change',e=>{if(e.target.name==='format'){exportMode=e.target.value;syncExport()}});
$('export-cancel').onclick=()=>{if(!exportBusy)exportDialog.close()};exportDialog.addEventListener('cancel',e=>{if(exportBusy)e.preventDefault()});
exportForm.onsubmit=async e=>{e.preventDefault();if(exportBusy)return;exportBusy=true;$('export-confirm').disabled=true;$('export-cancel').disabled=true;$('export-error').textContent='';try{const format=exportMode,name=filename($('export-name').value,format);let blob;if(format==='json')blob=new Blob([JSON.stringify({version:1,objects})],{type:'application/json'});else{if(!objects.length)throw Error('La pizarra está vacía.');const scene=exportScene(exportForm.elements.background.value==='white');blob=format==='svg'?scene.blob:await pngBlob(scene)}downloadBlob(blob,name);lastFilename=name.slice(0,-format.length-1);exportDialog.close()}catch(err){$('export-error').textContent=err.message||'No se pudo exportar.'}finally{exportBusy=false;$('export-confirm').disabled=false;$('export-cancel').disabled=false}};
// Library items share scene history, persistence and export.
function library(open){$('library').hidden=!open;$('library-toggle').setAttribute('aria-expanded',String(open));if(open){menu(false);if(matchMedia('(min-width:651px) and (pointer:fine)').matches)$('library-search').focus({preventScroll:true})}else if(document.activeElement.closest('#library'))$('library-toggle').focus()}
$('library-toggle').onclick=()=>library($('library').hidden);
$('library-close').onclick=()=>library(false);
const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function renderLibrary(){const q=normalize($('library-search').value.trim());$('library-categories').replaceChildren();let total=0;for(const [category,items] of catalog){const matches=items.filter(([id,label])=>normalize(id+' '+label+' '+category).includes(q));if(!matches.length)continue;total+=matches.length;const section=document.createElement('details');section.open=true;const heading=document.createElement('summary');heading.textContent=category;section.append(heading);const grid=document.createElement('div');grid.className='library-grid';section.append(grid);for(const [id,label,path] of matches){const button=document.createElement('button');button.type='button';button.title=label;button.setAttribute('aria-label','Insertar '+label);button.draggable=true;const preview=node('svg',{viewBox:'0 0 24 24','aria-hidden':'true'},button);node('path',{d:path},preview);button.onclick=()=>{const r=svg.getBoundingClientRect();const panel=$('library').getBoundingClientRect();const left=panel.right-r.left;const x=innerWidth>650?Math.min(r.width-40,(left+r.width)/2):r.width/2;const y=innerWidth>650?r.height/2:Math.min(r.height-40,panel.bottom-r.top+40);insertIcon(id,{x:(x-pan.x)/z,y:(y-pan.y)/z});if(innerWidth<=650)library(false)};button.ondragstart=e=>{e.dataTransfer.setData('application/x-drawvoco-icon',id);e.dataTransfer.effectAllowed='copy'};grid.append(button)}$('library-categories').append(section)}$('library-results').textContent=total?total+' objetos':'Sin resultados'}
function insertIcon(id,p){if(!icons.has(id)||!Number.isFinite(p.x)||!Number.isFinite(p.y))return;const old=snap(),size=72;const o={...defaults,id:crypto.randomUUID(),kind:'icon',icon:id,x:p.x-size/2,y:p.y-size/2,w:size,h:size};objects.push(o);selectOnly(o.id);resetDefaults();propertiesOpen=false;tool='select';commit(old)}
svg.addEventListener('dragover',e=>{if(e.dataTransfer.types.includes('application/x-drawvoco-icon')){e.preventDefault();e.dataTransfer.dropEffect='copy'}});
svg.addEventListener('drop',e=>{const id=e.dataTransfer.getData('application/x-drawvoco-icon');if(icons.has(id)){e.preventDefault();insertIcon(id,pos(e))}});
$('library-search').addEventListener('input',renderLibrary);
// Preset colors use the same live update and history paths as custom colors.
const presetColors=[["Rojo","#e53935"],["Verde","#43a047"],["Azul","#1e88e5"],["Amarillo","#fdd835"],["Naranja","#fb8c00"],["Negro","#000000"],["Blanco","#ffffff"]];
function updatePalette(id,value){
  for(const button of $(id).querySelectorAll('.color-swatch'))button.setAttribute('aria-pressed',String(button.dataset.color===value?.toLowerCase()));
}
function mountPalette(id,pickerId,apply){
  const host=$(id);
  for(const [name,color] of presetColors){
    const button=document.createElement('button');button.type='button';button.className='color-swatch';
    button.dataset.color=color;button.style.setProperty('--swatch',color);
    button.title=name;button.setAttribute('aria-label',name);button.setAttribute('aria-pressed','false');
    button.onclick=()=>{finishFillSession();finishStrokeSession();const picker=$(pickerId);picker.value=color;apply(picker,true)};
    host.insertBefore(button,host.querySelector('.custom-color'));
  }
}
mountPalette('palette-stroke','color',applyStrokeColor);
mountPalette('palette-fill','fill',applyFillColor);
mountPalette('palette-fill-multi','fill-multi',applyFillColor);
renderLibrary();
render();
