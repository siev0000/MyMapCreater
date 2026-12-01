const assert=require("node:assert/strict"),fs=require("node:fs"),S=require("./utility-shield-v3.js");
const code=S.get("utility-shield-sound-v3-sustain").source;
// Match the actual ShaderStudio parameter parser without initializing unrelated browser presets.
const editor=fs.readFileSync(__dirname+"/shader-studio.js","utf8");
const parameters=new Function("bound","reserved",editor.slice(editor.indexOf("function parameters("),editor.indexOf("function layer("))+";return parameters;")((x,a,b,d)=>Number.isFinite(Number(x))?Math.max(a,Math.min(b,Number(x))):d,new Set(["uTime","uProgress","uSize","uGlow","uSeed","uAspect","uDuration","uResolution","uColor","uCore","uMode"]));
const params=parameters(code);for(const name of ["uInner","uOuter","uWaveWidth","uVibration"])assert.equal(params.find(p=>p.name===name)?.value,1,name);
console.log("sound shield uniform defaults passed");
