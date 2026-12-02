const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),H=require("./effect-help.js");
const node=(text,{hidden=false,nested=false}={})=>({textContent:text,closest:s=>s==="[hidden]"&&hidden?{}:null,parentElement:{closest:s=>nested?{}:null}});
const shown=node("GLSLの説明"),hidden=node("別タブ",{hidden:true}),nested=node("重複",{nested:true}),empty=node(" ");
const result=H.collect({querySelectorAll:()=>[shown,hidden,nested,empty]});assert.equal(result.length,1);assert.equal(result[0],shown);
const html=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");assert.match(html,/<p[^>]*id="extEngineInfo"[^>]*data-help-source/);assert.match(html,/<button id="effectHelpOpen"/);assert.match(html,/<dialog id="effectHelpDialog"/);for(const id of ["extStatus","physicalStatus","codeStatus","status","extDimensions","physicalEffectTotal"])assert.ok(!new RegExp('<[^>]*id="'+id+'"[^>]*data-help-source').test(html),id);
console.log("effect contextual help passed");
