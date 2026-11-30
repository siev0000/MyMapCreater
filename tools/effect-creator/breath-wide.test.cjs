const assert=require("node:assert/strict"),C=require("./effect-components.js"),P=require("./physical-catalog.js"),V=require("./effect-view-state.js");
const a=P.elementalAttacks.find(a=>a.id==="breath-fire");
let n=0;
for(const impact of [false,true])for(const blastShape of (impact?a.blastShapes:[a.blastShapes[0]])){
 const opts={attack:a.id,breathType:"wide",impact,blastShape},old=P.build({...opts,displayProfile:"game128-flow"}),r=P.build({...opts,displayProfile:"game128-wide"});
 assert.equal(r.composition.parts[0].version,5);
 assert.deepEqual({...r.composition.parts[0],version:3},old.composition.parts[0]);
 assert.deepEqual(r.composition.parts.slice(1),old.composition.parts.slice(1));
 assert.deepEqual(r.gameDisplay,old.gameDisplay);assert.equal(r.duration,old.duration);
 assert.deepEqual(P.fromId(r.id),r.options);assert.equal(V.normalize({shaderLoaded:r.id}).shaderLoaded,r.id);
 assert.equal(r.source,C.compile(JSON.parse(JSON.stringify(r.composition))).source);
 for(const code of ["base=max(base,trunk*.82)","base=max(base,curls*fork*.82)","t*flowSpeed*4."])assert.ok(r.source.includes(code));
 assert.ok(!r.source.includes("base*=smoothstep(.18,.64,n2)"));
 if(impact)assert.deepEqual(r.composition.parts[0],C.breathWideSample("fire","wide",false,blastShape).parts[0]);
 n++;
}
assert.equal(n,2);console.log(n+" wide flame configurations passed");
