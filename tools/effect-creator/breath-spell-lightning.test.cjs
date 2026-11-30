const assert=require("node:assert/strict"),C=require("./effect-components.js"),P=require("./physical-catalog.js"),V=require("./effect-view-state.js");
const a=P.elementalVariants.find(a=>a.id==="breath-thunder-lightning");
let n=0;
for(const type of C.breathTypes)for(const impact of [false,true])for(const blastShape of (impact?a.blastShapes:[a.blastShapes[0]])){
 const opts={attack:a.id,breathType:type.id,impact,blastShape},old=P.build({...opts,displayProfile:"game128-lightning"}),r=P.build(opts),q=r.composition.parts[0];
 assert.deepEqual({...q,version:old.composition.parts[0].version},old.composition.parts[0]);
 assert.deepEqual(r.composition.parts.slice(1),old.composition.parts.slice(1));
 assert.deepEqual(r.gameDisplay,old.gameDisplay);assert.equal(r.duration,old.duration);
 assert.deepEqual(P.fromId(old.id),old.options);assert.deepEqual(P.fromId(r.id),r.options);assert.equal(V.normalize({shaderLoaded:r.id}).shaderLoaded,r.id);
 assert.equal(r.source,C.compile(JSON.parse(JSON.stringify(r.composition))).source);
 assert.ok(r.id.startsWith("physical-breath-v11_")&&r.source.includes("float tc_streamer_bolt(")&&r.source.includes("tc_streamer_clock=t;"));
 if(impact)assert.deepEqual(q,C.breathSpellLightningSample("thunder",type.id,false,blastShape).parts[0]);
 n++;
}
assert.equal(n,16);console.log(n+" spell lightning configurations passed");
