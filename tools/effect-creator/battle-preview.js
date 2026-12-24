// The editor supplies an in-memory export. The sibling game's player owns animation and scale.
const BattlePreview=(()=>{
 const $=id=>document.getElementById(id);
 function setup({image,capture,pause,resume,frame,position}){
  const mode=$("battleMode"),grid=$("battleGrid"),settings=$("settings-preview"),timing=$("battleTiming"),stage=$("externalStage"),layer=$("battleLayer");
  const info=$("battleInfo"),result=$("battleResult"),skill=$("battleSkill"),play=$("externalPlay"),loop=$("externalLoop");
  mode.value=EffectViewState.get().previewMode;
  timing.value=EffectViewState.get().battleTiming;
  $("battleSettings").hidden=mode.value!=="battle";
  const positions={caster:{x:4,z:0},target:{x:6,z:0}};
  const cameraMode=$("battleCamera"),context=$("previewContextControls");
  const home=document.createComment("preview settings");
  context.before(home);
  let placement,drag,placed=false,wanted=false,seekTo=null;
  function message(text,detail=text){
   if(text.endsWith("失敗"))$("extStatus").textContent=text+"："+detail;
   result.textContent=text;result.title=detail;$("battleDetails").textContent=detail;
  }
  let runtime,project,enabled=false,run=null,skills=new Map(),name="",selectedPreset;
  function stop(){
   const current=run;
   run=null;
   runtime?.previewClock.reset();
   current?.player?.destroy();
   current?.game?.destroy(true);
   current?.finish?.(null);
   if(current?.url)URL.revokeObjectURL(current.url);
   layer.replaceChildren();
   if(enabled)play.textContent="再生";if(current)redraw();
  }
  function redraw(){
   if(!enabled||!runtime)return;
   const {V39_GACHA_FIELD_TILES:cols,V39_GACHA_LAYERS:rows}=runtime;
   const canvas=grid;
   const width=canvas.clientWidth||cols*80,height=canvas.clientHeight||420;
   const fit=settings.hidden||cameraMode.value==="fit";
   const fullTile=Math.min(width/cols,height/(rows+.25));
   const groundHeight=fit?height*.09:(height-rows*fullTile)/2;
   const a=positions.caster,b=positions.target;
   function subject(key,point){
    const photo=image(key),unit={id:key,SIZ:170};
    return {unit,photo,tile:point.x,hover:point.z,...runtime.gachaBodySize(unit.SIZ,"直立"),
     ...runtime.fitGachaFighterImage(unit.SIZ,"直立",photo?photo.width/photo.height:1)};
   }
   const subjects=[subject("caster",a),subject("defender",b)];
   const camera=drag?.camera||(fit?runtime.fitGachaFighters(subjects,width,height,height-groundHeight)
    :{tileWidth:fullTile,tileHeight:fullTile,offset:(width-cols*fullTile)/2});
   const tile=camera.tileWidth;
   const view={width,height,...camera,groundHeight,footInset:Math.min(tile*.07,8)};
   canvas.width=width;canvas.height=height;
   const g=canvas.getContext("2d"),base=height-groundHeight;
   g.fillStyle="#142131";g.fillRect(0,0,width,height);
   g.fillStyle="#324650";g.fillRect(0,base,width,groundHeight);
   const radius=Math.min(4,Math.max(0,Math.floor(Number($("battleRadius").value))));
   const hitBoxes=[];placement={tile,base,offset:camera.offset,hitBoxes,camera};
   const area=[];g.translate(camera.offset,0);
   for(let x=0;x<cols;x++)for(let z=0;z<rows;z++){
    const top=base-(z+1)*tile;
    if(Math.hypot(x-b.x,z-b.z)<=radius){
     area.push({x,z,y:0});
     g.fillStyle="#673b36";g.fillRect(x*tile,top,tile,tile);
    }
    if(x===a.x&&z===a.z){g.fillStyle="#21547b";g.fillRect(x*tile,top,tile,tile);}
    g.strokeStyle="#829bb54d";g.strokeRect(x*tile+.5,top+.5,tile,tile);
   }
   function fighter(item,point,other){
    const {photo,unit:{id:key}}=item;
    const center=(point.x+item.width/2)*tile,foot=base-point.z*tile+view.footInset;
    g.save();g.translate(center,foot);
    if((point.x<other.x)!==$(key+"Reverse").checked)g.scale(-1,1);
    const w=item.imageWidth*tile,h=item.imageHeight*tile;
    hitBoxes.push({key:key==="caster"?"caster":"target",x:center+camera.offset,y:foot,w,h});
    if(photo)g.drawImage(photo,-w/2,-h,w,h);
    g.restore();
    return runtime.fighterEffectGeometry(item,view);
   }
   const fighterGeometry=fighter(subjects[0],a,b),targetGeometry=fighter(subjects[1],b,a);
   info.textContent="横"+Math.abs(b.x-a.x)+"マス・高低差"+(b.z-a.z);
   info.title="直立 SIZ 170 ／ "+(fit?"本体カメラ":"全12マス")+" "+tile.toFixed(1)+" px/マス";
   return {view,area,fighterGeometry,targetGeometry};
  }
  function select(){
   if(!enabled||!runtime)return;
   const base=name.replace(/（(発動|持続|攻撃|1回)）$/,"");
   if(selectedPreset!==project.shaderPresetId){
    selectedPreset=project.shaderPresetId;
    if(!placed){
     const near=selectedPreset.startsWith("physical-v1_");
     positions.caster.x=near?4:3;positions.target.x=near?6:8;
    }
    skill.value=skills.has(base)?base:"";
   }
   message(skill.value||"未指定",skill.value?"本体スキル ／ "+skill.value:"スキル未指定・単体の素材設定を使用");
   redraw();schedule();
  }
  async function sync(p,label){
   const next=mode.value==="battle"&&PhysicalUnitPreview.supports(p);
   if(enabled===next&&project===p)return;
   const prior=enabled;
   project=p;name=label||"";enabled=next;
   stop();
   drag=null;
   if(enabled)$("battleUnitSettings").append(context);
   else if(prior)home.after(context);
   stage.classList.toggle("battle-active",enabled);
   $("battleBoard").hidden=$("battleControls").hidden=!enabled;
   if(!enabled){if(prior)resume(wanted);return;}
   if(!prior)wanted=pause();
   seekTo=wanted&&position()===0?null:position();
   message("読込中…");
   try{
    if(!runtime){
     const loaded=await import("/api/battle-runtime.js");
     if(runtime)return;
     runtime=loaded;
     skills=new Map(runtime.skillData.map(row=>[row.名前,row]));
     $("battleSkills").replaceChildren(...Array.from(skills.keys(),n=>new Option(n,n)));
    }
    select();
   }catch(e){message("本体読込失敗","制作ツールを再起動し、隣の fantasy_Strategy と Node.js を確認してください。");}
  }
  function boot(current,view){
   const {Phaser}=runtime;
   return new Promise(resolve=>{
    current.finish=resolve;
    current.game=new Phaser.Game({
     type:Phaser.CANVAS,parent:layer,width:view.width,height:view.height,transparent:true,
     banner:false,audio:{noAudio:true},input:{keyboard:false,mouse:false,touch:false,gamepad:false},
     scene:{create(){
      if(run!==current)return resolve(null);
      const c=runtime.projectV39GachaEffectCamera(view);
      this.cameras.main.setOrigin(0,0).setZoom(c.zoomX,c.zoomY).setScroll(c.scrollX,c.scrollY);
      resolve(this);
     }}
    });
   });
  }
  function schedule(){
   if(!enabled||!runtime||run||drag||(!wanted&&seekTo===null))return;
   // Rendering the new project finishes at the end of the current editor task.
   queueMicrotask(()=>{
    if(!enabled||run||drag||(!wanted&&seekTo===null))return;
    if(!image("caster")||!image("defender")){message("画像読込中…");return;}
    attack();
   });
  }
  function toggle(){
   wanted=!wanted;
   if(!wanted)seekTo=null;
   else if(run?.ended){stop();seekTo=null;}
   play.textContent=wanted?"停止":"再生";
   EffectViewState.rememberPlayback(wanted,position(),EffectEngine.plan(project).frames-1);
   schedule();
  }
  function seek(index){
   wanted=false;
   seekTo=index;
   play.textContent="再生";
   // Forward seeks retain the scene. Replay from the start for a backwards jump.
   if(run&&run.index===index){seekTo=null;return;}
   if(run&&run.index>index)stop();
   schedule();
  }
  function tick(dt){
   const current=run;
   if(!current||(!wanted&&seekTo===null))return;
   if(wanted&&!loop.checked&&current.lastFrame&&seekTo===null){
    wanted=false;current.ended=true;play.textContent="再生";return;
   }
   const seeking=seekTo!==null;
   runtime.previewClock.advance(seeking?Infinity:dt*1000*Number($("externalSpeed").value),
    ()=>run===current&&(seeking?seekTo!==null:wanted&&(loop.checked||!current.lastFrame)));
  }
  async function attack(){
   const current=run={index:-1};
   play.textContent=wanted?"停止":"再生";message("準備中…");
   try{
    const editorTiming=timing.value==="edit";
    // Advance through any casting prelude before starting the editor timeline.
    if(editorTiming&&seekTo===null)seekTo=0;
    const row=skills.get(skill.value.trim());
    if(skill.value.trim()&&!row)throw Error("スキル名を一覧から選択してください");
    const {view,area,fighterGeometry,targetGeometry}=redraw();
    const {sheet,frames,side}=capture();
    const layout=runtime.resolveEffectSheetLayout(sheet.width,sheet.height);
    if(layout.frameCount!==frames||layout.frameWidth!==project.width||layout.frameHeight!==project.height)
     throw Error("本体では "+layout.frameCount+" コマと判定（出力 "+frames+" コマ）。正方形・横一列で出力してください。");
    const blob=await new Promise(resolve=>sheet.toBlob(resolve));
    if(run!==current)return;
    if(!blob)throw Error("シートを生成できません");
    current.url=URL.createObjectURL(blob);
    const scene=await boot(current,view);
    if(!scene||run!==current)return;
    const player=current.player=new runtime.V39AreaEffectPlayer(scene);
    // Preserve game sequence transforms and other clips. Substitute only the edited sheet.
    const original=player.play.bind(player);
    let description="";
    player.play=async request=>{
     if("instances" in request){
      const sources=request.sequenceSources;
      const match=s=>s.src.endsWith("/"+name+".webp")||s.src.endsWith("/"+encodeURIComponent(name)+".webp");
      const exact=sources.some(match);
      const selected=exact?match:s=>s.src===sources[0].src;
      request={...request,sequenceSources:sources.map(s=>selected(s)?{...s,src:current.url}:s)};
      if(editorTiming){
       const clip=request.sequenceSources.find(s=>s.src===current.url);
       request.sequenceSources=[{...clip,durationShare:1,frameStart:0,frameEnd:frames-1}];
       request.areaDelayMs=0;
      }
      const notify=request.onFrame;
      request.onFrame=data=>{
       notify?.(data);
       if(run!==current)return;
       current.index=Math.max(0,Math.min(frames-1,data.frameIndex));
       current.lastFrame=request.sequenceSources.length===1&&frames>1&&current.index===frames-1;
       if(seekTo!==null&&current.index<seekTo)return;
       seekTo=null;
       frame(current.index);
      };
      const scale=request.fitDiameterPx?"範囲合わせ":request.scalePercent+"% × "+request.powerScale;
      description=(exact?"登録素材":"仮割当")+" ／ "+name+(side?" ("+side+")":"")+" ／ "+frames+" コマ ／ "+scale;
      message(exact?"登録素材":"仮割当",description);
     }
     if(!editorTiming||!("instances" in request))return original(request);
     // Keep game placement and flight, but do not repeat cast/impact delays between sheets.
     let played;
     do{
      played=await original(request);
     }while(played&&run===current&&loop.checked&&wanted);
     return played;
    };
    const target={...positions.target,y:0},attackerTile={...positions.caster,y:0};
    const center=runtime.gachaEffectCenter(target);
    let ok;
    do{
     const before=new Set(scene.textures.getTextureKeys());
     ok=await runtime.playV39MapEffect({
     // Match the sheet cadence in the editor. Omit the override for real battle timing.
     ...(editorTiming?{totalDurationMs:1000*frames/project.fps}:{}),
     ...target,worldX:center.x,worldY:center.y,attackerTile,aimedTile:target,
     attacker:{id:"caster",SIZ:170},skillRow:row,effectName:name,power:Number($("battlePower").value),
     areaTiles:area,attackArea:area.length>1
    },{player,getScene:()=>run===current?scene:null,fighterGeometry,targetGeometry});
     if(run!==current)return;
     // Casting and area subplayers are temporary. Keep the main sheet cached across cycles.
     const cached=new Set(player.textureKeys.values());
     for(const key of scene.textures.getTextureKeys()){
      if(!before.has(key)&&key.startsWith("portable-effect-")&&!cached.has(key)
       &&!scene.children.list.some(child=>child.texture?.key===key))scene.textures.remove(key);
     }
    }while(!editorTiming&&ok&&description&&loop.checked&&wanted&&run===current);
    if(run===current)message(ok&&description?description.split(" ／ ")[0]+"・完了":"再生失敗",description||"本体で再生できませんでした");
   }catch(e){if(run===current)message("再生失敗",e.message);}
   finally{if(run===current){wanted=false;seekTo=null;stop();}}
  }
  function point(e){
   const box=grid.getBoundingClientRect();
   return {x:(e.clientX-box.left)*grid.width/box.width,y:(e.clientY-box.top)*grid.height/box.height};
  }
  grid.onpointerdown=e=>{
   if(!enabled||settings.hidden||!placement||!e.isPrimary)return;
   seekTo=wanted?null:position();
   stop();
   const {x,y}=point(e);
   const hit=placement.hitBoxes.find(h=>Math.abs(x-h.x)<=h.w/2&&y>=h.y-h.h&&y<=h.y);
   const key=hit?.key||$("battleSide").value;
   drag={id:e.pointerId,x,y,key,origin:hit?positions[key]:null,...placement};
   grid.setPointerCapture(e.pointerId);
  };
  function move(e){
   if(!drag||drag.id!==e.pointerId||run)return;
   const p=point(e),{tile,base,offset,key}=drag;
   const x=drag.origin?drag.origin.x+Math.round((p.x-drag.x)/tile):Math.floor((p.x-offset)/tile);
   const z=drag.origin?drag.origin.z+Math.round((drag.y-p.y)/tile):Math.floor((base-p.y)/tile);
   if(x<0||x>=runtime.V39_GACHA_FIELD_TILES||z<0||z>=runtime.V39_GACHA_LAYERS)return;
   if(x===positions[key].x&&z===positions[key].z)return;
   positions[key]={x,z};placed=true;message("");redraw();
  }
  grid.onpointermove=e=>{if(drag?.origin)move(e);};
  grid.onpointerup=e=>{
   if(!drag||drag.id!==e.pointerId)return;
   move(e);drag=null;redraw();schedule();
  };
  grid.onlostpointercapture=()=>{if(drag){drag=null;redraw();schedule();}};
  function refresh(){
   if(!enabled)return;
   drag=null;
   seekTo=wanted?null:position();
   stop();redraw();schedule();
  }
  for(const id of ["battleRadius","battleSkill","battlePower","battleCamera","battleTiming"]){
   $(id).onchange=()=>{
    if(id==="battleTiming")EffectViewState.patch({battleTiming:timing.value});
    message(skill.value||"未指定");refresh();
   };
  }
  new MutationObserver(()=>{
   grid.classList.toggle("adjusting",!settings.hidden);
   if(cameraMode.value==="all"||drag)refresh();
  }).observe(settings,{attributes:true,attributeFilter:["hidden"]});
  mode.onchange=()=>{
   EffectViewState.patch({previewMode:mode.value});
   $("battleSettings").hidden=mode.value!=="battle";
   sync(project,name);
  };
  const observer=new ResizeObserver(()=>{if(!run)redraw();});
  observer.observe($("battleBoard"));observer.observe(grid);
  return {sync,toggle,seek,tick,redraw:refresh,active:()=>enabled};
 }
 return {setup};
})();
