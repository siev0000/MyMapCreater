// The editor shows the stroke at full extension, aligned to the left for length editing.
// In combat the same profile is aligned to the hit point instead.
const ThrustProfile=(()=>{
 const names={reach:"全長",peakAt:"最大幅の位置",radius:"太さ（半幅）",bend:"先端の丸み"};
 const keys=Object.keys(names),uniform=k=>"uThrust_"+k;
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const valid=values=>keys.every(k=>Number.isFinite(values?.[uniform(k)]));
 function profile(values,params){
  return Object.fromEntries(params.map(p=>[p.id,clamp(values?.[uniform(p.id)]??p.default,p.min,p.max)]));
 }
 function values(shape){return Object.fromEntries(keys.map(k=>[uniform(k),shape[k]]))}
 function geometry(s,w,h){
  const left=26,range=Math.max(1,w-2*left),mid=h*.5;
  const scale=Math.max(1,Math.min(range/1.8,(mid-28)/.26));
  const tip=left+s.reach*range,peak=left+(tip-left)*s.peakAt,r=s.radius*scale;
  const cx=(peak+tip)/2,cy=r*(1+s.bend)/2;
  const path="M"+left+" "+mid+" L"+peak+" "+(mid-r)+" Q"+cx+" "+(mid-cy)+" "+tip+" "+mid+" Q"+cx+" "+(mid+cy)+" "+peak+" "+(mid+r)+" Z";
  return {left,range,mid,scale,tip,peak,r,cx,cy,path};
 }
 function weaponGeometry(s,w,h,hammer){
  const left=26,mid=h/2,range=Math.max(1,Math.min(w-52,(mid-25)*1.8/(hammer?.46:.255)));
  const scale=range/1.8,tip=left+range*s.reach,peak=left+(tip-left)*s.peakAt,r=s.radius*scale;
  const shaft=.034*scale,cap=.055*scale,guard=.032*scale,guardHeight=r+.065*scale;
  const cut=hammer ? .5*s.bend*Math.min(r,(tip-peak)/2):s.bend*(tip-peak);
  const outline=[[left,cap],[left+.07*scale,cap],[left+.07*scale,shaft]];
  if(hammer)outline.push([peak,shaft],[peak,r-cut],[peak+cut,r],[tip-cut,r],[tip,r-cut]);
  else outline.push([peak-guard,shaft],[peak-guard,guardHeight],[peak+guard,guardHeight],[peak+guard,r],[tip-cut,r],[tip,0]);
  const path="M"+outline.map(([x,y])=>x+" "+(mid-y)).join("L")+"L"+outline.reverse().map(([x,y])=>x+" "+(mid+y)).join("L")+"Z";
  const top=Math.max(23,mid-Math.max(45,(hammer?r:guardHeight)+23)),bottom=Math.min(h-23,mid+Math.max(45,r+23));
  const cx=tip-cut,points={width:[peak,top],tip:[tip,mid],curve:[cx,bottom]};
  const guides="M"+peak+" "+top+"V"+(mid-r)+" M"+cx+" "+bottom+"V"+(mid+r);
  return {left,range,mid,scale,tip,peak,r,path,points,guides,hammer,weapon:true};
 }
 function label(name){
  if(typeof EffectComponents==="undefined")return name;
  for(const [id,prefix] of Object.entries(EffectComponents.profilePrefixes)){
   if(name.startsWith(prefix))return EffectComponents.get(id,1).params.find(p=>p.id===name.slice(prefix.length))?.name||name;
  }
  return name;
 }
 function move(start,g,handle,dx,dy,params){
  const s={...start};
  if(handle==="tip")s.reach+=dx/g.range;
  if(handle==="width"){s.peakAt+=dx/(g.tip-g.left);s.radius-=dy/g.scale}
  if(handle==="curve"&&g.outline)s.bend+=g.outline.control!=="配分"?dy/60:dx/(g.tip-g.peak);
  else if(handle==="curve")s.bend+=g.weapon?-dx/(g.hammer ? .5*Math.min(g.r,(g.tip-g.peak)/2):g.tip-g.peak):dy/40;
  return profile(values(s),params);
 }
 function setup({current,commit}){
  const $=id=>document.getElementById(id),open=$("editThrust"),editor=$("thrustEditor");
  if(!open)return null;
  const board=$("thrustBoard"),picker=$("thrustSaved"),message=$("thrustMessage");
  let draft,params,target,drag,frame=0,part,applyPart;
  const prefixes=EffectComponents.profilePrefixes;
  let prefix="uThrust_",storageKey;
  function layout(){
   const outline=WeaponOutlines.byPrefix[prefix];
   if(outline)return WeaponOutlines.geometry(outline,draft,board.clientWidth,board.clientHeight);
   return prefix==="uThrust_"?geometry(draft,board.clientWidth,board.clientHeight):weaponGeometry(draft,board.clientWidth,board.clientHeight,prefix==="uHammer_")}
  function encode(shape){return {...Object.fromEntries(keys.map(k=>[prefix+k,shape[k]])),vertices:shape.vertices||[]}}
  function decode(data){return values(Object.fromEntries(keys.map(k=>[k,data?.[prefix+k]])))}
  function selection(){return applyPart?part:current()}
  function fields(item){return applyPart&&item?values(item.params):decode(item?.values)}
  function sync(){
   const item=selection();
   prefix=applyPart?prefixes[item?.partId]:Object.values(prefixes).find(p=>keys.every(k=>Number.isFinite(item?.values?.[p+k])));
   const title=item?.displayName||WeaponOutlines.byPrefix[prefix]?.title||(prefix==="uSword_"?"剣":prefix==="uHammer_"?"ハンマー":"尖形");
   open.textContent=title+"の形状を調整";
   editor.setAttribute("aria-label",title+"の形状編集");
   storageKey=WeaponShapes.storageKey(prefix);
   open.hidden=!prefix||$("engineSelect").value!=="shader"||!valid(fields(selection()))}
  document.addEventListener("effect-engine-change",sync);
  function saved(){
   const data=JSON.parse(localStorage.getItem(storageKey)||"[]");
   if(!Array.isArray(data)||!data.every(x=>typeof x?.name==="string"&&valid(decode(x.values))))throw Error("保存形状を読み込めません");
   return data;
  }
  function choices(selected=""){
   picker.replaceChildren(new Option("保存形状",""));
   picker.options[0].dataset.placeholder="";
   try{
    for(const item of saved())picker.add(new Option("端末 ／ "+item.name,item.name));
    for(const shape of WeaponShapes.templates(prefix)){
     const option=new Option("共通 ／ "+shape.name,shape.name);
     option.shape=shape;picker.add(option);
    }
    picker.value=selected;
   }
   catch(e){message.textContent=e.message}
  }
  const partPicker=$("vertexPart"),dots=$("vertexDots"),handles=[...board.querySelectorAll("button")];
  let editId,focus=-1,point=0,view=null,gesture=null,history=[];
  const sectionPath=(part,project)=>"M"+part.points.map(project).join("L")+"Z";
  function fit(points){
   const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
   const w=board.clientWidth,h=board.clientHeight,len=draft.reach*1.8;
   const x=(Math.min(...xs)+Math.max(...xs))/2,y=(Math.min(...ys)+Math.max(...ys))/2;
   const scale=Math.max(1,Math.min((w-68)/Math.max(.06,(Math.max(...xs)-Math.min(...xs))*len),
    (h-64)/Math.max(.04,Math.max(...ys)-Math.min(...ys))));
   return {scale,len,project:([u,v])=>[w/2+(u-x)*len*scale,h/2-(v-y)*scale]};
  }
  function paintVertices(){
   const pieces=WeaponVertices.resolve(editId,draft),part=pieces[focus];
   const points=part.points;
   view=gesture?.view||fit(points);
   const {project}=view;
   $("thrustContour").setAttribute("d",pieces.map(p=>sectionPath(p,project)).join(""));
   $("vertexFocus").setAttribute("d",sectionPath(part,project));
   $("thrustAxis").setAttribute("d","M"+project([0,0])+"L"+project([1,0]));
   $("thrustGuides").setAttribute("d","");
   while(dots.childElementCount>points.length)dots.lastChild.remove();
   points.forEach((p,i)=>{
    let el=dots.children[i];
    if(!el){el=document.createElementNS("http://www.w3.org/2000/svg","circle");dots.append(el)}
    const [x,y]=project(p);
    el.setAttribute("cx",x);el.setAttribute("cy",y);el.setAttribute("r",i===point?8:4);
    el.classList.toggle("picked",point===i);
   });
   const [x,y]=points[point];
   $("thrustReadout").textContent=part.name+"　頂点 "+(point+1)+" / "+points.length+"　X "+(x*100).toFixed(1)+"%　Y "+y.toFixed(3);
   $("vertexUndo").disabled=!history.length;
  }
  function selectPart(){
   focus=Number(partPicker.value);point=0;view=gesture=drag=null;
   const editing=focus>=0;
   board.classList.toggle("vertex-mode",editing);
   for(const button of handles)button.hidden=editing;
   $("vertexTools").hidden=!editing;
   dots.replaceChildren();$("vertexFocus").setAttribute("d","");
   board.tabIndex=editing?0:-1;schedule();
  }
  partPicker.onchange=selectPart;
  function stepPoint(step){
   const n=WeaponVertices.parts(editId,draft)[focus].points.length;
   point=(point+step+n)%n;schedule();
  }
  $("vertexPrev").onclick=()=>stepPoint(-1);
  $("vertexNext").onclick=()=>stepPoint(1);
  function remember(){
   history.push({draft,focus,point});if(history.length>32)history.shift();
  }
  $("vertexUndo").onclick=()=>{
   const last=history.pop();if(!last)return;
   partPicker.value=String(last.focus);selectPart();point=last.point;change(last.draft);
  };
  $("vertexReset").onclick=()=>{
   remember();change({...draft,vertices:draft.vertices.filter(row=>row[0]!==focus)});
  };
  board.onpointerdown=e=>{
   if(focus<0||gesture||!view||e.button!==0)return;
   const rect=board.getBoundingClientRect(),pts=WeaponVertices.resolve(editId,draft)[focus].points;
   const dist=i=>{const [x,y]=view.project(pts[i]);return Math.hypot(e.clientX-rect.left-x,e.clientY-rect.top-y)};
   if(dist(point)>6)point=pts.reduce((best,_,i)=>dist(i)<dist(best)?i:best,0);
   if(dist(point)>26)return;
   board.setPointerCapture(e.pointerId);
   gesture={id:e.pointerId,x:e.clientX,y:e.clientY,p:pts[point],view,start:draft};schedule();
  };
  board.onpointermove=e=>{
   if(gesture?.id!==e.pointerId)return;
   const g=gesture,dx=e.clientX-g.x,dy=e.clientY-g.y;
   if(!g.started){if(Math.hypot(dx,dy)<2)return;remember();g.started=true}
   change(WeaponVertices.move(editId,g.start,focus,point,g.p[0]+dx/(g.view.scale*g.view.len),g.p[1]-dy/g.view.scale));
  };
  board.onpointerup=e=>{if(gesture?.id===e.pointerId){board.onpointermove(e);gesture=null;schedule()}};
  board.onpointercancel=board.onlostpointercapture=e=>{
   if(gesture?.id!==e.pointerId)return;
   if(gesture.started){draft=gesture.start;history.pop()}
   gesture=null;schedule();
  };
  board.onkeydown=e=>{
   const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];
   if(focus<0||!delta||!view)return;
   e.preventDefault();remember();
   const [x,y]=WeaponVertices.resolve(editId,draft)[focus].points[point],step=(e.shiftKey?5:1)/view.scale;
   change(WeaponVertices.move(editId,draft,focus,point,x+step*delta[0]/view.len,y+step*delta[1]));
  };
  function paint(){
   frame=0;if(editor.hidden)return;
   if(focus>=0){paintVertices();return}
   const g=layout();
   const path=(draft.vertices?.length||prefix==="uSword_"||prefix==="uHammer_")?WeaponVertices.resolve(editId,draft).map(piece=>sectionPath(piece,([x,y])=>[g.left+x*(g.tip-g.left),g.mid-y*g.scale])).join(""):g.path;
   $("thrustContour").setAttribute("d",path);
   $("thrustAxis").setAttribute("d","M"+g.left+" "+g.mid+"H"+(g.left+g.range));
   const top=Math.max(23,g.mid-Math.max(45,g.r+23)),bottom=Math.min(board.clientHeight-23,g.mid+Math.max(45,g.cy+21,55+draft.bend*10));
   const points=g.points||{width:[g.peak,top],tip:[g.tip,g.mid],curve:[g.cx,bottom]};
   $("thrustGuides").setAttribute("d",g.guides||"M"+g.peak+" "+top+"V"+(g.mid-g.r)+" M"+g.cx+" "+bottom+"V"+(g.mid+g.r/4+g.cy/2));
   for(const b of board.querySelectorAll("button")){
    const [x,y]=points[b.dataset.point];
    const [text,hint]=g.outline?{
     width:["幅","左右で"+g.outline.joint+"の位置、上下で幅"],tip:["全長","左右で全長"],
     curve:[g.outline.control,g.outline.control==="配分"?"左右で輪郭の配分":"上下で"+g.outline.control]
    }[b.dataset.point]:{
     width:[g.weapon?(g.hammer?"頭":"刃"):"幅",g.weapon?"左右で柄の長さ、上下で"+(g.hammer?"ヘッド":"刀身")+"の太さ":"左右で最大幅の位置、上下で太さ"],
     tip:[g.hammer?"全長":"先端","左右で全長"],
     curve:g.weapon?(g.hammer?["角","左右で角の面取り"]:["切先","左右で切っ先の長さ"]):["丸み","上下で先端の丸み"]
    }[b.dataset.point];
    b.textContent=text;b.setAttribute("aria-label",hint);b.style.left=x+"px";b.style.top=y+"px";
   }
   $("thrustReadout").textContent="全長 "+Math.round(draft.reach*100)+"%　太さ "+(draft.radius*2).toFixed(3)+(g.outline?"　"+g.outline.joint+" ":g.weapon?"　柄 ":"　位置 ")+Math.round(draft.peakAt*100)+"%　"+(g.outline?g.outline.control+" ":g.weapon?(g.hammer?"面取り ":"切先 "):"丸み ")+draft.bend.toFixed(2);
  }
  function schedule(){if(!frame&&!editor.hidden)frame=requestAnimationFrame(paint)}
  function change(next){draft={vertices:draft.vertices??[],...next};picker.value="";message.textContent="";schedule()}
  for(const b of board.querySelectorAll("button")){
   b.onpointerdown=e=>{
    if(drag||e.button!==0)return;
    b.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:draft,g:layout()};
   };
   b.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    history=[];change(move(drag.start,drag.g,b.dataset.point,e.clientX-drag.x,e.clientY-drag.y,params));
   };
   b.onpointerup=e=>{b.onpointermove(e);if(e.pointerId===drag?.id)drag=null};
   b.onpointercancel=b.onlostpointercapture=e=>{if(e.pointerId===drag?.id)drag=null};
   b.onkeydown=e=>{
    const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(!delta)return;e.preventDefault();
    const step=e.shiftKey?5:1;
    change(move(draft,layout(),b.dataset.point,delta[0]*step,delta[1]*step,params));
   };
  }
  if(typeof ResizeObserver==="function")new ResizeObserver(schedule).observe(board);
  else window.addEventListener("resize",schedule);
  function toggle(editing){
   editor.hidden=!editing;
   for(const id of ["effectEditors","effectModeBar"])$(id).inert=editing;
   document.querySelector(".app-header").inert=editing;
   if(!applyPart)document.dispatchEvent(new CustomEvent("effect-tab-change",{detail:editing?"profile":"external"}));
   if(editing){editor.scrollTop=0;paint();$("thrustWidth").focus({preventScroll:true})}
   else{drag=null;open.focus({preventScroll:true})}
  }
  open.onclick=()=>{
   sync();target=selection();if(open.hidden||$("engineSelect").disabled||!valid(fields(target)))return;
   editId=Object.keys(prefixes).find(id=>prefixes[id]===prefix);
   params=EffectComponents.get(editId,1).params;
   draft={...profile(fields(target),params),vertices:(applyPart?target.params:target.values).vertices||[]};
   history=[];partPicker.replaceChildren(new Option("全体","-1"));
   if(!WeaponOutlines.byPrefix[prefix]?.retired){
    WeaponVertices.parts(editId,draft).forEach((p,i)=>partPicker.add(new Option(p.name,String(i))));
   }
   partPicker.value="-1";selectPart();
   message.textContent="";choices();toggle(true);
  };
  $("thrustDefaults").onclick=()=>{history=[];change({...profile(null,params),vertices:[]})};
  $("thrustCancel").onclick=()=>toggle(false);
  editor.onkeydown=e=>{if(e.key==="Escape")toggle(false)};
  $("thrustApply").onclick=()=>{
   if(selection()!==target||$("engineSelect").disabled){message.textContent="編集対象を確認してください";return}
   try{
    if(applyPart)applyPart(draft);else commit(encode(draft));
    toggle(false);
   }catch(e){message.textContent=e.message}
  };
  $("thrustSave").onclick=()=>{
   const name=prompt("形状名",picker.value||target?.displayName||target?.name?.replace(/（(?:突き|斬撃|打撃)）$/,"")||"")?.trim();if(!name)return;if(name.length>80){message.textContent="形状名は80文字以内です";return}
   try{
    const v=encode(draft);
    if(!WeaponShapes.saveLocal(WeaponShapes.typeOf({values:v}),name,v))return;
    if(target?.displayName&&applyPart&&selection()===target)applyPart(draft,name);
    choices(name);message.textContent="「"+name+"」をこのブラウザーに保存しました";
   }catch(e){message.textContent="保存失敗："+e.message}
  };
  picker.onchange=()=>{
   try{
    const shared=picker.selectedOptions[0]?.shape;
    const data=shared?WeaponShapes.uniforms(shared):saved().find(x=>x.name===picker.value)?.values;
    if(data){history=[];draft={...profile(decode(data),params),vertices:data.vertices||[]};message.textContent="";schedule()}}
   catch(e){message.textContent=e.message}
  };
  return {sync,usePart(item,apply){part=item;applyPart=apply;sync()}};
 }
 return {setup,label,weaponGeometry,profile,values,geometry,move,valid,names};
})();
if(typeof module!=="undefined")module.exports=ThrustProfile;
