(()=>{"use strict";const M=BackgroundModel,$=id=>document.getElementById(id),canvas=$("preview"),surface=document.createElement("canvas"),gl=surface.getContext("webgl",{alpha:true,premultipliedAlpha:false,preserveDrawingBuffer:true,antialias:false}),buffers=Object.fromEntries(M.renderKeys.map(k=>[k,document.createElement("canvas")]));
let state=M.editableScene(),programs={},tab="scene",distance=0,playing=false,last=0,dirty=true,valid=false,buf,weatherTime=0,weatherRenderer=null,weatherKey="",sceneTime=0,lastSceneFrame=0;
const status=s=>$("status").textContent=s;
let savedPreview=null,storage=null;
try{storage=window.localStorage;savedPreview=M.readPreview(storage);}catch{}
if(savedPreview){state=savedPreview.state;tab=savedPreview.tab;distance=savedPreview.distance;weatherTime=savedPreview.weatherTime;sceneTime=savedPreview.sceneTime;}
let lastPreviewJSON="",previewReady=false;
function persistPreview(){
 if(!previewReady||!storage||!valid)return;
 const value={version:1,state,tab,view:$("view").value,seam:$("seam").checked,distance,weatherTime,sceneTime};
 const json=JSON.stringify(value);
 if(json!==lastPreviewJSON&&M.writePreview(storage,value))lastPreviewJSON=json;
}
window.addEventListener("pagehide",persistPreview);
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden")persistPreview();});

const shrineImages=new Map();
const shrineArtReady=Promise.all(M.shrineImagePaths.map(path=>new Promise(resolve=>{
 const img=new Image(),entry={img,ready:false,failed:false};
 shrineImages.set(path,entry);
 img.onload=()=>{entry.ready=true;resolve();};
 img.onerror=()=>{entry.failed=true;resolve();};
 img.src=path;
})));
function paintShrineArt(ctx,s,k){
 const surroundings=k==="background"?M.shrineSurroundingsPlan(s):null;
 const landmark=M.propKeys.includes(k)&&M.propPlan(s).some(g=>g.key===k&&g.shrine);
 const plan=surroundings||(k==="background"||landmark?M.shrineArtPlan(s):k==="ground"?M.shrineGroundPlan(s):null);
 if(!plan)return;
 const entry=shrineImages.get(plan.path);
 if(!entry?.ready)throw Error(plan.path+(entry?.failed?" の読み込みに失敗しました。従来方式に切り替え可能です。":" を読み込み中です"));
 if(k==="ground")M.drawShrineGround(ctx,s,entry.img);else if(surroundings)M.drawShrineSurroundings(ctx,s,entry.img);else if(landmark){
  const ground=M.shrineGroundPlan(s),foreground=ground&&shrineImages.get(ground.path);
  if(!foreground?.ready)throw Error((ground?.path||"神域足場")+(foreground?.failed?" の読み込みに失敗しました。":" を読み込み中です"));
  M.drawShrineArt(ctx,s,entry.img,foreground.img);
 }else M.drawShrineArt(ctx,s,entry.img);
}

function shader(type,src){const o=gl.createShader(type);gl.shaderSource(o,src);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)){const e=gl.getShaderInfoLog(o);gl.deleteShader(o);throw Error(e);}return o;}
function program(src){let v,f,p;try{v=shader(gl.VERTEX_SHADER,"attribute vec2 position; varying vec2 vUv; void main(){vUv=position*.5+.5;gl_Position=vec4(position,0.,1.);}");const precision=gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT)?.precision?"highp":"mediump";f=shader(gl.FRAGMENT_SHADER,"precision "+precision+" float;\n"+src);p=gl.createProgram();gl.attachShader(p,v);gl.attachShader(p,f);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p;}catch(e){if(p)gl.deleteProgram(p);throw e;}finally{if(v)gl.deleteShader(v);if(f)gl.deleteShader(f);}}
if(gl){buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);}
function prepare(next){if(!gl||gl.isContextLost())throw Error("WebGLを利用できません");const created={};try{for(const k of M.activeRenderKeys(next)){const src=M.renderSource(next,k);created[k]=programs[k]?.src===src?programs[k]:{src,p:program(src)};}}catch(e){for(const k of Object.keys(created))if(created[k]!==programs[k])gl.deleteProgram(created[k].p);throw e;}for(const k of Object.keys(programs))if(programs[k]&&programs[k]!==created[k])gl.deleteProgram(programs[k].p);programs=created;}
function weatherConfig(next){return M.weatherSettings(next,ShaderStudio);}
function prepareWeather(next){const p=weatherConfig(next),key=p?JSON.stringify(p):"";if(key===weatherKey)return;const candidate=p?ShaderStudio.createRenderer(p,p.shaderLayers[0].code):null;if(weatherRenderer)weatherRenderer.dispose();weatherRenderer=candidate;weatherKey=key;}
function paintWeather(ctx,t,force=false){if(!weatherRenderer||(!force&&!state.weatherVisible))return;const p=weatherConfig(state);weatherRenderer.render(((t%p.duration)+p.duration)%p.duration);ctx.save();ctx.globalAlpha=state.weatherOpacity/100;ctx.imageSmoothingEnabled=false;ctx.drawImage(weatherRenderer.canvas,0,0,state.width,state.height);ctx.restore();}
function weatherCanvas(t){const c=document.createElement("canvas");c.width=state.width;c.height=state.height;paintWeather(c.getContext("2d"),t,true);return c;}
function renderOne(s,p,c,time,k){const [w,h]=M.size(s);if(surface.width!==w||surface.height!==h){surface.width=w;surface.height=h;}gl.viewport(0,0,w,h);gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,buf);const loc=gl.getAttribLocation(p,"position");if(loc>=0){gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);}const u=(n,v)=>gl.uniform1f(gl.getUniformLocation(p,n),v);gl.uniform2f(gl.getUniformLocation(p,"uResolution"),s.width,s.height);u("uSceneTime",M.scenePhase(time));u("uSeed",s.seed);u("uGrass",s.grass/100);u("uHills",s.hills/100);u("uTrees",s.trees/100);u("uClouds",s.clouds/100);u("uGround",s.groundHeight/100);u("uPeriod",["day","sunset","night"].indexOf(s.period));gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);const err=gl.getError();if(err!==gl.NO_ERROR)throw Error("WebGL描画エラー "+err);c.width=s.width;c.height=s.height;const t=c.getContext("2d");t.imageSmoothingEnabled=false;paintShrineArt(t,s,k);t.drawImage(surface,0,0,c.width,c.height);}
function renderLayers(){for(const k of M.activeRenderKeys(state))renderOne(state,programs[k].p,buffers[k],sceneTime,k);valid=true;dirty=true;}
function composite(target,x,view="all",seam=false,visibility=true){const c=target.getContext("2d"),w=state.width,h=state.height;c.clearRect(0,0,w,h);c.imageSmoothingEnabled=false;for(const k of ["sky","background","ground",...M.propPlan(state).map(g=>g.key)]){if(view!=="all"&&view!==k)continue;if(view==="all"&&visibility&&state.visible[k]===false)continue;const o=seam?Math.floor(w/2):Math.floor(M.shrineLayerOffset(state,M.propKeys.includes(k)?"ground":k,x,w));c.drawImage(buffers[k],-o,0);if(o)c.drawImage(buffers[k],w-o,0);}if(view==="weather"||(view==="all"&&state.weatherVisible))paintWeather(c,weatherTime,view==="weather");if(seam){c.fillStyle="#fff8";c.fillRect(Math.floor(w/2),0,1,h);}}
function draw(){if(!valid)return;if(canvas.width!==state.width||canvas.height!==state.height){canvas.width=state.width;canvas.height=state.height;}composite(canvas,distance,$("view").value,$("seam").checked);$("time").textContent=Math.round(distance)+" px";$("seek").value=Math.round((distance%state.width)/state.width*1000);dirty=false;if(!playing)persistPreview();}
function tick(now){if(playing&&last){const dt=Math.min(.1,(now-last)/1000);distance=(distance+dt*state.speed)%(state.width*100);weatherTime+=dt*state.weatherSpeed;sceneTime=M.advanceScenePhase(sceneTime,dt);if(M.animated(state)&&now-lastSceneFrame>=100){renderLayers();lastSceneFrame=now;}dirty=true;}last=now;if(dirty&&valid){try{draw();}catch(e){playing=false;dirty=false;status("描画失敗： "+e.message);}}requestAnimationFrame(tick);}
function sync(){const sceneId=M.shrineSceneArtId(state),sceneArt=!!sceneId,artSelect=$("shrineArtField").querySelector("select"),cosmic=M.shrineArtId(state)==="cosmic-sea";$("shrineArtField").hidden=!(M.shrineArtId(state)||sceneArt);artSelect.options[0].textContent=cosmic?"銀河空＋生成地面（本体なし）":sceneId==="cosmic-sea-inner"?"生成背景画像＋専用宇宙空＋生成地面":sceneArt?"生成背景＋生成地面":M.shrineArtId(state)==="twilight-tree"?"遠景の森＋生成地面":M.shrineSurroundingsPlan({...state,shrineArtMode:"generated"})?"周辺背景＋本体＋生成地面":"原画像＋生成地面";artSelect.options[1].textContent=sceneArt?"生成背景＋GLSL地面":"原画像＋GLSL地面";artSelect.options[1].hidden=false;$("shrineGroundVariantField").hidden=state.shrineArtMode!=="generated"||!M.shrineGroundVariants(state).length;const props=M.propPlan(state),active=new Map(props.map(g=>[g.key,g.label]));for(const k of M.propKeys){const opt=$("view").querySelector(`option[value="${k}"]`),button=document.querySelector(`[data-export="${k}"]`);opt.hidden=button.hidden=!active.has(k);opt.disabled=button.disabled=!active.has(k);opt.textContent=M.exportLabels[k]+(active.has(k)?"（"+active.get(k)+"）":"");button.title=active.get(k)||"";}if(M.propKeys.includes($("view").value)&&!active.has($("view").value))$("view").value="all";$("propSummary").textContent=props.length?props.map(g=>M.exportLabels[g.key]+"："+g.label).join(" / "):"設置物なし（背景・地面のみ出力）";const format=M.imageSpec(state);$("webpQualityField").hidden=format.ext!=="webp";updateBatchCount();updateAllAssetCount();$("weatherVisible").checked=state.weatherVisible;const w=M.weather[state.weather];$("weatherSourceInfo").textContent=w.sourceId?"再利用元： "+w.sourceId:"天候なし";$("weatherSheet").disabled=!w.sourceId;$("layerSheet").disabled=!M.animated(state);$("compositionSummary").textContent=M.filename(state).split("+").map(id=>M.themes[id]?.name||id).join(" ＋ ");for(const el of document.querySelectorAll("[data-group]"))el.checked=state[el.dataset.group].includes(el.value);for(const el of document.querySelectorAll("[data-field]"))el.value=state[el.dataset.field];for(const el of document.querySelectorAll("[data-visible]"))el.checked=state.visible[el.dataset.visible];for(const el of document.querySelectorAll("[data-read]"))el.textContent=state[el.dataset.read]+"%";}
function change(raw){try{const next=M.editableScene(raw);prepareWeather(next);prepare(next);state=next;valid=false;renderLayers();sync();status("");return true;}catch(e){status("描画失敗： "+e.message);sync();return false;}}
function selectTab(k){tab=k;for(const b of document.querySelectorAll("[data-tab]"))b.setAttribute("aria-selected",String(b.dataset.tab===k));for(const p of document.querySelectorAll("[data-pane]"))p.hidden=p.dataset.pane!==k;$("editor").hidden=!M.layers.includes(k);if(M.layers.includes(k)){$("shader").value=M.renderSource(state,k);$("view").value=k;}else $("view").value="all";dirty=true;}
for(const b of document.querySelectorAll("[data-tab]"))b.onclick=()=>{if(M.layers.includes(tab)&&$("shader").value!==M.renderSource(state,tab)&&!confirm("未反映のGLSL編集を破棄しますか？"))return;selectTab(b.dataset.tab);};
for(const el of document.querySelectorAll("[data-field]"))el.addEventListener(el.type==="range"?"input":"change",()=>{const k=el.dataset.field;if(["baseTerrain","special",...Object.keys(M.sceneryDefaults)].includes(k)){const next={...state,[k]:el.value};if(Object.keys(state.code).length&&!confirm("編集したGLSLを破棄して構成を変更しますか？")){sync();return;}if(change({...next,code:{}})&&el.type!=="range")selectTab(tab);return;}if(["speed","weatherOpacity","weatherSpeed","imageFormat","webpQuality"].includes(k)){state=M.editableScene({...state,[k]:el.value});sync();dirty=true;}else if(k==="weather"){if(change({...state,weather:el.value}))weatherTime=0;}else change({...state,[k]:el.value});});
for(const el of document.querySelectorAll("[data-group]"))el.onchange=()=>{const k=el.dataset.group;let list=state[k].filter(id=>id!==el.value);if(el.checked){if(k==="extras"&&el.value.startsWith("road-"))list=list.filter(id=>!id.startsWith("road-"));list.push(el.value);}if(Object.keys(state.code).length&&!confirm("編集したGLSLを破棄して構成を変更しますか？")){sync();return;}if(change({...state,[k]:list,code:{}}))selectTab(tab);};
for(const el of document.querySelectorAll("[data-visible]"))el.onchange=()=>{state.visible[el.dataset.visible]=el.checked;dirty=true;};
$("weatherVisible").onchange=()=>{state.weatherVisible=$("weatherVisible").checked;dirty=true;};
$("play").onclick=()=>{playing=!playing;$("play").textContent=playing?"停止":"再生";};$("reset").onclick=()=>{distance=0;weatherTime=0;sceneTime=0;if(valid&&M.animated(state))renderLayers();dirty=true;};$("seek").oninput=()=>{distance=Number($("seek").value)/1000*state.width;dirty=true;};$("view").onchange=$("seam").onchange=()=>{dirty=true;};$("random").onclick=()=>change({...state,seed:(state.seed+1)%100000});$("defaults").onclick=()=>{if(confirm("基本地形以外の設定・追加要素・天候を初期化しますか？")&&change({...M.defaults,...M.preset(state.baseTerrain)}))selectTab(tab);};
$("apply").onclick=()=>{if(M.layers.includes(tab)&&change({...state,code:{...state.code,[tab]:$("shader").value}}))$("shader").value=M.renderSource(state,tab);};$("restore").onclick=()=>{if(M.layers.includes(tab)){const code={...state.code};delete code[tab];if(change({...state,code}))$("shader").value=M.renderSource(state,tab);}};$("copy").onclick=async()=>{try{await navigator.clipboard.writeText($("shader").value);status("コピーしました");}catch(e){$("shader").select();status("手動でコピーしてください。");}};

function outputCanvas(w,h){const c=document.createElement("canvas");c.width=w;c.height=h;c.getContext("2d").imageSmoothingEnabled=false;return c;}
function mergeExportLayer(s,k,sourceCanvases){const c=outputCanvas(s.width,s.height),ctx=c.getContext("2d");for(const key of M.exportStack[k])ctx.drawImage(sourceCanvases[key],0,0);return c;}
function renderExportLayer(s,k,time,cache){
 const parts={};try{for(const key of M.exportStack[k]){let p=cache[key];if(!p){p=program(M.renderSource(s,key));cache[key]=p;}const c=outputCanvas(s.width,s.height);parts[key]=c;renderOne(s,p,c,time,key);}return mergeExportLayer(s,k,parts);}finally{for(const c of Object.values(parts)){c.width=c.height=1;}}
}
function freeExportPrograms(cache){for(const p of Object.values(cache))gl.deleteProgram(p);}
function layerFileMap(s,prefix,format,sheet=false){return Object.fromEntries(M.activeExportKeys(s).map(k=>[k,M.assetFile(prefix,k,format.ext,sheet)]));}

function download(blob,name){if(!blob){status("出力失敗");return;}const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);}
for(const b of document.querySelectorAll("[data-export]"))b.onclick=async()=>{try{if(!valid)throw Error("描画が完了していません");const k=b.dataset.export,format=M.imageSpec(state),prefix=M.assetName(state);let c,name;if(k==="weather"){if(!weatherRenderer)throw Error("天候を選択してください");c=weatherCanvas(weatherTime);name=M.weatherName(state.weather)+"."+format.ext;}else if(k==="all"){c=outputCanvas(state.width,state.height);composite(c,0);name=prefix+"_合成."+format.ext;}else{c=mergeExportLayer(state,k,buffers);name=M.assetFile(prefix,k,format.ext);}download(await M.encodeImage(c,format),name);}catch(e){status("画像出力失敗： "+e.message);}};
$("weatherSheet").onclick=async()=>{try{if(!weatherRenderer||!valid)throw Error("天候を選択してください");const w=state.width,h=state.height,format=M.imageSpec(state),name=M.weatherName(state.weather)+"_シート."+format.ext,seconds=weatherConfig(state).duration/state.weatherSpeed;if(w*4>8192||h*3>8192||w*h*12>25000000)throw Error("シート出力サイズが大きすぎます");const c=document.createElement("canvas");c.width=w*4;c.height=h*3;const ctx=c.getContext("2d");ctx.imageSmoothingEnabled=false;const duration=weatherConfig(state).duration;for(let i=0;i<12;i++)ctx.drawImage(weatherCanvas(duration*i/12),i%4*w,Math.floor(i/4)*h);download(await M.encodeImage(c,format),name);dirty=true;status("12フレーム / 1ループ "+seconds.toFixed(2)+" 秒");}catch(e){status("天候シート出力失敗： "+e.message);}};
function storedZip(entries){const enc=new TextEncoder(),chunks=[],central=[];let offset=0,total=0;const crc=bytes=>{let c=0xffffffff;for(const b of bytes){c^=b;for(let k=0;k<8;k++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;};for(const {name,bytes} of entries){const n=enc.encode(name),sum=crc(bytes),h=new Uint8Array(30+n.length),v=new DataView(h.buffer);v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x800,true);v.setUint32(14,sum,true);v.setUint32(18,bytes.length,true);v.setUint32(22,bytes.length,true);v.setUint16(26,n.length,true);h.set(n,30);chunks.push(h,bytes);const q=new Uint8Array(46+n.length),d=new DataView(q.buffer);d.setUint32(0,0x02014b50,true);d.setUint16(4,20,true);d.setUint16(6,20,true);d.setUint16(8,0x800,true);d.setUint32(16,sum,true);d.setUint32(20,bytes.length,true);d.setUint32(24,bytes.length,true);d.setUint16(28,n.length,true);d.setUint32(42,offset,true);q.set(n,46);central.push(q);offset+=h.length+bytes.length;total+=q.length;}const end=new Uint8Array(22),e=new DataView(end.buffer);e.setUint32(0,0x06054b50,true);e.setUint16(8,entries.length,true);e.setUint16(10,entries.length,true);e.setUint32(12,total,true);e.setUint32(16,offset,true);return new Blob([...chunks,...central,end],{type:"application/zip"});}
$("batchExport").onclick=async()=>{try{if(!valid)throw Error("描画が完了していません");const s=state,prefix=M.assetName(s),format=M.imageSpec(s),files=layerFileMap(s,prefix,format),entries=await Promise.all(M.activeExportKeys(s).map(async k=>{const c=mergeExportLayer(s,k,buffers);try{return {name:files[k],bytes:new Uint8Array(await (await M.encodeImage(c,format)).arrayBuffer())};}finally{c.width=c.height=1;}}));entries.push({name:"settings.json",bytes:new TextEncoder().encode(JSON.stringify(s,null,2))});entries.push({name:"manifest.json",bytes:new TextEncoder().encode(JSON.stringify({schema:1,files,props:M.propPlan(s).map(({key,label})=>({key,label})),period:s.period,imageFormat:format.ext,width:s.width,height:s.height},null,2))});download(storedZip(entries),prefix+"_"+M.batchPeriods[s.period]+".zip");}catch(e){status("一括出力失敗： "+e.message);}};
$("layerSheet").onclick=async()=>{const s=state,was=playing,cache={};playing=false;$("play").textContent="再生";try{if(!valid||!M.animated(s))throw Error("動的背景を設定してください");const w=s.width,h=s.height,format=M.imageSpec(s),prefix=M.assetName(s),files=layerFileMap(s,prefix,format,true),entries=[];if(w*4>8192||h*3>8192||w*h*12>12000000)throw Error("シート出力サイズが大きすぎます");for(const k of M.activeExportKeys(s)){const c=outputCanvas(w*4,h*3);try{for(let i=0;i<M.sceneLoop.frames;i++){const f=renderExportLayer(s,k,M.sceneFramePhase(i),cache);c.getContext("2d").drawImage(f,i%4*w,Math.floor(i/4)*h);f.width=f.height=1;}entries.push({name:files[k],bytes:new Uint8Array(await (await M.encodeImage(c,format)).arrayBuffer())});}finally{c.width=c.height=1;}}entries.push({name:"animation.json",bytes:new TextEncoder().encode(JSON.stringify({...M.sceneLoop,loop:true,frameDurationMs:M.sceneLoop.duration*1000/M.sceneLoop.frames,imageFormat:format.ext,files,width:w,height:h}))});download(storedZip(entries),prefix+"_animation.zip");}catch(e){status("動的背景出力失敗： "+e.message);}finally{freeExportPrograms(cache);playing=was&&valid;$("play").textContent=playing?"停止":"再生";dirty=true;}};
 
let multiBusy=false,multiCancelled=false;
const batchSelected=(attr)=>Array.from(document.querySelectorAll("["+attr+"]:checked")).map(x=>x.value);
function updateBatchCount(){const t=batchSelected("data-batch-terrain"),p=batchSelected("data-batch-period"),n=t.length*p.length;let images=0;try{if(n)images=M.batchPlan(state,t,p,{keep:$("batchKeep").checked}).reduce((sum,j)=>sum+M.activeExportKeys(j.state).length+($("batchComposite").checked?1:0),0);}catch{}const pixels=images*state.width*state.height;$("batchCount").textContent=n+" 組 / 画像 "+images+" 枚 / 設定JSON "+n+" 件";$("multiExport").disabled=multiBusy||!n||!images||pixels>80000000;if(pixels>80000000)$("batchCount").textContent+="（8,000万画素上限：解像度または組数を減らしてください）";}
function batchChecks(attr,values){for(const x of document.querySelectorAll("["+attr+"]"))x.checked=values.includes(x.value);updateBatchCount();}
for(const x of document.querySelectorAll("[data-batch-terrain],[data-batch-period],#batchKeep,#batchComposite"))x.addEventListener("change",updateBatchCount);
$("batchAllTerrains").onclick=()=>batchChecks("data-batch-terrain",M.groups.base);
$("batchNoTerrains").onclick=()=>batchChecks("data-batch-terrain",[]);
$("batchCurrent").onclick=()=>batchChecks("data-batch-terrain",[state.baseTerrain]);
$("multiCancel").onclick=()=>{multiCancelled=true;$("batchStatus").textContent="中止処理中…";};
$("multiExport").onclick=async()=>{
 if(multiBusy)return;
 let jobs;
 try{if(!valid)throw Error("描画が完了していません");jobs=M.batchPlan(state,batchSelected("data-batch-terrain"),batchSelected("data-batch-period"),{keep:$("batchKeep").checked});}catch(e){$("batchStatus").textContent=e.message;return;}
 const format=M.imageSpec(state),withComposite=$("batchComposite").checked,images=jobs.reduce((sum,j)=>sum+M.activeExportKeys(j.state).length+(withComposite?1:0),0);
 if(images*state.width*state.height>80000000){$("batchStatus").textContent="出力画素数上限を超えています";return;}
 const snapshot=state,wasPlaying=playing,entries=[],manifest=[],enc=new TextEncoder(),savedControls=new Map();
 let bytes=0,done=0;
 multiBusy=true;multiCancelled=false;playing=false;$("play").textContent="再生";
 // Lock controls during export. Preview itself and state are never replaced.
 for(const el of document.querySelectorAll(".workspace button,.workspace input,.workspace select,.workspace textarea")){if(el.id==="multiCancel")continue;savedControls.set(el,el.disabled);el.disabled=true;}
 $("multiCancel").disabled=false;$("batchProgress").hidden=false;$("batchProgress").max=jobs.length;$("batchProgress").value=0;
 const add=(name,data)=>{bytes+=data.byteLength;if(bytes>160*1024*1024)throw Error("ZIPの160MiB上限を超えました。対象を分けて出力してください");entries.push({name,bytes:data});};
 const yieldUI=()=>new Promise(resolve=>setTimeout(resolve,0));
 const stop=()=>{if(multiCancelled)throw Error("中止しました");if(!gl||gl.isContextLost())throw Error("WebGLコンテキスト消失");};
 try{
  await shrineArtReady;stop();
  for(const job of jobs){stop();$("batchStatus").textContent=(done+1)+" / "+jobs.length+"： "+M.themes[job.terrain].name+"・"+M.batchPeriods[job.period];await yieldUI();stop();
   const s=job.state,canvases={},cache={},prefix=M.assetName(s),dir="terrain/"+M.batchPeriods[s.period],files=layerFileMap(s,prefix,format);
   try{for(const k of M.activeExportKeys(s)){stop();const c=renderExportLayer(s,k,0,cache);canvases[k]=c;const blob=await M.encodeImage(c,format);stop();add(dir+"/"+files[k],new Uint8Array(await blob.arrayBuffer()));}
    if(withComposite){const c=outputCanvas(s.width,s.height),ctx=c.getContext("2d");for(const k of M.activeExportKeys(s))ctx.drawImage(canvases[k],0,0);files.combined=prefix+"_合成."+format.ext;add(dir+"/"+files.combined,new Uint8Array(await (await M.encodeImage(c,format)).arrayBuffer()));c.width=c.height=1;}
    files.settings=prefix+"_settings.json";add(dir+"/"+files.settings,enc.encode(JSON.stringify(s,null,2)));manifest.push({terrain:job.terrain,period:job.period,path:dir,width:s.width,height:s.height,layers:M.activeExportKeys(s),props:M.propPlan(s).map(({key,label})=>({key,label})),combined:withComposite,files});
   }finally{freeExportPrograms(cache);for(const c of Object.values(canvases)){c.width=c.height=1;}}
   $("batchProgress").value=++done;await yieldUI();
  }
  stop();add("manifest.json",enc.encode(JSON.stringify({schema:1,count:jobs.length,imageFormat:format.ext,webpQuality:format.quality===undefined?null:Math.round(format.quality*100),weather:"none",time:0,scenes:manifest},null,2)));
  const zip=storedZip(entries);stop();download(zip,"background-batch-"+jobs.length+".zip");$("batchStatus").textContent=jobs.length+" 組のZIPを作成しました";
 }catch(e){$("batchStatus").textContent=multiCancelled?"中止しました（ZIP未出力）":"一括出力失敗： "+e.message;}
 finally{multiBusy=false;for(const [el,disabled] of savedControls)el.disabled=disabled;$("multiCancel").disabled=true;playing=wasPlaying&&valid;$("play").textContent=playing?"停止":"再生";dirty=true;updateBatchCount();}
};

function updateAllAssetCount(){const n=M.allAssetSummary(state);const w=state.width,h=state.height,limit=w*4>8192||h*3>8192||w*h*12>12000000;$("allAssetCount").textContent=n.staticSets+" 静止背景 / "+n.animatedSets+" 動的背景 / "+n.weatherSets+" 天候 / 画像 "+n.images+" 枚"+(limit?"（解像度を下げてください）":"");$("allAssetExport").disabled=multiBusy||limit;}
$("allAssetCancel").onclick=()=>{multiCancelled=true;$("allAssetStatus").textContent="中止処理中…";};
$("allAssetExport").onclick=async()=>{
 if(multiBusy)return;
 if(!valid){$("allAssetStatus").textContent="描画が完了していません";return;}
 const w=state.width,h=state.height;
 if(w*4>8192||h*3>8192||w*h*12>12000000){$("allAssetStatus").textContent="シート出力の解像度上限を超えています";return;}
 const jobs=M.allAssetPlan(state),format=M.imageSpec(state),wasPlaying=playing,entries=[],records=[],failures=[],savedControls=new Map(),enc=new TextEncoder();
 let totalBytes=0,done=0;
 const maxBytes=256*1024*1024;
 const stop=()=>{if(multiCancelled)throw Error("中止しました");if(!gl||gl.isContextLost())throw Error("WebGLコンテキスト消失");};
 const yieldUI=()=>new Promise(resolve=>setTimeout(resolve,0));
 function canvas(w,h){const c=document.createElement("canvas");c.width=w;c.height=h;c.getContext("2d").imageSmoothingEnabled=false;return c;}
 const encode=async(c,name)=>{const blob=await M.encodeImage(c,format);stop();return {name,bytes:new Uint8Array(await blob.arrayBuffer())};};
 const json=(name,value)=>({name,bytes:enc.encode(JSON.stringify(value,null,2))});
 const meta={imageFormat:format.ext,webpQuality:format.quality===undefined?null:Math.round(format.quality*100)};
 function commitEntries(staged){const n=staged.reduce((sum,e)=>sum+e.bytes.byteLength,0);if(totalBytes+n>maxBytes)throw Error("ZIPの256MiB上限を超えました。解像度またはWebP品質を下げてください");totalBytes+=n;for(const e of staged)entries.push(e);}
 multiBusy=true;multiCancelled=false;playing=false;$("play").textContent="再生";
 for(const el of document.querySelectorAll(".workspace button,.workspace input,.workspace select,.workspace textarea")){if(el.id==="allAssetCancel")continue;savedControls.set(el,el.disabled);el.disabled=true;}
 $("allAssetCancel").disabled=false;$("allAssetProgress").hidden=false;$("allAssetProgress").max=jobs.length;$("allAssetProgress").value=0;
 try{
  await shrineArtReady;stop();
  // Detect an unsupported requested codec before expensive rendering.
  const probe=canvas(1,1);await M.encodeImage(probe,format);probe.width=1;stop();
  for(const job of jobs){
   stop();$("allAssetStatus").textContent=(done+1)+" / "+jobs.length+"： "+job.label;await yieldUI();stop();
   const s=job.state,staged=[],files={},cache={},canvases=[],layout=M.assetLayout(job),dir=layout.dir,prefix=layout.prefix;let renderer=null,animation=null,failed=null;
   try{
    if(job.kind==="weather"){
     const p=weatherConfig(s);renderer=ShaderStudio.createRenderer(p,p.shaderLayers[0].code);
     const sheet=canvas(w*4,h*3),frame=canvas(w,h),ctx=frame.getContext("2d");canvases.push(sheet,frame);
     for(let i=0;i<12;i++){stop();renderer.render(p.duration*i/12);ctx.clearRect(0,0,w,h);ctx.globalAlpha=s.weatherOpacity/100;ctx.drawImage(renderer.canvas,0,0,w,h);sheet.getContext("2d").drawImage(frame,i%4*w,Math.floor(i/4)*h);if(i===0){files.still=prefix+"."+format.ext;staged.push(await encode(frame,dir+"/"+files.still));}await yieldUI();}
     files.sheet=prefix+"_シート."+format.ext;staged.push(await encode(sheet,dir+"/"+files.sheet));animation={columns:4,rows:3,frames:12,duration:p.duration/s.weatherSpeed,loop:true,frameDurationMs:p.duration/s.weatherSpeed*1000/12,...meta,width:w,height:h,files:{weather:files.sheet}};
    }else if(job.kind==="animated"){
     // Render and encode one layer at a time to keep peak canvas memory bounded.
     for(const k of M.activeExportKeys(s)){stop();const sheet=canvas(w*4,h*3);canvases.push(sheet);
      for(let i=0;i<M.sceneLoop.frames;i++){stop();const frame=renderExportLayer(s,k,M.sceneFramePhase(i),cache);sheet.getContext("2d").drawImage(frame,i%4*w,Math.floor(i/4)*h);frame.width=frame.height=1;await yieldUI();}
      files[k]=M.assetFile(prefix,k,format.ext,true);staged.push(await encode(sheet,dir+"/"+files[k]));sheet.width=sheet.height=1;
     }
     animation={...M.sceneLoop,loop:true,frameDurationMs:M.sceneLoop.duration*1000/M.sceneLoop.frames,...meta,width:w,height:h,files:{...files}};
    }else{
     for(const k of M.activeExportKeys(s)){stop();const c=renderExportLayer(s,k,0,cache);canvases.push(c);files[k]=M.assetFile(prefix,k,format.ext);staged.push(await encode(c,dir+"/"+files[k]));c.width=c.height=1;}
    }
    if(animation){files.animation=prefix+"_animation.json";staged.push(json(dir+"/"+files.animation,animation));}
    files.settings=prefix+"_settings.json";staged.push(json(dir+"/"+files.settings,s));
   }catch(e){stop();failed=String(e.message||e);}
   finally{freeExportPrograms(cache);if(renderer)renderer.dispose();for(const c of canvases){c.width=c.height=1;}}
   stop();
   if(failed){failures.push({path:job.id,label:job.label,error:failed});}
   else{commitEntries(staged);records.push({id:job.id,path:dir,prefix,category:job.category,kind:job.kind,label:job.label,baseTerrain:s.baseTerrain,period:s.period,width:w,height:h,props:M.propPlan(s).map(({key,label})=>({key,label})),files});}
   $("allAssetProgress").value=++done;await yieldUI();
  }
  stop();commitEntries([json("manifest.json",{schema:1,complete:failures.length===0,expected:jobs.length,count:records.length,failed:failures.length,...meta,scenes:records,failures})]);
  if(!records.length)throw Error("すべての素材の生成に失敗しました："+(failures[0]?.error||""));
  if(failures.length)commitEntries([json("errors.json",failures)]);
  stop();download(storedZip(entries),"background-all-"+format.ext+(failures.length?"-partial":"")+".zip");
  $("allAssetStatus").textContent=failures.length?records.length+" 件成功・"+failures.length+" 件失敗（partial ZIP内のerrors.json参照）":records.length+" 件の全素材ZIPを作成しました";
 }catch(e){$("allAssetStatus").textContent=multiCancelled?"中止しました（ZIP未出力）":"全素材出力失敗： "+e.message;}
 finally{multiBusy=false;for(const [el,disabled] of savedControls)el.disabled=disabled;$("allAssetCancel").disabled=true;playing=wasPlaying&&valid;$("play").textContent=playing?"停止":"再生";dirty=true;updateBatchCount();updateAllAssetCount();}
};

batchChecks("data-batch-terrain",[state.baseTerrain]);batchChecks("data-batch-period",[state.period]);updateAllAssetCount();

$("save").onclick=()=>download(new Blob([JSON.stringify(state,null,2)],{type:"application/json"}),M.filename(state)+"-background.json");$("load").onchange=async e=>{try{const f=e.target.files[0];if(!f)return;if(f.size>400000)throw Error("JSONサイズが大きすぎます");const data=JSON.parse(await f.text());if(data.schema!==1||!Object.prototype.hasOwnProperty.call(M.themes,data.theme))throw Error("非対応の背景設定");const normalized=M.normalize(data);if(normalized.mode==="legacy"&&!confirm("旧単独テーマの設定です。重ね合わせ方式に変換して読み込みます。元の描画と異なる場合があります。続けますか？"))return;if(change(data))selectTab(tab);}catch(err){status("読込失敗： "+err.message);}finally{e.target.value="";}};
surface.addEventListener("webglcontextlost",e=>{e.preventDefault();valid=false;playing=false;status("WebGLコンテキストが失われました。ページを再読込してください。");});
selectTab(tab);
if(savedPreview){$("view").value=savedPreview.view;$("seam").checked=savedPreview.seam;}
sync();change(state);previewReady=true;requestAnimationFrame(tick);
shrineArtReady.then(()=>{if((M.shrineArtPlan(state)||M.shrineGroundPlan(state))&&!multiBusy&&!valid)change(state);});
})();