const C=require("./effect-components.js");
const assert=require("node:assert/strict");
assert.equal(C.elementalBreathSeries.length,21);
assert.equal(C.elementalBreathBuiltins.length,60);
assert.equal(new Set(C.elementalBreathSeries.map(s=>s.attribute)).size,15);
let count=0;
for(const s of C.elementalBreathSeries)for(const size of ["small","normal","large"]){
 for(let mode=0;mode<5;mode++)for(const blast of [null,...s.shapes]){
  const c=C.elementalBreathSample(s.id,size,mode,blast!==null,false,blast??s.shapes[0]),r=C.compile(c);
  assert.equal(c.parts.length,blast===null?1:2);
  assert.equal(r.source,C.compile(JSON.parse(JSON.stringify(c))).source);
  assert.ok(r.source.length<=C.MAX_SOURCE);
  if(blast!==null){assert.equal(c.parts[0].end,c.parts[1].start);assert.ok(Math.abs(c.parts[1].x-c.parts[0].x-c.parts[0].params.reach)<1e-9);}
  count++;
 }
 for(const blast of s.shapes){const c=C.elementalBreathSample(s.id,size,1,false,true,blast);assert.equal(c.parts.length,1);assert.equal(c.parts[0].start,0);assert.equal(C.compile(c).source,C.compile(JSON.parse(JSON.stringify(c))).source);count++;}
}
for(const d of C.elementalBreathBuiltins){const c=C.create(d.duration,d.view==="BOTH"?"TOP":d.view);c.parts=[C.instance(d.id,"part",0,d.duration)];assert.ok(C.compile(c).source.includes("part_"+d.id.replaceAll("-","_")+"_v1"));assert.equal(C.origin(d.id,1),"builtin");}
assert.throws(()=>C.elementalBreathSample("unknown"));
assert.throws(()=>C.elementalBreathSample("fire","normal",1,true,false,3));
assert.equal(count,1431);
console.log(count+" elemental breath configurations passed");
