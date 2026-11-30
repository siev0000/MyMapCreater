const assert=require("node:assert/strict"),C=require("./effect-components.js"),P=require("./physical-catalog.js"),V=require("./effect-view-state.js");
const vals={"auxWidthScale":0.68,"auxAlphaScale":0.5,"pulseAmp":0.18,"pulseSpeed":1.8,"turnPhaseOffset":0.75};
for(const [impact,blastShape] of [[false,0],...Array.from({length:6},(_,i)=>[true,i])]){
 const raw={attack:"breath-wind",breathType:"line",impact,blastShape},o=P.build({...raw,displayProfile:"game128-wind-rapid-drill"}),n=P.build({...raw,displayProfile:"game128-wind-pulse-drill"});
 const a=o.composition.parts[0],b=n.composition.parts[0];
 assert.equal(a.version,8);assert.equal(b.version,9);
 assert.deepEqual(b,{...a,version:9,params:{...a.params,...vals}});
 assert.equal(n.duration,o.duration);assert.deepEqual(n.gameDisplay,o.gameDisplay);assert.deepEqual(n.composition.parts.slice(1),o.composition.parts.slice(1));
 assert.deepEqual(P.fromId(n.id),n.options);assert.equal(V.normalize({shaderLoaded:n.id}).shaderLoaded,n.id);assert.equal(V.normalize({shaderPhysical:n.id}).shaderPhysical,n.id);
 assert.equal(C.compile(JSON.parse(JSON.stringify(n.composition))).source,n.source);
 for(const marker of ["j<4","auxiliary*1.57079633","mix(1.,auxWidthScale,auxiliary)","mix(1.,auxAlphaScale,auxiliary)","turnBlend=smoothstep","pulseA,pulseB,turnBlend"])assert.ok(n.source.includes(marker),marker);
 assert.equal(b.params.spiralTurns,10);assert.equal(b.params.spiralSpeed,4.6);assert.equal(b.params.drillRibbonWidth,1.68);
}
for(const type of ["spit","breath","wide"])assert.equal(P.fromId("physical-breath-v24_breath-wind_"+type+"_0_0"),null);
assert.equal(P.fromId("physical-breath-v24_breath-fire_line_0_0"),null);
// Numerical mirror of the shader's radius modulation; ensure bounded and no turn-boundary jumps.
function pulse(pos,t){const k=Math.floor(pos),f=pos-k,w=f*f*(3-2*f),a=Math.sin(t*2*Math.PI*vals.pulseSpeed+k*vals.turnPhaseOffset),b=Math.sin(t*2*Math.PI*vals.pulseSpeed+(k+1)*vals.turnPhaseOffset);return 1+vals.pulseAmp*(a*(1-w)+b*w);}
for(let i=0;i<=10;i++)for(let f=0;f<=60;f++){const t=f/60;assert.ok(Math.abs(pulse(i-1e-6,t)-pulse(i+1e-6,t))<1e-6);const p=pulse(i+.37,t);assert.ok(p>=.82-1e-9&&p<=1.18+1e-9);}
assert.ok(Math.abs(pulse(0,0)-pulse(1,0))>.05);
console.log("wind pulse drill: seven configurations passed");