const assert=require("node:assert/strict");
const P=require("./physical-catalog.js"),C=require("./effect-components.js");
let n=0;for(const a of P.attacks)for(const h of P.hits)for(const s of P.strengths)for(let count=1;count<=4;count++){const r=P.build({attack:a.id,hit:h.id,strength:s.id,count});assert.deepEqual(P.fromId(r.id),r.options);assert.ok(r.source.includes("void main()"));assert.ok(r.source.length<=100000);assert.ok(r.duration<=5);assert.ok(!r.source.includes("undefined"));n++;}
assert.equal(P.attacks.length,61);assert.equal(P.build({attack:"slash",count:4}).composition.parts[0].partId,"physical-slash-4");assert.equal(P.build({attack:"hit-only"}).composition.parts[0].partId,"hit-flash");assert.equal(P.build({attack:"cross"}).composition.parts.length,2);assert.equal(C.definitions().filter(d=>d.id.startsWith("attackfx-")).length,0);console.log(n+" physical configurations generated");

assert.equal(P.hits.length,8);
for(const attack of ["blunt","smash","upper","shock"]){const r=P.build({attack,count:4});assert.equal(r.composition.parts.length,4);assert.ok(r.source.includes("float rush="));}
assert.equal(P.build({attack:"hit-only",hit:"heavy-impact"}).composition.parts[0].partId,"attackfx-hit-heavy-impact");
assert.equal(P.build({attack:"hit-only",hit:"piercing-impact"}).composition.parts[0].partId,"attackfx-hit-piercing-impact");
