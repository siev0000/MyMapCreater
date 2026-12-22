/* Presentation controls only. Legacy routing is limited to reviewed melee categories. */
const EffectPreviewSettings=(()=>{
 const meleeSpecial=new Set(["claw","fang","tail","tail-sweep","charge","wing","claw-heavy","charge-heavy","crush","claw-combo"]);
 function isMelee(a){return !!a&&(["斬撃","刺突","刺突Ⅱ","打撃"].includes(a.category)&&a.id!=="shock"||a.category==="特殊攻撃"&&meleeSpecial.has(a.id)||a.category==="触手攻撃"&&!a.id.endsWith("-field"));}
 function build(catalog,legacy,raw,version){const a=catalog.attacks.find(a=>a.id===raw.attack);return version==="legacy"&&isMelee(a)&&(!legacy.attacks||legacy.attacks.some(a=>a.id===raw.attack))?legacy.build(raw):catalog.build(raw);}
 // Move the original controls rather than cloning them; listeners and selected values stay attached.
 function setupCompactHeader(doc,media){
  const $=id=>doc.getElementById(id),resolution=$("headerResolution"),header=resolution.parentNode,slot=$("mobileHeaderSettings"),controls=[$("canvasHeaderControls"),$("externalHeaderControls")];
  const sync=()=>{
   if(media.matches){slot.hidden=false;for(const control of controls)if(control.parentNode!==slot)slot.append(control);}
   else{for(const control of controls)if(control.parentNode!==header)header.insertBefore(control,resolution);slot.hidden=true;}
  };
  if(typeof media.addEventListener==="function")media.addEventListener("change",sync);
  else if(typeof media.addListener==="function")media.addListener(sync);
  sync();
  return sync;
 }
 function setup(){
  const $=id=>document.getElementById(id),host=$("previewContextControls"),dialog=$("effectSettingsDialog");
  function sync(){
   const external=!$("externalStage").hidden,engine=$("engineSelect").value,shader=engine==="shader",tab=document.querySelector('[data-settings-tab][aria-selected="true"]')?.dataset.settingsTab;
   $("previewRangePanel").hidden=!(external&&(tab==="shader-output"||tab==="external"));
   host.hidden=!external||[$("physicalVersionPanel"),$("physicalUnitPreviewPanel"),$("auraUnitPanel"),$("previewRangePanel")].every(el=>el.hidden);
   host.dataset.engine=shader?"shader":engine;
  }
  if(typeof window.matchMedia==="function")setupCompactHeader(document,window.matchMedia("(max-width: 760px)"));
  $("effectSettingsOpen").onclick=()=>dialog.showModal();
  $("effectSettingsClose").onclick=()=>dialog.close();
  dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close();});
  $("effectPreviewReset").onclick=()=>{
   for(const [id,value] of [["physicalUnitLayout","duel"],["physicalUnitScale","100"],["physicalEffectScale","100"],["auraMode","combined"],["auraScale","85"],["auraX","0"],["auraY","0"],["speed","1"],["externalSpeed","1"],["zoom","fit"],["externalZoom","fit"],["background","checker"],["externalBackground","checker"]]){
    const el=$(id);el.value=value;el.dispatchEvent(new Event("input",{bubbles:true}));el.dispatchEvent(new Event("change",{bubbles:true}));
   }
   for(const id of ["physicalUnitVisible","auraUnitVisible"]){const el=$(id);el.checked=true;el.dispatchEvent(new Event("input",{bubbles:true}));}
   dialog.close();
  };
  document.addEventListener("effect-tab-change",sync);
  document.addEventListener("effect-engine-change",sync);
  const observer=new MutationObserver(sync);for(const id of ["physicalVersionPanel","physicalUnitPreviewPanel","auraUnitPanel","externalStage"])observer.observe($(id),{attributes:true,attributeFilter:["hidden"]});
  sync();
 }
 return {isMelee,build,setup,setupCompactHeader};
})();
if(typeof module!=="undefined")module.exports=EffectPreviewSettings;
