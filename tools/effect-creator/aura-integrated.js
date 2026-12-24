/* Preview-only composition. Never change adapter.canvas (export source). */
const AuraIntegrated=(()=>{
 function isAura(p){return p?.engine==="shader"&&/^utility-aura-[a-z-]+(?:-rise|-unique)?-v1-(back|front)$/.test(p.shaderPresetId||"");}
 function order(mode){return mode==="back"?["back","unit"]:mode==="front"?["unit","front"]:["back","unit","front"];}
 function setupSheet(prefix,refresh,initialSheet="ヒューマン_ユニット集.webp"){
  const $=id=>document.getElementById(prefix+id),sheet=$("SheetView"),base="../../assets/unit-reference/";
  let unit=null,img=null,entries=[],loading=null,serial=0,source="";
  const clamp=(id,min,max,def)=>{const n=Number($(id).value);return Number.isFinite(n)?Math.max(min,Math.min(max,n)):def;};
  const canvas=(w,h)=>Object.assign(document.createElement("canvas"),{width:w,height:h});
  const message=s=>$("UnitStatus").textContent=s;
  function crop(){unit=null;if(!img){refresh();return;}
   const c=Math.round(clamp("Cols",1,16,4)),r=Math.round(clamp("Rows",1,16,3)),i=Math.round(clamp("Slot",1,c*r,1))-1;
   $("Slot").max=c*r;$("Slot").value=i+1;
   const w=img.naturalWidth,h=img.naturalHeight,x=Math.floor(w*(i%c)/c),y=Math.floor(h*Math.floor(i/c)/r),x1=Math.floor(w*(i%c+1)/c),y1=Math.floor(h*(Math.floor(i/c)+1)/r);
   sheet.width=w;sheet.height=h;const g=sheet.getContext("2d");g.drawImage(img,0,0);g.strokeStyle="#9aaaba";g.lineWidth=Math.max(1,w/500);
   for(let a=0;a<c;a++)for(let b=0;b<r;b++)g.strokeRect(a*w/c,b*h/r,w/c,h/r);
   g.strokeStyle="#64ffff";g.lineWidth=Math.max(2,w/250);g.strokeRect(x,y,x1-x,y1-y);
   if(x1<=x||y1<=y){message("空きコマ");refresh();return;}
   const cell=canvas(x1-x,y1-y),ctx=cell.getContext("2d",{willReadFrequently:true});ctx.drawImage(img,x,y,cell.width,cell.height,0,0,cell.width,cell.height);
   const data=ctx.getImageData(0,0,cell.width,cell.height).data;let l=cell.width,t=cell.height,rr=-1,b=-1;
   for(let yy=0;yy<cell.height;yy++)for(let xx=0;xx<cell.width;xx++)if(data[(yy*cell.width+xx)*4+3]>8){l=Math.min(l,xx);t=Math.min(t,yy);rr=Math.max(rr,xx);b=Math.max(b,yy);}
   if(rr<l){message("透明な空きコマ。別のコマを選択してください。");refresh();return;}
   unit=canvas(rr-l+1,b-t+1);unit.getContext("2d").drawImage(cell,l,t,unit.width,unit.height,0,0,unit.width,unit.height);
   message(source+$("UnitSheet").selectedOptions[0]?.text+" / "+(i+1)+"番");refresh();
  }
  async function load(){
   const token=++serial;
   img=unit=null;sheet.width=sheet.height=1;refresh();
   const index=entries.findIndex(e=>e.path===$("UnitSheet").value);
   if(index<0)return;
   message("参照画像読み込み中…");
   const urls=[[base+entries[index].path.split("/").map(encodeURIComponent).join("/"),"同梱"]];
   if(prefix!=="aura"&&["localhost","127.0.0.1"].includes(location.hostname))
    urls.unshift(["/api/unit-reference/"+index,"ゲーム本体"]);
   for(const [url,label] of urls){
    const im=new Image();im.src=url;
    try{await im.decode()}catch{if(token!==serial)return;continue}
    if(token!==serial)return;
    source=prefix==="aura"?"":label+" / ";img=im;crop();return;
   }
   message("参照画像取得失敗");
  }
  function init(){if(loading)return loading;loading=(async()=>{try{const response=await fetch(base+"manifest.json");if(!response.ok)throw Error("HTTP "+response.status);entries=(await response.json()).files;for(const e of entries)$("UnitSheet").add(new Option(e.file,e.path));const initial=entries.find(e=>e.file===initialSheet);if(initial)$("UnitSheet").value=initial.path;await load();}catch(e){message("参照一覧取得失敗: "+e.message);loading=null;}})();return loading;}
  $("UnitSheet").onchange=()=>{$("Slot").value=1;load();};
  for(const id of ["Cols","Rows","Slot"])$(id).onchange=()=>{try{crop();}catch(e){message(e.message);}};
  sheet.onclick=e=>{if(!img)return;const b=sheet.getBoundingClientRect(),c=Math.round(clamp("Cols",1,16,4)),r=Math.round(clamp("Rows",1,16,3)),x=Math.max(0,Math.min(c-1,Math.floor((e.clientX-b.left)/b.width*c))),y=Math.max(0,Math.min(r-1,Math.floor((e.clientY-b.top)/b.height*r)));$("Slot").value=y*c+x+1;crop();};
  return {init,get image(){return unit}};
 }
 function setup({preview,refresh,status}){
  const $=id=>document.getElementById(id),panel=$("auraUnitPanel");
  let other=null,project=null,selected=null;
  const reference=setupSheet("aura",refresh);
  const clamp=(id,min,max,def)=>{const n=Number($(id).value);return Number.isFinite(n)?Math.max(min,Math.min(max,n)):def;};
  function dispose(){other?.dispose();other=null;project=null;selected=null;panel.hidden=true;}
  function activate(p){const was=!!project;dispose();if(!isAura(p))return;project=p;selected=UtilityAura.get(p.shaderPresetId);panel.hidden=false;if(!was)$("auraMode").value="combined";
   const sibling=AuraPalette.preset(UtilityAura.pair(selected.id).find(r=>r.side!==selected.side));
   try{other=ShaderStudio.createRenderer({...p,shaderLayers:[{name:sibling.name,code:sibling.source}]},sibling.source);}catch(e){message("反対面のGLSL描画失敗: "+e.message);status("オーラ反対面の描画失敗: "+e.message);}
   reference.init();
  }
  function compose(adapter,p,time){
   if(!isAura(p)||project!==p||!selected)return false;
   const unit=reference.image,ctx=preview.getContext("2d"),w=preview.width,h=preview.height;
   const mode=$("auraMode").value,show=order(mode);
   if(other&&show.includes(selected.side==="back"?"front":"back"))other.render(time);
   const back=selected.side==="back"?adapter.canvas:other?.canvas,front=selected.side==="front"?adapter.canvas:other?.canvas;
   ctx.clearRect(0,0,w,h);
   for(const item of show){if(item==="unit"){if(!unit||!$("auraUnitVisible").checked)continue;const scale=clamp("auraScale",20,130,85)/100*Math.min(w,h)/Math.max(unit.width,unit.height),uw=unit.width*scale,uh=unit.height*scale;ctx.drawImage(unit,(w-uw)/2+w*clamp("auraX",-50,50,0)/100,(h-uh)/2+h*clamp("auraY",-50,50,0)/100,uw,uh);}else{const c=item==="back"?back:front;if(c)ctx.drawImage(c,0,0,w,h);}}
   return true;
  }
  for(const id of ["auraMode","auraUnitVisible","auraScale","auraX","auraY"])$(id).oninput=refresh;
  return {activate,compose,dispose};
 }
 return {setup,setupSheet,isAura,order};
})();
if(typeof module!=="undefined")module.exports=AuraIntegrated;
