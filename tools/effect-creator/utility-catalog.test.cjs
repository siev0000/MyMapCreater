const assert=require("node:assert/strict"),C=require("./utility-catalog.js"),W=require("./utility-shield-v1.js");
assert.equal(C.records.length,93);assert.equal(new Set(C.records.map(r=>r.id)).size,93);assert.equal(C.categories.length,9);assert.equal(C.records.filter(r=>r.status==="trial").length,91);
for(const c of C.categories)assert.equal(C.items(c.id).length,{shield:15,ring:21,charge:15,aura:15,move:15,teleport:3,time:4,summon:3,undead:2}[c.id]);
for(const r of C.records){assert.equal(C.get(r.id),r);assert.equal(r.variants.length,["shield","move","charge","teleport","time","summon"].includes(r.category)?1:r.category==="aura"?6:r.category==="ring"?2:0);for(const id of r.variants)assert.equal(C.preset(id,W).id,id);}
assert.throws(()=>C.get("missing"));assert.throws(()=>C.items("missing"));console.log("utility catalog tests passed");
assert.deepEqual(C.records.filter(r=>r.status==="pending").map(r=>r.id),["undead-wraith","undead-skull"]);
for(const item of C.items("undead")){
 const id="utility-pending-"+item.id;
 assert.equal(C.preset(id,W).pending,true);
 assert.equal(C.entryFor(id),item);
 assert.deepEqual(item.variants,[]);
}
