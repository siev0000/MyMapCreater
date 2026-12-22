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
