const assert=require("node:assert/strict"),M=require("./magic-catalog.js"),V=require("./effect-view-state.js");
const id="magic-trial-wind-tornado-turbulence-dense-lower-hybrid-aligned",parentId="magic-trial-wind-tornado-turbulence-dense-lower-hybrid",r=M.records.find(r=>r.id===id),p=M.records.find(r=>r.id===parentId),src=M.code(r),old=M.code(p);
assert.ok(r.trial&&r.draft);assert.equal(r.duration,p.duration);assert.equal(r.color,p.color);
const a=src.indexOf(" // Irregular breath-disk accents"),b=src.indexOf(" float dust=0.;",a),c=old.indexOf(" // Four interleaved accent disks, using the frozen breath-wind-jet@4 disk equations.\n"),d=old.indexOf(" float dust=0.;",c);
assert.ok(a>=0&&b>a&&c>=0&&d>c);assert.equal(src.slice(0,a),old.slice(0,c));assert.equal(src.slice(b),old.slice(d));
for(const marker of ["layer=j==0?1.10:j==1?3.75:j==2?7.05:9.40","thickness=j==0?.68:j==1?.96:j==2?.80:.53","vec2 d=vec2(-local.x,local.y)","float neighbour=floor(layer+.5)","float rot=a+t*TAU*2.*spin*uBreathDiskSpin","float arc=smoothstep","uBreathDisk*strength"])assert.ok(src.includes(marker),marker);
for(const rid of [id,parentId]){const s=V.normalize({shaderMagic:rid,shaderLoaded:rid});assert.equal(s.shaderMagic,rid);assert.equal(s.shaderLoaded,rid);}
console.log("aligned wind tornado trial passed");
