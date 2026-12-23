/* Side-view undead attacks. Resolve lazily after the shared effect library loads. */
const UtilityUndead=(()=>{
 const sizeLimit=.94;
 const skullOutline=(key="skull")=>`float upperOn=${key==="jaw"?"0.":"1."},lowerOn=${key==="cranium"?"0.":"1."};
// @skull-atlas-v1
// Three-quarter skull, lit from the upper left. Distances are in head radii.
float aa=clamp(1.45/(max(1.,min(uResolution.x,uResolution.y))*radius*max(.1,uSize)),.008,.086);
if(abs(a.x)>1.55||a.y>1.52||a.y< -2.)return col;

// The vault ends above the teeth. The cut below the zygomatic arch leaves
// daylight between the ramus and the upper jaw even when the mouth closes.
vec2 vaultUV=(a-vec2(-.115,.286))/vec2(.895,.747);
float vault=(length(vaultUV)-1.)*.78;
vault=max(vault,-a.y-.22+.16*a.x);
float temple=length((a-vec2(-.45,-.176))/vec2(.204,.207));
vault=max(vault,(1.-temple)*.19);
float forehead=(length((a-vec2(.37,.281))/vec2(.51,.489))-1.)*.48;
float facePlate=(length((a-vec2(.309,.032))/vec2(.568,.405))-1.)*.47;
float arch=seg(a,vec2(-.615,-.087),vec2(-.232,-.211))-.078;
float cheek=(length((a-vec2(-.16,-.191))/vec2(.246,.151))-1.)*.16;
float farCheek=(length((a-vec2(.715,-.171))/vec2(.163,.136))-1.)*.14;
float zygoma=min(arch,min(cheek,farCheek));
float upper=max(abs(a.x-.335)-(.382+.36*(a.y+.445)),abs(a.y+.315)-.136);
float skull=min(min(vault,forehead),min(facePlate,min(zygoma,upper)));

// Inverse rotation around the condyle keeps the entire lower row rigid.
vec2 joint=vec2(-.477,-.183);
float jaw=.74*gape;
vec2 b=mat2(cos(jaw),sin(jaw),-sin(jaw),cos(jaw))*(a-joint)+joint;
float ramus=seg(b,joint,vec2(-.331,-.697))-.094;
float angleBone=seg(b,vec2(-.331,-.697),vec2(.198,-.872))-.105;
float chin=(length((b-vec2(.449,-.823))/vec2(.302,.158))-1.)*.17;
float gum=seg(b,vec2(-.043,-.739),vec2(.631,-.734))-.072;
float mandible=min(min(ramus,angleBone),min(chin,gum));

// Six separately beveled crowns per row, with longer canines.
vec2 rowX=vec2(a.x,b.x+.026);
vec2 toothIndex=clamp(floor((rowX+.066)/.133),0.,5.);
vec2 toothOffset=rowX-toothIndex*.133;
vec2 canine=1.-step(.5,abs(toothIndex-vec2(1.,4.)));
vec2 curve=.005*(toothIndex-2.5)*(toothIndex-2.5);
vec2 localY=vec2(-a.y-.398,b.y+.724)+curve*.36;
vec2 height=vec2(.155,.135)+canine*vec2(.033,.013);
vec2 toothDist=max(abs(toothOffset)-(.055-.009*canine),max(-localY,localY-height));
toothDist=max(toothDist,abs(toothOffset)*.65+localY-height-.018);
if(upperOn<.5){skull=9.;toothDist.x=9.;}
if(lowerOn<.5){mandible=9.;toothDist.y=9.;}
float teeth=min(toothDist.x,toothDist.y);
float shape=min(skull,min(mandible,teeth));
float solid=1.-smoothstep(-aa,aa,shape);

// The medial rims lean inward. The far socket is foreshortened.
vec2 nearUV=a-vec2(-.026,.078);
vec2 farUV=a-vec2(.61,.091);
nearUV.y+=.245*nearUV.x;
farUV.y-=.27*farUV.x;
nearUV/=vec2(.298,.246);
farUV/=vec2(.177,.207);
vec2 n2=nearUV*nearUV,f2=farUV*farUV;
float socket=dot(n2,n2)+1.23*n2.x*n2.y;
float farEye=dot(f2,f2)+1.32*f2.x*f2.y;
float orbit=min((socket-1.)*.063,(farEye-1.)*.046);
float bridge=a.x-.353+.085*(a.y+.22);
float nose=max(abs(bridge)-.069+.38*(a.y+.204),abs(a.y+.201)-.137);
nose=max(nose,-a.y-.34+.065*exp(-abs(bridge)*38.));
float holes=upperOn*(1.-smoothstep(-aa,aa,min(orbit,nose)));
float rim=exp(-abs(orbit-.038)*22.);
float suture=min(seg(a,vec2(-.39,.99),vec2(-.28,.71)),min(seg(a,vec2(-.28,.71),vec2(-.404,.645)),seg(a,vec2(-.404,.645),vec2(-.32,.455))));
float crack=(1.-smoothstep(.006,.023+aa*.36,suture))*smoothstep(.0,.13,-skull);
float shade=sat(.84+.19*a.y-.115*a.x-.31*dot(vaultUV,vaultUV));
shade=mix(shade,.76+.16*a.y,1.-smoothstep(-.18,.035,facePlate));
shade-=.35*(1.-smoothstep(.72,1.73,temple));
shade+=.17*rim+.18*(1.-smoothstep(-.054,.012,zygoma));
shade=mix(shade,.59+.15*b.x+.11*smoothstep(.0,.105,-mandible),step(mandible,skull));
shade-=.32*smoothstep(-.091,.012,shape);
shade=mix(shade,.48+.49*smoothstep(.0,.042,-teeth),1.-smoothstep(-aa,aa,teeth));
vec3 bone=mix(uColor*.23,uCore,sat(shade-.37*crack));
vec3 depth=mix(vec3(.018,.009,.035),uColor*.19,smoothstep(-.049,.0,orbit));
bone=mix(bone,depth,holes);
float fire=exp(-dot(nearUV,nearUV)*19.)+exp(-dot(farUV,farUV)*19.);
bone+=upperOn*mix(uColor,uCore,.28)*fire*(.28+.88*gape+.72*snap);
bone=mix(bone,uCore,(1.-smoothstep(.0,.066,seam))*.72);
float fade=appear*(1.-smoothstep(.32,1.,breakTime));
float halo=exp(-max(shape,0.)*9.)*uGlow*.33*(1.-smoothstep(.0,.17,breakTime));
return over(col,vec4(mix(uColor,bone,solid),sat(solid+halo)*fade));
// @end-skull-atlas`;
 const wraithOutline=`float bend=clamp(-a.x,0.,.25);
a.y+=.13*bend*sin(26.*a.x+q*19.);
float veil=length((a-vec2(-.015,.012))/vec2(.186,.203));
float fray=(.55-fb(15.*a+vec2(-q*7.,q*4.)))*(.20+1.8*bend);
float cloak=veil+fray;
float mask=length((a-vec2(.042,.01))/vec2(.115+.032*clamp(a.y*6.,-1.,1.),.153));
float eyeL=length(vec2(a.x-.015,a.y-.043+.32*(a.x-.015))/vec2(.033,.047));
float eyeR=length(vec2(a.x-.116,a.y-.047-.35*(a.x-.116))/vec2(.021,.039));
float mouth=length((a-vec2(.062,-.063))/vec2(.031+.008*cos(q*18.),.057));
float hollow=1.-smoothstep(.69,1.14,min(mouth,min(eyeL,eyeR)));
float aura=exp(-2.6*max(0.,cloak-.62))*(1.-smoothstep(1.08,1.60,cloak));
float rim=exp(-abs(cloak-.86)*11.);
float face=1.-smoothstep(.61,1.11,mask);
float opacity=(1.-smoothstep(.80,1.08,cloak))*.78+.28*aura+.25*face;
vec3 skin=mix(uColor,uCore,sat(.86*face+.45*rim+.13*grain));
skin=mix(skin,uColor*.065,hollow);
float life=born*(1.-smoothstep(.04,.40,fade));
col=over(col,vec4(skin,sat(opacity)*life));`;
 const category="死霊";
 function shape(key,name,color,core,description,params,body){
  return {id:"undead-shape-"+key,version:1,name,category,view:"BOTH",duration:1,
   description,params,body,dependencies:["fire-common@1"],color,core};
 }
 function skullShape(key,name,description){
  const params=key==="cranium"?[]:[{id:"gape",name:"顎の開き",default:.16,min:0,max:1,step:.01}];
  // Fixed origin makes independently placed parts register throughout the bite.
  const pose=`float radius=.64;
vec2 a=(p-vec2(.045,.104))/radius;
float appear=1.,breakTime=0.,snap=0.,seam=9.;
vec4 col=vec4(0.);
`;
  return shape(key,name,"#9063cf","#fff1cb",description,params,
   pose+(key==="cranium"?"float gape=0.;\n":"")+skullOutline(key));
 }
 function wraithShape(mode,name,description,atlas="wraith"){
  const all=mode==="whole";
  let fallback=wraithOutline.replace(/\bq\b/g,".42");
  if(mode==="face")fallback="a=(p-vec2(.08,.48))*.67;\n"+fallback;
  if(mode==="torso")fallback=`float tBody=sat((.32-p.y)/1.21);
   float width=.39*(1.-tBody)+.08;
   float shroud=1.-smoothstep(.5,1.,abs(p.x+.28*tBody*tBody)/width);
   col=vec4(uColor,.72*shroud*smoothstep(-.91,-.38,p.y)*(1.-smoothstep(.21,.48,p.y)));`;
  if(mode==="left"||mode==="right")fallback=`vec2 palm=p-vec2(${mode==="left"?".61":"-.46"},.0);
   float claw=length(palm)-.095;
   for(int i=0;i<5;i++){
    float k=float(i)-2.;
    claw=min(claw,seg(palm,vec2(.03,k*.03),vec2(.19-.018*k*k,.07+.06*k))-.014);
   }
   col=vec4(uCore,.82*(1.-smoothstep(-.008,.01,claw)));`;
  return shape(all?atlas:"wraith-"+mode,name,"#56bde0","#ebfff8",description,[],`
vec2 a=p*.37;
float grain=fb(a*13.);
float born=1.,fade=0.;
vec4 col=vec4(0.);
// @${atlas}-atlas-v1 ${mode}
${fallback}
// @end-${atlas}-atlas
return col;`);
 }
 const fingerSpread={id:"spread",name:"指の広がり",default:1,min:.4,max:1.5,step:.05};
 const graspParams=()=>[{...fingerSpread},
  {id:"grip",name:"指の曲げ具合",default:0,min:0,max:1,step:.05},
  {id:"grab",name:"自動で掴む（0＝切、1＝入）",default:0,min:0,max:1,step:1}];
 const shapes=[
  skullShape("skull","骸骨","頭蓋骨と可動する下顎を合成。"),
  skullShape("cranium","頭蓋骨","上顎と上の歯を含む頭蓋骨。"),
  skullShape("jaw","下顎","頭蓋骨と同じ原点。顎の開きで回転。"),
  wraithShape("whole","死霊","顔・胴体・両手を組み合わせた死霊。"),
  wraithShape("whole","死霊・怨火","叫ぶ顔が青紫の霊火へ溶ける一体。","wisp"),
  wraithShape("face","死霊の顔","フードと青白い顔。"),
  wraithShape("torso","死霊の胴体","左右の袖と霧状の裾。"),
  wraithShape("left","死霊の左手","死霊から見て左の手。"),
  wraithShape("right","死霊の右手","死霊から見て右の手。"),
  shape("arm","骨の腕","#846bbd","#fff0cf","肩甲骨から指先まで。肘と手首を曲げて掴む向きを調整。",[
   {id:"elbow",name:"肘の角度（度）",default:32,min:-65,max:65,step:1},
   {id:"wristAngle",name:"手首の角度（度）",default:-24,min:-75,max:75,step:1},
   ...graspParams()
  ],`// @bonehand-atlas-v1 armgrip
vec2 joint=p+vec2(0.,.065);
float e=radians(elbow),w=radians(wristAngle);
vec2 lower=mat2(cos(e),sin(e),-sin(e),cos(e))*joint;
vec2 palm=mat2(cos(w),sin(w),-sin(w),cos(w))*(lower-vec2(0.,.58));
float d=min(seg(joint,vec2(0.,-.7),vec2(0.)),seg(lower,vec2(0.),vec2(0.,.58)))-.046;
for(int i=0;i<5;i++){
 float x=float(i)-2.;
 d=min(d,seg(palm,vec2(0.),vec2(.063*x*spread,.36-.032*x*x))-.016);
}
return vec4(uCore,1.-smoothstep(-.006,.006,d));
// @end-bonehand-atlas
`),
  shape("hand","骨の手","#846bbd","#fff0cf","手首から指先までの骨。",[
   ...graspParams()
  ],`// @bonehand-atlas-v1 grip
// Four splayed fingers and an opposed thumb. Keep gaps at the joints.
vec2 a=p;
float d=min(seg(a,vec2(-.12,-.86),vec2(-.14,-.53))-.061,
            seg(a,vec2(.10,-.87),vec2(.12,-.53))-.074);
float joints=9.;
for(int i=0;i<5;i++){
 float k=float(i),side=k-1.5;
 vec2 wrist=vec2(side*.068,-.47+.022*cos(k*3.));
 vec2 base=vec2(side*.159,-.065-.022*side*side);
 float len=1.-.088*abs(k-1.)-.14*step(2.5,k);
 vec2 middle=base+vec2(side*.083*spread,.41*len);
 vec2 last=middle+vec2(side*.052*spread+.027,.253*len);
 vec2 tip=last+vec2(.062-.027*side,.155*len);
 float width=.041-.006*step(2.5,k);
 if(i==4){
  wrist=vec2(-.13,-.45);base=vec2(-.35,-.30);
  middle=base+vec2(-.17*spread,.104);
  last=middle+vec2(-.09*spread,.148);
  tip=last+vec2(.016,.13);width=.048;
 }
 joints=min(joints,min(length(a-wrist)-.072,length(a-base)-width*1.39));
 joints=min(joints,min(length(a-middle)-width*1.17,length(a-last)-width*.94));
 d=min(d,seg(a,mix(wrist,base,.06),mix(wrist,base,.94))-width);
 d=min(d,seg(a,mix(base,middle,.12),mix(base,middle,.90))-width*.93);
 d=min(d,seg(a,mix(middle,last,.16),mix(middle,last,.85))-width*.79);
 d=min(d,seg(a,mix(last,tip,.24),tip)-width*.62);
}
float edge=min(joints,d);
float aa=clamp(1.6/max(1.,min(uResolution.x,uResolution.y)*uSize),.003,.04);
float fill=1.-smoothstep(-aa,aa,edge);
float light=.35+.56*smoothstep(.0,.052,-edge)+.08*a.y;
vec3 bone=mix(uColor*.30,uCore,light);
float halo=.40*uGlow*exp(-max(0.,edge)*18.)*(1.-smoothstep(.08,.13,edge));
return vec4(mix(uColor,bone,fill),sat(fill+halo));
// @end-bonehand-atlas
`)
 ];
 // Reuse the same joint controls and the procedural fallback.
 for(const [id,label,color,descriptions] of [
  ["ghoul","亡者","#82587c",["腐敗した肩から鉤爪まで。肘・手首と掴み動作を調整。","腐敗した掌と鉤爪。指を曲げて掴む。"]],
  ["spectral","霊体","#60dcef",["肩から指先まで透ける霊体。肘・手首と掴み動作を調整。","光の筋が浮かぶ半透明の掌。指を曲げて掴む。"]]
 ]){
  for(const key of ["arm","hand"]){
   const base=shapes.find(d=>d.id==="undead-shape-"+key);
   shapes.push(shape(id+"-"+key,label+"の"+(key==="arm"?"腕":"手"),color,"#fff0cf",
    descriptions[key==="arm"?0:1],base.params.map(param=>({...param})),
    base.body.replaceAll("bonehand-atlas",id+"-atlas")));
  }
 }
 function spiritFlight(atlas,swarm=false){
  // The head and every point behind it must follow the same curve.
  const path=u=>swarm
   ?`mix(.135,.085,${u})+sin(${u}*3.141593)*(arch+.105*sin(${u}*TAU+weave))+arch*.28*(1.-${u})`
   :`mix(.135,.085,${u})+.185*sin(${u}*TAU)*sin(${u}*3.141593)`;
  return `
// Local coordinates follow the head's path. The tail samples the same curve at
// earlier positions so its tips follow the bends instead of swinging as a unit.
float fly=sat(q/.70);
float advance=fly*(.48+.52*fly);
float fade=phase(q,.70,1.);
float born=smoothstep(0.,.115,q);
float hx=mix(-.51,.72,advance);
float hy=${path("advance")};
${swarm?`float prev=max(0.,advance-.07);
float slope=(hy-(${path("prev")}))/max(.03,(advance-prev)*1.23);
vec2 facing=normalize(vec2(1.,clamp(.60*slope,-.85,.85)));`:""}
vec2 head=vec2(hx,hy);
vec2 v=p-head;
float behind=-v.x;
float trailLen=(.13+.63*smoothstep(0.,.64,advance))*(1.-smoothstep(.0,.67,fade));
float d=sat(behind/max(.006,trailLen));
float lag=sat((p.x+.51)/1.23);
float path=${path("lag")};
float swell=${swarm?"mass*(.38+.62*born)":".38+.62*born"};
float fluid=sin(18.*p.x-15.*q)+.47*sin(33.*p.x-24.*q);
float y=p.y-path-.042*d*fluid;
float width=(.13+.029*fluid)*swell*(1.-.79*d);
float stream=smoothstep(-.035,.085,behind)*(1.-smoothstep(.46,1.,d))*(1.-smoothstep(.1,.67,fade));
${swarm?`// Discard empty space before sampling noise or the atlas.
if(fade<=0. && (behind<-.26 || behind>max(.44,trailLen) ||
 (abs(y)>.48 && abs(v.y)>.45)))return vec4(0.);
if(fade>0. && behind>trailLen && length(v)>.66)return vec4(0.);`:""}
float grain=fb(vec2(p.x*7.-q*9.,y*21.+q*2.));
float sheet=(1.-smoothstep(.35,1.1,abs(y)/max(.006,width)+(.51-grain)*.6))*stream;
float ribbons=0.;
for(int i=0;i<5;i++){
 float k=float(i)-2.;
 float center=(.05*k+.044*sin(14.*p.x-q*15.+k*2.3)*d+.068*k*d*d)*swell;
 float edge=.008+.016*(1.-d)*(.55+.45*cos(18.*p.x+2.3*k-q*11.));
 ribbons+=exp(-abs(y-center)/edge)*stream*(.48+.48*grain);
}
vec4 col=vec4(mix(uColor,uCore,sat(ribbons*.92)),born*sat(.53*sheet+ribbons*.86));
float scale=swell*(1.-.84*smoothstep(.0,.46,fade));
vec2 a=v/max(.1,scale);
${swarm?"a=mat2(facing.x,-facing.y,facing.y,facing.x)*a;":""}
// @${atlas}-atlas-v1 flight
${wraithOutline}
// @end-${atlas}-atlas
// Wisps travel inward on contact, then disperse above the hit.
${swarm?"if(fade<=0. || length(v)>.66)return col;":""}
float mist=0.;
for(int i=0;i<13;i++){
 float k=float(i),f=phase(fade,.016*mod(k,4.),.75+.25*hash(vec2(k,6.)));
 float angle=k*2.40+f*2.2;
 vec2 pos=dir2(angle)*vec2(.165,.23)*(1.-smoothstep(0.,.44,f));
 pos+=vec2(.102*sin(k*8.+4.*f),.17+.23*hash(vec2(k,9.)))*smoothstep(.28,1.,f);
 vec2 r=(v-pos)/vec2(.018+.026*f,.028+.064*f);
 mist+=exp(-dot(r,r))*smoothstep(0.,.15,f)*(1.-smoothstep(.18,1.,f));
}
return over(col,vec4(mix(uColor,uCore,.45),sat(mist*.48)));`;}
 const entries=[
  {key:"wraith",name:"怨霊飛翔",color:"#56bde0",core:"#ebfff8",duration:1.5,
   note:"尾を引いて蛇行。胸元に吸い込まれ、霧散する。",body:spiritFlight("wraith")},
  {key:"wisp",name:"怨霊飛翔・怨火",color:"#5351c8",core:"#a1fff4",duration:1.5,
   note:"叫ぶ顔から青紫の霊火が尾を引き、蛇行して飛び込む。",body:spiritFlight("wisp")},
  {key:"swarm",name:"怨霊の群れ",color:"#5055bc",core:"#9cfff5",duration:2.3,
   note:"大小5体の怨火が上下に分かれ、尾を引いて時間差で飛び込む。",body:spiritFlight("wisp",true),
   params:[
    {id:"arch",name:"軌道の高さ",default:0,min:-.55,max:.55,step:.01},
    {id:"weave",name:"蛇行のずれ",default:0,min:0,max:6.28,step:.01},
    {id:"mass",name:"怨霊の大きさ",default:.7,min:.35,max:1,step:.01}
   ]},
  {key:"skull",name:"骸骨飛翔（髑髏）",color:"#aa75f1",core:"#fff1cb",duration:1.25,
   note:"開いた顎で噛みつき、髑髏が破片となって散る。",body:`
// Three-quarter profile. The mandible pivots under the cheekbone, with a
// separate set of lower teeth. The leading teeth meet the target at x=.72.
float appear=smoothstep(0.,.15,q);
float flight=phase(q,.12,.66);
float dash=flight*flight;
float snap=smoothstep(.56,.675,q);
float gape=smoothstep(.17,.53,q)*(1.-snap);
float breakTime=phase(q,.695,1.);
float drift=1.-pow(1.-breakTime,2.);
float hx=-.46-.065*sin(3.141593*min(q/.26,1.))+1.012*dash;
vec2 center=vec2(hx,.15+.045*sin(flight*3.141593));
vec2 at=p-center;
float radius=.206*(.57+.43*appear);
vec2 a=at/radius;
float speedGlow=smoothstep(.16,.62,q)*(1.-smoothstep(.66,.78,q));
float wake=0.;
for(int i=0;i<4;i++){
 float k=float(i);
 float lag=-at.x;
 float u=sat(lag/(.19+.39*dash));
 float line=at.y-.042*(k-1.2)-.023*sin(17.*lag-22.*q+k*2.)*u;
 wake+=exp(-abs(line)/.019)*smoothstep(.025,.15,lag)*(1.-smoothstep(.25,1.,u));
}
vec4 col=vec4(mix(uColor,uCore,.23),sat(wake*.61)*speedGlow);
// Move rigid shards independently after the bite. Back-project each fragment
// into its sector of the original silhouette, keeping the facial details.
float piece=1.;
float seam=9.;
if(breakTime>0.){
 piece=0.;
 for(int i=0;i<9;i++){
  float k=float(i);
  float angle=(k+.5)*TAU/9.;
  vec2 dir=dir2(angle);
  float spin=drift*(hash(vec2(k,4.))-.5)*3.9;
  vec2 offset=dir*vec2(.68,1.48)*drift*(.66+.52*hash(vec2(k,5.)));
  offset.y+=.37*drift-1.37*breakTime*breakTime;
  vec2 pivot=dir*.55;
  vec2 local=mat2(cos(spin),-sin(spin),sin(spin),cos(spin))*(at/radius-pivot-offset)+pivot;
  float along=dot(local,dir);
  float side=abs(dot(local,vec2(-dir.y,dir.x))+.067*sin(along*13.));
  float inner=along*.364-side;
  if(inner>0.&&length(local)<1.44&&piece<.5){a=local;piece=1.;seam=inner;}
 }
}
if(piece<.5)return col;
${skullOutline()}`}
 ];
 // Standalone skills reuse the registered magic, impact and aura sources.
 const skills=[
  ["fear","恐怖の視線",1.6,"#a878ff","#fff2ff","暗い靄の中で魔眼が開き、瞳から紫の光が走る。"],
  ["banshee","バンシーの絶叫",1.8,"#bcbaff","#e2ffff","絶叫の細波を太い音圧波が追い、余韻が震える。"],
  ["ruin","破滅の一撃",1.5,"#be266c","#ffe5cf","闇の中に混沌槌が落ち、衝撃と亀裂が広がる。"],
  ["empower","強化",2,"#83dfff","#fffbd4","力場のオーラが立ち上がり、安定した脈動に変わる。"],
  ["frenzy","狂乱",2,"#ff275c","#ffd4b9","赤黒い混沌のオーラが不規則に明滅しながら加速する。"]
 ];
 function skillRecord(id,[key,name,duration,color,core,note]){
  const meta={id,key,name,duration,color,core,note,category:"undead",loop:false};
  if(key==="empower"||key==="frenzy"){
   const A=typeof UtilityAura!=="undefined"?UtilityAura:require("./utility-aura.js");
   const wild=key==="frenzy";
   const base=A.get("utility-aura-"+(wild?"chaos":"force")+"-unique-v1-front");
   // Merge the depth masks for a single transparent sheet without a unit.
   const clock=wild?"uTime*(.75+.70*uProgress)":"uTime";
   const pulse=wild?"(.84+.12*sin(uTime*27.)+.04*sin(uTime*49.))":"(.90+.10*cos(uTime*6.2831853))";
   const source=base.source.replace("float amount=mix(1.-front,front,AURA_FRONT);","float amount=1.;")
    .replace("vec4 c=effect(p,uTime,uProgress);",`float rise=smoothstep(0.,.24,uProgress);
     vec4 c=effect(p/(.72+.28*rise),${clock},uProgress);
     c.a*=rise*(1.-smoothstep(.78,1.,uProgress))*${pulse};`);
   if(!source.includes("float rise=smoothstep(0.,.24,uProgress)"))throw Error("オーラの発動時間を設定できません");
   return Object.freeze({...meta,source});
  }
  const C=typeof EffectComponents!=="undefined"?EffectComponents:require("./effect-components.js");
  const c=C.create(duration,"SIDE");c.name=name;c.loop=false;
  function add(part,start,end,x=0,y=0,scale=1,opacity=1){
   const p=C.instance(part,"skill"+c.parts.length,start,end);
   c.parts.push(Object.assign(p,{x,endX:x,y,endY:y,scale,opacity}));
   return p;
  }
  if(key==="fear"){
   add("ld-390-1",0,duration,0,.04,.94,.82);
   add("arc-176-3",.02,.57,0,.03,.94);
   for(const part of ["arc-176-2","arc-176-1"]){
    const eye=add(part,.08,duration,-.084,-.56,1.4);
    eye.params.phaseStart=.18;
   }
   add("hit-flash",.91,1.22,0,.084,.43,.8);
  }else if(key==="banshee"){
   for(const row of [374,375]){
    const delay=row===374?0:.24;
    const sound=C.soundSample({row,attribute:"音",name,duration:duration-delay,loop:false});
    for(const p of sound.parts){
     if(row===375&&p.partId!=="sound-pulse")continue;
     p.uid="wave"+c.parts.length;p.start+=delay;p.end+=delay;
     p.params.effectColor=row===374?"#c699ff":"#a0efff";
     if(row===375)p.params.waveCount=3;
     c.parts.push(p);
    }
   }
   add("sound-discord",.53,1.68,0,0,.91,.26).params.effectColor="#ccccff";
  }else if(key==="ruin"){
   add("ld-390-1",0,duration,0,-.18,.88,.87);
   for(const part of ["arc-530-1","arc-530-2","arc-530-3"]){
    const p=add(part,0,duration,0,0,.88);
    p.start=p.params.phaseStart*duration;p.end=p.params.phaseEnd*duration;
   }
   // The hammer lands at 58% of the clip. Offset the blunt part's local center.
   const hit=.58*duration,y=-.55*.88;
   add("physical-blunt-1",hit-.035,hit+.39,.12*.82,y+.11*.82,.82);
   add("hit-sparks",hit,1.4,0,y,.62,.9);
  }
  const compiled=C.compile(c);
  const source=compiled.source.replace(/gl_FragColor=result;\}\s*$/,
   "result.a*=smoothstep(0.,.04,uProgress)*(1.-smoothstep(.77,1.,uProgress));gl_FragColor=result;}");
  if(source===compiled.source)throw Error("死霊演出の終端を設定できません");
  return Object.freeze({...meta,source,composition:compiled.composition,definitions:C.referencedDefinitions(c)});
 }
 // One shared motion for the three existing articulated arms. Anchors are at ground level.
 const handKinds=[
  ["hands","骨","arm"],["hands-ghoul","亡者","ghoul-arm"],["hands-spectral","霊体","spectral-arm"]
 ];
 const riseMotion=`
if(p.y<0. || p.y>1.72 || abs(p.x)>.96)return vec4(0.);
float emerge=smoothstep(.035,.32,q)*(1.-smoothstep(.71,.978,q));
float beat=q*TAU*(2.1+.13*offsetPhase)+offsetPhase;
float lift=emerge*(1.49+.064*sin(beat*1.38)+.036*cos(beat*2.25));
float sway=radians(lean+4.5*sin(beat*.82));
p=mat2(cos(sway),sin(sway),-sin(sway),cos(sway))*p;
p.y+=1.08-lift;
if(p.y>1.08 || abs(p.x)>.76)return vec4(0.);
float elbow=10.*sin(beat)+5.*cos(beat*.67);
float wristAngle=23.*sin(beat*1.21-.94)+9.*cos(beat*2.04);
float spread=1.10+.29*sin(beat*1.42+.75);
float grip=.95*smoothstep(-.64,.77,sin(beat*1.24-1.65))*smoothstep(.12,.34,q);
float grab=0.;
`;
 const fissure=`
if(abs(p.x)>.48 || abs(p.y)>.30)return vec4(0.);
float openTime=smoothstep(0.,.13,q)*(1.-smoothstep(.85,1.,q));
float fog=fb(vec2(p.x*10.-q*1.7,p.y*14.-q*5.));
float width=abs(p.x);
float edge=.014*sin(43.*p.x)+.007*sin(97.*p.x);
float slit=abs(p.y+.022+edge*smoothstep(.03,.19,width));
float band=1.-smoothstep(.11,.45,width);
float crack=band*(1.-smoothstep(.003,.016,slit));
float pit=1.-smoothstep(.61,1.,length(vec2(p.x/.30,(p.y+.006)/.060)));
float haze=band*(1.-smoothstep(.02,.29,abs(p.y-.037)))*smoothstep(.18,.78,fog);
vec3 shadow=mix(vec3(.025,.012,.052),uColor,.32*haze);
return vec4(mix(shadow,uColor,.74*crack),openTime*sat(.86*crack+.92*pit+.73*haze));`;
 function deadHands(id,[key,label,part]){
  const C=typeof EffectComponents!=="undefined"?EffectComponents:require("./effect-components.js");
  const base=shapes.find(d=>d.id==="undead-shape-"+part);
  const duration=3.6,name="死者の手・"+label,note="地面から時間差で腕が伸び、空を掴みながら沈む。";
  const arm={...base,id:"undead-rise-"+part,name,category:"死霊",duration,description:note,params:[
   {id:"offsetPhase",name:"動きのずれ",default:0,min:0,max:6.28,step:.01},
   {id:"lean",name:"傾き（度）",default:0,min:-30,max:30,step:1}
  ],body:riseMotion+base.body};
  const ground={...arm,id:"undead-fissure",name:"死者の手・地割れ",params:[],body:fissure};
  return C.withDefinitions([arm,ground],()=>{
   const c=C.create(duration,"SIDE");c.name=name;c.loop=false;
   // x, ground y, scale, start, end, phase, outward lean, mirror
   for(const [x,y,scale,start,end,phase,lean,flipX] of [
    [-.38,-.48,.73,.21,3.19,2.4,-2,false],
    [.36,-.47,.76,.42,3.38,4.1,-2,true],
    [0,-.57,.94,.06,3.54,.3,1,false],
    [-.62,-.61,.58,.54,3.05,5.5,7,true],
    [.6,-.63,.62,.32,3.29,1.3,7,false]
   ]){
    const p=C.instance(arm.id,"arm"+c.parts.length,start,end);
    Object.assign(p,{x,y,endX:x,endY:y,scale,flipX});
    Object.assign(p.params,{offsetPhase:phase,lean});
    const mist=C.instance(ground.id,"rift"+c.parts.length,Math.max(0,start-.12),Math.min(duration,end+.12));
    Object.assign(mist,{x,y,endX:x,endY:y,scale,flipX});
    c.parts.push(p,mist);
   }
   const {source,composition}=C.compile(c);
   return Object.freeze({id,key,name,category:"undead",duration,loop:false,note,color:base.color,core:base.core,
    source,composition,definitions:C.referencedDefinitions(c)});
  });
 }
 const cache=new Map();
 function get(id){
  if(cache.has(id))return cache.get(id);
  const hands=handKinds.find(([key])=>id==="utility-undead-"+key+"-v1");
  if(hands){const record=deadHands(id,hands);cache.set(id,record);return record;}
  const skill=skills.find(([key])=>id==="utility-undead-"+key+"-v1");
  if(skill){const record=skillRecord(id,skill);cache.set(id,record);return record;}
  const entry=entries.find(e=>id==="utility-undead-"+e.key+"-v1");
  if(!entry)throw Error("未登録の死霊素材: "+id);
  const C=typeof EffectComponents!=="undefined"?EffectComponents:require("./effect-components.js");
  const {key,name,color,core,duration,note,body}=entry;
  const definition={id:"undead-"+key,version:1,name,category:"飛翔",view:"SIDE",
   duration,description:note,dependencies:["fire-common@1"],params:entry.params||[],body};
  const record=C.withDefinitions([definition],()=>{
   const c=C.create(duration,"SIDE");
   c.name=name;
   const impact=(part,start,end,scale,opacity)=>{
    const h=C.instance(part,"p"+c.parts.length,start,end,1);
    Object.assign(h,{x:.72,y:.085,endX:.72,endY:.085,scale,opacity});
    c.parts.push(h);
   };
   if(key==="swarm"){
    // Stagger both launch and arrival. The final, largest spirit overtakes the fading trails.
    for(const [start,end,arch,weave,mass] of [
     [0,1.45,.43,.35,.57],[.14,1.63,-.46,2.48,.63],
     [.27,1.84,.19,3.62,.72],[.42,2.06,-.22,5.13,.69],[.56,2.30,.01,1.46,.96]
    ]){
     const soul=C.instance(definition.id,"p"+c.parts.length,start,end);
     Object.assign(soul.params,{arch,weave,mass});
     c.parts.push(soul);
     const hit=start+.70*(end-start);
     impact("hit-flash",hit,hit+.18*mass,.36*mass,.54*mass);
    }
   }else{
    if(key==="skull")impact("hit-dust",.855,1.25,.49,.48);
    c.parts.push(C.instance(definition.id,"p"+c.parts.length,0,duration,1));
    if(key==="skull")impact("hit-flash",.825,1.025,.52,.86);
    else impact("hit-flash",1.05,1.30,.32,.49);
   }
   const compiled=C.compile(c);
   // The far edge must accommodate both the head and its moving fragments.
   const source=compiled.source.replace("p/=max(.1,uSize);",
    "p/=max(.1,min(uSize,"+sizeLimit+"));/* undead-fit */");
   if(source===compiled.source)throw Error("死霊の描画倍率を設定できません");
   return Object.freeze({id,key,category:"undead",name,color,core,duration,loop:false,note,
    composition:compiled.composition,definitions:C.referencedDefinitions(c),source});
  });
  cache.set(id,record);
  return record;
 }
 return Object.freeze({get,sizeLimit,shapes,category});
})();
if(typeof module!=="undefined")module.exports=UtilityUndead;
