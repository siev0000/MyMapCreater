const assert=require("node:assert/strict"),C=require("./effect-components.js"),P=require("./physical-catalog.js"),V=require("./effect-view-state.js");
const values={"ice":{"spiralTurns":4.5,"spiralSpeed":1,"spiralBand":0.16,"spiralStrength":0.45},"water":{"spiralTurns":4.5,"spiralSpeed":1,"spiralBand":0.14,"spiralStrength":0.86},"thunder":{"spiralTurns":4.5,"spiralSpeed":1,"spiralBand":0.11,"spiralStrength":0.27},"earth-rock":{"spiralTurns":3.5,"spiralSpeed":1,"spiralBand":0.2,"spiralStrength":0.25},"earth-gravel":{"spiralTurns":4,"spiralSpeed":1,"spiralBand":0.18,"spiralStrength":0.3},"earth-sand":{"spiralTurns":4.5,"spiralSpeed":1,"spiralBand":0.21,"spiralStrength":0.52},"earth-cluster":{"spiralTurns":3.5,"spiralSpeed":1,"spiralBand":0.2,"spiralStrength":0.25},"plant-branch":{"spiralTurns":3.5,"spiralSpeed":1,"spiralBand":0.17,"spiralStrength":0.2},"plant-nut":{"spiralTurns":3.5,"spiralSpeed":1,"spiralBand":0.17,"spiralStrength":0.2},"poison":{"spiralTurns":4,"spiralSpeed":1,"spiralBand":0.23,"spiralStrength":0.48},"poison-liquid":{"spiralTurns":4.5,"spiralSpeed":1,"spiralBand":0.16,"spiralStrength":0.77},"acid":{"spiralTurns":4.5,"spiralSpeed":1,"spiralBand":0.16,"spiralStrength":0.77},"light":{"spiralTurns":4.5,"spiralSpeed":1,"spiralBand":0.12,"spiralStrength":0.55},"dark":{"spiralTurns":4,"spiralSpeed":1,"spiralBand":0.22,"spiralStrength":0.55},"force":{"spiralTurns":4.5,"spiralSpeed":1,"spiralBand":0.14,"spiralStrength":0.44},"gravity":{"spiralTurns":4,"spiralSpeed":1,"spiralBand":0.18,"spiralStrength":0.46},"sound":{"spiralTurns":5,"spiralSpeed":1,"spiralBand":0.12,"spiralStrength":0.31},"faith":{"spiralTurns":4.5,"spiralSpeed":1,"spiralBand":0.12,"spiralStrength":0.55},"chaos":{"spiralTurns":4,"spiralSpeed":1,"spiralBand":0.21,"spiralStrength":0.55}};
let count=0;
for(const id of C.breathSpiralLineSeries){
 const attack="breath-"+id,a=P.allAttacks.find(x=>x.id===attack);
 assert.ok(a,attack);
 for(const [impact,blastShape] of [[false,a.blastShapes[0]],...a.blastShapes.map(i=>[true,i])]){
  const raw={attack,breathType:"line",impact,blastShape},o=P.build({...raw,displayProfile:"game128-element-flow"}),n=P.build({...raw,displayProfile:"game128-spiral-line"});
  const old=o.composition.parts[0],next=n.composition.parts[0];
  assert.ok(next.version>old.version);
  assert.deepEqual(next,{...old,version:next.version,params:{...old.params,...values[id]}});
  assert.equal(n.duration,o.duration);assert.deepEqual(n.gameDisplay,o.gameDisplay);
  assert.deepEqual(n.composition.parts.slice(1),o.composition.parts.slice(1));
  assert.deepEqual(P.fromId(n.id),n.options);
  assert.equal(V.normalize({shaderLoaded:n.id}).shaderLoaded,n.id);
  assert.equal(C.compile(JSON.parse(JSON.stringify(n.composition))).source,n.source);
  for(const marker of ["helixNear","helixFar","spiralTurns","spiralStrength"])assert.ok(n.source.includes(marker),id+" "+marker);
  assert.ok(n.name.includes("[v27]"));
  assert.ok(!/\bfft\b/.test(C.get(next.partId,next.version).body));
  count++;
 }
 for(const t of ["spit","breath","wide"])assert.equal(P.fromId("physical-breath-v27_"+attack+"_"+t+"_0_"+a.blastShapes[0]),null);
}
for(const id of ["fire","wind","thunder-lightning"])assert.equal(P.fromId("physical-breath-v27_breath-"+id+"_line_0_0"),null);
console.log("spiral line: "+count+" configurations passed");