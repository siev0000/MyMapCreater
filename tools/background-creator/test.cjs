const assert=require("node:assert/strict"),M=require("./background-model.js");const s=M.normalize();assert.deepEqual(M.normalize(JSON.parse(JSON.stringify(s))),s);assert.equal(M.normalize({width:9999}).width,2048);assert.equal(M.normalize({pixel:0}).pixel,1);assert.deepEqual(M.size(s),[512,192]);assert.equal(M.offset("ground",1025,1024),1);assert.equal(M.offset("background",100,1024),35);assert.equal(M.offset("sky",100,1024),8);assert.throws(()=>M.normalize({code:{sky:"x".repeat(100001)}}));for(const k of M.layers){assert.match(M.source(s,k),/void main\(\)/);assert.match(M.source(s,k),/mod\(p\.x,n\)/);}
assert.equal(Object.keys(M.themes).length,39);for(const id of Object.keys(M.themes)){const st=M.normalize({theme:id});assert.equal(st.theme,id);assert.deepEqual(M.normalize(JSON.parse(JSON.stringify(st))),st);for(const k of M.layers){const src=M.source(st,k);assert.match(src,/void main\(\)/);assert.ok(!src.includes('undefined'));}}
assert.equal(M.normalize().mode,"layers");
assert.equal(M.normalize({theme:"poison-swamp"}).mode,"legacy");
const forest=M.normalize({...M.preset("forest"),environment:["poison-swamp"],extras:["road-2"]});
assert.equal(forest.baseTerrain,"forest");assert.deepEqual(forest.environment,["poison-swamp"]);assert.deepEqual(forest.extras,["road-2"]);
assert.equal(M.filename(forest),"forest+road-2+poison-swamp");
assert.match(M.source(forest,"ground"),/terrainBaseMain/);
assert.notEqual(M.source(forest,"ground"),M.source(M.normalize(M.preset("forest")),"ground"));
assert.deepEqual(M.normalize({...forest,extras:["road-1","road-3"]}).extras,["road-3"]);
for(const id of Object.keys(M.themes)){const p=M.normalize(M.preset(id));assert.deepEqual(M.normalize(JSON.parse(JSON.stringify(p))),p);for(const k of M.layers){const src=M.source(p,k);assert.equal([...src.matchAll(/\bvoid main\s*\(/g)].length,1);assert.ok(!src.includes("undefined"));assert.equal(src.split("{").length,src.split("}").length);}}
