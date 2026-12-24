// Read-only. Opening the list never changes a preset or a saved composition.
(function(){
"use strict";
function catalog(skills, records, images) {
 const effects=new Map();
 for(const r of records){
  if(r.variant==="sustain" || r.trial)continue;
  const key=r.name.trim();
  if(!effects.has(key))effects.set(key,[]);
  effects.get(key).push(r);
 }
 return skills.filter(r=>typeof r?.名前==="string"&&r.名前.trim()).map(r=>{
  const name=r.名前.trim(), matches=effects.get(name)||[];
  const files=images && Object.hasOwn(images,name)?images[name].slice().sort():[];
  const animation=String(r.アニメ||"").trim();
  const assigned=animation&&!animation.startsWith("#")&&animation!=="-"?animation:"";
  const method=r.攻撃手段||String(r.詳細||"").match(/(?:^|\s)攻撃手段:(\S+)/)?.[1]||"未指定";
  const state=matches.length>1?"要確認":files.length?"画像あり":
   matches.length?(matches[0].draft&&!matches[0].refined?"初期案":"制作側あり"):
   assigned?"指定あり":["吐息","ブレス"].includes(method)?"共通候補":"未作成";
  const search=[name,r.ルビ,r.系統,r.詳細,assigned,...files,...matches.map(x=>x.id)].join(" ").normalize("NFKC").toLowerCase();
  return {r,name,state,search,files,matches,assigned,method,noImages:!images};
 });
}
if(typeof document==="undefined"){module.exports=catalog;return}
const open=document.getElementById("skillBrowse");
const dialog=document.createElement("dialog");
dialog.id="skillBrowser";
dialog.setAttribute("aria-labelledby","skillTitle");
dialog.innerHTML=`
 <header><strong id="skillTitle">スキル一覧</strong><span id="skillCount" role="status"></span>
 <button id="skillHelp" aria-label="制作状況の判定方法">？</button>
 <button id="skillReload">再読込</button><button id="skillClose">閉じる</button></header>
 <div class="sr-filters">
 <input type="search" id="skillSearch" placeholder="名前・ルビ・効果・素材ID" aria-label="スキルを検索">
 <select id="skillAction" aria-label="行動"><option value="">全行動</option><option selected value="A">A アクティブ</option></select>
 <select id="skillSeries" aria-label="系統"></select>
 <select id="skillMethod" aria-label="攻撃手段"></select>
 <label><input id="skillMissing" type="checkbox">未作成のみ</label>
 </div>
 <div class="sr-body"><div id="skillResults"></div><section id="skillDetail" aria-label="スキル詳細"></section></div>
 <footer><span id="skillSource" role="status"></span><button id="skillImport">JSONを開く</button><input type="file" hidden id="skillFile" accept=".json"></footer>
 <dialog id="skillGuide"><strong>制作状況の見方</strong>
 <p>スキル名と同名の魔法カタログ、ゲーム側の発動・単発・連撃画像、アニメ指定を照合します。どれも見つからない場合は「未作成」と表示します。</p>
 <p>「制作側あり」はカタログ登録、「初期案」は未改修の下書き、「要確認」は候補が複数あります。吐息・ブレスは専用素材がなければ「共通候補」です。別名素材・共通演出・ブラウザー内だけの割当は判定外です。</p>
 <p>JSONを手動で開いた場合はゲーム画像を照合できません。ファイルはこの画面だけで読み取ります。</p>
 <button>閉じる</button></dialog>`;
document.body.append(dialog);
const $=id=>dialog.querySelector("#skill"+id);
const list=$("Results"),detail=$("Detail"),action=$("Action"),series=$("Series"),method=$("Method");
let rows=[],generation=0,loaded=false;
function node(tag,value){const el=document.createElement(tag);el.textContent=value;return el}
function show(item,button){
 list.querySelector('[aria-current]')?.removeAttribute("aria-current");
 button.setAttribute("aria-current","true");
 const {r,name,state,files,matches,assigned}=item;
 const fields=document.createElement("dl");
 function field(k,v){fields.append(node("dt",k),node("dd",v==null||v===""?"—":String(v)))}
 field("制作状況",state);
 field("系統 / 行動",[r.系統||"未分類",r.行動||"—",r.Lv!=null?"Lv "+r.Lv:""].join("  "));
 for(const k of ["射程","範囲","炸裂","高度","方向","効果"]){
  field(k,r[k]??String(r.詳細||"").split(/\s+/).find(t=>t.startsWith(k+":"))?.slice(k.length+1));
 }
 field("攻撃手段",item.method);
 field("アニメ指定",assigned);
 field("制作素材",matches.map(x=>x.id).join(" / "));
 field("ゲーム画像",files.join(" / ")||(item.noImages?"未照合":""));
 field("詳細",r.詳細);
 if(r.効果説明)field("効果説明",r.効果説明);
 detail.replaceChildren(node("h3",name),node("small",r.ルビ||""),fields);
 detail.scrollTop=0;
}
function render(){
 const query=$("Search").value.trim().normalize("NFKC").toLowerCase();
 const base=rows.filter(x=>(!action.value||x.r.行動===action.value)&&
  (!method.value||x.method===method.value)&&(!series.value||(x.r.系統||"未分類")===series.value)&&x.search.includes(query));
 const missing=base.filter(x=>x.state==="未作成");
 const shown=$("Missing").checked?missing:base;
 $("Count").textContent=shown.length+"件 · 未作成 "+missing.length+"件";
 list.replaceChildren();detail.replaceChildren();list.scrollTop=0;
 if(!shown.length){list.append(node("p","該当するスキルがありません"));return}
 const frag=document.createDocumentFragment();
 for(const x of shown){
  const button=document.createElement("button");
  button.append(node("span",x.name),node("small",x.state));
  if(x.state==="未作成")button.className="missing";
  button.onclick=()=>show(x,button);
  frag.append(button);
 }
 list.append(frag);show(shown[0],list.firstChild);
}
function options(select,title,values){
 const previous=select.value;
 select.replaceChildren(new Option(title,""));
 for(const v of [...new Set(values)].filter(Boolean).sort((a,b)=>a.localeCompare(b,"ja")))
  select.add(new Option(v==="A"?"A アクティブ":v,v));
 select.value=previous;if(select.selectedIndex<0)select.selectedIndex=0;
}
async function load(file){
 const id=++generation;
 $("Source").textContent="読み込み中…";
 try{
  let data;
  if(file)data={skills:JSON.parse((await file.text()).replace(/^\uFEFF/,""))};
  else{
   const response=await fetch("/api/skill-reference",{cache:"no-store"});
   if(!response.ok)throw Error();
   data=await response.json();
  }
  if(id!==generation)return;
  const next=catalog(data.skills,ShaderStudio.records,data.images);
  if(!next.length)throw Error();
  rows=next;loaded=true;
  options(method,"全攻撃手段",rows.map(x=>x.method));
  options(action,"全行動",rows.map(x=>x.r.行動));
  options(series,"全系統",rows.map(x=>x.r.系統||"未分類"));
  $("Source").textContent=(file?file.name:"スキル一覧.json · "+new Date(data.updated*1000).toLocaleString("ja-JP"))+
    (data.images?"":" · ゲーム画像未照合");
  render();
 }catch{
  if(id!==generation)return;
  $("Source").textContent=(loaded?"前回の一覧を表示中。":"")+(file?"スキル一覧JSONを確認してください。":"自動読込不可。制作ツールを再起動するか、JSONを開いてください。");
 }
}
open.onclick=()=>{dialog.showModal();$("Search").focus();if(!loaded)load()};
$("Close").onclick=()=>dialog.close();
$("Help").onclick=()=>$("Guide").showModal();
$("Guide").querySelector("button").onclick=()=>$("Guide").close();
$("Reload").onclick=()=>load();
$("Import").onclick=()=>$("File").click();
$("File").onchange=e=>{const f=e.target.files[0];if(f)load(f);e.target.value=""};
$("Search").oninput=render;
action.onchange=method.onchange=series.onchange=$("Missing").onchange=render;
})();
