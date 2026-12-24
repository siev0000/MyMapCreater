// The editor supplies an in-memory export. The sibling game's player owns animation and scale.
const BattlePreview=(()=>{
 const $=id=>document.getElementById(id);
 function setup({image,capture,pause,resume}){
  const mode=$("battleMode"),grid=$("battleGrid"),stage=$("externalStage"),layer=$("battleLayer");
  const info=$("battleInfo"),result=$("battleResult"),skill=$("battleSkill"),play=$("battlePlay");
  const positions={caster:{x:2,z:0},target:{x:9,z:0}};
  let runtime,project,enabled=false,run=null,skills=new Map(),name="",selectedPreset;
  function stop(){
   const current=run;
   run=null;
   current?.player?.destroy();
   current?.game?.destroy(true);
   current?.finish?.(null);
   if(current?.url)URL.revokeObjectURL(current.url);
   layer.replaceChildren();
   play.textContent="実戦再生";if(current)redraw();
  }
  function redraw(){
   if(!enabled||!runtime)return;
   const {V39_GACHA_FIELD_TILES:cols,V39_GACHA_LAYERS:rows}=runtime;
   const width=grid.clientWidth||cols*80,height=grid.clientHeight||420;
   const fullTile=width/cols,groundHeight=height-rows*fullTile;
   const a=positions.caster,b=positions.target;
   function subject(key,point){
    const photo=image(key),unit={id:key,SIZ:170};
    return {unit,photo,tile:point.x,hover:point.z,...runtime.gachaBodySize(unit.SIZ,"直立"),
     ...runtime.fitGachaFighterImage(unit.SIZ,"直立",photo?photo.width/photo.height:1)};
   }
   const subjects=[subject("caster",a),subject("defender",b)];
   const camera=run?runtime.fitGachaFighters(subjects,width,height,height-groundHeight)
    :{tileWidth:fullTile,tileHeight:fullTile,offset:0};
   const tile=camera.tileWidth;
   const view={width,height,...camera,groundHeight,footInset:Math.min(tile*.07,8)};
   grid.width=width;grid.height=height;
   const g=grid.getContext("2d"),base=height-groundHeight;
   g.fillStyle="#142131";g.fillRect(0,0,width,height);
   g.fillStyle="#324650";g.fillRect(0,base,width,groundHeight);
   const radius=Math.min(4,Math.max(0,Math.floor(Number($("battleRadius").value))));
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
    if(photo)g.drawImage(photo,-w/2,-h,w,h);
    g.restore();
    return runtime.fighterEffectGeometry(item,view);
   }
   const fighterGeometry=fighter(subjects[0],a,b),targetGeometry=fighter(subjects[1],b,a);
   info.textContent="横 "+Math.abs(b.x-a.x)+" マス ／ 高低差 "+(b.z-a.z)+" 段 ／ 直立 SIZ 170 ／ "+(run?"本体カメラ":"配置")+" "+tile.toFixed(1)+" px/マス";
   return {view,area,fighterGeometry,targetGeometry};
  }
  function select(){
   if(!enabled||!runtime)return;
   const base=name.replace(/（(発動|持続|攻撃|1回)）$/,"");
   if(selectedPreset!==project.shaderPresetId){
    selectedPreset=project.shaderPresetId;
    skill.value=skills.has(base)?base:"";
   }
   result.textContent=skill.value?"本体のスキル設定を使用":"スキル未指定・単体の素材設定を使用";
   play.disabled=false;redraw();
  }
  async function sync(p,label){
   const next=mode.value==="battle"&&PhysicalUnitPreview.supports(p);
   if(enabled===next&&project===p)return;
   const prior=enabled;
   project=p;name=label||"";enabled=next;
   stop();
   stage.classList.toggle("battle-active",enabled);
   $("battleBoard").hidden=$("battleControls").hidden=!enabled;
   if(!enabled){if(prior)resume();return;}
   if(!prior)pause();
   play.disabled=true;result.textContent="ゲーム本体を読み込み中…";
   try{
    if(!runtime){
     const loaded=await import("/api/battle-runtime.js");
     if(runtime)return;
     runtime=loaded;
     skills=new Map(runtime.skillData.map(row=>[row.名前,row]));
     $("battleSkills").replaceChildren(...Array.from(skills.keys(),n=>new Option(n,n)));
    }
    select();
   }catch(e){result.textContent="本体を読み込めません。制作ツールを再起動し、隣の fantasy_Strategy と Node.js を確認してください。";}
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
  async function attack(){
   if(run){stop();result.textContent="停止";return;}
   const current=run={};
   play.textContent="停止";result.textContent="出力シートを準備中…";
   try{
    const row=skills.get(skill.value.trim());
    if(skill.value.trim()&&!row)throw Error("スキル名を一覧から選択してください");
    if(!image("caster")||!image("defender"))throw Error("ユニット画像の読み込みを確認してください");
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
    player.play=request=>{
     if("instances" in request){
      const sources=request.sequenceSources;
      const match=s=>s.src.endsWith("/"+name+".webp")||s.src.endsWith("/"+encodeURIComponent(name)+".webp");
      const exact=sources.some(match);
      const selected=exact?match:s=>s.src===sources[0].src;
      request={...request,sequenceSources:sources.map(s=>selected(s)?{...s,src:current.url}:s)};
      const scale=request.fitDiameterPx?"範囲合わせ":request.scalePercent+"% × "+request.powerScale;
      description=(exact?"登録素材":"仮割当")+" ／ "+name+(side?" ("+side+")":"")+" ／ "+frames+" コマ ／ "+scale;
      result.textContent=description;
     }
     return original(request);
    };
    const target={...positions.target,y:0},attackerTile={...positions.caster,y:0};
    const center=runtime.gachaEffectCenter(target);
    const ok=await runtime.playV39MapEffect({
     ...target,worldX:center.x,worldY:center.y,attackerTile,aimedTile:target,
     attacker:{id:"caster",SIZ:170},skillRow:row,effectName:name,power:Number($("battlePower").value),
     areaTiles:area,attackArea:area.length>1
    },{player,getScene:()=>run===current?scene:null,fighterGeometry,targetGeometry});
    if(run===current)result.textContent=ok&&description?description+" ／ 再生完了":"本体で再生できませんでした";
   }catch(e){if(run===current)result.textContent=e.message;}
   finally{if(run===current)stop();}
  }
  grid.onclick=e=>{
   if(!runtime||run)return;
   const box=grid.getBoundingClientRect(),rows=runtime.V39_GACHA_LAYERS;
   const x=Math.min(runtime.V39_GACHA_FIELD_TILES-1,Math.floor((e.clientX-box.left)/box.width*runtime.V39_GACHA_FIELD_TILES));
   const z=Math.max(0,rows-1-Math.floor((e.clientY-box.top)/box.height*(rows+.25)));
   positions[$("battleSide").value]={x,z};redraw();result.textContent="";
  };
  for(const id of ["battleRadius","battleSkill","battlePower"])$(id).onchange=()=>{stop();redraw();result.textContent="";};
  play.onclick=attack;
  mode.onchange=()=>{sync(project,name);};
  new ResizeObserver(()=>{if(!run)redraw();}).observe($("battleBoard"));
  $("battleExit").onclick=()=>{mode.value="edit";mode.onchange();};
  return {sync,redraw:()=>{if(!run)redraw();},active:()=>enabled};
 }
 return {setup};
})();
