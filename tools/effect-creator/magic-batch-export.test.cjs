"use strict";
const assert=require("node:assert/strict");
const B=require("./magic-batch-export.js");
const E=require("./effect-export.js");
const records=[{id:"a",name:"月狂",attribute:"月",variant:"activation",duration:1,loop:false},{id:"b",name:"月狂（持続）",attribute:"月",variant:"sustain",duration:2,loop:true},{id:"c",name:"月狂",attribute:"月",variant:"activation",duration:1},{id:"d",name:"太陽の矢",attribute:"太陽",variant:"attack",duration:1}];
let disposed=0,rendered=0,drawn=0,downloads=[],archives=[],progress=0;
const shader={sources:{a:"A",b:"B",c:"C",d:"D"},presetDefaults:r=>({duration:r.duration,color:"#ffff00",core:"#ffffff",size:88,glow:65,speed:1}),preset:r=>({name:r.name,code:r.id}),createRenderer(p,s){if(s==="C")throw Error("mock shader failure");return {canvas:{},render(t){assert.ok(t>=0&&t<p.duration);rendered++},dispose(){disposed++}}}};
const engine={plan(p){const frames=Math.max(1,Math.round(p.duration*p.fps)),cols=p.columns?Math.min(frames,p.columns):frames,rows=Math.ceil(frames/cols);return {frames,cols,rows,width:p.width*cols,height:p.height*rows}}};
const exporter={safeName:E.safeName,magicName:E.magicName,recordName:E.recordName,zip(files){archives.push(files);return files},download(files,name){downloads.push(name)}};
const settings={width:16,height:16,fps:2,columns:2,seed:42,shape:"burst",shaderPresetId:"editing",duration:5},original=JSON.stringify(settings);
const createCanvas=()=>({width:0,height:0,getContext:()=>({drawImage(){drawn++}}),toBlob(cb,mime){cb({type:mime,size:3,arrayBuffer:async()=>new Uint8Array([1,2,3]).buffer})}});
const prepare=(attribute,kind="png",s=settings)=>B.prepare({records,attribute,settings:s,kind,shader,engine,exporter,normalize:x=>x});
const run=(b,cancel=()=>false,options={})=>B.run(b,{shader,exporter,createCanvas,yieldNow:async()=>{},isCanceled:cancel,onProgress:()=>{progress++},...options});
async function main(){
 assert.deepEqual(B.attributes(records),["月","太陽"]);
 assert.equal(B.select(records,B.ALL).length,4);
 const batch=prepare("月");assert.equal(batch.jobs.length,3);assert.equal(batch.jobs[1].a.frames,4);
 assert.deepEqual(batch.jobs.map(j=>j.file),["sheets/月狂（発動）.png","sheets/月狂（持続）.png","sheets/月狂（発動）-2.png"]);
 assert.equal(batch.jobs[0].project.shaderPresetId,"a");assert.equal(batch.jobs[0].project.duration,1);
 assert.equal(JSON.stringify(settings),original);
 const result=await run(batch);assert.equal(result.exported,2);assert.equal(result.items.length,3);assert.equal(result.items[2].error,"mock shader failure");assert.equal(disposed,2);assert.equal(rendered,6);assert.equal(drawn,6);assert.ok(progress>0);
 assert.deepEqual(archives[0].map(x=>x.name),["sheets/月狂（発動）.png","sheets/月狂（持続）.png","manifest.json"]);assert.equal(downloads[0],"魔法一括-月-png.zip");
 const manifest=JSON.parse(new TextDecoder().decode(archives[0][2].bytes));assert.equal(manifest.exported,2);
 const w=await run(prepare("太陽","webp"));assert.equal(w.exported,1);assert.equal(archives[1][0].name,"sheets/太陽の矢（攻撃）.webp");
 const start=rendered;const partial=await run(prepare("月"),()=>rendered>=start+2&&archives.length===2);assert.equal(partial.canceled,true);
 const before=downloads.length;const canceled=await run(prepare("月"),()=>true);assert.equal(canceled.exported,0);assert.equal(downloads.length,before);
 assert.throws(()=>prepare("不明"),/出力対象/);assert.ok(prepare(B.ALL,"png",{...settings,width:16384}).jobs.every(j=>j.error));
 // Pixel-budget grouping: nine valid 32M-pixel sheets require two ZIPs; keep every ID exactly once.
 const largeRecords=Array.from({length:9},(_,i)=>({id:"large"+i,name:"試験"+i,attribute:"月",duration:1}));
 const largeShader={...shader,sources:Object.fromEntries(largeRecords.map(r=>[r.id,"A"]))};
 const grouped=B.prepare({records:largeRecords,attribute:B.ALL,settings:{...settings,width:1000,height:1000,fps:32,columns:8},kind:"png",shader:largeShader,engine,exporter,normalize:x=>x});
 assert.equal(grouped.groups.length,2);
 assert.deepEqual(grouped.groups.map(g=>g.length),[7,2]);
 assert.deepEqual(grouped.groups.flat().map(j=>j.r.id),largeRecords.map(r=>r.id));
 const offset=archives.length;
 const result2=await B.run(grouped,{shader:largeShader,exporter,createCanvas,yieldNow:async()=>{}});
 assert.equal(result2.exported,9);assert.equal(result2.parts.length,2);
 assert.deepEqual(archives.slice(offset).map(a=>a.length-1),[7,2]);
 assert.deepEqual(result2.parts.map(p=>p.filename),["魔法一括-すべて-png-part001.zip","魔法一括-すべて-png-part002.zip"]);
 // Encoded byte limit splits before adding the next image, not after dropping it.
 const offset2=archives.length;const result3=await run(prepare("月"),()=>false,{maxBytes:3});
 assert.equal(result3.exported,2);assert.equal(result3.parts.length,2);assert.equal(result3.canceled,false);
 assert.deepEqual(archives.slice(offset2).flatMap(a=>a.filter(f=>f.name!=="manifest.json").map(f=>f.name)),["sheets/月狂（発動）.png","sheets/月狂（持続）.png"]);
 assert.equal(result3.items[2].error,"mock shader failure");
 const cancelOffset=archives.length;const result4=await B.run(grouped,{shader:largeShader,exporter,createCanvas,yieldNow:async()=>{},isCanceled:()=>archives.length>cancelOffset});
 assert.equal(result4.exported,7);assert.equal(result4.parts.length,1);assert.equal(result4.canceled,true);
 const invalid=await run(prepare(B.ALL,"png",{...settings,width:16384}));assert.equal(invalid.exported,0);assert.equal(invalid.items.length,4);assert.ok(invalid.items.every(i=>i.error));
 const oversized=await run(prepare("太陽"),()=>false,{maxBytes:2});assert.equal(oversized.exported,0);assert.ok(oversized.items[0].error);
 // Delivery can preserve every generated archive without relying on automatic browser downloads.
 const retained=[],requestCount=downloads.length;
 const held=await run(prepare("月"),()=>false,{maxBytes:3,deliver:(blob,name,info)=>retained.push({blob,name,info})});
 assert.equal(held.exported,2);assert.equal(held.parts.length,2);assert.equal(downloads.length,requestCount);
 assert.equal(retained.length,2);
 assert.equal(retained[0].info.exported,1);assert.equal(retained[1].info.exported,1);
 assert.deepEqual(retained.map(r=>r.name),held.parts.map(r=>r.filename));
 assert.deepEqual(retained.flatMap(r=>r.blob.filter(f=>f.name!=="manifest.json").map(f=>f.name)),["sheets/月狂（発動）.png","sheets/月狂（持続）.png"]);
 const renderBeforeSave=rendered;
 exporter.download(retained[1].blob,retained[1].name);
 assert.equal(rendered,renderBeforeSave);assert.equal(downloads.at(-1),held.parts[1].filename);
 // Simulated blocked automatic request: archive stays in list and a manual retry delivers original bytes.
 assert.equal(JSON.stringify(settings),original);
}
main().catch(e=>{throw e});
