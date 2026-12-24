const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const P=require("./effect-preview-settings.js"),read=n=>fs.readFileSync(path.join(__dirname,n),"utf8");
const catalog={attacks:[{id:"slash",category:"斬撃"},{id:"shock",category:"打撃"},{id:"wing-flap",category:"特殊攻撃"},{id:"arrow",category:"射撃"},{id:"claw",category:"特殊攻撃"},{id:"tentacle-field",category:"触手攻撃"},{id:"tentacle-thrust",category:"触手攻撃"}],build:()=>1},legacy={build:()=>2};
for(const id of ["slash","claw","tentacle-thrust"])assert.equal(P.build(catalog,legacy,{attack:id},"legacy"),2);
for(const id of ["shock","wing-flap","arrow","tentacle-field","breath-fire"])assert.equal(P.build(catalog,legacy,{attack:id},"legacy"),1);
assert.equal(P.build(catalog,legacy,{attack:"slash"},"current"),1);
const h=read("index.html"),s=read("shader-studio.js"),l=read("effect-layout.js");
const ids=[...h.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);assert.equal(ids.length,new Set(ids).size);
const left=h.slice(h.indexOf('id="previewContextControls"'),h.indexOf('id="canvasStage"'));
for(const id of ["physicalUnitPreviewPanel","auraUnitPanel","externalRangeToggle"])assert.ok(left.includes('id="'+id+'"'));
assert.ok(h.includes('data-settings-tab="preview"'));assert.ok(h.includes('data-settings-pane="preview"'));assert.doesNotMatch(h,/effectSettingsDialog/);assert.doesNotMatch(h,/physicalVersion|physical-catalog-legacy/);assert.match(s,/physicalBuild=o=>physical\.build\(o\)/);assert.ok(l.includes("EffectPreviewSettings.setup()"));
const current=require("./physical-catalog.js"),old=require("./physical-catalog-legacy.js");
for(const id of ["slash","blunt"]){const input={attack:id,hit:"flash"};assert.notEqual(current.build(input).source,old.build(input).source);assert.equal(current.build(input).id,old.build(input).id);}
// The old snapshot has no Thrust II. Verify the actual version switch for every attack.
for(const a of current.attacks){
 const input={attack:a.id,count:4,hit:"flash"};
 const hasLegacy=old.attacks.some(b=>b.id===a.id);
 const useLegacy=P.isMelee(a)&&hasLegacy;
 if(hasLegacy&&a.category!=="斬撃"){
  const revised=a.category==="打撃"||["fang","tail-sweep","charge","charge-heavy"].includes(a.id);
  assert.equal(current.build(input).source!==old.build(input).source,revised,a.id);
 }
 const expected=(useLegacy?old:current).build(input);
 assert.equal(P.build(current,old,input,"legacy").source,expected.source,a.id);
 if(a.category==="刺突Ⅱ")assert.equal(useLegacy,false);
}
console.log("preview settings and legacy snapshot checks passed");

assert.equal(P.build(current,old,{attack:"slash-front-spin-triple"},"legacy").id,"physical-v1_slash-front-spin-triple_none_normal_1");
