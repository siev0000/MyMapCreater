const assert=require("node:assert/strict"),C=require("./effect-components.js"),P=require("./physical-catalog.js"),V=require("./effect-view-state.js");
const opts={attack:"breath-wind",breathType:"spit",displayProfile:"game128-wind-disk"};
const base=P.build({...opts,impact:false});
for(const impact of [false,true])for(const blastShape of impact?[0,2,4]:[0]){
 const o=P.build({...opts,displayProfile:"game128-wind-vortex",impact,blastShape}),r=P.build({...opts,impact,blastShape}),p=r.composition.parts[0];
 assert.deepEqual(p,base.composition.parts[0]);
 const {diskAspect,...params}=p.params;assert.equal(diskAspect,.25);
 assert.deepEqual({...p,version:2,params},o.composition.parts[0]);assert.equal(r.duration,o.duration);assert.deepEqual(r.gameDisplay,o.gameDisplay);assert.deepEqual(r.composition.parts.slice(1),o.composition.parts.slice(1));
 assert.deepEqual(P.fromId(r.id),r.options);assert.equal(V.normalize({shaderLoaded:r.id}).shaderLoaded,r.id);assert.equal(C.compile(JSON.parse(JSON.stringify(r.composition))).source,r.source);
 assert.ok(r.source.includes("float pattern=.52+.48*sin(rot*3."));
}
assert.equal(P.fromId("physical-breath-v16_breath-wind_breath_0_0"),null);
console.log("wind disk spit: four configurations passed");
