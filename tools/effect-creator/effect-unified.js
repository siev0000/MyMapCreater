/* One editor. The panel being edited owns the shared canvas and transport. */
const EffectUnified=(()=>{
 function keepWeaponSelection(path,type){
  const tab=path.find(el=>el.dataset?.studioTab);
  if(type==="click"&&path.some(el=>el.id==="libraryAdd"))return false;
  if(!tab||tab.dataset.studioTab==="library")return true;
  return type!=="click"&&!(type==="focusin"&&tab.getAttribute("aria-selected")==="true");
 }
 function setup(addPart,profileEditor,strokeTools){
  const $=id=>document.getElementById(id),main=$("effectMainWorkspace"),host=$("effectPartsWorkspace");
  const parts=$("effectModeParts"),edit=$("effectModeEditMagic"),status=$("effectModeStatus"),engine=$("engineSelect"),owner=$("previewOwner");
  const solo=$("weaponSolo"),panel=solo.closest(".preview");
  const openKey="effect-parts-open-v1";
  let restoreParts=false;
  try{restoreParts=sessionStorage.getItem(openKey)==="1"}catch{}
  function rememberOpen(open){try{sessionStorage.setItem(openKey,open?"1":"0")}catch{}}
  let finishTrial=null;
  function endSolo(){
   if(solo.hidden)return;
   finishTrial?.();finishTrial=null;
   solo.hidden=true;panel.classList.remove("weapon-solo","undead-solo");
   profileEditor.usePart(null,null);
   owner.textContent="プレビュー：エフェクト";
   document.dispatchEvent(new CustomEvent("effect-tab-change",{detail:"external"}));
  }
  const shared={profileEditor,endSolo,
   applyWeapon(part){
    if(!strokeTools?.available())throw Error("先に斬撃・刺突Ⅱ・打撃を選択してください");
    const shape=WeaponShapes.fromPart(part);
    endSolo();
    strokeTools.apply(shape);
    if(compact.matches)closeParts();
   },
   editWeapon(){if(!solo.hidden)$("editThrust").click()},
   showStill(canvas,title,weapon=false){
    if(!follow(false))return false;
    const out=$("weaponSoloCanvas"),ctx=out.getContext("2d");
    ctx.clearRect(0,0,out.width,out.height);
    if(weapon)ctx.drawImage(canvas,0,(canvas.height-out.height)/2,out.width,out.height,0,0,out.width,out.height);
    else ctx.drawImage(canvas,(out.width-out.height)/2,0,out.height,out.height);
    solo.hidden=false;panel.classList.add("weapon-solo");
    panel.classList.toggle("undead-solo",!weapon);
    host.shadowRoot.getElementById("libraryThrust").hidden=!weapon||!strokeTools?.available();
    owner.textContent="プレビュー："+title;
    document.dispatchEvent(new CustomEvent("effect-tab-change",{detail:"profile"}));
    return true;
   },
   showWeapon(part,canvas,apply){
    if(shared.showStill(canvas,"形状",true))profileEditor.usePart(part,apply);
   },
   showMini:()=>!host.hidden&&!host.shadowRoot.getElementById("studio-pane-library").hidden,
   addPart(compiled){
    if(engine.value!=="shader"||engine.disabled||!follow(false))throw Error("処理が完了してから追加してください");
    endSolo();addPart(compiled);
    $("tab-shader-layers").click();
    const list=$("shaderLayerList");list.closest("details").open=true;
    list.scrollTop=list.scrollHeight;
   },
   canvas:$("externalPreview"),play:$("externalPlay"),rewind:$("externalRewind"),seek:$("externalSeek"),time:$("externalTime"),
   speed:$("externalSpeed"),loop:$("externalLoop"),resize:()=>$("externalZoom").onchange()};
  let controller=null,loading=false,usingParts=false;
  const setStatus=s=>{status.textContent=s;status.hidden=!s};
  function follow(useParts){
   if(useParts)endSolo();
   if(usingParts===useParts)return true;
   if(engine.disabled||!controller?.canSwitch()){
    setStatus("処理が完了するまでお待ちください");return false;
   }
   usingParts=useParts;
   $("externalRewind").hidden=!useParts;
   document.body.dataset.previewOwner=useParts?"parts":"effect";
   owner.textContent=useParts?"プレビュー：部品・合成":"プレビュー：エフェクト";
   setStatus("");
   document.dispatchEvent(new CustomEvent("effect-tab-change",{detail:useParts?"component":"external"}));
   controller.setActive(useParts);
   if(useParts)shared.resize();
   return true;
  }
  document.addEventListener("weapon-preview",e=>{
   const {part,canvas,apply,finish}=e.detail;
   shared.showWeapon(part,canvas,apply);
   finishTrial=finish;
  });
  document.addEventListener("weapon-preview-end",endSolo);
  const compact=window.matchMedia("(max-height:620px) and (max-width:1199px), (max-width:760px)");
  function interact(event){
   const path=event.composedPath(),inStudio=event.currentTarget===host;
   if(finishTrial){
    if(path.some(el=>el.id==="weaponLibrary"))return;
    if(event.type==="click"||event.type==="input"||event.type==="change")endSolo();
   }
   if(host.hidden)return;
   if(compact.matches&&event.type==="click"&&path.some(el=>el.dataset?.settingsTab)){
    closeParts();return;
   }
   const addToParts=path.some(el=>el.id==="libraryAdd");
   // A scrollbar, tab strip or panel margin does not select the composition.
   // Only an activated tab or explicit add may leave a shape preview.
   if(inStudio&&shared.showMini()&&(!solo.hidden||["形状・武器","死霊"].includes(host.shadowRoot.getElementById("category").value))){
    if(keepWeaponSelection(path,event.type)){
     if(usingParts)follow(false);
     return;
    }
   }
   if(!inStudio){
    if(event.type==="focusin"&&!solo.hidden)return;
    endSolo();
   }
   const library=path.some(el=>el.id==="studio-pane-library"||el.id==="studio-tab-library");
   if(!follow(inStudio&&(!library||addToParts))){
    event.preventDefault();event.stopImmediatePropagation();
   }
  }
  for(const node of [host,$("effectSettings"),$("shaderCategoryPicker")]){
   for(const type of ["pointerdown","focusin","click","input","change"])node.addEventListener(type,interact,true);
  }
  // Use the existing playhead and loop preference. Leave the effect handlers intact.
  function forward(event,id){
   if(!usingParts)return;
   event.stopImmediatePropagation();
   if(!controller.canSwitch())return;
   const control=host.shadowRoot.getElementById(id);
   if(id==="seek"){control.value=shared.seek.value;control.oninput()}
   else control.click();
  }
  $("externalRewind").addEventListener("click",e=>forward(e,"reset"),true);
  shared.play.addEventListener("click",e=>forward(e,"play"),true);
  shared.seek.addEventListener("input",e=>forward(e,"seek"),true);

  async function mount(){
   if(controller)return;
   const [response]=await Promise.all([fetch("component-studio.html?v=wraith-1"),UndeadAtlas.prepare()]);
   if(!response.ok)throw Error("部品の読込失敗 ("+response.status+")");
   const doc=new DOMParser().parseFromString(await response.text(),"text/html");
   const layout=doc.querySelector(".layout"),original=doc.querySelector("style");
   if(!layout||!original)throw Error("部品の構造が不正です");
   const root=host.shadowRoot||host.attachShadow({mode:"open"});
   const style=document.createElement("style");
   // Import theme variables only. The document body owns viewport sizing, not the embedded panel.
   style.textContent=original.textContent.replace(/:root/g,":host")+`
    :host{display:flex;flex-direction:column;min-width:0;min-height:0;height:auto;overflow:hidden;background:var(--bg);color:var(--text)}
    .layout{display:flex;align-items:stretch;flex-direction:column;padding:0;margin:0;gap:0;max-width:none;min-height:0}
    .layout>.settings-panel{width:100%;flex:1;border:none}
    .library-action{flex-wrap:wrap;gap:4px}
    .library-action #libraryChoice{flex:1 0 100%}
    .library-action button{font-size:14px}
    .studio-tabs button{font-size:14px}
    .part-actions{display:flex;align-items:center;gap:6px;padding:4px 6px}
    .part-actions button{flex:none;font-size:14px;padding:4px 8px}
    .part-actions #status{min-height:0;max-height:3em;overflow:auto;margin:0;overflow-wrap:anywhere}
    .settings-panel:has(#studio-pane-library.weapons:not([hidden])) .part-actions{display:none}
    #libraryShapeEdit{min-height:40px;font-size:15px}
    #studioMiniWrap{height:94px;margin-bottom:5px}
    #studioMiniWrap .stage{min-height:0}
    .studio-scroll:has(#studio-pane-library.weapons:not([hidden])) #studioMiniWrap{display:none}
    #studio-pane-library.weapons .library{display:grid;grid-template-columns:repeat(auto-fit,minmax(74px,1fr));gap:4px;border:0;max-height:min(29vh,260px)}
    #studio-pane-library.weapons .part{display:block;padding:0;flex:1 1 90px}
    #studio-pane-library.weapons .part small{display:none}
    #studio-pane-library.weapons .part button{font-size:15px;min-height:44px;padding:3px;border:1px solid #516a82;text-align:center;overflow-wrap:anywhere}
    #studio-pane-library.weapons .part button.saved-shape::after{content:" 保存済";font-size:12px;color:#a5e5ce}
    #studio-pane-library.weapons .part button.selected{background:#264f70;border-color:#8ac9ff}
   `;
   root.replaceChildren(style,document.importNode(layout,true));
   const panel=root.querySelector(".settings-panel"),bar=document.createElement("div");
   root.querySelector(".preview-panel").hidden=true;
   bar.className="part-actions";
   const compile=root.getElementById("compile");
   compile.textContent="構成を反映";
   bar.append(compile,root.getElementById("status"));
   panel.prepend(bar);
   root.querySelector(".studio-scroll").prepend(root.getElementById("studioMiniWrap"));
   const shapeEdit=document.createElement("button");
   shapeEdit.id="libraryShapeEdit";shapeEdit.type="button";shapeEdit.className="primary";
   shapeEdit.hidden=true;shapeEdit.textContent="単体で調整";
   const thrust=document.createElement("button");
   thrust.id="libraryThrust";thrust.type="button";thrust.className="primary";
   thrust.hidden=true;thrust.textContent="攻撃に反映";
   root.getElementById("libraryLayerAdd").before(shapeEdit,thrust);
   const options={initialTab:"library",active:false,shared};
   if(restoreParts)options.initialTab=null;
   controller=ComponentStudio.setup(root,options);
  }
  async function showParts(undead=false){
   if(loading||engine.value!=="shader")return;
   if(engine.disabled){setStatus("処理が完了するまでお待ちください");return}
   loading=true;parts.disabled=true;setStatus("部品一覧を準備中…");
   try{
    await mount();
    if(engine.value!=="shader"||engine.disabled){setStatus("読込後に「部品・合成」を押してください");return}
    endSolo();main.classList.add("parts-open");
    host.hidden=owner.hidden=edit.hidden=false;
    parts.setAttribute("aria-expanded","true");
    rememberOpen(true);
    if(undead){follow(false);controller.openUndead();setStatus("")}
    else if(shared.showMini()){owner.textContent="プレビュー：エフェクト";setStatus("");controller.resumeLibrary()}
    else follow(true);
   }catch(e){setStatus("部品を開けません。"+e.message)}
   finally{loading=false;parts.disabled=false}
  }
  function closeParts(){
   if(host.hidden||!follow(false))return;
   endSolo();main.classList.remove("parts-open");
   host.hidden=owner.hidden=edit.hidden=true;
   rememberOpen(false);
   parts.setAttribute("aria-expanded","false");
   setStatus("");
  }
  $("openUndeadParts").onclick=()=>showParts(true);
  parts.onclick=()=>host.hidden?showParts():closeParts();
  edit.onclick=()=>{
   const id=EffectViewState.get().shaderLoaded;
   if(!id||!ShaderStudio.records.some(r=>r.id===id)){setStatus("素材選択で魔法を選んでください");return}
   if(!follow(true))return;
   if(controller.editMagic(id))setStatus("");
   else setStatus("魔法の取り込みを中止しました");
  };
  function syncEngine(){
   parts.hidden=engine.value!=="shader";
   if(parts.hidden)closeParts();
  }
  document.addEventListener("effect-engine-change",syncEngine);
  syncEngine();
  if(restoreParts||new URLSearchParams(location.search).get("mode")==="parts"){
   if(engine.disabled){const observer=new MutationObserver(()=>{if(!engine.disabled){observer.disconnect();showParts()}});observer.observe(engine,{attributes:true,attributeFilter:["disabled"]})}
   else showParts();
  }
  return {showParts,closeParts};
 }
 return {setup,keepWeaponSelection};
})();

if(typeof module!=="undefined")module.exports=EffectUnified;
