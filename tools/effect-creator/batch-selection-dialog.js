/* Independent output-selection dialog. Only checked catalog records are submitted. */
const BatchSelectionDialog=(()=>{
 function setup({onExport,doc=document}){
  const model=typeof MagicBatchExport!=="undefined"?MagicBatchExport:require("./magic-batch-export.js");
  const option=(label,value)=>{const el=doc.createElement("option");el.textContent=label;el.value=value;return el;};
  const $=id=>doc.getElementById(id),dialog=$("batchSelectionDialog"),filter=$("batchSelectionFilter"),query=$("batchSelectionQuery"),list=$("batchSelectionList"),summary=$("batchSelectionCount"),png=$("mainMagicBatchPng"),webp=$("mainMagicBatchWebp");
  let rows=[],selected=new Set(),visible=[];
  function count(){
   summary.textContent="選択 "+selected.size+" / 全 "+rows.length+" 件（表示 "+visible.length+" 件）";
   png.disabled=webp.disabled=!selected.size;
  }
  function render(){
   visible=model.filterSelection(rows,filter.value,query.value);
   const fragment=doc.createDocumentFragment();let last="";
   for(const r of visible){
    if(r.group!==last){const title=doc.createElement("strong");title.className="batch-selection-group";title.textContent=r.groupLabel;fragment.append(title);last=r.group;}
    const label=doc.createElement("label"),box=doc.createElement("input"),name=doc.createElement("span");
    label.className="batch-selection-row";box.type="checkbox";box.checked=selected.has(r.key);name.textContent=r.label;
    box.onchange=()=>{if(box.checked)selected.add(r.key);else selected.delete(r.key);count();};
    label.append(box,name);fragment.append(label);
   }
   if(!visible.length){const empty=doc.createElement("p");empty.textContent="該当する素材がありません。";fragment.append(empty);}
   list.replaceChildren(fragment);count();
  }
  function only(value){filter.value=value;query.value="";selected=new Set(model.filterSelection(rows,value).map(r=>r.key));render();}
  function setVisible(value){for(const r of visible){if(value)selected.add(r.key);else selected.delete(r.key);}render();}
  function submit(kind){if(!selected.size)return;const info=model.selectionInfo(rows,selected);dialog.close();onExport(kind,info);}
  filter.onchange=query.oninput=render;
  $("batchSelectionMagicOnly").onclick=()=>only("magic");$("batchSelectionOtherOnly").onclick=()=>only("other");
  $("batchSelectionAll").onclick=()=>setVisible(true);$("batchSelectionNone").onclick=()=>setVisible(false);
  $("batchSelectionClear").onclick=()=>{selected.clear();render();};
  $("batchSelectionClose").onclick=()=>dialog.close();
  png.onclick=()=>submit("png");webp.onclick=()=>submit("webp");
  return {open(catalog){
   rows=catalog.rows;selected=new Set(catalog.selectedKeys);query.value="";
   const groups=new Map(rows.map(r=>[r.group,r.groupLabel]));
   filter.replaceChildren(option("すべて","all"),option("魔法のみ","magic"),option("魔法以外","other"),...Array.from(groups,([value,label])=>option(label,value)));
   filter.value=catalog.initialFilter;render();dialog.showModal();
  }};
 }
 return {setup};
})();
if(typeof module!=="undefined")module.exports=BatchSelectionDialog;
