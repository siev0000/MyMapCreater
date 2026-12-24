/* Unit and effect composition: preview only. Never draw into the renderer/export canvas. */
const PhysicalUnitPreview=(()=>{
 const clamp=(v,lo,hi,def)=>{const n=Number(v);return Number.isFinite(n)?Math.max(lo,Math.min(hi,n)):def;};
 const isGaze=id=>/^utility-undead-fear(?:-art)?-v1$/.test(id);
 const isBanshee=id=>/^utility-undead-banshee(?:-art)?-v1$/.test(id);
 const isStatus=id=>/^utility-status-[a-z-]+-v1$/.test(id);
 const isEmbrace=id=>/^utility-undead-embrace(?:-ghoul|-spectral)?-v1$/.test(id);
 const isPull=id=>/^utility-undead-pull(?:-ghoul|-spectral)?-v1$/.test(id);
 function pullDepth(time,duration,motion){
  const q=clamp((time/duration-motion.start)/(motion.end-motion.start),0,1,0);
  return q*q*(3-2*q);
 }
 const isUndead=id=>/^utility-(?:pending-undead-(?:wraith|skull)|undead-(?:wraith|wisp|swarm|skull|skull-pack)-v1)$/.test(id);
 function undeadLimit(p){
  if(!isUndead(p?.shaderPresetId)||!p.shaderLayers?.some(l=>l.code?.includes("/* undead-fit */")))return null;
  return (typeof UtilityUndead!=="undefined"?UtilityUndead:require("./utility-undead.js")).sizeLimit;
 }
 function isPhysical(p){
  if(p?.engine!=="shader")return false;
  const id=p.shaderPresetId||"";
  return /^physical-(?:v1|elemental-v1|breath-v\d+)_/.test(id)&&!!PhysicalCatalog.fromId(id)||
   /^shooting-trial_/.test(id)||isUndead(id)||isPull(id)||isStatus(id)||isEmbrace(id)||isBanshee(id)||isGaze(id);
 }
 // Catalog placement is a preview hint. It does not change animation data.
 let magicRecords;
 function magicRecord(p){
  if(p?.engine!=="shader"||!p.shaderPresetId||typeof ShaderStudio==="undefined")return null;
  magicRecords??=new Map(ShaderStudio.records.map(r=>[r.id,r]));
  return magicRecords.get(p.shaderPresetId);
 }
 function supports(p){return !!magicRecord(p)||isPhysical(p)}
 function magicPlacement(r){
  const hint=r.placement||"";
  if(r.name==="落下火球"||/^(術者.*→|左→右|指定経路|出発→|術者前方)/.test(hint))return "path";
  if(/^術者/.test(hint))return "caster";
  return "target";
 }
 function magicAnchors(mode){
  if(mode==="caster")return {origin:-.22,target:.96,centerOnCaster:true};
  if(mode==="target")return {origin:-.96,target:.22,centerOnTarget:true};
  return {origin:-.72,target:.72};
 }
 // Read contact coordinates once on activation. Never attach synthetic hits to the project.
 function anchors(p,catalog){
  const id=p.shaderPresetId||"";
  const record=magicRecord(p);
  if(record)return magicAnchors(magicPlacement(record));
  if(/^physical-(?:elemental|breath)-/.test(id))
   return magicAnchors(catalog.fromId(id)?.attack?.startsWith("burst-")?"target":"path");
  if(id.startsWith("shooting-trial_")){
   // Falling shots use a ground contact at (.26, -.80) in shooting-trial.js.
   return id.split("_")[2]==="fall" ? {origin:-.8,target:.26,groundY:-.8} : {origin:-.8,target:.8};
  }
  if(isGaze(id))return (typeof UtilityUndead!=="undefined"?UtilityUndead:require("./utility-undead.js")).gaze;
  // Match the centre line of sound-pulse (rrWave).
  if(isBanshee(id))return {origin:-.73,target:.79};
  if(isStatus(id)||isEmbrace(id))return {origin:-.96,target:.22,centerOnTarget:true};
  if(isPull(id)){
   const {pull}=typeof UtilityUndead!=="undefined"?UtilityUndead:require("./utility-undead.js");
   return {origin:-.96,target:.31,groundY:pull.ground,pull};
  }
  if(isUndead(id))return {origin:-.72,target:.72,limit:undeadLimit(p)};
  const o=catalog.fromId(id),a=catalog.attacks.find(r=>r.id===o?.attack);
  if(!a)return {origin:-.65,target:.65};
  const ranged=["射撃","投擲","斬撃波"].includes(a.category);
  const origin=ranged?-.68:0;
  const recipe=catalog.build({...o,hit:"flash"});
  const hits=recipe.composition.parts.filter(r=>r.partId==="hit-flash");
  const target=hits.length?hits.reduce((sum,r)=>sum+r.x,0)/hits.length:.55;
  const limit=p.shaderLayers?.some(l=>l.code?.includes("/* swept-trial-fit */"))?catalog.sweptTrialFitLimit(o):null;
  return {origin,target,limit};
 }
 function duelLayout(w,h,v,points,size,scale){
  const span=Math.min(w,h)*.5*Math.min(clamp(size,10,150,88)/100,points.limit??Infinity)*scale;
  // Keep both feet level and leave room for the two extended hands, even in narrow frames.
  const height=Math.min(v.height,w*.66),margin=height*.29,gap=height*.76;
  const target=clamp(v.cx+span*points.target,margin+gap,w-margin,w-margin);
  const attacker=clamp(v.cx+span*points.origin,margin,target-gap,margin);
  const cy=points.groundY==null ? v.cy : clamp(v.cy-span*points.groundY-height/2,height/2,h-height/2,v.cy);
  return {attacker,target,height,cy};
 }
 function layout(w,h,unitPercent=100,powerPercent=100){
  const unit=clamp(unitPercent,50,150,100)/100,power=clamp(powerPercent,50,150,100)/100;
  return {cx:w/2,cy:h/2,height:Math.min(w,h)*.5*unit,effectScale:unit*power};
 }
 function silhouette(g,x,y,h){
  g.save();g.translate(x,y);g.scale(h/100,h/100);
  // Right-facing combat-ready human, 100 units high, center fixed.
  g.fillStyle="#536477";g.strokeStyle="#536477";g.lineJoin="round";g.lineCap="round";
  g.beginPath();g.ellipse(4,-39,9,11,.12,0,Math.PI*2);g.fill();
  g.beginPath();g.moveTo(-11,-27);g.lineTo(8,-28);g.lineTo(14,-5);g.lineTo(7,13);g.lineTo(-11,13);g.lineTo(-16,-9);g.closePath();g.fill();
  g.lineWidth=12;g.beginPath();g.moveTo(-8,8);g.lineTo(-17,29);g.lineTo(-20,44);g.moveTo(5,8);g.lineTo(13,27);g.lineTo(21,44);g.stroke();
  g.lineWidth=10;g.beginPath();g.moveTo(-11,-19);g.lineTo(-22,-3);g.lineTo(-13,8);g.moveTo(8,-19);g.lineTo(21,-9);g.lineTo(31,-12);g.stroke();
  g.fillRect(-26,43,15,7);g.fillRect(15,43,16,7);
  g.fillStyle="#78899b";g.beginPath();g.arc(7,-42,2,0,Math.PI*2);g.fill();g.restore();
 }
 function fitTrialPreviewScale(project,requested,catalog){
  let limit=undeadLimit(project);
  if(limit===null){
   if(!project?.shaderLayers?.some(l=>l.code?.includes("/* swept-trial-fit */")))return requested;
   limit=catalog.sweptTrialFitLimit(catalog.fromId(project.shaderPresetId));
  }
  if(limit===null)return requested;
  const rendered=Math.max(.1,Math.min(Number(project.size)/100||.88,limit));
  return Math.min(requested,limit/rendered);
 }
 // The source sheets face left. The duel renderer already mirrors the target.
 function drawReference(g,image,x,y,h,reverse){
  if(!image)return silhouette(g,x,y,h);
  const scale=Math.min(h/image.height,1.25*h/image.width);
  const w=image.width*scale,hh=image.height*scale;
  g.save();g.translate(x,y+h/2);
  if(!reverse)g.scale(-1,1);
  g.drawImage(image,-w/2,-hh,w,hh);g.restore();
 }
 function setup({preview,refresh}){
  const $=id=>document.getElementById(id),panel=$("physicalUnitPreviewPanel"),visible=$("physicalUnitVisible"),unit=$("physicalUnitScale"),power=$("physicalEffectScale"),unitValue=$("physicalUnitScaleValue"),powerValue=$("physicalEffectScaleValue"),total=$("physicalEffectTotal");
  const placement=$("physicalUnitLayout");
  const artwork=$("unitArtwork"),side=$("unitSide"),sheets={};
  const canPick=typeof AuraIntegrated!=="undefined"&&!!AuraIntegrated.setupSheet;
  let preferImages=null;
  const magicMode=$("unitMagicPlacement");
  magicMode.addEventListener("change",()=>{
   if(!magicRecord(activeProject))return;
   points=magicAnchors(magicMode.value);
   syncReference();refresh();
  });
  function syncReference(){
   if(!canPick)return;
   const duel=placement.value==="duel",enabled=active&&visible.checked&&artwork.checked;
   $("unitReferenceControls").hidden=!visible.checked;
   $("unitEditSide").hidden=!enabled||!duel;
   for(const key of ["caster","defender"]){
    const single=points?.centerOnCaster?"caster":"defender";
    $(key+"Picker").hidden=!enabled||key!==(duel?side.value:single);
    if(enabled&&(duel||key===single)){
     sheets[key]??=AuraIntegrated.setupSheet(key,refresh);
     sheets[key].init();
    }
   }
  }
  function person(g,key,x,y,h){
   drawReference(g,artwork.checked?sheets[key]?.image:null,x,y,h,$(key+"Reverse").checked);
  }
  artwork.addEventListener("change",()=>{preferImages=artwork.checked;syncReference();refresh()});
  side.addEventListener("change",syncReference);
  for(const key of ["caster","defender"])$(key+"Reverse").addEventListener("change",refresh);
  let points=null,active=false,planes=null,splitProject=null,activeProject=null;
  const mode=$("physicalDepthMode"),exportSide=$("physicalExportSide"),depthPanel=$("physicalDepthPanel"),depthStatus=$("physicalDepthStatus");
  function release(){if(planes)for(const r of Object.values(planes))r?.dispose();planes=null;splitProject=null;depthPanel.hidden=true;}
  function splitRecords(p){const o=PhysicalCatalog.fromId(p.shaderPresetId);if(!o||PhysicalCatalog.depthMode(o.attack)!=="both"||p.shaderLayers?.length!==1)return null;const full=PhysicalCatalog.build(o);if(p.shaderLayers[0].code!==full.source)return null;return Object.fromEntries(["back","front",...(o.hit!=="none"?["hit"]:[])].map(side=>[side,PhysicalCatalog.build(o,side)]));}
  function sideProject(p,r){return {...p,shaderLayers:[{...p.shaderLayers[0],code:r.source}],shaderPresetId:"",physicalDepthSide:r.side};}
  function exportProject(p){if(!planes||p!==splitProject)return null;const side=exportSide.value,entry=planes[side];if(!entry)return null;return {side,project:{...entry.project,physicalDepthSide:side,physicalBasePresetId:p.shaderPresetId},render:entry.render.bind(entry),canvas:entry.canvas};}
  const scratch=document.createElement("canvas");
  function update(){syncReference();placement.disabled=!visible.checked;const v=layout(1,1,unit.value,power.value);unitValue.textContent=unit.value+"%";powerValue.textContent=power.value+"%";const actual=fitTrialPreviewScale(activeProject,v.effectScale,PhysicalCatalog);total.textContent=Math.round(actual*100)+"%"+(actual<v.effectScale?"（枠内上限）":"");}
  function activate(p){
   release();
   const magic=magicRecord(p);
   const changed=activeProject?.shaderPresetId!==p?.shaderPresetId;
   active=supports(p);activeProject=active?p:null;panel.hidden=!active;
   $("unitMagicControls").hidden=!magic;
   artwork.checked=preferImages??!!(magic||isStatus(p?.shaderPresetId)||/^(physical-|shooting-trial_)/.test(p?.shaderPresetId));
   if(!active)return;
   if(magic&&changed)magicMode.value=magicPlacement(magic);
   points=magic?magicAnchors(magicMode.value):anchors(p,PhysicalCatalog);
   update();
   if(magic||!p.shaderPresetId.startsWith("physical-v1_"))return;
   const records=splitRecords(p);if(!records)return;planes={};try{for(const [side,r] of Object.entries(records)){const project=sideProject(p,r),renderer=ShaderStudio.createRenderer(project,r.source);planes[side]={...renderer,project};}splitProject=p;depthPanel.hidden=false;mode.value="combined";exportSide.value="front";$("physicalHitExport").disabled=!planes.hit;depthStatus.textContent="同一軌道の前後分割・ヒット別出力";}catch(e){release();depthPanel.hidden=false;depthStatus.textContent="前後分割失敗："+e.message;mode.value="combined";exportSide.value="front";}}
  function dispose(){release();active=false;activeProject=null;panel.hidden=true;}
  function compose(adapter,p,time=0){
   if(!active||!supports(p)||(!visible.checked&&!planes))return false;
   const w=preview.width,h=preview.height,v=layout(w,h,unit.value,power.value),g=preview.getContext("2d");
   g.clearRect(0,0,w,h);
   const actual=fitTrialPreviewScale(p,v.effectScale,PhysicalCatalog),dw=w*actual,dh=h*actual;
   let centerX=v.cx,centerY=v.cy;
   const draw=c=>g.drawImage(c,centerX-dw/2,centerY-dh/2,dw,dh);
   if(points.pull){
    const duel=placement.value==="duel";
    const pair=duelLayout(w,h,v,points,p.size,actual);
    const span=Math.min(w,h)*.5*actual*p.size/100;
    const x=duel?pair.target:v.cx,feet=pair.cy+pair.height*.5;
    const layer=p.shaderLayers?.[0];
    const start=layer?.start??0,end=layer?.end??1;
    const depth=layer?.visible===false?0:pullDepth(time-start*p.duration,(end-start)*p.duration,points.pull);
    if(duel)person(g,"caster",pair.attacker,pair.cy,pair.height);
    g.save();g.beginPath();g.rect(0,0,w,feet);g.clip();
    g.translate(x,pair.cy+pair.height*depth);g.scale(-1,1);
    person(g,"defender",0,0,pair.height);g.restore();
    g.drawImage(adapter.canvas,x-dw/2,feet+span*points.groundY-dh/2,dw,dh);
    return true;
   }
   function drawUnits(){
    if(!visible.checked)return;
    const duel=placement.value==="duel";
    if(!duel&&points.eyeX==null){person(g,points.centerOnCaster?"caster":"defender",v.cx,v.cy,v.height);return;}
    const pair=duelLayout(w,h,v,points,p.size,actual);
    person(g,"caster",pair.attacker,pair.cy,pair.height);
    if(points.eyeX!=null){
     // Match the right-facing silhouette's eye regardless of effect zoom.
     const span=Math.min(w,h)*.5*actual*p.size/100;
     centerX=pair.attacker+.07*pair.height-span*points.eyeX;
     centerY=pair.cy-.42*pair.height+span*points.eyeY;
    }
    if(!duel)return;
    if(points.centerOnTarget)centerX=pair.target;
    if(points.centerOnCaster)centerX=pair.attacker;
    g.save();g.translate(pair.target,pair.cy);g.scale(-1,1);
    person(g,"defender",0,0,pair.height);g.restore();
   }
   if(planes&&splitProject===p){for(const item of AuraIntegrated.order(mode.value)){if(item==="unit"){drawUnits();}else{planes[item].render(time);draw(planes[item].canvas);}}if(mode.value==="combined"&&planes.hit){planes.hit.render(time);draw(planes.hit.canvas);}return true;}
   drawUnits();draw(adapter.canvas);return true;
  }
  // Measure the unscaled effect, never the silhouette or the display-only transform.
  function rangeContext(adapter,w,h){
   if(scratch.width!==w)scratch.width=w;if(scratch.height!==h)scratch.height=h;
   const g=scratch.getContext("2d",{willReadFrequently:true});g.clearRect(0,0,w,h);g.drawImage(adapter.canvas,0,0,w,h);return g;
  }
  for(const el of [visible,placement,unit,power,mode])el.addEventListener("input",()=>{update();refresh();});
  function battleImage(key){
   if(!canPick)return null;
   sheets[key]??=AuraIntegrated.setupSheet(key,refresh);
   sheets[key].init();
   return sheets[key].image;
  }
  update();return {activate,dispose,compose,rangeContext,exportProject,battleImage};
 }
 return {isPhysical,supports,pullDepth,layout,anchors,duelLayout,fitTrialPreviewScale,setup};
})();
if(typeof module!=="undefined")module.exports=PhysicalUnitPreview;
