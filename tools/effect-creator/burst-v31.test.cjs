const assert=require("node:assert/strict"),C=require("./effect-components.js"),P=require("./physical-catalog.js"),V=require("./effect-view-state.js");
for(const series of ["wind","thunder"])for(const strength of ["light","normal","heavy"])for(const blastShape of [8,9]){
 const n=P.build({attack:"burst-"+series,strength,blastShape});
 assert.deepEqual(P.fromId(n.id),n.options);
 assert.equal(V.normalize({shaderLoaded:n.id}).shaderLoaded,n.id);
 assert.equal(C.compile(JSON.parse(JSON.stringify(n.composition))).source,n.source);
 assert.ok(n.source.includes(series==="wind"?"approved_wind4Ring":"tc_spark_burst_render"));
 assert.equal(n.composition.parts[0].partId,"burst-v31-"+series);
}
assert.equal(P.fromId("physical-elemental-v1_burst-fire_normal_0_0_8"),null);
console.log("reference burst v31 passed");
