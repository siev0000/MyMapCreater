/* Main-screen magic batch export. Uses the same default GLSL catalog as the main preset picker. */
const MagicBatchExport=(()=>{
 const ALL="*",MAX_PIXELS=250000000,MAX_BYTES=256*1024*1024;
 const attributes=records=>[...new Set(records.map(r=>r.attribute).filter(Boolean))];
 const select=(records,attribute)=>records.filter(r=>attribute===ALL||r.attribute===attribute);
 function prepare({records,attribute,settings,kind,shader,engine,exporter,normalize}){
  if(!["png","webp"].includes(kind))throw Error("画像形式が不正です");
  const selected=select(records,attribute);
  if(!selected.length)throw Error("出力対象がありません");
  const shared=Object.fromEntries(["width","height","fps","columns","seed","shape"].map(k=>[k,settings[k]]));
  const used=new Set();
  const jobs=selected.map(r=>{
   const source=shader.sources[r.id];
   const project=normalize({...shared,...shader.presetDefaults(r),engine:"shader",shaderPresetId:r.id,shaderLayers:source?[shader.preset(r)]:[]});
   const a=engine.plan(project);
   const base=exporter.safeName(exporter.magicName(r)||r.id);
   let name=base,n=1;
   while(used.has(name.toLowerCase()))name=base+"-"+(++n);
   used.add(name.toLowerCase());
   return {r,source,project,a,file:"sheets/"+name+"."+kind};
  });
  if(jobs.some(({a})=>a.width>16384||a.height>16384||a.width*a.height>32000000))throw Error("シートが大きすぎます。列数・解像度・FPSを調整してください");
  const pixels=jobs.reduce((sum,{a,project})=>sum+a.frames*project.width*project.height,0);
  if(pixels>MAX_PIXELS)throw Error("一括出力が大きすぎます。属性で分けるか、解像度・FPSを下げてください（上限2.5億フレーム画素）");
  return {jobs,settings:shared,kind,attribute};
 }
 async function run(batch,{shader,exporter,createCanvas=()=>document.createElement("canvas"),yieldNow=()=>new Promise(r=>setTimeout(r,0)),isCanceled=()=>false,onProgress=()=>{}}){
  const {jobs,kind,settings,attribute}=batch,mime=kind==="webp"?"image/webp":"image/png";
  const encode=(c)=>new Promise((resolve,reject)=>c.toBlob(b=>b&&b.type===mime?resolve(b):reject(Error("画像生成失敗、または"+kind.toUpperCase()+"非対応")),mime,.9));
  if(kind==="webp"){const probe=createCanvas();probe.width=probe.height=1;try{await encode(probe)}finally{probe.width=probe.height=0}}
  const files=[],items=[];let bytes=0,stopped=false,reason="";
  for(const {r,source,project,a,file} of jobs){
   if(isCanceled()){stopped=true;reason="中止";break}
   const item={id:r.id,name:r.name,attribute:r.attribute,variant:r.variant||"single",outputMode:"catalog",duration:project.duration,loop:!!r.loop,width:project.width,height:project.height,fps:project.fps,columns:a.cols,rows:a.rows,frames:a.frames,color:project.color,core:project.core};
   let renderer=null,sheet=null;
   try{
    if(!source)throw Error("GLSLがありません");
    renderer=shader.createRenderer(project,source);sheet=createCanvas();sheet.width=a.width;sheet.height=a.height;
    const ctx=sheet.getContext("2d");if(!ctx)throw Error("Canvas作成失敗");
    for(let i=0;i<a.frames;i++){
     if(isCanceled()){stopped=true;reason="中止";break}
     renderer.render(i/project.fps);
     ctx.drawImage(renderer.canvas,(i%a.cols)*project.width,Math.floor(i/a.cols)*project.height);
     if(i%8===0||i===a.frames-1){onProgress(items.length+1,jobs.length,r.name,i+1,a.frames);await yieldNow()}
    }
    if(stopped||isCanceled()){stopped=true;reason="中止";break}
    const blob=await encode(sheet);
    if(isCanceled()){stopped=true;reason="中止";break}
    if(bytes+blob.size>MAX_BYTES){stopped=true;reason="ZIP容量上限256MiB";item.error=reason;items.push(item);break}
    files.push({name:file,bytes:new Uint8Array(await blob.arrayBuffer())});bytes+=blob.size;item.file=file;
   }catch(e){item.error=String(e.message||e)}
   finally{renderer?.dispose();if(sheet){sheet.width=0;sheet.height=0}}
   items.push(item);await yieldNow();
  }
  const manifest={format:"effect-magic-sheet-batch",version:1,imageFormat:kind,mimeType:mime,filenameMode:"name",source:"main-catalog",attribute:attribute===ALL?"すべて":attribute,settings,requested:jobs.length,exported:files.length,canceled:stopped,reason,items};
  if(files.length||items.length){
   files.push({name:"manifest.json",bytes:new TextEncoder().encode(JSON.stringify(manifest,null,2))});
   exporter.download(exporter.zip(files),"魔法一括-"+exporter.safeName(manifest.attribute)+"-"+kind+(stopped?"-partial":"")+".zip");
  }
  return manifest;
 }
 return {ALL,attributes,select,prepare,run};
})();
if(typeof module!=="undefined")module.exports=MagicBatchExport;
