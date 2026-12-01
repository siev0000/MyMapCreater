"use strict";
(async()=>{
 const $=id=>document.getElementById(id),preview=$("preview"),ctx=preview.getContext("2d"),sheet=$("sheetView"),sg=sheet.getContext("2d");
 const base="../../assets/unit-reference/",buttons=[...document.querySelectorAll("[data-export]")],entries=UtilityAura.records.filter(x=>x.side==="back"&&x.type==="rotate");
 let manifest=[],image=null,unit=null,renderers=[],pair=[],phase=0,last=0,playing=true,busy=false,serial=0,ready=false;
 const report=(message,bad=false)=>{$("status").textContent=message;$("status").classList.toggle("error",bad);};
 const ref=message=>$("refStatus").textContent=message;
 const bound=(v,a,b,d)=>Number.isFinite(+v)?Math.max(a,Math.min(b,+v)):d;
 const integer=(id,a,b,d)=>Math.round(bound($(id).value,a,b,d));
 const canvas=(w,h)=>Object.assign(document.createElement("canvas"),{width:w,height:h});
 function config(r){const n=integer("size",128,512,256);return {width:n,height:n,duration:r.duration,fps:integer("fps",12,30,12),columns:integer("columns",0,32,8),engine:"shader",shape:"burst",color:$("auraMain").value,core:$("auraSub").value,auraMix:bound($("auraMix").value,0,100,35),size:150,glow:65,speed:1,seed:42,loop:true,shaderLayers:[{name:r.name,code:r.source}]};}
 function grid(){const c=integer("cols",1,16,4),r=integer("rows",1,16,3),i=integer("slot",1,c*r,1)-1;return [c,r,i];}
 function crop(){
  unit=null;if(!image){draw();return;}
  const [c,r,i]=grid(),w=image.naturalWidth,h=image.naturalHeight;
  $("slot").max=c*r;$("slot").value=i+1;
  sheet.width=w;sheet.height=h;sg.drawImage(image,0,0);sg.lineWidth=Math.max(1,w/500);sg.strokeStyle="#9aaaba";
  for(let x=1;x<c;x++){sg.beginPath();sg.moveTo(w*x/c,0);sg.lineTo(w*x/c,h);sg.stroke();}
  for(let y=1;y<r;y++){sg.beginPath();sg.moveTo(0,h*y/r);sg.lineTo(w,h*y/r);sg.stroke();}
  const x0=Math.floor(w*(i%c)/c),x1=Math.floor(w*(i%c+1)/c),y0=Math.floor(h*Math.floor(i/c)/r),y1=Math.floor(h*(Math.floor(i/c)+1)/r);
  sg.strokeStyle="#8dffff";sg.lineWidth=Math.max(2,w/300);sg.strokeRect(x0,y0,x1-x0,y1-y0);
  if(x1<=x0||y1<=y0){ref("空きコマ");draw();return;}
  const cell=canvas(x1-x0,y1-y0),g=cell.getContext("2d",{willReadFrequently:true});g.drawImage(image,x0,y0,cell.width,cell.height,0,0,cell.width,cell.height);
  const data=g.getImageData(0,0,cell.width,cell.height).data;
  let minX=cell.width,minY=cell.height,maxX=-1,maxY=-1;
  for(let y=0;y<cell.height;y++)for(let x=0;x<cell.width;x++)if(data[(y*cell.width+x)*4+3]>8){minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);}
  if(maxX<minX){ref("透明な空きコマ。別の番号を選択してください。");draw();return;}
  unit=canvas(maxX-minX+1,maxY-minY+1);unit.getContext("2d").drawImage(cell,minX,minY,unit.width,unit.height,0,0,unit.width,unit.height);
  ref($("unit").selectedOptions[0]?.text+" / "+(i+1)+"番");draw();
 }
 async function load(){
  const token=++serial;image=null;unit=null;sheet.width=sheet.height=1;draw();
  const entry=manifest.find(e=>e.path===$("unit").value);if(!entry)return;
  ref("参照画像を読み込み中…");
  try{const im=new Image();im.src=base+entry.path.split("/").map(encodeURIComponent).join("/");await im.decode();if(token!==serial)return;image=im;crop();}catch(e){if(token===serial)ref("参照画像取得・切り出し失敗: "+e.message);}
 }
 function draw(){
  const w=preview.width,h=preview.height;ctx.clearRect(0,0,w,h);if(!ready)return;
  const mode=$("mode").value,time=phase*pair[0].duration;for(const r of renderers)r.render(time);
  if(mode!=="front")ctx.drawImage(renderers[0].canvas,0,0,w,h);
  if(mode==="combined"&&$("unitVisible").checked&&unit){
   const scale=bound($("unitScale").value,20,130,85)/100*Math.min(w,h)/Math.max(unit.width,unit.height);
   const uw=unit.width*scale,uh=unit.height*scale;
   ctx.drawImage(unit,(w-uw)/2+w*bound($("unitX").value,-50,50,0)/100,(h-uh)/2+h*bound($("unitY").value,-50,50,0)/100,uw,uh);
  }
  if(mode!=="back")ctx.drawImage(renderers[1].canvas,0,0,w,h);
  $("seek").value=phase;$("time").value=(time).toFixed(2)+" / "+pair[0].duration.toFixed(2)+"秒";
 }
 function enabled(){buttons.forEach(b=>b.disabled=!ready||busy);}
 function build(){
  if(busy)return;const next=[];ready=false;enabled();for(const x of renderers)x.dispose();renderers=[];
  try{const root=UtilityAura.get($("attribute").value),type=$("auraType").value;const available=UtilityAura.records.filter(x=>x.key===root.key&&x.side==="back");$("auraType").replaceChildren(...available.map(x=>new Option(UtilityAura.typeLabel(root.key,x.type),x.type)));$("auraType").value=available.some(x=>x.type===type)?type:type.startsWith("rise")?"rise":"rotate";pair=UtilityAura.pair(available.find(x=>x.type===$("auraType").value).id).map(AuraPalette.preset);const p=config(pair[0]);preview.width=p.width;preview.height=p.height;
   for(const r of pair){const c=config(r);next.push(ShaderStudio.createRenderer(c,r.source));}
   renderers=next;ready=true;draw();report("GLSL前後2素材を同期再生");
  }catch(e){ready=false;for(const x of next)x.dispose();renderers=[];report("描画失敗: "+e.message,true);}
  enabled();
 }
 for(const r of entries)$("attribute").add(new Option(r.name.replace("オーラ・回転（背面）",""),r.id));
 function resetPalette(){const r=AuraPalette.preset(UtilityAura.get($("attribute").value));$("auraMain").value=r.color;$("auraSub").value=r.core;$("auraMix").value=r.auraMix;} $("attribute").onchange=()=>{phase=0;resetPalette();build();};for(const id of ["auraMain","auraSub","auraMix"])$(id).onchange=build;$("size").onchange=build;$("auraType").onchange=()=>{phase=0;build();};
 $("unit").onchange=()=>{$("slot").value=1;load();};
 for(const id of ["cols","rows","slot"])$(id).onchange=()=>{try{crop();}catch(e){ref(e.message);}};
 sheet.onclick=e=>{const b=sheet.getBoundingClientRect(),[c,r]=grid();if(!image)return;const x=Math.max(0,Math.min(c-1,Math.floor((e.clientX-b.left)/b.width*c))),y=Math.max(0,Math.min(r-1,Math.floor((e.clientY-b.top)/b.height*r)));$("slot").value=y*c+x+1;crop();};
 for(const id of ["mode","unitVisible","unitScale","unitX","unitY"])$(id).oninput=()=>{$("unitScaleValue").value=$("unitScale").value+"%";draw();};
 $("play").onclick=()=>{playing=!playing;$("play").textContent=playing?"停止":"再生";};
 $("seek").oninput=()=>{playing=false;$("play").textContent="再生";phase=bound($("seek").value,0,1,0);draw();};
 for(const b of buttons)b.onclick=async()=>{
  if(!ready||busy)return;const index=$("side").value==="front"?1:0,r=pair[index],p=config(r),adapter=renderers[index],frame=Math.min(EffectEngine.plan(p).frames-1,Math.floor(phase*p.duration*p.fps));
  busy=true;enabled();const controls=[...document.querySelectorAll("input,select,button")],disabled=controls.map(x=>x.disabled);controls.forEach(x=>x.disabled=true);
  try{await EffectExport.run(p,b.dataset.export,frame,(i,n)=>report("出力 "+i+"/"+n),(_p,i)=>{adapter.render(i/p.fps);return adapter.canvas;});report("出力完了（"+r.name+"、ユニットなし）");}catch(e){report("出力失敗: "+e.message,true);}finally{controls.forEach((x,i)=>x.disabled=disabled[i]);busy=false;enabled();draw();}
 };
 function tick(now){const dt=Math.min(.10,Math.max(0,(now-last)/1000));last=now;if(ready&&!busy&&playing){phase=(phase+dt/pair[0].duration)%1;try{draw();}catch(e){ready=false;enabled();report(e.message,true);}}requestAnimationFrame(tick);}
 resetPalette();build();requestAnimationFrame(tick);
 try{const response=await fetch(base+"manifest.json");if(!response.ok)throw Error("HTTP "+response.status);manifest=(await response.json()).files;for(const e of manifest)$("unit").add(new Option(e.file,e.path));const human=manifest.find(e=>e.file==="ヒューマン_ユニット集.webp");if(human)$("unit").value=human.path;await load();}catch(e){ref("参照一覧取得失敗: "+e.message);}
})();
