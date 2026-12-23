"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs");
const C=require("./effect-components"),U=require("./utility-undead"),catalog=require("./utility-catalog");
const P=require("./physical-unit-preview"),B=require("./magic-batch-export");
global.LightningEffects=require("./lightning-presets");
const shader=require("./shader-studio"),engine=require("./effect-engine"),exporter=require("./effect-export");
const {normalize}=require("./external-model");
const html=fs.readFileSync(__dirname+"/index.html","utf8");
assert.match(html,/src="utility-undead\.js\?v=/);
assert.ok(html.indexOf('src="utility-undead.js')<html.indexOf('src="utility-catalog.js'));
const shapes=C.definitions().filter(d=>d.category==="死霊");
assert.deepEqual(shapes.map(d=>d.name),["骸骨","頭蓋骨","下顎","死霊","死霊・怨火","死霊の顔","死霊の胴体","死霊の左手","死霊の右手","骨の腕","骨の手","亡者の腕","亡者の手","霊体の腕","霊体の手","魔眼"]);
for(const d of shapes){
 const c=C.create(1,"SIDE");
 c.parts=[C.instance(d.id,"shape",0,1)];
 const {source}=C.compile(c);
 assert.ok(source.includes("void main()"));
 assert.doesNotMatch(source,/undefined|NaN|part_hit_|float flight=|float fly=/);
 assert.deepEqual(C.compile(JSON.parse(JSON.stringify(c))).source,source);
}
const {skull:atlas,wraith}=require("./undead-atlas"),rig=require("../../assets/effect-parts/skull/composition.json");
const png=fs.readFileSync(__dirname+"/../../assets/effect-parts/skull/"+rig.image);
assert.equal(png.readUInt32BE(16),rig.cellSize*2);
assert.equal(png.readUInt32BE(20),rig.cellSize);
assert.equal(png[25],6); // RGBA
const pair=C.create(1,"SIDE");
pair.parts=["jaw","cranium"].map(id=>C.instance("undead-shape-"+id,id,0,1));

for(const source of [C.compile(pair).source,U.get("utility-undead-skull-v1").source]){
 const imageSource=atlas.replace(source,rig);
 assert.equal((imageSource.match(/uniform sampler2D uSkullParts/g)||[]).length,1);
 assert.ok(imageSource.includes("texture2D(uSkullParts")&&!atlas.uses(imageSource));
 assert.ok(!imageSource.includes("undefined")&&!imageSource.includes("NaN"));
 assert.equal(atlas.fragment(source),source); // No texture available under Node.
}
assert.equal(atlas.uses(U.get("utility-undead-wraith-v1").source),false);
const ghostRig=require("../../assets/effect-parts/wraith/composition.json");
const ghostPNG=fs.readFileSync(__dirname+"/../../assets/effect-parts/wraith/"+ghostRig.image);
assert.equal(ghostPNG.readUInt32BE(16),ghostRig.cellSize*2);
assert.equal(ghostPNG.readUInt32BE(20),ghostRig.cellSize*2);
assert.equal(ghostPNG[25],6);
const ghost=C.create(1,"SIDE");
for(const key of Object.keys(ghostRig.parts)){
 const part=C.instance("undead-shape-wraith-"+key,key,0,1);
 const single=C.create(1,"SIDE");single.parts=[part];
 const code=wraith.replace(C.compile(single).source,ghostRig);
 assert.equal((code.match(/texture2D\(uWraithParts/g)||[]).length,1);
 ghost.parts.push(part);
}
for(const source of [C.compile(ghost).source,U.get("utility-undead-wraith-v1").source]){
 const code=wraith.replace(source,ghostRig);
 assert.equal((code.match(/uniform sampler2D uWraithParts/g)||[]).length,1);
 assert.equal((code.match(/texture2D\(uWraithParts/g)||[]).length,4);
 assert.doesNotMatch(code,/NaN|undefined|@wraith-atlas/);
}
ghost.parts.push(C.instance("undead-shape-skull","head",0,1));
const mixed=atlas.replace(wraith.replace(C.compile(ghost).source,ghostRig),rig);
assert.ok(mixed.includes("uSkullParts")&&mixed.includes("uWraithParts"));
const {boneHand}=require("./undead-atlas"),handRig=require("../../assets/effect-parts/bonehand/composition.json");
const handPNG=fs.readFileSync(__dirname+"/../../assets/effect-parts/bonehand/"+handRig.image);
assert.deepEqual([handPNG.readUInt32BE(16),handPNG.readUInt32BE(20),handPNG[25]],[handRig.cellSize,handRig.cellSize,6]);
const armPNG=fs.readFileSync(__dirname+"/../../assets/effect-parts/bonehand/"+handRig.armImage);
assert.deepEqual([armPNG.readUInt32BE(16),armPNG.readUInt32BE(20),armPNG[25]],[handRig.cellSize,handRig.cellSize,6]);
const bladePNG=fs.readFileSync(__dirname+"/../../assets/effect-parts/bonehand/"+handRig.scapulaImage);
assert.deepEqual([bladePNG.readUInt32BE(16),bladePNG.readUInt32BE(20),bladePNG[25]],[handRig.cellSize,handRig.cellSize,6]);
const arm=C.create(1,"SIDE");
arm.parts=[C.instance("undead-shape-arm","arm",0,1)];
const armCode=boneHand.replace(C.compile(arm).source,handRig);
assert.match(armCode,/radians\(elbow\).*radians\(wristAngle\)/);
assert.equal(armCode.match(/texture2D\(uBoneHand,vec2/g)?.length,3);
assert.doesNotMatch(armCode,/undefined|NaN|@bonehand-atlas/);
const hand=C.create(1,"SIDE");
hand.parts=[C.instance("undead-shape-hand","hand",0,1)];
const handSource=C.compile(hand).source;
assert.match(handSource,/float joints=/);
const texturedHand=boneHand.replace(handSource,handRig);
assert.match(texturedHand,/texture2D\(uBoneHand,uv\)/);
assert.match(texturedHand,/clamp\(spread,/);
assert.doesNotMatch(texturedHand,/NaN|undefined|@bonehand-atlas|float joints=/);
assert.equal(texturedHand.match(/boneSegment\(texel/g)?.length,14);
assert.match(texturedHand,/max\(grip,grab\*smoothstep/);
assert.doesNotMatch(texturedHand,/vec2 blade/);
assert.match(armCode,/vec2 blade/);
const armPair=C.create(1,"SIDE");
armPair.parts=[...arm.parts,...hand.parts];
delete armPair.parts[0].params.grip;
delete armPair.parts[0].params.grab;
armPair.parts[1].params.grab=1;
const armPairCode=boneHand.replace(C.compile(armPair).source,handRig);
assert.equal(armPairCode.match(/void boneSegment/g)?.length,1);
assert.doesNotMatch(armPairCode,/undefined|NaN/);
const {ghoul}=require("./undead-atlas"),ghoulRig=require("../../assets/effect-parts/ghoul/composition.json");
for(const file of [ghoulRig.image,ghoulRig.armImage]){
 const png=fs.readFileSync(__dirname+"/../../assets/effect-parts/ghoul/"+file);
 assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20),png[25]],[ghoulRig.cellSize,ghoulRig.cellSize,6]);
}
const ghoulPair=C.create(1,"SIDE");
ghoulPair.parts=["arm","hand"].map(key=>C.instance("undead-shape-ghoul-"+key,"ghoul-"+key,0,1));
ghoulPair.parts[0].params.grab=1;
ghoulPair.parts[1].params.grip=.7;
const ghoulCode=ghoul.replace(C.compile(ghoulPair).source,ghoulRig);
assert.equal(ghoulCode.match(/ghoulSegment\(texel/g)?.length,28);
assert.doesNotMatch(ghoulCode,/uBoneHand|vec2 blade|undefined|NaN|@ghoul-atlas/);
ghoulPair.parts.push(...armPair.parts);
const combined=ghoul.replace(boneHand.replace(C.compile(ghoulPair).source,handRig),ghoulRig);
for(const fn of ["boneSegment","ghoulSegment"])assert.equal(combined.split("void "+fn+"(").length,2);
const {spectral}=require("./undead-atlas"),spectralRig=require("../../assets/effect-parts/spectral/composition.json");
for(const file of [spectralRig.image,spectralRig.armImage]){
 const png=fs.readFileSync(__dirname+"/../../assets/effect-parts/spectral/"+file);
 assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20),png[25]],[spectralRig.cellSize,spectralRig.cellSize,6]);
}
const spirits=C.create(1,"SIDE");
spirits.parts=["arm","hand"].map(key=>C.instance("undead-shape-spectral-"+key,"spectral-"+key,0,1));
spirits.parts[0].params.grab=1;
spirits.parts[1].params.grip=.8;
const spiritCode=spectral.replace(C.compile(spirits).source,spectralRig);
assert.equal(spiritCode.match(/spectralSegment\(texel/g)?.length,28);
assert.match(spiritCode,/spirit\.a\*=mix/);
assert.doesNotMatch(spiritCode,/uBoneHand|uGhoulHand|undefined|NaN|@spectral-atlas/);
assert.doesNotMatch(combined,/uSpectralHand|spirit\.a\*=mix/);
const {wisp}=require("./undead-atlas"),wispRig=require("../../assets/effect-parts/wisp/composition.json");
const wispPNG=fs.readFileSync(__dirname+"/../../assets/effect-parts/wisp/"+wispRig.image);
assert.deepEqual([wispPNG.readUInt32BE(16),wispPNG.readUInt32BE(20),wispPNG[25]],[wispRig.cellSize,wispRig.cellSize,6]);
const singleWisp=C.create(1,"SIDE");
singleWisp.parts=[C.instance("undead-shape-wisp","wisp",0,1)];
for(const source of [C.compile(singleWisp).source,U.get("utility-undead-wisp-v1").source]){
 const code=wisp.replace(source,wispRig);
 assert.equal(code.match(/texture2D\(uWispParts/g)?.length,1);
 assert.doesNotMatch(code,/NaN|undefined|@wisp-atlas|uWraithParts/);
}
const records=B.context({category:"undead",utility:catalog,utilityItem:"undead-skull"}).list("list");
assert.equal(records.length,22);
const hands=B.context({category:"undead",utility:catalog,utilityItem:"undead-hands"}).list("item").map(e=>e.resolve());
assert.deepEqual(hands.map(r=>r.name),["死者の手・骨","死者の手・亡者","死者の手・霊体"]);
for(const [i,r] of hands.entries()){
 const arms=r.composition.parts.filter(p=>p.partId.startsWith("undead-rise-"));
 assert.equal(arms.length,5);
 assert.equal(new Set(arms.map(p=>p.start)).size,5);
 assert.equal(new Set(arms.map(p=>p.params.offsetPhase)).size,5);
 for(const p of arms)assert.ok(r.composition.parts.some(m=>m.partId==="undead-fissure"&&m.x===p.x&&m.y===p.y&&m.start<=p.start&&m.end>=p.end));
 const code=[boneHand,ghoul,spectral][i].replace(r.source,[handRig,ghoulRig,spectralRig][i]);
 assert.doesNotMatch(code,/undefined|NaN|@.*-atlas-v1/);
 assert.equal(code.match(/uniform sampler2D/g)?.length,1);
 assert.equal(C.withDefinitions(r.definitions,()=>C.compile(r.composition)).source,r.source);
}
for(const kind of ["png","webp"]){
 const batch=B.prepare({records,attribute:"*",settings:{width:128,height:128,fps:12,columns:6,seed:42,shape:"fire"},kind,shader,engine,exporter,normalize,category:"undead"});
 for(const {project,r,source,a,file,error} of batch.jobs){
  assert.equal(error,undefined);
  const skull=r.key==="skull";
  assert.equal(r.loop,false);
  assert.equal(a.frames,Math.round(r.duration*12));
  assert.equal(file,"sheets/"+r.name+"."+kind);
  assert.equal(project.shaderLayers[0].code,source);
  assert.equal(project.color,r.color);
  assert.equal(project.core,r.core);
  assert.equal(project.shaderPresetId,r.id);
  if(r.key.startsWith("pull")){
   assert.ok(P.isPhysical(project));
   const {pull}=P.anchors(project);
   assert.equal(P.pullDepth(0,r.duration,pull),0);
   assert.equal(P.pullDepth(r.duration,r.duration,pull),1);
   assert.ok(Math.abs(P.pullDepth(r.duration*.665,r.duration,pull)-.5)<1e-5);
   assert.equal(r.composition.parts.filter(p=>p.partId.startsWith("undead-pull-")&&p.partId!=="undead-pull-rift").length,2);
   continue;
  }
  if(!["wraith","wisp","swarm","skull","skull-pack"].includes(r.key)){
   assert.equal(P.isPhysical(project),/^(embrace|fear|banshee)(-|$)/.test(r.key));
   assert.ok(source.includes("void main()")&&!source.includes("undefined"));
   const parts=r.composition?.parts;
   if(r.key==="fear"||r.key==="fear-art"){
    const {origin,target}=P.anchors(project);
    const part=id=>parts.find(p=>p.partId===id);
    const beam=part("current-beam"),hit=part("hit-flash");
    assert.ok(origin<0&&target>0);
    assert.ok(Math.abs(part("arc-176-2").x+.06-origin)<1e-6);
    assert.ok(part("arc-176-1").endX>part("arc-176-1").x);
    assert.ok(Math.abs(beam.x+.85*beam.scale-target)<1e-6);
    assert.equal(hit.x,target);
    assert.ok(Math.abs(hit.start-(beam.start+.3*(beam.end-beam.start)))<.001);
    if(r.key==="fear-art")assert.equal(part("undead-shape-eye").params.gaze,1);
   }
   if(r.key==="banshee")assert.equal(parts.filter(p=>p.partId==="sound-pulse").length,2);
   if(r.key==="ruin"){
    const crack=parts.find(p=>p.partId==="arc-530-3"),hit=parts.find(p=>p.partId==="physical-blunt-1");
    assert.ok(Math.abs(crack.start-hit.start-.035)<.001);
   }
   if(["empower","frenzy"].includes(r.key))assert.ok(source.includes("c.a*=rise"));
   continue;
  }
  assert.ok(P.isPhysical(project));
  const anchor=P.anchors(project);
  const hits=r.composition.parts.filter(p=>p.partId==="hit-flash");
  const souls=r.composition.parts.filter(p=>p.partId==="undead-"+r.key);
  assert.equal(souls.length,r.key==="swarm"?5:r.key==="skull-pack"?3:1);
  assert.equal(hits.length,souls.length);
  for(const [i,soul] of souls.entries()){
   assert.equal(hits[i].x,anchor.target);
   assert.ok(Math.abs((hits[i].start-soul.start)/(soul.end-soul.start)-(r.key.startsWith("skull")?.66:.70))<1e-6);
   if(i)assert.ok(hits[i].start>hits[i-1].start);
  }
  if(r.key==="swarm"){
   assert.equal(new Set(souls.map(s=>s.params.arch)).size,5);
   const code=wisp.replace(source,wispRig);
   assert.equal(code.match(/uniform sampler2D uWispParts/g)?.length,1);
   assert.doesNotMatch(code,/NaN|undefined|@wisp-atlas/);
  }
  assert.equal(anchor.limit,U.sizeLimit);
  assert.equal(P.fitTrialPreviewScale({...project,size:150},2.25),1);
  const plain=C.withDefinitions(r.definitions,()=>C.compile(r.composition));
  assert.deepEqual(plain.composition,r.composition);
  assert.ok(source.includes("part_undead_"+r.key.replaceAll("-","_")+"_v1"));
  assert.ok(source.includes("/* undead-fit */"));
  assert.equal(r.composition.parts.some(p=>p.partId==="hit-dust"),skull);
 }
}
assert.throws(()=>U.get("utility-undead-unknown-v1"));
assert.equal(C.customDefinitions().some(r=>r.id.startsWith("undead-")),false);
console.log("undead composition, preview and batch preparation passed");
