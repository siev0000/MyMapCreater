const assert=require("node:assert/strict"),C=require("./utility-catalog.js"),W=require("./utility-shield-v1.js");
assert.equal(C.records.length,116);assert.equal(new Set(C.records.map(r=>r.id)).size,116);assert.equal(C.categories.length,10);assert.equal(C.records.filter(r=>r.status==="trial").length,116);
for(const c of C.categories)assert.equal(C.items(c.id).length,{shield:15,ring:21,charge:15,aura:15,move:15,teleport:3,time:4,summon:3,status:11,undead:14}[c.id]);
for(const r of C.records){assert.equal(C.get(r.id),r);assert.equal(r.variants.length,["undead-hands","undead-pull","undead-embrace"].includes(r.id)?3:["undead-banshee","undead-fear"].includes(r.id)?2:["shield","move","charge","teleport","time","summon","status","undead"].includes(r.category)?1:r.category==="aura"?6:r.category==="ring"?2:0);for(const id of r.variants)assert.equal(C.preset(id,W).id,id);}
assert.throws(()=>C.get("missing"));assert.throws(()=>C.items("missing"));console.log("utility catalog tests passed");
assert.equal(C.records.filter(r=>r.status==="pending").length,0);
for(const item of C.items("undead")){
 const old="utility-pending-"+item.id,id="utility-"+item.id+"-v1";
 assert.equal(C.entryFor(old),item);
 assert.deepEqual(item.variants,["hands","pull","embrace"].includes(item.key)?[id,"utility-"+item.id+"-ghoul-v1","utility-"+item.id+"-spectral-v1"]:["fear","banshee"].includes(item.key)?[id,"utility-"+item.id+"-art-v1"]:[id]);
 assert.equal(C.preset(old,W).id,id);
 assert.equal(C.preset(old,W),C.preset(id,W));
}
