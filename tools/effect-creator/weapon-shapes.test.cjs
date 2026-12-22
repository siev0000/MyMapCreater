"use strict";
const assert=require("node:assert/strict");
global.LightningEffects=require("./lightning-presets");
global.EffectComponents=require("./effect-components");
const W=require("./weapon-shapes.js"),S=require("./shader-studio");
const source=require("./weapon-shapes.json"),shapes=W.validate(source);
assert.deepEqual(shapes,source.shapes);
const sword=shapes.find(s=>s.type==="sword"),hammer=shapes.find(s=>s.type==="hammer");
const original={...W.apply(sword,null,S.layer),x:23,rotation:-40,start:.12,end:.6,scale:120,opacity:77};
for(const shape of shapes){
 const next=W.apply(shape,original,S.layer);
 assert.equal(W.typeOf(next),shape.type);
 for(const key of ["x","rotation","start","end","scale","opacity"])assert.equal(next[key],original[key]);
 const restored=S.normalize(JSON.parse(JSON.stringify([next])))[0];
 assert.deepEqual(W.fromValues(shape.type,shape.name,restored.values),shape);
 assert.deepEqual(W.fromValues("sword",sword.name,original.values),sword);
}
for(const bad of [[sword,sword],[{...hammer,radius:99}],[{...sword,type:"other"}]])assert.throws(()=>W.validate({version:1,shapes:bad}));
global.localStorage={getItem(k){return this[k]},setItem(k,v){this[k]=v}};
global.document={dispatchEvent(){}};
global.CustomEvent=class{};
W.saveLocal("sword",sword.name,original.values);
assert.deepEqual(W.localShapes(),[sword]);
console.log("weapon shapes: layer replacement, independent values, storage and JSON passed");

const P=require("./physical-catalog");
const attack=P.build({attack:"thrust-ii",count:3,hit:"flash",thrustStyle:"profile"});
let stroke=S.layer({code:attack.source});
const pointed=shapes.find(s=>s.type==="thrust");
for(const shape of [...shapes,pointed]){
 const standalone=W.apply(shape,null,S.layer);
 assert.ok(!EffectComponents.hasThrustMotion(standalone.code));
 stroke=W.apply(shape,stroke,S.layer);
 assert.equal(W.typeOf(stroke),shape.type);
 assert.ok(EffectComponents.hasThrustMotion(stroke.code));
 assert.ok(stroke.code.includes("smoothstep(.035,.36,q)"));
 assert.deepEqual(W.fromValues(shape.type,shape.name,stroke.values),shape);
}
assert.equal(stroke.code,attack.source);
console.log("static shapes and triple thrust round trip passed");

const outlines=require("./weapon-outlines.js"),editor=require("./thrust-profile.js");
for(const name of "短剣 剣 長剣 槍 斧 棍棒 ハンマー 戦槌 杖 刀 斧槍 三叉槍 戦斧 鞭 拳刃 片刃剣".split(" ")){
 assert.ok(shapes.some(s=>s.name===name),name);
}
assert.equal(shapes.find(s=>s.name==="戦槌").type,"warhammer");
assert.equal(outlines.shapes.whip.control,"振幅");
assert.equal(outlines.shapes.katana.control,"反り");
for(const d of Object.values(outlines.shapes)){
 if(d.retired){
  assert.ok(!shapes.some(s=>s.type===d.type));
  assert.ok(!EffectComponents.definitions().some(p=>p.id===d.id));
  assert.equal(EffectComponents.get(d.id).name,d.title);
  continue;
 }
 const shape=shapes.find(s=>s.type===d.type),params=EffectComponents.get(d.id).params;
 for(const strip of d.strips)strip.forEach(([x,lo,hi],i)=>{
  assert.ok(x>=-1&&x<=1&&lo<=hi&&lo>=-1&&hi<=1,d.title);
  if(i)assert.ok(x>strip[i-1][0],d.title);
 });
 const g=outlines.geometry(d,shape,320,148);
 assert.ok(!/NaN|Infinity/.test(g.path));
 for(const [x,y] of Object.values(g.points))assert.ok(x>=22&&x<=298&&y>=22&&y<=126);
 const moved=editor.move(shape,g,"curve",5,5,params);
 assert.ok(moved.bend>shape.bend);
 assert.notEqual(outlines.geometry(d,moved,320,148).path,g.path);
}
console.log("weapon roster and mobile contour controls passed");

for(const duration of [.34,1,2.8]){
 let sampled;
 W.renderStill({render(t){sampled=t}},duration);
 assert.equal(sampled,duration/2);
}
console.log("still previews sample inside the visible interval");

 // Reload the library module with the browser store intact, as on a page reload.
const customSword={...sword,reach:.71,radius:.115};
const alt={...customSword,name:"試作剣",peakAt:.32};
global.confirm=()=>true;
W.saveLocal("sword",customSword.name,W.uniforms(customSword));
W.saveLocal("sword",alt.name,W.uniforms(alt));
delete require.cache[require.resolve("./weapon-shapes.js")];
const reloaded=require("./weapon-shapes.js");
const restoredList=reloaded.library("",shapes);
assert.equal(restoredList.length,shapes.length+1);
const savedSword=restoredList.find(d=>d.name===sword.name);
assert.ok(savedSword.localShape);
assert.equal(savedSword.weaponParams.reach,.71);
assert.equal(savedSword.weaponParams.radius,.115);
assert.equal(restoredList.find(d=>d.lastSaved).name,alt.name);
assert.equal(reloaded.library("試作",shapes)[0].weaponParams.peakAt,.32);
assert.equal(shapes.find(s=>s.name===sword.name).reach,sword.reach);
global.confirm=()=>false;
assert.equal(reloaded.saveLocal("sword",alt.name,W.uniforms(sword)),false);
assert.equal(reloaded.library("試作",shapes)[0].weaponParams.peakAt,.32);
console.log("same-name override, named copy, search and reload passed");

const spear=shapes.find(s=>s.type==="spear");
const draft=EffectComponents.instance("weapon-spear-profile","preview");
draft.displayName="細槍";
draft.params.bend=.26;
assert.deepEqual(W.fromPart(draft),{...spear,name:"細槍",bend:.26});
assert.equal(spear.radius,.052);
assert.ok(Math.abs(spear.bend*.05-.017)<1e-8);
assert.ok(Math.abs((1-spear.peakAt)*1.8-.36)<1e-8);
assert.ok(EffectComponents.get("weapon-spear-profile").body.includes(outlines.spearSurface));
for(const {id} of P.thrustStyles){
 const preset=P.build({attack:"thrust-ii",thrustStyle:id,count:3,hit:"flash"});
 const original=S.layer({code:preset.source,name:preset.name});
 const applied=W.apply(spear,original,S.layer);
 assert.equal(W.typeOf(applied),"spear",id);
 assert.ok(applied.code.includes(outlines.spearSurface));
 const main=code=>code.slice(code.indexOf("void main()")).replaceAll("uWspear_","uThrust_");
 assert.equal(main(applied.code),main(original.code),id);
 if(id==="spiral-lunge")assert.ok(applied.code.includes("float front=smoothstep(.3,.7,depth)"));
 const changed=W.apply(hammer,applied,S.layer);
 assert.equal(W.typeOf(changed),"hammer");
 const [restored]=S.normalize(JSON.parse(JSON.stringify([changed])));
 assert.equal(W.apply(spear,restored,S.layer).code,applied.code);
}
console.log("spear dimensions, thrust styles, repeated hits and shape swaps passed");

for(const a of P.attacks.filter(a=>["斬撃","打撃"].includes(a.category))){
 const r=P.build({attack:a.id,count:2,hit:"flash"});
 const base=S.layer({name:r.name,code:r.source});
 assert.equal(EffectComponents.weaponMotion(base.code),a.category,a.id);
 const equipped=W.apply(sword,base,S.layer);
 const swapped=W.apply(hammer,equipped,S.layer);
 assert.equal((swapped.code.match(/vec4 swingWeapon\(/g)||[]).length,1,a.id);
 assert.ok(swapped.code.includes("swingInk=swingWeapon(")||swapped.code.includes("swingInk=over("),a.id);
 const main=code=>code.slice(code.indexOf("void main()"));
 assert.equal(main(swapped.code),main(base.code),a.id);
 assert.equal(W.apply(sword,swapped,S.layer).code,equipped.code,a.id);
}
console.log("slash and blunt shape swaps preserve timing, transforms and hit calls");
