const assert=require("node:assert/strict");
const P=require("./physical-catalog.js"),C=require("./effect-components.js");
const reactions=P.pickerAttacks("攻撃者の反動");
assert.deepEqual(reactions.map(a=>a.name),["踏み込み","反動風圧","振り抜き"]);
for(const a of reactions)for(const strength of P.strengths){
 const r=P.build({attack:a.id,strength:strength.id,count:2,hit:"flash"});
 assert.deepEqual(P.fromId(r.id),r.options);
 const p=r.composition.parts[0],d=C.get(p.partId,1);
 assert.equal(d.name,a.name);
 assert.ok(C.definitions().includes(d));
 assert.ok(Math.abs(p.x+d.origin[0]*p.scale-d.origin[0])<.001);
 assert.ok(Math.abs(p.y+d.origin[1]*p.scale-d.origin[1])<.001);
 assert.ok(r.source.includes("void main()")&&!r.source.includes("undefined"));
}
let n=0;for(const a of P.attacks)for(const h of P.hits)for(const s of P.strengths)for(let count=1;count<=4;count++){const r=P.build({attack:a.id,hit:h.id,strength:s.id,count});assert.deepEqual(P.fromId(r.id),r.options);assert.ok(r.source.includes("void main()"));assert.ok(r.source.length<=100000);assert.ok(r.duration<=5);assert.ok(!r.source.includes("undefined"));n++;}
assert.equal(P.attacks.length,140);assert.equal(P.build({attack:"slash",count:4}).composition.parts.filter(p=>p.partId==="attackfx-melee-slash-slash").length,4);assert.equal(P.build({attack:"hit-only"}).composition.parts[0].partId,"hit-flash");assert.equal(P.build({attack:"cross"}).composition.parts.length,2);
assert.deepEqual(C.definitions().filter(d=>d.id.startsWith("attackfx-")).map(d=>d.id).sort(),
 ["profile","spiral-lunge","split-wake"].map(id=>"attackfx-melee-thrust-ii-trial-"+id));
console.log(n+" physical configurations generated");

assert.equal(P.hits.length,21);
for(const attack of ["blunt","smash","upper","shock"]){const r=P.build({attack,count:4});assert.equal(r.composition.parts.length,4);assert.ok(r.source.includes("float rush="));}
assert.equal(P.build({attack:"hit-only",hit:"heavy-impact"}).composition.parts[0].partId,"attackfx-hit-heavy-impact");
assert.equal(P.build({attack:"hit-only",hit:"piercing-impact"}).composition.parts[0].partId,"attackfx-hit-piercing-impact");

const impacts=P.attacks.filter(a=>a.category==="打撃"||["charge-heavy","crush"].includes(a.id));
for(const a of impacts)for(const strength of P.strengths)for(let count=1;count<=4;count++){
 const input={attack:a.id,count,strength:strength.id,hit:"heavy-impact"};
 const r=P.build(input),parts=r.composition.parts;
 assert.equal(parts.length,count*(a.id==='blunt-crater'?3:2));
 assert.equal(P.build(input).source,r.source);
 const points=new Set(),angles=new Set();
 for(let i=0;i<count;i++){
  const p=parts[i],h=parts[count+i],v=P.impactPlacement(a,count,i,strength.scale);
  assert.ok(Math.abs(p.rotation)<=45);
  assert.ok(Math.cos(p.rotation*Math.PI/180)>0);
  assert.ok(Math.abs(h.x-v.targetX)<.001&&Math.abs(h.y-v.targetY)<.001);
  assert.ok(Math.abs(h.start-(p.start+a.duration*v.approach))<.002);
  assert.equal(h.rotation,p.rotation);
  points.add(h.x+","+h.y);angles.add(p.rotation);
 }
 assert.equal(points.size,count);assert.ok(count===1||angles.size>1);
}

for(const a of P.attacks.filter(a=>a.id!=="hit-only"&&!P.brushRecipePlan({attack:a.id})&&!P.thrustRecipePlan({attack:a.id})))for(const strength of P.strengths)for(let count=2;count<=4;count++){
 const r=P.build({attack:a.id,count,strength:strength.id,hit:"flash"}),n=r.options.count,ps=r.composition.parts;
 assert.equal(ps.length,n*(a.imageBase||a.id==='blunt-crater'?3:2));
 const points=new Set();
 for(let i=0;i<n;i++){
  const stride=a.imageBase?2:1,p=ps[stride*i],h=ps[stride*n+i],v=P.comboPlacement(a,n,i,strength.scale);
  if(a.imageBase){
   const image=ps[stride*i+1];
   assert.equal(image.partId,"attackfx-"+a.id);
   for(const key of ["start","end","x","y","scale","rotation"])assert.equal(image[key],p[key]);
  }
  assert.ok(v&&Math.abs(p.x-v.x)<.001&&Math.abs(p.y-v.y)<.001);
  assert.ok(Math.abs(h.x-v.targetX)<.001&&Math.abs(h.y-v.targetY)<.001);
  assert.ok(Math.abs(h.start-p.start-a.duration*v.approach)<.002);
  assert.ok(Math.cos(p.rotation*Math.PI/180)>0);
  if(a.category==="地面攻撃"){assert.equal(p.rotation,0);assert.equal(p.y,0);}
  points.add(h.x+","+h.y);
 }
 assert.equal(points.size,n);
}
for(const attack of ["bomb","shot-blast"]){const r=P.build({attack,count:4});for(let i=0;i<4;i++){const p=P.comboPlacement(P.attacks.find(a=>a.id===attack),4,i,1);for(const h of r.composition.parts.slice(4+i*2,6+i*2)){assert.ok(Math.abs(h.x-p.targetX)<.001&&Math.abs(h.y-p.targetY)<.001);}}}

const addedIds=["slash-combo","slash-arc","slash-reverse","slash-cross-heavy","slash-charge","blunt-solid","blunt-explode","blunt-crater","blunt-hammer","shot-laser","claw-combo","counter-fire"];
for(const id of addedIds){const a=P.attacks.find(a=>a.id===id);assert.ok(a);const r=P.build({attack:id,hit:"flash"});assert.ok(r.source.includes("part_attackfx_"+(a.category==="斬撃"?"melee-slash-"+a.id:a.part).replace(/-/g,"_")+"_v1"));const v=P.comboPlacement(a,1,0,1);assert.ok(v&&Math.abs(r.composition.parts[1].x-v.targetX)<.001);}
const crater=P.build({attack:"blunt-crater",hit:"ring",count:4});assert.equal(crater.composition.parts.filter(p=>p.partId==="attackfx-ground-crater"&&p.rotation===0).length,4);

for(const id of ["claw","fang","tail","tail-sweep","charge","wing","wing-flap","claw-heavy","claw-combo"]){const a=P.attacks.find(a=>a.id===id);assert.equal(a.category,"特殊攻撃");for(const strength of P.strengths)for(let count=1;count<=4;count++){const r=P.build({attack:id,count,strength:strength.id,hit:"flash"});assert.equal(r.composition.parts.length,count*2);for(let i=0;i<count;i++){const v=P.comboPlacement(a,count,i,strength.scale),p=r.composition.parts[i],h=r.composition.parts[count+i];assert.equal(p.partId,a.id==="charge"?"attackfx-melee-charge-sustain":a.id==="fang"?"attackfx-fang-side-interlock":"attackfx-"+a.part);assert.ok(Math.abs(h.x-v.targetX)<.001&&Math.abs(h.y-v.targetY)<.001);assert.ok(Math.abs(h.start-p.start-a.duration*v.approach)<.002);assert.ok(Math.cos(p.rotation*Math.PI/180)>0);}}}

assert.equal(P.attacks.find(a=>a.id==="tail").name,"尾の突き");assert.equal(P.attacks.find(a=>a.id==="tail-sweep").name,"尾の回転薙ぎ払い");assert.equal(P.build({attack:"tail"}).composition.parts[0].partId,"attackfx-tail-sweep");assert.equal(P.build({attack:"tail-sweep"}).composition.parts[0].partId,"attackfx-tail-low-sweep");

assert.equal(P.attacks.find(a=>a.id==="wing").name,"翼の横薙ぎ");assert.equal(P.attacks.find(a=>a.id==="wing-flap").name,"翼の羽ばたき・突風");for(const id of ["tail-sweep","wing","wing-flap"]){const a=P.attacks.find(a=>a.id===id);for(let i=0;i<4;i++)assert.equal(P.comboPlacement(a,4,i,1).rotation,0);}

for(const [id,x,y,approach] of [["tail-sweep",.62,-.25,.67],["wing",.62,0,.64],["wing-flap",.65,-.19,.78]]){const a=P.attacks.find(a=>a.id===id),v=P.comboPlacement(a,1,0,1);assert.ok(Math.abs(v.targetX-x)<.001&&Math.abs(v.targetY-y)<.001&&Math.abs(v.approach-approach)<.001);}

assert.equal(P.attacks.filter(a=>a.category==='触手攻撃').length,13);

// Revised dash impacts use unit-centered transforms and representative contact anchors.
for(const id of ["dash-blunt-flash","dash-blunt-spiral"])for(const s of P.strengths)for(let count=1;count<=4;count++){
 const a=P.attacks.find(a=>a.id===id),r=P.build({attack:id,strength:s.id,count,hit:"flash"});
 for(let i=0;i<count;i++){const p=r.composition.parts[i],v=P.comboPlacement(a,count,i,s.scale),h=r.composition.parts[count+i];assert.equal(p.x,0);assert.equal(p.y,0);assert.ok(Math.abs(h.x-v.targetX)<.001&&Math.abs(h.y-v.targetY)<.001);assert.ok(v.targetX>v.originX);}
}
assert.ok(P.build({attack:"dash-blunt-flash"}).source.includes("vec2 a=vec2(-.42,-.42)"));
assert.ok(P.build({attack:"dash-blunt-spiral"}).source.includes("float cx=mix(.12,.76,g)"));
// All new slash parts are rooted at the unit center; hit anchors match the same transform.
for(const a of P.attacks.filter(a=>a.category==="斬撃"&&!P.brushRecipePlan({attack:a.id})))for(const strength of P.strengths)for(let count=1;count<=4;count++){
 const r=P.build({attack:a.id,count,strength:strength.id,hit:"flash"}),n=r.options.count;
 for(let i=0;i<n;i++){const p=r.composition.parts[i],v=P.comboPlacement(a,n,i,strength.scale),hit=r.composition.parts[n+i];assert.equal(p.x,0);assert.equal(p.y,0);assert.equal(p.endX,0);assert.equal(p.endY,0);const origin=a.id==="dash-slash-flash"?-.45:0,rad=p.rotation*Math.PI/180;assert.ok(Math.abs(v.originX-origin*p.scale*Math.cos(rad))<.001);assert.ok(Math.abs(v.originY-origin*p.scale*Math.sin(rad))<.001);assert.equal(p.partId,"attackfx-melee-slash-"+(a.id.startsWith("brush-")?"horizontal-samurai":a.id));assert.ok(Math.abs(hit.x-v.targetX)<.001&&Math.abs(hit.y-v.targetY)<.001);assert.ok(Math.abs(hit.start-p.start-a.duration*v.approach)<.002);}
 assert.ok(r.source.includes(a.id==="dash-slash-flash"?"length(p-vec2(origin,0.))":"length(p)"));
}

const rolling=P.build({attack:"dash-slash-spiral"}),triple=P.build({attack:"slash-front-spin-triple"}),flash=P.build({attack:"dash-slash-flash"});
assert.ok(rolling.source.includes("float cx=.22")&&rolling.source.includes("-TAU*2.*q"));
assert.ok(triple.source.includes("float cx=.46*move")&&triple.source.includes("-TAU*3.0*phase"));
assert.ok(!rolling.source.includes("float phase=p.x*25.")&&!triple.source.includes("float phase=p.x*25."));
assert.ok(flash.source.includes("float origin=-.45")&&flash.source.includes("float head=mix(origin,.96,travel)")&&flash.source.includes("step(origin,p.x)")&&flash.source.includes("length(p-vec2(origin,0.))"));

for(const id of ["charge","charge-heavy","dash-slash-spiral"]){const r=P.build({attack:id});assert.ok(r.source.includes("1.-smoothstep(.88,1.,q)"));}

// Optional authored depth planes leave the original preset unchanged.
for(const h of P.hits)for(const st of P.strengths)for(let count=1;count<=4;count++){
 const o={attack:"spin",hit:h.id,strength:st.id,count},full=P.build(o),back=P.build(o,"back"),front=P.build(o,"front");
 assert.equal(P.depthMode("spin"),"both");assert.equal(P.depthMode("thrust-ii"),"front");
 assert.equal(back.duration,full.duration);assert.equal(front.duration,full.duration);assert.equal(back.composition.parts.length,count);assert.deepEqual(back.composition.parts,front.composition.parts);
 assert.ok(back.source.includes("env*=(1.-step(0.,sin(ang)))"));assert.ok(front.source.includes("env*=step(0.,sin(ang))"));
 if(h.id!=="none"){const hit=P.build(o,"hit");assert.equal(hit.duration,full.duration);assert.equal(hit.composition.parts.length,count);}
}

// Keep the revised low sweep fuller without moving its contact point or altering the thrust.
const tailSweepDef=P.definitions.find(d=>d.id==="attackfx-tail-low-sweep");
assert.ok(tailSweepDef.body.includes("vec2(.62,.39)"));
assert.ok(tailSweepDef.body.includes("float w=.10+.275*pow"));
assert.ok(tailSweepDef.body.includes("vec2(.62,-.25)"));
assert.ok(P.build({attack:"tail-sweep",hit:"flash"}).source.includes("vec2(.62,.39)"));
assert.ok(!P.build({attack:"tail",hit:"flash"}).source.includes("vec2(.62,.39)"));

// Basic sword trails: three projections reuse the same swept-blade logic.
// A passed angle remains in place until the oldest portion is erased.
for(const [id,projection,start,end,peak] of [
 ["slash","vec2(0.910,0.780)","0.950","-0.580","0.600"],
 ["horizontal","vec2(0.950,0.430)","1.650","-0.220","0.580"],
 ["vertical","vec2(0.690,0.940)","1.400","-1.040","0.630"]
]){
 const body=P.definitions.find(d=>d.id==="attackfx-melee-slash-"+id).body;
 assert.ok(body.includes(projection));
 assert.ok(body.includes("float along=(ang-"+start+")/("+end+"-"+start+");"));
 assert.ok(body.includes("float head=smoothstep(.12,"+peak+",q);"));
 assert.ok(body.includes("float tail=head*.97*smoothstep(.70,1.,q);"));
 assert.ok(body.includes("float inside=radius-rr;"));
 assert.ok(body.includes("float face=smoothstep(-.006,.010,inside)"));
 assert.ok(P.build({attack:id,count:4,hit:"flash"}).source.includes(projection));
 const a=P.attacks.find(a=>a.id===id), v=P.comboPlacement(a,1,0,1);
 assert.equal(v.approach,Number(peak));
}

// Swept sword comparison: both styles use the same polygon renderer, with independently authored curves.
for(const id of ["horizontal-ggst","horizontal-samurai"]){
 const a=P.attacks.find(a=>a.id===id);
 assert.equal(a.category,"斬撃");
 const d=P.definitions.find(d=>d.id==="attackfx-melee-slash-"+id);
 for(const token of ["vec2 tip=","vec2 grip=","vec2 root=mix(tip,grip,","j<=24","mod(crossings,2.)","float signedD=","length(p)"])assert.ok(d.body.includes(token));
 const r=P.build({attack:id,hit:"flash",count:4});
 assert.deepEqual(P.fromId(r.id),r.options);
 assert.equal(r.composition.parts.length,8);
 assert.ok(r.source.includes("/* swept-trial-fit */"));
 assert.ok(r.source.includes("vec2 grip="));
 const v=P.comboPlacement(a,1,0,1);
 assert.ok(v.targetX>.58&&v.targetX<.62&&Math.abs(v.targetY)<.06);
 assert.ok(v.approach>0&&v.approach<(id==="horizontal-ggst"?.70:.56));
}
assert.ok(P.build({attack:"horizontal-ggst"}).source!==P.build({attack:"horizontal-samurai"}).source);

// Fit is independent of combo rotation; hits are placed at the blade contact.
for(const id of ["horizontal-ggst","horizontal-samurai"])for(const h of P.hits)for(const s of P.strengths)for(let count=1;count<=4;count++){
 const o={attack:id,hit:h.id,strength:s.id,count},r=P.build(o),limit=P.sweptTrialFitLimit(o);
 assert.ok(limit>0&&r.source.includes("min(uSize,"+limit.toFixed(3)+")"));
 for(let i=0;i<count;i++){
  const p=r.composition.parts[i],v=P.comboPlacement(P.attacks.find(a=>a.id===id),count,i,s.scale);
  assert.ok(.72*p.scale*limit<=.901);
  if(h.id!=="none"){
   const hit=r.composition.parts[count+i];
   assert.ok(Math.abs(hit.x-v.targetX)<.001&&Math.abs(hit.y-v.targetY)<.001);
   assert.ok(Math.abs(hit.start-p.start-P.attacks.find(a=>a.id===id).duration*v.approach)<.002);
   assert.ok(Math.abs(hit.scale-.29*s.scale)<.001);
  }
 }
}
assert.equal(P.sweptTrialFitLimit({attack:"horizontal"}),null);

// The approved horizontal brush remains the only component used by its five new derivatives.
for(const id of ["brush-vertical","brush-diagonal","brush-reverse","brush-fast","brush-combo"])for(const h of P.hits)for(const s of P.strengths)for(let count=1;count<=4;count++){
 const o={attack:id,hit:h.id,strength:s.id,count},r=P.build(o),limit=P.sweptTrialFitLimit(o),n=r.options.count;
 assert.deepEqual(P.fromId(r.id),r.options);
 assert.equal(n,id==="brush-combo"?Math.max(3,count):count);
 assert.ok(r.source.includes("/* swept-trial-fit */"));
 assert.ok(r.source.includes("min(uSize,"+limit.toFixed(3)+")"));
 for(let i=0;i<n;i++){
  const part=r.composition.parts[i],a=P.attacks.find(a=>a.id===id),v=P.comboPlacement(a,n,i,s.scale);
  assert.equal(part.partId,"attackfx-melee-slash-horizontal-samurai");
  assert.ok(.72*part.scale*limit<=.901);
  assert.equal(!!part.flipY,id==="brush-reverse"||id==="brush-combo"&&i%2===1);
  assert.ok(v.targetX>0);
  if(h.id!=="none"){
   const hit=r.composition.parts[n+i];
   assert.ok(Math.abs(hit.x-v.targetX)<.001&&Math.abs(hit.y-v.targetY)<.001);
   assert.ok(Math.abs(hit.start-part.start-a.duration*v.approach)<.002);
  }
 }
}
assert.equal(P.build({attack:"brush-combo"}).options.count,3);
assert.ok(P.build({attack:"brush-fast"}).duration<P.build({attack:"horizontal-samurai"}).duration);

// Retired slash trials are removed only from the new-work selector, not the ID resolver.
const keptSlashIds=["horizontal-samurai","brush-vertical","brush-diagonal","brush-reverse","brush-fast","brush-combo","dash-slash-flash","brush-heavy","brush-draw","brush-scoop","brush-turn","brush-spin-horizontal","brush-spin-vertical","brush-cross","brush-scissor","brush-dual","brush-return","brush-ranbu","brush-charge"];
const allSlash=P.attacks.filter(a=>a.category==="斬撃"),archivedSlash=allSlash.filter(a=>!keptSlashIds.includes(a.id));
assert.equal(allSlash.length,35);assert.equal(archivedSlash.length,16);
assert.deepEqual(P.pickerAttacks("斬撃").map(a=>a.id),keptSlashIds);
assert.deepEqual(P.selectableAttacks.filter(a=>a.category!=="斬撃"),P.allAttacks.filter(a=>a.category!=="斬撃"));
for(const a of archivedSlash){
 assert.ok(P.isArchivedAttack(a.id));
 assert.deepEqual(P.pickerAttacks("斬撃",a.id).map(a=>a.id),[...keptSlashIds,a.id]);
 assert.deepEqual(P.pickerAttacks("刺突Ⅱ",a.id),P.pickerAttacks("刺突Ⅱ"));
 for(const h of P.hits)for(const s of P.strengths)for(let count=1;count<=4;count++){
  const r=P.build({attack:a.id,hit:h.id,strength:s.id,count}),saved=JSON.parse(JSON.stringify({id:r.id,composition:r.composition}));
  assert.deepEqual(P.fromId(saved.id),r.options);
  assert.deepEqual(P.build(P.fromId(saved.id)).composition,saved.composition);
 }
}
const B=require("./magic-batch-export.js"),L=require("./physical-catalog-legacy.js"),V=require("./effect-preview-settings.js");
const scope={category:"physical",physical:P,physicalGroup:"斬撃",physicalAttack:"slash",physicalOptions:attack=>({attack,count:1,strength:"normal",hit:"none"}),buildPhysical:o=>P.build(o),physicalVersion:"current",legacy:L,previewSettings:V};
assert.deepEqual([...new Set(B.context(scope).list("list").map(r=>P.fromId(r.id).attack))],keptSlashIds);
assert.deepEqual(B.context(scope).list("item").map(r=>P.fromId(r.id).attack),["slash"]);
const rows=B.selectionCatalog({...scope,magicRecords:[],magicAttribute:"",utility:{categories:[]},auraType:"",wind:null}).rows;
const slashRows=rows.filter(r=>r.group==="physical:斬撃");
assert.deepEqual([...new Set(slashRows.map(r=>P.fromId(r.record.id).attack))],keptSlashIds);
assert.ok(slashRows.every(r=>!P.isArchivedAttack(P.fromId(r.record.id).attack)));

// New brush techniques reuse the approved component, with distinct timing, planes and placement.
for(const id of ["brush-heavy","brush-draw","brush-scoop","brush-turn","brush-spin-horizontal","brush-spin-vertical","brush-cross","brush-scissor","brush-dual","brush-return","brush-ranbu","brush-charge"])for(const h of P.hits)for(const s of P.strengths)for(let count=1;count<=4;count++){
 const o={attack:id,hit:h.id,strength:s.id,count},r=P.build(o),plan=P.brushRecipePlan(r.options),fit=P.sweptTrialFitLimit(r.options);
 const contacts=plan.filter(p=>p.contact),hitN=h.id==="none"?0:contacts.length;
 assert.deepEqual(P.fromId(r.id),r.options);
 assert.equal(r.composition.parts.length,plan.length+hitN);
 assert.ok(r.source.includes("/* swept-trial-fit */")&&r.source.includes("uColor")&&r.source.includes("uCore"));
 assert.ok(r.duration<=5&&r.source.length<=100000&&r.composition.parts.length<=32);
 for(let i=0;i<plan.length;i++){
  const p=r.composition.parts[i];assert.equal(p.partId,"attackfx-melee-slash-horizontal-samurai");
  assert.equal(!!p.flipY,plan[i].flipY);
  assert.ok((Math.hypot(p.x,p.y)+.72*p.scale)*fit<=.901);
 }
 for(let i=0;i<hitN;i++){const p=contacts[i],v=r.composition.parts[plan.length+i];assert.ok(Math.abs(v.start-p.contactTime)<.001&&Math.abs(v.x-p.targetX)<.001&&Math.abs(v.y-p.targetY)<.001);assert.ok(p.targetX>0);}
 if(P.depthMode(id)==="both")for(const side of ["back","front",...(hitN?["hit"]:[])]){
  const split=P.build(o,side);assert.equal(split.duration,r.duration);assert.deepEqual(split.composition.parts,r.composition.parts.filter((p,i)=>i<plan.length?plan[i].plane===side:side==="hit"));
 }
}
assert.equal(P.brushRecipePlan({attack:"brush-charge"})[0].start,.36);
assert.equal(P.brushRecipePlan({attack:"brush-dual"})[1].start,.025);
assert.equal(P.brushRecipePlan({attack:"brush-ranbu"}).length,4);
assert.ok(P.brushRecipePlan({attack:"brush-return"})[1].start>P.brushRecipePlan({attack:"brush-dual"})[1].start);

// Removed first-generation attacks must stay out of both catalogs and batch exports.
const view=require("./effect-view-state.js"),audio=require("./effect-audio-defaults.js");
for(const id of ["thrust","pierce","thrust-quick","thrust-heavy","thrust-drill","thrust-multi","thrust-drill-multi","dash-thrust-flash","dash-thrust-spiral"]){
 const previous="physical-v1_"+id+"_flash_heavy_3";
 for(const catalog of [P,L]){
  assert.ok(!catalog.attacks.some(a=>a.id===id||a.category==="刺突"));
  assert.ok(!catalog.definitions.some(d=>d.id==="attackfx-"+id||d.id==="attackfx-melee-thrust-"+id));
  assert.equal(catalog.fromId(previous),null);
 }
 assert.equal(audio.attackSounds[id],undefined);
 assert.deepEqual(P.pickerAttacks("刺突",id),[]);
 const restored=view.normalize({shaderPhysical:previous,shaderLoaded:previous});
 assert.equal(restored.shaderLoaded,restored.shaderPhysical);
 assert.deepEqual(P.fromId(restored.shaderPhysical),{attack:"thrust-ii",hit:"flash",strength:"heavy",count:3});
}
for(const id of ["thrust-ii","thrust-ii-fan","tentacle-thrust","slime-tentacle-thrust","shot-pierce"]){
 const value=P.idFor({attack:id});
 assert.equal(view.normalize({shaderPhysical:value}).shaderPhysical,value);
}
assert.ok(!rows.some(r=>r.group==="physical:刺突"));
// Thrust II retains its original recipes and saved trial IDs.
const thrustIIIds=["thrust-ii","thrust-ii-fan","thrust-ii-converge","thrust-ii-dual","thrust-ii-cross","thrust-ii-flurry","thrust-ii-wave","thrust-ii-slice","thrust-ii-rise","thrust-ii-dive","thrust-ii-compress","thrust-ii-burst","thrust-ii-charge"];
assert.deepEqual([...new Set(rows.filter(r=>r.group==="physical:刺突Ⅱ").map(r=>P.fromId(r.record.id).attack))],thrustIIIds);
const thrustTrialIds=["thrust-ii-trial-brush","thrust-ii-trial-blade","thrust-ii-trial-air","thrust-ii-trial-needle","thrust-ii-trial-ribbon","thrust-ii-trial-wedge","thrust-ii-trial-shards","thrust-ii-trial-pulse"];
assert.deepEqual(P.pickerAttacks("刺突Ⅱ").map(a=>a.id).filter(id=>!thrustTrialIds.includes(id)),thrustIIIds);
assert.deepEqual(P.pickerAttacks("刺突Ⅱ").map(a=>a.id),thrustIIIds);
for(const id of thrustTrialIds)assert.ok(P.pickerAttacks("刺突Ⅱ",id).some(a=>a.id===id));
for(const id of thrustIIIds.concat(thrustTrialIds))for(const h of P.hits)for(const s of P.strengths)for(let count=1;count<=4;count++){
 const o={attack:id,hit:h.id,strength:s.id,count},r=P.build(o),plan=P.thrustRecipePlan(o),contacts=plan.filter(p=>p.contact),fit=P.sweptTrialFitLimit(o);
 assert.deepEqual(P.fromId(r.id),r.options);assert.equal(contacts.length,r.options.count);
 assert.equal(r.composition.parts.length,plan.length+(h.id==="none"?0:contacts.length));
 assert.ok(r.source.includes("/* swept-trial-fit */")&&r.duration<=5&&r.source.length<=100000);
 for(let i=0;i<plan.length;i++){const p=plan[i],v=r.composition.parts[i];assert.equal(v.partId,p.partId);assert.ok(Math.abs(v.start-p.start)<.001&&Math.abs(v.end-p.end)<.001);if(p.partId.startsWith("attackfx-melee-thrust-ii")){assert.ok(p.targetX>p.originX);assert.ok(P.thrustIIVisualBound(p)*fit<=.901);}}
 if(h.id!=="none")for(let i=0;i<contacts.length;i++){const p=contacts[i],v=r.composition.parts[plan.length+i];assert.ok(Math.abs(v.start-p.contactTime)<.001&&Math.abs(v.x-p.targetX)<.001&&Math.abs(v.y-p.targetY)<.001);}
}
assert.equal(P.thrustRecipePlan({attack:"thrust-ii-fan"}).length,3);
assert.equal(P.thrustRecipePlan({attack:"thrust-ii-flurry"}).length,4);
assert.ok(P.thrustRecipePlan({attack:"thrust-ii-converge"}).every(p=>Math.abs(p.targetX-.78)<.001&&Math.abs(p.targetY)<.001));
assert.equal(P.thrustRecipePlan({attack:"thrust-ii-charge"}).find(p=>p.contact).start,.36);
assert.equal(P.thrustRecipePlan({attack:"thrust-ii-slice"}).filter(p=>p.partId==="attackfx-melee-slash-horizontal-samurai").length,1);

assert.ok(P.thrustRecipePlan({attack:"thrust-ii"})[0].originX<=-.9);
assert.ok(P.thrustRecipePlan({attack:"thrust-ii"})[0].targetX>=.9);

for(const id of thrustTrialIds){const r=P.build({attack:id,hit:"none",count:1});assert.equal(r.composition.parts[0].partId,"attackfx-melee-"+id);}

for(const id of thrustIIIds)for(const style of P.thrustStyles){const r=P.build({attack:id,thrustStyle:style.id,hit:"none"});assert.deepEqual(P.fromId(r.id),r.options);assert.ok(r.composition.parts.some(p=>p.partId===(style.id==="base"?"attackfx-melee-thrust-ii-trial-rebuild-standard":"attackfx-melee-thrust-ii-trial-"+style.id)));}

// New independent thrust motion trials; old style IDs remain valid.
for(const [style,peak] of [["sweep-new",0.2],["flash-new",0.2],["compress-new",0.43],["pressure-new",0.32],["fracture-new",0.2],["follow-new",0.26]]){for(const hit of P.hits)for(const strength of P.strengths)for(let count=1;count<=4;count++){const o={attack:"thrust-ii",thrustStyle:style,hit:hit.id,strength:strength.id,count};const result=P.build(o);assert.deepEqual(P.fromId(result.id),result.options);for(const part of P.thrustRecipePlan(o).filter(p=>p.contact))assert.ok(Math.abs(part.contactTime-part.start-(part.end-part.start)*peak)<1e-8);}}

assert.deepEqual(P.thrustStyles.map(s=>s.id),["base","rebuild-sweep","rebuild-dual","rebuild-gather","rebuild-break","split-wake","spiral-lunge","profile"]);
for(const id of thrustIIIds)for(const [style,peak] of [["base",0.42],["rebuild-sweep",0.46],["rebuild-dual",0.36],["rebuild-gather",0.58],["rebuild-break",0.4]])for(const hit of P.hits)for(const strength of P.strengths)for(let count=1;count<=4;count++){const o={attack:id,thrustStyle:style,hit:hit.id,strength:strength.id,count};const result=P.build(o);assert.deepEqual(P.fromId(result.id),result.options);assert.ok(result.source.includes(style==="base"?"analytic symmetric half-planes":"crossings"));assert.ok(result.source.length<=100000);for(const part of P.thrustRecipePlan(o).filter(p=>p.contact))assert.ok(Math.abs(part.contactTime-part.start-(part.end-part.start)*peak)<1e-8);}

// The library and all thrust recipes share each wake definition.
for(const wake of ["split-wake","spiral-lunge","profile"]){
 const id="attackfx-melee-thrust-ii-trial-"+wake,components=require("./effect-components.js");
 const d=components.get(id,1),view=require("./effect-view-state.js");
 assert.equal(components.definitions().filter(x=>x.id===id).length,1);
 const c=components.create(d.duration,"SIDE");c.parts=[components.instance(id,"wake")];
 assert.ok(components.compile(c).source.includes(d.body));
 for(const attack of thrustIIIds){
  const o={attack,thrustStyle:wake,hit:"flash"},r=P.build(o);
  for(const style of P.thrustStyles){
   const saved=P.idFor({...o,thrustStyle:style.id});
   const restored=view.normalize({shaderPhysical:saved,shaderLoaded:saved});
   assert.equal(restored.shaderPhysical,saved);assert.equal(restored.shaderLoaded,saved);
  }
  assert.ok(r.source.includes(d.body));
  const contacts=P.thrustRecipePlan(o).filter(p=>p.contact);
  const hits=r.composition.parts.filter(p=>p.partId==="hit-flash");
  assert.equal(hits.length,contacts.length);
  contacts.forEach((p,i)=>assert.ok(Math.abs(hits[i].start-(p.start+.36*(p.end-p.start)))<.001));
 }
}

// Standard thrust must use exact straight half-planes, not oscillating or sampled outlines.
{const part=P.definitions.find(d=>d.id==="attackfx-melee-thrust-ii-trial-rebuild-standard");assert.ok(part.body.includes("y=abs(p.y)"));assert.ok(part.body.includes("float sd=max(d0,d1)"));assert.ok(!/\b(?:sin|cos|hash|fb|seg)\s*\(|\bfor\s*\(/.test(part.body));}

// No separate center stripe in the standard straight thrust.
{const part=P.definitions.find(d=>d.id==="attackfx-melee-thrust-ii-trial-rebuild-standard");assert.ok(!part.body.includes("spine"));assert.ok(part.body.includes("float light=sat(.12+rim*.72)"));assert.ok(part.body.includes("float alpha=sat(face*.69+rim*.32)*life*e"));}

// Blunt attack body does not bake in contact VFX; only selected hit adds a hit part.
for(const a of P.attacks.filter(a=>a.category==="打撃"))for(const strength of P.strengths)for(let count=1;count<=4;count++){const o={attack:a.id,strength:strength.id,count};const no=P.build({...o,hit:"none"});assert.equal(no.composition.parts.length,count);assert.ok(no.composition.parts.every(p=>!p.partId.startsWith("hit-")&&!p.partId.startsWith("attackfx-hit-")&&p.partId!=="attackfx-ground-crater"));for(const hit of P.hits.filter(h=>h.id!=="none")){const yes=P.build({...o,hit:hit.id});assert.equal(yes.composition.parts.filter(p=>p.partId===(["heavy-impact","piercing-impact","spatial-hit","spatial-smash","spatial-pierce","spatial-pop","spatial-flare","spatial-star","spatial-blunt","spatial-crush","spatial-rift","spatial-stab","spatial-hole","spatial-grand","spatial-layer"].includes(hit.id)?"attackfx-hit-":"hit-")+hit.id).length,count);assert.deepEqual(yes.composition.parts.slice(0,count),no.composition.parts);}}
for(const id of ["melee-blunt-center","melee-blunt-scoop","melee-blunt-spiral-flight",...P.attacks.filter(a=>a.category==="打撃"&&a.part.startsWith("impact-")).map(a=>a.part)]){const body=P.definitions.find(d=>d.id==="attackfx-"+id).body;assert.ok(!/\b(?:burst|sparks?|ring|smoke|flash)\b/.test(body),id);}

// New spatial hits have independent IDs and use existing hit-only/composition paths.
for(const id of ["spatial-hit","spatial-smash","spatial-pierce"]){const single=P.build({attack:"hit-only",hit:id});assert.equal(single.composition.parts[0].partId,"attackfx-hit-"+id);assert.ok(single.source.includes("perspective projected sphere directions"));assert.deepEqual(P.fromId(single.id),single.options);}

// Spatial hit expansion preserves hit-only and independent hit selection.
for(const id of ["spatial-pop","spatial-flare","spatial-star","spatial-blunt","spatial-crush","spatial-rift","spatial-stab","spatial-hole","spatial-grand","spatial-layer"]){const single=P.build({attack:"hit-only",hit:id});assert.equal(single.composition.parts[0].partId,"attackfx-hit-"+id);assert.ok(single.source.includes("depth-projected fragments"));assert.deepEqual(P.fromId(single.id),single.options);}
