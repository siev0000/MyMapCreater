"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const draft=require("./drafts/celestial-magic.json");
const catalog=require("./magic-catalog.js");
const refs=require("./cs-magic-reference.js");
const rows=catalog.records.filter(r=>r.designId?.startsWith("draft-"));
assert.equal(rows.length,60);
assert.equal(draft.entries.length,41);
assert.equal(draft.entries.filter(e=>e.visual.productionStatus==='planned-after-reference-approval').length,0);
assert.equal(new Set(catalog.records.map(r=>r.id)).size,catalog.records.length);
for(const e of draft.entries){
 const id="magic-trial-"+e.id.slice(6);
 const r=rows.find(r=>r.id===id);
 if(e.visual.productionStatus==='planned-after-reference-approval'){assert.equal(r,undefined);continue;}
 assert.ok(r,e.id);assert.equal(r.row,null);assert.equal(r.lv,e.rankProposal);assert.equal(r.trial,true);
 assert.equal(r.attribute,e.sourceSeriesProposal||"虹関連（制作分類）");assert.equal(r.loop,false);
 assert.equal(refs.rows[id].original,"制作案（CS未登録）："+e.effectDescription);
 assert.ok(catalog.sources[id].includes("void main()"));assert.equal(catalog.code(r),catalog.sources[id]);
 const s=rows.find(r=>r.id===id+"-sustain");
 assert.equal(!!s,e.visual.loopCandidate);
 if(s){assert.equal(s.baseId,id);assert.equal(s.loop,true);assert.ok(s.duration>0);assert.ok(catalog.sources[s.id].includes(r.referenceVersion==="celestial-field-v2"?"float t=true?fract(uTime):fract(q);":"float g=1.;float t=fract(uTime);"));}
}
assert.equal(rows.filter(r=>r.loop).length,17);
for(const name of ["index.html","component-studio.html"])assert.ok(fs.readFileSync(path.join(__dirname,name),"utf8").includes("magic-catalog.js?v=celestial-energy-bolt-wake-2"));
for(const r of rows){assert.ok(catalog.sources[r.id].includes("float sq(float x)"));}
const assignments=require("./spell-assignments.js").create({},catalog.records,refs.rows);
for(const r of rows)assert.ok(assignments.reference(r.id).ref);
console.log("celestial: 41 draft spells / 41 produced / 60 GLSL sources / 17 sustain pairs / 2 attack variants");

// Solar haze revision keeps the corona and moon independent.
for(const id of ["magic-trial-solar-sunrise","magic-trial-solar-sunrise-sustain"]){const s=catalog.sources[id];assert.ok(s.includes("float mistEnvelope="));assert.ok(!s.includes("float prominence="));assert.ok(s.includes("float convection="));assert.ok(s.includes("float rayWave="));assert.ok(s.includes("add(v,pale,rayMask*"));assert.ok(!s.includes("add(v,lightCol,rayMask*"));}
for(const id of ["magic-trial-lunar-lunafeel","magic-trial-lunar-lunafeel-sustain"])assert.ok(catalog.sources[id].includes("float rayWave="));

// The diffuse solar corona remains, but no orange filament or radial prominence spike is drawn.
for(const id of ["magic-trial-solar-sunrise","magic-trial-solar-sunrise-sustain"]){const s=catalog.sources[id];assert.ok(!s.includes("float filament=band(d,"));assert.ok(!s.includes("add(v,hot,prominence"));assert.ok(s.includes("float halo="));assert.ok(s.includes("add(v,pale,band(d,1.006,.030)"));assert.ok(s.includes("float mistEnvelope="));assert.ok(s.includes("add(v,pale,rayMask*"));}

// Solar reference: smaller sphere, axial rotation, extended independent light extent.
for(const id of ["magic-trial-solar-sunrise","magic-trial-solar-sunrise-sustain"]){const s=catalog.sources[id];assert.ok(s.includes("float r=.301*uBodyRadius"));assert.ok(s.includes("vec3 bodyRot="));assert.ok(s.includes("float lightReach=1./max(.1,uSize)"));assert.ok(s.includes("smoothstep(.96,1.,max(abs(vUv.x-.5)"));assert.ok(!s.includes("vec2 uv=surf*12.+osc*.62"));assert.ok(!s.includes("float prominence="));}

// Solar outer light fades progressively rather than ending at a circular shell.
for(const id of ["magic-trial-solar-sunrise","magic-trial-solar-sunrise-sustain"]){const s=catalog.sources[id];assert.ok(s.includes("float lightMask=1.-smoothstep(.43,1.045,rho+uneven)"));assert.ok(s.includes("lightMask*=1.-smoothstep(.88,1.,frameDistance)"));assert.ok(!s.includes("float lightMask=1.-smoothstep(.89,1.015"));}

// Both celestial fields share the 70% body radius and soft outer light envelope.
for(const id of ["magic-trial-solar-sunrise","magic-trial-solar-sunrise-sustain","magic-trial-lunar-lunafeel","magic-trial-lunar-lunafeel-sustain"]){const s=catalog.sources[id];assert.ok(s.includes("float r=.301*uBodyRadius"));assert.ok(s.includes("float lightMask=1.-smoothstep(.43,1.045,rho+uneven)"));assert.ok(s.includes("float lightReach=1./max(.1,uSize)"));}

// Approved field sources stay separate; all remaining candidates are produced.
assert.equal(draft.entries.filter(e=>e.visual.productionStatus==="reference-approved").length,2);
for(const e of draft.entries.filter(e=>e.visual.productionStatus==="reference-style-trial")){const s=catalog.sources["magic-trial-"+e.id.slice(6)];if(!e.id.startsWith("draft-prism-"))assert.ok(s.includes("float fieldFalloff("));assert.ok(s.includes("v.a*=1.-smoothstep(.84,1."));}
for(const id of ["magic-trial-solar-sunburst","magic-trial-lunar-moonburst"]){const s=catalog.sources[id];assert.ok(s.includes(".301*mix(.15,1.,form)"));assert.ok(s.includes("fieldExplosion(v,p,q,t,"));}

// Solar spell silhouettes must be distinct, not repeated fieldAura calls.
for(const [key,marker] of Object.entries({"solar-sunlight":"float cone=","solar-heat":"float patches=","solar-body":"float tongue=","solar-shield":"float panel=","solar-shining-veil":"float curtain="})){for(const r of rows.filter(x=>x.designId==="draft-"+key)){const s=catalog.sources[r.id];const main=s.slice(s.indexOf("void main()"));assert.ok(main.includes(marker));assert.ok(!main.includes("fieldAura(v,p,"));}}

// Shared one-shot solar imbue, independent arrow attack, and retired sustain save compatibility.
assert.equal(catalog.sources["magic-trial-solar-arrow"],catalog.sources["magic-trial-solar-metal"]);
assert.equal(catalog.records.find(r=>r.id==="magic-trial-solar-arrow").duration,catalog.records.find(r=>r.id==="magic-trial-solar-metal").duration);
for(const id of ["magic-trial-solar-metal-sustain","magic-trial-solar-arrow-sustain"])assert.ok(!catalog.records.some(r=>r.id===id));
const attack=catalog.records.find(r=>r.id==="magic-trial-solar-arrow-attack");assert.equal(attack.variant,"attack");assert.equal(attack.baseId,"magic-trial-solar-arrow");assert.equal(attack.loop,false);assert.ok(catalog.sources[attack.id].includes("float capsule="));
assert.ok(catalog.sources["magic-trial-solar-flame-strike"].includes("float lo=mix(top.y,ground.y,drop)"));
const archived={"version":1,"entries":{"magic-trial-solar-metal-sustain":{"mode":"legacy","savedAt":"old","draft":{"format":"glsl-component-composition","magicId":"magic-trial-solar-metal-sustain","composition":{"parts":[]},"definitions":[]}},"magic-trial-solar-arrow-sustain":{"mode":"legacy","savedAt":"old","draft":{"format":"glsl-component-composition","magicId":"magic-trial-solar-arrow-sustain","composition":{"parts":[]},"definitions":[]}}}};assert.deepEqual(assignments.parse(JSON.stringify(archived)),archived);

// GLSL reserved identifier regression: flat cannot be a variable name in WebGL GLSL.
assert.ok(!/\bflat\b/.test(catalog.sources["magic-trial-solar-flame-strike"]));
assert.ok(catalog.sources["magic-trial-solar-flame-strike"].includes("vec2 groundPlane="));
const imbueMain=catalog.sources["magic-trial-solar-metal"].split("void main()")[1];assert.ok(imbueMain.includes("float diffuse="));assert.ok(!imbueMain.includes("float beam="));assert.ok(!imbueMain.includes("float lit="));

// Lunar shared diffuse activation and attack variant; moonbeam stays persistent.
assert.equal(catalog.sources["magic-trial-lunar-moonrise-arrow"],catalog.sources["magic-trial-lunar-metal"]);
for(const id of ["magic-trial-lunar-metal-sustain","magic-trial-lunar-moonrise-arrow-sustain"])assert.ok(!catalog.records.some(r=>r.id===id));
const moonAttack=catalog.records.find(r=>r.id==="magic-trial-lunar-moonrise-arrow-attack");assert.equal(moonAttack.variant,"attack");assert.equal(moonAttack.baseId,"magic-trial-lunar-moonrise-arrow");assert.equal(moonAttack.loop,false);assert.ok(catalog.sources[moonAttack.id].includes("float capsule="));
for(const id of ["magic-trial-lunar-moonbeam","magic-trial-lunar-moonbeam-sustain"]){const s=catalog.sources[id];assert.ok(s.includes("float diffuse=sideFade*columnMask*illumination"));assert.ok(!/\b(?:flat|active)\s*=/.test(s));}
const lunarArchived={"version":1,"entries":{"magic-trial-solar-metal-sustain":{"mode":"legacy","savedAt":"old","draft":{"format":"glsl-component-composition","magicId":"magic-trial-solar-metal-sustain","composition":{"parts":[]},"definitions":[]}},"magic-trial-solar-arrow-sustain":{"mode":"legacy","savedAt":"old","draft":{"format":"glsl-component-composition","magicId":"magic-trial-solar-arrow-sustain","composition":{"parts":[]},"definitions":[]}},"magic-trial-lunar-metal-sustain":{"mode":"legacy","savedAt":"old","draft":{"format":"glsl-component-composition","magicId":"magic-trial-lunar-metal-sustain","composition":{"parts":[]},"definitions":[]}},"magic-trial-lunar-moonrise-arrow-sustain":{"mode":"legacy","savedAt":"old","draft":{"format":"glsl-component-composition","magicId":"magic-trial-lunar-moonrise-arrow-sustain","composition":{"parts":[]},"definitions":[]}}}};assert.deepEqual(assignments.parse(JSON.stringify(lunarArchived)),lunarArchived);

// Remaining lunar spells have distinct active silhouettes and preserve the approved references.
for(const [key,marker] of Object.entries({"lunar-moonlight":"float diffuse=","lunar-moonblade":"float slash=","lunar-moonlight-ray":"float reachMask=","lunar-moonbolt":"float gather=","lunar-moonlust":"vec3 illusion=","lunar-touch":"float etch=","lunar-frenzy":"vec3 bloodMoon=","lunar-path":"float deck=","lunar-veil":"float cover=","lunar-moonburst":"float cloud=","lunar-moonfire":"float envelope=","lunar-moonlight-veil":"float curtain="})){for(const r of rows.filter(x=>x.designId==="draft-"+key)){const main=catalog.sources[r.id].split("void main()")[1];assert.ok(main.includes(marker));assert.ok(!main.includes("fieldAura(v,p,"));assert.ok(!main.includes("add(v,hot,"));}}

// User refinements: crescent single sweep, red frenzy, broad moonbeam.
const bladeMain=catalog.sources["magic-trial-lunar-moonblade"].split("void main()")[1];assert.ok(bladeMain.includes("float crescent="));assert.ok(bladeMain.includes("float flash="));assert.ok(!bladeMain.includes("float forge="));assert.ok(!bladeMain.includes("vec2 cp="));
for(const id of ["magic-trial-lunar-frenzy","magic-trial-lunar-frenzy-sustain"]){assert.equal(catalog.records.find(r=>r.id===id).color,"#d83b57");assert.ok(catalog.sources[id].includes("vec3 bloodMoon="));}
for(const id of ["magic-trial-lunar-moonbeam","magic-trial-lunar-moonbeam-sustain"]){const main=catalog.sources[id].split("void main()")[1];assert.ok(main.includes("float width=mix(.37,.55,depth)"));assert.ok(main.includes("float diffuse="));assert.ok(!main.includes("w*.39"));}

// User explicitly removed the wolf emblem; preserve all lunar color and mist rendering.
for(const id of ["magic-trial-lunar-frenzy","magic-trial-lunar-frenzy-sustain"]){const main=catalog.sources[id].split("void main()")[1];assert.ok(!/\b(wolf|eye|fang)\b/.test(main));assert.ok(main.includes("moonFull(lunarDisk"));assert.ok(main.includes("vec3 bloodMoon="));assert.ok(main.includes("crystal(p-at,.031)"));}

// Optical rainbow materials: separate silhouettes, explicit seven-color palette and alpha cap.
for(const r of rows.filter(x=>x.designId.startsWith("draft-prism-"))){const s=catalog.sources[r.id],main=s.split("void main()")[1];assert.ok(s.includes("vec3 prismHue(float k)"));assert.ok(main.includes("v.a=min(v.a,"+(r.designId==="draft-prism-wall"||r.designId==="draft-prism-sphere"?".80":r.designId==="draft-prism-rainbow-pattern"?".65":".95")+")"));assert.ok(!main.includes("vec2 cp="));}
assert.ok(catalog.sources["magic-trial-prism-color-spray"].includes("float cone="));assert.ok(catalog.sources["magic-trial-prism-rainbow-blast"].includes("i<5"));assert.ok(catalog.sources["magic-trial-prism-sphere-sustain"].includes("float fresnel="));

 // Optical layering: membrane base and reflection are composited independently.
for(const r of rows.filter(x=>x.designId==="draft-prism-wall"||x.designId==="draft-prism-sphere")){
 const s=catalog.sources[r.id],main=s.split("void main()")[1];
 assert.ok(s.includes("film.a=min(film.a,.24/gain)"));
 assert.ok(main.includes("prismCompositeFilm(v,film,reflection)"));
 assert.ok(main.includes("prismFilmHue(phase)"));
}
const prismMarkers={"color-spray":"float separation=","rainbow-beam":"prismFlare(v,p-","rainbow-blast":"vec2 gatherAt=","rainbow-pattern":"float folds=","ray":"float gather=charge","eye":"float fibers=","spray":"prismRay(v,p,origin,dest,.040","blazing-rainbow":"float shine="};
for(const [key,marker] of Object.entries(prismMarkers))for(const r of rows.filter(x=>x.designId==="draft-prism-"+key))assert.ok(catalog.sources[r.id].split("void main()")[1].includes(marker));

// Attack variants are finite moving energy bolts, not arrows or miniature celestial bodies.
for(const id of ["magic-trial-solar-arrow-attack","magic-trial-lunar-moonrise-arrow-attack"]){const r=catalog.records.find(r=>r.id===id),main=catalog.sources[id].split("void main()")[1];assert.equal(r.duration,.55);assert.equal(r.variant,"attack");assert.equal(r.loop,false);assert.ok(main.includes("vec2 tip=vec2(mix(-.72,.69,flight),0.)"));assert.ok(main.includes("float trailMask="));assert.ok(main.includes("float brightHead="));assert.ok(!/sun\(v,|moonFull\(v,|seg\(p,|vec2 tail=/.test(main));}

// Numeric regression using the actual scalar GLSL expressions: no pre-arrival wake ahead of the head.
for(const id of ["magic-trial-solar-arrow-attack","magic-trial-lunar-moonrise-arrow-attack"]){
 const main=catalog.sources[id].split("void main()")[1];
 const expr=name=>{const m=main.match(new RegExp("float "+name+"=([^;]+);"));assert.ok(m,name);return m[1];};
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const smoothstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
 const calc=Function("q","zx","clamp","smoothstep","min","max","const z={x:zx};const flight="+expr("flight")+";const back="+expr("back")+";const trailLen="+expr("trailLen")+";const trailMask="+expr("trailMask")+";const hit="+expr("hit")+";const headMask="+expr("headMask")+";return {flight,trailLen,trailMask,hit,headMask};");
 const sample=(q,x)=>calc(q,x,clamp,smoothstep,Math.min,Math.max);
 for(let i=0;i<=100;i++){const q=i/100;for(const x of [0,.001,.05,.15,.4,1.4])assert.equal(sample(q,x).trailMask,0);if(q<.745)assert.equal(sample(q,0).hit,0);assert.ok(sample(q,0).trailLen<=1.41*sample(q,0).flight+1e-9);}
 assert.equal(sample(.03,-.1).trailMask,0);assert.ok(sample(.40,-.15).trailMask>0);assert.equal(sample(.40,-.8).trailMask,0);assert.equal(sample(.40,.15).headMask,0);assert.ok(sample(.80,0).hit>0);
 assert.ok(main.includes("capsule*headMask*live"));assert.ok(main.includes("brightHead*headMask*live"));
}
