const assert=require("node:assert/strict"),S=require("./shader-studio.js"),A=require("./utility-aura.js");
for(const r of A.records){const l=S.layer({name:r.name,code:r.source}),c=S.presetDefaults(r);assert.equal(c.size,150);assert.equal(S.presetHasEdits([l],[l],c,r),false);assert.equal(S.presetHasEdits([l],[l],{...c,size:149},r),true);assert.equal(S.presetHasEdits([{...l,opacity:50}],[l],c,r),true);assert.equal(S.presetHasEdits([l],[l],{...c,fps:24,width:512},r),false);}
assert.equal(S.presetDefaults({id:"magic-cs-454-sustain"}).size,88);
console.log("preset edit guard regression passed");
