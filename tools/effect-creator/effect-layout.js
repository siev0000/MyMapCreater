/* Responsive workspace and shared preview positioning. */
const EffectLayout=(()=>{
function projectEngine(raw,modes){
 if(modes.includes(raw?.engine))return raw.engine;
 if((raw?.engine==="canvas"||raw?.engine==null)&&Array.isArray(raw?.layers))return "canvas";
 throw Error("エフェクト作品のJSONを選択してください");
}
function fitSize(w,h,aw,ah,zoom){const scale=zoom==="fit"?Math.min(aw/w,ah/h):parseInt(zoom,10)/100;const z=Number.isFinite(scale)&&scale>0?scale:1;return {width:Math.max(1,Math.floor(w*z)),height:Math.max(1,Math.floor(h*z))}}
// Move the existing inputs, rather than duplicate color state or change handlers.
function movePhysicalColors(doc,active){
 const $=id=>doc.getElementById(id),target=active?$("physicalColorFields"):$("extFields"),before=active?null:$("extAuraMix").parentElement;
 for(const id of ["extColor","extCore"]){
  const label=$(id).parentElement;
  if(label.parentElement!==target)target.insertBefore(label,before);
 }
}
// Read the current options on each step. Presets and local shapes can be rebuilt in place.
function nextChoice(select,dir){
 if(select.disabled)return -1;
 const options=select.options,n=options.length,current=select.selectedIndex;
 const start=current<0&&dir<0?0:current;
 for(let i=1;i<=n;i++){
  const index=(start+i*dir+n)%n,option=options[index];
  if(index===current)break;
  if(!option.matches(":disabled,[hidden],optgroup[disabled] option,optgroup[hidden] option,[data-placeholder]"))return index;
 }
 return -1;
}
function setupChoices(){
 for(const row of document.querySelectorAll("[data-choice]")){
  const select=row.querySelector("select");
  if(!select||row.querySelector("button"))continue;
  const buttons=[-1,1].map(dir=>{
   const button=document.createElement("button");
   button.type="button";
   button.textContent=dir<0?"◀":"▶";
   button.setAttribute("aria-label",(dir<0?"前の":"次の")+row.dataset.choice);
   button.setAttribute("aria-controls",select.id);
   button.onclick=()=>{
    const index=nextChoice(select,dir);
    if(index<0)return;
    select.selectedIndex=index;
    select.dispatchEvent(new Event("change",{bubbles:true}));
    sync();
   };
   row.append(button);
   return button;
  });
  function sync(){
   const disabled=nextChoice(select,1)<0;
   for(const button of buttons)if(button.disabled!==disabled)button.disabled=disabled;
  }
  select.addEventListener("change",sync);
  new MutationObserver(sync).observe(row,{childList:true,subtree:true,attributeFilter:["disabled","hidden"]});
  sync();
 }
}
function setup(onPreviewChanged){
setupChoices();
const tabs=[...document.querySelectorAll('[data-settings-tab]')],panes=[...document.querySelectorAll('[data-settings-pane]')],$=id=>document.getElementById(id),header=$('engineSelect');let canvasTab=EffectViewState.get().canvasTab,shaderTab='shader-'+EffectViewState.get().shaderTab;
const category=$('shaderCategory'),isPicker=k=>['shader-magic','shader-physical','shader-utility'].includes(k),categoryKey=c=>c==='magic'?'shader-magic':c==='physical'?'shader-physical':'shader-utility';
const savedCategory=EffectViewState.get().shaderCategory;category.value=shaderTab==='shader-physical'?'physical':shaderTab==='shader-magic'?'magic':shaderTab==='shader-utility'&&categoryKey(savedCategory)!=='shader-utility'?'shield':savedCategory;
let lastCategory=category.value;
function select(key,focus=false,notifyPreset=false){
 if(key==='preview'){
  for(const t of tabs){
   const active=t.dataset.settingsTab===key;
   t.setAttribute('aria-selected',String(active));t.tabIndex=active?0:-1;
   if(active&&focus)t.focus();
  }
  for(const pane of panes)pane.hidden=pane.dataset.settingsPane!==key;
  $('settingsScroll').scrollTop=0;
  return true;
 }
 if(key==='shader-magic'&&notifyPreset)key=categoryKey(category.value);
 if(notifyPreset&&isPicker(key)){const event=new CustomEvent('effect-preset-tab-request',{detail:key==='shader-utility'?category.value:key.slice(7),cancelable:true});if(!document.dispatchEvent(event)){category.value=lastCategory;return false;}}
 if(isPicker(key)){if(key!=='shader-utility')category.value=key.slice(7);lastCategory=category.value;EffectViewState.patch({shaderCategory:lastCategory});}
 $('shaderCategoryPicker').hidden=header.value!=='shader';
 $('openUndeadParts').hidden=category.value!=='undead';
 const shader=key.startsWith('shader-');if(shader){shaderTab=key;EffectViewState.patch({shaderTab:key.slice(7)})}else if(!['external','code'].includes(key)){canvasTab=key;EffectViewState.patch({canvasTab:key})}
 for(const t of tabs){const active=t.dataset.settingsTab===(isPicker(key)?'shader-magic':key);t.setAttribute('aria-selected',String(active));t.tabIndex=active?0:-1;if(active&&focus)t.focus()}
 for(const p of panes)p.hidden=p.dataset.settingsPane!==(shader?'external':key);for(const part of document.querySelectorAll('[data-ext-part]'))part.hidden=shader&&part.dataset.extPart!==key.slice(7);
 movePhysicalColors(document,key==='shader-physical');
 const code=key==='code',ext=key==='external'||shader;$('canvasStage').hidden=code||ext;$('canvasControls').hidden=code||ext;$('codeStage').hidden=!code;$('codeControls').hidden=!code;$('externalStage').hidden=!ext;$('externalControls').hidden=!ext;$('canvasHeaderControls').hidden=code||ext;$('externalHeaderControls').hidden=!ext;$('canvasSpeedSettings').hidden=code||ext;$('externalSpeedSettings').hidden=!ext;$('externalAudioToggle').closest('label').hidden=$('engineSelect').value!=='shader';document.dispatchEvent(new CustomEvent('effect-tab-change',{detail:ext?'external':key}));
 $('settingsScroll').scrollTop=0;onPreviewChanged();return true;
}
function setEngine(engine,notify=true){const mode=engine==='canvas'?'canvas':engine==='code'?'code':engine==='shader'?'shader':'external';header.value=engine;$('resumeEffect').hidden=engine==="shader";EffectViewState.patch({engine});document.querySelector('.settings-tabs').dataset.engineMode=mode;for(const t of tabs){const k=t.dataset.settingsTab;t.hidden=k==='preview'?false:mode==='canvas'?['external','code'].includes(k)||k.startsWith('shader-'):mode==='shader'?(!k.startsWith('shader-')||k==='shader-physical'):k!==mode;}select(mode==='canvas'?canvasTab:mode==='shader'?shaderTab:mode);if(notify)document.dispatchEvent(new CustomEvent('effect-engine-change',{detail:engine}));}
tabs.forEach(t=>{t.onclick=()=>select(t.dataset.settingsTab,false,true);t.onkeydown=e=>{const visible=tabs.filter(x=>!x.hidden),i=visible.indexOf(t);let n;if(e.key==='ArrowRight')n=(i+1)%visible.length;else if(e.key==='ArrowLeft')n=(i+visible.length-1)%visible.length;else if(e.key==='Home')n=0;else if(e.key==='End')n=visible.length-1;else return;e.preventDefault();select(visible[n].dataset.settingsTab,true,true)}});
category.onchange=()=>select(categoryKey(category.value),false,true);
$('resumeEffect').onclick=()=>{if(!header.disabled)setEngine('shader')};
header.addEventListener('change',()=>setEngine(header.value));if(new URLSearchParams(location.search).get('shooting')==='1'){shaderTab='shader-physical';setEngine('shader');const group=$('physicalGroup');if(group.value!=='射撃合成'){const open=()=>{group.value='射撃合成';group.dispatchEvent(new Event('change'));};if(header.disabled){const observer=new MutationObserver(()=>{if(!header.disabled){observer.disconnect();open();}});observer.observe(header,{attributes:true,attributeFilter:['disabled']});}else open();}}else setEngine('shader');EffectPreviewSettings.setup();
if(typeof ResizeObserver==='function')new ResizeObserver(onPreviewChanged).observe($('canvasStage'));else window.addEventListener('resize',onPreviewChanged);
}
return {fitSize,nextChoice,setup,movePhysicalColors,projectEngine};
})();
if(typeof module!=='undefined')module.exports=EffectLayout;
