"use strict";
const assert=require("node:assert/strict");
const P=require("./physical-catalog.js");
for(const strength of P.strengths)for(const hit of P.hits){
 const one=P.build({attack:"fang",count:1,strength:strength.id,hit:hit.id});
 assert.ok(one.composition.parts.some(p=>p.partId==="attackfx-fang-single-bite"));
 assert.equal(one.composition.parts.filter(p=>p.partId==="attackfx-fang-single-bite").length,1);
 assert.ok(one.source.includes("float biteClose="));
 assert.ok(one.source.includes("float cx=mix(-.43,.42,lunge)"));
 assert.equal(P.fromId(one.id).count,1);
 for(const count of [2,3,4]){
  const multi=P.build({attack:"fang",count,strength:strength.id,hit:hit.id});
  assert.equal(multi.composition.parts.filter(p=>p.partId==="attackfx-fang").length,count);
  assert.ok(!multi.source.includes("float biteClose="));
 }
}
console.log("single fang trial: one bite; old multi-hit parts preserved");
