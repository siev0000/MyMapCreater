global.LightningEffects=require("./lightning-presets");
const assert=require("node:assert/strict"),S=require("./shader-studio.js"),A=require("./utility-aura.js");
for(const r of A.records){const l=S.layer({name:r.name,code:r.source}),c=S.presetDefaults(r);assert.equal(c.size,150);assert.equal(S.presetHasEdits([l],[l],c,r),false);assert.equal(S.presetHasEdits([l],[l],{...c,size:149},r),true);assert.equal(S.presetHasEdits([{...l,opacity:50}],[l],c,r),true);assert.equal(S.presetHasEdits([l],[l],{...c,fps:24,width:512},r),false);}
assert.equal(S.presetDefaults({id:"magic-cs-454-sustain"}).size,88);
console.log("preset edit guard regression passed");

global.EffectComponents=require("./effect-components");
const W=global.WeaponShapes=require("./weapon-shapes"),P=require("./physical-catalog");
const sword=require("./weapon-shapes.json").shapes.find(s=>s.type==="sword");
for(const attack of ["slash","blunt-hammer","thrust-ii"]){
 const r=P.build({attack,count:2,hit:"flash"}),c=S.presetDefaults(r);
 const base=S.layer({name:r.name,code:r.source}),l=W.apply(sword,base,S.layer);
 const carried=W.fromValues(W.typeOf(l),sword.name,l.values);
 assert.equal(S.presetHasEdits([l],[base],c,r,carried),false,attack);
 assert.equal(S.presetHasEdits([l],[base],c,r),true);
 assert.equal(S.presetHasEdits([l,l],[base],c,r,carried),true);
 assert.equal(S.presetHasEdits([{...l,x:7}],[base],c,r,carried),true);
 assert.equal(S.presetHasEdits([{...l,code:l.code+"\n// edit"}],[base],c,r,carried),true);
 assert.equal(S.presetHasEdits([l],[base],{...c,color:"#111111"},r,carried),true);
}
console.log("weapon carry-over and destructive change guards passed");
