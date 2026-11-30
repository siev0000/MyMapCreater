const assert=require("node:assert/strict"),C=require("./effect-components.js"),P=require("./physical-catalog.js"),V=require("./effect-view-state.js");
const a=P.elementalVariants.find(a=>a.id==="breath-thunder-lightning");
let n=0;
for(const type of C.breathTypes)for(const impact of [false,true])for(const blastShape of (impact?a.blastShapes:[a.blastShapes[0]])){
 const opts={attack:a.id,breathType:type.id,impact,blastShape},old=P.build({...opts,displayProfile:"game128-lightning"}),r=P.build({...opts,displayProfile:"game128-spell-lightning"}),q=r.composition.parts[0];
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

let updated=0;
for(const type of C.breathTypes)for(const impact of [false,true])for(const blastShape of (impact?a.blastShapes:[a.blastShapes[0]])){
 const opts={attack:a.id,breathType:type.id,impact,blastShape},old=P.build({...opts,displayProfile:"game128-spell-lightning"}),r=P.build({...opts,displayProfile:"game128-gigantic-lightning"}),q=r.composition.parts[0];
 if(type.id==="spit"){assert.deepEqual(r,old);continue;}
 assert.ok(r.id.startsWith("physical-breath-v12_"));assert.equal(q.version,5);
 assert.ok(r.source.includes("tc_gigantic_jet_electricColumn(v,a,b,grow"));
 assert.deepEqual(P.fromId(r.id),r.options);assert.deepEqual(P.fromId(old.id),old.options);
 assert.deepEqual(r.composition.parts.slice(1),old.composition.parts.slice(1));
 assert.deepEqual(r.gameDisplay,old.gameDisplay);assert.equal(r.duration,old.duration);
 assert.equal(r.source,C.compile(JSON.parse(JSON.stringify(r.composition))).source);
 assert.deepEqual(q,C.breathGiganticLightningSample("thunder",type.id,false,blastShape).parts[0]);
 updated++;
}
assert.equal(updated,12);console.log(updated+" gigantic lightning configurations passed");

let refined=0;
for(const type of C.breathTypes)for(const impact of [false,true])for(const blastShape of (impact?a.blastShapes:[a.blastShapes[0]])){
 const opts={attack:a.id,breathType:type.id,impact,blastShape},old=P.build({...opts,displayProfile:"game128-gigantic-lightning"}),r=P.build({...opts,displayProfile:"game128-peripheral-lightning"}),q=r.composition.parts[0];
 if(type.id==="spit"||type.id==="line"){assert.deepEqual(r,old);continue;}
 assert.ok(r.id.startsWith("physical-breath-v13_"));assert.equal(q.version,6);
 assert.ok(q.params.jetWidth<old.composition.parts[0].params.jetWidth);
 assert.ok(q.params.spread<old.composition.parts[0].params.spread);
 assert.ok(r.source.includes("outer+=tc_gigantic_jet_bolt"));
 assert.deepEqual(P.fromId(r.id),r.options);assert.deepEqual(P.fromId(old.id),old.options);
 assert.deepEqual(r.composition.parts.slice(1),old.composition.parts.slice(1));
 assert.deepEqual(r.gameDisplay,old.gameDisplay);assert.equal(r.duration,old.duration);
 assert.equal(r.source,C.compile(JSON.parse(JSON.stringify(r.composition))).source);
 assert.deepEqual(q,C.breathPeripheralLightningSample("thunder",type.id,false,blastShape).parts[0]);
 refined++;
}
assert.equal(refined,8);console.log(refined+" peripheral lightning configurations passed");

let scaled=0;
for(const type of C.breathTypes)for(const impact of [false,true])for(const blastShape of (impact?a.blastShapes:[a.blastShapes[0]])){
 const opts={attack:a.id,breathType:type.id,impact,blastShape},old=P.build({...opts,displayProfile:"game128-peripheral-lightning"}),r=P.build({...opts,displayProfile:"game128-scaled-lightning"}),q=r.composition.parts[0];
 if(type.id==="spit"){assert.deepEqual(r,old);continue;}
 assert.ok(r.id.startsWith("physical-breath-v14_"));assert.equal(q.version,7);
 assert.ok(q.params.jetWidth<old.composition.parts[0].params.jetWidth);
 assert.deepEqual(P.fromId(r.id),r.options);assert.deepEqual(P.fromId(old.id),old.options);
 assert.deepEqual(r.composition.parts.slice(1),old.composition.parts.slice(1));
 assert.deepEqual(r.gameDisplay,old.gameDisplay);assert.equal(r.duration,old.duration);
 assert.equal(r.source,C.compile(JSON.parse(JSON.stringify(r.composition))).source);
 assert.deepEqual(q,C.breathScaledLightningSample("thunder",type.id,false,blastShape).parts[0]);
 scaled++;
}
assert.equal(scaled,12);console.log(scaled+" scaled lightning configurations passed");

let tip=0;
for(const type of C.breathTypes)for(const impact of [false,true])for(const blastShape of (impact?a.blastShapes:[a.blastShapes[0]])){
 const opts={attack:a.id,breathType:type.id,impact,blastShape},old=P.build({...opts,displayProfile:"game128-scaled-lightning"}),r=P.build(opts),q=r.composition.parts[0];
 if(type.id==="spit"){assert.deepEqual(r,old);continue;}
 assert.ok(r.id.startsWith("physical-breath-v15_"));assert.equal(q.version,8);
 assert.deepEqual({...q,version:7},old.composition.parts[0]);
 assert.ok(r.source.includes("front-tipLength,front,p.x"));
 assert.ok(r.source.includes("endFraction")&&r.source.includes("vec3 hue"));
 assert.deepEqual(P.fromId(r.id),r.options);assert.deepEqual(P.fromId(old.id),old.options);
 assert.deepEqual(r.composition.parts.slice(1),old.composition.parts.slice(1));
 assert.deepEqual(r.gameDisplay,old.gameDisplay);assert.equal(r.duration,old.duration);
 assert.equal(r.source,C.compile(JSON.parse(JSON.stringify(r.composition))).source);
 assert.deepEqual(q,C.breathTipLightningSample("thunder",type.id,false,blastShape).parts[0]);
 tip++;
}
assert.equal(tip,12);console.log(tip+" tip lightning configurations passed");
