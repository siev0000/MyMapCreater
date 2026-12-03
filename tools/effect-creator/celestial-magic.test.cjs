"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const draft=require("./drafts/celestial-magic.json");
const catalog=require("./magic-catalog.js");
const refs=require("./cs-magic-reference.js");
const rows=catalog.records.filter(r=>r.designId?.startsWith("draft-"));
assert.equal(rows.length,46);
assert.equal(new Set(catalog.records.map(r=>r.id)).size,catalog.records.length);
for(const e of draft.entries){
 const id="magic-trial-"+e.id.slice(6);
 const r=rows.find(r=>r.id===id);
 assert.ok(r,e.id);assert.equal(r.row,null);assert.equal(r.lv,e.rankProposal);assert.equal(r.trial,true);
 assert.equal(r.attribute,e.sourceSeriesProposal||"虹関連（制作分類）");assert.equal(r.loop,false);
 assert.equal(refs.rows[id].original,"制作案（CS未登録）："+e.effectDescription);
 assert.ok(catalog.sources[id].includes("void main()"));assert.equal(catalog.code(r),catalog.sources[id]);
 const s=rows.find(r=>r.id===id+"-sustain");
 assert.equal(!!s,e.visual.loopCandidate);
 if(s){assert.equal(s.baseId,id);assert.equal(s.loop,true);assert.ok(s.duration>0);assert.ok(catalog.sources[s.id].includes("float g=1.;float t=fract(uTime);"));}
}
assert.equal(rows.filter(r=>r.loop).length,13);
for(const name of ["index.html","component-studio.html"])assert.ok(fs.readFileSync(path.join(__dirname,name),"utf8").includes("magic-catalog.js?v=celestial-v1.1"));
for(const r of rows){assert.ok(catalog.sources[r.id].includes("float sq(float x)"));}
const assignments=require("./spell-assignments.js").create({},catalog.records,refs.rows);
for(const r of rows)assert.ok(assignments.reference(r.id).ref);
console.log("celestial: 33 draft spells / 46 GLSL sources / 13 sustain pairs");
