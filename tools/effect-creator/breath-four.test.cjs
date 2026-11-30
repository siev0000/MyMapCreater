const assert=require("node:assert/strict"),C=require("./effect-components.js"),P=require("./physical-catalog.js"),V=require("./effect-view-state.js");
assert.deepEqual(C.breathTypes.map(x=>x.id),["spit","breath","wide","line"]);
let n=0;
for(const a of P.elementalAttacks.filter(a=>!a.burstOnly))for(const type of C.breathTypes)for(const impact of [false,true])for(const blastShape of impact?a.blastShapes:[a.blastShapes[0]]){
 const r=P.build({attack:a.id,breathType:type.id,impact,blastShape}),p=r.composition.parts[0];
 assert.deepEqual(P.fromId(r.id),r.options);assert.equal(V.normalize({shaderLoaded:r.id}).shaderLoaded,r.id);
 assert.equal(r.source,C.compile(JSON.parse(JSON.stringify(r.composition))).source);
 assert.ok(p.params.reach*p.scale>C.elementalBreathSample(a.series,type.size,type.shape,false,false,a.blastShapes[0]).parts[0].params.reach);
 if(impact){const b=r.composition.parts[1];assert.ok(Math.abs(b.x-p.x-p.params.reach*p.scale)<1e-9);assert.equal(b.start,p.end);}
 n++;
}
assert.equal(n,332);console.log(n+" four-type breath configurations passed");
