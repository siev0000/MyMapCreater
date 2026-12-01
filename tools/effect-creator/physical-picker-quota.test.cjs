const assert=require("node:assert/strict"),C=require("./effect-components.js"),P=require("./physical-catalog.js");
assert.equal(C.customDefinitions().length,0,"fixed builtins must not consume custom-definition quota");
for(const d of C.definitions())assert.equal(C.origin(d.id,d.version),"builtin");
let n=0;
for(const a of P.attacks)for(const hit of P.hits)for(const strength of P.strengths)for(let count=1;count<=4;count++){
 const r=P.build({attack:a.id,hit:hit.id,strength:strength.id,count});
 assert.deepEqual(P.fromId(r.id),r.options);
 assert.ok(r.source.includes("void main()"));assert.ok(!r.source.includes("undefined"));n++;
}
assert.equal(C.customDefinitions().length,0);
const template={id:"quota-regression",version:1,name:"quota test",category:"test",view:"BOTH",duration:.5,description:"",dependencies:["fire-common@1"],params:[],body:"return vec4(0.);"};
C.withDefinitions(Array.from({length:100},(_,i)=>({...template,id:"quota-regression-"+i})),()=>{
 assert.equal(C.customDefinitions().length,100);
 assert.doesNotThrow(()=>P.build({attack:"blunt-crater",hit:"heavy-impact",count:4}));
 assert.equal(C.customDefinitions().length,100);
});
assert.equal(C.customDefinitions().length,0);
console.log("physical picker quota regression passed:",n);
