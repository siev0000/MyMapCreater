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
