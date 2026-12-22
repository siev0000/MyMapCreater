const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const L=require('./effect-layout.js');
assert.deepEqual(L.fitSize(128,128,300,160,'fit'),{width:160,height:160});
assert.deepEqual(L.fitSize(256,128,120,200,'fit'),{width:120,height:60});
assert.deepEqual(L.fitSize(64,128,100,100,'200%'),{width:128,height:256});
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
assert.equal(new Set(ids).size,ids.length);
for(const id of ['preview','codeFrame','canvasStage','codeStage','settingsScroll','play','runCode','status','codeStatus','zoom','properties','project','layers'])assert.ok(ids.includes(id),id);
for(const tab of ['layers','output','save','code']){assert.ok(html.includes('data-settings-tab="'+tab+'"'));assert.ok(html.includes('data-settings-pane="'+tab+'"'))}
assert.ok(html.includes('data-tool-home'));assert.ok(html.includes('value="fit" selected'));
console.log('layout tests passed');

for(const id of ["engineSelect","extEngine"])assert.ok(html.includes('<input type="hidden" id="'+id+'" value="shader">'));
const layoutSource=fs.readFileSync(path.join(__dirname,'effect-layout.js'),'utf8');
assert.match(layoutSource,/header\.addEventListener\('change',\(\)=>setEngine\(header\.value\)\);/);
assert.match(layoutSource,/else setEngine\('shader'\);/);
assert.doesNotMatch(html,/<select[^>]+id="(?:engineSelect|extEngine)"|描画エンジン|extComparePrevious/);
const modes=require('./external-model.js').modes;
for(const engine of modes)assert.equal(L.projectEngine({engine},modes),engine);
assert.equal(L.projectEngine({version:1,layers:[{}]},modes),'canvas');
for(const data of [null,{}, {engine:'unknown',layers:[]},{engine:'code'}])assert.throws(()=>L.projectEngine(data,modes));
assert.match(layoutSource,/if\(notify\)document\.dispatchEvent\(new CustomEvent\('effect-engine-change',\{detail:engine\}\)\)/);

for(const tab of ['shader-magic','shader-layers','shader-output','shader-save'])assert.ok(html.includes('data-settings-tab="'+tab+'"'));
for(const id of ['shaderMagicPrev','shaderMagicNext','shaderCSOriginal','shaderCSData','canvasCSOriginal','canvasCSData','externalLoop','externalZoom','externalBackground'])assert.ok(ids.includes(id),id);
const ref=require('./cs-magic-reference.js');const M=require('./magic-catalog.js');assert.equal(Object.keys(ref.rows).length,24+Object.keys(M.rows).length);for(const r of M.records)if(!r.id.startsWith('magic-trial-'))assert.ok(ref.rows[r.id],r.id);assert.ok(ids.includes('shaderAttribute'));assert.ok(ids.includes('shaderCSLink'));assert.equal(ref.rows['thunder-many'].original,'');assert.equal(ref.rows['thunder-blue-jet'].data,'');

const V=require('./effect-view-state.js');assert.equal(V.normalize({engine:'bad'}).engine,'shader');assert.equal(V.normalize({shaderTab:'magic',shaderLoaded:'thunder-ball-lightning'}).shaderLoaded,'thunder-ball-lightning');assert.equal(V.normalize({shaderLoaded:'invalid'}).shaderLoaded,'');

assert.equal(V.normalize({shaderMagic:'magic-cs-234',shaderLoaded:'magic-cs-234',canvasMagic:'magic-cs-234'}).shaderLoaded,'magic-cs-234');assert.equal(V.normalize({canvasMagic:'magic-cs-234'}).canvasMagic,'');

// Keep the category selector in one persistent toolbar.
const toolbar=html.match(/<nav id="effectModeBar"[\s\S]*?<\/nav>/)[0];
assert.match(toolbar,/id="shaderCategory"/);
assert.doesNotMatch(html,/effectDemoLinks|thrust-comparison-|thrust-reference-preview|aura-preview\.html|backup\/melee/);

// Skip unavailable entries, keep the empty original-shape option, and wrap both ways.
const choice={selectedIndex:0,options:[false,true,false].map(skip=>({matches:()=>skip}))};
assert.equal(L.nextChoice(choice,1),2);
assert.equal(L.nextChoice(choice,-1),2);
choice.selectedIndex=2;
assert.equal(L.nextChoice(choice,1),0);
choice.disabled=true;
assert.equal(L.nextChoice(choice,1),-1);
choice.disabled=false;
choice.options.pop();
choice.selectedIndex=0;
assert.equal(L.nextChoice(choice,-1),-1);
