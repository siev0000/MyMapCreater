"use strict";
const $=id=>document.getElementById(id);
const M=SoundCreator,RATE=44100;
const definitions=[
 ["duration","長さ","秒",.05,"効果音全体の時間"],["freq","開始周波数","Hz",5,"音程・音色の開始値"],["end","終了周波数","Hz",5,"音程・音色の終了値"],
 ["noise","ノイズ量","%",1,"波形とノイズの混合"],["attack","立ち上がり","ms",1,"発音開始の速さ"],["decay","減衰","",.1,"大きいほど速く消える"],["resonance","共鳴成分","%",1,"倍音・金属的な響き"],["volume","出力音量","%",1,"WAVにも反映"]
];
let p=M.validate({type:"slash",seed:1}),samples=null,playing=false,raf=0,queued=0;
let external=null,externalDuration=0,externalWave=null,externalCategory="物理攻撃",externalToken=0;
let originalPCM=null,editedPCM=null,originalDuration=0;
const editIds=['editStart','editEnd','editSpeed','editGain','editFadeIn','editFadeOut','editReverse'];
const activeDuration=()=>external?externalDuration:p.duration;
const activeName=()=>external?external.name:M.presets[p.type].name;
const AUTO_PLAY_KEY="MyMapCreater.soundCreator.autoPlay";
function restoreAutoPlay(){
 try{const stored=localStorage.getItem(AUTO_PLAY_KEY);if(stored==="0"||stored==="1")$("autoPlay").checked=stored==="1";}catch(e){}
}
restoreAutoPlay();
$("autoPlay").addEventListener("change",()=>{try{localStorage.setItem(AUTO_PLAY_KEY,$("autoPlay").checked?"1":"0");}catch(e){$("status").textContent="自動再生の設定をブラウザーに保存できませんでした。";}});
function auditionSelection(){if($("autoPlay").checked)playCurrent();}
const fields={};
const filters=["物理攻撃","魔法","UI"];
let currentCategory=M.categories[p.type][0];
const categoryBar=document.createElement("div");categoryBar.className="category-bar";categoryBar.setAttribute("aria-label","分類");$("presets").before(categoryBar);
for(const cat of filters){const b=document.createElement("button");b.type="button";b.dataset.category=cat;b.textContent=cat;b.addEventListener("click",()=>{currentCategory=cat;renderPresets();});categoryBar.append(b);}
function renderPresets(){
 $("presets").replaceChildren();
 for(const b of categoryBar.children)b.setAttribute("aria-pressed",String(b.dataset.category===currentCategory));
 const groups=new Map();
 for(const [type,item] of Object.entries(M.presets)){
 const [cat,group]=M.categories[type];if(cat!==currentCategory)continue;
 if(!groups.has(group)){const box=document.createElement("div");box.className="preset-group";const label=document.createElement("div");label.className="preset-group-label";label.textContent=group;const buttons=document.createElement("div");buttons.className="preset-buttons";box.append(label,buttons);$("presets").append(box);groups.set(group,buttons);}
 const b=document.createElement("button");b.type="button";b.dataset.type=type;b.textContent=item.name;b.setAttribute("aria-pressed",String(type===p.type));b.addEventListener("click",()=>{p=M.validate({type,seed:p.seed});refresh();auditionSelection();});groups.get(group).append(b);
 }
}
for(const [key,name,unit,step,help] of definitions){
 const div=document.createElement("div");div.className="control";const label=document.createElement("label");label.htmlFor="param-"+key;label.textContent=name;const output=document.createElement("output");label.append(output);const input=document.createElement("input");input.type="range";input.id="param-"+key;input.min=M.ranges[key][0];input.max=M.ranges[key][1];input.step=step;const hint=document.createElement("small");hint.textContent=help;div.append(label,input,hint);$("controls").append(div);fields[key]={input,output,unit};
 input.addEventListener("input",()=>{p[key]=Number(input.value);output.textContent=display(key);stop();cancelAnimationFrame(queued);queued=requestAnimationFrame(generate);});
}
function display(key){return (key==="duration"?p[key].toFixed(2):key==="decay"?p[key].toFixed(1):Math.round(p[key]))+" "+fields[key].unit;}
function refresh(){for(const [key,f] of Object.entries(fields)){f.input.value=p[key];f.output.textContent=display(key);}currentCategory=M.categories[p.type][0];renderPresets();$("seed").value=p.seed;generate();}
function generate(){$("activeSound").textContent=M.presets[p.type].name;cancelAnimationFrame(queued);queued=0;stop();samples=M.synth(p,RATE);peak=0;for(const x of samples)peak=Math.max(peak,Math.abs(x));$("info").textContent=p.duration.toFixed(2)+" 秒 / 44.1 kHz / ピーク "+Math.round(peak*100)+"%";$("status").textContent=peak===0?"出力音量が0です。":"生成完了。再生して確認できます。";setPreview();draw();}
function draw(position=null){
 const samplesToDraw=external?externalWave:samples,duration=activeDuration();
 const c=$("wave"),rect=c.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2),w=Math.max(1,Math.round(rect.width*d)),h=Math.max(1,Math.round(rect.height*d));
 if(c.width!==w||c.height!==h){c.width=w;c.height=h;}
 const g=c.getContext("2d"),left=38*d,right=w-10*d,top=12*d,bottom=h-24*d,mid=(top+bottom)/2,span=Math.max(1,right-left);
 g.clearRect(0,0,w,h);g.font=11*d+"px system-ui";g.fillStyle="#9aafc1";g.strokeStyle="#2b4052";g.lineWidth=d;
 for(const a of [-1,-.5,0,.5,1]){const y=mid-a*(bottom-top)/2;g.beginPath();g.moveTo(left,y);g.lineTo(right,y);g.stroke();g.fillText(String(a),3*d,y+4*d);}
 for(let j=0;j<=5;j++){const x=left+span*j/5;g.beginPath();g.moveTo(x,top);g.lineTo(x,bottom);g.stroke();g.textAlign=j===0?"left":j===5?"right":"center";g.fillText((duration*j/5).toFixed(2)+"s",x,h-5*d);}g.textAlign="left";
 if(samplesToDraw){const samples=samplesToDraw;g.strokeStyle="#91cafa";g.beginPath();for(let j=0;j<Math.ceil(span);j++){const a=Math.floor(j*samples.length/span),b=Math.min(samples.length,Math.max(a+1,Math.floor((j+1)*samples.length/span)));let lo=1,hi=-1;for(let k=a;k<b;k++){lo=Math.min(lo,samples[k]);hi=Math.max(hi,samples[k]);}g.moveTo(left+j,mid-hi*(bottom-top)/2);g.lineTo(left+j,mid-lo*(bottom-top)/2);}g.stroke();}
 if(position!==null){const x=left+span*Math.min(1,position/Math.max(.001,duration));g.strokeStyle="#f5c87a";g.lineWidth=2*d;g.beginPath();g.moveTo(x,top);g.lineTo(x,bottom);g.stroke();}
}
const audio=$("audio"),testAudio=$("testAudio");
let previewUrl=null,testUrl=null,previewGain=1,peak=0;
function updateAudioInfo(){
 const vol=Math.round(audio.volume*100);
 $("audioInfo").textContent="音声: "+(audio.error?"エラー "+audio.error.code:audio.readyState>=2?"再生可能":"読み込み中")+" / 試聴音量 "+vol+"% / 補正 "+previewGain.toFixed(1)+"倍";
}
function stopTest(){testAudio.pause();try{testAudio.currentTime=0;}catch(e){}}
function stop(){playing=false;cancelAnimationFrame(raf);audio.pause();try{audio.currentTime=0;}catch(e){}$("time").textContent="0.00 秒";$("play").disabled=false;$("stop").disabled=true;if(samples)draw();}
function tick(){if(audio.paused||audio.ended)return;$("time").textContent=audio.currentTime.toFixed(2)+" 秒";draw(audio.currentTime);raf=requestAnimationFrame(tick);}
function setPreview(){
 stop();stopTest();
 previewGain=$("normalize").checked&&peak>0?Math.min(10,.8/peak):1;
 const pcm=Float32Array.from(samples,x=>Math.max(-1,Math.min(1,x*previewGain)));
 const old=previewUrl;previewUrl=URL.createObjectURL(new Blob([M.wav(pcm,RATE)],{type:"audio/wav"}));
 audio.src=previewUrl;audio.loop=$("loop").checked;audio.muted=false;audio.volume=Number($("monitor").value)/100;audio.load();
 if(old)URL.revokeObjectURL(old);
 updateAudioInfo();
}
function playCurrent(){
 if(!external&&(!samples||!previewUrl)){$("status").textContent="音声がまだ生成されていません。";return;}
 stopTest();if(audio.ended)audio.currentTime=0;audio.muted=false;
 // Call play directly within the user gesture; do not await AudioContext activation.
 try{const result=audio.play();if(result&&typeof result.catch==="function")result.catch(e=>{if(e.name!=="AbortError")$("status").textContent="再生失敗: "+e.message+"。標準プレーヤーでも試してください。";});}catch(e){$("status").textContent="再生失敗: "+e.message;}
}
$("play").addEventListener("click",()=>{if(queued){cancelAnimationFrame(queued);queued=0;generate();}playCurrent();});
$("stop").addEventListener("click",()=>{stop();stopTest();$("status").textContent="停止しました。";});
$("loop").addEventListener("change",()=>{audio.loop=$("loop").checked;});
$("normalize").addEventListener("change",()=>{if(samples&&!external)setPreview();});
$("monitor").addEventListener("input",()=>{audio.volume=Number($("monitor").value)/100;audio.muted=false;updateAudioInfo();});
audio.addEventListener("volumechange",()=>{$("monitor").value=Math.round(audio.volume*100);updateAudioInfo();});
audio.addEventListener("canplay",updateAudioInfo);
audio.addEventListener("loadedmetadata",()=>{if(external&&Number.isFinite(audio.duration)){externalDuration=audio.duration;$("info").textContent=externalDuration.toFixed(2)+" 秒 / "+(editedPCM?"加工済み":"外部素材");draw();}});
audio.addEventListener("playing",()=>{stopTest();playing=true;$("play").disabled=true;$("stop").disabled=false;$("status").textContent="再生中: "+activeName();cancelAnimationFrame(raf);tick();});
audio.addEventListener("pause",()=>{playing=false;cancelAnimationFrame(raf);$("play").disabled=false;$("stop").disabled=audio.currentTime===0;});
audio.addEventListener("ended",()=>{playing=false;cancelAnimationFrame(raf);$("play").disabled=false;$("stop").disabled=false;$("time").textContent=activeDuration().toFixed(2)+" 秒";draw(activeDuration());$("status").textContent="再生終了。音が聞こえない場合は音声テストを実行してください。";});
audio.addEventListener("timeupdate",()=>{if(audio.paused){$("time").textContent=audio.currentTime.toFixed(2)+" 秒";draw(audio.currentTime);}});
audio.addEventListener("error",()=>{if(!audio.error)return;updateAudioInfo();$("status").textContent="音声読み込みエラー: "+audio.error.code+" "+(audio.error.message||"");});
const tone=new Float32Array(Math.round(RATE*.7));
for(let i=0;i<tone.length;i++){const t=i/RATE;tone[i]=.25*Math.sin(2*Math.PI*660*t)*Math.min(1,t/.025,(.7-t)/.06);}
testUrl=URL.createObjectURL(new Blob([M.wav(tone,RATE)],{type:"audio/wav"}));testAudio.src=testUrl;
$("testTone").addEventListener("click",()=>{stop();stopTest();testAudio.muted=false;testAudio.volume=.75;try{const result=testAudio.play();if(result&&typeof result.catch==="function")result.catch(e=>{$("status").textContent="音声テスト失敗: "+e.message;});}catch(e){$("status").textContent="音声テスト失敗: "+e.message;}});
testAudio.addEventListener("playing",()=>{$("status").textContent="音声テスト中（660Hz・0.7秒）";$("stop").disabled=false;});
testAudio.addEventListener("ended",()=>{$("status").textContent="音声テスト終了。聞こえなければ端末のメディア音量・出力先を確認してください。";$("stop").disabled=true;});
testAudio.addEventListener("error",()=>{$("status").textContent="音声テストの読み込みエラー";});
window.addEventListener("pagehide",()=>{stop();stopTest();});
$("seed").addEventListener("change",()=>{try{p=M.validate({...p,seed:Number($("seed").value)});generate();}catch(e){$("seed").value=p.seed;$("status").textContent=e.message;}});
$("variation").addEventListener("click",()=>{p.seed=(p.seed%2147483647)+1;$("seed").value=p.seed;generate();});$("reset").addEventListener("click",()=>{p=M.validate({type:p.type,seed:1});refresh();});
function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$("saveWav").addEventListener("click",()=>{download(new Blob([M.wav(M.synth(p,RATE),RATE)],{type:"audio/wav"}),p.type+"-"+p.seed+".wav");});
$("saveJson").addEventListener("click",()=>download(new Blob([JSON.stringify({version:1,...p},null,2)],{type:"application/json"}),p.type+"-"+p.seed+".json"));
$("loadJson").addEventListener("click",()=>$("file").click());$("file").addEventListener("change",async()=>{try{const f=$("file").files[0];if(!f)return;if(f.size>65536)throw Error("設定ファイルが大きすぎます");const obj=JSON.parse(await f.text());if(obj.version!==1)throw Error("未対応の設定形式");p=M.validate(obj);refresh();}catch(e){$("status").textContent="読込失敗: "+e.message;}finally{$("file").value="";}});
if(typeof ResizeObserver!=="undefined")new ResizeObserver(()=>draw()).observe($("wave"));else window.addEventListener("resize",()=>draw());
function resetEditFields(){
 $("editStart").value=0;$("editEnd").value=originalDuration;$("editStart").max=originalDuration;$("editEnd").max=originalDuration;$("editSpeed").value=1;$("editGain").value=1;$("editFadeIn").value=0;$("editFadeOut").value=0;$("editReverse").checked=false;showEditValues();
}
function showEditValues(){$("speedValue").textContent=Number($("editSpeed").value).toFixed(2)+"倍";$("gainValue").textContent=Math.round(Number($("editGain").value)*100)+"%";}
function editSettings(){return {start:Number($("editStart").value),end:Number($("editEnd").value),speed:Number($("editSpeed").value),gain:Number($("editGain").value),fadeIn:Number($("editFadeIn").value),fadeOut:Number($("editFadeOut").value),reverse:$("editReverse").checked};}
for(const id of editIds)$(id).addEventListener("input",()=>{showEditValues();$("exportEdit").disabled=true;$("editStatus").textContent="設定変更済み。「加工を反映」で試聴・出力を更新します。";});
$("applyEdit").addEventListener("click",()=>{if(!originalPCM)return;try{
 const result=ExternalAudioEdit.processPCM(originalPCM,RATE,editSettings());stop();stopTest();editedPCM=result.samples;externalWave=editedPCM;externalDuration=result.duration;
 const old=previewUrl;previewUrl=URL.createObjectURL(new Blob([M.wav(editedPCM,RATE)],{type:"audio/wav"}));audio.src=previewUrl;audio.loop=$("loop").checked;audio.load();if(old)URL.revokeObjectURL(old);
 $("activeSound").textContent=external.name+"（加工）";$("info").textContent=result.duration.toFixed(2)+" 秒 / 加工済み";$("editStatus").textContent=result.duration.toFixed(3)+" 秒 / ピーク "+Math.round(result.peak*100)+"%"+(result.clipped?" / クリッピング "+result.clipped+"サンプル（音量を下げてください）":"");
 $("status").textContent="加工完了。再生ボタンで試聴できます。";$("exportEdit").disabled=false;updateAudioInfo();draw();
 }catch(e){$("editStatus").textContent=e.message;}});
$("resetEdit").addEventListener("click",()=>{if(external)selectExternal(external);});
$("exportEdit").addEventListener("click",()=>{if(external&&editedPCM&&!$("exportEdit").disabled)download(new Blob([M.wav(editedPCM,RATE)],{type:"audio/wav"}),external.id+"-edited.wav");});

function renderExternal(){
 const bar=$("externalCategories"),grid=$("externalPresets");bar.replaceChildren();grid.replaceChildren();
 for(const cat of ["物理攻撃","魔法"]){const b=document.createElement("button");b.type="button";b.textContent=cat;b.setAttribute("aria-pressed",String(cat===externalCategory));b.addEventListener("click",()=>{externalCategory=cat;renderExternal();});bar.append(b);}
 const groups=new Map();
 const query=$("externalSearch").value.trim().toLowerCase();
 for(const item of ExternalSoundCatalog.filter(x=>x.category===externalCategory&&(!query||[x.name,x.group,x.related,x.author,x.original].join(" ").toLowerCase().includes(query)))){
 if(!groups.has(item.group)){const box=document.createElement("div");box.className="preset-group";const label=document.createElement("div");label.className="preset-group-label";label.textContent=item.group;const buttons=document.createElement("div");buttons.className="preset-buttons";box.append(label,buttons);grid.append(box);groups.set(item.group,buttons);}
 const b=document.createElement("button");b.type="button";b.textContent=item.name;b.setAttribute("aria-pressed",String(external?.id===item.id));b.addEventListener("click",()=>{selectExternal(item);auditionSelection();});groups.get(item.group).append(b);
 }
}
function switchMode(isExternal){
 $("synthPanel").hidden=isExternal;$("externalPanel").hidden=!isExternal;$("modeSynth").setAttribute("aria-pressed",String(!isExternal));$("modeExternal").setAttribute("aria-pressed",String(isExternal));$("normalize").disabled=isExternal;
 if(isExternal){selectExternal(ExternalSoundCatalog.find(x=>x.category===externalCategory)||ExternalSoundCatalog[0]);}
 else {stop();external=null;externalToken++;externalWave=null;originalPCM=null;editedPCM=null;refresh();}
}
function selectExternal(item){
 stop();stopTest();cancelAnimationFrame(queued);queued=0;external=item;externalDuration=0;externalWave=null;originalPCM=null;editedPCM=null;originalDuration=0;$('externalEdit').disabled=true;$('exportEdit').disabled=true;$('editStatus').textContent='音声読込中';const token=++externalToken;
 previewGain=1;const previous=previewUrl;previewUrl=null;audio.src=item.path;audio.loop=$("loop").checked;audio.muted=false;audio.volume=Number($("monitor").value)/100;audio.load();if(previous)URL.revokeObjectURL(previous);
 $("activeSound").textContent=item.name;$("info").textContent="外部素材 / 読込中";$("status").textContent="外部素材を選択しました。再生ボタンで試聴できます。";$("externalName").textContent=item.name;
 const link=document.createElement("a");link.href=item.source;link.target="_blank";link.rel="noopener noreferrer";link.textContent=item.author+" / "+item.license;$("externalSource").replaceChildren(link,document.createTextNode(" / "+item.original));
 $("externalRelated").textContent="用途候補: "+item.related;$("externalDownload").href=item.path;$("externalDownload").download=item.path.split("/").pop();
 externalCategory=item.category;renderExternal();updateAudioInfo();draw();
 (async()=>{try{const C=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(!C)throw Error("波形デコード非対応");const res=await fetch(item.path);if(!res.ok)throw Error("HTTP "+res.status);const data=await res.arrayBuffer();const context=new C(1,1,44100);const buffer=await context.decodeAudioData(data);if(token!==externalToken)return;originalPCM=new Float32Array(buffer.length);for(let ch=0;ch<buffer.numberOfChannels;ch++){const data=buffer.getChannelData(ch);for(let i=0;i<data.length;i++)originalPCM[i]+=data[i]/buffer.numberOfChannels;}originalDuration=originalPCM.length/RATE;externalWave=originalPCM;externalDuration=originalDuration;resetEditFields();$("externalEdit").disabled=false;$("editStatus").textContent="加工可能。元音源を保持しています。";draw();}catch(e){if(token===externalToken){$("info").textContent=(externalDuration?externalDuration.toFixed(2)+" 秒 / ":"")+"外部素材 / 波形取得不可";$("editStatus").textContent="加工不可: "+e.message+"。元音源の再生・保存は可能です。";}}})();
}
$("externalSearch").addEventListener("input",renderExternal);
$("modeSynth").addEventListener("click",()=>{if(external){switchMode(false);auditionSelection();}});
$("modeExternal").addEventListener("click",()=>{if(!external){switchMode(true);auditionSelection();}});

refresh();
