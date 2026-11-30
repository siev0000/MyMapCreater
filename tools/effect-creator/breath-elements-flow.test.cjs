const assert=require("node:assert/strict"),C=require("./effect-components.js"),P=require("./physical-catalog.js"),V=require("./effect-view-state.js");
let n=0;
for(const a of P.elementalAttacks.filter(a=>!a.burstOnly&&a.series!=="fire"))for(const type of ["breath","wide","line"])for(const impact of [false,true])for(const blastShape of (impact?a.blastShapes:[a.blastShapes[0]])){
 const opts={attack:a.id,breathType:type,impact,blastShape},old=P.build({...opts,displayProfile:C.breathEdgeSeries.includes(a.series)?"game128-edge":"game128"}),r=P.build({...opts,displayProfile:"game128-element-flow"}),q=r.composition.parts[0],o=old.composition.parts[0];
 assert.deepEqual({...q,version:o.version,x:o.x,endX:o.endX,params:{...q.params,reach:o.params.reach}},o);
 assert.ok(Math.abs(q.x+q.scale*q.params.reach-.87)<1e-8);
 assert.equal(r.gameDisplay.displayScale,old.gameDisplay.displayScale);assert.equal(r.duration,old.duration);
 assert.deepEqual(P.fromId(r.id),r.options);assert.equal(V.normalize({shaderLoaded:r.id}).shaderLoaded,r.id);
 assert.equal(r.source,C.compile(JSON.parse(JSON.stringify(r.composition))).source);
 for(const code of ["t*flowSpeed*4.","curls*fork","helix"])assert.ok(r.source.includes(code));
 if(impact){assert.deepEqual(q,C.breathElementFlowSample(a.series,type,false,blastShape).parts[0]);const b=r.composition.parts[1],ob=old.composition.parts[1];assert.deepEqual({...b,x:ob.x,endX:ob.endX},ob);assert.equal(b.x,.87);}
 n++;
}
assert.equal(n,243);console.log(n+" elemental breath flow configurations passed");
