const assert=require("node:assert/strict"),C=require("./effect-components.js"),P=require("./physical-catalog.js"),V=require("./effect-view-state.js");
const opt={attack:"breath-wind",breathType:"line"},base=P.build({...opt,displayProfile:"game128-wind-axis",impact:false});
for(const impact of [false,true])for(const blastShape of impact?[0,2,4]:[0]){
 const r=P.build({...opt,displayProfile:"game128-wind-axis",impact,blastShape}),o=P.build({...opt,displayProfile:"game128-wind-stack",impact,blastShape}),p=r.composition.parts[0];
 assert.deepEqual(p,base.composition.parts[0]);const {axisStrength,axisWidth,axisSpeed,...params}=p.params;
 assert.equal(axisStrength,.9);assert.equal(axisWidth,.15);assert.equal(axisSpeed,3);
 assert.deepEqual({...p,version:4,params},o.composition.parts[0]);assert.equal(r.duration,o.duration);assert.deepEqual(r.gameDisplay,o.gameDisplay);assert.deepEqual(r.composition.parts.slice(1),o.composition.parts.slice(1));assert.deepEqual(P.fromId(r.id),r.options);assert.equal(V.normalize({shaderLoaded:r.id}).shaderLoaded,r.id);assert.equal(C.compile(JSON.parse(JSON.stringify(r.composition))).source,r.source);
}
assert.equal(P.fromId("physical-breath-v18_breath-wind_wide_0_0"),null);console.log("wind axial line: four configurations passed");
