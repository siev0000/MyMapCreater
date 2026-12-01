const assert=require("node:assert/strict"),C=require("./effect-components.js"),P=require("./physical-catalog.js"),V=require("./effect-view-state.js");
const vals={"ribbonWidthVariation":0.35,"ribbonRoughness":0.18,"ribbonRoughFrequency":28,"ribbonRoughFlow":0.26};
for(const [impact,blastShape] of [[false,0],...Array.from({length:6},(_,i)=>[true,i])]){
 const raw={attack:"breath-wind",breathType:"line",impact,blastShape},o=P.build({...raw,displayProfile:"game128-wind-distinct-drill"}),n=P.build({...raw,displayProfile:"game128-wind-ragged-drill"});
 const a=o.composition.parts[0],b=n.composition.parts[0];
 assert.equal(a.version,10);assert.equal(b.version,11);
 assert.deepEqual(b,{...a,version:11,params:{...a.params,...vals}});
 assert.equal(n.duration,o.duration);assert.deepEqual(n.gameDisplay,o.gameDisplay);assert.deepEqual(n.composition.parts.slice(1),o.composition.parts.slice(1));
 assert.deepEqual(P.fromId(n.id),n.options);assert.equal(V.normalize({shaderLoaded:n.id}).shaderLoaded,n.id);assert.equal(V.normalize({shaderPhysical:n.id}).shaderPhysical,n.id);
 assert.equal(C.compile(JSON.parse(JSON.stringify(n.composition))).source,n.source);
 for(const marker of ["widthWave","ribbonWidthVariation*widthWave","(u-t*ribbonRoughFlow)*ribbonRoughFrequency","step(0.,signedPhase)*7.43","bandWidth,jaggedDist","mix(pulseSpeed,auxPulseSpeed,auxiliary)"])assert.ok(n.source.includes(marker),marker);
 assert.ok(n.name.includes("[v26]"),n.name);
}
for(const type of ["spit","breath","wide"])assert.equal(P.fromId("physical-breath-v26_breath-wind_"+type+"_0_0"),null);
assert.equal(P.fromId("physical-breath-v26_breath-fire_line_0_0"),null);
function widthFactor(u,t,strand){const clock=t*2*Math.PI*(strand>=2?1.31:.73);return 1+.35*(.65*Math.sin(u*10*2.4-clock+strand*2.17)+.35*Math.sin(u*10*4.7-clock*1.37+strand*3.11));}
function roughFactor(u,t,strand,side){const fract=x=>x-Math.floor(x),seed=strand*3.19+side*7.43,z=(u-t*.26)*28,a=1-4*Math.abs(fract(z+seed+.19*Math.sin(z*.71+seed))-.5),b=1-4*Math.abs(fract(z*1.61803399+seed*1.71)-.5);return 1+.18*(.7*a+.3*b);}
let diff=0,sideDiff=0,lo=2,hi=0;for(let i=0;i<=100;i++)for(let f=0;f<=40;f++){const u=i/100,t=f/20;for(let j=0;j<4;j++){const w=widthFactor(u,t,j),r=roughFactor(u,t,j,0);assert.ok(w>=.65-1e-9&&w<=1.35+1e-9,"width bounds");assert.ok(r>=.82-1e-9&&r<=1.18+1e-9,"rough bounds");assert.ok(Math.abs(r-roughFactor(u+.26*.01,t+.01,j,0))<1e-9,"advection");lo=Math.min(lo,w);hi=Math.max(hi,w);diff=Math.max(diff,Math.abs(w-widthFactor(u,t,(j+1)%4)));sideDiff=Math.max(sideDiff,Math.abs(r-roughFactor(u,t,j,1)));}}
assert.ok(lo<.67&&hi>1.33&&diff>.5&&sideDiff>.2,"width and edge differences: "+[lo,hi,diff,sideDiff]);
console.log("wind ragged drill: seven configurations passed; independent width and travelling edge verified");