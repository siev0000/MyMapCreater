const assert=require("node:assert/strict");
const P=require("./physical-catalog.js"),C=require("./effect-components.js"),V=require("./effect-view-state.js");
assert.equal(P.attacks.length,90);
assert.equal(P.elementalAttacks.length,42);
let n=0;
for(const a of P.elementalAttacks)for(const strength of ["light","normal","heavy"])for(const shapeMode of a.burstOnly?[0]:[0,1,2,3,4])for(const impact of a.burstOnly?[false]:[false,true])for(const blastShape of impact||a.burstOnly?a.blastShapes:[a.blastShapes[0]]){
 const r=P.build({attack:a.id,strength,shapeMode,impact,blastShape});
 assert.deepEqual(P.fromId(r.id),r.options);
 assert.equal(V.normalize({shaderLoaded:r.id}).shaderLoaded,r.id);
 assert.equal(r.source,C.compile(r.composition).source);
 assert.equal(r.composition.parts.length,impact?2:1);
 n++;
}
assert.equal(n,1431);
console.log(n+" physical elemental presets passed");
