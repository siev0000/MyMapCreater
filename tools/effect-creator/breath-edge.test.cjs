const assert=require("node:assert/strict"),C=require("./effect-components.js"),P=require("./physical-catalog.js"),V=require("./effect-view-state.js");
let n=0;
for(const a of P.elementalAttacks.filter(a=>!a.burstOnly&&C.breathEdgeSeries.includes(a.series)))for(const type of C.breathTypes)for(const impact of [false,true])for(const blastShape of impact?a.blastShapes:[a.blastShapes[0]]){
 const opts={attack:a.id,breathType:type.id,impact,blastShape},before=P.build({...opts,displayProfile:"game128"}),r=P.build({...opts,displayProfile:"game128-edge"}),p=r.composition.parts[0],old=before.composition.parts[0];
 assert.deepEqual(P.fromId(r.id),r.options);assert.equal(V.normalize({shaderLoaded:r.id}).shaderLoaded,r.id);
 assert.equal(r.source,C.compile(JSON.parse(JSON.stringify(r.composition))).source);assert.equal(p.scale,old.scale);assert.equal(p.params.jetWidth,old.params.jetWidth);assert.equal(p.params.blobSize,old.params.blobSize);assert.ok(p.params.reach>old.params.reach);assert.ok(p.x<old.x);
 assert.equal(r.gameDisplay.displayScale,before.gameDisplay.displayScale);
 if(impact){const b=r.composition.parts[1];assert.deepEqual(p,C.breathEdgeSample(a.series,type.id,false,a.blastShapes[0]).parts[0]);assert.ok(Math.abs(b.x-p.x-p.params.reach*p.scale)<1e-9);assert.equal(b.start,p.end);assert.equal(b.scale,before.composition.parts[1].scale);}
 n++;
}
assert.equal(n,40);console.log(n+" horizontal breath configurations passed");
