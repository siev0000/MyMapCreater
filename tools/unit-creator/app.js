"use strict";
(async()=>{
const $=id=>document.getElementById(id),status=(s,bad=false)=>{$("status").textContent=s;$("status").classList.toggle("error",bad);};
const fields=["family","motion","intensity","scale","color","flip","trim","size","duration","fps","columns"];
const settings=()=>UnitModel.settings(Object.fromEntries(fields.map(k=>[k,$(k).type==="checkbox"?$(k).checked:$(k).value])));
const base="../../assets/unit-reference/",list=$("sheet"),sv=$("sheetview"),sc=sv.getContext("2d"),original=$("original"),oc=original.getContext("2d"),preview=$("preview");
const buttons=[...document.querySelectorAll("[data-export]"),$("save")];let entries=[],img=null,entry=null,texture=null,render=null,playing=true,phase=0,last=0,loading=0,busy=false,ready=false;
const createCanvas=(w,h)=>Object.assign(document.createElement("canvas"),{width:w,height:h});
function enabled(){for(const b of buttons)b.disabled=!ready||busy;}
function fail(e){ready=false;enabled();status(e.message||String(e),true);}
function grid(){const c=Number($("cols").value),r=Number($("rows").value);if(!Number.isInteger(c)||!Number.isInteger(r)||c<1||r<1||c>16||r>16)throw Error("列・行は1～16の整数");return [c,r];}
function selectSlot(n){if(busy)return;try{const [c,r]=grid();$("slot").value=Math.max(1,Math.min(c*r,n));crop();}catch(e){fail(e);}}
function drawSheet(){
 if(!img)return;const [c,r]=grid(),n=Number($("slot").value)-1;sv.width=img.naturalWidth;sv.height=img.naturalHeight;sc.drawImage(img,0,0);sc.strokeStyle="#9bb0c5";sc.lineWidth=1;
 for(let i=0;i<c*r;i++){const b=UnitModel.crop(sv.width,sv.height,c,r,i);sc.strokeRect(b.x+.5,b.y+.5,b.w-1,b.h-1);}
 const b=UnitModel.crop(sv.width,sv.height,c,r,n);sc.strokeStyle="#66ddff";sc.lineWidth=3;sc.strokeRect(b.x+1.5,b.y+1.5,b.w-3,b.h-3);
 $("slot").max=c*r;$("cells").style.gridTemplateColumns="repeat("+Math.min(c,8)+",minmax(0,1fr))";$("cells").replaceChildren();
 for(let i=0;i<c*r;i++){const b=document.createElement("button");b.textContent=i+1;b.type="button";b.setAttribute("aria-pressed",String(i===n));b.onclick=()=>selectSlot(i+1);$("cells").append(b);}
}
function crop(){
 ready=false;enabled();if(!img||!render)return;const [c,r]=grid(),s=settings();let n=Number($("slot").value);if(!Number.isInteger(n))n=1;n=Math.max(1,Math.min(c*r,n));$("slot").value=n;drawSheet();
 const box=UnitModel.crop(img.naturalWidth,img.naturalHeight,c,r,n-1),cell=createCanvas(box.w,box.h),ctx=cell.getContext("2d",{willReadFrequently:true});ctx.drawImage(img,box.x,box.y,box.w,box.h,0,0,box.w,box.h);
 const b=UnitModel.bounds(ctx.getImageData(0,0,box.w,box.h).data,box.w,box.h);if(!b){oc.clearRect(0,0,original.width,original.height);preview.width=s.size;throw Error("透明な空きコマです");}
 texture=cell;if(s.trim){texture=createCanvas(b.w,b.h);texture.getContext("2d").drawImage(cell,b.x,b.y,b.w,b.h,0,0,b.w,b.h);}
 render.setSource(texture);ready=true;enabled();update();status(entry.file+" / "+n+"番 ("+box.w+"×"+box.h+" → "+texture.width+"×"+texture.height+")");
}
function update(){
 if(!ready)return;const s=settings();original.width=s.size;original.height=s.size;oc.imageSmoothingEnabled=false;
 const fit=.57*s.scale*s.size/Math.max(texture.width,texture.height),w=texture.width*fit,h=texture.height*fit;
 oc.drawImage(texture,.34*s.size-w/2,.82*s.size-h,w,h);render.draw(s,phase);
 const p=EffectEngine.plan(s);$("plan").textContent=p.frames+"フレーム / "+p.cols+"×"+p.rows+" / "+p.width+"×"+p.height+"px";
}
async function load(){
 const id=++loading;ready=false;enabled();img=null;texture=null;sv.width=1;original.width=256;preview.width=256;
 entry=entries.find(x=>x.file===list.value);if(!entry){status("対象画像がありません");return;}
 status("読み込み中: "+entry.file);const im=new Image();try{im.src=base+entry.path.split("/").map(encodeURIComponent).join("/");await im.decode();if(id!==loading)return;img=im;$("family").value=UnitModel.family(entry.file);$("color").value=$("family").value==="plant"?"#78a84a":$("family").value==="spirit"?"#ffb73e":"#56b6dd";$("slot").value=1;phase=0;crop();}catch(e){if(id===loading)fail(e);}
}
function populate(){
 const prev=list.value,query=$("search").value.trim().toLowerCase(),f=$("filter").value;list.replaceChildren();for(const x of entries.filter(x=>(f==="all"||UnitModel.family(x.file)===f)&&x.file.toLowerCase().includes(query))){const o=new Option(x.file,x.file);list.append(o);}
 if([...list.options].some(o=>o.value===prev))list.value=prev;else if([...list.options].some(o=>o.value==="粘体_ユニット集1.webp"))list.value="粘体_ユニット集1.webp";load();
}
function tick(now){
 const dt=Math.min(.1,Math.max(0,(now-last)/1000));last=now;
 if(ready&&!busy){try{const s=settings();if(playing){phase=(phase+dt/s.duration)%1;render.draw(s,phase);$("seek").value=phase;} $("clock").value=(phase*s.duration).toFixed(2)+"秒";}catch(e){fail(e);}}
 requestAnimationFrame(tick);
}
async function doExport(kind){
 if(!ready||busy)return;const s=settings(),frame=Math.min(EffectEngine.plan(s).frames-1,Math.floor(phase*s.duration*s.fps));busy=true;enabled();const paused=playing;playing=false;const controls=[...document.querySelectorAll("input,select,button")].filter(x=>!x.classList.contains("tool-home-button"));const old=controls.map(x=>x.disabled);controls.forEach(x=>x.disabled=true);
 try{await EffectExport.run(s,kind,frame,(i,n)=>status("出力 "+i+"/"+n),(_p,i)=>render.draw(s,i/s.fps/s.duration));status("出力完了");}catch(e){status(e.message,true);}finally{controls.forEach((x,i)=>x.disabled=old[i]);busy=false;playing=paused;enabled();try{update();}catch(e){fail(e);}}
}
try{
 render=UnitRenderer.create(preview);preview.addEventListener("webglcontextlost",e=>{e.preventDefault();fail(Error("WebGLコンテキストを失いました。再読み込みしてください"));});
 const res=await fetch(base+"manifest.json");if(!res.ok)throw Error("画像一覧の取得失敗: "+res.status);const manifest=await res.json();entries=manifest.files; if(!Array.isArray(entries)||!entries.length)throw Error("画像一覧が空です");$("total").textContent=entries.length+"枚";
 $("filter").onchange=populate;$("search").oninput=populate;list.onchange=load;
 for(const k of ["cols","rows","slot"])$(k).onchange=()=>{try{crop();}catch(e){fail(e);}};
 sv.onclick=e=>{if(busy||!img)return;try{const [c,r]=grid(),b=sv.getBoundingClientRect();const x=Math.min(c-1,Math.max(0,Math.floor((e.clientX-b.left)/b.width*c))),y=Math.min(r-1,Math.max(0,Math.floor((e.clientY-b.top)/b.height*r)));selectSlot(y*c+x+1);}catch(e){fail(e);}};
 for(const k of fields)$(k).oninput=()=>{if(busy)return;try{if(k==="trim"||!ready)crop();else update();}catch(e){status(e.message,true);}};
 $("play").onclick=()=>{playing=!playing;$("play").textContent=playing?"一時停止":"再生";};
 $("seek").oninput=()=>{phase=Number($("seek").value);playing=false;$("play").textContent="再生";try{update();}catch(e){fail(e);}};
 for(const b of buttons.filter(b=>b.dataset.export))b.onclick=()=>doExport(b.dataset.export);
 $("save").onclick=()=>{if(!ready)return;const data={schemaVersion:1,source:{file:entry.file,gitBlobSha:entry.gitBlobSha,cols:Number($("cols").value),rows:Number($("rows").value),slot:Number($("slot").value)},settings:settings()};EffectExport.download(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}),"unit-motion.json");};
 populate();requestAnimationFrame(tick);
}catch(e){fail(e);}
})();