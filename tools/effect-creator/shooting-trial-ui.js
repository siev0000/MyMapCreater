/* Standalone preview using the same WebGL and export engine as the main tool. */
(()=>{
 const $=id=>document.getElementById(id),S=ShootingTrial;
 for(const [id,items] of [["material",S.materials],["launch",S.launches],["impact",S.impacts],["hit",S.hits],["strength",S.strengths]])for(const item of items){const o=document.createElement("option");o.value=item.id;o.textContent=item.name;$(id).append(o);}
 $("strength").value="normal";
 const inputs=["material","launch","impact","hit","strength","count","resolution","fps","columns"],buttons=["png","webp","json","glsl","play","restart"];
 let result=null,project=null,renderer=null,playing=false,busy=false,position=0,anchor=0;
 const status=s=>$("status").textContent=s;
 function controls(){for(const id of inputs)$(id).disabled=busy;for(const id of buttons)$(id).disabled=busy||!renderer;$("seek").disabled=busy||!renderer;$("play").textContent=playing?"停止":"再生";}
 function draw(t){
  renderer.render(t);const c=$("preview"),ctx=c.getContext("2d");if(c.width!==project.width||c.height!==project.height){c.width=project.width;c.height=project.height;}
  ctx.clearRect(0,0,c.width,c.height);ctx.drawImage(renderer.canvas,0,0);
  $("seek").value=String(Math.round(t/project.duration*1000));$("time").textContent=t.toFixed(2)+" / "+project.duration.toFixed(2)+"秒";
 }
 function read(){return Object.fromEntries(inputs.map(id=>[id,$(id).value]));}
 function rebuild(){
  if(busy)return;
  let next=null;
  try{
   const raw=read(),r=S.build(raw);$("count").value=String(r.options.count);
   const config=ExternalModel.normalize({engine:"shader",shape:"burst",width:Number(raw.resolution),height:Number(raw.resolution),fps:Number(raw.fps),columns:Math.max(1,Math.min(32,Math.round(Number(raw.columns)||8))),duration:r.duration,color:r.color,core:r.core,seed:r.composition.seed,size:88,glow:65,speed:1,shaderPresetId:r.id,shaderLayers:[ShaderStudio.layer({name:r.name,code:r.source})]});
   $("columns").value=String(config.columns);
   next=ShaderStudio.createRenderer(config,r.source);next.render(config.duration*.25);
   renderer?.dispose();renderer=next;next=null;project=config;result=r;
   $("title").textContent=r.name;const plan=EffectEngine.plan(project);
   $("info").textContent="弾体: "+r.bodyPart+"@1 / "+r.events.length+"発 / "+r.composition.parts.length+"部品配置 / "+plan.frames+"コマ";
   position=0;anchor=performance.now();playing=true;draw(position);status("試作GLSL読込成功");
  }catch(e){next?.dispose();renderer?.dispose();renderer=null;result=null;project=null;playing=false;$("preview").getContext("2d").clearRect(0,0,$("preview").width,$("preview").height);$("title").textContent="プレビュー";$("info").textContent="";status("生成失敗: "+e.message);}
  controls();
 }
 function tick(now){if(renderer&&playing&&!busy){try{position=((now-anchor)/1000)%project.duration;draw(position);}catch(e){playing=false;status("描画失敗: "+e.message);controls();}}requestAnimationFrame(tick);}
 for(const id of inputs)$(id).onchange=rebuild;
 $("play").onclick=()=>{playing=!playing;anchor=performance.now()-position*1000;controls();};
 $("restart").onclick=()=>{position=0;anchor=performance.now();playing=true;draw(0);controls();};
 $("seek").oninput=()=>{if(!renderer||busy)return;playing=false;position=Number($("seek").value)/1000*project.duration;draw(position);controls();};
 function saveText(text,name,type){EffectExport.download(new Blob([text],{type}),name);}
 $("json").onclick=()=>{if(!result||busy)return;const {width,height,fps,columns,color,core}=project;saveText(JSON.stringify({format:"glsl-component-composition",composition:result.composition,output:{width,height,fps,columns,color,core},definitions:result.definitions},null,2),EffectExport.safeName(result.name)+".json","application/json");};
 $("glsl").onclick=()=>{if(result&&!busy)saveText(result.source,EffectExport.safeName(result.name)+".glsl","text/plain");};
 async function output(kind){
  if(!renderer||busy)return;const wasPlaying=playing;playing=false;busy=true;controls();status("画像出力中…");
  try{await EffectExport.run(project,kind,0,(i,n)=>status("出力 "+i+" / "+n+" コマ"),(p,i)=>{renderer.render(i/p.fps);return renderer.canvas;},result.name);status("保存を要求しました。ダウンロード一覧を確認してください。");}
  catch(e){status("出力失敗: "+e.message);}
  finally{busy=false;playing=wasPlaying;anchor=performance.now()-position*1000;try{draw(position)}catch(e){playing=false;status(e.message)}controls();}
 }
 $("png").onclick=()=>output("sheet");$("webp").onclick=()=>output("webp");
 $("help").onclick=()=>$("helpDialog").showModal();$("closeHelp").onclick=()=>$("helpDialog").close();
 window.addEventListener("pagehide",e=>{if(!e.persisted)renderer?.dispose();});
 rebuild();requestAnimationFrame(tick);
})();
