"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const source=fs.readFileSync(path.join(__dirname,"effect-view-state.js"),"utf8");
const key="myMapCreater.effect.view.v1",data=new Map();
const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
function load(){const module={exports:{}};Function("module","localStorage",source)(module,storage);return module.exports;}
function checkbox(){const listeners={};return {checked:true,addEventListener:(name,fn)=>{listeners[name]=fn;},change(value){this.checked=value;listeners.change();}}}
let state=load(),a=checkbox(),b=checkbox();
state.bindPreviewLoop(a,b);assert.equal(a.checked,true);assert.equal(b.checked,true);
a.change(false);assert.equal(b.checked,false);assert.equal(JSON.parse(data.get(key)).previewLoop,false);
state.patch({engine:"shader",shaderMagic:"magic-trial-lunar-frenzy",width:640,height:640});assert.equal(state.get().previewLoop,false);
state=load();a=checkbox();b=checkbox();state.bindPreviewLoop(a,b);assert.equal(a.checked,false);assert.equal(b.checked,false);
b.change(true);assert.equal(a.checked,true);assert.equal(load().get().previewLoop,true);
assert.equal(state.normalize({previewLoop:"false"}).previewLoop,true);
assert.equal(state.normalize({previewLoop:false}).previewLoop,false);
assert.equal(state.get().width,640);
const editor=fs.readFileSync(path.join(__dirname,"effect-editor.js"),"utf8"),external=fs.readFileSync(path.join(__dirname,"external-effects.js"),"utf8");
assert.ok(editor.includes("bindPreviewLoop"));assert.ok(!/\$\('loop'\)\.checked\s*=/.test(editor));assert.ok(!/\$\("externalLoop"\)\.checked\s*=/.test(external));
console.log("preview loop: OFF/ON, shared controls, reload, preset/engine state preserved");
