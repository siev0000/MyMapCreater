"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const draft=require("./drafts/celestial-magic.json");
const catalog=require("./magic-catalog.js");
const refs=require("./cs-magic-reference.js");
const rows=catalog.records.filter(r=>r.designId?.startsWith("draft-"));
assert.equal(rows.length,62);
assert.equal(draft.entries.length,41);
assert.equal(draft.entries.filter(e=>e.visual.productionStatus==='planned-after-reference-approval').length,0);
assert.equal(new Set(catalog.records.map(r=>r.id)).size,catalog.records.length);
for(const e of draft.entries){
 const id="magic-trial-"+e.id.slice(6);
 const r=rows.find(r=>r.id===id);
 if(e.visual.productionStatus==='planned-after-reference-approval'){assert.equal(r,undefined);continue;}
 assert.ok(r,e.id);assert.equal(r.row,null);assert.equal(r.lv,e.rankProposal);assert.equal(r.trial,true);
 assert.equal(r.attribute,e.sourceSeriesProposal||"虹関連（制作分類）");assert.equal(r.loop,false);
 assert.equal(refs.rows[id].original,"制作案（CS未登録）："+e.effectDescription);
 assert.ok(catalog.sources[id].includes("void main()"));assert.equal(catalog.code(r),catalog.sources[id]);
 const s=rows.find(r=>r.id===id+"-sustain");
 assert.equal(!!s,e.visual.loopCandidate);
 if(s){assert.equal(s.baseId,id);assert.equal(s.loop,true);assert.ok(s.duration>0);assert.ok(catalog.sources[s.id].includes(r.referenceVersion==="celestial-field-v2"?"float t=true?fract(uTime):fract(q);":"float g=1.;float t=fract(uTime);"));}
}
assert.equal(rows.filter(r=>r.loop).length,21);
for(const name of ["index.html","component-studio.html"])assert.ok(fs.readFileSync(path.join(__dirname,name),"utf8").includes("magic-catalog.js?v=celestial-solar-distinct-1"));
for(const r of rows){assert.ok(catalog.sources[r.id].includes("float sq(float x)"));}
const assignments=require("./spell-assignments.js").create({},catalog.records,refs.rows);
for(const r of rows)assert.ok(assignments.reference(r.id).ref);
console.log("celestial: 41 draft spells / 41 produced / 62 GLSL sources / 21 sustain pairs");

// Solar haze revision keeps the corona and moon independent.
for(const id of ["magic-trial-solar-sunrise","magic-trial-solar-sunrise-sustain"]){const s=catalog.sources[id];assert.ok(s.includes("float mistEnvelope="));assert.ok(!s.includes("float prominence="));assert.ok(s.includes("float convection="));assert.ok(s.includes("float rayWave="));assert.ok(s.includes("add(v,pale,rayMask*"));assert.ok(!s.includes("add(v,lightCol,rayMask*"));}
for(const id of ["magic-trial-lunar-lunafeel","magic-trial-lunar-lunafeel-sustain"])assert.ok(catalog.sources[id].includes("float rayWave="));

// The diffuse solar corona remains, but no orange filament or radial prominence spike is drawn.
for(const id of ["magic-trial-solar-sunrise","magic-trial-solar-sunrise-sustain"]){const s=catalog.sources[id];assert.ok(!s.includes("float filament=band(d,"));assert.ok(!s.includes("add(v,hot,prominence"));assert.ok(s.includes("float halo="));assert.ok(s.includes("add(v,pale,band(d,1.006,.030)"));assert.ok(s.includes("float mistEnvelope="));assert.ok(s.includes("add(v,pale,rayMask*"));}

// Solar reference: smaller sphere, axial rotation, extended independent light extent.
for(const id of ["magic-trial-solar-sunrise","magic-trial-solar-sunrise-sustain"]){const s=catalog.sources[id];assert.ok(s.includes("float r=.301*uBodyRadius"));assert.ok(s.includes("vec3 bodyRot="));assert.ok(s.includes("float lightReach=1./max(.1,uSize)"));assert.ok(s.includes("smoothstep(.96,1.,max(abs(vUv.x-.5)"));assert.ok(!s.includes("vec2 uv=surf*12.+osc*.62"));assert.ok(!s.includes("float prominence="));}

// Solar outer light fades progressively rather than ending at a circular shell.
for(const id of ["magic-trial-solar-sunrise","magic-trial-solar-sunrise-sustain"]){const s=catalog.sources[id];assert.ok(s.includes("float lightMask=1.-smoothstep(.43,1.045,rho+uneven)"));assert.ok(s.includes("lightMask*=1.-smoothstep(.88,1.,frameDistance)"));assert.ok(!s.includes("float lightMask=1.-smoothstep(.89,1.015"));}

// Both celestial fields share the 70% body radius and soft outer light envelope.
for(const id of ["magic-trial-solar-sunrise","magic-trial-solar-sunrise-sustain","magic-trial-lunar-lunafeel","magic-trial-lunar-lunafeel-sustain"]){const s=catalog.sources[id];assert.ok(s.includes("float r=.301*uBodyRadius"));assert.ok(s.includes("float lightMask=1.-smoothstep(.43,1.045,rho+uneven)"));assert.ok(s.includes("float lightReach=1./max(.1,uSize)"));}

// Approved field sources stay separate; all remaining candidates are produced.
assert.equal(draft.entries.filter(e=>e.visual.productionStatus==="reference-approved").length,2);
for(const e of draft.entries.filter(e=>e.visual.productionStatus==="reference-style-trial")){const s=catalog.sources["magic-trial-"+e.id.slice(6)];if(!e.id.startsWith("draft-prism-"))assert.ok(s.includes("float fieldFalloff("));assert.ok(s.includes("v.a*=1.-smoothstep(.84,1."));}
for(const id of ["magic-trial-solar-sunburst","magic-trial-lunar-moonburst"]){const s=catalog.sources[id];assert.ok(s.includes(".301*mix(.15,1.,form)"));assert.ok(s.includes("fieldExplosion(v,p,q,t,"));}

// Solar spell silhouettes must be distinct, not repeated fieldAura calls.
for(const [key,marker] of Object.entries({"solar-sunlight":"float cone=","solar-heat":"float patches=","solar-body":"float tongue=","solar-shield":"float panel=","solar-shining-veil":"float curtain="})){for(const r of rows.filter(x=>x.designId==="draft-"+key)){const s=catalog.sources[r.id];const main=s.slice(s.indexOf("void main()"));assert.ok(main.includes(marker));assert.ok(!main.includes("fieldAura(v,p,"));}}
