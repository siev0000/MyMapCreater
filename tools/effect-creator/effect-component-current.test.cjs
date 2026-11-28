const C=require("./effect-components.js"),assert=require("node:assert/strict");
assert.equal(C.currentMagicBuiltins.length,12);
for(const d of C.currentMagicBuiltins){const c=C.create(d.duration,"SIDE");c.parts=[C.instance(d.id,"test",0,d.duration)];assert.equal(C.origin(d.id,1),"builtin");assert.ok(C.compile(c).source.includes("float rrEase("));assert.equal(C.compile(c).source,C.compile(JSON.parse(JSON.stringify(c))).source);C.previewDefinition(d,"SIDE");}
console.log("current primitive model checks passed");
