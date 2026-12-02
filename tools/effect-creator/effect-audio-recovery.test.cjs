const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
class Node{
 constructor(tag){this.tagName=tag;this.children=[];this.style={};this.value="";this.disabled=false;this.isConnected=true;this.open=false;this.textContent=""}
 append(...x){this.children.push(...x)} prepend(...x){this.children.unshift(...x)} replaceChildren(...x){this.children.forEach(n=>n.isConnected=false);this.children=x} setAttribute(k,v){this[k]=v}
 querySelectorAll(sel){const tags=sel.split(",");return this.children.flatMap(n=>[...(tags.includes(n.tagName)?[n]:[]),...n.querySelectorAll(sel)])}
 get options(){return this.children.flatMap(n=>n.tagName==="option"?[n]:n.options)}
}
const host=new Node("div"),rows=new Map();
const store={init:Promise.resolve(),entries:()=>[...rows.values()],get:k=>rows.get(k),put:async(k,t,status)=>rows.set(k,{key:k,tracks:t.map(x=>({...x})),status}),flush:async()=>{},remove:async k=>rows.delete(k)};
const context={document:{createElement:t=>new Node(t)},EffectAudioStore:{create:()=>store,validKey:k=>k.startsWith("shader:")},EffectAudioDefaults:{retroIds:new Set()},fetch:async()=>{throw Error("test: no audio fetch")}};
let created=0,starts=0,fetches=0,fail=true;
class AudioContext{
 constructor(){created++;this.state="suspended";this.currentTime=0;this.destination={}}
 async resume(){this.state="running"}
 async decodeAudioData(){if(fail)throw Error("decode test");return {duration:1,sampleRate:44100,length:44100,numberOfChannels:1,getChannelData:()=>new Float32Array(44100).fill(.25)}}
 createBuffer(c,n){return {copyToChannel(a){assert.ok(a.some(x=>x>0),"nonzero samples")}}}
 createBufferSource(){return {playbackRate:{value:1},connect(){},disconnect(){},stop(){},start(){starts++}}}
}
context.AudioContext=AudioContext;context.fetch=async()=>{fetches++;return {ok:true,arrayBuffer:async()=>new ArrayBuffer(4)}};
const A=vm.runInNewContext(fs.readFileSync(path.join(__dirname,"effect-audio.js"),"utf8")+"\nEffectAudio;",context);
const previewToggle=new Node("input"),previewStatus=new Node("output");
const api=A.setup({synth:{presets:{}},external:[{id:"a",name:"A",category:"魔法",group:"雷",path:"assets/external/a.wav"}],host,getDuration:()=>1,defaults:()=>[{id:"external:a",start:0,end:1,volume:.8,rate:1}],exporter:{},previewToggle,previewStatus});
(async()=>{await store.init;api.select("shader:test");await store.init;assert.equal(created,0);assert.equal(fetches,0);assert.ok(await api.unlock(),"unlock");let failed=false;try{await api.ready(1)}catch(e){failed=true}assert.equal(failed,true);fail=false;previewToggle.checked=true;await previewToggle.onchange();assert.equal(previewStatus.textContent,"音源準備完了");api.sync({playing:true,time:0,duration:1,speed:1});assert.equal(starts,1);assert.ok(fetches>=2,"retry");console.log("audio recovery mock passed")})().catch(e=>{console.error(e);process.exitCode=1});
