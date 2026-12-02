/* Common read-only contextual help. Sources remain in place for existing updates. */
const EffectHelp=(()=>{
 function active(source){
  // Hidden source wrappers are CSS-only; honor actual hidden/inactive ancestors.
  if(source.closest("[hidden]"))return false;
  if(source.parentElement?.closest("[data-help-source]"))return false;
  return !!source.textContent.trim();
 }
 function collect(root){return [...root.querySelectorAll("[data-help-source]")].filter(active)}
 function copy(source){
  const clone=source.cloneNode(true);
  for(const node of [clone,...clone.querySelectorAll("*")]){
   node.removeAttribute("id");node.removeAttribute("data-help-source");node.removeAttribute("aria-live");node.removeAttribute("role");
  }
  if(clone.tagName==="DETAILS")clone.open=true;
  return clone;
 }
 function setup(){
  const $=id=>document.getElementById(id),open=$("effectHelpOpen"),close=$("effectHelpClose"),dialog=$("effectHelpDialog"),content=$("effectHelpContent");
  open.onclick=()=>{
   const tab=document.querySelector('[data-settings-tab][aria-selected="true"]:not([hidden])');
   $("effectHelpTitle").textContent=(tab?.textContent.trim()||"画面")+"の説明";
   const nodes=collect(document.querySelector(".workspace")).map(copy);
   if(nodes.length)content.replaceChildren(...nodes);else {const p=document.createElement("p");p.textContent="この画面に追加の説明はありません。";content.replaceChildren(p)}
   if(!dialog.open)dialog.showModal();
  };
  close.onclick=()=>dialog.close();
  dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close()});
  dialog.addEventListener("close",()=>open.focus());
 }
 return {active,collect,copy,setup};
})();
if(typeof module!=="undefined")module.exports=EffectHelp;
if(typeof document!=="undefined")EffectHelp.setup();
