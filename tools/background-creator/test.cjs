const assert=require("node:assert/strict"),M=require("./background-model.js");const s=M.normalize();assert.deepEqual(M.normalize(JSON.parse(JSON.stringify(s))),s);assert.equal(M.normalize({width:9999}).width,2048);assert.equal(M.normalize({pixel:0}).pixel,1);assert.deepEqual(M.size(s),[512,192]);assert.equal(M.offset("ground",1025,1024),1);assert.equal(M.offset("background",100,1024),35);assert.equal(M.offset("sky",100,1024),8);assert.throws(()=>M.normalize({code:{sky:"x".repeat(100001)}}));for(const k of M.layers){assert.match(M.source(s,k),/void main\(\)/);assert.match(M.source(s,k),/mod\(p\.x,n\)/);}
assert.equal(Object.keys(M.themes).length,46);for(const id of Object.keys(M.themes)){const st=M.normalize({theme:id});assert.equal(st.theme,id);assert.deepEqual(M.normalize(JSON.parse(JSON.stringify(st))),st);for(const k of M.layers){const src=M.source(st,k);assert.match(src,/void main\(\)/);assert.ok(!src.includes('undefined'));}}
assert.equal(M.normalize().mode,"layers");
assert.equal(M.normalize({theme:"poison-swamp"}).mode,"legacy");
const forest=M.normalize({...M.preset("forest"),environment:["poison-swamp"],extras:["road-2"]});
assert.equal(forest.baseTerrain,"forest");assert.deepEqual(forest.environment,["poison-swamp"]);assert.deepEqual(forest.extras,["road-2"]);
assert.equal(M.filename(forest),"forest+road-2+poison-swamp");
assert.match(M.source(forest,"ground"),/terrainBaseMain/);
assert.notEqual(M.source(forest,"ground"),M.source(M.normalize(M.preset("forest")),"ground"));
assert.deepEqual(M.normalize({...forest,extras:["road-1","road-3"]}).extras,["road-3"]);
for(const id of Object.keys(M.themes)){const p=M.normalize(M.preset(id));assert.deepEqual(M.normalize(JSON.parse(JSON.stringify(p))),p);for(const k of M.layers){const src=M.source(p,k);assert.equal([...src.matchAll(/\bvoid main\s*\(/g)].length,1);assert.ok(!src.includes("undefined"));assert.equal(src.split("{").length,src.split("}").length);}}

assert.equal(Object.keys(M.weather).length,17);
assert.equal(M.normalize().weather,"none");
assert.equal(M.normalize({weather:"rain",weatherOpacity:110,weatherSpeed:.1}).weatherOpacity,100);
assert.equal(M.normalize({weather:"rain",weatherSpeed:.1}).weatherSpeed,.25);
const catalog=require("../effect-creator/magic-catalog.js");
const lightning=require("../effect-creator/lightning-presets.js");
const fs=require("node:fs"),path=require("node:path");
const studio=new Function("MagicCatalog","LightningEffects",fs.readFileSync(path.join(__dirname,"../effect-creator/shader-studio.js"),"utf8")+"\nreturn ShaderStudio;")(catalog,lightning);
for(const id of Object.keys(M.weather)){const s=M.normalize({weather:id});const p=M.weatherSettings(s,studio);if(id==="none"){assert.equal(p,null);continue;}assert.ok(p.shaderLayers[0].code.includes("p.x*=1.12"));assert.deepEqual(M.normalize(JSON.parse(JSON.stringify(s))),s);for(const k of M.layers)assert.equal(M.source(s,k),M.source(M.normalize(),k));}

for(const id of Object.keys(M.themes)){const p=M.normalize(M.preset(id)),s=M.editableScene(p),legacy=M.editableScene({schema:1,theme:id});assert.equal(s.mode,"layers");assert.equal(s.theme,s.baseTerrain);assert.equal(legacy.baseTerrain,p.baseTerrain);assert.deepEqual(legacy.environment,p.environment);assert.deepEqual(legacy.extras,p.extras);assert.equal(legacy.special,p.special);assert.equal(legacy.landmark,p.landmark);assert.deepEqual(M.editableScene(JSON.parse(JSON.stringify(s))),s);for(const k of M.layers)assert.equal(M.source(s,k),M.source(p,k));}
const changed=M.editableScene({...forest,baseTerrain:"desert",weather:"rain"});assert.equal(changed.theme,"desert");assert.deepEqual(changed.extras,["road-2"]);assert.deepEqual(changed.environment,["poison-swamp"]);assert.equal(changed.weather,"rain");
assert.equal(M.editableScene({theme:"forest",code:{ground:"void main(){}"}}).code.ground,"void main(){}");

for(const [key,options] of Object.entries(M.sceneryCatalog))for(const id of Object.keys(options)){const s=M.editableScene({[key]:id});assert.equal(s[key],id);assert.deepEqual(M.editableScene(JSON.parse(JSON.stringify(s))),s);for(const k of M.layers){const src=M.source(s,k);assert.equal([...src.matchAll(/\bvoid main\s*\(/g)].length,1);assert.ok(!src.includes("undefined"));}}
assert.equal(M.animated(M.editableScene({motion:"auto"})),true);
assert.equal(M.animated(M.editableScene({motion:"auto",interior:"house"})),false);

const batchBase=M.editableScene({baseTerrain:"forest",weather:"rain",period:"night",extras:["road-2"],season:"winter",code:{ground:"void main(){}"}});
const beforeBatch=JSON.stringify(batchBase);
const jobs=M.batchPlan(batchBase,["forest","desert","forest","unknown"],["night","day","day"],{keep:true});
assert.equal(jobs.length,4);assert.equal(JSON.stringify(batchBase),beforeBatch);
for(const job of jobs){assert.equal(job.state.weather,"none");assert.deepEqual(job.state.code,{});assert.deepEqual(job.state.extras,["road-2"]);assert.equal(job.state.season,"winter");}
const allJobs=M.batchPlan(batchBase,M.groups.base,Object.keys(M.batchPeriods));
assert.equal(allJobs.length,75);assert.equal(new Set(allJobs.map(x=>x.id)).size,75);
for(const job of allJobs){assert.equal(job.state.season,"normal");assert.deepEqual(job.state.extras,[]);assert.equal(job.state.weather,"none");for(const k of M.layers)assert.match(M.source(job.state,k),/void main\(\)/);}
assert.throws(()=>M.batchPlan(batchBase,[],["day"]));
assert.throws(()=>M.batchPlan(batchBase,["forest"],[]));
assert.throws(()=>M.batchPlan({interior:"temple"},["forest"],["day"]));

assert.equal(M.sceneLoop.duration,4);assert.equal(M.sceneLoop.frames,12);
assert.equal(M.scenePhase(1),0);assert.equal(M.sceneFramePhase(12),0);
assert.ok(M.sceneFramePhase(11)<1);assert.equal(M.advanceScenePhase(0,4),0);
for(const baseTerrain of M.groups.base)for(const motion of Object.keys(M.sceneryCatalog.motion))for(const disaster of Object.keys(M.sceneryCatalog.disaster)){const s=M.editableScene({baseTerrain,motion,disaster});for(const k of M.layers){const src=M.source(s,k);assert.equal([...src.matchAll(/\bvoid main\s*\(/g)].length,1);assert.ok(!/p\.[xy]\*\d+\.\s*[+-]\s*uSceneTime/.test(src));}}
for(const [options,k] of [[{disaster:"fire"},"background"],[{disaster:"eruption"},"background"],[{disaster:"typhoon"},"sky"],[{motion:"cloud"},"sky"]]){const src=M.source(M.editableScene(options),k);assert.match(src,/float t=fract\(uSceneTime\)/);assert.match(src,/mix\(tex\(q\+d\*t,/);assert.match(src,/smoothstep\(0\.,1\.,t\)/);}
const ease=t=>t*t*(3-2*t),field=(x,y)=>Math.sin(x*1.13+y*.57)*.3+Math.cos(y*1.7-x*.4)*.2+.5;
function loopSample(x,y,t,dx,dy){t=M.scenePhase(t);return (1-ease(t))*field(x+dx*t,y+dy*t)+ease(t)*field(x+dx*(t-1),y+dy*(t-1));}
for(const [dx,dy] of [[0,-3],[2,0],[-1.5,0]])for(let i=0;i<100;i++){const x=i*.731,y=i*.327,e=1e-6,a=loopSample(x,y,0,dx,dy),b=loopSample(x,y,1-e,dx,dy),c=loopSample(x,y,e,dx,dy);assert.equal(loopSample(x,y,1,dx,dy),a);assert.ok(Math.abs(a-b)<1e-5);assert.ok(Math.abs((c-a)/e-(a-b)/e)<1e-4);}

assert.equal(M.editableScene().imageFormat,"png");
assert.equal(M.editableScene().webpQuality,100);
assert.equal(M.editableScene({imageFormat:"jpg",webpQuality:110}).imageFormat,"png");
assert.equal(M.editableScene({webpQuality:0}).webpQuality,1);
const webpScene=M.editableScene({baseTerrain:"forest",imageFormat:"webp",webpQuality:87});
assert.equal(M.imageSpec(webpScene).mime,"image/webp");assert.equal(M.imageSpec(webpScene).quality,.87);
assert.deepEqual(M.editableScene(JSON.parse(JSON.stringify(webpScene))),webpScene);
for(const job of M.batchPlan(webpScene,M.groups.base,Object.keys(M.batchPeriods))){assert.equal(job.state.imageFormat,"webp");assert.equal(job.state.webpQuality,87);}
(async()=>{for(const format of ["png","webp"]){const spec=M.imageSpec({imageFormat:format,webpQuality:87});const blob=await M.encodeImage({toBlob(cb,mime,q){assert.equal(mime,spec.mime);assert.equal(q,spec.quality);cb({type:mime});}},spec);assert.equal(blob.type,spec.mime);}
await assert.rejects(M.encodeImage({toBlob(cb){cb({type:"image/png"});}},M.imageSpec(webpScene)));
await assert.rejects(M.encodeImage({toBlob(cb){cb(null);}},M.imageSpec(webpScene)));
})().catch(e=>{console.error(e);process.exitCode=1;});

const allAssetBase=M.editableScene({baseTerrain:"forest",interior:"temple",imageFormat:"webp",webpQuality:82,seed:123,weather:"rain",extras:["road-2"],code:{ground:"void main(){}"}});
const allAssetSnapshot=JSON.stringify(allAssetBase),allAssets=M.allAssetPlan(allAssetBase);
assert.deepEqual(M.allAssetSummary(allAssetBase),{staticSets:169,animatedSets:9,weatherSets:16,total:194,images:448});
assert.equal(new Set(allAssets.map(j=>j.id)).size,194);assert.equal(JSON.stringify(allAssetBase),allAssetSnapshot);
for(const j of allAssets){const s=j.state;assert.equal(s.imageFormat,"webp");assert.equal(s.webpQuality,82);assert.equal(s.seed,123);assert.deepEqual(s.code,{});if(j.kind==="animated")assert.ok(M.animated(s));if(j.kind==="weather")assert.ok(M.weatherSettings(s,studio));for(const k of M.layers){const src=M.source(s,k);assert.equal([...src.matchAll(/\bvoid main\s*\(/g)].length,1);assert.ok(!src.includes("undefined"));}}

assert.deepEqual(M.exportKeys,["background","ground","prop1","prop2","prop3","prop4","prop5"]);
assert.equal(M.assetFile(M.assetName(M.editableScene()),"background","webp"),"平地_背景.webp");
assert.equal(M.assetFile("森","prop2","png"),"森_設置物2.png");
const splitScene=M.editableScene({settlement:"village",props:"flowers"});
assert.match(M.renderSource(splitScene,"prop1"),/float wall=/);
assert.match(M.renderSource(splitScene,"prop2"),/hh\*\.7/);
assert.doesNotMatch(M.renderSource(splitScene,"background"),/float wall=/);
assert.match(M.renderSource(M.editableScene({baseTerrain:"mountain"}),"sky"),/smoothstep\(\.62,\.76,p.y\)/);
const assetPaths=new Set();
for(const job of M.allAssetPlan(allAssetBase)){const l=M.assetLayout(job);for(const k of job.kind==="weather"?["still","sheet"]:M.activeExportKeys(job.state)){const f=job.kind==="weather"?l.prefix+(k==="sheet"?"_シート":"")+".webp":M.assetFile(l.prefix,k,"webp",job.kind==="animated");const path=l.dir+"/"+f;assert.ok(!assetPaths.has(path));assetPaths.add(path);}for(const k of M.renderKeys){const src=M.renderSource(job.state,k);assert.equal([...src.matchAll(/\bvoid main\s*\(/g)].length,1);assert.ok(!src.includes("undefined"));}}
assert.equal(assetPaths.size,448);

assert.deepEqual(M.activeExportKeys(M.editableScene()),["background","ground"]);
assert.deepEqual(M.activeExportKeys(M.editableScene({props:"flowers"})),["background","ground","prop1"]);
const maxProps=M.editableScene({settlement:"village",props:"trees",special:"wetland",extras:["rock-wall"],environment:["fumarole"]});
assert.equal(M.propPlan(maxProps).length,5);assert.equal(M.activeExportKeys(maxProps).length,7);
assert.equal(M.propPlan(M.editableScene({props:"trees",propDensity:0})).length,0);
assert.equal(M.propPlan(M.editableScene({settlement:"village",buildingDensity:0})).length,0);
assert.equal(M.propPlan(M.editableScene({interior:"temple",settlement:"village"})).length,0);

const underwater=M.editableScene({baseTerrain:"underwater",imageFormat:"webp"});
assert.equal(underwater.baseTerrain,"underwater");
assert.equal(M.terrainName("underwater"),"海域");
assert.deepEqual(M.editableScene(JSON.parse(JSON.stringify(underwater))),underwater);
assert.deepEqual(M.activeExportKeys(underwater),["background","ground"]);
assert.notEqual(M.source(underwater,"sky"),M.source(M.editableScene({baseTerrain:"sea"}),"sky"));
assert.match(M.source(underwater,"sky"),/float rays=/);
assert.match(M.source(underwater,"ground"),/float sand=/);
const aquaticJobs=M.allAssetPlan(underwater).filter(j=>j.id.startsWith("terrain/base/underwater/"));
assert.equal(aquaticJobs.length,3);
for(const j of aquaticJobs){assert.equal(M.assetLayout(j).prefix,"海域");assert.equal(M.assetFile("海域","background","webp"),"海域_背景.webp");}

const shrineMarkers={
 "twilight-tree":{ground:"float roots=",background:"float trunkCenter=",sky:"vec3 c=mix(vec3(.82,.43,.25)"},
 "twilight-tree-top":{ground:"float thinVine=",background:"float bank=",sky:"vec3 horizon="},
 "sun-mountain":{ground:"float fissure=",background:"float seamX=",sky:"float halo="},
 "sun-mountain-summit":{ground:"float fissure=",background:"float cloud=",sky:"float distanceToLimb="},
 "star-crater":{ground:"vec3 heat=",background:"float bowl=",sky:"float glow="},
 "cosmic-sea":{ground:"float spiral=",background:"float disk=",sky:"float arms="}
};
for(const [id,markers] of Object.entries(shrineMarkers)){
 const s=M.editableScene({...M.preset(id),shrineArtMode:"glsl"});
 for(const [layer,marker] of Object.entries(markers))assert.ok(M.renderSource(s,layer).includes(marker));
 assert.deepEqual(M.activeExportKeys(s),["background","ground"]);
 assert.equal(s.baseTerrain,id);
 assert.equal(s.landmark,"");
 assert.equal(M.allAssetPlan(s).filter(j=>j.id.startsWith("terrain/base/"+id+"/")).length,3);
 // Explicitly selecting another base preserves that base's ground.
 const other=M.editableScene({...s,baseTerrain:"desert"});
 assert.ok(!M.source(other,"ground").includes(markers.ground));
}

for(const id of ["cosmic-sea-inner","twilight-tree-inner","star-crater-inner","sun-mountain-inner"]){
 const s=M.editableScene({baseTerrain:id,landmark:"twilight-tree"});
 assert.equal(s.landmark,"");assert.equal(s.baseTerrain,id);
 assert.deepEqual(M.activeExportKeys(s),["background","ground"]);
 assert.deepEqual(M.editableScene(JSON.parse(JSON.stringify(s))),s);
 assert.notEqual(M.source(M.editableScene({...s,shrineArtMode:"glsl"}),"ground"),M.source(M.editableScene({...M.preset(id.replace(/-inner$/,"")),shrineArtMode:"glsl"}),"ground"));
 assert.equal(M.allAssetPlan(s).filter(j=>j.id.startsWith("terrain/base/"+id+"/")).length,3);
}

const goldenTop=M.editableScene({...M.preset("twilight-tree-top"),shrineArtMode:"glsl"});
const goldenInner=M.editableScene({baseTerrain:"twilight-tree-inner",shrineArtMode:"glsl"});
assert.match(M.source(goldenTop,"ground"),/crownLeaf/);
assert.doesNotMatch(M.source(goldenTop,"ground"),/goldenFlower/);
assert.match(M.source(goldenTop,"background"),/float vineX=/);
assert.match(M.source(goldenTop,"background"),/float bank=/);
assert.doesNotMatch(M.source(goldenTop,"background"),/goldenFlower/);
assert.match(M.source(goldenTop,"sky"),/vec3 horizon=/);
assert.match(M.source(goldenInner,"background"),/goldenWood/);
assert.match(M.source(goldenInner,"sky"),/float shafts=/);
const summitSky=M.source(M.editableScene(M.preset("sun-mountain-summit")),"sky");
assert.match(summitSky,/float radius=max\(7\.5,aspect\*aspect\*\.75\)/);
for(const aspect of [.25,1,8/3,16]){
 const radius=Math.max(7.5,aspect*aspect*.75),limb=.67;
 const edge=limb+radius-Math.sqrt(radius*radius-(aspect*.5)**2);
 assert.ok(edge>=limb&&edge<1);
 assert.ok(limb+radius>1);
}

assert.deepEqual(M.groups.landmark,[]);
for(const [oldId,id,base] of [["twilight-tree","twilight-tree-top","forest"],["sun-mountain","sun-mountain-summit","mountain"],["star-crater","star-crater","mountain"],["cosmic-sea","cosmic-sea","sea"]]){
 const s=M.editableScene({mode:"layers",theme:base,baseTerrain:base,landmark:oldId});
 assert.equal(s.baseTerrain,id);assert.equal(s.landmark,"");
 assert.deepEqual(M.editableScene(JSON.parse(JSON.stringify(s))),s);
 assert.equal(M.editableScene({schema:1,theme:oldId}).baseTerrain,oldId);
}

for(const [id,marker] of Object.entries({"twilight-tree":"float wood=0.","sun-mountain":"float peak=","star-crater":"float bowl=","cosmic-sea":"float island="})){
 const s=M.editableScene({baseTerrain:id,shrineArtMode:"glsl"});
 assert.equal(s.baseTerrain,id);assert.equal(s.landmark,"");
 assert.ok(M.renderSource(s,"background").includes(marker));
 assert.match(M.renderSource(s,"background"),/exteriorOver/);
}

for(const id of M.shrineArtIds){
 const s=M.editableScene({baseTerrain:id,shrineArtMode:"original"});
 assert.deepEqual(M.shrineArtPlan(s),{id,path:"shrine-art/"+id+".webp"});
 assert.equal(s.shrineArtMode,"original");
 assert.match(M.renderSource(s,"background"),/gl_FragColor=vec4\(0\.\)/);
 const pure=M.editableScene({...s,shrineArtMode:"glsl"});
 assert.equal(M.shrineArtPlan(pure),null);
 assert.notEqual(M.renderSource(pure,"background"),M.renderSource(s,"background"));
 for(const k of ["ground","sky"])assert.equal(M.renderSource(pure,k),M.renderSource(s,k));
 assert.equal(M.shrineArtPlan(M.editableScene({...s,interior:"temple"})),null);
 assert.deepEqual(M.editableScene(JSON.parse(JSON.stringify(pure))),pure);
 const calls=[],img={naturalWidth:200,naturalHeight:200};
 const ctx={save(){calls.push("save");},restore(){calls.push("restore");},fillRect(...args){calls.push(["terrain",...args]);},beginPath(){},ellipse(...args){calls.push(["shadow",...args]);},fill(){},drawImage(...args){calls.push(args);}};
 const r=M.shrineArtRect(s,200,200);
 assert.equal(M.drawShrineArt(ctx,s,img),true);
 assert.equal(calls[0],"save");
 assert.deepEqual(calls.slice(-2),[[img,r.x,r.y,r.w,r.h],"restore"]);
 assert.ok(calls.some(c=>Array.isArray(c)&&c[0]==="terrain"));
 assert.equal(calls.filter(c=>Array.isArray(c)&&c[0]==="shadow").length,3);
 assert.equal(ctx.imageSmoothingEnabled,false);
 assert.equal(M.drawShrineArt(ctx,pure,img),false);
 for(const dims of [[256,1024],[2048,128],[1024,384]])for(const groundHeight of [10,40]){
  const st=M.editableScene({...s,width:dims[0],height:dims[1],groundHeight});
  const q=M.shrineArtRect(st,200,200);
  assert.ok(q.x>=0&&q.y>=0&&q.x+q.w<=st.width&&q.y+q.h<=st.height);
  assert.equal(q.w,q.h);const baseline=st.height*(1-groundHeight/100);
  assert.ok(q.y+q.h>baseline);
  assert.ok(Math.abs(q.y+q.h-baseline-Math.min(Math.round(st.height-baseline),Math.max(1,Math.round(q.h*.075))))<=.5);
  const contact=M.shrineContactPlan(st,q);
  assert.ok(contact.cx-contact.half>=0&&contact.cx+contact.half<=st.width);
  assert.ok(contact.rise>0&&contact.base-contact.rise>=0&&contact.bottom>contact.base&&contact.bottom<=st.height);
 }
 const batch=M.batchPlan(pure,[id],["day"])[0];
 assert.equal(batch.state.shrineArtMode,"generated");
 assert.equal(M.batchPlan(pure,[id],["day"],{keep:true})[0].state.shrineArtMode,"glsl");
}
for(const id of ["grassland"])
 assert.equal(M.shrineArtPlan(M.editableScene({baseTerrain:id})),null);
for(const job of M.allAssetPlan(M.editableScene({shrineArtMode:"glsl"})))if(M.shrineArtId(job.state))assert.equal(job.state.shrineArtMode,"generated");

for(const id of M.shrineArtIds){
 const st=M.editableScene({baseTerrain:id});
 assert.equal(st.shrineArtMode,"generated");
 assert.deepEqual(M.shrineGroundPlan(st),{id,path:id==="twilight-tree"?"shrine-ground/twilight-tree-forest-floor.png":"shrine-ground/"+id+".png"});
 assert.match(M.renderSource(st,"ground"),/gl_FragColor=vec4\(0\.\)/);
 assert.deepEqual(M.shrineGroundRect(st),{x:0,y:0,w:1024,h:384});
 const calls=[],img={naturalWidth:2048,naturalHeight:768},icon={naturalWidth:200,naturalHeight:200};
 const ctx={save(){calls.push("save");},restore(){calls.push("restore");},drawImage(...a){calls.push(a);}};
 assert.equal(M.drawShrineGround(ctx,st,img),true);
 assert.deepEqual(calls,["save",[img,0,0,1024,384],"restore"]);
 const r=M.shrineGeneratedArtRect(st,200,200);
 calls.length=0;
 if(id==="cosmic-sea"){
  assert.equal(M.shrineArtPlan(st),null);
  assert.equal(M.drawShrineArt(ctx,st,icon),false);
  assert.deepEqual(calls,[]);
 }else{
  assert.equal(M.drawShrineArt(ctx,st,icon),true);
  assert.deepEqual(calls,["save",[icon,...Object.values(id==="twilight-tree"?M.shrineSceneArtRect(st,200,200):r)],"restore"]);
 }
 assert.equal(M.shrineLayerOffset(st,"background",100,1024),id==="cosmic-sea"?100:35);
 assert.equal(M.shrineLayerOffset(st,"sky",100,1024),8);
 const old=M.editableScene({...st,shrineArtMode:"original"});
 assert.equal(M.shrineGroundPlan(old),null);
 assert.equal(M.shrineLayerOffset(old,"background",100,1024),35);
 assert.notEqual(M.renderSource(st,"ground"),M.renderSource(old,"ground"));
 assert.equal(M.renderSource(st,"sky"),M.renderSource(old,"sky"));
 assert.deepEqual(M.editableScene(JSON.parse(JSON.stringify(st))),st);
 for(const dims of [[256,1024],[2048,128],[1024,384]])for(const groundHeight of [10,20,40]){
  const s=M.editableScene({...st,width:dims[0],height:dims[1],groundHeight});
  const r=M.shrineGroundRect(s),c=M.shrineGeneratedArtRect(s,200,200),surface=M.shrineGroundSurface(s);
  assert.equal(r.y+r.h,s.height);
  assert.equal(r.w,s.width);
  assert.ok(surface>0&&surface<s.height);
  assert.ok(c.x>=0&&c.x+c.w<=s.width);
  if(id==="cosmic-sea"||id==="twilight-tree")assert.ok(c.y>=0);
  else {
   const top={"twilight-tree":0,"sun-mountain":12/768,"star-crater":135/768}[id];
   const bottom={"twilight-tree":872/887,"sun-mountain":760/768,"star-crater":701/768}[id];
   assert.ok(c.y+c.h*top>=-1);
   assert.ok(Math.abs(c.y+c.h*bottom-(surface+Math.min(s.height-surface,Math.max(2,s.height*.015))))<=1);
  }
  assert.equal(c.w,c.h);
 }
}
for(const id of ["grassland"])
 assert.equal(M.shrineGroundPlan(M.editableScene({baseTerrain:id})),null);

for(const period of ["day","sunset","night"]){
 const s=M.editableScene({baseTerrain:"twilight-tree-inner",period}),pure=M.editableScene({...s,shrineArtMode:"glsl"});
 assert.deepEqual(M.shrineArtPlan(s),{id:"twilight-tree-inner",path:"shrine-art/twilight-tree-interior.png"});
 assert.deepEqual(M.shrineGroundPlan(s),{id:"twilight-tree-inner",path:"shrine-ground/twilight-tree-interior-flat.png"});
 assert.equal(M.shrineGroundPlan(pure),null);
 assert.equal(M.shrineArtPlan(pure),null);
 assert.equal(M.shrineArtPlan(M.editableScene({...s,interior:"temple"})),null);
 assert.notEqual(M.renderSource(s,"background"),M.renderSource(pure,"background"));
 assert.equal(M.renderSource(s,"sky"),M.renderSource(pure,"sky"));
 assert.notEqual(M.renderSource(s,"ground"),M.renderSource(pure,"ground"));
 assert.equal(M.shrineLayerOffset(s,"background",100,1024),35);
 assert.deepEqual(M.shrineSceneArtRect(s,2048,768),{x:0,y:0,w:1024,h:384});
 const img={naturalWidth:2048,naturalHeight:768},calls=[],ctx={save(){},restore(){},drawImage(...a){calls.push(a);}};
 assert.equal(M.drawShrineArt(ctx,s,img),true);
 assert.deepEqual(calls,[[img,0,0,1024,384]]);
 assert.equal(M.drawShrineArt(ctx,pure,img),false);
 assert.equal(M.batchPlan(s,["twilight-tree-inner"],[period])[0].state.shrineArtMode,"generated");
}
assert.equal(M.shrineImagePaths.length,27);
assert.equal(new Set(M.shrineImagePaths).size,26);

for(const [id,art] of Object.entries({"twilight-tree-inner":"twilight-tree-interior","twilight-tree-top":"twilight-tree-top","sun-mountain-inner":"sun-mountain-interior","sun-mountain-summit":"sun-mountain-summit","star-crater-inner":"star-crater-interior","cosmic-sea-inner":"cosmic-sea-interior"}))for(const period of ["day","sunset","night"]){
 const s=M.editableScene({baseTerrain:id,period}),old=M.editableScene({...s,shrineArtMode:"original"}),pure=M.editableScene({...s,shrineArtMode:"glsl"});
 assert.deepEqual(M.shrineArtPlan(s),{id,path:"shrine-art/"+art+".png"});
 assert.deepEqual(M.shrineArtPlan(old),{id,path:"shrine-art/"+art+".png"});assert.equal(M.shrineGroundPlan(old),null);assert.equal(M.shrineArtPlan(pure),null);assert.equal(M.shrineGroundPlan(pure),null);
 assert.equal(M.renderSource(s,"sky"),M.renderSource(pure,"sky"));assert.equal(M.renderSource(old,"ground"),M.renderSource(pure,"ground"));
 assert.match(M.renderSource(s,"ground"),/gl_FragColor=vec4\(0\.\)/);
 assert.match(M.renderSource(s,"background"),/gl_FragColor=vec4\(0\.\)/);
 if(id==="cosmic-sea-inner"){
  assert.match(M.renderSource(pure,"background"),/cosmicOver/);
  assert.notEqual(M.renderSource(s,"background"),M.renderSource(pure,"background"));
 }
 const alt=M.editableScene({...s,shrineGroundVariant:"roots"}),isTree=id.startsWith("twilight-tree");
 assert.deepEqual(M.shrineGroundVariants(s),isTree?["flat","roots"]:[]);
 assert.equal(M.shrineGroundPlan(s).path,isTree?"shrine-ground/twilight-tree-interior-flat.png":"shrine-ground/"+(id==="sun-mountain-summit"?"sun-mountain-interior":art)+".png");
 assert.equal(M.shrineGroundPlan(alt).path,isTree?"shrine-ground/twilight-tree-interior-roots.png":M.shrineGroundPlan(s).path);
 assert.equal(M.assetName(alt),M.assetName(s)+(isTree?"+根の足場":""));
 assert.deepEqual(M.editableScene(JSON.parse(JSON.stringify(alt))),alt);
 assert.equal(M.batchPlan(alt,[id],[period],{keep:true})[0].state.shrineGroundVariant,"roots");
 assert.equal(M.batchPlan(alt,[id],[period])[0].state.shrineGroundVariant,"flat");
 assert.equal(M.shrineGroundPlan(M.editableScene({...s,interior:"temple"})),null);
 for(const st of [s,alt]){const calls=[],img={naturalWidth:2048,naturalHeight:768},ctx={save(){},restore(){},drawImage(...a){calls.push(a);}};assert.ok(M.drawShrineGround(ctx,st,img));assert.deepEqual(calls,[[img,0,0,1024,384]]);assert.ok(M.shrineGroundSurface(st)>0&&M.shrineGroundSurface(st)<st.height);}
}
assert.equal(M.editableScene({shrineGroundVariant:"invalid"}).shrineGroundVariant,"flat");

for(const id of M.shrineArtIds)for(const period of ["day","sunset","night"]){
 const s=M.editableScene({baseTerrain:id,period}),split=id!=="cosmic-sea"&&id!=="twilight-tree";
 assert.equal(!!M.shrineSurroundingsPlan(s),split);
 assert.deepEqual(M.activeExportKeys(s),split?["background","ground","prop1"]:["background","ground"]);
 if(split){assert.equal(M.propPlan(s)[0].label,"神域本体");assert.equal(M.shrineSurroundingsPlan(s).path,"shrine-art/"+id+"-surroundings-medium.png");}
 for(const mode of ["original","glsl"]){const old=M.editableScene({...s,shrineArtMode:mode});assert.equal(M.shrineSurroundingsPlan(old),null);assert.deepEqual(M.activeExportKeys(old),["background","ground"]);}
}

 // Medium exteriors: asset modes, visible silhouette fit, foreground mask and background ridge.
 for(const [id,top,bottom,ridge] of [["sun-mountain",12/768,760/768,628/768],["star-crater",135/768,701/768,603/768]]){
  const iw=id==="twilight-tree"?1774:2048,ih=id==="twilight-tree"?887:768;
  for(const period of ["day","sunset","night"])for(const [width,height] of [[1024,384],[256,1024],[2048,128]])for(const groundHeight of [10,20,40]){
   const st=M.editableScene({baseTerrain:id,period,width,height,groundHeight}),g=M.shrineGroundSurface(st),r=M.shrineGeneratedArtRect(st,iw,ih),b=M.shrineSurroundingsRect(st,2048,768);
   assert.equal(M.shrineArtPlan(st).path,"shrine-art/"+id+"-object-medium.png");
   assert.equal(M.shrineArtPlan({...st,shrineArtMode:"original"}).path,"shrine-art/"+id+".webp");
   assert.ok(r.x>=0&&r.x+r.w<=st.width&&r.y+r.h*top>=-1);
   if(id==="twilight-tree"){
    assert.ok(M.shrineImagePaths.includes("shrine-art/twilight-tree-object-medium.png"));
    assert.ok(Math.abs(r.w-2*r.h)<=1);
    assert.ok(r.y>=0&&r.y+r.h<=st.height);
   }
   assert.ok(Math.abs(r.y+r.h*bottom-(g+Math.min(st.height-g,Math.max(2,st.height*.015))))<=1);
   assert.ok(Math.abs(b.y+b.h*ridge-(g-st.height*.045))<=1);
   assert.ok(b.w>=st.width&&b.y+b.h>=g-1);
   const obj={naturalWidth:iw,naturalHeight:ih},ground={naturalWidth:2048,naturalHeight:768},calls=[];
   const ctx={globalCompositeOperation:"source-over",save(){},restore(){this.globalCompositeOperation="source-over";},drawImage(...a){calls.push([this.globalCompositeOperation,...a]);}};
   assert.ok(M.drawShrineArt(ctx,st,obj,ground));
   assert.deepEqual(calls,[["source-over",obj,r.x,r.y,r.w,r.h],["destination-out",ground,...Object.values(M.shrineGroundRect(st))]]);
   assert.equal(ctx.globalCompositeOperation,"source-over");
  }
 }

for(const period of ["day","sunset","night"]){
 const outer=M.editableScene({baseTerrain:"cosmic-sea",period}),inner=M.editableScene({baseTerrain:"cosmic-sea-inner",period});
 const interiorArt={id:"cosmic-sea-inner",path:"shrine-art/cosmic-sea-interior.png"};
 assert.equal(M.shrineArtPlan(outer),null);assert.deepEqual(M.shrineArtPlan(inner),interiorArt);
 assert.equal(M.drawShrineArt({},outer,{}),false);
 const calls=[],img={naturalWidth:2048,naturalHeight:768},ctx={save(){},restore(){},drawImage(...a){calls.push(a);}};
 assert.equal(M.drawShrineArt(ctx,inner,img),true);
 assert.deepEqual(calls,[[img,0,0,1024,384]]);
 assert.match(M.renderSource(outer,"background"),/void main\(\)\{gl_FragColor=vec4\(0\.\);\}/);
 assert.doesNotMatch(M.renderSource(outer,"background"),/exteriorOver|float island=/);
 assert.match(M.renderSource(inner,"background"),/gl_FragColor=vec4\(0\.\)/);
 assert.doesNotMatch(M.renderSource(inner,"background"),/cosmicOver/);
 const pure=M.editableScene({...inner,shrineArtMode:"glsl"});
 assert.match(M.renderSource(pure,"background"),/cosmicOver/);
 assert.match(M.renderSource(pure,"background"),/float caustic=/);
 assert.notEqual(M.renderSource(inner,"sky"),M.renderSource(outer,"sky"));
 assert.match(M.renderSource(outer,"sky"),/float arms=/);
 assert.match(M.renderSource(inner,"sky"),/vec3 cosmicStars/);
 assert.match(M.renderSource(inner,"sky"),/float cloudBand=/);
 assert.match(M.renderSource(inner,"sky"),/vec3 nebula=cosmicPalette\(hue\)/);
 assert.match(M.renderSource(inner,"sky"),/vec3 cosmicStarTint/);
 assert.match(M.renderSource(inner,"sky"),/vec3\(\.12,\.63,\.64\)/);
 assert.match(M.renderSource(inner,"sky"),/vec3\(\.82,\.57,\.24\)/);
 assert.doesNotMatch(M.renderSource(inner,"sky"),/float arms=|float spiral=|atan\(/);
 for(const mode of ["generated","original","glsl"]){
  const scene=M.editableScene({...inner,shrineArtMode:mode});
  assert.equal(M.renderSource(scene,"sky"),M.renderSource(inner,"sky"));
 }
 for(const st of [outer,inner]){
  assert.deepEqual(M.activeExportKeys(st),["background","ground"]);
  assert.ok(M.shrineGroundPlan(st));
  const art=st===inner?interiorArt:null;
  assert.deepEqual(M.shrineArtPlan(M.batchPlan(st,[st.baseTerrain],[period])[0].state),art);
  for(const job of M.allAssetPlan(st).filter(j=>j.state.baseTerrain===st.baseTerrain))assert.deepEqual(M.shrineArtPlan(job.state),art);
 }
 const overlay=M.editableScene({...outer,environment:["poison-swamp"]});
 assert.match(M.renderSource(overlay,"background"),/void terrainBaseMain/);
 assert.doesNotMatch(M.renderSource(overlay,"background"),/exteriorOver/);
 const legacy=M.normalize({theme:"cosmic-sea",shrineArtMode:"generated"});
 assert.equal(M.shrineArtPlan(legacy),null);assert.match(M.renderSource(legacy,"background"),/gl_FragColor=vec4\(0\.\)/);
}

 // Star crater interior: only the rear sky changes, the approved PNG layers stay independent.
 for(const mode of ["generated","original","glsl"])for(const period of ["day","sunset","night"]){
  const s=M.editableScene({baseTerrain:"star-crater-inner",shrineArtMode:mode,period});
  const src=M.renderSource(s,"sky");
  assert.match(src,/float relief=/);assert.match(src,/float facets=/);
  assert.match(src,/float overhead=/);assert.match(src,/vec3 mineral=/);
  assert.match(src,/float haze=/);assert.doesNotMatch(src,/float ridges=/);
  assert.equal([...src.matchAll(/\bvoid main\s*\(/g)].length,1);
  assert.equal(M.shrineArtPlan(s)?.path,mode==="glsl"?undefined:"shrine-art/star-crater-interior.png");
  assert.equal(M.shrineGroundPlan(s)?.path,mode==="generated"?"shrine-ground/star-crater-interior.png":undefined);
  assert.deepEqual(M.activeExportKeys(s),["background","ground"]);
  assert.notEqual(src,M.renderSource(M.editableScene({...s,baseTerrain:"star-crater"}),"sky"));
 }


// Preview restore preserves applied settings and selected view, but never resumes playback.
{
 const data=new Map(),store={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 const st=M.editableScene({baseTerrain:"twilight-tree",period:"night",weather:"rain",weatherOpacity:37,groundHeight:24,code:{sky:"void main(){}"},visible:{ground:false,background:true,sky:true}});
 const raw={version:1,state:st,tab:"sky",view:"prop1",seam:true,distance:133,weatherTime:1.2,sceneTime:2.1,playing:true};
 assert.equal(M.readPreview(store),null);
 assert.equal(M.writePreview(store,raw),true);
 const back=M.readPreview(store);
 assert.deepEqual(back.state,st);
 assert.equal(back.tab,"sky");assert.equal(back.view,"prop1");assert.equal(back.seam,true);
 assert.equal(back.distance,133);assert.equal(back.weatherTime,1.2);assert.equal(back.sceneTime,M.scenePhase(2.1));
 assert.equal(Object.hasOwn(back,"playing"),false);
 assert.equal(M.normalizePreview({...raw,tab:"bad",view:"bad",distance:-5,sceneTime:Infinity}).view,"all");
 assert.equal(M.normalizePreview({...raw,tab:"bad"}).tab,"scene");
 assert.equal(M.normalizePreview({...raw,distance:-5}).distance,0);
 assert.equal(M.normalizePreview({...raw,state:null}),null);
 assert.equal(M.normalizePreview({...raw,version:99}),null);
 data.set(M.previewStorageKey,"{");assert.equal(M.readPreview(store),null);
 const broken={getItem(){throw Error("denied");},setItem(){throw Error("quota");}};
 assert.equal(M.readPreview(broken),null);assert.equal(M.writePreview(broken,raw),false);
}

// Distant twilight forest contains its great tree: no independently scrolling duplicate prop.
for(const period of ["day","sunset","night"]){
 const st=M.editableScene({baseTerrain:"twilight-tree",period});
 assert.deepEqual(M.shrineArtPlan(st),{id:"twilight-tree",path:"shrine-art/twilight-tree-distant-forest.png"});
 assert.equal(M.shrineSurroundingsPlan(st),null);
 assert.deepEqual(M.activeExportKeys(st),["background","ground"]);
 assert.ok(M.shrineImagePaths.includes("shrine-art/twilight-tree-distant-forest.png"));
 assert.ok(M.shrineImagePaths.includes("shrine-art/twilight-tree-object-medium.png"));
 assert.equal(M.shrineLayerOffset(st,"background",100,1024),35);
 assert.equal(M.shrineLayerOffset(st,"ground",100,1024),100);
 const img={naturalWidth:2048,naturalHeight:768},calls=[],ctx={save(){},restore(){},drawImage(...a){calls.push(a);}};
 assert.ok(M.drawShrineArt(ctx,st,img));assert.deepEqual(calls,[[img,0,0,1024,384]]);
 assert.match(M.renderSource(st,"background"),/gl_FragColor=vec4\(0\.\)/);
 assert.equal(M.shrineArtPlan({...st,shrineArtMode:"original"}).path,"shrine-art/twilight-tree.webp");
 assert.equal(M.shrineArtPlan({...st,shrineArtMode:"glsl"}),null);
 assert.equal(M.shrineGroundPlan(st).path,"shrine-ground/twilight-tree-forest-floor.png");
 assert.ok(M.shrineImagePaths.includes("shrine-ground/twilight-tree.png"));
 assert.ok(M.shrineImagePaths.includes("shrine-ground/twilight-tree-forest-floor.png"));
 assert.equal(M.shrineGroundSurface(st),st.height*589/768);
 assert.equal(M.shrineArtPlan(M.batchPlan(st,["twilight-tree"],[period])[0].state).path,"shrine-art/twilight-tree-distant-forest.png");
 for(const job of M.allAssetPlan(st).filter(j=>j.state.baseTerrain==="twilight-tree"))assert.equal(M.shrineArtPlan(job.state).path,"shrine-art/twilight-tree-distant-forest.png");
}
