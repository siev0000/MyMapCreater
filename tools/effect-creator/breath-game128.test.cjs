const assert=require("node:assert/strict"),C=require("./effect-components.js"),P=require("./physical-catalog.js"),V=require("./effect-view-state.js");
let n=0;
for(const a of P.elementalAttacks.filter(a=>!a.burstOnly))for(const type of C.breathTypes)for(const impact of [false,true])for(const blastShape of impact?a.blastShapes:[a.blastShapes[0]]){
 const opts={attack:a.id,breathType:type.id,impact,blastShape},old=P.build(opts),r=P.build({...opts,displayProfile:"game128"}),p=r.composition.parts[0],m=r.gameDisplay;
 assert.ok(r.id.startsWith("physical-breath-v3_"));assert.deepEqual(P.fromId(r.id),r.options);assert.equal(V.normalize({shaderLoaded:r.id}).shaderLoaded,r.id);
 assert.equal(r.source,C.compile(JSON.parse(JSON.stringify(r.composition))).source);
 assert.ok(p.scale<old.composition.parts[0].scale);assert.ok(Math.abs(m.anchorX-(.5+p.x*.88/2))<1e-10);assert.equal(m.displayWidth,128*m.displayScale);
 if(impact){const b=r.composition.parts[1];assert.ok(Math.abs(b.x-p.x-p.params.reach*p.scale)<1e-9);assert.equal(b.y,p.y);assert.equal(b.start,p.end);}
 n++;
}
assert.equal(n,332);console.log(n+" compact game-scale breath configurations passed");
