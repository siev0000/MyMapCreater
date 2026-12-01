const assert=require("node:assert/strict"),U=require("./utility-shield-v1.js"),M=require("./magic-catalog.js");
assert.equal(U.records.length,2);assert.equal(new Set(U.records.map(r=>r.id)).size,2);
for(const r of U.records){
 assert.equal(r.source,M.sources[r.referenceId]);assert.equal(r.duration,2);assert.equal(r.loop,r.referenceId.endsWith("-sustain"));assert.ok(Object.isFrozen(r));
 for(const size of [128,256])for(const fps of [12,24,30])for(const cols of [0,4,8,16]){
  const p=U.settings(r.id,size,fps,cols);assert.equal(p.width,size);assert.equal(p.height,size);assert.equal(p.fps,fps);assert.equal(p.columns,cols);assert.equal(p.shaderLayers[0].code,r.source);assert.deepEqual(JSON.parse(JSON.stringify(p)),p);
 }
}
assert.throws(()=>U.settings("missing"));assert.throws(()=>U.settings(U.records[0].id,64));assert.throws(()=>U.settings(U.records[0].id,128,0));assert.throws(()=>U.settings(U.records[0].id,128,12,17));
assert.match(U.records[0].source,/windForm=smoothstep/);assert.match(U.records[1].source,/windForm=1\./);
console.log("utility shield v1 snapshot/model tests passed");
