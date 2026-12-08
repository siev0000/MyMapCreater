"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const source=fs.readFileSync(path.join(__dirname,"effect-export.js"),"utf8");
const names=[];
const document={createElement(tag){if(tag==="a")return {click(){names.push(this.download)},remove(){}};return {getContext(){return {drawImage(){}}},toBlob(cb,type){cb(new Blob([new Uint8Array([1,2,3])],{type}))}}},body:{append(){}}};
const blobs=[];
const URL={createObjectURL(b){blobs.push(b);return "mock"},revokeObjectURL(){}};
const EffectEngine={plan(){return {frames:2,cols:2,rows:1,width:32,height:16}},draw(){}};
const m={exports:{}};
Function("module","document","URL","EffectEngine","setTimeout",source)(m,document,URL,EffectEngine,f=>f());
const E=m.exports,p={width:16,height:16,fps:12},progress=()=>{},provider=async(p,i,c)=>c;
function zipNames(buffer){const v=new DataView(buffer),a=new Uint8Array(buffer),out=[];let off=0;while(v.getUint32(off,true)===0x04034b50){assert.equal(v.getUint16(off+6,true)&0x800,0x800);const n=v.getUint16(off+26,true),extra=v.getUint16(off+28,true);out.push(new TextDecoder().decode(a.slice(off+30,off+30+n)));off+=30+n+extra+v.getUint32(off+18,true);}return out}
async function main(){
 assert.equal(E.magicName({name:"月狂",variant:"activation"}),"月狂（発動）");
 assert.equal(E.magicName({name:"月狂（持続）",variant:"sustain"}),"月狂（持続）");
 assert.equal(E.magicName({name:"太陽の矢（攻撃）",variant:"attack"}),"太陽の矢（攻撃）");
 assert.equal(E.magicName({name:"月刃",variant:"single"}),"月刃");
 assert.equal(E.magicName(undefined),"");
 assert.equal(E.safeName("A/B: C?"),"A_B_ C_");assert.equal(E.safeName("CON"),"_CON");
 assert.equal(E.safeName("..."),"effect");assert.equal(E.safeName("月狂"),"月狂");
 assert.equal(E.prefixFor({physicalDepthSide:"back"}),"effect-back");
 await E.run(p,"png",1,progress,provider,"月狂（発動）");
 await E.run(p,"sheet",0,progress,provider,"月狂（発動）");
 await E.run(p,"webp",0,progress,provider,"月狂（持続）");
 await E.run(p,"zip",0,progress,provider,"太陽の矢（攻撃）");
 assert.deepEqual(zipNames(await blobs[3].arrayBuffer()),["太陽の矢（攻撃）-0001.png","太陽の矢（攻撃）-0002.png"]);
 await E.package(p,progress,provider,new Uint8Array([1]),{},[],"月刃");
 assert.deepEqual(zipNames(await blobs[4].arrayBuffer()),["月刃.png","effect-audio.wav","effect.json","audio-sources.json"]);
 await E.run({...p,physicalDepthSide:"front"},"sheet",0,progress,provider);
 await E.package(p,progress,provider,new Uint8Array([1]),{},[]);
 assert.deepEqual(zipNames(await blobs[6].arrayBuffer()),["effect.png","effect-audio.wav","effect.json","audio-sources.json"]);
 assert.deepEqual(names,["月狂（発動）-002.png","月狂（発動）-2x1.png","月狂（持続）-2x1.webp","太陽の矢（攻撃）-frames.zip","月刃-package.zip","effect-front-2x1.png","effect-package.zip"]);
}
main().catch(e=>{throw e});
