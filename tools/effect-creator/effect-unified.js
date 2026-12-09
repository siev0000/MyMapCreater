/* One effect creator entry point; reuse the existing component workspace, not a second document or iframe. */
const EffectUnified=(()=>{
 function setup(){
  const $=id=>document.getElementById(id),main=$("effectMainWorkspace"),host=$("effectPartsWorkspace"),normal=$("effectModeMain"),parts=$("effectModeParts"),edit=$("effectModeEditMagic"),status=$("effectModeStatus"),engine=$("engineSelect");
  let controller=null,loading=false,mode="main",root=null;
  const mainTab=()=>engine.value==="canvas"?"canvas":engine.value==="code"?"code":"external";
  const setStatus=s=>{status.textContent=s;status.hidden=!s};
  function updateMode(next){
   mode=next;document.body.dataset.effectMode=next;main.hidden=next==="parts";host.hidden=next!=="parts";
   normal.setAttribute("aria-pressed",String(next==="main"));parts.setAttribute("aria-pressed",String(next==="parts"));
   edit.hidden=next!=="parts";
   controller?.setActive(next==="parts");
   document.dispatchEvent(new CustomEvent("effect-tab-change",{detail:next==="parts"?"component":mainTab()}));
   if(next==="main")window.dispatchEvent(new Event("resize"));
  }
  async function mount(){
   if(controller)return controller;
   const response=await fetch("component-studio.html?v=reuse-transform-1");
   if(!response.ok)throw Error("部品画面の読込失敗 ("+response.status+")");
   const doc=new DOMParser().parseFromString(await response.text(),"text/html");
   const layout=doc.querySelector(".layout"),original=doc.querySelector("style");
   if(!layout||!original)throw Error("部品画面の構造が不正です");
   root=host.shadowRoot||host.attachShadow({mode:"open"});
   const style=document.createElement("style");
   // Keep the same styling and IDs without collisions with the main editor.
   style.textContent=original.textContent.replace(/:root/g,":host").replace(/\bbody\s*\{/g,":host{")+"\n:host{display:flex;flex-direction:column;flex:1;min-width:0;min-height:0;height:auto;overflow:hidden} .layout{margin:0 auto;flex:1} @media(min-width:761px){.layout{grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-rows:minmax(0,1fr)}}";
   root.replaceChildren(style,document.importNode(layout,true));
   controller=ComponentStudio.setup(root,{initialTab:"library",active:false});
   return controller;
  }
  async function showParts(){
   if(mode==="parts"||loading)return;
   if(engine.disabled){setStatus("現在の処理が終わってから部品画面へ切り替えてください");return}
   loading=true;normal.disabled=parts.disabled=true;setStatus("部品一覧を準備中…");
   try{await mount();if(engine.disabled){setStatus("現在の処理が終わってから部品画面へ切り替えてください");return}updateMode("parts");setStatus("")}
   catch(e){setStatus("部品画面を開けません: "+e.message);const a=document.createElement("a");a.href="component-studio.html?standalone=1";a.textContent="旧画面を開く";status.append(" ",a)}
   finally{loading=false;normal.disabled=parts.disabled=false}
  }
  function showMain(){
   if(loading||mode==="main")return;
   if(controller&&!controller.canSwitch()){setStatus("部品の出力処理が完了するまで切り替えできません");return}
   updateMode("main");setStatus("");
  }
  normal.onclick=showMain;parts.onclick=showParts;
  edit.onclick=()=>{
   if(!controller||!controller.canSwitch())return;
   const id=EffectViewState.get().shaderLoaded;
   if(!id||!ShaderStudio.records.some(r=>r.id===id)){setStatus("エフェクト画面で魔法を選択してから操作してください");return}
   if(controller.editMagic(id))setStatus("");else setStatus("部品編集への切替を中止しました。部品画面の状態を確認してください。");
  };
  // Existing component-studio bookmarks lead to the same entry point. Do not interrupt initial renderer startup.
  if(new URLSearchParams(location.search).get("mode")==="parts"){
   if(engine.disabled){const observer=new MutationObserver(()=>{if(!engine.disabled){observer.disconnect();showParts()}});observer.observe(engine,{attributes:true,attributeFilter:["disabled"]})}
   else showParts();
  }
  return {showParts,showMain};
 }
 return {setup};
})();
if(typeof document!=="undefined")EffectUnified.setup();
