const assert=require("node:assert/strict"),C=require("./utility-catalog.js"),W=require("./utility-shield-v1.js"),O=require("./utility-attribute-shield-v1.js"),N=require("./utility-shield-v2.js"),V=require("./effect-view-state.js");
assert.equal(C.records.length,115);assert.equal(C.items("shield").length,21);assert.equal(C.items("ring").length,21);assert.equal(N.records.length,42);
for(const old of O.records){const r=C.preset(old.id,W);assert.equal(r.source,old.source);assert.equal(r.id,old.id);assert.equal(C.entryFor(old.id).category,"ring");assert.equal(V.normalize({shaderTab:"utility",shaderCategory:"shield",shaderUtility:old.id}).shaderCategory,"ring");}
for(const old of W.records)assert.equal(C.preset(old.id,W).source,old.source);
for(const r of N.records.filter(r=>r.version===2)){assert.ok(r.source.includes("spiralStroke"));assert.ok(r.source.includes("shieldMaterial(sampleV,t)"));assert.equal(C.entryFor(r.id).category,"shield");}
console.log("shield v2 / preserved rings regression passed");
