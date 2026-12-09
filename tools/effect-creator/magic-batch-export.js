/* Main-screen effect batch export. Uses the same default GLSL catalogs as the main preset picker. */
const MagicBatchExport=(()=>{
 const ALL="*",MAX_PIXELS=250000000,MAX_BYTES=256*1024*1024;
 const attributes=records=>[...new Set(records.map(r=>r.attribute).filter(Boolean))];
 const select=(records,attribute)=>records.filter(r=>attribute===ALL||r.attribute===attribute);
 // Current picker scope: catalog defaults only; do not mutate selections or generate a Cartesian product.
 function context({category,magicRecords,magicAttribute,physical,physicalGroup,physicalAttack,physicalOptions,buildPhysical,physicalVersion,legacy,previewSettings,utility,utilityItem,auraType,auraTypeFor,wind}){
  if(category==="physical"){
   const attacks=physical.allAttacks.filter(a=>a.category===physicalGroup);
   const current=attacks.find(a=>a.id===physicalAttack);
   const list=scope=>(scope==="item"?attacks.filter(a=>a.id===physicalAttack):attacks).flatMap(a=>{
    const raw=physicalOptions(a.id),o=physical.options(raw);
    const useLegacy=physicalVersion==="legacy"&&previewSettings.isMelee(a)&&legacy.attacks.some(x=>x.id===a.id);
    const split=!useLegacy&&physical.depthMode(a.id)==="both";
    const sides=split?["back","front",...(o.hit!=="none"?["hit"]:[])]:["combined"];
    return sides.map(side=>({id:physical.idFor(o),name:a.name,attribute:physicalGroup,
     resolve(){const r=side==="combined"?buildPhysical(raw):physical.build(raw,side);
      return {...r,attribute:physicalGroup,physicalVersion:useLegacy?"legacy":"current",
       ...(side==="combined"?{}:{side,variant:side,name:r.name+"（"+({back:"背面",front:"前面",hit:"ヒット"})[side]+"）"})};}}));
   });
   return {key:"physical:"+physicalGroup,category,defaultValue:"list",label:scope=>scope==="item"?physicalGroup+"-"+current?.name:physicalGroup,
    options:[["list","現在の攻撃一覧："+physicalGroup],["item","現在の攻撃だけ："+(current?.name||"なし")]],list};
  }
  const group=utility?.categories.find(c=>c.id===category);
  if(group){
   const entries=utility.items(category),current=entries.find(e=>e.id===utilityItem);
   const list=scope=>(scope==="item"?entries.filter(e=>e.id===utilityItem):entries).flatMap(e=>e.variants
    .filter(id=>category!=="aura"||scope==="all"||scope==="item"||auraTypeFor(id)===auraType)
    .map(id=>({id,name:group.name+"・"+e.name,attribute:e.name,resolve(){
     const r=utility.preset(id,wind);
     if(!r||r.pending)throw Error("未制作の素材");
     return {...r,attribute:e.name};
    }})));
   return {key:category+(category==="aura"?":"+auraType:""),category,defaultValue:"list",
    label:scope=>group.name+(scope==="item"?"-"+current?.name:category==="aura"&&scope==="list"?"-"+({rotate:"回転",rise:"上昇・走雷",unique:"属性固有"}[auraType]||auraType):""),
    options:[["list","現在の"+group.name+"一覧"+(category==="aura"?"（選択中の型・前後）":"")],["item","現在の項目だけ："+(current?.name||"なし")],...(category==="aura"?[["all","オーラ全型・前後"]]:[])],list};
  }
  const attrs=attributes(magicRecords);
  const current=attrs.includes(magicAttribute)?magicAttribute:attrs[0]||ALL;
  return {key:"magic:"+current,category:"magic",defaultValue:current,label:scope=>scope===ALL?"すべて":scope,
   options:[...attrs.map(a=>[a,a===current?a+"（現在の属性）":a]),[ALL,"全魔法属性"]],list:scope=>select(magicRecords,scope)};
 }
 function prepare({records,attribute,settings,kind,shader,engine,exporter,normalize,category="magic",label}){
  if(!["png","webp"].includes(kind))throw Error("画像形式が不正です");
  const selected=select(records,attribute);
  if(!selected.length)throw Error("出力対象がありません");
  const shared=Object.fromEntries(["width","height","fps","columns","seed","shape"].map(k=>[k,settings[k]]));
  const used=new Set();
  const jobs=selected.map(entry=>{
   let r=entry,source,project,error;
   try{
    r=entry.resolve?entry.resolve():entry;
    source=entry.resolve?r.source:shader.sources[r.id];
    const layer=source?(entry.resolve?shader.layer({name:r.name,code:source}):shader.preset(r)):null;
    project=normalize({...shared,...shader.presetDefaults(r),engine:"shader",shaderPresetId:r.id,shaderLayers:layer?[layer]:[]});
   }catch(e){
    error=String(e.message||e);
    project=normalize({...shared,duration:1,engine:"shader",shaderLayers:[]});
   }
   const a=engine.plan(project);
   const base=exporter.safeName((category==="magic"?exporter.magicName(r):r.name)||r.id);
   let name=base,n=1;
   while(used.has(name.toLowerCase()))name=base+"-"+(++n);
   used.add(name.toLowerCase());
   return {r,source,project,a,file:"sheets/"+name+"."+kind,...(error?{error}:{})};
  });
  const groups=[];
  let group=[],pixels=0;
  for(const job of jobs){
   const {a,project}=job;
   const cost=a.frames*project.width*project.height;
   if(a.width>16384||a.height>16384||a.width*a.height>32000000||cost>MAX_PIXELS)
    job.error=job.error||"単一シートが大きすぎます。列数・解像度・FPSを調整してください";
   const weight=job.error?0:cost;
   if(group.length&&pixels+weight>MAX_PIXELS){groups.push(group);group=[];pixels=0}
   group.push(job);pixels+=weight;
  }
  if(group.length)groups.push(group);
  return {jobs,groups,settings:shared,kind,attribute,category,label};
 }
 async function run(batch,{shader,exporter,createCanvas=()=>document.createElement("canvas"),yieldNow=()=>new Promise(r=>setTimeout(r,0)),isCanceled=()=>false,onProgress=()=>{},onPart=()=>{},deliver=(archive,filename)=>exporter.download(archive,filename),maxBytes=MAX_BYTES}){
  const {jobs,kind,settings,attribute,category="magic"}=batch,mime=kind==="webp"?"image/webp":"image/png";
  const encode=(c)=>new Promise((resolve,reject)=>c.toBlob(b=>b&&b.type===mime?resolve(b):reject(Error("画像生成失敗、または"+kind.toUpperCase()+"非対応")),mime,.9));
  if(kind==="webp"){const probe=createCanvas();probe.width=probe.height=1;try{await encode(probe)}finally{probe.width=probe.height=0}}
  const items=[],parts=[];let files=[],partItems=[],bytes=0,exported=0,stopped=false,reason="";
  const groups=batch.groups;
  const label=batch.label||(attribute===ALL?"すべて":attribute);
  const meta={format:category==="magic"?"effect-magic-sheet-batch":"effect-sheet-batch",version:1,imageFormat:kind,mimeType:mime,filenameMode:"name",source:"main-catalog",attribute:label,...(category==="magic"?{}:{category}),settings,requested:jobs.length};
  function flush(more=false){
   if(!partItems.length)return;
   const part=parts.length+1,count=files.length;
   const split=more||part>1||groups.length>1;
   const filename=(category==="magic"?"魔法一括-":"エフェクト一括-")+exporter.safeName(label)+"-"+kind+(split?"-part"+String(part).padStart(3,"0"):"")+(stopped?"-partial":"")+".zip";
   const manifest={...meta,part,plannedParts:groups.length,more,canceled:stopped,reason,exported:count,totalExported:exported,items:partItems};
   const archive=[...files,{name:"manifest.json",bytes:new TextEncoder().encode(JSON.stringify(manifest,null,2))}];
   const blob=exporter.zip(archive);
   const info={part,filename,exported:count};
   deliver(blob,filename,info);
   parts.push(info);
   files=[];partItems=[];bytes=0;
   onPart(parts.length,exported,jobs.length,filename);
  }
  for(let g=0;g<groups.length;g++){
  for(const {r,source,project,a,file,error} of groups[g]){
   if(isCanceled()){stopped=true;reason="中止";break}
   const item={id:r.id,name:r.name,attribute:r.attribute,variant:r.variant||"single",...(r.side?{side:r.side}:{}),...(r.physicalVersion?{physicalVersion:r.physicalVersion}:{}),outputMode:"catalog",duration:project.duration,loop:!!r.loop,width:project.width,height:project.height,fps:project.fps,columns:a.cols,rows:a.rows,frames:a.frames,color:project.color,core:project.core};
   let renderer=null,sheet=null;
   try{
    if(error)throw Error(error);
    if(!source)throw Error("GLSLがありません");
    renderer=shader.createRenderer(project,source);sheet=createCanvas();sheet.width=a.width;sheet.height=a.height;
    const ctx=sheet.getContext("2d");if(!ctx)throw Error("Canvas作成失敗");
    for(let i=0;i<a.frames;i++){
     if(isCanceled()){stopped=true;reason="中止";break}
     renderer.render(i/project.fps);
     ctx.drawImage(renderer.canvas,(i%a.cols)*project.width,Math.floor(i/a.cols)*project.height);
     if(i%8===0||i===a.frames-1){onProgress(items.length+1,jobs.length,r.name,i+1,a.frames,parts.length+1);await yieldNow()}
    }
    if(stopped||isCanceled()){stopped=true;reason="中止";break}
    const blob=await encode(sheet);
    if(isCanceled()){stopped=true;reason="中止";break}
    if(blob.size>maxBytes)throw Error("単一画像がZIP容量上限を超えています。解像度を下げてください");
    if(partItems.length&&bytes+blob.size>maxBytes){flush(true);await yieldNow()}
    if(isCanceled()){stopped=true;reason="中止";break}
    files.push({name:file,bytes:new Uint8Array(await blob.arrayBuffer())});bytes+=blob.size;item.file=file;exported++;
   }catch(e){item.error=String(e.message||e)}
   finally{renderer?.dispose();if(sheet){sheet.width=0;sheet.height=0}}
   items.push(item);partItems.push(item);await yieldNow();
  }
  if(isCanceled()){stopped=true;reason="中止"}
  flush(!stopped&&g<groups.length-1);
  if(stopped)break;
  await yieldNow();
  }
  return {...meta,exported,canceled:stopped,reason,items,parts,plannedParts:groups.length};
 }
 return {ALL,attributes,select,context,prepare,run};
})();
if(typeof module!=="undefined")module.exports=MagicBatchExport;
