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
const A=vm.runInNewContext(fs.readFileSync(path.join(__dirname,"effect-audio.js"),"utf8")+"\nEffectAudio;",context);
const synth={presets:{tone:{name:"Tone"}},synth:()=>Float32Array.of(.1,.2)};
const external=[{id:"a",name:"A",category:"魔法",group:"雷",path:"assets/external/a.ogg"},{id:"b",name:"B",category:"魔法",group:"雷",path:"assets/external/b.ogg"}];
const api=A.setup({synth,external,host,getDuration:()=>1,defaults:()=>[{id:"external:a",start:.1,end:.8,volume:.6,rate:1,sourceStart:.2,sourceEnd:.5},{id:"external:b",start:.2,end:.9,volume:.7,rate:1}],exporter:{}});
const find=(node,p)=>p(node)?node:node.children.map(n=>find(n,p)).find(Boolean);
(async()=>{await store.init;api.select("shader:test");await store.init;
 assert.equal(host.children[0].className,"audio-save-toolbar");assert.equal(host.children[0].children[0].children[0].textContent,"保存");assert.equal(host.children[1].className,"audio-edit");
 const basic=find(host,n=>n.className==="audio-basic-fields");assert.equal(basic.children.length,4);assert.ok(basic.children.every(x=>x.children[1].type==="range"));const nav=find(host,n=>n.className==="audio-track-nav");assert.equal(nav.children.length,2);assert.equal(nav.children[0].textContent,"1");assert.equal(nav.children[1].textContent,"2");assert.equal(nav.children[0].title,"A");assert.equal(nav.children[0]["aria-pressed"],"true");nav.children[1].onclick();assert.equal(find(host,n=>n.className==="audio-track-nav").children[1]["aria-pressed"],"true");assert.equal(find(host,n=>n["aria-label"]==="トラック 2 の音源").value,"external:b");nav.children[0].onclick();
 const advanced=find(host,n=>n.className==="audio-fold audio-advanced");assert.equal(advanced.open,false);
 const select=find(host,n=>n["aria-label"]==="トラック 1 の音源");select.value="external:b";select.onchange();assert.equal(api.read()[0].id,"external:b");assert.equal(api.read()[0].sourceStart,0);assert.equal(api.read()[0].sourceEnd,0);assert.equal(api.read()[0].start,.1);
 const newBasic=find(host,n=>n.className==="audio-basic-fields");newBasic.children[2].children[1].value=".4";newBasic.children[2].children[1].oninput();assert.equal(api.read()[0].volume,.6);newBasic.children[2].children[1].onchange();assert.equal(api.read()[0].volume,.4);
 host.children[0].children[0].children[0].onclick();assert.equal(rows.get("shader:test").tracks[0].volume,.4);assert.equal(rows.get("shader:test").tracks[1].volume,.7);
 assert.ok(fs.readFileSync(path.join(__dirname,"style.css"),"utf8").includes(".audio-save-toolbar{position:sticky;top:0"));
 console.log("effect audio UI mock passed");
})().catch(e=>{console.error(e);process.exitCode=1});
