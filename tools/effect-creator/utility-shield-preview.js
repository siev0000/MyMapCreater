(()=>{"use strict";
const U=UtilityShieldV1,C=UtilityCatalog,$=id=>document.getElementById(id);
let pair=null,p=null,pos=0,playing=false,last=0,busy=false,epoch=0;
const selected=()=>C.preset($("variant").value,U);
const item=()=>C.get($("item").value);
function status(s){$("status").textContent=s;}
function controls(){for(const id of ["category","item","size","fps","cols","load"])$(id).disabled=busy;for(const id of ["play","seek","png","sheet","webp","zip","json"])$(id).disabled=busy||!pair;$("variant").disabled=busy||!item().variants.length;$("play").textContent=playing?"停止":"再生";}
function clear(){epoch++;playing=false;if(pair){pair.reference.dispose();pair.trial.dispose();pair=null;}for(const id of ["reference","trial"]){const c=$(id);c.getContext("2d").clearRect(0,0,c.width,c.height);}controls();}
function paint(r,c,time){r.render(time);if(c.width!==r.canvas.width||c.height!==r.canvas.height){c.width=r.canvas.width;c.height=r.canvas.height;}const ctx=c.getContext("2d");ctx.clearRect(0,0,c.width,c.height);ctx.drawImage(r.canvas,0,0);}
function render(){if(!pair)return;paint(pair.reference,$("reference"),pos);paint(pair.trial,$("trial"),pos);$("seek").value=String(Math.round(pos/p.duration*1000));$("time").textContent=pos.toFixed(3)+" / "+p.duration.toFixed(3)+" 秒";}
function load(){if(busy)return;clear();p=null;pos=0;$("seek").value="0";$("time").textContent="";const entry=item();$("referencePanel").hidden=entry.status==="pending";$("trialTitle").textContent=entry.label+" / "+entry.name;if(!entry.variants.length){status("未制作：描画・画像出力は未実装");return;}let reference=null,trial=null;try{
 const r=selected();p={...U.settings(U.records[0].id,Number($("size").value),Number($("fps").value),Number($("cols").value)),duration:r.duration,color:r.color,...(r.auraMix!==undefined?{core:r.core,auraMix:r.auraMix}:{}),loop:r.loop,shaderLayers:[{name:r.name,code:r.source}]};
 const original=MagicCatalog.sources[r.referenceId];if(!original)throw Error("比較元が見つかりません");
 reference=ShaderStudio.createRenderer({...p,shaderLayers:[{name:"現行壁風",code:original}]},original);
 trial=ShaderStudio.createRenderer(p,r.source);
 for(const q of [0,.08,.25,.5,.75,1]){reference.render(q*p.duration);trial.render(q*p.duration);}
 pair={reference,trial};reference=trial=null;pos=0;render();controls();
 status("両版GLSLコンパイル・6時点描画成功。"+(original===r.source?"現行と固定ソース一致。":"現行と固定ソースに差分あり。"));
 }catch(e){reference?.dispose();trial?.dispose();clear();status("読込失敗: "+e.message);}}
function tick(now){if(pair&&playing&&!busy){try{pos+=Math.min(.1,Math.max(0,(now-last)/1000));if(pos>=p.duration){if(selected().loop)pos%=p.duration;else{pos=p.duration;playing=false;controls();}}render();}catch(e){clear();status("描画失敗: "+e.message);}}last=now;requestAnimationFrame(tick);}
async function output(kind){if(!pair||busy)return;playing=false;busy=true;controls();const stamp=epoch,renderer=pair.trial,settings=p;try{
 const current=Math.min(Math.max(0,Math.floor(pos*p.fps)),Math.max(0,Math.round(p.duration*p.fps)-1));
 await EffectExport.run(settings,kind,current,(n,total)=>status("出力 "+n+"/"+total),(conf,i)=>{if(stamp!==epoch)throw Error("出力中断");renderer.render(i/conf.fps);return renderer.canvas;});
 status("出力処理終了");
 }catch(e){status("出力失敗: "+e.message);}finally{busy=false;controls();if(pair)try{render();}catch(e){clear();status(e.message);}}}
 function option(el,value,label){const o=document.createElement("option");o.value=value;o.textContent=label;el.append(o);}
 function selectItem(){const el=$("variant");el.replaceChildren();for(const id of item().variants){const r=C.preset(id,U);option(el,id,r.name);}if(!item().variants.length)option(el,"","未制作");load();}
 function selectCategory(preferred){const el=$("item");el.replaceChildren();for(const r of C.items($("category").value))option(el,r.id,r.name+(r.status==="pending"?"（未制作）":"（試作）"));if(preferred&&C.items($("category").value).some(r=>r.id===preferred))el.value=preferred;selectItem();}
 for(const c of C.categories)option($("category"),c.id,c.name);
 $("category").onchange=()=>selectCategory();$("item").onchange=selectItem;
 $("variant").onchange=load;$("size").onchange=load;$("fps").onchange=load;$("cols").onchange=load;$("load").onclick=load;
 $("play").onclick=()=>{if(!pair||busy)return;playing=!playing;if(playing&&pos>=p.duration)pos=0;last=performance.now();controls();};
 $("seek").oninput=()=>{if(!pair||busy)return;playing=false;pos=Number($("seek").value)/1000*p.duration;controls();try{render();}catch(e){clear();status(e.message);}};
 for(const [id,kind] of [["png","png"],["sheet","sheet"],["webp","webp"],["zip","zip"]])$(id).onclick=()=>output(kind);
 $("json").onclick=()=>{if(!pair||busy)return;const r=selected();EffectExport.download(new Blob([JSON.stringify({format:"utility-shield-v1",id:r.id,referenceCommit:U.referenceCommit,settings:p},null,2)],{type:"application/json"}),r.id+".json");};
 window.addEventListener("pagehide",clear);$("category").value="shield";selectCategory("shield-wind");requestAnimationFrame(tick);
})();
