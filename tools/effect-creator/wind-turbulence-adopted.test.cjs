const assert=require("node:assert/strict"),M=require("./magic-catalog.js"),C=require("./effect-components.js"),P=require("./physical-catalog.js"),V=require("./effect-view-state.js");
const r=id=>M.records.find(x=>x.id===id);
assert.equal(M.code(r("magic-cs-464")),M.code(r("magic-trial-wind-tornado-turbulence-dense-lower-hybrid-aligned-upper")));
assert.equal(r("magic-cs-464").color,r("magic-trial-wind-tornado-turbulence-dense-lower-hybrid-aligned-upper").color);
for(const id of ["magic-cs-456","magic-cs-465","magic-cs-468","magic-cs-468-sustain"])assert.ok(M.code(r(id)).includes("vec4 approvedTornadoVolume("));
assert.equal(C.windDiskSample(r("magic-cs-464")).parts[0].partId,"wind-turbulence-tornado");
assert.equal(C.windDiskSample(r("magic-trial-wind-tornado-legacy-464")).parts.length,10);
for(const type of ["breath","wide","line"])for(const [impact,blastShape] of [[false,0],[true,0],[true,2],[true,4]]){
 const raw={attack:"breath-wind",breathType:type,impact,blastShape},old=P.build({...raw,displayProfile:type==="line"?"game128-wind-axis":"game128-wind-stack"}),n=P.build({...raw,displayProfile:"game128-wind-turbulence"});
 assert.ok(n.id.startsWith("physical-breath-v19"));assert.ok(P.fromId(n.id));assert.equal(V.normalize({shaderPhysical:n.id}).shaderPhysical,n.id);assert.equal(n.duration,old.duration);assert.deepEqual(n.gameDisplay,old.gameDisplay);assert.deepEqual(n.composition.parts.slice(1),old.composition.parts.slice(1));assert.ok(n.source.includes("vec4 approvedTornadoVolume("));
}
assert.equal(P.fromId("physical-breath-v19_breath-wind_spit_0_0"),null);
console.log("approved tornado adoption passed");
