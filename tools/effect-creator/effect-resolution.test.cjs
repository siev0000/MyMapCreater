"use strict";
const assert=require("node:assert/strict");const R=require("./effect-resolution.js"),V=require("./effect-view-state.js"),E=require("./effect-engine.js"),M=require("./external-model.js");
for(let i=1;i<=10;i++)assert.equal(R.blocks(i),128*i);
assert.throws(()=>R.blocks(11));assert.deepEqual(R.dimensions({width:1280,height:256}),{width:1280,height:256});
assert.equal(E.normalize({width:1280}).width,1280);assert.equal(M.normalize({height:1280}).height,1280);
assert.equal(V.normalize({width:1280,height:256}).width,1280);assert.equal(V.normalize({shaderLoaded:"magic-trial-solar-sunrise-sustain"}).shaderLoaded,"magic-trial-solar-sunrise-sustain");
console.log("resolution: 1..10 / 128px / max 1280");
