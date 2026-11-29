/* Physical attacks. Versioned existing parts and separate physical-only definitions. */
const PhysicalCatalog=(()=>{
const C=typeof EffectComponents!=="undefined"?EffectComponents:require("./effect-components.js");
const attacks=[
["slash","斬撃","斜め斬り","physical-slash",0,.34],["horizontal","斬撃","横薙ぎ","physical-slash",-32,.34],["vertical","斬撃","縦斬り","physical-slash",58,.34],["cross","斬撃","十字斬り","physical-slash",0,.34],["spin","斬撃","回転斬り","spin",0,.48],
["thrust","刺突","直線突き","physical-thrust",0,.34],["pierce","刺突","貫通突き","pierce",0,.4],
["blunt","打撃","殴打","physical-blunt",0,.42],["smash","打撃","叩きつけ","smash",0,.54],["upper","打撃","振り上げ","smash",180,.54],["shock","打撃","衝撃波","shock",0,.50],
["arrow","射撃","矢","arrow",0,.44],["bullet","射撃","銃弾","bullet",0,.30],["scatter","射撃","散弾","scatter",0,.34],["rapid","射撃","連射","bullet",0,.30],["cannon","射撃","砲撃","cannon",0,.54],
["knife","投擲","投げナイフ","knife",0,.50],["javelin","投擲","投げ槍","javelin",0,.56],["stone","投擲","投石","stone",0,.65],["bomb","投擲","爆弾","bomb",0,.72],
["wave","斬撃波","飛ぶ斬撃","wave",0,.48],["wave-large","斬撃波","巨大斬撃波","wave",0,.62],
["claw","特殊攻撃","爪","claw",0,.40],["fang","特殊攻撃","牙","fang",0,.40],["tail","特殊攻撃","尾の薙ぎ払い","physical-slash",-42,.34],["charge","特殊攻撃","体当たり","charge",0,.48],
["crack","地面攻撃","地割れ","crack",0,.75],["ground","地面攻撃","地面衝撃","ground",0,.65],["debris","地面攻撃","岩片","debris",0,.68],
["guard-weapon","防御","武器受け","guard",0,.40],["guard-shield","防御","盾受け","shield",0,.45],["parry","防御","弾き","guard",32,.40],["deflect","防御","受け流し","guard",-32,.40],["hit-only","ヒット","ヒット単体","none",0,.42]
].map(([id,category,name,part,rotation,duration])=>({id,category,name,part,rotation,duration}));
const hits=[["none","なし"],["flash","瞬間閃光"],["sparks","金属火花"],["ring","衝撃輪"],["dust","粉塵"],["critical","クリティカル"]].map(([id,name])=>({id,name}));
const strengths=[["light","小",.72,.75],["normal","通常",1,1],["heavy","大",1.22,1.35]].map(([id,name,scale,power])=>({id,name,scale,power}));
const bodies={
spin:"float a=atan(p.y,p.x),r=length(p),head=q*TAU*1.3;float m=1.-smoothstep(.12,1.9,mod(head-a+TAU,TAU));float z=(1.-smoothstep(.016,.095,abs(r-.53)))*m;return vec4(mix(uColor,vec3(1.),z),sat(z*e));",
pierce:"float h=mix(-.80,.80,smoothstep(0.,.62,q));float x=(h-p.x)/.82;float z=(1.-smoothstep(.012,.065*max(.25,sin(3.14159*sat(x))),abs(p.y)))*step(0.,x)*step(x,1.);return vec4(mix(uColor,vec3(1.),z),sat(z*e));",
smash:"float h=mix(.70,-.30,smoothstep(0.,.58,q));float z=(1.-smoothstep(.015,.13,abs(p.x)))*step(h,p.y)*step(p.y,h+.48);float f=sat((q-.48)*1.9);float r=length((p-vec2(0.,-.30))/vec2(1.,.36));float wave=(1.-smoothstep(.012,.055,abs(r-.65*f)))*step(.48,q)*(1.-f);return vec4(mix(vec3(1.,.57,.18),vec3(1.,.98,.9),sat(z+wave)),sat((z+wave)*e));",
shock:"float r=length(p/vec2(1.,.65));float g=1.-pow(1.-q,3.);float z=1.-smoothstep(.009,.045,abs(r-(.08+.68*g)));return vec4(mix(uColor,vec3(1.),.7),sat(z*e));",
arrow:"vec2 v=p-vec2(mix(-.75,.75,q),0.);float shaft=1.-smoothstep(.006,.018,seg(v,vec2(-.37,0.),vec2(.05,0.)));float head=max(1.-smoothstep(.005,.018,seg(v,vec2(-.06,.043),vec2(.05,0.))),1.-smoothstep(.005,.018,seg(v,vec2(-.06,-.043),vec2(.05,0.))));float feather=1.-smoothstep(.006,.022,seg(v,vec2(-.34,.045),vec2(-.23,0.)));return vec4(mix(vec3(.57,.41,.24),vec3(.93,.96,1.),sat(head+feather*.5)),sat(max(shaft,max(head,feather))*e));",
bullet:"vec2 v=p-vec2(mix(-.8,.8,q),0.);float tip=1.-smoothstep(.015,.045,length(v/vec2(1.7,1.)));float trail=(1.-smoothstep(.005,.018,abs(v.y)))*smoothstep(-.44,-.02,v.x)*step(v.x,0.);return vec4(mix(vec3(1.,.58,.19),vec3(1.,1.,.9),tip),sat((tip+trail*.6)*e));",
scatter:"float x=mix(-.76,.76,q),z=0.;for(int i=0;i<7;i++){float k=float(i)-3.;vec2 v=p-vec2(x,k*.13*q);z=max(z,1.-smoothstep(.006,.025,seg(v,vec2(-.16,-k*.015),vec2(0.))));}return vec4(vec3(1.,.82,.44),sat(z*e));",
cannon:"vec2 v=p-vec2(mix(-.72,.72,q),0.);float core=1.-smoothstep(.08,.13,length(v/vec2(1.25,1.)));float smoke=(1.-smoothstep(.13,.26,length(v+vec2(.23,0.))))*(.45+.55*fb(v*25.+q));return over(vec4(.36,.34,.32,smoke*.65*e),vec4(mix(vec3(.39,.36,.32),vec3(.86,.79,.58),smoothstep(-.05,.08,v.x)),core*e));",
knife:"vec2 v=p-vec2(mix(-.73,.73,q),.18*sin(3.14159*q));float a=q*TAU*2.;v=vec2(dot(v,dir2(a)),dot(v,dir2(a+1.5707963)));float blade=(1.-smoothstep(.008,.025,abs(v.y)))*step(-.06,v.x)*step(v.x,.15);float grip=(1.-smoothstep(.018,.029,abs(v.y)))*step(-.16,v.x)*step(v.x,-.06);return vec4(mix(vec3(.34,.24,.13),vec3(.92,.96,1.),blade),sat(max(blade,grip)*e));",
javelin:"vec2 v=p-vec2(mix(-.73,.73,q),.25*sin(3.14159*q));float a=.35*cos(3.14159*q);v=vec2(dot(v,dir2(a)),dot(v,dir2(a+1.5707963)));float shaft=(1.-smoothstep(.008,.020,abs(v.y)))*step(-.38,v.x)*step(v.x,.15);float head=(1.-smoothstep(.009,max(.010,.05*(1.-sat((v.x-.15)/.14))),abs(v.y)))*step(.15,v.x)*step(v.x,.29);return vec4(mix(vec3(.54,.37,.20),vec3(.93,.96,1.),head),sat(max(shaft,head)*e));",
stone:"vec2 v=p-vec2(mix(-.73,.73,q),.45*sin(3.14159*q));float n=fb(v*40.+q),z=1.-smoothstep(.09,.13,length(v)+(n-.5)*.05);return vec4(mix(vec3(.29,.26,.23),vec3(.69,.65,.58),n),z*e);",
bomb:"vec2 v=p-vec2(mix(-.68,.68,q),.40*sin(3.14159*q));float z=1.-smoothstep(.09,.12,length(v));float fuse=1.-smoothstep(.008,.021,seg(v,vec2(.05,.08),vec2(.1,.16)));float spark=1.-smoothstep(.012,.04,length(v-vec2(.1,.16)));return over(vec4(mix(vec3(.17,.17,.19),vec3(.54,.50,.43),smoothstep(-.10,.09,v.y)),z*e),vec4(vec3(1.,.60,.14),sat((fuse+spark)*e)));",
wave:"vec2 v=p-vec2(mix(-.62,.55,q),0.);float y=abs(v.y),x=.11-.46*y*y;float z=(1.-smoothstep(.012,.08,abs(v.x-x)))*(1.-smoothstep(.34,.58,y));return vec4(mix(uColor,vec3(1.),z),sat(z*e));",
claw:"float z=0.;for(int i=0;i<3;i++){float k=float(i)-1.;vec2 v=p-vec2(k*.14,-k*.06);float f=sat(q*1.6);z=max(z,1.-smoothstep(.008,.04,seg(v,vec2(-.37,.39),mix(vec2(-.37,.39),vec2(.37,-.39),f))));}return vec4(mix(uColor,vec3(1.),z),sat(z*e));",
fang:"float g=smoothstep(0.,.52,q),z=0.;for(int i=0;i<4;i++){float x=(float(i)-1.5)*.15;z=max(z,1.-smoothstep(.012,.055,seg(p,vec2(x,.45),vec2(x,.45-.38*g))));z=max(z,1.-smoothstep(.012,.055,seg(p,vec2(x,-.45),vec2(x,-.45+.38*g))));}return vec4(vec3(.97,.94,.83),z*e);",
charge:"vec2 v=p-vec2(mix(-.68,.62,smoothstep(0.,.66,q)),0.);float r=length(v/vec2(.62,1.));float z=(1.-smoothstep(.016,.075,abs(r-.32)))*smoothstep(-.03,.12,v.x);float trail=(1.-smoothstep(.04,.25,abs(v.y)))*smoothstep(-.5,-.06,v.x)*step(v.x,0.);return vec4(mix(uColor,vec3(1.),z),sat((z+trail*.36)*e));",
crack:"float x=abs(p.x),front=.05+.78*smoothstep(0.,.65,q);float y=-.30+.08*sin(p.x*23.)+.035*sin(p.x*63.);float z=(1.-smoothstep(.006,.029,abs(p.y-y)))*step(x,front);float branches=(1.-smoothstep(.009,.023,abs(p.y-y-.13*sin(p.x*11.))))*step(x,front)*.6;return vec4(mix(vec3(.20,.14,.08),vec3(.68,.47,.26),branches),sat((z+branches)*e));",
ground:"float g=1.-pow(1.-q,3.);vec2 v=p-vec2(0.,-.32);float r=length(v/vec2(1.,.30));float z=1.-smoothstep(.01,.055,abs(r-.7*g));float dust=(1.-smoothstep(.12,.35,abs(r-.53*g)))*fb(v*22.+q)*.55;return over(vec4(.54,.46,.37,dust*e),vec4(vec3(1.,.78,.46),z*e));",
debris:"float z=0.;for(int i=0;i<13;i++){float k=float(i),a=hash(vec2(k,4.))*3.14159;vec2 c=vec2(0.,-.32)+dir2(a)*q*(.32+.5*hash(vec2(k,9.)))-vec2(0.,.40*q*q);vec2 v=p-c;float d=length(v)+(fb(v*60.+k)-.5)*.028;z=max(z,1.-smoothstep(.022,.047,d));}return vec4(mix(vec3(.29,.24,.20),vec3(.65,.55,.44),z),z*e);",
guard:"float g=1.-pow(1.-q,3.);float a=atan(p.y,p.x),r=length(p);float z=(1.-smoothstep(.012,.052,abs(r-.40)))*smoothstep(-1.25,-.9,a)*(1.-smoothstep(.9,1.25,a));float rays=pow(abs(cos(a*5.)),22.)*(1.-smoothstep(.08,.32,abs(r-.48*g)));return vec4(mix(vec3(.74,.83,.93),vec3(1.),z),sat((z+rays*.5)*e));",
shield:"vec2 v=p/vec2(.65,1.);float a=atan(v.y,v.x),r=length(v);float z=(1.-smoothstep(.015,.055,abs(r-.49)))*smoothstep(-1.35,-1.1,a)*(1.-smoothstep(1.1,1.35,a));float flash=(1.-smoothstep(.035,.18,length(p-vec2(.32,0.))))*(1.-smoothstep(.10,.5,q));return vec4(mix(vec3(.72,.80,.88),vec3(1.),flash),sat((z+flash)*e));"
};
const definitions=Object.entries(bodies).map(([id,code])=>({id:"attackfx-"+id,version:1,name:"物理・"+id,category:"物理攻撃・追加",view:"BOTH",duration:.5,description:"物理攻撃制作素材",dependencies:["fire-common@1"],params:[],body:"if(q<=0.||q>=1.)return vec4(0.);float e=smoothstep(0.,.045,q)*(1.-smoothstep(.72,1.,q));"+code}));
const find=(rows,id)=>rows.find(x=>x.id===id);
function options(raw={}){const a=find(attacks,raw.attack)||attacks[0],h=find(hits,raw.hit)||hits[0],s=find(strengths,raw.strength)||strengths[1];let count=Math.max(1,Math.min(4,Math.round(Number(raw.count)||1)));if(a.id==="rapid")count=Math.max(2,count);if(a.id==="cross")count=2;if(a.id==="hit-only")count=1;return {attack:a.id,hit:a.id==="hit-only"&&h.id==="none"?"flash":h.id,strength:s.id,count};}
function idFor(raw){const o=options(raw);return ["physical-v1",o.attack,o.hit,o.strength,o.count].join("_");}
function fromId(id){if(typeof id!=="string")return null;const m=id.match(/^physical-v1_([a-z-]+)_([a-z-]+)_([a-z-]+)_([1-4])$/);if(!m||!find(attacks,m[1])||!find(hits,m[2])||!find(strengths,m[3]))return null;return options({attack:m[1],hit:m[2],strength:m[3],count:Number(m[4])});}
function build(raw={}){
 const o=options(raw),a=find(attacks,o.attack),h=find(hits,o.hit),s=find(strengths,o.strength),parts=[],old=a.part.startsWith("physical-"),step=a.part==="physical-blunt"?.22:a.category==="射撃"?.14:.18;
 return C.withDefinitions(definitions,()=>{
  let duration=.2;
  const ms=v=>Math.round(v*1000)/1000;
  const add=(part,begin,end,rotation=0,scale=1,x=0,y=0)=>{begin=ms(begin);end=ms(end);const p=C.instance(part,"p"+parts.length,begin,end,1);p.rotation=rotation;p.scale=scale;p.x=p.endX=x;p.y=p.endY=y;if("powerScale" in p.params)p.params.powerScale=s.power;parts.push(p);duration=Math.max(duration,end);};
  if(a.part!=="none"){
   if(old&&a.id!=="cross"){const part=a.part+"-"+o.count,d=C.get(part,1);add(part,0,d.duration,a.rotation,s.scale);}
   else for(let i=0;i<o.count;i++){const begin=i*step,part=old?a.part+"-1":"attackfx-"+a.part,d=old?C.get(part,1).duration:a.duration;add(part,begin,begin+d,a.id==="cross"?(i===0?-38:52):a.rotation,s.scale*(a.id==="wave-large"?1.24:1));}
  }
  if(h.id!=="none"){const d=C.get("hit-"+h.id,1);for(let i=0;i<o.count;i++){const ranged=["射撃","投擲","斬撃波"].includes(a.category),begin=a.part==="none"?0:i*step+a.duration*(ranged?.82:.55);add("hit-"+h.id,begin,begin+d.duration,0,.74*s.scale,ranged?.50:.04,0);}}
  if(a.id==="bomb"&&h.id==="none"){for(let i=0;i<o.count;i++){const begin=i*step+a.duration*.8;add("hit-ring",begin,begin+.40,0,s.scale,.5,0);add("hit-dust",begin,begin+.65,0,s.scale,.5,0);}}
  const name=a.name+(o.count>1?"・"+o.count+"連撃":"")+(h.id!=="none"?"＋"+h.name:"")+(s.id!=="normal"?"（"+s.name+"）":"");
  const c=C.create(duration,"SIDE");c.name=name;c.parts=parts;const compiled=C.compile(c);
  return {id:idFor(o),name,category:a.category,duration,color:"#d8e3ec",note:"物理攻撃・"+a.category+" / "+o.count+"回 / "+s.name+" / ヒット："+h.name+"。横視点・左から右。制作試作。",options:o,source:compiled.source,composition:compiled.composition};
 });
}
return {attacks,hits,strengths,definitions,options,idFor,fromId,build};
})();
if(typeof module!=="undefined")module.exports=PhysicalCatalog;
