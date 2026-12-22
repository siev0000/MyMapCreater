// Each strip is a sequence of [longitudinal position, lower edge, upper edge].
// -1 is the pommel, 0 the adjustable joint and +1 the tip. Both renderers
// use these sections. Multiple strips allow gaps, tines and a bowstring.
const WeaponOutlines=(()=>{
 const mirror=strip=>strip.map(([x,a,b])=>[x,-b,-a]);
 const symmetric=points=>points.map(([x,r])=>[x,-r,r]);
 const shaft=r=>symmetric([[-1,r*1.3],[-.94,r*1.3],[-.93,r],[0,r],[.1,r]]);
 const grip=shaft(.34);
 const tine=[[.01,0,.28],[.12,.32,.74],[.22,.62,.81],[.7,.61,.79],[.71,.47,.93],[.96,.7,.7]];
 // Head, short socket and hooked pick are separate strips around the eye.
 const pick=[[-.09,-.99,-.99],[.04,-.87,-.71],[.24,-.72,-.34],[.36,-.6,-.08],[.64,-.35,-.08],[.77,-.14,-.08]];
 const cheek=symmetric([[.08,.12],[.19,.25],[.8,.25],[.94,.13],[1,.06]]);
 const bit=[[-.09,.81,.81],[-.04,.63,.91],[.05,.5,.97],[.26,.16,1],[.54,.12,.99],[.77,.22,.91],[1,.67,.67]];
 const axe=[[-.09,.76,.76],[0,.61,.89],[.16,.47,.97],[.23,-.2,1],[.34,-.24,1],[.75,-.24,.97],[.84,-.2,.93],[.94,.49,.85],[1,.76,.76]];
 const bow=[[-.94,.98,1],[-.48,.83,.89],[-.2,.64,.73],[.08,.34,.48],[.14,0,.28],[.23,0,.15]];
 const shapes={};
 function add(type,title,reach,peakAt,radius,bend,joint,strips,curve=false){
  const id="weapon-"+type+"-profile",prefix="uW"+type+"_";
  const control=type==="spear"?"軸幅":curve?"反り":type==="whip"?"振幅":"配分";
  // Positive local Y is up. Mount the working edge below the shaft.
  if(["axe","warhammer","battleaxe","halberd"].includes(type))strips=strips.map(mirror);
  shapes[type]={type,title,id,prefix,reach,peakAt,radius,bend,joint,strips,curve,control,retired:type==="bow"||type==="gun"};
 }
 add("single","片刃剣",.9,.25,.15,.56,"鍔",[
  grip,symmetric([[-.055,.85],[.04,.85]]),[[0,-.57,.48],[.5,-.55,.46],[.78,-.42,.46],[1,.46,.46]]]);
 add("katana","刀",.99,.255,.15,.44,"鍔",[
  symmetric([[-1,.29],[-.94,.29],[-.93,.234],[0,.234]]),
  symmetric([[-.05,.35],[-.03,.49],[.022,.49],[.03,.34]]),
  [[0,-.26,.27],[.64,-.21,.225],[.895,-.18,.20],[.947,-.10,.18],[1,.14,.14]]],true);
 add("spear","槍",1,.8,.052,.34,"穂元",[]);
 // Shared with spiral lunge. The original head is .36 long with a .245 bevel.
 const spearSurface=`// Narrow shaft and a short leaf point, with a bevel on one face.
float leaf=sat(min(back/.245,(.36-back)/.115));
float shaft=shaftWidth*smoothstep(.22,.32,back);
float halfWidth=max(shaft,pointWidth*leaf);
float spear=(1.-smoothstep(-.011,.011,abs(p.y)-halfWidth))*mask;
float facet=smoothstep(-.014,.014,p.y+.006)*smoothstep(0.,.35,leaf);
vec3 metal=mix(uColor*.76,uCore,.26+.66*facet);
metal=mix(metal,vec3(1.),.42*leaf*fade);
`;
 const spearBody=`
float tip=1.80*reach-.90;
if(p.x<-.90||p.x>tip)return vec4(0.);
float back=(tip-p.x)*.36/(1.80*reach*(1.-peakAt));
float shaftWidth=.05*bend;
float pointWidth=radius;
float fade=1.;
float mask=smoothstep(0.,.018,tip-p.x);
`+spearSurface+`
return vec4(metal,spear);`;
 add("axe","斧",.78,.65,.32,.48,"刃元",[symmetric([[-1,.15],[-.93,.15],[-.84,.105],[0,.095],[.51,.13]]),axe]);
 add("club","棍棒",.84,.32,.16,.52,"握り",[
  symmetric([[-1,.37],[-.94,.4],[-.86,.27],[0,.28],[.16,.4],[.45,.73],[.68,.95],[.83,1],[.91,.94],[.97,.7],[1,.27]])]);
 add("warhammer","戦槌",.95,.755,.35,.5,"槌頭",[
  shaft(.105),cheek,pick,[[.08,.7,.98],[.23,.7,.98],[.24,.54,.98],[.34,.12,.98],[.67,.12,.98],[.76,.54,.98],[.77,.7,.98],[.95,.7,.98]]]);
 add("bow","弓",.59,.71,.46,.47,"握り",[
  bow,mirror(bow),symmetric([[-.97,1],[-.94,1]]),symmetric([[-1,.026],[.54,.026],[.55,.135],[1,0]])]);
 add("gun","銃",.79,.4,.28,.54,"機関部",[
  [[-1,-.64,.22],[-.92,-.62,.22],[-.2,-.12,.24],[0,-.18,.28]],
  [[-.32,-.9,-.69],[-.13,-.91,.07],[0,-.58,.15],[.1,-.11,.21]],
  [[0,-.23,.44],[.46,-.18,.44],[.51,.02,.38],[.93,.07,.33],[.94,.01,.39],[1,.01,.39]],
  [[.78,.32,.49],[.85,.32,.49]]]);
 add("staff","杖",.98,.73,.215,.54,"杖頭",[
  shaft(.14),symmetric([[-.05,.29],[.12,.29],[.24,.14]]),
  symmetric([[.18,0],[.44,.42],[.54,.42],[.8,0]]),
  [[.03,.06,.32],[.25,.58,.87],[.47,.69,1],[.74,.58,.85],[1,0,.28]],
  mirror([[.03,.06,.32],[.25,.58,.87],[.47,.69,1],[.74,.58,.85],[1,0,.28]])]);
 add("halberd","斧槍",1,.63,.29,.48,"穂元",[
  shaft(.09),symmetric([[0,.125],[.45,.125],[.5,.235],[1,0]]),
  [[-.14,.78,.78],[0,.53,.9],[.12,.34,.98],[.18,.07,1],[.31,.07,.98],[.42,.36,.88],[.52,.59,.59]],
  [[-.05,-.88,-.88],[.12,-.59,-.23],[.17,-.51,-.07],[.33,-.14,-.07]]]);
 add("trident","三叉槍",1,.665,.22,.5,"穂元",[
  shaft(.12),symmetric([[-.035,.21],[.1,.21],[.19,.105],[.69,.105],[.705,.26],[1,0]]),tine,mirror(tine)]);
 add("battleaxe","戦斧",.93,.735,.405,.49,"刃元",[shaft(.094),cheek,bit,pick]);
 add("whip","鞭",1,.235,.265,.69,"握り",[
  symmetric([[-1,.2],[-.93,.2],[-.91,.134],[-.1,.134],[-.09,.2],[0,.2]]),
  symmetric([[0,.108],[.32,.087],[.8,.051],[1,.029]])]);
 add("katar","拳刃",.58,.38,.21,.44,"鍔",[
  [[-1,.61,.83],[0,.61,.86],[.24,.39,.39]], [[-1,-.83,-.61],[0,-.86,-.61],[.24,-.39,-.39]],
  symmetric([[-.74,.68],[-.58,.68]]),symmetric([[-.42,.68],[-.28,.68]]),symmetric([[-.06,.84],[.06,.84],[.23,.57],[.52,.42],[1,0]])]);
 const byPrefix=Object.fromEntries(Object.values(shapes).map(d=>[d.prefix,d]));
 const float=n=>Number.isInteger(n)?n+".":String(n);
 function shader(d){
  const lines=[`
float wx=(p.x+.90)/(1.8*reach);
if(wx<0.||wx>1.||abs(p.y)>radius+.015)return vec4(0.);
wx=wx<peakAt?wx/peakAt-1.:(wx-peakAt)/(1.-peakAt);
float wy=p.y/radius;`,
   d.curve?"wy+=.78*bend*(1.-max(wx,0.)*max(wx,0.));":
   d.type==="whip"?"if(wx>0.)wy-=bend*sin(6.2831853*wx)*smoothstep(0.,.16,wx);":"if(wx>0.)wx=wx<bend ? .5*wx/bend:.5+.5*(wx-bend)/(1.-bend);",
   "float wd=2.;vec2 we;"];
  for(const strip of d.strips)for(let i=1;i<strip.length;i++){
   const [a,lo,hi]=strip[i-1].map(float),[b,endLo,endHi]=strip[i].map(float);
   lines.push(`if(wx>=${a}&&wx<=${b}){we=mix(vec2(${lo},${hi}),vec2(${endLo},${endHi}),(wx-(${a}))/(${b}-(${a})));wd=min(wd,max(we.x-wy,wy-we.y));}`);
  }
  lines.push(`
if(wd>1.)return vec4(0.);
float distEdge=wd*radius;
float rim=1.-smoothstep(0.,.015,abs(distEdge));
vec3 face=mix(uColor*.48,uCore,.16+.35*smoothstep(-.45,.5,wy));
if(wx<0.&&abs(wy)<.36)face*=.57+.22*step(.5,fract(wx*14.));
return vec4(mix(face,uCore,.78*rim),1.-smoothstep(-.007,.007,distEdge));`);
  return lines.join("\n");
 }
 function definition(d){
  const param=(id,name,min,max,step=.01)=>({id,name,min,max,default:d[id],step});
  return {id:d.id,name:d.title,version:1,category:"形状・武器",duration:1,view:"BOTH",dependencies:["fire-common@1"],
   description:d.title+"の静止形状。全長、"+d.joint+"の位置、幅、"+d.control+"を調整。",
   params:[param("reach","全長",.35,1),param("peakAt",d.joint+"の位置",.14,.85),
    param("radius",d.type==="spear"?"穂先の半幅":"半幅",d.type==="spear" ? .035 : .08,.46,d.type==="spear" ? .001 : .005),param("bend",d.control,d.curve?0:.15,d.curve ? .65 : .85)],body:d.type==="spear"?spearBody:shader(d)};
 }
 function mapSection(d,s,x){
  const curved=d.curve||d.type==="whip";
  const along=curved?x:x<.5?x*2*s.bend:s.bend+(x-.5)*2*(1-s.bend);
  const t=Math.min(1,Math.max(0,x/.16));
  const offset=d.curve?-.78*s.bend*(1-Math.max(0,x)**2):
   d.type==="whip"?s.bend*Math.sin(2*Math.PI*x)*t*t*(3-2*t):0;
  return {x:along,y:offset};
 }
 function geometry(d,s,w,h){
  const left=26,mid=h/2,range=Math.max(1,Math.min(w-52,(mid-24)*1.8/s.radius));
  const scale=range/1.8,tip=left+range*s.reach,peak=left+(tip-left)*s.peakAt,r=s.radius*scale;
  if(d.type==="spear"){
   const shaft=.05*s.bend*scale,shoulder=tip-(tip-peak)*.245/.36;
   const outline=[[left,shaft],[peak,shaft]];
   for(let i=0;i<=32;i++){
    const back=.36-i*.115/32,t=Math.max(0,Math.min(1,(back-.22)/.10));
    outline.push([tip-(tip-peak)*back/.36,Math.max(shaft*t*t*(3-2*t),r*i/32)]);
   }
   outline.push([tip,0]);
   const path="M"+outline.map(([x,y])=>[x,mid-y]).join("L")+"L"+outline.reverse().map(([x,y])=>[x,mid+y]).join("L")+"Z";
   const top=Math.max(23,mid-Math.max(45,r+22)),bottom=Math.min(h-23,mid+Math.max(45,shaft+22)),cx=(left+peak)/2;
   const points={width:[peak,top],tip:[tip,mid],curve:[cx,bottom]};
   const guides="M"+peak+" "+top+"L"+shoulder+" "+(mid-r)+" M"+cx+" "+bottom+"V"+(mid+shaft);
   return {left,range,mid,scale,tip,peak,r,path,points,guides,weapon:true,outline:d};
  }
  const curved=d.curve||d.type==="whip";
  function point([x,lo,hi],upper){
   const section=mapSection(d,s,x),along=section.x;
   const y=(upper?hi:lo)+section.y;
   return [peak+(x<0?x*(peak-left):along*(tip-peak)),mid-y*r];
  }
  // Sample curves only for the editing contour. The shader evaluates them directly.
  const path=d.strips.map(strip=>{
   const pts=[strip[0]];
   for(let i=1;i<strip.length;i++){
    const [x,l,h]=strip[i-1],[end,lo,hi]=strip[i];
    const count=curved&&end>0?Math.ceil((end-x)*64):1;
    for(let n=1;n<count;n++)pts.push([x+(end-x)*n/count,l+(lo-l)*n/count,h+(hi-h)*n/count]);
    if(!curved&&x<.5&&end>.5){
     const f=(.5-x)/(end-x);
     pts.push([.5,l+(lo-l)*f,h+(hi-h)*f]);
    }
    pts.push(strip[i]);
   }
   return "M"+pts.map(p=>point(p,true)).concat(pts.reverse().map(p=>point(p,false))).join("L")+"Z";
  }).join("");
  const top=Math.max(23,mid-Math.max(45,r+22)),bottom=Math.min(h-23,mid+Math.max(45,r+22));
  const cx=peak+(tip-peak)*(d.curve ? .5 : d.type==="whip" ? .75 : s.bend);
  const points={width:[peak,top],tip:[tip,mid],curve:[cx,bottom]};
  const guides="M"+peak+" "+top+"V"+mid+" M"+cx+" "+bottom+"V"+mid;
  return {left,range,mid,scale,tip,peak,r,path,points,guides,weapon:true,outline:d};
 }
 return {shapes,byPrefix,definition,geometry,spearSurface,mapSection};
})();
if(typeof module!=="undefined")module.exports=WeaponOutlines;
