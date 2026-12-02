const assert=require("node:assert/strict");
const M=require("./magic-catalog.js"),D=require("./effect-audio-defaults.js"),A=require("./effect-audio.js"),E=require("../sound-creator/external-catalog.js");
const valid=new Map(E.map(x=>["external:"+x.id,x]));
const wind=M.records.filter(r=>r.attribute==="風");
assert.equal(wind.filter(r=>r.row&&!r.id.endsWith("-sustain")).length,23);
for(const r of wind){const t=D.windTracks(r);assert.ok(t.length&&t.length<=16,r.id);assert.equal(A.normalize(t,valid).length,t.length,r.id);assert.deepEqual(D.spritePilotTracks(r,t,r.duration),t);for(const x of t){assert.ok(x.start>=0&&x.end<=r.duration+1e-8&&x.end>x.start);assert.ok(!D.retroIds.has(x.id));if(r.variant==="sustain"){assert.equal(x.start,0);assert.ok(x.loop);assert.equal(x.end,r.duration)}if(r.row===470)assert.ok(!/thunder|electric|lightning/.test(x.id))}}
assert.ok(Math.abs(D.windPhase(466,.26)*1.56-.78)<1e-8);
assert.ok(Math.abs(D.windPhase(448,.035)*.354166667-.02975)<1e-8);
console.log("wind audio defaults passed");
