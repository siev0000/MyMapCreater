const assert=require("node:assert/strict"),C=require("./effect-components.js"),P=require("./physical-catalog.js"),V=require("./effect-view-state.js");
for(const [impact,blastShape] of [[false,0],...Array.from({length:6},(_,i)=>[true,i])]){
 const raw={attack:"breath-wind",breathType:"line",impact,blastShape},o=P.build({...raw,displayProfile:"game128-wind-drill"}),n=P.build({...raw,displayProfile:"game128-wind-dense-drill"}),p=n.composition.parts[0],op=o.composition.parts[0];
 assert.equal(op.params.spiralTurns,4.5);assert.equal(p.params.spiralTurns,8);
 assert.deepEqual({...p,params:{...p.params,spiralTurns:4.5}},op);
 assert.deepEqual(n.composition.parts.slice(1),o.composition.parts.slice(1));assert.equal(n.duration,o.duration);assert.deepEqual(n.gameDisplay,o.gameDisplay);
 assert.ok(n.id.startsWith("physical-breath-v21"));assert.deepEqual(P.fromId(n.id),n.options);assert.equal(V.normalize({shaderLoaded:n.id}).shaderLoaded,n.id);assert.equal(C.compile(JSON.parse(JSON.stringify(n.composition))).source,n.source);
}
for(const type of ["spit","breath","wide"])assert.equal(P.fromId("physical-breath-v21_breath-wind_"+type+"_0_0"),null);
assert.equal(P.fromId("physical-breath-v21_breath-fire_line_0_0"),null);
console.log("dense wind drill: seven configurations passed");