const assert=require("node:assert/strict"),C=require("./effect-components.js"),P=require("./physical-catalog.js"),V=require("./effect-view-state.js");
const a=P.elementalAttacks.find(a=>a.id==="breath-fire");
let n=0;
for(const type of ["breath","wide","line"])for(const impact of [false,true])for(const blastShape of (impact?a.blastShapes:[a.blastShapes[0]])){
 const opts={attack:a.id,breathType:type,impact,blastShape},old=P.build({...opts,displayProfile:"game128-edge"}),r=P.build({...opts,displayProfile:"game128-flow"});
 assert.equal(r.composition.parts[0].version,3);
 assert.deepEqual({...r.composition.parts[0],version:2},old.composition.parts[0]);
 assert.deepEqual(r.composition.parts.slice(1),old.composition.parts.slice(1));
 assert.deepEqual(r.gameDisplay,old.gameDisplay);assert.equal(r.duration,old.duration);
 assert.deepEqual(P.fromId(r.id),r.options);assert.equal(V.normalize({shaderLoaded:r.id}).shaderLoaded,r.id);
 assert.equal(r.source,C.compile(JSON.parse(JSON.stringify(r.composition))).source);
 assert.ok(r.source.includes("t*flowSpeed*4.")&&r.source.includes("front-tipLength"));
 if(impact)assert.deepEqual(r.composition.parts[0],C.breathFlowSample("fire",type,false,blastShape).parts[0]);
 n++;
}
assert.equal(n,6);console.log(n+" flame flow configurations passed");
