const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const P=require("./physical-unit-preview.js");
assert.deepEqual(P.layout(256,256),{cx:128,cy:128,height:128,effectScale:1});
assert.deepEqual(P.layout(320,160,120,50),{cx:160,cy:80,height:96,effectScale:.6});
assert.equal(P.layout(256,256,100,70).effectScale,.7);
assert.equal(P.layout(256,256,150,150).effectScale,2.25);
assert.equal(P.layout(256,256,5,200).effectScale,.75);
const html=fs.readFileSync(path.join(__dirname,"index.html"),"utf8"),src=fs.readFileSync(path.join(__dirname,"external-effects.js"),"utf8");
for(const id of ["physicalUnitPreviewPanel","physicalUnitVisible","physicalUnitScale","physicalEffectScale","physicalEffectTotal"])assert.equal(html.split('id="'+id+'"').length,2);
assert.ok(html.indexOf('src="physical-unit-preview.js')<html.indexOf('src="external-effects.js'));
assert.ok(src.includes("physicalUnit.rangeContext(adapter,p.width,p.height)"));
assert.ok(src.includes("return copy(adapter.canvas,c)"));
assert.ok(src.includes("physicalUnit.activate(p)"));
console.log("physical unit preview checks passed");

const catalog=require("./physical-catalog.js");
for(const attack of ["horizontal-ggst","horizontal-samurai"]){
 const r=catalog.build({attack,strength:"heavy",hit:"piercing-impact",count:4});
 const project={shaderPresetId:r.id,size:200,shaderLayers:[{code:r.source}]};
 assert.equal(P.fitTrialPreviewScale(project,2.25,catalog),1);
 project.size=50;
 assert.ok(P.fitTrialPreviewScale(project,2.25,catalog)<2.25);
 assert.equal(P.fitTrialPreviewScale({...project,shaderLayers:[{code:"custom"}]},2.25,catalog),2.25);
}

// The duel uses the contact center of the preset, even if no hit layer is enabled.
assert.ok(html.includes('id="physicalUnitLayout"'));
for(const attack of catalog.attacks){
 for(const count of [1,4]){
  const p={shaderPresetId:catalog.idFor({attack:attack.id,hit:"none",count})};
  const anchor=P.anchors(p,catalog);
  assert.ok(Number.isFinite(anchor.target),attack.id);
  for(const [w,h,unit,power] of [[128,128,100,100],[160,320,150,150],[320,160,50,50]]){
   const v=P.layout(w,h,unit,power);
   const d=P.duelLayout(w,h,v,anchor,88,v.effectScale);
   assert.ok(d.attacker>=.27*d.height&&d.target<=w-.27*d.height,attack.id);
   assert.ok(d.target-d.attacker>=.72*d.height,attack.id);
  }
 }
}
const slash=P.anchors({shaderPresetId:catalog.idFor({attack:"slash",hit:"none"})},catalog);
assert.equal(slash.target,catalog.build({attack:"slash",hit:"ring"}).composition.parts.find(p=>p.partId==="hit-ring").x);
assert.equal(P.anchors({shaderPresetId:"shooting-trial_bullet_fall_stop_none_normal_1"},catalog).target,.26);
const shooting=require("./shooting-trial.js");
for(const launch of ["fall","direct"]){
 const shot=shooting.build({launch,hit:"flash"});
 const points=P.anchors({shaderPresetId:shot.id},catalog);
 const hit=shot.composition.parts.find(r=>r.partId==="hit-flash");
 for(const [unit,power] of [[100,100],[50,50],[150,150]]){
  const v=P.layout(128,128,unit,power);
  const d=P.duelLayout(128,128,v,points,88,v.effectScale);
  assert.ok(d.cy-d.height/2>=0&&d.cy+d.height/2<=128);
  if(launch==="direct")assert.equal(d.cy,v.cy);
  else if(unit===100)assert.ok(Math.abs(d.cy+d.height/2-(64-64*.88*hit.y))<.001);
 }
}
assert.equal(P.isPhysical({engine:"shader",shaderPresetId:"magic-cs-153"}),false);
assert.equal(P.isPhysical({engine:"shader",shaderPresetId:"utility-aura-fire-v1-front"}),false);
global.PhysicalCatalog=catalog;
const elements={},draws=[];
const ctx={save(){},restore(){},translate(){},scale(x,y){if(x===-1)draws.push("mirror");},
 clearRect(){},beginPath(){},fill(){},stroke(){},moveTo(){},lineTo(){},closePath(){},ellipse(){draws.push("person");},fillRect(){},arc(){},drawImage(){draws.push("image");}};
const canvas={width:128,height:128,getContext:()=>ctx};
global.document={getElementById:id=>elements[id]??={value:"100",checked:true,addEventListener(){}},createElement:()=>({...canvas})};
const view=P.setup({preview:canvas,refresh(){}});
const adapter={canvas:{width:128,height:128}};
const screams=["utility-undead-banshee-v1","utility-undead-banshee-art-v1"];
for(const shaderPresetId of screams){
 assert.deepEqual(P.anchors({shaderPresetId},catalog),{origin:-.73,target:.79});
}
for(const id of [...screams,"utility-undead-fear-v1","utility-undead-fear-art-v1","utility-undead-wraith-v1","utility-undead-skull-v1","utility-pending-undead-wraith","utility-pending-undead-skull",catalog.idFor({attack:"blunt"}),"shooting-trial_bullet_direct_stop_none_normal_1"]){
 const p={engine:"shader",shaderPresetId:id,size:88};
 elements.physicalUnitVisible.checked=true;
 elements.physicalUnitLayout.value="duel";
 view.activate(p);
 assert.equal(view.compose(adapter,p),true);
 assert.deepEqual(draws.splice(0),["person","mirror","person","image"]);
 view.rangeContext(adapter,128,128);
 assert.deepEqual(draws.splice(0),["image"]);
 elements.physicalUnitLayout.value="single";
 view.compose(adapter,p);
 assert.deepEqual(draws.splice(0),["person","image"]);
 elements.physicalUnitVisible.checked=false;
 assert.equal(view.compose(adapter,p),false);
 assert.equal(view.exportProject(p),null);
 view.dispose();
}
for(const suffix of ["","-ghoul","-spectral"]){
 const p={engine:"shader",shaderPresetId:"utility-undead-pull"+suffix+"-v1",size:88,duration:3,shaderLayers:[{start:0,end:1,visible:true}]};
 elements.physicalUnitVisible.checked=true;
 elements.physicalUnitLayout.value="duel";
 const offsets=[];
 ctx.clip=()=>draws.push("clip");
 ctx.rect=()=>{};
 ctx.translate=(x,y)=>{if(draws.at(-1)==="clip"&&y)offsets.push(y);};
 view.activate(p);
 for(const time of [1.5,2,2.6,0]){
  assert.equal(view.compose(adapter,p,time),true);
  assert.deepEqual(draws.splice(0),["person","clip","mirror","person","image"]);
 }
 assert.ok(offsets[0]<offsets[1]&&offsets[1]<offsets[2]);
 assert.equal(offsets[0],offsets[3]);
 p.shaderLayers[0].visible=false;
 view.compose(adapter,p,2.6);
 assert.equal(offsets.at(-1),offsets[0]);
 draws.length=0;
 assert.equal(view.exportProject(p),null);
 view.dispose();
}
for(const shaderPresetId of [...require("./utility-catalog").items("status").flatMap(r=>r.variants),...["","-ghoul","-spectral"].map(s=>"utility-undead-embrace"+s+"-v1")]){
 const p={engine:"shader",shaderPresetId,size:88};
 const positions=[];
 let center;
 ctx.translate=x=>positions.push(x);
 ctx.drawImage=(_,x,y,w)=>{center=x+w/2;};
 elements.physicalUnitLayout.value="duel";
 view.activate(p);
 assert.equal(view.compose(adapter,p),true);
 assert.ok(positions[0]<64&&positions[1]>64);
 assert.equal(center,positions[1]);
 elements.physicalUnitLayout.value="single";
 view.compose(adapter,p);
 assert.equal(center,64);
 assert.equal(view.exportProject(p),null);
 view.dispose();
}
for(const size of [65,100]){
 const p={engine:"shader",shaderPresetId:"utility-undead-fear-art-v1",size};
 const points=P.anchors(p,catalog);
 const coords=[];
 ctx.translate=(x,y)=>coords.push([x,y]);
 ctx.drawImage=(_,x,y,w,h)=>{
  const span=w*.5*size/100;
  assert.ok(Math.abs(x+w/2+points.eyeX*span-coords[0][0]-.07*64)<1e-6);
  assert.ok(Math.abs(y+h/2-points.eyeY*span-coords[0][1]+.42*64)<1e-6);
 };
 elements.physicalUnitLayout.value="duel";
 view.activate(p);
 view.compose(adapter,p);
 view.dispose();
}
console.log("duel preview and raw range checks passed");

// Game sprites are display-only and each side has its own frame.
const sprites={caster:{width:40,height:64},defender:{width:50,height:64}};
global.AuraIntegrated={setupSheet:key=>({init(){},image:sprites[key]})};
const images=[];
ctx.drawImage=(image,...rect)=>images.push({image,rect});
ctx.translate=()=>{};
elements.physicalUnitVisible.checked=true;
elements.physicalUnitLayout.value="duel";
elements.unitSide.value="defender";
const units=P.setup({preview:canvas,refresh(){}});
const status={engine:"shader",shaderPresetId:"utility-status-fear-v1",size:88};
units.activate(status);
assert.equal(elements.unitArtwork.checked,true);
assert.equal(units.compose(adapter,status),true);
assert.deepEqual(images.splice(0).map(x=>x.image),[sprites.caster,sprites.defender,adapter.canvas]);
elements.physicalUnitLayout.value="single";
units.compose(adapter,status);
assert.deepEqual(images.splice(0).map(x=>x.image),[sprites.defender,adapter.canvas]);
units.rangeContext(adapter,128,128);
assert.deepEqual(images.splice(0).map(x=>x.image),[adapter.canvas]);
assert.equal(units.exportProject(status),null);
elements.unitArtwork.checked=false;
units.compose(adapter,status);
assert.deepEqual(images.map(x=>x.image),[adapter.canvas]);
units.dispose();

// Magic remains distinct from physical attacks, but shares their preview and raw range path.
global.LightningEffects=require("./lightning-presets.js");
global.ShaderStudio=require("./shader-studio.js");
const spells=ShaderStudio.records;
const sample=id=>({engine:"shader",shaderPresetId:id,size:88});
for(const id of [...spells.map(r=>r.id),...catalog.allAttacks.map(a=>catalog.idFor({attack:a.id}))]){
 const p=sample(id);
 assert.ok(P.supports(p),id);
 const a=P.anchors(p,catalog);
 assert.ok(Number.isFinite(a.origin)&&Number.isFinite(a.target),id);
}
assert.equal(P.supports(sample("utility-aura-fire-v1-front")),false);
assert.equal(P.supports({engine:"canvas",shaderPresetId:spells[0].id}),false);
elements.physicalUnitLayout.value="duel";
for(const [name,expected] of [["放電","path"],["放電の盾","caster"],["落雷","target"],["落下火球","path"],[null,null]]){
 const project=sample(name?spells.find(r=>r.name===name).id:catalog.idFor({attack:"blunt"}));
 units.activate(project);
 assert.equal(elements.unitArtwork.checked,true);
 assert.equal(elements.unitMagicControls.hidden,!name);
 if(name)assert.equal(elements.unitMagicPlacement.value,expected);
 images.length=0;
 assert.ok(units.compose(adapter,project));
 assert.deepEqual(images.splice(0).map(x=>x.image),[sprites.caster,sprites.defender,adapter.canvas]);
 units.rangeContext(adapter,128,128);
 assert.deepEqual(images.splice(0).map(x=>x.image),[adapter.canvas]);
 units.dispose();
}
