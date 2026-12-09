/* Select existing catalog groups, not individual images. */
const BatchSelectionDialog=(()=>{
 function groupsFor(rows){
  const groups=new Map();
  for(const row of rows){
   if(!groups.has(row.group))groups.set(row.group,{key:row.group,section:row.category==="magic"?"magic":row.category==="physical"?"physical":"utility",label:row.groupLabel.replace(/^(魔法|物理攻撃) \/ /,""),rows:[]});
   groups.get(row.group).rows.push(row);
  }
  return [...groups.values()];
 }
 function setup({onExport,doc=document}){
  const model=typeof MagicBatchExport!=="undefined"?MagicBatchExport:require("./magic-batch-export.js");
  const $=id=>doc.getElementById(id),dialog=$("batchSelectionDialog"),list=$("batchSelectionList"),summary=$("batchSelectionCount"),png=$("mainMagicBatchPng"),webp=$("mainMagicBatchWebp");
  let rows=[],groups=[],selected=new Set(),boxes=new Map();
  function count(){
   const active=groups.filter(g=>selected.has(g.key)),images=active.reduce((n,g)=>n+g.rows.length,0);
   summary.textContent="選択 "+active.length+" / "+groups.length+" 項目（画像 "+images+" 件）";
   png.disabled=webp.disabled=!active.length;
   for(const [key,box] of boxes)box.checked=selected.has(key);
  }
  function render(){
   const fragment=doc.createDocumentFragment();boxes=new Map();
   for(const [section,title] of [["magic","魔法（属性別）"],["physical","物理攻撃（系統別）"],["utility","その他"]]){
    const items=groups.filter(g=>g.section===section);if(!items.length)continue;
    const field=doc.createElement("fieldset"),legend=doc.createElement("legend"),grid=doc.createElement("div");
    field.className="batch-selection-section";legend.textContent=title;grid.className="batch-selection-grid";
    for(const g of items){
     const label=doc.createElement("label"),box=doc.createElement("input"),name=doc.createElement("span"),n=doc.createElement("small");
     label.className="batch-selection-row";box.type="checkbox";name.textContent=g.label;n.textContent=g.rows.length+"件";
     box.onchange=()=>{if(box.checked)selected.add(g.key);else selected.delete(g.key);count();};
     boxes.set(g.key,box);label.append(box,name,n);grid.append(label);
    }
    field.append(legend,grid);fragment.append(field);
   }
   list.replaceChildren(fragment);count();
  }
  function only(kind){selected=new Set(groups.filter(g=>kind==="all"||kind==="magic"&&g.section==="magic"||kind==="other"&&g.section!=="magic").map(g=>g.key));count();}
  function submit(kind){
   if(!selected.size)return;
   const keys=new Set(rows.filter(r=>selected.has(r.group)).map(r=>r.key)),info=model.selectionInfo(rows,keys);
   if(!info.records.length)return;dialog.close();onExport(kind,info);
  }
  $("batchSelectionMagicOnly").onclick=()=>only("magic");$("batchSelectionOtherOnly").onclick=()=>only("other");
  $("batchSelectionAll").onclick=()=>only("all");$("batchSelectionClear").onclick=()=>{selected.clear();count();};
  $("batchSelectionClose").onclick=()=>dialog.close();
  png.onclick=()=>submit("png");webp.onclick=()=>submit("webp");
  return {open(catalog){
   rows=catalog.rows;groups=groupsFor(rows);
   selected=new Set(groups.filter(g=>g.key===catalog.initialFilter).map(g=>g.key));
   render();dialog.showModal();
  }};
 }
 return {setup,groupsFor};
})();
if(typeof module!=="undefined")module.exports=BatchSelectionDialog;
