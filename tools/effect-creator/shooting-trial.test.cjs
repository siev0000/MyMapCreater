"use strict";
const assert=require("node:assert/strict"),S=require("./shooting-trial.js"),C=require("./effect-components.js"),P=require("./physical-catalog.js");
const countBefore=C.definitions().length,before=JSON.stringify(C.definitions()),legacy=P.build({attack:"bullet",count:1,hit:"none"}).source;
const slender=S.materials.filter(m=>!m.spit),spits=S.materials.filter(m=>m.spit);
assert.equal(new Set(slender.map(m=>m.part)).size,1);
assert.ok(slender.every(m=>m.scale===1));assert.equal(spits.length,P.allAttacks.filter(a=>a.elemental&&!a.burstOnly).length);
let total=0,maxParts=0,maxSource=0;
for(const m of slender)for(const launch of S.launches)for(const impact of S.impacts)for(const count of [1,4])for(const hit of ["none","heavy-impact"]){
 const raw={material:m.id,launch:launch.id,impact:impact.id,count,hit},r=S.build(raw),o=S.options(raw);
 assert.deepEqual(r.options,o);assert.equal(r.bodyPart,launch.id==="scatter"?"trial-projectile-scatter":m.part);
 const bodies=r.composition.parts.filter(p=>p.partId===r.bodyPart);
 assert.equal(bodies.length,o.count);
 assert.equal(r.events.length,o.count*(launch.id==="scatter"?o.pellets:1));assert.ok(r.composition.parts.length<=C.MAX_PARTS);assert.ok(r.source.length<C.MAX_SOURCE);
 for(let i=0;i<bodies.length;i++){
  const b=bodies[i],e=r.events[i*(launch.id==="scatter"?o.pellets:1)];assert.equal(b.version,launch.id==="scatter"?2:1);assert.equal(b.params.material,m.shape);assert.equal(b.params.materialColor,m.color);
  assert.equal(b.start,e.start);assert.equal(b.end,e.end);assert.ok(e.contact<=e.end);
  assert.ok(impact.id==="pierce"?e.contact<e.end:e.contact===e.end);
  if(launch.id==="scatter"){assert.equal(b.params.pelletCount,o.pellets);assert.ok(r.events.filter(x=>x.volley===i+1).every(x=>x.x>=.64&&x.x<=.96));continue;}
  assert.equal(b.rotation,launch.id==="fall"?-90:e.angle);
  assert.ok(launch.id==="fall"?b.endY<b.y:b.endX>b.x);
  const f=(e.contact-e.start)/(e.end-e.start);assert.ok(Math.abs(b.x+(b.endX-b.x)*f-e.x)<.004);assert.ok(Math.abs(b.y+(b.endY-b.y)*f-e.y)<.004);
  if(impact.id==="burst")assert.ok(r.composition.parts.some(p=>p.partId===m.burst&&p.start===e.contact&&p.x===e.x&&p.y===e.y));
 }
 const snap=JSON.parse(JSON.stringify({composition:r.composition,definitions:r.definitions}));
 assert.equal(C.withDefinitions(snap.definitions,()=>C.compile(snap.composition).source),r.source);
 assert.equal(C.definitions().length,countBefore);
 total++;maxParts=Math.max(maxParts,r.composition.parts.length);maxSource=Math.max(maxSource,r.source.length);
}
assert.equal(JSON.stringify(C.definitions()),before);assert.equal(P.build({attack:"bullet",count:1,hit:"none"}).source,legacy);
assert.equal(S.options({launch:"rapid",count:1}).count,2);
for(const pellets of [1,8,12,16])for(const impact of S.impacts){const r=S.build({launch:"scatter",pellets,impact:impact.id,count:4,hit:"heavy-impact"});assert.equal(r.events.length,4*pellets);assert.ok(r.composition.parts.length<=C.MAX_PARTS);}
const cone=S.build({launch:"scatter",pellets:12,depth:1});
assert.ok(cone.events.every(e=>e.originX===-.8&&e.originY===0));
assert.ok(new Set(cone.events.map(e=>e.angle)).size===12);
const rear=S.scatterPellets(12)[0],front=S.scatterPellets(12).at(-1);
assert.equal(S.scatterVisual(rear,1,0).scale,S.scatterVisual(front,1,0).scale);
assert.ok(S.scatterVisual(rear,1,1).scale<S.scatterVisual(rear,1,0).scale);
assert.ok(S.scatterVisual(front,1,1).scale>S.scatterVisual(front,1,0).scale);
assert.equal(S.scatterVisual(rear,0,1).scale,1);
let spitTotal=0;for(const m of spits)for(const launch of S.launches)for(const impact of S.impacts)for(const count of [1,4]){
 const r=S.build({material:m.id,launch:launch.id,impact:impact.id,count,pellets:16,hit:"heavy-impact"});
 assert.equal(r.options.material,m.id);assert.equal(r.bodyPart,m.part);
 assert.equal(r.events.length,r.options.count*(launch.id==="scatter"?16:1));
 assert.ok(r.composition.parts.length<=C.MAX_PARTS);assert.ok(r.source.length<C.MAX_SOURCE);
 const body=r.definitions.find(d=>d.id===m.part);assert.ok(body.description.includes(m.original.partId+"@"+m.original.version));
 assert.deepEqual(body.dependencies,m.originalDefinition.dependencies);
 const snap=JSON.parse(JSON.stringify({composition:r.composition,definitions:r.definitions}));assert.equal(C.withDefinitions(snap.definitions,()=>C.compile(snap.composition).source),r.source);
 spitTotal++;maxParts=Math.max(maxParts,r.composition.parts.length);maxSource=Math.max(maxSource,r.source.length);
}
assert.equal(JSON.stringify(C.definitions()),before);assert.equal(P.build({attack:"bullet",count:1,hit:"none"}).source,legacy);
let allBurstTotal=0;
for(const m of S.materials)for(const pellets of [1,3,8,12,16])for(const count of [1,4])for(const [spread,depth] of [[.5,0],[1,1],[1.5,.75]]){
 const r=S.build({material:m.id,launch:"scatter",impact:"burst",pellets,count,spread,depth,hit:"heavy-impact"});
 const groups=r.composition.parts.filter(p=>p.partId.startsWith("trial-scatter-burst-")),g=r.definitions.find(d=>d.id===groups[0].partId);
 assert.equal(groups.length,count);assert.equal(g.composition.parts.length,pellets);assert.equal(r.burstEvents.length,pellets*count);
 for(const p of groups){
  const events=r.events.filter(e=>e.contact===p.start);assert.equal(events.length,pellets);
  for(const e of events){const b=g.composition.parts.find(b=>b.uid==="pellet-"+e.pellet);assert.ok(b);assert.equal(b.partId,m.burst);assert.equal(b.x,e.x);assert.equal(b.y,e.y);assert.equal(b.start,0);assert.equal(b.end,g.duration);assert.equal(p.end,Math.round((e.contact+g.duration)*1000)/1000);assert.equal(b.opacity,e.opacity);assert.equal(b.scale,.42*e.scale);}
 }
 assert.ok(r.composition.parts.length<=C.MAX_PARTS);assert.ok(r.source.length<C.MAX_SOURCE);
 const snap=JSON.parse(JSON.stringify({composition:r.composition,definitions:r.definitions}));assert.equal(C.withDefinitions(snap.definitions,()=>C.compile(snap.composition).source),r.source);
 const direct=S.build({...r.options,impact:"stop"});assert.deepEqual(r.events,direct.events);assert.deepEqual(r.composition.parts.filter(p=>p.partId===r.bodyPart),direct.composition.parts.filter(p=>p.partId===direct.bodyPart).map((p,i)=>({...p,uid:r.composition.parts.filter(x=>x.partId===r.bodyPart)[i].uid})));
 allBurstTotal++;maxParts=Math.max(maxParts,r.composition.parts.length);maxSource=Math.max(maxSource,r.source.length);
}
assert.equal(JSON.stringify(C.definitions()),before);assert.equal(P.build({attack:"bullet",count:1,hit:"none"}).source,legacy);
console.log({total,spitTotal,allBurstTotal,maxParts,maxSource});
