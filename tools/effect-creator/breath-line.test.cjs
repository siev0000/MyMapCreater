const assert=require("node:assert/strict"),C=require("./effect-components.js"),P=require("./physical-catalog.js"),V=require("./effect-view-state.js");
const a=P.elementalAttacks.find(a=>a.id==="breath-fire");
let n=0;
for(const impact of [false,true])for(const blastShape of (impact?a.blastShapes:[a.blastShapes[0]])){
 const opts={attack:a.id,breathType:"line",impact,blastShape},old=P.build({...opts,displayProfile:"game128-flow"}),r=P.build({...opts,displayProfile:"game128-line"});
 assert.equal(r.composition.parts[0].version,4);
 assert.deepEqual({...r.composition.parts[0],version:3},old.composition.parts[0]);
 assert.deepEqual(r.composition.parts.slice(1),old.composition.parts.slice(1));
 assert.deepEqual(r.gameDisplay,old.gameDisplay);assert.equal(r.duration,old.duration);
 assert.deepEqual(P.fromId(r.id),r.options);assert.equal(V.normalize({shaderLoaded:r.id}).shaderLoaded,r.id);
 assert.equal(r.source,C.compile(JSON.parse(JSON.stringify(r.composition))).source);
 for(const code of ["smoothstep(0.,.10,u)","shapeMode==0?1.:mix","phase=u*24.-ft*5.","t*flowSpeed*4."])assert.ok(r.source.includes(code));
 if(impact)assert.deepEqual(r.composition.parts[0],C.breathLineSample("fire","line",false,blastShape).parts[0]);
 n++;
}
assert.equal(n,2);console.log(n+" straight flame configurations passed");
