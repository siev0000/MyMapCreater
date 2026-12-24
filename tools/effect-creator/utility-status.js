/* Target-centred status overlays. No caster, hit flash or unit in the sheet. */
const UtilityStatus=(()=>{
 const duration=1.5;
 const tremor={
  id:"status-fear-tremor",version:1,name:"恐怖・震え線",category:"状態異常",view:"SIDE",duration,
  description:"頭上からこめかみへ震えながら落ちる五筋の影。",
  color:"#46246c",core:"#c5afff",dependencies:["fire-common@1"],params:[],
  body:`
if(abs(p.x)>.32 || abs(p.y)>.31)return vec4(0.);
float shadow=0.,light=0.;
for(int i=0;i<5;i++){
 float k=float(i)-2.,side=abs(k);
 float cycle=fract(q+.19*side+.07*k);
 float wave=6.2831853*cycle;
 float envelope=.58-.42*cos(wave);
 float top=.18-.047*side*side-.075*envelope;
 float h=(top-p.y)/(.16+.035*side);
 float fade=smoothstep(0.,.12,h)*(1.-smoothstep(.62,1.,h));
 float shake=.011*sin(5.*wave+k)+.009*sin(10.*h+2.*wave);
 float dx=abs(p.x-.105*k-shake);
 float width=.017-.008*clamp(h,0.,1.);
 shadow=max(shadow,(1.-smoothstep(width,width+.025,dx))*fade*envelope);
 light=max(light,(1.-smoothstep(.002,width,dx))*fade*envelope);
}
return vec4(mix(vec3(.10,.035,.19),vec3(.77,.68,1.),light),shadow*.94);
`};
 // Each glyph is drawn in local coordinates. One turn of q is one sheet.
 const hearts=`
if(abs(p.x)>.38 || abs(p.y)>.25)return vec4(0.);
vec4 result=vec4(0.);
for(int i=0;i<3;i++){
 float k=float(i),f=fract(q+k/3.);
 float rise=sin(3.14159265*f);
 vec2 c=vec2(.187*(k-1.)+.041*sin(TAU*f+2.*k),-.13+.29*f);
 vec2 d=(p-c)/(.062+.043*rise);
 d.y-=.45*sqrt(abs(d.x))-.12;
 float r=length(d*vec2(1.2,1.3));
 float shine=1.-smoothstep(.04,.32,length(d-vec2(-.34,.31)));
 vec3 col=mix(uColor,uCore,clamp(.87-.74*r+shine,0.,1.));
 result=over(result,vec4(col,(1.-smoothstep(.78,1.,r))*rise));
}
return result;`;
 const spiral=`
vec4 trails=vec4(0.);
for(int i=2;i>=0;i--){
float lag=float(i)*.065;
float phaseQ=fract(q)-lag;
vec2 d=(p-vec2(.075*sin(TAU*phaseQ),.028*cos(TAU*phaseQ)))*vec2(1.,1.9);
float r=length(d);
if(r>.37)continue;
float a=atan(d.y,d.x+.00001)/TAU-phaseQ;
float coil=abs(fract(7.6*r-a+.5)-.5)/7.6;
float tail=1.-smoothstep(.24,.34,r);
float line=(1.-smoothstep(.011,.033,coil))*tail;
float bead=1.-smoothstep(.025,.052,length(d-.28*vec2(cos(TAU*phaseQ),sin(TAU*phaseQ))));
trails=over(trails,vec4(mix(uColor,uCore,max(bead,line*tail)),max(line,bead)*(i==0?1.:.24)));
}
return trails;`;
 const sleep=`
if(abs(p.x)>.38 || abs(p.y)>.29)return vec4(0.);
vec4 result=vec4(0.);
for(int i=0;i<3;i++){
 float f=fract(q+float(i)/3.);
 vec2 d=(p-vec2(-.22+.44*f+.018*sin(f*TAU),-.17+.36*f))/(.039+.05*f);
 vec2 a=vec2(.71,.84);
 float z=min(seg(d,-a,a),length(vec2(max(0.,abs(d.x)-a.x),abs(d.y)-a.y)));
 float fade=smoothstep(0.,.16,f)*(1.-smoothstep(.74,1.,f));
 result=over(result,vec4(mix(uCore,uColor,smoothstep(.05,.38,z)),fade*(1.-smoothstep(.16,.4,z))));
}
return result;`;
 const sparks=`
if(abs(p.x)>.51 || abs(p.y)>.61)return vec4(0.);
float energy=0.;
for(int i=0;i<4;i++){
 float k=float(i),side=mod(k,2.)*2.-1.;
 float f=fract(2.*q+.25*k);
 vec2 d=vec2(p.x*side-.27,p.y-.43*(floor(.5*k)-.5));
 vec2 a=vec2(.05*sin(TAU*f+k),.26);
 vec2 b=vec2(-.116,.01+.054*sin(TAU*f));
 vec2 c=vec2(.083,.09);
 float dist=min(seg(d,a,b),min(seg(d,b,c),seg(d,c,vec2(-.065,-.26))));
 float amp=sin(3.14159265*f);
 energy=max(energy,amp*amp*(.67*exp(-dist*19.)+.82*(1.-smoothstep(.008,.026,dist))));
}
return vec4(mix(uColor,uCore,smoothstep(.4,1.2,energy)),min(1.,energy));`;
 const questions=`
if(abs(p.x)>.4||abs(p.y)>.25)return vec4(0.);
vec4 result=vec4(0.);
for(int i=0;i<2;i++){
 float side=float(i)*2.-1.;
 float a=TAU*q+side*1.57;
 float angle=side*.24+.24*sin(a);
 vec2 d=p-vec2(.134*side,.043*sin(a));
 d=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*d;
 d/=1.+.1*cos(a);
 vec2 cap=d-vec2(0.,.064);
 float arc=abs(length(cap)-.064);
 if(cap.y<0.)arc=length(vec2(abs(cap.x)-.064,cap.y));
 float hook=min(seg(d,vec2(.064,.064),vec2(.055,.025)),seg(d,vec2(.055,.025),vec2(0.,-.013)));
 float stem=seg(d,vec2(0.,-.013),vec2(0.,-.047));
 float dist=min(min(arc,hook),min(stem,length(d-vec2(0.,-.115))-.006));
 float ink=1.-smoothstep(.011,.026,dist);
 result=over(result,vec4(mix(uColor,uCore,ink),1.-smoothstep(.026,.042,dist)));
}
return result;`;
 const stone=`
// The fragments have no time input. Dust fades before it reaches their top edge.
if(abs(p.x)>.49||p.y<-.12||p.y>.73)return vec4(0.);
vec4 result=vec4(0.);
if(p.y<.15){
 for(int i=0;i<7;i++){
  float k=float(i);
  float dx=(k-3.)*.125+.028*sin(k*8.);
  vec2 size=vec2(.045+.041*hash(vec2(k,4.)),.028+.04*hash(vec2(k,7.)));
  vec2 d=(p-vec2(dx,-.029+size.y+.026*sin(5.*k)))/size;
  float edge=max(abs(d.x+.23*d.y)+.3*abs(d.y),max(d.y+.52*abs(d.x-.2),-d.y));
  float facet=.23+.32*step(.12,d.x+.38*d.y)+.34*step(.46,d.y-.15*d.x);
  result=over(result,vec4(mix(uColor,uCore,facet),1.-smoothstep(.77,1.09,edge)));
 }
}
if(p.y>.15){
 for(int i=0;i<9;i++){
  float k=float(i),f=fract(q+k*.381966);
  float side=mod(k,2.)*2.-1.;
  float x=side*(.105+.236*hash(vec2(k,13.)))+.022*sin(TAU*f+k);
  float y=.17+(.28+.27*hash(vec2(k,11.)))*(1.-f*f);
  float r=length((p-vec2(x,y))*vec2(1.,.82));
  float fade=smoothstep(.02,.26,f)*(1.-smoothstep(.70,.98,f));
  float dust=1.-smoothstep(.003,.014+.008*hash(vec2(k,3.)),r);
  result=over(result,vec4(uCore,.72*dust*fade));
 }
}
return result;`;
 const miasma=`
if(abs(p.x)>.44||abs(p.y)>.43)return vec4(0.);
vec4 result=vec4(0.);
for(int i=0;i<6;i++){
 float k=float(i),f=fract(q+k*.381966);
 float side=mod(k,2.)*2.-1.;
 vec2 d=p-vec2(side*(.126+.078*sin(k+4.*f)),-.25+.53*f);
 d.x+=.042*sin(d.y*18.+k+TAU*f);
 float r=length(d/vec2(.077+.04*f,.16));
 float alpha=(1.-smoothstep(.22,1.,r))*sin(3.14159265*f);
 result=over(result,vec4(mix(vec3(.03,.009,.058),uColor,r*.84),.85*alpha));
}
return result;`;
 const sigil=`
float r=length(p);
if(r>.43)return vec4(0.);
float a=atan(p.y,p.x+.00001)+TAU*q;
float sector=mod(a+TAU/12.,TAU/6.)-TAU/12.;
vec2 d=r*vec2(cos(sector),sin(sector));
float sigil=min(abs(r-.285),abs(r-.374));
float rune=min(seg(d,vec2(.22,0.),vec2(.41,0.)),seg(d,vec2(.32,-.068),vec2(.35,.066)));
float pulse=.58+.34*cos(3.*a);
float ring=(1.-smoothstep(.006,.021,min(sigil,rune)))*pulse;
float crossMark=min(seg(p,vec2(-.115,.115),vec2(.115,-.115)),seg(p,vec2(.115,.115),vec2(-.115,-.115)));
float mark=(1.-smoothstep(.012,.043,crossMark))*(.69+.29*sin(TAU*q));
return vec4(mix(uColor,uCore,max(mark,ring)*.81),max(mark,ring));`;
 const stars=`
if(abs(p.x)>.44||abs(p.y)>.22)return vec4(0.);
float orbit=abs(length(p*vec2(1.,3.7))-.294);
vec4 result=vec4(uColor,.39*(1.-smoothstep(.006,.038,orbit)));
for(int i=0;i<3;i++){
 float a=TAU*(q+float(i)/3.);
 vec2 d=p-vec2(.294*cos(a),.079*sin(a));
 float angle=atan(d.x,d.y+.00001)+TAU*q;
 float sector=mod(angle+TAU/10.,TAU/5.)-TAU/10.;
 float radius=length(d)/(.097-.022*sin(a));
 float edge=radius*(cos(sector)+2.08*abs(sin(sector)));
 result=over(result,vec4(mix(uCore,uColor,smoothstep(.18,.96,edge)),1.-smoothstep(.84,1.13,edge)));
}
return result;`;
 const recipes=[
  ["fear","恐怖","#46246c","#c5afff","対象の頭上で黒紫の靄と震え線が巡る。",.63,tremor.body,"震え線"],
  ["charm","魅了","#e72977","#ffe9fc","桃色のハートが頭上に浮かぶ。",.61,hearts,"ハート"],
  ["confusion","混乱","#60307e","#fff1a2","二つの疑問符が交互に傾く。",.64,questions,"疑問符"],
  ["hallucination","幻覚","#8a45de","#e5ceff","薄い残像を引いて紫の渦が揺れる。",.65,spiral,"幻の渦"],
  ["sleep","睡眠","#477ddd","#ebffff","小さなZがゆっくり昇る。",.62,sleep,"寝息"],
  ["paralysis","麻痺","#ffab08","#ffffca","左右に短い電撃が走る。",0,sparks,"電撃"],
  ["poison","毒","#8b2bc9","#e4bfff","毒の泡が足元から浮かぶ。",0],
  ["petrify","石化","#383946","#d6d8db","静止した石片の上に少量の石粉が落ちる。",-.54,stone,"石片と石粉"],
  ["curse","呪い","#8538a5","#efa3ff","小さな髑髏を黒紫の瘴気が包む。",.49,miasma,"瘴気"],
  ["sigil","呪印","#771358","#ff8ad9","胸元の印を囲む呪紋が回る。",.04,sigil,"呪紋"],
  ["stun","気絶","#f7ac09","#ffffde","三つの星が頭上を巡る。",.65,stars,"星の環"]
 ];
 const items=recipes.map(([key,name])=>[key,name]);
 const cache=new Map();
 function get(id){
  if(cache.has(id))return cache.get(id);
  const recipe=recipes.find(([key])=>id==="utility-status-"+key+"-v1");
  if(!recipe)throw Error("未登録の状態異常: "+id);
  const [key,label,color,core,note,y,body,partName]=recipe;
  const C=typeof EffectComponents!=="undefined"?EffectComponents:require("./effect-components.js");
  const part=key==="fear"?tremor:body?{
   id:"status-"+key+"-loop",version:1,name:label+"・"+partName,category:"状態異常",
   view:"SIDE",duration,description:note,color,core,dependencies:["fire-common@1"],params:[],body
  }:null;
  return C.withDefinitions(part?[part]:[],()=>{
   const c=C.create(duration,"SIDE");c.name=label+"（持続）";c.loop=true;
   function place(partId,uid,offset,scale=1,opacity=1){
    const p=C.instance(partId,uid,0,duration);
    p.y=p.endY=offset;p.scale=scale;p.opacity=opacity;
    c.parts.push(p);
    return p;
   }
   if(key==="fear")place("ld-390-loop-1","mist",.44,.41,.38);
   if(key==="sigil")place("ld-390-loop-1","mist",y,.53,.36);
   if(key==="poison")place("arc-361-loop-2","bubbles",0,1.08);
   else place(part.id,key==="fear"?"shiver":key,y);
   if(key==="curse"){
    const skull=place("undead-shape-skull","skull",.657,.255,.94);
    skull.tint="#cc8cff";skull.tintMix=.8;
    skull.params.gape=.23;
   }
   const {source,composition}=C.compile(c);
   const record=Object.freeze({id,key,category:"status",name:c.name,duration,loop:true,
    color,core,note,source,composition,definitions:C.referencedDefinitions(c)});
   cache.set(id,record);
   return record;
  });
 }
 return {items,get};
})();
if(typeof module!=="undefined")module.exports=UtilityStatus;
