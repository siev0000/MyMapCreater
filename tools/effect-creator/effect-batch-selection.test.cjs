"use strict";
const assert=require("node:assert/strict"),B=require("./magic-batch-export.js"),V=require("./magic-batch-viewer.js"),E=require("./effect-export.js");
async function main(){
 const physical={allAttacks:[{id:"spin",name:"回転",category:"斬撃"},{id:"slash",name:"斬り",category:"斬撃"},{id:"bow",name:"弓",category:"射撃"}],
  options:x=>({...x}),idFor:x=>x.attack+"-"+x.count,depthMode:id=>id==="spin"?"both":"front",
  build:(x,side)=>({id:x.attack+"-"+x.count,name:x.attack,source:"source:"+x.attack+":"+side,duration:1,color:"#fff"})};
 const options={count:2,strength:"normal",hit:"flash"},before=JSON.stringify(options);
 const common={category:"physical",physical,physicalGroup:"斬撃",physicalAttack:"spin",physicalOptions:attack=>({...options,attack}),
  buildPhysical:x=>physical.build(x,"combined"),physicalVersion:"current",legacy:{attacks:physical.allAttacks},previewSettings:{isMelee:()=>true}};
 const pc=B.context(common);
 assert.equal(pc.defaultValue,"list");assert.equal(pc.list("list").length,4);assert.equal(pc.list("item").length,3);
 assert.ok(pc.list("list").every(r=>r.id!=="bow-2"));
 const legacy=B.context({...common,physicalVersion:"legacy"});
 assert.equal(legacy.list("list").length,2);assert.equal(legacy.list("item")[0].resolve().physicalVersion,"legacy");
 assert.equal(B.context({...common,physicalOptions:attack=>({...options,attack,hit:"none"})}).list("item").length,2);
 const entries=[{id:"fire",name:"炎",variants:["fire-rotate-back","fire-rotate-front","fire-rise-back","fire-rise-front","fire-unique-back","fire-unique-front"]},{id:"ice",name:"氷",variants:["ice-rotate-back","ice-rotate-front","ice-rise-back","ice-rise-front","ice-unique-back","ice-unique-front"]}];
 const utility={categories:[{id:"aura",name:"オーラ"}],items:()=>entries,preset:id=>({id,name:id,source:id,duration:1,side:id.split("-").at(-1)})};
 const ac=B.context({category:"aura",utility,utilityItem:"fire",auraType:"rise",auraTypeFor:id=>id.split("-")[1]});
 assert.equal(ac.list("list").length,4);assert.ok(ac.list("list").every(r=>r.id.includes("-rise-")));assert.equal(ac.list("all").length,12);assert.equal(ac.list("item").length,6);
 const mc=B.context({category:"magic",magicRecords:[{id:"a",attribute:"炎"},{id:"b",attribute:"氷"}],magicAttribute:"氷"});
 assert.equal(mc.defaultValue,"氷");assert.equal(mc.list("氷")[0].id,"b");assert.equal(mc.list(B.ALL).length,2);
 const settings={width:8,height:8,fps:2,columns:2,seed:1,shape:"lightning"},saved=JSON.stringify(settings);
 const shader={sources:{},presetDefaults:r=>({duration:r.duration,color:r.color}),layer:r=>r,createRenderer:(p,source)=>({canvas:{},render(){assert.equal(p.shaderLayers[0].code,source)},dispose(){}})};
 const engine={plan:p=>({frames:2,cols:2,rows:1,width:p.width*2,height:p.height})};
 const exporter={safeName:E.safeName,magicName:E.magicName,recordName:E.recordName,zip:files=>files};
 const canvas=()=>({width:0,height:0,getContext:()=>({drawImage(){}}),toBlob:cb=>cb({type:"image/png",size:2,arrayBuffer:async()=>new Uint8Array([1,2]).buffer})});
 const batch=B.prepare({records:pc.list("list"),attribute:B.ALL,category:pc.category,label:pc.label("list"),settings,kind:"png",shader,engine,exporter,normalize:x=>x});
 assert.equal(new Set(batch.jobs.map(j=>j.file)).size,4);
 assert.equal(batch.jobs[0].r.side,"back");assert.equal(batch.jobs[1].r.side,"front");assert.equal(batch.jobs[2].r.side,"hit");
 const delivered=[];const result=await B.run(batch,{shader,exporter,createCanvas:canvas,yieldNow:async()=>{},deliver:(archive,name)=>delivered.push({archive,name}),maxBytes:4});
 assert.equal(result.exported,4);assert.equal(result.parts.length,2);assert.equal(delivered.length,2);assert.ok(delivered[0].name.startsWith("エフェクト一括-斬撃"));
 const parsed=V.parseManifest(new TextDecoder().decode(delivered[0].archive.find(f=>f.name==="manifest.json").bytes));
 assert.equal(parsed.format,"effect-sheet-batch");assert.equal(parsed.category,"physical");assert.equal(parsed.items[0].side,"back");
 assert.equal(V.parseManifest(JSON.stringify({format:"effect-magic-sheet-batch",version:1,items:[]})).items.length,0);
 assert.equal(JSON.stringify(settings),saved);assert.equal(JSON.stringify(options),before);
 const failed=B.prepare({records:[{id:"bad",name:"失敗",attribute:"炎",resolve(){throw Error("test failure")}}],attribute:B.ALL,category:"aura",settings,kind:"png",shader,engine,exporter,normalize:x=>x});
 assert.equal(failed.jobs[0].error,"test failure");
 const errorResult=await B.run(failed,{shader,exporter,createCanvas:canvas,yieldNow:async()=>{},deliver:()=>{}});
 assert.equal(errorResult.items[0].error,"test failure");assert.equal(errorResult.exported,0);
}
main().catch(e=>{throw e});

// The modal must forward each breath type into the profile resolver, not the active picker shape.
{const types=[{id:"spit",name:"唾（玉）"},{id:"breath",name:"吐息"},{id:"wide",name:"大きい拡散"},{id:"line",name:"大きい直線"}];const attacks=[{id:"breath-fire",name:"炎",category:"ブレス",elemental:true},{id:"breath-wind",name:"風",category:"ブレス",elemental:true}];const physical={allAttacks:attacks,breathTypes:types,options:x=>({...x}),idFor:x=>[x.attack,x.breathType,x.displayProfile,x.impact].join("_"),depthMode:()=>"front",build:x=>({id:physical.idFor(x),name:x.attack+"／"+types.find(t=>t.id===x.breathType).name,options:x,source:"test",duration:1})};const input={category:"physical",magicRecords:[],physical,physicalGroup:"ブレス",physicalAttack:attacks[0].id,physicalOptions:(attack,breathType="breath")=>({attack,breathType,displayProfile:"latest-"+breathType,impact:true,count:1,hit:"none"}),buildPhysical:physical.build,physicalVersion:"current",legacy:{attacks:[]},previewSettings:{isMelee:()=>false},utility:{categories:[]}};const rows=B.selectionCatalog(input).rows;assert.equal(rows.length,8);assert.equal(rows.filter(r=>r.initial).length,8);assert.equal(B.context(input).list("item").length,4);for(const row of rows){const record=row.record.resolve();assert.equal(record.options.impact,false);assert.equal(record.options.displayProfile,"latest-"+record.options.breathType);assert.ok(row.label.includes(types.find(t=>t.id===record.options.breathType).name));}}
