const assert=require("node:assert/strict"),fs=require("node:fs"),C=require("./utility-catalog.js"),W=require("./utility-shield-v1.js"),V=require("./effect-view-state.js");
for(const r of C.records)for(const id of r.variants.length?r.variants:["utility-pending-"+r.id]){const p=C.preset(id,W);assert.equal(p.id,id);assert.equal(C.entryFor(id),r);assert.equal(!!p.pending,!r.variants.length);assert.equal(V.normalize({shaderLoaded:id,shaderUtility:id,shaderCategory:r.category,shaderTab:"utility"}).shaderLoaded,id);}
assert.equal(V.normalize({shaderTab:"physical"}).shaderCategory,"physical");
const html=fs.readFileSync(__dirname+"/index.html","utf8");const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);assert.equal(new Set(ids).size,ids.length);for(const id of ["shaderCategory","utilityItem","utilityVariant","shaderMagic","physicalAttack"])assert.ok(ids.includes(id));
console.log("utility integrated catalog tests passed");
assert.ok(html.includes('<option value="undead">死霊</option>'));
const batch=require("./magic-batch-export.js");
for(const item of C.items("undead")){
 const id="utility-pending-"+item.id;
 const saved=V.normalize({shaderLoaded:id,shaderUtility:id,shaderCategory:"undead",shaderTab:"utility"});
 assert.equal(saved.shaderCategory,"undead");
 assert.equal(saved.shaderUtility,id);
 const context=batch.context({category:"undead",utility:C,utilityItem:item.id});
 for(const scope of ["item","list","all"])assert.deepEqual(context.list(scope),[]);
}
// The two pending presets should not request any WebGL contexts.
const adapters=fs.readFileSync(__dirname+"/external-effects.js","utf8");
const shader=require("node:vm").runInNewContext(adapters.replace("return {setup};","return {setup,shader};")+"\nExternalEffects.shader",{
 ExternalModel:{},document:{createElement(tag){assert.equal(tag,"canvas");return {};}},
 ShaderStudio:{createRenderer(){return "real shader";}}
});
(async()=>{
 for(const item of C.items("undead")){
  const p={shaderPresetId:"utility-pending-"+item.id,width:256,height:128,shaderLayers:[{}]};
  const adapter=await shader(p);
  assert.equal(adapter.canvas.width,256);assert.equal(adapter.canvas.height,128);
  adapter.render(0);adapter.dispose();
 }
 assert.equal(await shader({shaderPresetId:"utility-move-fire-v1",shaderLayers:[{}]}),"real shader");
 console.log("pending slots without WebGL passed");
})().catch(e=>{console.error(e);process.exitCode=1;});
