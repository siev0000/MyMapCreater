const assert=require("node:assert/strict"),C=require("./effect-components.js"),P=require("./physical-catalog.js"),V=require("./effect-view-state.js");
let total=0;
for(const a of P.allAttacks.filter(a=>a.burstOnly))for(const strength of ["light","normal","heavy"])for(const blastShape of [6,7]){
 const n=P.build({attack:a.id,strength,blastShape}),p=n.composition.parts[0];
 assert.equal(p.params.blastShape,blastShape);assert.deepEqual(P.fromId(n.id),n.options);
 assert.equal(V.normalize({shaderLoaded:n.id}).shaderLoaded,n.id);
 assert.equal(C.compile(JSON.parse(JSON.stringify(n.composition))).source,n.source);total++;
}
assert.equal(total,126);
for(const a of P.allAttacks.filter(a=>a.elemental&&!a.burstOnly))for(const type of ["spit","breath","wide","line"]){
 const profile=C.breathAttributeV29Target(a.series,type)?"game128-attribute-v29":a.variant==="lightning"?"game128-tip-lightning":a.series==="wind"?(type==="spit"?"game128-wind-disk":type==="line"?"game128-wind-ragged-drill":"game128-wind-turbulence"):a.series==="sound"&&type==="line"?"game128-ring-line":type==="line"&&C.breathSpiralLineSeries.includes(a.series)?"game128-spiral-line":a.series!=="fire"&&type!=="spit"?"game128-element-flow":a.series==="fire"&&type==="wide"?"game128-wide":a.series==="fire"&&type==="line"?"game128-line":a.series==="fire"&&type!=="spit"?"game128-flow":C.breathEdgeSeries.includes(a.series)?"game128-edge":"game128";
 const raw={attack:a.id,breathType:type,displayProfile:profile},plain=P.build({...raw,impact:false});
 for(const blastShape of [6,7]){const n=P.build({...raw,impact:true,blastShape}),p=n.composition.parts[0],b=n.composition.parts[1];assert.deepEqual(p,plain.composition.parts[0]);assert.deepEqual(P.fromId(n.id),n.options);assert.equal(b.start,p.end);assert.ok(Math.abs(b.x-p.x-p.params.reach*p.scale)<1e-8);assert.equal(C.compile(JSON.parse(JSON.stringify(n.composition))).source,n.source);total++;}
}
assert.equal(total,302);console.log("large burst v30:",total,"configurations");
