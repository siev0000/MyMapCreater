"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const M=require("./magic-catalog"),P=require("./physical-catalog"),U=require("./utility-catalog");
const V=require("./effect-view-state"),B=require("./magic-batch-export"),A=require("./undead-atlas");
for(const key of ["beast","flora"]){
 const dir="../../assets/effect-parts/"+key+"/";
 const meta=require(dir+"composition.json"),png=fs.readFileSync(__dirname+"/"+dir+meta.image);
 assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20),png[25]],[meta.width,meta.height,6]);
}
function check(source){
 assert.doesNotMatch(source,/NaN|undefined/);
 assert.ok([A.beast,A.flora,A.spectral,A.ghoul].some(a=>a.uses(source)));
}
const spells=M.records.filter(r=>r.id.endsWith("-art"));
assert.equal(spells.length,16);
for(const r of spells){
 const id=r.id.slice(0,-4);
 assert.ok(M.rows[r.id]&&M.records.some(o=>o.id===id));
 assert.equal(V.normalize({shaderMagic:r.id}).shaderMagic,r.id);
 const batch=B.context({category:"magic",magicRecords:M.records,magicAttribute:r.attribute});
 assert.ok(batch.list(r.attribute).some(o=>o.id===r.id));
 check(M.code(r));
}
const attacks=P.attacks.filter(a=>a.imageBase);
assert.equal(attacks.length,9);
for(const a of attacks){
 const opts={attack:a.id},id=P.idFor(opts);
 assert.equal(V.normalize({shaderPhysical:id}).shaderPhysical,id);
 assert.equal(P.fromId(id).attack,a.id);
 check(P.build(opts).source);
}
for(const id of U.items("undead").flatMap(r=>r.variants)){
 assert.equal(V.normalize({shaderUtility:id}).shaderUtility,id);
}
console.log("illustrated presets, navigation and batch selection passed");
