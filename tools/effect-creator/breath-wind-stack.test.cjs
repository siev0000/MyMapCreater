const assert=require("node:assert/strict"),C=require("./effect-components.js"),P=require("./physical-catalog.js"),V=require("./effect-view-state.js");
let n=0;
for(const type of ["breath","wide","line"]){
 const opts={attack:"breath-wind",breathType:type,displayProfile:"game128-wind-stack"};
 const base=P.build({...opts,impact:false});
 for(const impact of [false,true])for(const blastShape of impact?[0,2,4]:[0]){
  const o=P.build({...opts,displayProfile:"game128-wind-vortex",impact,blastShape}),r=P.build({...opts,impact,blastShape}),p=r.composition.parts[0];
  assert.deepEqual(p,base.composition.parts[0]);
  const {diskLayers,diskThickness,spiralStrength,spiralTurns,spiralSpeed,...params}=p.params;
  assert.equal(diskLayers,type==="breath"?8:10);assert.equal(spiralStrength,type==="line"?.68:0);
  assert.deepEqual({...p,version:3,params},o.composition.parts[0]);assert.equal(r.duration,o.duration);assert.deepEqual(r.gameDisplay,o.gameDisplay);assert.deepEqual(r.composition.parts.slice(1),o.composition.parts.slice(1));
  if(impact){const b=r.composition.parts[1];assert.ok(Math.abs(b.x-p.x-p.params.reach*p.scale)<1e-8);assert.equal(b.start,p.end);}
  assert.deepEqual(P.fromId(r.id),r.options);assert.equal(V.normalize({shaderLoaded:r.id}).shaderLoaded,r.id);assert.equal(C.compile(JSON.parse(JSON.stringify(r.composition))).source,r.source);n++;
 }
}
assert.equal(P.fromId("physical-breath-v17_breath-wind_spit_0_0"),null);
assert.equal(n,12);console.log(n+" wind stack configurations passed");
