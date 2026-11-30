const C=require("./effect-components.js");
const assert=require("node:assert/strict");
assert.equal(C.breathBuiltins.length,2);
for(const d of C.breathBuiltins){assert.equal(C.origin(d.id,1),"builtin");assert.ok(Object.isFrozen(d));}
let count=0;
for(const size of ["small","normal","large"])for(let shape=0;shape<5;shape++)for(const impact of [false,true]){
 const c=C.breathFireSample(size,shape,impact),r=C.compile(c);
 assert.equal(c.view,"SIDE");assert.equal(c.parts.length,impact?2:1);
 assert.equal(c.parts[0].params.shapeMode,shape);
 assert.equal(c.parts[0].partId,size==="small"?"breath-fire-spit":"breath-fire-jet");
 assert.equal(c.parts[0].x,c.parts[0].endX);
 if(impact){const a=c.parts[0],b=c.parts[1];assert.equal(a.end,b.start);assert.equal(b.partId,"fire-burst");assert.equal(b.x,a.x+a.params.reach);assert.equal(b.end,c.duration);}
 assert.equal(r.source,C.compile(JSON.parse(JSON.stringify(c))).source);assert.ok(r.source.length<C.MAX_SOURCE);
 count++;
}
for(const args of [["unknown",1,false],["small",5,false],["small",0,1]])assert.throws(()=>C.breathFireSample(...args));
console.log(count+" fire breath/impact model configurations passed");
