const assert=require("node:assert/strict"),C=require("./effect-components.js"),P=require("./physical-catalog.js"),V=require("./effect-view-state.js");
const ordered=P.allAttacks.filter(a=>a.category==="ブレス").map(a=>a.id);
assert.equal(ordered.indexOf("breath-thunder-lightning")+1,ordered.indexOf("breath-thunder"));
for(const series of ["sound","gravity"])for(const [impact,blastShape] of [[false,0],...[0,1,2,3,4,5].map(i=>[true,i])]){
 const raw={attack:"breath-"+series,breathType:"line",impact,blastShape},a=P.build({...raw,displayProfile:"game128-element-flow"}),n=P.build({...raw,displayProfile:"game128-ring-line"});
 const old=a.composition.parts[0],p=n.composition.parts[0];
 assert.equal(p.version,4);assert.deepEqual(P.fromId(n.id),n.options);assert.equal(V.normalize({shaderLoaded:n.id}).shaderLoaded,n.id);assert.equal(C.compile(JSON.parse(JSON.stringify(n.composition))).source,n.source);
 assert.equal(n.duration,a.duration);assert.deepEqual(n.gameDisplay,a.gameDisplay);assert.deepEqual(a.composition.parts.slice(1),n.composition.parts.slice(1));
 for(const k of Object.keys(old.params))assert.equal(old.params[k],p.params[k]);
 assert.ok(n.source.includes("travel=fract(emit*ringTravelSpeed"));assert.ok(n.source.includes("abs(rr-1.)"));assert.ok(!n.source.includes("helixNear"));
 assert.equal(n.source.includes("line*flicker*gravityLineStrength"),series==="gravity");
}
for(const series of ["fire","water","wind","thunder-lightning"])assert.equal(P.fromId("physical-breath-v28_breath-"+series+"_line_0_0"),null);
for(const series of ["sound","gravity"])for(const type of ["spit","breath","wide"])assert.equal(P.fromId("physical-breath-v28_breath-"+series+"_"+type+"_0_0"),null);
console.log("ring line v28: 14 cases and lightning order passed");
