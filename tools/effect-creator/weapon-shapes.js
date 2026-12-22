// Shared weapon templates contain only numeric geometry, never shader code.
const WeaponShapes=(()=>{
 const outlines=typeof WeaponOutlines!=="undefined"?WeaponOutlines:require("./weapon-outlines.js");
 const mesh=typeof WeaponVertices!=="undefined"?WeaponVertices:require("./weapon-vertices.js");
 const types={
  ...outlines.shapes,
  sword:{title:"剣",id:"weapon-sword-profile"},
  hammer:{title:"ハンマー",id:"weapon-hammer-profile"},
  thrust:{title:"尖形",id:"weapon-point-profile"}
 };
 const fields=["reach","peakAt","radius","bend"];
 function prefix(type){return EffectComponents.profilePrefixes[types[type].id]}
 function typeOf(layer){
  return Object.keys(types).find(type=>fields.every(k=>Number.isFinite(layer?.values?.[prefix(type)+k])));
 }
 function fromPart(part){
  const type=Object.keys(types).find(k=>types[k].id===part.partId);
  if(!type)throw Error("武器形状を選んでください");
  return validate({version:1,shapes:[{type,name:part.displayName||types[type].title,...part.params}]})[0];
 }
 function fromValues(type,name,values){
  return {type,name,...Object.fromEntries(fields.map(k=>[k,values[prefix(type)+k]])),...vertexValues(values)};
 }
 function vertexValues(s){return s.vertices?.length?{vertices:s.vertices.map(row=>row.slice())}:{}}
 function uniforms(shape){
  return {...Object.fromEntries(fields.map(k=>[prefix(shape.type)+k,shape[k]])),...vertexValues(shape)};
 }
 function validate(data){
  if(data?.version!==1||!Array.isArray(data.shapes)||!data.shapes.length||data.shapes.length>500)throw Error("武器形状JSONは version 1、1〜500件で指定してください");
  const seen=new Set();
  return data.shapes.map((s,i)=>{
   const name=typeof s?.name==="string"?s.name.trim():"",type=s?.type;
   if(!name||name.length>80||typeof type!=="string"||!Object.hasOwn(types,type))throw Error((i+1)+"件目の武器種または形状名が不正です");
   const key=type+"/"+name;
   if(seen.has(key))throw Error("形状名の重複："+name);
   seen.add(key);
   for(const p of EffectComponents.get(types[type].id,1).params){
    if(!Number.isFinite(s[p.id])||s[p.id]<p.min||s[p.id]>p.max)throw Error(name+" の"+p.name+"は "+p.min+"〜"+p.max+" です");
   }
   if(s.vertices!==undefined)mesh.resolve(types[type].id,s);
   return fromValues(type,name,uniforms(s));
  });
 }
 function compile(shape){
  const C=EffectComponents,id=types[shape.type].id,d=C.get(id,1);
  const c=C.create(d.duration,"SIDE");
  c.name=shape.name;c.parts=[C.instance(id,"weapon",0,d.duration)];
  return C.compile(c,{editableThrust:true});
 }
 // The component shader deliberately clears both endpoints of its timeline.
 function renderStill(renderer,duration){renderer.render(duration*.5)}
 function apply(shape,old,layer){
  const from=typeOf(old),motion=old&&EffectComponents.weaponMotion(old.code);
  const clean=old?EffectComponents.plainProfile(old.code):null;
  const code=from===shape.type?clean:motion?
   (motion==='突き'?EffectComponents.shapeOnThrust:EffectComponents.shapeOnSwing)(clean,types[from]?.id,types[shape.type].id):compile(shape).source;
  if(code.length>100000)throw Error("武器を含む描画コードが上限を超えました");
  return layer({...old,code,name:motion?shape.name+"（"+motion+"）":shape.name,values:{...old?.values,vertices:[],...uniforms(shape)}});
 }
 function storageKey(p){return p==="uThrust_"?"MyMapCreater.thrustShapes.v1":"MyMapCreater."+p+"Shapes.v1"}
 function localShapes(){
  const result=[];
  for(const type of Object.keys(types)){
   const list=JSON.parse(localStorage.getItem(storageKey(prefix(type)))||"[]");
   if(!Array.isArray(list))throw Error("端末の保存形状を読み込めません");
   for(const row of list)result.push(fromValues(type,row.name,row.values));
  }
  return result.length?validate({version:1,shapes:result}):[];
 }
 const lastKey="MyMapCreater.lastWeaponShape.v1";
 const localId=s=>JSON.stringify(["端末保存",s.type,s.name]);
 function lastSaved(){try{return localStorage.getItem(lastKey)}catch{return null}}
 let shared=[];
 function templates(p){return shared.filter(shape=>prefix(shape.type)===p)}
 // Presets reuse the same component IDs and shader functions as the base outlines.
 function library(query="",base=shared){
  const result=[],last=lastSaved();
  const catalog=new Map(base.map(s=>[localId(s),s]));
  let saved=[];
  try{saved=localShapes()}catch{ /* The layer picker reports storage errors. Keep the built-ins available. */ }
  for(const shape of saved)catalog.set(localId(shape),shape);
  for(const shape of catalog.values()){
   if(types[shape.type].retired)continue;
   const d=EffectComponents.get(types[shape.type].id,1);
   if(query&&!(shape.name+" "+d.name+" "+d.id+" "+d.description).toLowerCase().includes(query))continue;
   const params={...Object.fromEntries(fields.map(k=>[k,shape[k]])),...vertexValues(shape)};
   result.push({...d,name:shape.name,weaponParams:params,weaponShape:shape,localShape:saved.includes(shape),lastSaved:localId(shape)===last});
  }
  return catalog.size?result:null;
 }
 function saveLocal(type,name,values){
  const [shape]=validate({version:1,shapes:[fromValues(type,name,values)]});
  const key=storageKey(prefix(type)),list=JSON.parse(localStorage.getItem(key)||"[]");
  name=shape.name;
  const old=list.find(s=>s.name===name);
  if(old&&!confirm("端末の「"+name+"」を上書きしますか？"))return false;
  if(old)old.values=uniforms(shape);else list.push({name,values:uniforms(shape)});
  localStorage.setItem(key,JSON.stringify(list));
  try{localStorage.setItem(lastKey,localId(shape))}catch{ /* The shape itself is already saved. */ }
  document.dispatchEvent(new CustomEvent("weapon-shape-saved",{detail:shape}));
  return true;
 }
 function setup({current,change}){
  const $=id=>document.getElementById(id),picker=$("weaponShape");
  if(!picker)return;
  const status=$("weaponStatus"),file=$("weaponFile");
  let options=[],imported=false;
  function report(s){status.textContent=s}
  function refresh(saved){
   const previous=saved?localId(saved):picker.value||lastSaved();
   picker.replaceChildren();options=[];
   function group(title,items){
    items=items.filter(s=>!types[s.type].retired);
    if(!items.length)return;
    const g=document.createElement("optgroup");g.label=title;
    for(const s of items){
     const key=JSON.stringify([title,s.type,s.name]);
     g.append(new Option(types[s.type].title+" ／ "+s.name,key));
     options.push(s);
    }
    picker.append(g);
   }
   group(imported?"読込JSON":"共通",shared);
   try{group("端末保存",localShapes())}catch(e){report(e.message)}
   if([...picker.options].some(o=>o.value===previous))picker.value=previous;
   document.dispatchEvent(new CustomEvent("weapon-library-updated"));
  }
  let trial=null;
  const trialButton=$("weaponPreview");
  function stopTrial(){
   if(trial)document.dispatchEvent(new CustomEvent("weapon-preview-end"));
  }
  function preview(part){
   let renderer;
   try{
    const base=options[picker.selectedIndex];
    if(!base)throw Error("形状を選んでください");
    const shape=part?{...base,...part.params}:base;
    const {composition,source}=compile(shape);
    const selected=part||composition.parts[0];
    if(!part){for(const key of fields)selected.params[key]=base[key];Object.assign(selected.params,vertexValues(base))}
    selected.displayName=base.name;
    const config={width:640,height:640,duration:composition.duration,size:100,speed:1,glow:65,seed:1,
     color:"#8fbbe0",core:"#ffffff",shaderLayers:[{code:source,values:uniforms(shape)}]};
    renderer=ShaderStudio.createRenderer(config,source);
    renderStill(renderer,config.duration);
    document.dispatchEvent(new CustomEvent("weapon-preview",{detail:{
     part:selected,canvas:renderer.canvas,
     apply(values){Object.assign(selected.params,values);preview(selected)},
     finish(){trial=null;trialButton.textContent="試写";$("weaponSave").textContent="選択レイヤーの形状保存";report("")}
    }}));
    trial=selected;trialButton.textContent="試写終了";$("weaponSave").textContent="試写中の形状保存";report(base.name+" を試写中（未適用）");
   }catch(e){stopTrial();report(e.message)}
   finally{renderer?.dispose()}
  }
  picker.onchange=()=>preview();
  trialButton.onclick=()=>trial?stopTrial():preview();
  function run(add){
   try{
    const s=options[picker.selectedIndex];if(!s)throw Error("形状を選んでください");
    const old=current();
    if(!add&&!old)throw Error("適用するレイヤーを選んでください");
    if(!add&&!typeOf(old)&&!EffectComponents.weaponMotion(old.code)&&!confirm("「"+old.name+"」の描画を「"+s.name+"」に置き換えます。位置・時間・倍率は維持します。"))return;
    const shape=trial?{...s,...trial.params}:s;
    stopTrial();change(shape,add);report(s.name+(add?" を追加しました":" を適用しました"));
   }catch(e){report(e.message)}
  }
  $("weaponAdd").onclick=()=>run(true);
  $("weaponApply").onclick=()=>run(false);
  $("weaponSave").onclick=()=>{
   const base=options[picker.selectedIndex];
   const item=trial?{name:base.name,code:"",values:uniforms({...base,...trial.params})}:current(),type=typeOf(item);
   if(!type){report("形状部品または自由形状刺突のレイヤーを選択してください");return}
   const name=prompt("形状名",EffectComponents.weaponMotion(item.code)?item.name.replace(/（(?:突き|斬撃|打撃)）$/,""):item.name)?.trim();if(!name)return;
   try{
    if(!saveLocal(type,name,item.values))return;
    picker.value=JSON.stringify(["端末保存",type,name]);report(name+" を端末に保存しました");
   }catch(e){report(e.message)}
  };
  $("weaponImport").onclick=()=>file.click();
  file.onchange=async()=>{
   const f=file.files[0];file.value="";if(!f)return;
   try{
    if(f.size>1024*1024)throw Error("JSONは1MB以内です");
    shared=validate(JSON.parse((await f.text()).replace(/^\uFEFF/,"")));
    stopTrial();imported=true;refresh();report(shared.length+"件を一時読込しました");
   }catch(e){report(e.message)}
  };
  $("weaponExport").onclick=()=>{
   try{
    if(!shared.length)throw Error("共通JSONの読込後に出力してください");
    const all=new Map(shared.map(s=>[s.type+"/"+s.name,s]));
    const local=localShapes();
    if(local.some(s=>all.has(s.type+"/"+s.name))&&!confirm("出力するJSONでは同じ武器種・同名の形状を端末保存の値に置き換えますか？"))return;
    for(const s of local)all.set(s.type+"/"+s.name,s);
    const shapes=validate({version:1,shapes:[...all.values()]});
    const blob=new Blob([JSON.stringify({version:1,shapes},null,2)+"\n"],{type:"application/json"});
    const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="weapon-shapes.json";a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);report(shapes.length+"件を出力しました");
   }catch(e){report(e.message)}
  };
  document.addEventListener("weapon-shape-saved",e=>refresh(e.detail));
  window.addEventListener("storage",e=>{if(!e.key||e.key.endsWith("Shapes.v1"))refresh()});
  refresh();
  fetch("./weapon-shapes.json",{cache:"no-cache"}).then(r=>{
   if(!r.ok)throw Error("武器形状JSONの取得失敗 "+r.status);
   return r.json();
  }).then(data=>{if(!imported){shared=validate(data);refresh()}}).catch(e=>{if(!imported)report(e.message)});
 }
 return {setup,fromPart,renderStill,library,templates,saveLocal,apply,typeOf,validate,storageKey,localShapes,uniforms,fromValues};
})();
if(typeof module!=="undefined")module.exports=WeaponShapes;
