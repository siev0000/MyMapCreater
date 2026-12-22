"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const read=f=>fs.readFileSync(path.join(__dirname,f),"utf8");
const main=read("index.html"),studio=read("component-studio.html"),controller=read("component-studio.js"),unified=read("effect-unified.js");
assert.match(main,/id="effectModeParts"/);
assert.match(main,/id="effectPartsWorkspace"/);
assert.match(main,/id="effectMainWorkspace"/);
assert.match(main,/spell-assignments\.js[\s\S]*component-studio\.js[\s\S]*effect-unified\.js/);
assert.match(studio,/location\.replace\("index\.html\?mode=parts"\)/);
assert.doesNotMatch(studio+unified,/standalone=1|旧画面を開く|get\("standalone"\)/);
assert.match(studio,/data-studio-tab="library"/);
assert.match(controller,/function setup\(root=document/);
assert.doesNotMatch(controller,/document\.querySelectorAll\(/);
assert.match(controller,/CSMagicReference\.render\(magicId,"magic",root\)/);
assert.match(controller,/if\(active&&!busy&&playing&&renderer\)/);
assert.match(studio,/id="libraryLayerAdd"/);
assert.match(main,/effect-unified\.js[\s\S]*effect-editor\.js/);
assert.match(unified,/host\.attachShadow/);
assert.doesNotMatch(unified,/createElement\("iframe"\)/);
assert.match(unified,/initialTab:"library",active:false/);
assert.doesNotMatch(unified,/main\.hidden\s*=/);
assert.doesNotMatch(main,/id="effectModeMain"/);
assert.match(main,/<main[^>]*id="effectMainWorkspace"[\s\S]*id="effectSettings"[\s\S]*id="effectPartsWorkspace"[^>]*><\/section><\/div><\/main>/);
assert.match(unified,/controller\.setActive\(useParts\)/);
assert.match(controller,/canvas===\$\("preview"\)\)canvas=shared\.canvas/);
assert.match(unified,/controller\.canSwitch\(\)/);
assert.match(unified,/effect-tab-change/);
assert.match(read("effect-editor.js"),/document\.body\.dataset\.previewOwner==="parts"/);
for(const file of ["component-studio.js","effect-unified.js","effect-editor.js","cs-magic-reference.js"])new Function(read(file));

// Compiled parts use the normal layer renderer and remain editable after JSON import.
global.LightningEffects=require("./lightning-presets.js");
const S=require("./shader-studio.js"),C=require("./effect-components.js"),M=require("./external-model.js");
const c=C.create(.5,"SIDE");c.name="衝撃波";c.parts=[C.instance("shockwave","preview",0,.5)];
const compiled=C.compile(c);
const magic=S.records[0],physical=require("./physical-catalog.js").build({attack:"thrust-ii",hit:"none"});
const ghost=require("./utility-undead.js").get("utility-undead-wraith-v1");
for(const base of [S.preset(magic),S.layer({code:physical.source}),S.layer({code:ghost.source})]){
 assert.ok(base.code.length);
 const layers=S.withPart([base],compiled,2);
 assert.equal(layers[1].end,.25);
 const moved=S.retimeLayer({...layers[1],x:-12,y:23},"start",.75,2);
 assert.equal(moved.end,.625);
 layers[1]=S.retimeLayer(moved,"end",1.5,2);
 const saved=M.normalize(JSON.parse(JSON.stringify({engine:"shader",shaderLayers:layers,duration:2})));
 const [original,added]=S.normalize(saved.shaderLayers);
 assert.deepEqual(original,base);assert.equal(added.code,compiled.source);
 assert.deepEqual([added.x,added.y,added.start,added.end],[-12,23,.375,.75]);
}
assert.equal(S.withPart([],compiled,1,"default")[0].code,"default");
assert.throws(()=>S.withPart(Array(6).fill({}),compiled,1),/6/);
console.log("composed effect layer round trips passed");

const {keepWeaponSelection}=require("./effect-unified.js");
const libraryTab={dataset:{studioTab:"library"}};
const otherTab={dataset:{studioTab:"timeline"},getAttribute:()=>"false"};
for(const type of ["pointerdown","focusin","click","input","change"]){
 for(const id of ["studio-scroll","effectPartsWorkspace","libraryShapeEdit","library","category","libraryLayerAdd"]){
  assert.ok(keepWeaponSelection([{id}],type),id+" "+type);
 }
 assert.ok(keepWeaponSelection([libraryTab],type));
}
assert.ok(keepWeaponSelection([otherTab],"pointerdown"));
assert.ok(!keepWeaponSelection([otherTab],"click"));
assert.ok(!keepWeaponSelection([{id:"libraryAdd"}],"click"));
console.log("weapon library preview switching passed");

// The embedded editor must fit its grid cell even when standalone body CSS sets 100dvh.
assert.doesNotMatch(unified,/\.replace\([^\n]*":host\{"/);
assert.doesNotMatch(unified+controller,/\.scrollIntoView\(/);
assert.match(read("style.css"),/#effectPartsWorkspace\{[^}]*contain:size;[^}]*height:auto/);
