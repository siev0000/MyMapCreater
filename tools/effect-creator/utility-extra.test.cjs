const assert=require("node:assert/strict"),fs=require("node:fs"),C=require("./utility-catalog.js"),M=require("./utility-extra.js"),V=require("./effect-view-state.js");
assert.equal(M.records.length,25);assert.equal(new Set(M.records.map(r=>r.id)).size,25);assert.equal(new Set(M.records.map(r=>r.source)).size,25);assert.equal(C.records.filter(r=>r.category!=="undead"&&r.status==="pending").length,0);for(const r of M.records){const e=C.entryFor(r.id);assert.equal(e.category,r.category);assert.equal(e.status,"trial");assert.deepEqual(e.variants,[r.id]);assert.equal(C.preset(r.id).source,r.source);assert.equal(C.preset("utility-pending-"+e.id).id,r.id);const v=V.normalize({shaderLoaded:r.id,shaderUtility:r.id,shaderCategory:r.category});assert.equal(v.shaderUtility,r.id);assert.equal(v.shaderLoaded,r.id);assert.ok(r.source.includes("gl_FragColor=c;"));assert.equal(r.loop,r.category==="time"||["portal","circle","gate"].includes(r.key));assert.ok(r.source.length<50000);}
const html=fs.readFileSync(__dirname+"/index.html","utf8");assert.ok(html.indexOf('src="utility-extra.js')<html.indexOf('src="utility-catalog.js'));console.log("utility extra tests passed");

// Structural guard: do not regress to uniformly scaled finished charge art.
for(const key of ["fire","ice","wind","earth-rock","plant-branch"]){const r=M.get("utility-charge-"+key+"-v1");assert.ok(r.source.includes("CHARGE_ACCUMULATION_V3"));assert.ok(!r.source.includes("p/growth"));assert.equal(r.duration,1.6);assert.equal(r.loop,false);}
const wind=M.get("utility-charge-wind-v1").source;assert.ok(wind.includes("chargeWindSphere"));assert.ok(wind.includes("i<8"));assert.ok(wind.includes("birth=k*.105"));assert.ok(wind.includes("born*env"));assert.ok(html.includes("utility-extra.js?v=9"));

const fire=M.get("utility-charge-fire-v1").source;assert.ok(fire.includes("CS252 Flame Convergence"));assert.ok(fire.includes("5.*(a+3.8*r)"));assert.ok(fire.includes(".08+.37*growth"));assert.ok(!fire.includes("denseBurst("));
const plant=M.get("utility-charge-plant-branch-v1").source;for(const phase of ["germ","bud","bloom","plantPetal","PLANT_RADIUS","i<4","k*TAU/4."])assert.ok(plant.includes(phase));

assert.ok(!plant.includes("plantStem"));assert.ok(!plant.includes("stemGrow"));assert.ok(plant.includes("if(r>=PLANT_RADIUS)return vec4(0.);"));

const fireEffect=fire.slice(fire.indexOf("vec4 effect("),fire.indexOf("void main()"));assert.ok(fireEffect.includes("mergedDensity"));assert.ok(fireEffect.includes("centerDensity"));assert.ok(fireEffect.includes("streamDensity"));assert.ok(!fireEffect.includes("over("));assert.equal((fireEffect.match(/chargeFirePalette\(/g)||[]).length,1);

assert.ok(fireEffect.includes("t*TAU*3.5"));assert.ok(fireEffect.includes("warmR*.60"));assert.ok(fireEffect.includes("mix(.27,.48,growth)"));

for(const token of ["chargeLight","float rim=","hotCenter","hotWhite","float haloAlpha="])assert.ok(fireEffect.includes(token));

assert.equal(M.get("utility-charge-fire-v1").color,"#f47b24");for(const token of ["float taper=","abs(sin(spin*.5))/taper","mix(uCore,uColor,.16)","i<16","emberGlow","life(f)"])assert.ok(fireEffect.includes(token));assert.ok(!fireEffect.includes("vec3(1.)"));
