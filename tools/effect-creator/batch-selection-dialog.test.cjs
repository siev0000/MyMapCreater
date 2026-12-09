"use strict";
const assert=require("node:assert/strict"),B=require("./magic-batch-export.js"),V=require("./magic-batch-viewer.js"),E=require("./effect-export.js"),D=require("./batch-selection-dialog.js");
async function main(){
 const attacks=[{id:"slash",name:"斜め斬り",category:"斬撃"},{id:"cross",name:"十字斬り",category:"斬撃"},{id:"rapid",name:"連射",category:"射撃"},{id:"hit-only",name:"ヒット単体",category:"ヒット"},{id:"breath-fire",name:"炎",category:"ブレス",elemental:true}];
 const hits=[{id:"none",name:"なし"},{id:"flash",name:"閃光"},{id:"ring",name:"衝撃輪"}];
 const options=x=>({...x,count:x.attack==="cross"?2:x.attack==="rapid"?Math.max(2,x.count):["hit-only","breath-fire"].includes(x.attack)?1:x.count});
 const physical={allAttacks:attacks,hits,options,idFor:x=>{const o=options(x);return o.attack+"_"+o.hit+"_"+o.count},depthMode:()=> "front",
  build:(x,side)=>{const o=options(x);return {id:physical.idFor(o),name:o.attack+(o.count>1?"・"+o.count+"連撃":""),source:o.attack,duration:1,options:o};}};
 const settings={count:3,hit:"flash",strength:"normal"},saved=JSON.stringify(settings);
 const magicRecords=[{id:"a",name:"火",attribute:"炎",variant:"activation",duration:1},{id:"b",name:"氷",attribute:"氷",duration:1}];
 const utility={categories:[{id:"shield",name:"盾"}],items:()=>[{id:"shield-fire",name:"炎",variants:["shield-fire-v1"]}],preset:id=>({id,name:"炎盾",source:"S",duration:1})};
 const input={category:"physical",physicalGroup:"斬撃",physicalAttack:"slash",physical,magicRecords,magicAttribute:"炎",physicalOptions:attack=>({...settings,attack}),buildPhysical:raw=>physical.build(raw,"combined"),physicalVersion:"current",legacy:{attacks:[]},previewSettings:{isMelee:()=>false},utility};
 const c=B.selectionCatalog(input),rows=c.rows;
 assert.equal(c.initialFilter,"physical:斬撃");assert.equal(c.selectedKeys.length,5);assert.equal(new Set(rows.map(r=>r.key)).size,rows.length);
 assert.equal(B.filterSelection(rows,"magic").length,2);assert.equal(B.filterSelection(rows,"other").length,12);
 assert.deepEqual(B.filterSelection(rows,"physical:斬撃").filter(r=>r.record.id.startsWith("slash_")).map(r=>r.record.attackCount),[1,2,3,4]);
 assert.equal(B.filterSelection(rows,"physical:斬撃","十字斬り").length,1);
 assert.deepEqual(B.filterSelection(rows,"physical:射撃").map(r=>r.record.attackCount),[2,3,4]);
 assert.equal(B.filterSelection(rows,"physical:ヒット").length,2);assert.equal(B.filterSelection(rows,"physical:ブレス").length,1);
 const selected=new Set([rows[0].key,B.filterSelection(rows,"physical:斬撃")[0].key,B.filterSelection(rows,"utility:shield")[0].key]);
 const info=B.selectionInfo(rows,selected);assert.equal(info.category,"mixed");assert.equal(info.records.length,3);
 const shader={sources:{a:"A"},presetDefaults:r=>({duration:r.duration,color:"#ffffff"}),preset:r=>({name:r.name,code:"A"}),layer:r=>r,createRenderer:(p,s)=>({canvas:{},render(){assert.equal(p.shaderLayers[0].code,s)},dispose(){}})};
 const engine={plan:p=>({frames:2,cols:2,rows:1,width:p.width*2,height:p.height})},exporter={safeName:E.safeName,magicName:E.magicName,zip:x=>x};
 const canvas=()=>({width:0,height:0,getContext:()=>({drawImage(){}}),toBlob:cb=>cb({type:"image/png",size:2,arrayBuffer:async()=>new Uint8Array([1,2]).buffer})});
 const b=B.prepare({...info,attribute:B.ALL,settings:{width:8,height:8,fps:2,columns:2},kind:"png",shader,engine,exporter,normalize:x=>x});
 assert.equal(b.jobs[0].file,"sheets/火（発動）.png");assert.ok(b.jobs[1].file.includes("1回"));assert.equal(b.jobs[2].file,"sheets/炎盾.png");
 const archives=[];const r=await B.run(b,{shader,exporter,createCanvas:canvas,yieldNow:async()=>{},deliver:(archive,name)=>archives.push({archive,name}),maxBytes:4});
 assert.equal(r.exported,3);assert.equal(r.parts.length,2);assert.equal(r.items[1].attackCount,1);assert.equal(r.items[0].category,"magic");
 assert.equal(V.parseManifest(new TextDecoder().decode(archives[0].archive.find(x=>x.name==="manifest.json").bytes)).category,"mixed");
 assert.equal(JSON.stringify(settings),saved);
 // The UI has one checkbox per group; individual image/count rows remain internal.
 const groups=D.groupsFor(rows);assert.equal(groups.length,7);assert.equal(groups.find(g=>g.key==="physical:斬撃").rows.length,5);
 class Element{constructor(){this.children=[];this.checked=false;this.disabled=false;}append(...x){this.children.push(...x)}replaceChildren(...x){this.children=x}showModal(){this.open=true}close(){this.open=false}}
 const els=new Map(),get=id=>{if(!els.has(id))els.set(id,new Element());return els.get(id)};
 const doc={getElementById:get,createElement:()=>new Element(),createDocumentFragment:()=>new Element()};
 const exports=[];const dialog=D.setup({doc,onExport:(kind,info)=>exports.push({kind,info})});
 const boxes=()=>get("batchSelectionList").children[0].children.flatMap(f=>f.children[1].children);
 const toggle=(name,value)=>{const label=boxes().find(x=>x.children[1].textContent===name);assert.ok(label);label.children[0].checked=value;label.children[0].onchange()};
 dialog.open(c);assert.equal(get("batchSelectionDialog").open,true);assert.equal(boxes().length,7);assert.ok(get("batchSelectionCount").textContent.includes("選択 1 / 7 項目（画像 5 件）"));
 toggle("射撃",true);assert.ok(get("batchSelectionCount").textContent.includes("選択 2 / 7 項目（画像 8 件）"));
 get("mainMagicBatchPng").onclick();assert.equal(exports[0].info.records.length,8);assert.ok(exports[0].info.records.every(r=>r.batchCategory==="physical"));
 dialog.open(c);get("batchSelectionOtherOnly").onclick();assert.ok(get("batchSelectionCount").textContent.includes("画像 12 件"));
 get("batchSelectionMagicOnly").onclick();assert.ok(get("batchSelectionCount").textContent.includes("画像 2 件"));
 get("batchSelectionAll").onclick();assert.ok(get("batchSelectionCount").textContent.includes("画像 14 件"));
 get("batchSelectionClear").onclick();assert.equal(get("mainMagicBatchPng").disabled,true);assert.equal(get("mainMagicBatchWebp").disabled,true);
 toggle("盾",true);get("mainMagicBatchWebp").onclick();assert.equal(exports[1].kind,"webp");assert.equal(exports[1].info.records.length,1);assert.equal(exports[1].info.records[0].id,"shield-fire-v1");
}
main().catch(e=>{throw e});
