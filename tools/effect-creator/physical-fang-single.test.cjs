"use strict";
const assert=require("node:assert/strict");
const P=require("./physical-catalog.js");
for(const strength of P.strengths)for(const hit of P.hits){
 const one=P.build({attack:"fang",count:1,strength:strength.id,hit:hit.id});
 assert.ok(one.composition.parts.some(p=>p.partId==="attackfx-fang-side-interlock"));
 assert.equal(one.composition.parts.filter(p=>p.partId==="attackfx-fang-side-interlock").length,1);
 assert.ok(one.source.includes("float biteClose="));
 assert.ok(one.source.includes("vec2 hinge=vec2(-.33,0.)"));
 assert.ok(one.source.includes("float opening=mix(j==0?.58:.46,.018,biteClose)"));
 assert.ok(one.source.includes("float canine=smoothstep(.68,.91,n)"));
 assert.ok(one.source.includes("float tx=.105+k*pitch+(j==1?.5*pitch:0.)"));
 assert.ok(one.source.includes("float root=mix(rootOpen,rootClosed,biteClose)+.008"));
 assert.ok(one.source.includes("float cx=mix(-.43,.42,lunge)"));
 assert.equal(P.fromId(one.id).count,1);
 for(const count of [2,3,4]){
  const multi=P.build({attack:"fang",count,strength:strength.id,hit:hit.id});
  assert.equal(multi.composition.parts.filter(p=>p.partId==="attackfx-fang-side-interlock").length,count);
  assert.ok(multi.source.includes("float biteClose="));
  assert.ok(!multi.composition.parts.some(p=>p.partId==="attackfx-fang"));
  assert.equal(P.fromId(multi.id).count,count);
 }
}
console.log("fang side-profile: interlocking teeth for all four counts");

// Check the actual closed tooth centerline positions: half-pitch stagger, opposing tips cross the centerline without aligning.
const src=P.build({attack:"fang",count:1,strength:"normal",hit:"none"}).source;
const expression=name=>{const m=src.match(new RegExp("float "+name+"=([^;]+);"));assert.ok(m,name);return m[1];};
const sat=x=>Math.max(0,Math.min(1,x));const smoothstep=(a,b,x)=>{const t=sat((x-a)/(b-a));return t*t*(3-2*t);};
const tooth=Function("j","k","sat","smoothstep","sin","mix","mod","const pitch="+expression("pitch")+";const tx="+expression("tx")+";const n=sat(tx/.65);const rootClosed="+expression("rootClosed")+";const canine=smoothstep(.68,.91,n);const len=mix(.070,.155,canine)+.012*mod(k,2.);return {tx,root:rootClosed+.008,len,pitch};");
const at=(j,k)=>tooth(j,k,sat,smoothstep,Math.sin,(a,b,t)=>a+(b-a)*t,(x,y)=>x%y);
let crossing=0;for(let k=0;k<6;k++){const u=at(0,k),l=at(1,k);assert.ok(Math.abs(l.tx-u.tx-u.pitch*.5)<1e-9);if(k<5)assert.ok(l.tx<at(0,k+1).tx);for(const x of [u,l]){const y=(x.root-x.len)*Math.cos(.018)+x.tx*Math.sin(.018);if(y<0)crossing++;}}
assert.ok(crossing>=8);
