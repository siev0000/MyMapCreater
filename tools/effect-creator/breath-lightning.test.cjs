const assert=require("node:assert/strict"),C=require("./effect-components.js"),P=require("./physical-catalog.js"),V=require("./effect-view-state.js");
const a=P.elementalVariants.find(a=>a.id==="breath-thunder-lightning");
assert.ok(a&&P.allAttacks.some(x=>x.id==="breath-thunder"));
let n=0;
for(const type of C.breathTypes)for(const impact of [false,true])for(const blastShape of (impact?a.blastShapes:[a.blastShapes[0]])){
 const opts={attack:a.id,breathType:type.id,impact,blastShape},old=P.build({...opts,attack:"breath-thunder",displayProfile:type.id==="spit"?"game128":"game128-element-flow"}),r=P.build({...opts,displayProfile:"game128-lightning"}),q=r.composition.parts[0],o=old.composition.parts[0];
 assert.deepEqual({...q,version:o.version,params:{...q.params,reach:o.params.reach}},o);
 assert.deepEqual(r.gameDisplay,old.gameDisplay);assert.equal(r.duration,old.duration);
 assert.deepEqual(P.fromId(r.id),r.options);assert.equal(V.normalize({shaderLoaded:r.id}).shaderLoaded,r.id);
 assert.equal(r.source,C.compile(JSON.parse(JSON.stringify(r.composition))).source);
 assert.ok(r.id.startsWith("physical-breath-v10_")&&r.source.includes("seg("));
 if(impact){assert.deepEqual(q,C.breathLightningSample("thunder",type.id,false,blastShape).parts[0]);const b=r.composition.parts[1],ob=old.composition.parts[1];assert.deepEqual({...b,x:ob.x,endX:ob.endX},ob);assert.ok(Math.abs(b.x-q.x-q.params.reach*q.scale)<1e-8);}
 n++;
}
assert.equal(n,16);console.log(n+" lightning configurations passed");
