"use strict";
const $=id=>document.getElementById(id);
const M=SoundCreator,RATE=44100;
const definitions=[
 ["duration","長さ","秒",.05,"効果音全体の時間"],["freq","開始周波数","Hz",5,"音程・音色の開始値"],["end","終了周波数","Hz",5,"音程・音色の終了値"],
 ["noise","ノイズ量","%",1,"波形とノイズの混合"],["attack","立ち上がり","ms",1,"発音開始の速さ"],["decay","減衰","",.1,"大きいほど速く消える"],["resonance","共鳴成分","%",1,"倍音・金属的な響き"],["volume","出力音量","%",1,"WAVにも反映"]
];
let p=M.validate({type:"slash",seed:1}),samples=null,ctx=null,source=null,gain=null,playing=false,start=0,raf=0,queued=0;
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
 const b=document.createElement("button");b.type="button";b.dataset.type=type;b.textContent=item.name;b.setAttribute("aria-pressed",String(type===p.type));b.addEventListener("click",()=>{p=M.validate({type,seed:p.seed});refresh();});groups.get(group).append(b);
 }
}
for(const [key,name,unit,step,help] of definitions){
 const div=document.createElement("div");div.className="control";const label=document.createElement("label");label.htmlFor="param-"+key;label.textContent=name;const output=document.createElement("output");label.append(output);const input=document.createElement("input");input.type="range";input.id="param-"+key;input.min=M.ranges[key][0];input.max=M.ranges[key][1];input.step=step;const hint=document.createElement("small");hint.textContent=help;div.append(label,input,hint);$("controls").append(div);fields[key]={input,output,unit};
 input.addEventListener("input",()=>{p[key]=Number(input.value);output.textContent=display(key);stop();cancelAnimationFrame(queued);queued=requestAnimationFrame(generate);});
}
function display(key){return (key==="duration"?p[key].toFixed(2):key==="decay"?p[key].toFixed(1):Math.round(p[key]))+" "+fields[key].unit;}
function refresh(){for(const [key,f] of Object.entries(fields)){f.input.value=p[key];f.output.textContent=display(key);}currentCategory=M.categories[p.type][0];renderPresets();$("seed").value=p.seed;generate();}
function generate(){cancelAnimationFrame(queued);stop();samples=M.synth(p,RATE);let peak=0;for(const x of samples)peak=Math.max(peak,Math.abs(x));$("info").textContent=p.duration.toFixed(2)+" 秒 / 44.1 kHz / ピーク "+Math.round(peak*100)+"%";$("status").textContent="生成完了。再生して確認できます。";draw();}
function draw(position=null){
 const c=$("wave"),rect=c.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2),w=Math.max(1,Math.round(rect.width*d)),h=Math.max(1,Math.round(rect.height*d));
 if(c.width!==w||c.height!==h){c.width=w;c.height=h;}
 const g=c.getContext("2d"),left=38*d,right=w-10*d,top=12*d,bottom=h-24*d,mid=(top+bottom)/2,span=Math.max(1,right-left);
 g.clearRect(0,0,w,h);g.font=11*d+"px system-ui";g.fillStyle="#9aafc1";g.strokeStyle="#2b4052";g.lineWidth=d;
 for(const a of [-1,-.5,0,.5,1]){const y=mid-a*(bottom-top)/2;g.beginPath();g.moveTo(left,y);g.lineTo(right,y);g.stroke();g.fillText(String(a),3*d,y+4*d);}
 for(let j=0;j<=5;j++){const x=left+span*j/5;g.beginPath();g.moveTo(x,top);g.lineTo(x,bottom);g.stroke();g.textAlign=j===0?"left":j===5?"right":"center";g.fillText((p.duration*j/5).toFixed(2)+"s",x,h-5*d);}g.textAlign="left";
 if(samples){g.strokeStyle="#91cafa";g.beginPath();for(let j=0;j<Math.ceil(span);j++){const a=Math.floor(j*samples.length/span),b=Math.min(samples.length,Math.max(a+1,Math.floor((j+1)*samples.length/span)));let lo=1,hi=-1;for(let k=a;k<b;k++){lo=Math.min(lo,samples[k]);hi=Math.max(hi,samples[k]);}g.moveTo(left+j,mid-hi*(bottom-top)/2);g.lineTo(left+j,mid-lo*(bottom-top)/2);}g.stroke();}
 if(position!==null){const x=left+span*Math.min(1,position/p.duration);g.strokeStyle="#f5c87a";g.lineWidth=2*d;g.beginPath();g.moveTo(x,top);g.lineTo(x,bottom);g.stroke();}
}
function stop(){playing=false;cancelAnimationFrame(raf);if(source){const old=source;source=null;old.onended=null;try{old.stop();}catch(e){}old.disconnect();}if(gain){gain.disconnect();gain=null;}$("time").textContent="0.00 秒";$("play").disabled=false;$("stop").disabled=true;if(samples)draw();}
function tick(){if(!playing||!ctx)return;const elapsed=Math.max(0,ctx.currentTime-start),t=$("loop").checked?elapsed%p.duration:Math.min(elapsed,p.duration);$("time").textContent=t.toFixed(2)+" 秒";draw(t);raf=requestAnimationFrame(tick);}
$("play").addEventListener("click",async()=>{try{if(queued) {cancelAnimationFrame(queued);queued=0;samples=M.synth(p,RATE);}stop();const C=window.AudioContext||window.webkitAudioContext;if(!C)throw Error("Web Audio API 非対応");ctx=ctx||new C();await ctx.resume();const b=ctx.createBuffer(1,samples.length,RATE);b.copyToChannel(samples,0);const s=ctx.createBufferSource();gain=ctx.createGain();gain.gain.value=Number($("monitor").value)/100;s.buffer=b;s.loop=$("loop").checked;s.connect(gain).connect(ctx.destination);source=s;s.onended=()=>{if(source===s)stop();};start=ctx.currentTime;s.start();playing=true;$("play").disabled=true;$("stop").disabled=false;tick();}catch(e){stop();$("status").textContent="再生できません: "+e.message;}});
$("stop").addEventListener("click",stop);$("loop").addEventListener("change",()=>{if(source)source.loop=$("loop").checked;});$("monitor").addEventListener("input",()=>{if(gain)gain.gain.setTargetAtTime(Number($("monitor").value)/100,ctx.currentTime,.02);});
$("seed").addEventListener("change",()=>{try{p=M.validate({...p,seed:Number($("seed").value)});generate();}catch(e){$("seed").value=p.seed;$("status").textContent=e.message;}});
$("variation").addEventListener("click",()=>{p.seed=(p.seed%2147483647)+1;$("seed").value=p.seed;generate();});$("reset").addEventListener("click",()=>{p=M.validate({type:p.type,seed:1});refresh();});
function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$("saveWav").addEventListener("click",()=>{download(new Blob([M.wav(M.synth(p,RATE),RATE)],{type:"audio/wav"}),p.type+"-"+p.seed+".wav");});
$("saveJson").addEventListener("click",()=>download(new Blob([JSON.stringify({version:1,...p},null,2)],{type:"application/json"}),p.type+"-"+p.seed+".json"));
$("loadJson").addEventListener("click",()=>$("file").click());$("file").addEventListener("change",async()=>{try{const f=$("file").files[0];if(!f)return;if(f.size>65536)throw Error("設定ファイルが大きすぎます");const obj=JSON.parse(await f.text());if(obj.version!==1)throw Error("未対応の設定形式");p=M.validate(obj);refresh();}catch(e){$("status").textContent="読込失敗: "+e.message;}finally{$("file").value="";}});
if(typeof ResizeObserver!=="undefined")new ResizeObserver(()=>draw()).observe($("wave"));else window.addEventListener("resize",()=>draw());
refresh();
