const assert=require("node:assert/strict"),M=require("./model.js");
let n=0;for(const f of M.families)for(const m of M.motions){for(let i=0;i<=100;i++){const p=M.pose(m,f,i/100,1.5);assert.ok(Object.values(p).every(Number.isFinite));assert.ok(p.sx>0&&p.sy>0&&p.alpha>=0&&p.alpha<=1);n++;}if(m!=="death"){const a=M.pose(m,f,0,1),b=M.pose(m,f,1,1);for(const k of Object.keys(a))assert.ok(Math.abs(a[k]-b[k])<1e-9);}}
assert.deepEqual(M.crop(512,384,4,3,11),{x:384,y:256,w:128,h:128});assert.equal(M.crop(513,385,4,3,11).w,129);assert.throws(()=>M.crop(512,384,4,3,12));const d=new Uint8Array(16);assert.equal(M.bounds(d,2,2),null);d[15]=255;assert.deepEqual(M.bounds(d,2,2),{x:1,y:1,w:1,h:1});assert.equal(M.family("粘体_ユニット集1.webp"),"slime");assert.equal(M.family("トレント大_ユニット集.webp"),"plant");assert.equal(M.family("エレメンタル_ユニット集1.webp"),"spirit");for(const v of [{fps:0},{size:999},{duration:NaN},{motion:"invalid"}])assert.throws(()=>M.settings(v));console.log(n+" motion states verified");
const R=require("./renderer.js");assert.ok(!/sampler2D|texture2D|texImage2D/.test(R.fragment));assert.deepEqual(M.families,["slime","plant","spirit","golem"]);for(const f of M.families)assert.equal(M.settings({family:f}).color,M.defaultColors[f]);assert.throws(()=>M.settings({family:"generic"}));console.log("procedural model contract verified");

// v3: reference selection is one-way and does not mutate inputs.
const refs=[{file:"ゴーレム_ユニット集.webp"},{file:"エレメンタル_ユニット集1.webp"}];
assert.deepEqual(M.referenceFor("golem",refs),{file:"ゴーレム_ユニット集.webp",slot:3});
assert.deepEqual(M.referenceFor("spirit",refs),{file:"エレメンタル_ユニット集1.webp",slot:3});
assert.equal(M.referenceFor("plant",refs),null);
assert.equal(M.family("ゴーレム_ユニット集.webp"),"golem");
for(const m of M.motions)for(let i=0;i<=100;i++){const p=M.pose(m,"golem",i/100,1.5);assert.equal(p.sx,1);assert.equal(p.sy,1);}

// Confirmed three-quarter right-facing: screen-right far, screen-left near.
function layerOrder(shader,name,next,parts){const a=shader.slice(shader.indexOf(name),shader.indexOf(next));let last=-1;for(const part of parts){const at=a.indexOf(part);assert.ok(at>last,name+" layer "+part);last=at;}}
layerOrder(R.fragment,"vec4 plant(","// Procedural",["bark(p,hip+vec2(.08","bark(p,sh2,el2","leaf(p,sh2","bark(p,hip,chest","ink(vec3(.96,.84,.34)","bark(p,hip+vec2(-.09","bark(p,sh1,el1","leaf(p,sh1"]);
layerOrder(R.fragment,"vec4 golem(","vec4 attackFx(",["rock(p,(hip+legR)","rock(p,shR","rock(p,hip,","rock(p,head,","ink(vec3(.93,.69,.22)","rock(p,(hip+legL)","rock(p,shL"]);
