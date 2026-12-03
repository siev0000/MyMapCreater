"use strict";
const assert=require("node:assert/strict");const R=require("./effect-resolution.js"),V=require("./effect-view-state.js"),E=require("./effect-engine.js"),M=require("./external-model.js");
for(let i=1;i<=10;i++){assert.equal(R.blocks(i),128*i);assert.deepEqual(R.square(i),{width:128*i,height:128*i});}
assert.throws(()=>R.blocks(11));assert.deepEqual(R.dimensions({width:1280,height:256}),{width:1280,height:256});
assert.equal(E.normalize({width:1280}).width,1280);assert.equal(M.normalize({height:1280}).height,1280);
assert.equal(V.normalize({width:1280,height:256}).width,1280);assert.equal(V.normalize({shaderLoaded:"magic-trial-solar-sunrise-sustain"}).shaderLoaded,"magic-trial-solar-sunrise-sustain");
console.log("resolution: 1..10 / 128px / max 1280");

class MockOption{constructor(text,value){this.text=text;this.value=value;this.dataset={};}remove(){select.options.splice(select.options.indexOf(this),1);}}
const select={options:[],value:"",disabled:false,replaceChildren(){this.options=[];},add(op){this.options.push(op);},addEventListener(k,fn){this.change=fn;}};
const label={textContent:""};let saved={width:256,height:384},changes=0,saves=0;
global.Option=MockOption;global.document={getElementById:id=>id==="headerResolutionSize"?select:label};
const control=R.setup({getState:()=>saved,save:n=>{saved=n;saves++;},onChange:n=>{changes++;assert.equal(n.width,n.height);}});
assert.equal(select.value,"custom");assert.equal(label.textContent,"256×384px");assert.equal(saves,0);
assert.equal(select.options.length,11);
for(let i=1;i<=10;i++){select.value=String(i);select.change();assert.deepEqual(saved,{width:i*128,height:i*128});assert.equal(select.options.length,10);assert.equal(label.textContent,i*128+"×"+i*128+"px");}
assert.equal(changes,10);assert.equal(saves,10);control.lock(true);assert.equal(select.disabled,true);control.lock(false);assert.equal(select.disabled,false);
const restored=R.setup({getState:()=>saved,save:n=>{saved=n;},onChange:()=>{throw Error("unexpected change");}});assert.equal(select.value,"10");assert.deepEqual(restored.get(),{width:1280,height:1280});
restored.set({width:300,height:500},false);assert.equal(select.value,"custom");assert.equal(label.textContent,"300×500px");assert.deepEqual(saved,{width:300,height:500});
delete global.Option;delete global.document;
console.log("resolution UI: one change for both axes, custom size preserved, restoration and lock OK");
