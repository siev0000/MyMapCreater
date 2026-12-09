/* Read-only viewer for actual exported magic sheets and their manifests. No regeneration. */
const MagicBatchViewer=(()=>{
 const MAX_ITEMS=10000,MAX_MANIFEST=8*1024*1024;
 async function indexZip(blob){
  const entries=new Map(),decoder=new TextDecoder("utf-8",{fatal:true});let offset=0;
  while(offset+4<=blob.size){
   const h=new DataView(await blob.slice(offset,offset+30).arrayBuffer());
   const sig=h.getUint32(0,true);
   if(sig===0x02014b50||sig===0x06054b50)return entries;
   if(sig!==0x04034b50||h.byteLength<30)throw Error("ZIPヘッダーが不正です");
   const flags=h.getUint16(6,true),method=h.getUint16(8,true),size=h.getUint32(18,true),raw=h.getUint32(22,true),nameLength=h.getUint16(26,true),extra=h.getUint16(28,true);
   if((flags&9)||method!==0||size!==raw)throw Error("このツールで出力した未圧縮ZIPを読み込んでください");
   const start=offset+30+nameLength+extra,end=start+size;
   if(!nameLength||end>blob.size||entries.size>=MAX_ITEMS+1)throw Error("ZIPのサイズまたは件数が不正です");
   const name=decoder.decode(await blob.slice(offset+30,offset+30+nameLength).arrayBuffer());
   if(entries.has(name))throw Error("ZIP内のファイル名が重複しています");
   entries.set(name,{start,end});offset=end;
  }
  throw Error("ZIPが途中で切れています");
 }
 function parseManifest(raw){
  const m=JSON.parse(raw);
  if(!["effect-magic-sheet-batch","effect-sheet-batch"].includes(m?.format)||m.version!==1||!Array.isArray(m.items)||m.items.length>MAX_ITEMS)throw Error("エフェクト一括出力のmanifest.jsonではありません");
  if(m.items.some(i=>!i||typeof i.id!=="string"||typeof i.name!=="string"))throw Error("エフェクト素材の情報が不正です");
  return m;
 }
 async function readSource(blob,name){
  let manifest,entries=null;
  if(/\.json$/i.test(name)){
   if(blob.size>MAX_MANIFEST)throw Error("manifestが大きすぎます");
   manifest=parseManifest(await blob.text());
  }else{
   entries=await indexZip(blob);const e=entries.get("manifest.json");
   if(!e||e.end-e.start>MAX_MANIFEST)throw Error("manifest.jsonがないか、大きすぎます");
   manifest=parseManifest(await blob.slice(e.start,e.end).text());
  }
  return {blob:entries?blob:null,name,manifest,entries};
 }
 function imageBlob(source,item){
  if(!source.entries||typeof item.file!=="string")return null;
  const e=source.entries.get(item.file),ext=item.file.toLowerCase();
  const mime=ext.endsWith(".png")?"image/png":ext.endsWith(".webp")?"image/webp":"";
  return e&&mime?source.blob.slice(e.start,e.end,mime):null;
 }
 function rows(sources,query="",attribute="",state=""){
  const q=query.trim().toLowerCase();
  return sources.flatMap(source=>source.manifest.items.map(item=>({source,item}))).filter(({source,item})=>{
   const status=item.error?"error":imageAvailable(source,item)?"image":"missing";
   return (!attribute||item.attribute===attribute)&&(!state||state===status)&&(!q||[item.name,item.id,item.file,item.attribute,item.category,item.attackCount,source.name].some(v=>String(v||"").toLowerCase().includes(q)));
  });
 }
 function imageAvailable(source,item){return !!(source.entries?.has(item.file)&&typeof item.file==="string"&&/\.(png|webp)$/i.test(item.file))}
 function geometry(item,image){
  const {width,height,columns,rows,frames,fps}=item;
  if(![width,height,columns,rows,frames].every(v=>Number.isSafeInteger(v)&&v>0)||!Number.isFinite(fps)||fps<=0||fps>120||frames>columns*rows||width*columns!==image.naturalWidth||height*rows!==image.naturalHeight)throw Error("シート寸法とmanifestが一致しません");
  return {width,height,columns,rows,frames,fps};
 }
 function frameRect(g,i){const n=Math.max(0,Math.min(g.frames-1,Math.floor(i)||0));return {x:(n%g.columns)*g.width,y:Math.floor(n/g.columns)*g.height,width:g.width,height:g.height,index:n}}
 function setup({getArchives,exporter}){
  const $=id=>document.getElementById(id),dialog=$("magicItemsDialog"),query=$("magicItemsSearch"),attribute=$("magicItemsAttribute"),state=$("magicItemsState"),list=$("magicItemsList"),count=$("magicItemsCount"),status=$("magicItemsStatus"),canvas=$("magicItemsCanvas"),seek=$("magicItemsSeek"),play=$("magicItemsPlay"),save=$("magicItemsSave");
  let generated=[],imported=[],selected=null,image=null,g=null,previewBlob=null,url="",serial=0,loadSerial=0,raf=0,started=0,loading=false;
  const text=(id,value)=>$(id).textContent=value;
  function stop(){cancelAnimationFrame(raf);raf=0;play.textContent="再生";}
  function clearPreview(){
   stop();serial++;if(url){URL.revokeObjectURL(url);url=""}image=null;g=null;previewBlob=null;
   canvas.getContext("2d").clearRect(0,0,canvas.width,canvas.height);seek.disabled=play.disabled=save.disabled=true;seek.value=0;text("magicItemsFrame","");
  }
  function draw(i){
   if(!g||!image)return;const f=frameRect(g,i),ctx=canvas.getContext("2d");
   ctx.clearRect(0,0,canvas.width,canvas.height);ctx.imageSmoothingEnabled=false;
   const scale=Math.min(canvas.width/f.width,canvas.height/f.height),w=f.width*scale,h=f.height*scale;
   ctx.drawImage(image,f.x,f.y,f.width,f.height,(canvas.width-w)/2,(canvas.height-h)/2,w,h);
   seek.value=f.index;text("magicItemsFrame",(f.index+1)+"/"+g.frames+" コマ");
  }
  function selectRow(row){
   clearPreview();selected=row;
   for(const button of list.querySelectorAll("button"))button.setAttribute("aria-pressed",String(button._row===row));
   if(!row){text("magicItemsTitle","素材を選択してください");text("magicItemsMeta","");text("magicItemsImageStatus","");return}
   const {source,item}=row;
   text("magicItemsTitle",item.name);
   const fields=[["ID",item.id],["分類",item.category],["攻撃回数",item.attackCount],["属性・系統",item.attribute],["区分",({activation:"発動",sustain:"持続",attack:"攻撃",single:"単発",back:"背面",front:"前面",hit:"ヒット"})[item.variant]||item.variant],["ZIP / ファイル",source.name+" / "+(item.file||"なし")],["再生時間",item.duration==null?null:item.duration+" 秒"],["FPS",item.fps],["コマ数",item.frames],["1コマ",item.width+" × "+item.height+" px"],["シート",item.columns+" 列 × "+item.rows+" 行"],["ループ",item.loop==null?null:item.loop?"あり":"なし"],["色 / 芯色",[item.color,item.core].filter(Boolean).join(" / ")],["出力方式",item.outputMode],["エラー",item.error]];
   text("magicItemsMeta",fields.filter(([,v])=>v!=null&&v!=="").map(([k,v])=>k+"： "+v).join("\n"));
   const blob=imageBlob(source,item);
   if(!blob){text("magicItemsImageStatus",item.error?"生成エラー":source.entries?"ZIP内に画像なし":"manifestのみ（画像は対応するZIPを読み込んでください）");return}
   previewBlob=blob;save.disabled=false;text("magicItemsImageStatus","画像読込中…");
   const token=serial,im=new Image();url=URL.createObjectURL(blob);
   im.onload=()=>{if(token!==serial)return;try{g=geometry(item,im);image=im;seek.max=g.frames-1;seek.disabled=play.disabled=false;draw(0);text("magicItemsImageStatus","出力済み画像") }catch(e){text("magicItemsImageStatus",e.message)}};
   im.onerror=()=>{if(token===serial)text("magicItemsImageStatus","画像の読込に失敗しました")};im.src=url;
  }
  function refresh(){
   const sources=[...generated,...imported],attrs=[...new Set(sources.flatMap(s=>s.manifest.items.map(i=>i.attribute).filter(Boolean)))].sort(),old=attribute.value;
   attribute.replaceChildren(new Option("すべて",""),...attrs.map(a=>new Option(a,a)));attribute.value=attrs.includes(old)?old:"";
   const all=rows(sources),visible=rows(sources,query.value,attribute.value,state.value);
   count.textContent=visible.length+" / "+all.length+" 素材 / "+sources.length+" ファイル";
   list.replaceChildren();
   for(const row of visible){
    const b=document.createElement("button");b.type="button";b._row=row;b.textContent=row.item.name+" / "+(row.item.attribute||"属性なし")+" / "+(row.item.error?"エラー":imageAvailable(row.source,row.item)?"画像あり":"画像なし");
    b.onclick=()=>selectRow(row);list.append(b);
   }
   selectRow(visible.find(r=>r.source===selected?.source&&r.item===selected?.item)||visible[0]||null);
  }
  async function load(files,target,token){
   let errors=[];
   for(const f of files){try{const s=await readSource(f.blob||f,f.filename||f.name);if(token!==loadSerial)return;target.push(s)}catch(e){errors.push((f.filename||f.name)+"： "+e.message)}}
   if(token!==loadSerial)return;refresh();status.textContent=errors.join("\n")||"読込完了";
  }
  async function open(){
   if(dialog.open)return;dialog.showModal();generated=[];loading=true;const token=++loadSerial;status.textContent="生成済みZIPを読込中…";
   try{await load(getArchives(),generated,token)}finally{if(token===loadSerial){loading=false;$("magicItemsImport").disabled=false}}
  }
  $("magicItemsOpen").onclick=open;
  $("magicItemsClose").onclick=()=>dialog.close();
  dialog.addEventListener("close",()=>{loadSerial++;loading=false;generated=[];list.replaceChildren();selected=null;clearPreview();$("magicItemsImport").disabled=false});
  $("magicItemsImport").onchange=async e=>{
   const files=Array.from(e.target.files||[]);e.target.value="";if(!files.length||loading)return;
   loading=true;e.target.disabled=true;const token=++loadSerial;status.textContent="ファイル読込中…";
   try{await load(files,imported,token)}finally{if(token===loadSerial){loading=false;e.target.disabled=false}}
  };
  $("magicItemsClearImport").onclick=()=>{if(loading)return;imported=[];refresh();status.textContent="読込ファイルをクリアしました"};
  query.oninput=attribute.onchange=state.onchange=refresh;
  seek.oninput=()=>{stop();draw(Number(seek.value))};
  play.onclick=()=>{if(!g)return;if(raf){stop();return}started=performance.now()-Number(seek.value)*1000/g.fps;play.textContent="停止";
   const tick=t=>{if(!g)return;draw(Math.floor((t-started)*g.fps/1000)%g.frames);raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick)};
  save.onclick=()=>{if(previewBlob&&selected?.item.file)exporter.download(previewBlob,selected.item.file.split("/").pop())};
  return {clearGenerated(){generated=[];if(dialog.open)refresh();}};
 }
 return {indexZip,parseManifest,readSource,imageBlob,imageAvailable,rows,geometry,frameRect,setup};
})();
if(typeof module!=="undefined")module.exports=MagicBatchViewer;
