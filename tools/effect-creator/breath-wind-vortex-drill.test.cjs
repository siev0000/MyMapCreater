const assert=require("node:assert/strict"),C=require("./effect-components.js"),P=require("./physical-catalog.js"),V=require("./effect-view-state.js");
const params={"spiralTurns":6.5,"drillRibbonWidth":0.84,"drillBodyStrength":0.34,"windFill":0.42,"axisStrength":0.22,"drillTipRatio":0.16,"spiralSpeed":1.15};
for(const [impact,blastShape] of [[false,0],...Array.from({length:6},(_,i)=>[true,i])]){
 const raw={attack:"breath-wind",breathType:"line",impact,blastShape},o=P.build({...raw,displayProfile:"game128-wind-drill"}),n=P.build({...raw,displayProfile:"game128-wind-vortex-drill"}),p=n.composition.parts[0],op=o.composition.parts[0];
 assert.deepEqual(p,{...op,params:{...op.params,...params}});
 assert.deepEqual(n.composition.parts.slice(1),o.composition.parts.slice(1));assert.equal(n.duration,o.duration);assert.deepEqual(n.gameDisplay,o.gameDisplay);
 assert.ok(n.id.startsWith("physical-breath-v22"));assert.deepEqual(P.fromId(n.id),n.options);assert.equal(V.normalize({shaderLoaded:n.id}).shaderLoaded,n.id);assert.equal(V.normalize({shaderPhysical:n.id}).shaderPhysical,n.id);assert.equal(C.compile(JSON.parse(JSON.stringify(n.composition))).source,n.source);
 const dense=P.build({...raw,displayProfile:"game128-wind-dense-drill"});assert.deepEqual(dense.composition.parts[0],{...op,params:{...op.params,spiralTurns:8}});
}
for(const type of ["spit","breath","wide"])assert.equal(P.fromId("physical-breath-v22_breath-wind_"+type+"_0_0"),null);
assert.equal(P.fromId("physical-breath-v22_breath-fire_line_0_0"),null);
console.log("wind vortex drill: seven configurations passed");
