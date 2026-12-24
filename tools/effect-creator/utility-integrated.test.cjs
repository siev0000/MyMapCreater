const assert=require("node:assert/strict"),fs=require("node:fs"),C=require("./utility-catalog.js"),W=require("./utility-shield-v1.js"),V=require("./effect-view-state.js");
for(const r of C.records)for(const id of r.variants.length?r.variants:["utility-pending-"+r.id]){const p=C.preset(id,W);assert.equal(p.id,id);assert.equal(C.entryFor(id),r);assert.equal(!!p.pending,!r.variants.length);assert.equal(V.normalize({shaderLoaded:id,shaderUtility:id,shaderCategory:r.category,shaderTab:"utility"}).shaderLoaded,id);}
assert.equal(V.normalize({shaderTab:"physical"}).shaderCategory,"physical");
const html=fs.readFileSync(__dirname+"/index.html","utf8");const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);assert.equal(new Set(ids).size,ids.length);for(const id of ["shaderCategory","utilityItem","utilityVariant","shaderMagic","physicalAttack"])assert.ok(ids.includes(id));
console.log("utility integrated catalog tests passed");
assert.ok(html.includes('<option value="undead">死霊</option>'));
const batch=require("./magic-batch-export.js");
assert.ok(html.includes('<option value="status">状態異常</option>'));
assert.ok(html.indexOf('src="utility-status.js')>=0);
const fearId="utility-status-fear-v1";
const savedFear=V.normalize({shaderCategory:"status",shaderTab:"utility",shaderUtility:fearId,shaderLoaded:fearId});
assert.equal(savedFear.shaderCategory,"status");
assert.equal(savedFear.shaderUtility,fearId);
const fearBatch=batch.context({category:"status",utility:C,utilityItem:"status-fear"});
const statusList=fearBatch.list("list").map(e=>e.resolve());
assert.deepEqual(statusList.map(r=>r.key),["fear","charm","confusion","hallucination","sleep","paralysis","poison","petrify","curse","sigil","stun"]);
for(const r of statusList){
 assert.equal(r.category,"status");
 assert.ok(r.loop&&r.composition.loop&&r.duration===1.5);
 assert.ok(r.composition.parts.length&&r.composition.parts.every(p=>p.start===0&&p.end===r.duration));
 assert.ok(r.source.includes("void main()")&&!/undefined|NaN/.test(r.source));
 assert.equal(V.normalize({shaderUtility:r.id}).shaderUtility,r.id);
}
const partsFor=key=>statusList.find(r=>r.key===key).composition.parts.map(p=>p.partId);
assert.deepEqual(partsFor("curse"),["status-curse-loop","undead-shape-skull"]);
assert.deepEqual(partsFor("sigil"),["ld-390-loop-1","status-sigil-loop"]);
assert.deepEqual(partsFor("hallucination"),["status-hallucination-loop"]);
assert.deepEqual(partsFor("confusion"),["status-confusion-loop"]);
const fear=fearBatch.list("item")[0].resolve();
assert.equal(fear.id,fearId);


assert.deepEqual(fear.composition.parts.map(p=>p.partId),["ld-390-loop-1","status-fear-tremor"]);
assert.equal(C.entryFor("utility-undead-fear-v1").category,"undead");
for(const item of C.items("undead")){
 const id=["wraith","skull"].includes(item.key)?"utility-pending-"+item.id:item.variants[0];
 const saved=V.normalize({shaderLoaded:id,shaderUtility:id,shaderCategory:"undead",shaderTab:"utility"});
 assert.equal(saved.shaderCategory,"undead");
 assert.equal(saved.shaderUtility,item.variants[0]);
 assert.equal(saved.shaderLoaded,item.variants[0]);
 const context=batch.context({category:"undead",utility:C,utilityItem:item.id});
 assert.deepEqual(context.list("item").map(e=>e.resolve().id),item.variants);
 for(const scope of ["list","all"])assert.deepEqual(context.list(scope).map(e=>e.resolve().id),C.items("undead").flatMap(e=>e.variants));
}
// Explicitly imported legacy placeholders stay inert. Current selections must render.
const adapters=fs.readFileSync(__dirname+"/external-effects.js","utf8");
const shader=require("node:vm").runInNewContext(adapters.replace("return {setup};","return {setup,shader};")+"\nExternalEffects.shader",{
 ExternalModel:{},document:{createElement(tag){assert.equal(tag,"canvas");return {};}},
 ShaderStudio:{createRenderer(){return "real shader";}}
});
(async()=>{
 for(const item of C.items("undead")){
  const p={shaderPresetId:"utility-pending-"+item.id,width:256,height:128,shaderLayers:[{}]};
  assert.equal(await shader({...p,shaderPresetId:item.variants[0]}),"real shader");
  if(!["wraith","skull"].includes(item.key))continue;
  const adapter=await shader(p);
  assert.equal(adapter.canvas.width,256);assert.equal(adapter.canvas.height,128);
  adapter.render(0);adapter.dispose();
 }
 assert.equal(await shader({shaderPresetId:"utility-move-fire-v1",shaderLayers:[{}]}),"real shader");
 console.log("legacy placeholder and current renderer checks passed");
})().catch(e=>{console.error(e);process.exitCode=1;});
