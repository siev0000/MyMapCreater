"use strict";
const assert=require("node:assert/strict");
global.LightningEffects=require("./lightning-presets");
const S=require("./shader-studio"),C=require("./effect-components"),P=require("./physical-catalog");
global.EffectComponents=C;
const T=require("./thrust-profile"),M=require("./external-model");
const id="attackfx-melee-thrust-ii-trial-profile",params=C.get(id).params;
const defaults=T.profile(null,params);
const c=C.create(.34,"SIDE");
c.parts=[C.instance(id,"tip")];
const plain=C.compile(c),layer=C.compile(c,{editableThrust:true});
assert.ok(!T.valid(S.layer({code:plain.source}).values));
assert.deepEqual(T.profile(S.layer({code:layer.source}).values,params),defaults);
for(const [w,h] of [[280,148],[360,210],[720,480]]){
 const g=T.geometry(defaults,w,h);
 const thin=T.move(defaults,g,"width",30,6,params);
 assert.ok(thin.radius<defaults.radius&&thin.peakAt>defaults.peakAt);
 const short=T.move(defaults,g,"tip",-30,0,params);
 assert.ok(Math.abs(T.geometry(short,w,h).tip-g.tip+30)<.001);
 assert.equal(T.move(defaults,g,"curve",0,20,params).bend,defaults.bend+.5);
 for(const dir of [-1,1]){
  let s=defaults;
  for(const point of ["tip","width","curve"])s=T.move(s,T.geometry(s,w,h),point,10000*dir,-10000*dir,params);
  for(const p of params)assert.ok(s[p.id]>=p.min&&s[p.id]<=p.max);
  const a=T.geometry(s,w,h);
  assert.ok(a.left<a.peak&&a.peak<a.tip&&a.tip<=w-22&&a.mid>a.r);
  assert.ok(!a.path.includes("NaN"));
 }
}
const custom={reach:.8,peakAt:.45,radius:.125,bend:.6};
const options={attack:"thrust-ii",count:3,hit:"flash",thrustStyle:"profile"};
const r=P.build(options);
for(const key of Object.keys(custom))assert.equal(r.source.split("uniform float uThrust_"+key+";").length,2);
const shaderLayers=[S.layer({code:r.source,values:T.values(custom)})];
const project=M.normalize(JSON.parse(JSON.stringify({engine:"shader",shaderLayers,shaderPresetId:r.id})));
assert.deepEqual(T.profile(S.normalize(project.shaderLayers)[0].values,params),custom);
assert.equal(P.fromId(project.shaderPresetId).thrustStyle,"profile");
assert.equal(P.thrustRecipePlan({...options,count:1})[0].targetX,.9);
const targets=style=>P.thrustRecipePlan({...options,thrustStyle:style}).map(p=>[p.targetX,p.targetY,p.contactTime]);
assert.deepEqual(targets("profile"),targets("spiral-lunge"));
console.log("profile geometry, touch limits and shader JSON passed");

for(const hammer of [false,true]){
 const id=hammer?"weapon-hammer-profile":"weapon-sword-profile",prefix=C.profilePrefixes[id];
 const parts=C.create(1,"SIDE"),part=C.instance(id,"weapon",0,1);
 parts.parts=[part];
 const code=C.compile(parts,{editableThrust:true}).source,params=C.get(id).params;
 const values=S.layer({code}).values;
 for(const p of params){
  assert.equal(values[prefix+p.id],p.default);
  assert.equal(T.label(prefix+p.id),p.name);
 }
 for(const [w,h] of [[320,148],[700,360]]){
  const g=T.weaponGeometry(part.params,w,h,hammer);
  assert.ok(!/NaN|Infinity/.test(g.path));
  for(const [x,y] of Object.values(g.points))assert.ok(x>=22&&x<=w-22&&y>=22&&y<=h-22);
  const changed=T.move(part.params,g,"width",5,-5,params);
  assert.ok(changed.radius>part.params.radius&&changed.peakAt>part.params.peakAt);
  assert.ok(T.move(part.params,g,"curve",-5,0,params).bend>part.params.bend);
  assert.ok(T.move(part.params,g,"tip",-5,0,params).reach<part.params.reach);
 }
 values[prefix+"bend"]=.4;
 const project=M.normalize(JSON.parse(JSON.stringify({engine:"shader",shaderLayers:[S.layer({code,values})]})));
 assert.equal(S.normalize(project.shaderLayers)[0].values[prefix+"bend"],.4);
}
console.log("sword and hammer geometry, controls and JSON passed");
