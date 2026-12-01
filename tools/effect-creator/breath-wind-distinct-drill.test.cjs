const assert=require("node:assert/strict"),C=require("./effect-components.js"),P=require("./physical-catalog.js"),V=require("./effect-view-state.js");
const vals={"pulseAmp":0.32,"turnPhaseOffset":2.4,"auxRadiusScale":0.88,"auxPulseAmp":0.28,"auxPulseSpeed":1.1,"auxTurnPhaseOffset":1.85};
for(const [impact,blastShape] of [[false,0],...Array.from({length:6},(_,i)=>[true,i])]){
 const raw={attack:"breath-wind",breathType:"line",impact,blastShape},o=P.build({...raw,displayProfile:"game128-wind-pulse-drill"}),n=P.build({...raw,displayProfile:"game128-wind-distinct-drill"});
 const a=o.composition.parts[0],b=n.composition.parts[0];
 assert.equal(a.version,9);assert.equal(b.version,10);
 assert.deepEqual(b,{...a,version:10,params:{...a.params,...vals}});
 assert.equal(n.duration,o.duration);assert.deepEqual(n.gameDisplay,o.gameDisplay);assert.deepEqual(n.composition.parts.slice(1),o.composition.parts.slice(1));
 assert.deepEqual(P.fromId(n.id),n.options);assert.equal(V.normalize({shaderLoaded:n.id}).shaderLoaded,n.id);assert.equal(V.normalize({shaderPhysical:n.id}).shaderPhysical,n.id);
 assert.equal(C.compile(JSON.parse(JSON.stringify(n.composition))).source,n.source);
 for(const marker of ["j<4","auxiliary*1.57079633","mix(pulseSpeed,auxPulseSpeed,auxiliary)","mix(pulseAmp,auxPulseAmp,auxiliary)","mix(turnPhaseOffset,auxTurnPhaseOffset,auxiliary)","mix(1.,auxRadiusScale,auxiliary)","clock*1.41421356"])assert.ok(n.source.includes(marker),marker);
 assert.ok(n.name.includes("[v25]"));
}
for(const type of ["spit","breath","wide"])assert.equal(P.fromId("physical-breath-v25_breath-wind_"+type+"_0_0"),null);
assert.equal(P.fromId("physical-breath-v25_breath-fire_line_0_0"),null);
function radius(pos,t,aux){pos+=aux*.25;const k=Math.floor(pos),f=pos-k,w=f*f*(3-2*f),seed=aux*5.37,clock=t*2*Math.PI*(aux?vals.auxPulseSpeed:1.8),phase=aux?vals.auxTurnPhaseOffset:vals.turnPhaseOffset,osc=i=>{const a=i*phase+.38*Math.sin(i*2.17+seed)+seed;return .8*Math.sin(clock+a)+.2*Math.sin(clock*1.41421356-a*1.73+seed);};return (aux?vals.auxRadiusScale:1)*(1+(aux?vals.auxPulseAmp:vals.pulseAmp)*((1-w)*osc(k)+w*osc(k+1)));}
let maxNeighbour=0,maxPair=0;for(let i=0;i<=10;i++)for(let f=0;f<=126;f++)for(const aux of [0,1]){const t=f/60,x=i-aux*.25;assert.ok(Math.abs(radius(x-1e-6,t,aux)-radius(x+1e-6,t,aux))<1e-6);const r=radius(x+.37,t,aux);assert.ok(r>=.88*.72-1e-9&&r<=1.32+1e-9);maxNeighbour=Math.max(maxNeighbour,Math.abs(radius(i,t,0)-radius(i+1,t,0)));maxPair=Math.max(maxPair,Math.abs(radius(i,t,0)-radius(i,t,1)));}
assert.ok(maxNeighbour>.4);assert.ok(maxPair>.35);
console.log("wind distinct drill: seven configurations passed; max radius differences "+maxNeighbour.toFixed(3)+", "+maxPair.toFixed(3));