const assert=require("node:assert/strict"),C=require("./effect-components.js"),P=require("./physical-catalog.js"),V=require("./effect-view-state.js");
const raw={attack:"breath-wind",breathType:"line"},base=P.build({...raw,displayProfile:"game128-wind-drill",impact:false,blastShape:0});
for(const [impact,blastShape] of [[false,0],...Array.from({length:6},(_,i)=>[true,i])]){
 const n=P.build({...raw,displayProfile:"game128-wind-drill",impact,blastShape}),o=P.build({...raw,displayProfile:"game128-wind-turbulence",impact,blastShape}),p=n.composition.parts[0],op=o.composition.parts[0];
 assert.deepEqual(p,base.composition.parts[0]);assert.equal(p.version,7);assert.equal(n.duration,o.duration);assert.deepEqual(n.gameDisplay,o.gameDisplay);assert.deepEqual(n.composition.parts.slice(1),o.composition.parts.slice(1));
 for(const k of Object.keys(op))if(!["version","params"].includes(k))assert.deepEqual(p[k],op[k]);
 for(const k of ["shapeMode","reach","spread","jetWidth","blobSize","chargeTime","flowSpeed","particleCount","strength","axisSpeed","breathDiskSpin"])assert.equal(p.params[k],op.params[k]);
 assert.equal(p.params.drillTipRatio,.10);assert.equal(p.params.drillBodyStrength,.22);assert.equal(p.params.spiralStrength,.95);assert.equal(p.params.spiralTurns,4.5);
 assert.deepEqual(P.fromId(n.id),n.options);assert.equal(V.normalize({shaderLoaded:n.id}).shaderLoaded,n.id);assert.equal(V.normalize({shaderPhysical:n.id}).shaderPhysical,n.id);assert.equal(C.compile(JSON.parse(JSON.stringify(n.composition))).source,n.source);
 for(const marker of ["float drillU=","smoothstep(.18,1.,drillU)","strand*3.14159265","vec4 approvedTornadoVolume(","vec4 axialWind="])assert.ok(n.source.includes(marker),marker);
}
for(const type of ["spit","breath","wide"])assert.equal(P.fromId("physical-breath-v20_breath-wind_"+type+"_0_0"),null);
assert.equal(P.fromId("physical-breath-v20_breath-fire_line_0_0"),null);
console.log("wind drill: seven configurations passed");
