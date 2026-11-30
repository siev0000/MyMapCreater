const assert=require("node:assert/strict"),C=require("./effect-components.js"),P=require("./physical-catalog.js"),V=require("./effect-view-state.js");
const vals={"spiralSpeed":4.6,"drillRibbonWidth":1.68,"spiralTurns":10};
for(const [impact,blastShape] of [[false,0],...Array.from({length:6},(_,i)=>[true,i])]){
 const raw={attack:"breath-wind",breathType:"line",impact,blastShape},o=P.build({...raw,displayProfile:"game128-wind-vortex-drill"}),n=P.build({...raw,displayProfile:"game128-wind-rapid-drill"});
 const a=o.composition.parts[0],b=n.composition.parts[0];
 assert.equal(a.version,7);assert.equal(b.version,8);
 assert.deepEqual(b,{...a,version:8,params:{...a.params,...vals}});
 assert.equal(n.duration,o.duration);assert.deepEqual(n.gameDisplay,o.gameDisplay);assert.deepEqual(n.composition.parts.slice(1),o.composition.parts.slice(1));
 assert.deepEqual(P.fromId(n.id),n.options);assert.equal(V.normalize({shaderLoaded:n.id}).shaderLoaded,n.id);assert.equal(V.normalize({shaderPhysical:n.id}).shaderPhysical,n.id);
 assert.equal(C.compile(JSON.parse(JSON.stringify(n.composition))).source,n.source);
 assert.equal(C.get("breath-wind-jet",8).body,C.get("breath-wind-jet",7).body);
}
for(const type of ["spit","breath","wide"])assert.equal(P.fromId("physical-breath-v23_breath-wind_"+type+"_0_0"),null);
assert.equal(P.fromId("physical-breath-v23_breath-fire_line_0_0"),null);
console.log("wind rapid drill: seven configurations passed");