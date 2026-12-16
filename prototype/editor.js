// Independent local prototype.
const $=id=>document.getElementById(id), svg=$('canvas'), world=$('world'), ns='http://www.w3.org/2000/svg', key='drawvoco-pre-svg-v1';
let objects=[], tool='select', selected=null, drag=null, z=1, pan={x:0,y:0}, past=[], next=[];
try{objects=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(objects))objects=[]}catch{objects=[]}
const snap=()=>JSON.stringify(objects);
function save(){try{localStorage.setItem(key,snap())}catch{$('notice').textContent='Error de guardado local'}}
function commit(old){if(old!==snap()){past.push(old);next=[];save()}render()}
function node(tag,a,p){const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(a))n.setAttribute(k,v);p.append(n);return n}
const tools=[['select','Selección','↖'],['hand','Mover lienzo','✥'],['rect','Rectángulo','□'],['ellipse','Elipse','○'],['diamond','Rombo','◇'],['arrow','Flecha','↗'],['line','Línea','╱'],['pen','Dibujo libre','✎'],['text','Texto','T'],['erase','Borrador','⌫']];
for(const [id,label,icon] of tools){let b=document.createElement('button');b.textContent=icon;b.style.fontSize='22px';b.title=label;b.setAttribute('aria-label',label);b.dataset.tool=id;b.onclick=()=>{tool=id;selected=null;render()};$('tools').append(b)}
function bounds(o){return {x:Math.min(o.x,o.x+o.w),y:Math.min(o.y,o.y+o.h),width:Math.abs(o.w),height:Math.abs(o.h)}}
function paint(o,p){const g=node('g',{'data-id':o.id,stroke:o.color,'stroke-width':o.width,fill:'none','stroke-linejoin':'round','stroke-linecap':'round'},p),b=bounds(o);
if(o.kind==='rect')node('rect',{...b,fill:'transparent'},g);
if(o.kind==='ellipse')node('ellipse',{cx:b.x+b.width/2,cy:b.y+b.height/2,rx:b.width/2,ry:b.height/2,fill:'transparent'},g);
if(o.kind==='diamond')node('polygon',{points:[ [b.x+b.width/2,b.y],[b.x+b.width,b.y+b.height/2],[b.x+b.width/2,b.y+b.height],[b.x,b.y+b.height/2]].map(a=>a.join(',')).join(' '),fill:'transparent'},g);
if(['line','arrow'].includes(o.kind)){let x=o.x+o.w,y=o.y+o.h;node('line',{x1:o.x,y1:o.y,x2:x,y2:y},g);if(o.kind==='arrow'){let a=Math.atan2(o.h,o.w);node('polyline',{points:[[x-12*Math.cos(a-.45),y-12*Math.sin(a-.45)],[x,y],[x-12*Math.cos(a+.45),y-12*Math.sin(a+.45)]].map(a=>a.join(',')).join(' ')},g)}}
if(o.kind==='pen')node('polyline',{points:o.points.map(a=>(a.x+o.x)+','+(a.y+o.y)).join(' ')},g);
if(o.kind==='text')node('text',{x:o.x,y:o.y+18,fill:o.color,stroke:'none','font-size':18},g).textContent=o.text;
return g}
function render(){world.replaceChildren();world.setAttribute('transform','translate('+pan.x+' '+pan.y+') scale('+z+')');for(const o of objects){const g=paint(o,world);if(o.id===selected){const b=g.getBBox();node('rect',{x:b.x-4,y:b.y-4,width:b.width+8,height:b.height+8,stroke:'#778495','stroke-dasharray':'4 3',fill:'none','pointer-events':'none'},world)}}const o=objects.find(o=>o.id===selected);$('properties').hidden=!o;if(o){$('color').value=o.color;$('width').value=o.width}for(const b of $('tools').children)b.setAttribute('aria-pressed',String(b.dataset.tool===tool));$('zoom').textContent=Math.round(z*100)+'%';$('undo').disabled=!past.length;$('redo').disabled=!next.length}
function pos(e){const r=svg.getBoundingClientRect();return {x:(e.clientX-r.left-pan.x)/z,y:(e.clientY-r.top-pan.y)/z}}
svg.onpointerdown=e=>{if(drag||e.button!==0)return;const p=pos(e),id=e.target.closest('[data-id]')?.dataset.id,old=snap();if(tool==='hand'){drag={kind:'pan',x:e.clientX,y:e.clientY,pan:{...pan}}}else if(tool==='select'){selected=id||null;if(id)drag={kind:'move',id,p,old}}else if(tool==='erase'){objects=objects.filter(o=>o.id!==id);selected=null;commit(old)}else if(tool==='text'){const text=prompt('Texto');if(text){objects.push({id:crypto.randomUUID(),kind:'text',...p,w:text.length*10,h:22,color:'#30343b',width:2,text});commit(old)}}else{const o={id:crypto.randomUUID(),kind:tool,...p,w:0,h:0,color:'#30343b',width:2,points:[{x:0,y:0}]};objects.push(o);drag={kind:'draw',id:o.id,p,old}}if(drag){drag.pointer=e.pointerId;svg.setPointerCapture(e.pointerId)}render()};
svg.onpointermove=e=>{if(!drag||drag.pointer!==e.pointerId)return;const p=pos(e);if(drag.kind==='pan'){pan={x:drag.pan.x+e.clientX-drag.x,y:drag.pan.y+e.clientY-drag.y}}else{const o=objects.find(o=>o.id===drag.id);if(!o)return;if(drag.kind==='move'){o.x+=p.x-drag.p.x;o.y+=p.y-drag.p.y;drag.p=p}else if(o.kind==='pen'){o.points.push({x:p.x-o.x,y:p.y-o.y})}else{o.w=p.x-o.x;o.h=p.y-o.y}}render()};
svg.onpointerup=e=>{if(!drag||drag.pointer!==e.pointerId)return;const d=drag;drag=null;if(d.old!==undefined)commit(d.old);else render()};svg.onpointercancel=e=>{if(!drag||drag.pointer!==e.pointerId)return;if(drag.old!==undefined)objects=JSON.parse(drag.old);drag=null;render()};
function zoom(f){z=Math.max(.15,Math.min(5,z*f));render()}
$('plus').onclick=()=>zoom(1.2);$('minus').onclick=()=>zoom(1/1.2);$('zoom').onclick=()=>{z=1;pan={x:0,y:0};render()};
$('undo').onclick=()=>{if(past.length){next.push(snap());objects=JSON.parse(past.pop());selected=null;save();render()}};$('redo').onclick=()=>{if(next.length){past.push(snap());objects=JSON.parse(next.pop());selected=null;save();render()}};
$('delete').onclick=()=>{const old=snap();objects=objects.filter(o=>o.id!==selected);selected=null;commit(old)};
$('color').onchange=e=>{const o=objects.find(o=>o.id===selected);if(o){const old=snap();o.color=e.target.value;commit(old)}};$('width').onchange=e=>{const o=objects.find(o=>o.id===selected);if(o){const old=snap();o.width=+e.target.value;commit(old)}};
$('clear').onclick=()=>{if(objects.length&&confirm('¿Nueva pizarra?')){const old=snap();objects=[];selected=null;commit(old)}};
$('download').onclick=()=>{if(!objects.length)return;const out=document.createElementNS(ns,'svg');for(const o of objects)paint(o,out);svg.append(out);const b=out.getBBox();out.remove();out.setAttribute('viewBox',[b.x-16,b.y-16,b.width+32,b.height+32].join(' '));const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(out)],{type:'image/svg+xml'}));const a=document.createElement('a');a.href=url;a.download='pizarra.svg';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
render();
