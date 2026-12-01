const assert=require("node:assert/strict"),C=require("./effect-components.js"),P=require("./physical-catalog.js"),V=require("./effect-view-state.js");
let count=0;
for(const a of P.allAttacks.filter(a=>a.id.startsWith("breath-")))for(const type of ["spit","breath","wide","line"])if(C.breathAttributeV29Target(a.series,type))for(const [impact,blastShape] of [[false,0],...[0,1,2,3,4,5].map(i=>[true,i])]){
 const raw={attack:a.id,breathType:type,impact,blastShape,displayProfile:"game128-attribute-v29"},n=P.build(raw),plain=P.build({...raw,impact:false,blastShape:0});
 assert.deepEqual(n.composition.parts[0],plain.composition.parts[0]);
 assert.deepEqual(P.fromId(n.id),n.options);
 assert.equal(V.normalize({shaderLoaded:n.id}).shaderLoaded,n.id);
 assert.equal(C.compile(JSON.parse(JSON.stringify(n.composition))).source,n.source);
 if(impact){const p=n.composition.parts[0],b=n.composition.parts[1];assert.ok(Math.abs(b.x-p.x-p.params.reach*p.scale)<1e-8);assert.equal(b.start,p.end);}
 count++;
}
assert.equal(count,77);
assert.equal(P.fromId("physical-breath-v29_breath-sound_line_0_0"),null);
assert.equal(P.fromId("physical-breath-v29_breath-gravity_spit_0_0"),null);
console.log("attribute breath v29 passed",count);
