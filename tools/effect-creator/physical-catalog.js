/* Physical attacks. Versioned existing parts and separate physical-only definitions. */
const PhysicalCatalog=(()=>{
const C=typeof EffectComponents!=="undefined"?EffectComponents:require("./effect-components.js");
const attacks=[
["slash","斬撃","斜め斬り","physical-slash",0,.34],["horizontal","斬撃","横薙ぎ","physical-slash",-32,.34],["vertical","斬撃","縦斬り","physical-slash",58,.34],["cross","斬撃","十字斬り","physical-slash",0,.34],["spin","斬撃","回転斬り","spin",0,.48],
["thrust","刺突","直線突き","physical-thrust",0,.34],["pierce","刺突","貫通突き","pierce",0,.4],
["blunt","打撃","殴打","impact-punch",0,.42],["smash","打撃","叩きつけ","impact-smash",-38,.54],["upper","打撃","振り上げ","impact-upper",38,.54],["shock","打撃","衝撃波","impact-shock",0,.50],
["arrow","射撃","矢","arrow",0,.44],["bullet","射撃","銃弾","bullet",0,.30],["scatter","射撃","散弾","scatter",0,.34],["rapid","射撃","連射","bullet",0,.30],["cannon","射撃","砲撃","cannon",0,.54],
["knife","投擲","投げナイフ","knife",0,.50],["javelin","投擲","投げ槍","javelin",0,.56],["stone","投擲","投石","stone",0,.65],["bomb","投擲","爆弾","bomb",0,.72],
["wave","斬撃波","飛ぶ斬撃","wave",0,.48],["wave-large","斬撃波","巨大斬撃波","wave",0,.62],
["claw","特殊攻撃","爪","claw",0,.40],["fang","特殊攻撃","牙","fang",0,.40],["tail","特殊攻撃","尾の突き","tail-sweep",0,.46],["tail-sweep","特殊攻撃","尾の回転薙ぎ払い","tail-low-sweep",0,.56],["charge","特殊攻撃","体当たり","charge",0,.48],["wing","特殊攻撃","翼の横薙ぎ","wing-sweep",0,.52],["wing-flap","特殊攻撃","翼の羽ばたき・突風","wing-flap",0,.66],
["crack","地面攻撃","地割れ","crack",0,.75],["ground","地面攻撃","地面衝撃","ground",0,.65],["debris","地面攻撃","岩片","debris",0,.68],
["guard-weapon","防御","武器受け","guard",0,.40],["guard-shield","防御","盾受け","shield",0,.45],["parry","防御","弾き","guard",32,.40],["deflect","防御","受け流し","guard",-32,.40],["hit-only","ヒット","ヒット単体","none",0,.42]
,
["slash-thin","斬撃","細刃・高速一閃","slash-thin",0,0.26],
["slash-heavy","斬撃","重い大斬り","slash-heavy",0,0.5],
["slash-draw","斬撃","抜刀一閃","slash-draw",0,0.37],
["thrust-quick","刺突","高速細突き","thrust-quick",0,0.25],
["thrust-heavy","刺突","重槍突き","thrust-heavy",0,0.45],
["thrust-drill","刺突","螺旋突き","thrust-drill",0,0.55],
["blunt-light","打撃","軽打","impact-light",0,0.29],
["blunt-heavy","打撃","重打・爆砕","impact-heavy",0,0.58],
["blunt-recoil","打撃","吹き飛ばし打撃","impact-recoil",0,0.52],
["shot-fast","射撃","高速弾","shot-fast",0,0.2],
["shot-pierce","射撃","貫通弾","shot-pierce",0,0.36],
["shot-blast","射撃","炸裂弾","shot-blast",0,0.59],
["throw-axe","投擲","回転投斧","throw-axe",0,0.55],
["throw-boomerang","投擲","ブーメラン","throw-boomerang",0,0.88],
["throw-volley","投擲","連続投げ刃","throw-volley",0,0.52],
["wave-thin","斬撃波","薄刃飛翔","wave-thin",0,0.36],
["wave-double","斬撃波","二重斬撃波","wave-double",0,0.57],
["wave-wide","斬撃波","扇状斬撃波","wave-wide",0,0.55],
["claw-heavy","特殊攻撃","巨大爪撃","claw-heavy",0,0.48],
["charge-heavy","特殊攻撃","重突進","charge-heavy",0,0.53],
["crush","特殊攻撃","押し潰し","crush",-38,0.58],
["ground-crater","地面攻撃","地面陥没","ground-crater",0,0.82],
["ground-spray","地面攻撃","土砂噴出","ground-spray",0,0.75],
["ground-dust","地面攻撃","土煙","ground-dust",0,0.92],
["guard-break","防御","ガードブレイク","guard-break",0,0.58],
["parry-flash","防御","パリィ成功","parry-flash",0,0.38],
["counter","防御","カウンター","counter",0,0.48],
["slash-combo","斬撃","連続斬り","slash-combo",0,0.72],
["slash-arc","斬撃","円弧斬り","slash-arc",0,0.48],
["slash-reverse","斬撃","逆袈裟","slash-reverse",0,0.43],
["slash-cross-heavy","斬撃","十字斬り強化版","slash-cross-heavy",0,0.66],
["slash-charge","斬撃","溜め斬り","slash-charge",0,0.88],
["thrust-multi","刺突","多段突き","thrust-multi",0,0.62],
["thrust-drill-multi","刺突","ドリル連続刺突","thrust-drill-multi",0,0.76],
["blunt-solid","打撃","重打","impact-solid",0,0.5],
["blunt-explode","打撃","爆砕","impact-explode",0,0.64],
["blunt-crater","打撃","地面陥没つき","impact-crater",-38,0.62],
["blunt-hammer","打撃","ハンマー叩きつけ","impact-hammer",-38,0.68],
["shot-laser","射撃","レーザー寄り弾","shot-laser",0,0.46],
["claw-combo","特殊攻撃","爪連撃","claw-combo",0,0.65],
["counter-fire","防御","カウンター発火","counter-fire",0,0.58],
["tentacle-thrust","触手攻撃","触手突き（吸盤型）","tentacle-thrust",0,0.42],
["slime-tentacle-thrust","触手攻撃","触手突き（スライム型）","slime-tentacle-thrust",0,0.42],
["tentacle-slam","触手攻撃","触手叩きつけ（吸盤型）","tentacle-slam",0,0.62],
["slime-tentacle-slam","触手攻撃","触手叩きつけ（スライム型）","slime-tentacle-slam",0,0.62],
["tentacle-sweep","触手攻撃","触手薙ぎ払い（吸盤型）","tentacle-sweep",0,0.56],
["slime-tentacle-sweep","触手攻撃","触手薙ぎ払い（スライム型）","slime-tentacle-sweep",0,0.56],
["tentacle-bind","触手攻撃","触手拘束（吸盤型）","tentacle-bind",0,0.9],
["slime-tentacle-bind","触手攻撃","触手拘束（スライム型）","slime-tentacle-bind",0,0.9],
["tentacle-flurry","触手攻撃","触手乱撃（吸盤型）","tentacle-flurry",0,0.84],
["slime-tentacle-flurry","触手攻撃","触手乱撃（スライム型）","slime-tentacle-flurry",0,0.84],
["tentacle-field","触手攻撃","触手群（吸盤型）","tentacle-field",0,0.95],
["slime-tentacle-field","触手攻撃","触手群（スライム型）","slime-tentacle-field",0,0.95]
].map(([id,category,name,part,rotation,duration])=>({id,category,name,part,rotation,duration}));
const hits=[["none","なし"],["flash","瞬間閃光"],["sparks","金属火花"],["ring","衝撃輪"],["dust","粉塵"],["critical","クリティカル"],["heavy-impact","重打・炸裂"],["piercing-impact","貫通・衝突"]].map(([id,name])=>({id,name}));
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

// Directional punch: fast white core, gold/orange ragged impact ring, asymmetric tapered streaks.
// p.x increases to the right. Negative x is the trailing side of the impact.
const fl=v=>Number(v).toFixed(3);
function impactBody({approach=.48,center=.16,radius=.43,flatten=.58,rayLength=.55,white=0,dust=0,travel=1,back=1}={}){
 const a=fl(approach),cx=fl(center),r=fl(radius),f=fl(flatten),L=fl(rayLength),W=fl(white),D=fl(dust),T=fl(travel),B=fl(back);
 return "float h=sat((q-"+a+")/(1.-"+a+"));float grow=1.-pow(1.-h,3.);vec2 c=vec2("+cx+",0.);vec2 v=p-c;float en=step("+a+",q)*(1.-smoothstep(.22,1.,h))*smoothstep(0.,.055,h);float z=0.,hot=0.;"+
 "float head=mix(-.58,"+cx+",smoothstep(0.,"+a+",q));vec2 w=p-vec2(head,0.);float trail=sat(-w.x/.68);float tip=exp(-dot(w/vec2(.105,.105),w/vec2(.105,.105))*2.);float beam=(1.-smoothstep(.010,.10*(1.-trail)+.012,abs(w.y)))*step(w.x,0.)*step(-.68,w.x)*(1.-trail);float streak=0.;for(int i=0;i<7;i++){float k=float(i)-3.;float yy=k*.018*(.4+trail);streak=max(streak,(1.-smoothstep(.003,.010,abs(w.y-yy)))*(1.-trail)*step(w.x,0.)*step(-.68,w.x));}float rush=(tip+beam*.85+streak*.45)*"+T+"*smoothstep(0.,.06,q)*(1.-smoothstep("+a+","+fl(Math.min(.98,approach+.13))+",q));"+
 "float ang=atan(v.y,v.x/max(.12,"+f+"));float rr=length(v/vec2("+f+",1.));float rim=.035+"+r+"*grow;float jag=.013*sin(ang*43.+2.)+.012*sin(ang*71.+5.);float ring=(1.-smoothstep(.012,.045,abs(rr-rim-jag*grow)))*en;float core=(1.-smoothstep(.014,.13+grow*.04,length(v)))*(1.-smoothstep(.06,.38,h))*en;"+
 "for(int i=0;i<23;i++){float k=float(i);float a0=k*TAU/23.+.28*(hash(vec2(k,13.))-.5);vec2 d=dir2(a0);float along=dot(v,d),side=abs(dot(v,vec2(-d.y,d.x)));float bias=mix(.75,"+B+",smoothstep(-.1,.65,-d.x));float len=(.17+"+L+"*(.35+.65*hash(vec2(k,21.))))*(.35+.65*grow)*bias;float start=.02+.10*h;float u=sat((along-start)/max(.01,len));float width=(.009+.026*hash(vec2(k,15.)))*sin(3.14159*u)+.002;float ray=(1.-smoothstep(width*.35,width,side))*step(start,along)*step(along,start+len);z=max(z,ray*en);hot=max(hot,ray*(1.-u)*en);}"+
 "float sparks=0.;for(int i=0;i<15;i++){float k=float(i),a0=hash(vec2(k,51.))*TAU;vec2 d=dir2(a0),pos=d*(.10+.63*grow)*(.55+.45*hash(vec2(k,45.)));sparks=max(sparks,(1.-smoothstep(.003,.011,seg(v,pos-d*.07*(1.-h),pos)))*en);}"+
 "float smoke=(1.-smoothstep(.07,.24,abs(length(v/vec2(1.,.48))-.54*grow)))*fb(v*22.+h)*en*"+D+";float energy=sat(rush+core+ring*.86+z+sparks*.6);vec3 gold=mix(vec3(1.,.19,.025),vec3(1.,.87,.16),sat(ring+hot+rush));vec3 rgb=mix(gold,vec3(1.,1.,.96),sat(core+hot*.9+rush*.8+ring*.35+"+W+"));return over(vec4(.50,.43,.34,smoke),vec4(rgb,energy));";
}
function slashBody(width,radius,span,angle,speed){
 return "vec2 v=p-vec2(-.16,0.);float a=atan(v.y,v.x),r=length(v);float head="+fl(angle)+"+q*"+fl(speed)+";float u=mod(head-a+TAU,TAU)/"+fl(span)+";float w="+fl(width)+"*max(.15,sin(3.14159*sat(u)));float d=abs(r-"+fl(radius)+");float z=(1.-smoothstep(w*.45,w,d))*step(u,1.);float core=(1.-smoothstep(.003,.014,d))*step(u,1.);float trail=(1.-smoothstep(w,w+.026,d))*step(u,1.)*.23;return vec4(mix(uColor,vec3(1.),sat(core+.45*z)),sat((z+trail)*e));";
}
function thrustBody(width,len,spiral){
 return "float head=mix(-.72,.76,smoothstep(0.,.70,q));vec2 v=p-vec2(head,0.);float u=sat(-v.x/"+fl(len)+");float w="+fl(width)+"*(.25+.75*sin(3.14159*u));float mask=step(v.x,0.)*step(-"+fl(len)+",v.x);float z=(1.-smoothstep(w*.3,w,abs(v.y)))*mask;float side=(1.-smoothstep(.003,.012,abs(v.y-sin(u*21.-q*23.)*w*1.5)))*mask*"+fl(spiral)+";float core=(1.-smoothstep(.003,.012,abs(v.y)))*mask;return vec4(mix(uColor,vec3(1.),sat(core+.5*z)),sat((z+side*.6)*e));";
}
function flightBody(width,length,flare){
 return "vec2 v=p-vec2(mix(-.78,.78,q),0.);float head=1.-smoothstep(.01,"+fl(width)+",length(v/vec2(1.8,1.)));float x=sat(-v.x/"+fl(length)+");float beam=(1.-smoothstep(.003,"+fl(width)+"*max(.12,1.-x),abs(v.y)))*step(v.x,0.)*step(-"+fl(length)+",v.x)*(1.-x);float halo=exp(-length(v/vec2(.12,.07))*5.)*"+fl(flare)+";return vec4(mix(vec3(1.,.39,.07),vec3(1.,1.,.94),sat(head+beam)),sat((head+beam+halo)*e));";
}
function waveBody(width,curve,spread,dual){
 return "vec2 v=p-vec2(mix(-.60,.54,q),0.);float y=abs(v.y),x=.10-"+fl(curve)+"*y*y;float z=(1.-smoothstep(.005,"+fl(width)+",abs(v.x-x)))*(1.-smoothstep("+fl(spread*.72)+","+fl(spread)+",y));float other=(1.-smoothstep(.005,"+fl(width*.75)+",abs(v.x-x+.19)))*(1.-smoothstep("+fl(spread*.58)+","+fl(spread*.9)+",y))*"+fl(dual)+";return vec4(mix(uColor,vec3(1.),sat(z+other)),sat((z+other)*e));";
}
// Keep the local impact center and contact time in sync with the GLSL body.
// Deterministic target-relative offsets: positive x is right, positive y is up.
const impactSpecs={
 "impact-punch":{},
 "impact-smash":{approach:.50,center:.12,radius:.51,flatten:.85,rayLength:.48,dust:.55,back:1.05},
 "impact-upper":{approach:.42,center:.18,radius:.38,flatten:.65,rayLength:.64,back:1.30},
 "impact-shock":{approach:.19,center:.18,radius:.65,flatten:.72,rayLength:.43,white:.48,travel:.65,back:.85},
 "impact-light":{approach:.38,center:.12,radius:.28,flatten:.70,rayLength:.26,back:.75},
 "impact-heavy":{approach:.48,center:.12,radius:.59,flatten:.65,rayLength:.66,dust:.40,white:.14,back:1.1},
 "impact-recoil":{approach:.40,center:.23,radius:.48,flatten:.56,rayLength:.62,white:.78,back:1.65},
 "charge-heavy":{approach:.53,center:.24,radius:.52,flatten:.75,rayLength:.55,dust:.28,back:1.2},
 "crush":{approach:.43,center:.10,radius:.54,flatten:1,rayLength:.48,dust:.7,back:1},
 "impact-solid":{approach:.55,center:.19,radius:.40,flatten:.46,rayLength:.38,white:.38,back:1.35},
 "impact-explode":{approach:.36,center:.18,radius:.65,flatten:.88,rayLength:.72,dust:.65,white:.18,back:.95},
 "impact-crater":{approach:.50,center:.12,radius:.47,flatten:.76,rayLength:.44,dust:.55,back:1.05},
 "impact-hammer":{approach:.61,center:.16,radius:.57,flatten:.76,rayLength:.50,dust:.48,white:.26,back:1.12}
};
const impactPatterns={
 1:[[0,0,0]],
 2:[[-.035,.15,-16],[.045,-.13,18]],
 3:[[-.04,.15,-19],[.045,-.14,20],[.015,.015,0]],
 4:[[-.04,.15,-20],[.04,-.15,22],[-.055,-.025,-9],[.06,.065,12]]
};
function impactPlacement(a,count,i,scale){
 const spec=impactSpecs[a.part];if(!spec)return null;
 const center=spec.center??.16,approach=spec.approach??.48;
 const [dx,dy,da]=impactPatterns[count][i];
 // Preserve the down/up character of smash/upper, never turn a main strike left.
 const rotation=a.rotation===0?da:Math.sign(a.rotation)*Math.max(22,Math.min(45,Math.abs(a.rotation)+da*Math.sign(a.rotation)*.55));
 const rad=rotation*Math.PI/180;
 const targetX=center*scale+dx,targetY=dy;
 return {rotation,x:targetX-center*scale*Math.cos(rad),y:targetY-center*scale*Math.sin(rad),targetX,targetY,approach};
}
Object.assign(bodies,{
 "impact-punch":impactBody(impactSpecs["impact-punch"]),
 "impact-smash":impactBody(impactSpecs["impact-smash"]),
 "impact-upper":impactBody(impactSpecs["impact-upper"]),
 "impact-shock":impactBody(impactSpecs["impact-shock"]),
 "impact-light":impactBody(impactSpecs["impact-light"]),
 "impact-heavy":impactBody(impactSpecs["impact-heavy"]),
 "impact-recoil":impactBody(impactSpecs["impact-recoil"]),
 "hit-heavy-impact":impactBody({approach:.04,center:0,radius:.53,flatten:.66,rayLength:.50,white:.12,travel:0,back:1.1}),
 "hit-piercing-impact":impactBody({approach:.04,center:0,radius:.34,flatten:.46,rayLength:.62,white:.36,travel:0,back:1.50}),
 "slash-thin":slashBody(.024,.67,1.4,-1.3,3.05),
 "slash-heavy":slashBody(.125,.62,2.0,-1.1,3.8),
 "slash-draw":"float head=mix(-.78,.78,smoothstep(.10,.54,q));float y=.06+.16*p.x;float z=(1.-smoothstep(.006,.028,abs(p.y-y)))*step(p.x,head)*smoothstep(head-1.2,head-.4,p.x);float spark=exp(-length((p-vec2(head,.06+.16*head))/vec2(.05,.12))*3.);return vec4(mix(uColor,vec3(1.),sat(z+spark)),sat((z+spark)*e));",
 "thrust-quick":thrustBody(.023,.74,0),
 "thrust-heavy":thrustBody(.125,.83,.3),
 "thrust-drill":thrustBody(.072,.96,1),
 "shot-fast":flightBody(.025,.42,.1),
 "shot-pierce":flightBody(.047,.80,.45),
 "shot-blast":flightBody(.095,.39,.8),
 "throw-axe":"vec2 v=p-vec2(mix(-.68,.68,q),.25*sin(3.14159*q));float a=q*TAU*2.;v=vec2(dot(v,dir2(a)),dot(v,dir2(a+1.5707963)));float grip=1.-smoothstep(.009,.025,seg(v,vec2(-.18,0.),vec2(.16,0.)));float blade=(1.-smoothstep(.008,.025,abs(length(v-vec2(.12,0.))-.12)))*step(.10,v.x);float wedge=(1.-smoothstep(.06,.10,abs(v.y)))*step(.04,v.x)*step(v.x,.18);return vec4(mix(vec3(.45,.31,.18),vec3(.84,.89,.95),sat(blade+wedge)),sat(max(grip,max(blade,wedge))*e));",
 "throw-boomerang":"vec2 v=p-vec2(-.65+1.35*sin(3.14159*q),.24*sin(TAU*q));float a=q*TAU*3.;v=vec2(dot(v,dir2(a)),dot(v,dir2(a+1.5707963)));float z=max(1.-smoothstep(.018,.045,seg(v,vec2(-.15,.08),vec2(0.,-.05))),1.-smoothstep(.018,.045,seg(v,vec2(0.,-.05),vec2(.16,.07))));return vec4(mix(vec3(.51,.32,.12),vec3(.91,.68,.34),z),z*e);",
 "throw-volley":"float z=0.;for(int i=0;i<3;i++){float k=float(i)-1.;vec2 v=p-vec2(mix(-.73,.73,q),k*.16+.15*sin(3.14159*q));float a=(q+.1*k)*TAU*2.;v=vec2(dot(v,dir2(a)),dot(v,dir2(a+1.5707963)));z=max(z,1.-smoothstep(.012,.028,seg(v,vec2(-.13,0.),vec2(.15,0.))));}return vec4(mix(vec3(.52,.55,.59),vec3(.96,.99,1.),z),z*e);",
 "wave-thin":waveBody(.026,.60,.48,0),
 "wave-double":waveBody(.065,.50,.49,1),
 "wave-wide":waveBody(.088,.88,.65,.35),
 "claw-heavy":"float z=0.;for(int i=0;i<4;i++){float k=float(i)-1.5;vec2 v=p-vec2(k*.16,-k*.06);float g=sat(q*1.8);vec2 a=vec2(-.36,.46),b=mix(a,vec2(.36,-.46),g);z=max(z,1.-smoothstep(.014,.073,seg(v,a,b)));}return vec4(mix(uColor,vec3(1.),z),sat(z*e));",
 "charge-heavy":impactBody(impactSpecs["charge-heavy"]),
 "crush":impactBody(impactSpecs["crush"]),
 "ground-crater":"vec2 v=(p-vec2(0.,-.31))/vec2(1.,.32);float g=1.-pow(1.-q,3.);float a=atan(v.y,v.x),r=length(v);float edge=abs(r-(.04+.65*g+.025*sin(a*19.)));float z=(1.-smoothstep(.018,.055,edge));float hole=(1.-smoothstep(.36*g,.59*g+.001,r))*.7;return vec4(mix(vec3(.18,.12,.08),vec3(.72,.54,.33),z),sat(max(hole,z)*e));",
 "ground-spray":"float z=0.;for(int i=0;i<20;i++){float k=float(i),a=hash(vec2(k,41.))*3.14159;vec2 c=vec2(0.,-.34)+dir2(a)*q*(.55+.65*hash(vec2(k,17.)))-vec2(0.,.72*q*q);vec2 v=p-c;float d=length(v)+(fb(v*45.+k)-.5)*.04;z=max(z,1.-smoothstep(.018,.057,d));}return vec4(mix(vec3(.29,.20,.13),vec3(.72,.53,.34),z),sat(z*e));",
 "ground-dust":"float z=0.;for(int i=0;i<9;i++){float k=float(i)-4.;vec2 c=vec2(k*.16*q,-.32+.10*q+hash(vec2(k,11.))*.11*q);vec2 v=(p-c)/vec2(.10+.22*q,.08+.14*q);float d=length(v)+(fb(v*4.+k)-.5)*.55;z=max(z,(1.-smoothstep(.48,1.15,d))*(.45+.55*fb(v*5.+k)));}return vec4(.57,.48,.36,sat(z*.72*e));",
 "guard-break":"vec2 v=p/vec2(.65,1.);float a=atan(v.y,v.x),r=length(v);float g=smoothstep(.22,.75,q);float rim=(1.-smoothstep(.009,.036,abs(r-(.42+.26*g))))*smoothstep(-1.3,-1.,a)*(1.-smoothstep(1.,1.3,a));float gap=step(.22+.43*g,fract(a*6.+.5));float z=rim*gap;return vec4(mix(vec3(1.,.35,.10),vec3(1.,1.,.90),z),sat(z*e));",
 "parry-flash":"float a=atan(p.y,p.x),r=length(p);float star=pow(abs(cos(a*4.+.5)),18.)*(1.-smoothstep(.05,.55,r));float core=1.-smoothstep(.015,.13,r);float ring=(1.-smoothstep(.009,.025,abs(r-.52*q)))*(1.-q);return vec4(mix(vec3(.61,.80,1.),vec3(1.),sat(core+star)),sat((core+star+ring*.5)*e));",
 "counter":"float x=mix(-.6,.72,smoothstep(.05,.63,q));float z=(1.-smoothstep(.005,.045,abs(p.y-.22*p.x)))*step(p.x,x)*smoothstep(x-.75,x-.12,p.x);float core=exp(-length(p-vec2(x,.22*x))*18.);return vec4(mix(vec3(.66,.87,1.),vec3(1.),sat(z+core)),sat((z+core)*e));"
});


// Contact coordinates in the unrotated part at the indicated local time.
// Arc attacks use an approximate blade contact; flight and ground anchors follow the shader.

// Dedicated physical variations. Main sweeps/projectiles always progress from negative to positive x.
// Local multi-strike variants contain three sub-strikes per selected repetition.
function sweepBody(width,slope,bend,delay,finish,trail){
 return "float g=smoothstep("+fl(delay)+","+fl(finish)+",q);float u=sat((p.x+.72)/1.44);float y="+fl(slope)+"*(2.*u-1.)+"+fl(bend)+"*sin(3.14159*u);float d=abs(p.y-y);float w="+fl(width)+"*(.18+.82*sin(3.14159*u));float m=step(-.72,p.x)*step(p.x,.72)*step(u,g)*smoothstep(max(-.1,g-"+fl(trail)+"),g-.025,u);float z=(1.-smoothstep(w*.28,w,d))*m;float core=(1.-smoothstep(.004,.014,d))*m;return vec4(mix(uColor,vec3(1.),sat(core+.4*z)),sat((z+core*.4)*e));";
}
function repeatedSweep(claw){
 return "float z=0.,core=0.;for(int i=0;i<3;i++){float k=float(i);float h=(q-k*.23)/.48;if(h>0.&&h<1.){float g=smoothstep(.04,.64,h),u=sat((p.x+.68)/1.36);float y=(k-1.)*.19+(.25-.25*mod(k,2.))*(2.*u-1.)+.10*sin(3.14159*u);float m=step(-.68,p.x)*step(p.x,.68)*step(u,g)*smoothstep(g-.65,g-.025,u)*(1.-smoothstep(.65,1.,h));"+(claw?"for(int j=0;j<3;j++){float d=abs(p.y-y-(float(j)-1.)*.075);z=max(z,(1.-smoothstep(.006,.034,d))*m);core=max(core,(1.-smoothstep(.002,.010,d))*m);}":"float d=abs(p.y-y);z=max(z,(1.-smoothstep(.012,.066,d))*m);core=max(core,(1.-smoothstep(.003,.014,d))*m);")+"}}return vec4(mix(uColor,vec3(1.),sat(core+.4*z)),sat((z+core*.4)*e));";
}
function repeatedThrust(drill){
 return "float z=0.,core=0.;for(int i=0;i<3;i++){float k=float(i),h=(q-k*.24)/.49;if(h>0.&&h<1.){float head=mix(-.70,.72,smoothstep(.02,.64,h));vec2 v=p-vec2(head,(k-1.)*.14);float u=sat(-v.x/.70),m=step(v.x,0.)*step(-.70,v.x)*(1.-smoothstep(.66,1.,h));float w=.012+.038*sin(3.14159*u);z=max(z,(1.-smoothstep(w*.3,w,abs(v.y)))*m);core=max(core,(1.-smoothstep(.003,.012,abs(v.y)))*m);"+(drill?"float coil=.085*sin(u*24.-h*17.);z=max(z,(1.-smoothstep(.005,.019,abs(v.y-coil)))*m);z=max(z,(1.-smoothstep(.005,.019,abs(v.y+coil)))*m);":"")+"}}return vec4(mix(uColor,vec3(1.),sat(core+.5*z)),sat((z+core*.4)*e));";
}
Object.assign(bodies,{
 "slash-combo":repeatedSweep(false),
 "slash-arc":sweepBody(.10,0,.39,.04,.72,.80),
 "slash-reverse":sweepBody(.075,.48,.06,.02,.66,.74),
 "slash-cross-heavy":"float z=0.,core=0.;for(int i=0;i<2;i++){float k=float(i),h=(q-k*.28)/.66;if(h>0.&&h<1.){float g=smoothstep(.02,.70,h),u=sat((p.x+.70)/1.40);float y=(1.-2.*k)*.48*(2.*u-1.);float d=abs(p.y-y),m=step(-.70,p.x)*step(p.x,.70)*step(u,g)*smoothstep(g-.86,g-.02,u)*(1.-smoothstep(.73,1.,h));z=max(z,(1.-smoothstep(.024,.13,d))*m);core=max(core,(1.-smoothstep(.005,.022,d))*m);}}float f=smoothstep(.45,.52,q)*(1.-smoothstep(.56,.86,q));float burst=exp(-length(p)*9.)*f;return vec4(mix(uColor,vec3(1.),sat(core+burst)),sat((z+core*.45+burst)*e));",
 "slash-charge":"float c=smoothstep(.02,.36,q)*(1.-smoothstep(.40,.49,q));vec2 v=p-vec2(-.56,0.);float gather=0.;for(int i=0;i<9;i++){float k=float(i),a=k*TAU/9.;vec2 d=dir2(a);float r=mix(.39,.04,smoothstep(.02,.42,q));gather=max(gather,1.-smoothstep(.006,.023,seg(v,d*r,d*(r+.09))));}float head=mix(-.68,.75,smoothstep(.43,.73,q));float y=.14*p.x;float w=.04+.11*sin(3.14159*sat((p.x+.68)/1.43));float m=step(.43,q)*step(-.68,p.x)*step(p.x,head)*smoothstep(head-1.3,head-.5,p.x);float z=(1.-smoothstep(w*.28,w,abs(p.y-y)))*m;float core=(1.-smoothstep(.004,.019,abs(p.y-y)))*m;return vec4(mix(uColor,vec3(1.),sat(core+gather*c)),sat((gather*c+z+core*.5)*e));",
 "thrust-multi":repeatedThrust(false),
 "thrust-drill-multi":repeatedThrust(true),
 "impact-solid":impactBody(impactSpecs["impact-solid"]),
 "impact-explode":impactBody(impactSpecs["impact-explode"]),
 "impact-crater":impactBody(impactSpecs["impact-crater"]),
 "impact-hammer":impactBody(impactSpecs["impact-hammer"]),
 "shot-laser":"float head=mix(-.78,.78,smoothstep(.04,.58,q));float u=sat((head-p.x)/1.45);float m=step(-.78,p.x)*step(p.x,head)*(1.-smoothstep(.65,1.,q));float w=.025+.045*(1.-u);float core=(1.-smoothstep(.006,.019,abs(p.y)))*m;float beam=(1.-smoothstep(w*.35,w,abs(p.y)))*m;float halo=(1.-smoothstep(w,.13,abs(p.y)))*m*.32;float tip=exp(-length((p-vec2(head,0.))/vec2(.09,.07))*3.);return vec4(mix(vec3(.24,.68,1.),vec3(1.),sat(core+tip)),sat((core+beam*.8+halo+tip)*e));",
 "claw-combo":repeatedSweep(true),
 "counter-fire":"float a=atan(p.y,p.x),r=length(p);float guard=(1.-smoothstep(.008,.035,abs(r-.34)))*smoothstep(-1.4,-1.1,a)*(1.-smoothstep(1.1,1.4,a))*(1.-smoothstep(.18,.34,q));float head=mix(-.45,.74,smoothstep(.24,.65,q));vec2 v=p-vec2(head,0.);float u=sat(-v.x/.68);float w=.025+.10*(1.-u);float m=step(.24,q)*step(v.x,0.)*step(-.68,v.x);float flame=(1.-smoothstep(w*.35,w,abs(v.y)+.035*fb(v*35.+q*12.)))*m;float core=exp(-length(v/vec2(.09,.06))*3.)*step(.24,q);return vec4(mix(vec3(1.,.25,.025),vec3(1.,1.,.86),sat(core+guard)),sat((guard+flame+core)*e));"
});
const newVariationIds=new Set(["slash-combo","slash-arc","slash-reverse","slash-cross-heavy","slash-charge","thrust-multi","thrust-drill-multi","blunt-solid","blunt-explode","blunt-crater","blunt-hammer","shot-laser","claw-combo","counter-fire"]);


// Creature attacks are motion traces, not weapon slashes or full character drawings.
// The local contact anchors below match the visible leading edges.
function beastClawBody(heavy,combo){
 const n=heavy?4:3,spacing=heavy?.13:.115,w=heavy?.075:.046;
 const count=combo?3:1,interval=combo?.23:0,span=combo?.52:1;
 return "float z=0.,hot=0.,glow=0.;for(int j=0;j<"+count+";j++){float h=(q-float(j)*"+fl(interval)+")/"+fl(span)+";if(h>0.&&h<1.){float g=smoothstep(.03,.66,h),fade=1.-smoothstep(.69,1.,h);float shift=(float(j)-"+fl((count-1)/2)+")*.13;for(int i=0;i<"+n+";i++){float k=float(i)-"+fl((n-1)/2)+";float u=(p.x+.62-k*.035)/1.14;float a=sat(u);float y=.37-.74*a+.19*sin(3.14159*a)+k*"+fl(spacing)+"+shift;float d=abs(p.y-y);float w="+fl(w)+"*pow(max(.001,sin(3.14159*a)),.72)+.003;float m=step(0.,u)*step(u,1.)*step(u,g)*smoothstep(g-.84,g-.035,u)*fade;z=max(z,(1.-smoothstep(w*.30,w,d))*m);hot=max(hot,(1.-smoothstep(.003,.014,d))*m);glow=max(glow,(1.-smoothstep(w,w+.035,d))*m*.22);}}}return vec4(mix(uColor,vec3(1.),sat(hot+.45*z)),sat((z+hot*.45+glow)*e));";
}
Object.assign(bodies,{
 claw:beastClawBody(false,false),
 "claw-heavy":beastClawBody(true,false),
 "claw-combo":beastClawBody(false,true),
 fang:"float lunge=smoothstep(.03,.48,q),close=smoothstep(.23,.57,q);float cx=mix(-.37,.30,lunge);vec2 v=p-vec2(cx,0.);float gap=mix(.43,.14,close),fade=1.-smoothstep(.62,.93,q);float teeth=0.,edge=0.,jaw=0.;for(int j=0;j<2;j++){float side=1.-2.*float(j);vec2 w=vec2(v.x,v.y*side);float u=sat((w.x+.40)/.72);float curve=gap+.065*sin(3.14159*u);jaw=max(jaw,(1.-smoothstep(.009,.030,abs(w.y-curve)))*step(-.40,w.x)*step(w.x,.32)*fade);for(int i=0;i<4;i++){float k=float(i),x=-.30+k*.175;float len=mix(.13,.25,smoothstep(1.,3.,k));float t=(gap+.045-w.y)/len;float a=sat(t);float mid=x+.045*a+.035*a*a;float width=(.052+.006*k)*pow(max(0.,1.-a),.75)+.002;float m=step(0.,t)*step(t,1.)*fade;float d=abs(w.x-mid);teeth=max(teeth,(1.-smoothstep(width*.78,width,d))*m);edge=max(edge,(1.-smoothstep(.003,.012,abs(d-width*.72)))*m);}}float hit=smoothstep(.51,.57,q)*(1.-smoothstep(.60,.78,q));vec2 c=p-vec2(.42,0.);float flash=exp(-length(c/vec2(.13,.09))*3.)*hit;return vec4(mix(vec3(.76,.80,.84),vec3(1.,1.,.96),sat(teeth*.65+edge+flash)),sat((teeth+jaw*.52+flash)*e));",
 "tail-sweep":"float g=smoothstep(.03,.66,q),u=(p.x+.72)/1.32,a=sat(u);float y=.30-.52*a+.24*sin(3.14159*a);float w=.16*pow(max(.001,1.-a),.75)+.012;float d=abs(p.y-y);float m=step(0.,u)*step(u,1.)*step(u,g)*smoothstep(g-.85,g-.035,u);float ribbon=(1.-smoothstep(w*.34,w,d))*m;float rim=(1.-smoothstep(.005,.022,abs(d-w*.67)))*m;float air=(1.-smoothstep(.006,.025,abs(p.y-y-w-.06)))*m*.48;float hit=smoothstep(.59,.67,q)*(1.-smoothstep(.72,.95,q));vec2 v=p-vec2(.60,-.22);float shock=(1.-smoothstep(.012,.038,abs(length(v/vec2(.66,1.))-(.06+.29*sat((q-.59)/.41)))))*hit;return vec4(mix(uColor,vec3(1.),sat(rim+air+shock)),sat((ribbon*.68+rim+air+shock)*e));",
 "tail-low-sweep":"vec2 v=p-vec2(0.,-.25);vec2 uv=v/vec2(.62,.28);float a=atan(-uv.y,uv.x);float g=smoothstep(.08,.67,q),head=3.14159*(1.-g);float u=(a-head)/1.90;float m=step(0.,a)*step(a,3.14159)*step(0.,u)*step(u,1.)*(1.-smoothstep(.73,.96,q));float r=length(uv);float w=.085+.29*pow(sat(u),.65);float tail=(1.-smoothstep(w*.35,w,abs(r-1.)))*m;float edge=(1.-smoothstep(.018,.075,abs(r-1.-w*.65)))*m;float wake=(1.-smoothstep(.015,.065,abs(r-1.42)))*m*.48;float h=sat((q-.62)/.38),f=smoothstep(.62,.68,q)*(1.-smoothstep(.76,1.,q));vec2 c=p-vec2(.62,-.25);float dust=0.;for(int i=0;i<10;i++){float k=float(i),x=(.035+.22*hash(vec2(k,8.)))*h;vec2 d=vec2(x,(hash(vec2(k,19.))-.35)*.12*h);dust=max(dust,(1.-smoothstep(.012,.040,length(c-d)))*f);}float hit=exp(-length(c/vec2(.13,.09))*3.)*f;return vec4(mix(uColor,vec3(1.),sat(edge+hit+wake)),sat((tail*.80+edge+wake+dust*.45+hit)*e));",
 charge:"float g=smoothstep(.03,.58,q);float head=mix(-.48,.42,g);vec2 v=p-vec2(head,0.);float moving=1.-smoothstep(.55,.67,q);float rr=length(v/vec2(.48,1.));float front=(1.-smoothstep(.012,.048,abs(rr-.38)))*smoothstep(-.04,.09,v.x)*moving;float pressure=(1.-smoothstep(.035,.14,abs(rr-.38)))*smoothstep(-.04,.10,v.x)*moving*.34;float speed=0.;for(int i=0;i<9;i++){float k=float(i)-4.;float y=k*.067;float len=.18+.31*hash(vec2(float(i),19.));float d=abs(v.y-y);float u=sat((-v.x-.07)/len);float m=step(-len-.07,v.x)*step(v.x,-.07);speed=max(speed,(1.-smoothstep(.004,.017,d))*m*sin(3.14159*u)*moving);}float h=sat((q-.58)/.42),f=smoothstep(.58,.63,q)*(1.-smoothstep(.72,1.,q));vec2 w=p-vec2(.60,0.);float ring=(1.-smoothstep(.010,.041,abs(length(w/vec2(.58,1.))-(.045+.38*h))))*f;float rays=0.;for(int i=0;i<13;i++){float k=float(i),a=(hash(vec2(k,8.))-.5)*3.5;vec2 d=dir2(a);float len=(.10+.23*hash(vec2(k,13.)))*(.35+.65*h);rays=max(rays,(1.-smoothstep(.005,.022,seg(w,d*.025,d*len)))*f);}float flash=exp(-length(w/vec2(.12,.16))*3.)*f;return vec4(mix(mix(uColor,vec3(1.,.62,.22),f),vec3(1.),sat(front+flash+rays)),sat((front+pressure+speed*.75+ring+rays+flash)*e));",
 "wing-sweep":"float g=smoothstep(.07,.64,q),fade=1.-smoothstep(.64,.92,q);float z=0.,rim=0.,wake=0.;for(int j=0;j<2;j++){float side=1.-2.*float(j);float farScale=j==0?1.:.83;float phase=3.14159*g;vec2 tip=vec2(mix(-.64,.62,g),side*(.055+.33*sin(phase)));vec2 root=tip+vec2(-.40,-side*.14);for(int i=0;i<8;i++){float k=float(i)/7.;vec2 start=root+vec2(.23*k,side*.09*k);vec2 end=tip+vec2(-.45*k,side*(.08+.19*k)*(1.-.72*g));vec2 axis=end-start;float len=max(length(axis),.001);vec2 d=axis/len,n=vec2(-d.y,d.x);vec2 v=p-start;float u=dot(v,d)/len,a=sat(u);float bend=side*.045*sin(3.14159*a);float dist=abs(dot(v,n)-bend);float width=(.020+.065*pow(max(.001,sin(3.14159*a)),.65))*(1.-.37*k)*farScale;float m=step(0.,u)*step(u,1.)*fade;float f=(1.-smoothstep(width*.72,width,dist))*m;z=max(z,f*(.68+.32*(1.-k))*farScale);rim=max(rim,(1.-smoothstep(.003,.013,abs(dist-width*.75)))*m*farScale);}float u=(p.x+.70)/1.32,a=sat(u);float y=side*(.055+.33*sin(3.14159*a));float m=step(0.,u)*step(u,g)*smoothstep(g-.62,g-.04,u)*fade;float w=.026+.08*sin(3.14159*a);wake=max(wake,(1.-smoothstep(w*.25,w,abs(p.y-y)))*m*.68);}float f=smoothstep(.58,.65,q)*(1.-smoothstep(.70,.92,q));vec2 v=p-vec2(.62,0.);float h=sat((q-.58)/.42);float flash=exp(-length(v/vec2(.13,.12))*3.)*f;float ring=(1.-smoothstep(.009,.035,abs(length(v/vec2(.85,1.))-(.04+.25*h))))*f;return vec4(mix(uColor,vec3(1.),sat(rim+flash+ring)),sat((z+rim*.5+wake+flash+ring)*e));",
 "wing-flap":"float beat=smoothstep(.10,.47,q),fade=1.-smoothstep(.46,.64,q);float z=0.,rim=0.,wake=0.;for(int j=0;j<2;j++){float farScale=j==0?1.:.77;vec2 root=vec2(-.37+.13*float(j),.09+.07*float(j));float ang=mix(1.26,-.87,beat)+.20*float(j);vec2 d=dir2(ang),n=vec2(-d.y,d.x);for(int i=0;i<9;i++){float k=float(i)/8.;vec2 start=root+d*(.12+.23*k);vec2 end=root+d*(.65-.23*k)-n*(.05+.34*k);vec2 axis=end-start;float len=max(length(axis),.001);vec2 a0=axis/len,b0=vec2(-a0.y,a0.x);vec2 v=p-start;float u=dot(v,a0)/len,a=sat(u);float dist=abs(dot(v,b0)+.035*sin(3.14159*a));float w=(.012+.069*pow(max(.001,sin(3.14159*a)),.72))*(1.-.35*k)*farScale;float m=step(0.,u)*step(u,1.)*fade;z=max(z,(1.-smoothstep(w*.72,w,dist))*m*farScale);rim=max(rim,(1.-smoothstep(.003,.014,abs(dist-w*.76)))*m*farScale);}vec2 v=p-root;float r=length(v),a=atan(v.y,v.x);float m=step(ang,a)*step(a,ang+.8)*fade;wake=max(wake,(1.-smoothstep(.025,.11,abs(r-.60)))*m*.65);}float gust=smoothstep(.43,.53,q)*(1.-smoothstep(.83,1.,q));float h=smoothstep(.44,.88,q);vec2 v=p-vec2(mix(.02,.70,h),-.19);float wind=0.,front=0.;for(int i=0;i<11;i++){float k=float(i)-5.;float len=.32+.39*hash(vec2(float(i),13.));float u=sat(-v.x/len);float y=k*(.043+.021*u)+.038*sin(u*6.+k*.8);float w=.008+.015*sin(3.14159*u);float m=step(-len,v.x)*step(v.x,0.)*gust;wind=max(wind,(1.-smoothstep(w*.30,w,abs(v.y-y)))*m*sin(3.14159*u));}float rr=length(v/vec2(.48,1.));front=(1.-smoothstep(.014,.056,abs(rr-.27)))*smoothstep(-.08,.035,v.x)*gust;float pressure=(1.-smoothstep(.045,.16,abs(rr-.27)))*smoothstep(-.10,.04,v.x)*gust*.36;float dust=(1.-smoothstep(.035,.15,abs(v.y+.15)))*step(-.63,v.x)*step(v.x,.12)*fb(v*24.+h)*gust*.36;return vec4(mix(uColor,vec3(1.),sat(rim+wind+front)),sat((z+rim*.5+wake+wind+front+pressure+dust)*e));"
});
Object.assign(bodies,{"tentacle-thrust":"vec4 v=vec4(0.);for(int k=0;k<1;k++){float j=float(k),f=sat((q-j*.025)/.94);float g=smoothstep(0.,.40,f)*(1.-smoothstep(.78,1.,f));if(g>.005){vec2 root=vec2(-.78,(j-0.0)*.11);vec2 tip=vec2(.66,0.);float best=10.,along=0.,signedD=0.;vec2 a=root;for(int n=0;n<32;n++){float u=float(n)/32.,w=min(g,float(n+1)/32.);if(w>u){vec2 b=mix(root,tip,w)+vec2(.035*sin(w*8.+j),.19*sin(w*6.-f*9.+j*2.))*sin(3.14159*w);vec2 d=b-a;float h=sat(dot(p-a,d)/max(dot(d,d),.000001));vec2 off=p-a-d*h;float dist=length(off);if(dist<best){best=dist;along=mix(u,w,h);signedD=dot(off,vec2(-d.y,d.x))/max(length(d),.0001);}a=b;}}float width=.095*pow(max(.015,1.-along),.65);float m=1.-smoothstep(width*.85,width,best);float light=1.-smoothstep(.0,.85,abs(signedD/max(width,.001)-.32));float cup=(1.-smoothstep(.22,.42,abs(fract(along*19.)-.5)))*(1.-smoothstep(.15,.40,abs(signedD/max(width,.001)+.48)));vec3 col=mix(uColor*.30,uColor*.85+vec3(.12),light);col=mix(col,vec3(.88,.63,.75),cup*.65);v=over(v,vec4(col,m*e));}}return v;","tentacle-slam":"vec4 v=vec4(0.);for(int k=0;k<1;k++){float j=float(k),f=sat((q-j*.025)/.94);float g=smoothstep(0.,.40,f)*(1.-smoothstep(.78,1.,f));if(g>.005){vec2 root=vec2(-.78,(j-0.0)*.11);vec2 tip=vec2(.60,mix(.65,-.25,smoothstep(.25,.63,f)));float best=10.,along=0.,signedD=0.;vec2 a=root;for(int n=0;n<32;n++){float u=float(n)/32.,w=min(g,float(n+1)/32.);if(w>u){vec2 b=mix(root,tip,w)+vec2(.035*sin(w*8.+j),.19*sin(w*6.-f*9.+j*2.))*sin(3.14159*w);vec2 d=b-a;float h=sat(dot(p-a,d)/max(dot(d,d),.000001));vec2 off=p-a-d*h;float dist=length(off);if(dist<best){best=dist;along=mix(u,w,h);signedD=dot(off,vec2(-d.y,d.x))/max(length(d),.0001);}a=b;}}float width=.095*pow(max(.015,1.-along),.65);float m=1.-smoothstep(width*.85,width,best);float light=1.-smoothstep(.0,.85,abs(signedD/max(width,.001)-.32));float cup=(1.-smoothstep(.22,.42,abs(fract(along*19.)-.5)))*(1.-smoothstep(.15,.40,abs(signedD/max(width,.001)+.48)));vec3 col=mix(uColor*.30,uColor*.85+vec3(.12),light);col=mix(col,vec3(.88,.63,.75),cup*.65);v=over(v,vec4(col,m*e));}}return v;","tentacle-sweep":"vec4 v=vec4(0.);for(int k=0;k<1;k++){float j=float(k),f=sat((q-j*.025)/.94);float g=smoothstep(0.,.40,f)*(1.-smoothstep(.78,1.,f));if(g>.005){vec2 root=vec2(-.78,(j-0.0)*.11);vec2 tip=vec2(.62,.48*cos(f*3.14159));float best=10.,along=0.,signedD=0.;vec2 a=root;for(int n=0;n<32;n++){float u=float(n)/32.,w=min(g,float(n+1)/32.);if(w>u){vec2 b=mix(root,tip,w)+vec2(.035*sin(w*8.+j),.19*sin(w*6.-f*9.+j*2.))*sin(3.14159*w);vec2 d=b-a;float h=sat(dot(p-a,d)/max(dot(d,d),.000001));vec2 off=p-a-d*h;float dist=length(off);if(dist<best){best=dist;along=mix(u,w,h);signedD=dot(off,vec2(-d.y,d.x))/max(length(d),.0001);}a=b;}}float width=.095*pow(max(.015,1.-along),.65);float m=1.-smoothstep(width*.85,width,best);float light=1.-smoothstep(.0,.85,abs(signedD/max(width,.001)-.32));float cup=(1.-smoothstep(.22,.42,abs(fract(along*19.)-.5)))*(1.-smoothstep(.15,.40,abs(signedD/max(width,.001)+.48)));vec3 col=mix(uColor*.30,uColor*.85+vec3(.12),light);col=mix(col,vec3(.88,.63,.75),cup*.65);v=over(v,vec4(col,m*e));}}return v;","tentacle-bind":"vec4 v=vec4(0.);for(int k=0;k<3;k++){float j=float(k),f=sat((q-j*.025)/.94);float g=smoothstep(0.,.40,f)*(1.-smoothstep(.78,1.,f));if(g>.005){vec2 root=vec2(-.78,(j-1.0)*.11);vec2 tip=vec2(.53+.15*cos(j*2.1+f*5.),.32*sin(j*2.1+f*5.));float best=10.,along=0.,signedD=0.;vec2 a=root;for(int n=0;n<32;n++){float u=float(n)/32.,w=min(g,float(n+1)/32.);if(w>u){vec2 b=mix(root,tip,w)+vec2(.15*sin(w*12.+j*2.),.23*sin(w*12.+j*2.))*sin(3.14159*w);vec2 d=b-a;float h=sat(dot(p-a,d)/max(dot(d,d),.000001));vec2 off=p-a-d*h;float dist=length(off);if(dist<best){best=dist;along=mix(u,w,h);signedD=dot(off,vec2(-d.y,d.x))/max(length(d),.0001);}a=b;}}float width=.095*pow(max(.015,1.-along),.65);float m=1.-smoothstep(width*.85,width,best);float light=1.-smoothstep(.0,.85,abs(signedD/max(width,.001)-.32));float cup=(1.-smoothstep(.22,.42,abs(fract(along*19.)-.5)))*(1.-smoothstep(.15,.40,abs(signedD/max(width,.001)+.48)));vec3 col=mix(uColor*.30,uColor*.85+vec3(.12),light);col=mix(col,vec3(.88,.63,.75),cup*.65);v=over(v,vec4(col,m*e));}}return v;","tentacle-flurry":"vec4 v=vec4(0.);for(int k=0;k<4;k++){float j=float(k),f=sat((q-j*.10)/.60);float g=smoothstep(0.,.40,f)*(1.-smoothstep(.78,1.,f));if(g>.005){vec2 root=vec2(-.78,(j-1.5)*.11);vec2 tip=vec2(.64,.20*sin(j*2.4));float best=10.,along=0.,signedD=0.;vec2 a=root;for(int n=0;n<32;n++){float u=float(n)/32.,w=min(g,float(n+1)/32.);if(w>u){vec2 b=mix(root,tip,w)+vec2(.035*sin(w*8.+j),.19*sin(w*6.-f*9.+j*2.))*sin(3.14159*w);vec2 d=b-a;float h=sat(dot(p-a,d)/max(dot(d,d),.000001));vec2 off=p-a-d*h;float dist=length(off);if(dist<best){best=dist;along=mix(u,w,h);signedD=dot(off,vec2(-d.y,d.x))/max(length(d),.0001);}a=b;}}float width=.095*pow(max(.015,1.-along),.65);float m=1.-smoothstep(width*.85,width,best);float light=1.-smoothstep(.0,.85,abs(signedD/max(width,.001)-.32));float cup=(1.-smoothstep(.22,.42,abs(fract(along*19.)-.5)))*(1.-smoothstep(.15,.40,abs(signedD/max(width,.001)+.48)));vec3 col=mix(uColor*.30,uColor*.85+vec3(.12),light);col=mix(col,vec3(.88,.63,.75),cup*.65);v=over(v,vec4(col,m*e));}}return v;","tentacle-field":"vec4 v=vec4(0.);for(int k=0;k<5;k++){float j=float(k),f=sat((q-j*.025)/.94);float g=smoothstep(0.,.40,f)*(1.-smoothstep(.78,1.,f));if(g>.005){vec2 root=vec2(.13+j*.15,-.62);vec2 tip=vec2(.22+j*.14,.30+.16*sin(j*2.1));float best=10.,along=0.,signedD=0.;vec2 a=root;for(int n=0;n<32;n++){float u=float(n)/32.,w=min(g,float(n+1)/32.);if(w>u){vec2 b=mix(root,tip,w)+vec2(.035*sin(w*8.+j),.19*sin(w*6.-f*9.+j*2.))*sin(3.14159*w);vec2 d=b-a;float h=sat(dot(p-a,d)/max(dot(d,d),.000001));vec2 off=p-a-d*h;float dist=length(off);if(dist<best){best=dist;along=mix(u,w,h);signedD=dot(off,vec2(-d.y,d.x))/max(length(d),.0001);}a=b;}}float width=.095*pow(max(.015,1.-along),.65);float m=1.-smoothstep(width*.85,width,best);float light=1.-smoothstep(.0,.85,abs(signedD/max(width,.001)-.32));float cup=(1.-smoothstep(.22,.42,abs(fract(along*19.)-.5)))*(1.-smoothstep(.15,.40,abs(signedD/max(width,.001)+.48)));vec3 col=mix(uColor*.30,uColor*.85+vec3(.12),light);col=mix(col,vec3(.88,.63,.75),cup*.65);v=over(v,vec4(col,m*e));}}return v;"});
Object.assign(bodies,{"slime-tentacle-thrust":"vec4 v=vec4(0.);for(int k=0;k<1;k++){float j=float(k),f=sat((q-j*.025)/.94);float g=smoothstep(0.,.40,f)*(1.-smoothstep(.78,1.,f));if(g>.005){vec2 root=vec2(-.78,(j-0.0)*.11);vec2 tip=vec2(.66,0.);float best=10.,along=0.,signedD=0.;vec2 a=root;for(int n=0;n<32;n++){float u=float(n)/32.,w=min(g,float(n+1)/32.);if(w>u){vec2 b=mix(root,tip,w)+vec2(.035*sin(w*8.+j),.19*sin(w*6.-f*9.+j*2.))*sin(3.14159*w);vec2 d=b-a;float h=sat(dot(p-a,d)/max(dot(d,d),.000001));vec2 off=p-a-d*h;float dist=length(off);if(dist<best){best=dist;along=mix(u,w,h);signedD=dot(off,vec2(-d.y,d.x))/max(length(d),.0001);}a=b;}}float width=(.105+.025*sin(along*10.-f*12.))*mix(1.,.42,along)*(1.+.22*sin(f*6.283));float m=1.-smoothstep(width*.88,width,best);float crossD=signedD/max(width,.001);float rim=smoothstep(.55,.92,best/max(width,.001));float shine=exp(-pow((crossD-.38)*6.,2.));float inner=exp(-pow(crossD*2.4,2.));vec3 col=mix(uColor*.58,uColor*.65+vec3(.22,.34,.32),inner);col=mix(col,uColor*.42,rim*.55);col=mix(col,vec3(.88,1.,.96),shine*.72);v=over(v,vec4(col,m*e*(.48+.26*rim+.22*shine)));}}return v;","slime-tentacle-slam":"vec4 v=vec4(0.);for(int k=0;k<1;k++){float j=float(k),f=sat((q-j*.025)/.94);float g=smoothstep(0.,.40,f)*(1.-smoothstep(.78,1.,f));if(g>.005){vec2 root=vec2(-.78,(j-0.0)*.11);vec2 tip=vec2(.60,mix(.65,-.25,smoothstep(.25,.63,f)));float best=10.,along=0.,signedD=0.;vec2 a=root;for(int n=0;n<32;n++){float u=float(n)/32.,w=min(g,float(n+1)/32.);if(w>u){vec2 b=mix(root,tip,w)+vec2(.035*sin(w*8.+j),.19*sin(w*6.-f*9.+j*2.))*sin(3.14159*w);vec2 d=b-a;float h=sat(dot(p-a,d)/max(dot(d,d),.000001));vec2 off=p-a-d*h;float dist=length(off);if(dist<best){best=dist;along=mix(u,w,h);signedD=dot(off,vec2(-d.y,d.x))/max(length(d),.0001);}a=b;}}float width=(.105+.025*sin(along*10.-f*12.))*mix(1.,.42,along)*(1.+.22*sin(f*6.283));float m=1.-smoothstep(width*.88,width,best);float crossD=signedD/max(width,.001);float rim=smoothstep(.55,.92,best/max(width,.001));float shine=exp(-pow((crossD-.38)*6.,2.));float inner=exp(-pow(crossD*2.4,2.));vec3 col=mix(uColor*.58,uColor*.65+vec3(.22,.34,.32),inner);col=mix(col,uColor*.42,rim*.55);col=mix(col,vec3(.88,1.,.96),shine*.72);v=over(v,vec4(col,m*e*(.48+.26*rim+.22*shine)));}}return v;","slime-tentacle-sweep":"vec4 v=vec4(0.);for(int k=0;k<1;k++){float j=float(k),f=sat((q-j*.025)/.94);float g=smoothstep(0.,.40,f)*(1.-smoothstep(.78,1.,f));if(g>.005){vec2 root=vec2(-.78,(j-0.0)*.11);vec2 tip=vec2(.62,.48*cos(f*3.14159));float best=10.,along=0.,signedD=0.;vec2 a=root;for(int n=0;n<32;n++){float u=float(n)/32.,w=min(g,float(n+1)/32.);if(w>u){vec2 b=mix(root,tip,w)+vec2(.035*sin(w*8.+j),.19*sin(w*6.-f*9.+j*2.))*sin(3.14159*w);vec2 d=b-a;float h=sat(dot(p-a,d)/max(dot(d,d),.000001));vec2 off=p-a-d*h;float dist=length(off);if(dist<best){best=dist;along=mix(u,w,h);signedD=dot(off,vec2(-d.y,d.x))/max(length(d),.0001);}a=b;}}float width=(.105+.025*sin(along*10.-f*12.))*mix(1.,.42,along)*(1.+.22*sin(f*6.283));float m=1.-smoothstep(width*.88,width,best);float crossD=signedD/max(width,.001);float rim=smoothstep(.55,.92,best/max(width,.001));float shine=exp(-pow((crossD-.38)*6.,2.));float inner=exp(-pow(crossD*2.4,2.));vec3 col=mix(uColor*.58,uColor*.65+vec3(.22,.34,.32),inner);col=mix(col,uColor*.42,rim*.55);col=mix(col,vec3(.88,1.,.96),shine*.72);v=over(v,vec4(col,m*e*(.48+.26*rim+.22*shine)));}}return v;","slime-tentacle-bind":"vec4 v=vec4(0.);for(int k=0;k<3;k++){float j=float(k),f=sat((q-j*.025)/.94);float g=smoothstep(0.,.40,f)*(1.-smoothstep(.78,1.,f));if(g>.005){vec2 root=vec2(-.78,(j-1.0)*.11);vec2 tip=vec2(.53+.15*cos(j*2.1+f*5.),.32*sin(j*2.1+f*5.));float best=10.,along=0.,signedD=0.;vec2 a=root;for(int n=0;n<32;n++){float u=float(n)/32.,w=min(g,float(n+1)/32.);if(w>u){vec2 b=mix(root,tip,w)+vec2(.15*sin(w*12.+j*2.),.23*sin(w*12.+j*2.))*sin(3.14159*w);vec2 d=b-a;float h=sat(dot(p-a,d)/max(dot(d,d),.000001));vec2 off=p-a-d*h;float dist=length(off);if(dist<best){best=dist;along=mix(u,w,h);signedD=dot(off,vec2(-d.y,d.x))/max(length(d),.0001);}a=b;}}float width=(.105+.025*sin(along*10.-f*12.))*mix(1.,.42,along)*(1.+.22*sin(f*6.283));float m=1.-smoothstep(width*.88,width,best);float crossD=signedD/max(width,.001);float rim=smoothstep(.55,.92,best/max(width,.001));float shine=exp(-pow((crossD-.38)*6.,2.));float inner=exp(-pow(crossD*2.4,2.));vec3 col=mix(uColor*.58,uColor*.65+vec3(.22,.34,.32),inner);col=mix(col,uColor*.42,rim*.55);col=mix(col,vec3(.88,1.,.96),shine*.72);v=over(v,vec4(col,m*e*(.48+.26*rim+.22*shine)));}}return v;","slime-tentacle-flurry":"vec4 v=vec4(0.);for(int k=0;k<4;k++){float j=float(k),f=sat((q-j*.10)/.60);float g=smoothstep(0.,.40,f)*(1.-smoothstep(.78,1.,f));if(g>.005){vec2 root=vec2(-.78,(j-1.5)*.11);vec2 tip=vec2(.64,.20*sin(j*2.4));float best=10.,along=0.,signedD=0.;vec2 a=root;for(int n=0;n<32;n++){float u=float(n)/32.,w=min(g,float(n+1)/32.);if(w>u){vec2 b=mix(root,tip,w)+vec2(.035*sin(w*8.+j),.19*sin(w*6.-f*9.+j*2.))*sin(3.14159*w);vec2 d=b-a;float h=sat(dot(p-a,d)/max(dot(d,d),.000001));vec2 off=p-a-d*h;float dist=length(off);if(dist<best){best=dist;along=mix(u,w,h);signedD=dot(off,vec2(-d.y,d.x))/max(length(d),.0001);}a=b;}}float width=(.105+.025*sin(along*10.-f*12.))*mix(1.,.42,along)*(1.+.22*sin(f*6.283));float m=1.-smoothstep(width*.88,width,best);float crossD=signedD/max(width,.001);float rim=smoothstep(.55,.92,best/max(width,.001));float shine=exp(-pow((crossD-.38)*6.,2.));float inner=exp(-pow(crossD*2.4,2.));vec3 col=mix(uColor*.58,uColor*.65+vec3(.22,.34,.32),inner);col=mix(col,uColor*.42,rim*.55);col=mix(col,vec3(.88,1.,.96),shine*.72);v=over(v,vec4(col,m*e*(.48+.26*rim+.22*shine)));}}return v;","slime-tentacle-field":"vec4 v=vec4(0.);for(int k=0;k<5;k++){float j=float(k),f=sat((q-j*.025)/.94);float g=smoothstep(0.,.40,f)*(1.-smoothstep(.78,1.,f));if(g>.005){vec2 root=vec2(.13+j*.15,-.62);vec2 tip=vec2(.22+j*.14,.30+.16*sin(j*2.1));float best=10.,along=0.,signedD=0.;vec2 a=root;for(int n=0;n<32;n++){float u=float(n)/32.,w=min(g,float(n+1)/32.);if(w>u){vec2 b=mix(root,tip,w)+vec2(.035*sin(w*8.+j),.19*sin(w*6.-f*9.+j*2.))*sin(3.14159*w);vec2 d=b-a;float h=sat(dot(p-a,d)/max(dot(d,d),.000001));vec2 off=p-a-d*h;float dist=length(off);if(dist<best){best=dist;along=mix(u,w,h);signedD=dot(off,vec2(-d.y,d.x))/max(length(d),.0001);}a=b;}}float width=(.105+.025*sin(along*10.-f*12.))*mix(1.,.42,along)*(1.+.22*sin(f*6.283));float m=1.-smoothstep(width*.88,width,best);float crossD=signedD/max(width,.001);float rim=smoothstep(.55,.92,best/max(width,.001));float shine=exp(-pow((crossD-.38)*6.,2.));float inner=exp(-pow(crossD*2.4,2.));vec3 col=mix(uColor*.58,uColor*.65+vec3(.22,.34,.32),inner);col=mix(col,uColor*.42,rim*.55);col=mix(col,vec3(.88,1.,.96),shine*.72);v=over(v,vec4(col,m*e*(.48+.26*rim+.22*shine)));}}return v;"});
const revisedCreatureIds=new Set(["slime-tentacle-thrust","slime-tentacle-slam","slime-tentacle-sweep","slime-tentacle-bind","slime-tentacle-flurry","slime-tentacle-field","tentacle-thrust","tentacle-slam","tentacle-sweep","tentacle-bind","tentacle-flurry","tentacle-field","claw","fang","tail","tail-sweep","charge","wing","wing-flap","claw-heavy","claw-combo"]);

const contactSpecs={
"slime-tentacle-thrust":[0.45,0.66,0],"slime-tentacle-slam":[0.6,0.6,-0.25],"slime-tentacle-sweep":[0.6,0.62,0],"slime-tentacle-bind":[0.6,0.53,0],"slime-tentacle-flurry":[0.7,0.64,0],"slime-tentacle-field":[0.65,0.55,0.3],
"tentacle-thrust":[0.45,0.66,0],"tentacle-slam":[0.6,0.6,-0.25],"tentacle-sweep":[0.6,0.62,0],"tentacle-bind":[0.6,0.53,0],"tentacle-flurry":[0.7,0.64,0],"tentacle-field":[0.65,0.55,0.3],
 "slash-combo":[.77,.68,.44],"slash-arc":[.72,.72,0],"slash-reverse":[.66,.72,.48],"slash-cross-heavy":[.52,0,0],"slash-charge":[.73,.75,.105],
 "thrust-multi":[.79,.72,.14],"thrust-drill-multi":[.79,.72,.14],"shot-laser":[.58,.78,0],"claw-combo":[.8032,.52,-.24],"counter-fire":[.65,.74,0],
 "physical-thrust":[.52,-.04+.66*Math.cos(-.12),-.13+.66*Math.sin(-.12)],
 "physical-slash":[.55,.20,.16],
 spin:[.55,.42,0],pierce:[.62,.80,0],
 arrow:[.82,-.75+1.5*.82+.05,0],bullet:[.82,-.8+1.6*.82,0],scatter:[.82,-.76+1.52*.82,0],
 cannon:[.82,-.72+1.44*.82,0],
 knife:[.82,-.73+1.46*.82,.18*Math.sin(Math.PI*.82)],
 javelin:[.82,-.73+1.46*.82+.29*Math.cos(.35*Math.cos(Math.PI*.82)),.25*Math.sin(Math.PI*.82)+.29*Math.sin(.35*Math.cos(Math.PI*.82))],
 stone:[.82,-.73+1.46*.82,.45*Math.sin(Math.PI*.82)],
 bomb:[.80,-.68+1.36*.80,.40*Math.sin(Math.PI*.80)],
 wave:[.82,-.62+1.17*.82+.11,0],
 claw:[.66,.52,-.37],fang:[.57,.42,0],charge:[.58,.60,0],"tail-sweep":[.66,.60,-.22],"tail-low-sweep":[.67,.62,-.25],"wing-sweep":[.64,.62,0],"wing-flap":[.78,.65,-.19],
 crack:[.55,.35,-.30],ground:[.55,0,-.32],debris:[.55,0,-.32],
 guard:[.55,.40,0],shield:[.55,.32,0],
 "slash-thin":[.55,.37,.16],"slash-heavy":[.55,.38,.16],"slash-draw":[.54,.78,.06+.16*.78],
 "thrust-quick":[.70,.76,0],"thrust-heavy":[.70,.76,0],"thrust-drill":[.70,.76,0],
 "shot-fast":[.82,-.78+1.56*.82,0],"shot-pierce":[.82,-.78+1.56*.82,0],"shot-blast":[.80,-.78+1.56*.80,0],
 "throw-axe":[.82,-.68+1.36*.82,.25*Math.sin(Math.PI*.82)],
 "throw-boomerang":[.50,.70,0],"throw-volley":[.82,-.73+1.46*.82,.15*Math.sin(Math.PI*.82)],
 "wave-thin":[.82,-.60+1.14*.82+.10,0],"wave-double":[.82,-.60+1.14*.82+.10,0],"wave-wide":[.82,-.60+1.14*.82+.10,0],
 "claw-heavy":[.66,.52,-.37],"ground-crater":[.55,0,-.31],"ground-spray":[.55,0,-.34],"ground-dust":[.55,0,-.32],
 "guard-break":[.55,.36,0],"parry-flash":[.55,0,0],counter:[.63,.72,.22*.72]
};
function comboPlacement(a,count,i,scale){
 const impact=impactPlacement(a,count,i,scale);if(impact)return impact;
 if((count===1&&!newVariationIds.has(a.id)&&!revisedCreatureIds.has(a.id))||a.part==="none")return null;
 const spec=contactSpecs[a.part];if(!spec)throw Error("連撃の命中基準が未登録: "+a.part);
 const [approach,cx,cy]=spec,[dx,dy,da]=impactPatterns[count][i];
 const ground=a.category==="地面攻撃",guard=a.category==="防御"&&!["counter","counter-fire"].includes(a.id);
 const slash=a.category==="斬撃"||a.part==="physical-slash";
 const base=a.id==="cross"?(i===0?-38:52):a.rotation;
 // Ground stays on its original horizontal plane. Guard orientation stays unchanged.
 // Slash rotation describes the blade arc, not the attacker's side.
 const rotation=ground||guard||["cross","tail-sweep","wing","wing-flap"].includes(a.id)?base:slash?Math.max(-65,Math.min(65,base+da*.55)):Math.max(-35,Math.min(35,base+da*.65));
 const actualScale=scale*(a.id==="wave-large"?1.24:1);
 const rad=rotation*Math.PI/180,br=base*Math.PI/180;
 const anchorX=actualScale*(cx*Math.cos(br)-cy*Math.sin(br));
 const anchorY=actualScale*(cx*Math.sin(br)+cy*Math.cos(br));
 const targetX=anchorX+dx*(ground?3:1.35),targetY=anchorY+(ground?0:dy*(guard?.65:1));
 return {rotation,x:targetX-actualScale*(cx*Math.cos(rad)-cy*Math.sin(rad)),y:targetY-actualScale*(cx*Math.sin(rad)+cy*Math.cos(rad)),targetX,targetY,approach};
}

const definitions=Object.entries(bodies).map(([id,code])=>({id:"attackfx-"+id,version:1,name:"物理・"+id,category:"物理攻撃・追加",view:"BOTH",duration:.5,description:"物理攻撃制作素材",dependencies:["fire-common@1"],params:[],body:"if(q<=0.||q>=1.)return vec4(0.);float e=smoothstep(0.,.045,q)*(1.-smoothstep(.72,1.,q));"+code}));
const find=(rows,id)=>rows.find(x=>x.id===id);

const elementalAttacks=C.elementalBreathSeries.flatMap(s=>[
 {id:"breath-"+s.id,category:"ブレス",name:s.name,series:s.id,elemental:true,burstOnly:false,blastShapes:s.shapes},
 {id:"burst-"+s.id,category:"爆発・炸裂",name:s.name,series:s.id,elemental:true,burstOnly:true,blastShapes:s.shapes}
]);
const elementalVariants=[{...elementalAttacks.find(a=>a.id==="breath-thunder"),id:"breath-thunder-lightning",name:"雷・稲妻型",variant:"lightning"}];
const elementalChoices=elementalAttacks.concat(elementalVariants);
const allAttacks=attacks.concat(elementalChoices);
const elementalShapes=["直線","扇状","拡散","薙ぎ払い","連射"];
const blastShapes=["球状","地表","方向性","破片","衝撃波","霧状"];
function elementalOptions(raw,a){
 if(a.variant==="lightning")raw={...raw,breathType:C.breathTypes.some(t=>t.id===raw.breathType)?raw.breathType:"breath",displayProfile:raw.displayProfile==="game128-lightning"?"game128-lightning":raw.displayProfile==="game128-spell-lightning"||raw.breathType==="spit"?"game128-spell-lightning":raw.displayProfile==="game128-gigantic-lightning"?"game128-gigantic-lightning":raw.displayProfile==="game128-peripheral-lightning"?(raw.breathType==="line"?"game128-gigantic-lightning":"game128-peripheral-lightning"):raw.displayProfile==="game128-scaled-lightning"?"game128-scaled-lightning":"game128-tip-lightning"};
 const strength=find(strengths,raw.strength)?.id||"normal";
 const m=Number(raw.shapeMode),b=Number(raw.blastShape);
 const shapeMode=a.burstOnly?0:Number.isInteger(m)&&m>=0&&m<=4?m:1;
 const impact=!a.burstOnly&&raw.impact===true;
 const blastShape=(impact||a.burstOnly)&&a.blastShapes.includes(b)?b:a.blastShapes[0];
 const type=!a.burstOnly&&C.breathTypes.find(x=>x.id===raw.breathType);
 if(type)return {attack:a.id,hit:"none",strength:type.size==="small"?"light":type.size==="large"?"heavy":"normal",count:1,shapeMode:type.shape,impact,blastShape,breathType:type.id,...(a.variant==="lightning"?{displayProfile:raw.displayProfile}:raw.displayProfile==="game128-wind-pulse-drill"&&a.series==="wind"&&type.id==="line"?{displayProfile:"game128-wind-pulse-drill"}:raw.displayProfile==="game128-wind-rapid-drill"&&a.series==="wind"&&type.id==="line"?{displayProfile:"game128-wind-rapid-drill"}:raw.displayProfile==="game128-wind-vortex-drill"&&a.series==="wind"&&type.id==="line"?{displayProfile:"game128-wind-vortex-drill"}:raw.displayProfile==="game128-wind-dense-drill"&&a.series==="wind"&&type.id==="line"?{displayProfile:"game128-wind-dense-drill"}:raw.displayProfile==="game128-wind-drill"&&a.series==="wind"&&type.id==="line"?{displayProfile:"game128-wind-drill"}:raw.displayProfile==="game128-wind-turbulence"&&a.series==="wind"&&type.id!=="spit"?{displayProfile:"game128-wind-turbulence"}:raw.displayProfile==="game128-wind-axis"&&a.series==="wind"&&type.id==="line"?{displayProfile:"game128-wind-axis"}:raw.displayProfile==="game128-wind-stack"&&a.series==="wind"&&type.id!=="spit"?{displayProfile:"game128-wind-stack"}:raw.displayProfile==="game128-wind-disk"&&a.series==="wind"&&type.id==="spit"?{displayProfile:"game128-wind-disk"}:raw.displayProfile==="game128-wind-vortex"&&a.series==="wind"?{displayProfile:"game128-wind-vortex"}:raw.displayProfile==="game128-element-flow"&&a.series!=="fire"&&type.id!=="spit"?{displayProfile:"game128-element-flow"}:raw.displayProfile==="game128-wide"&&a.series==="fire"&&type.id==="wide"?{displayProfile:"game128-wide"}:raw.displayProfile==="game128-line"&&a.series==="fire"&&type.id==="line"?{displayProfile:"game128-line"}:raw.displayProfile==="game128-flow"&&a.series==="fire"&&type.id!=="spit"?{displayProfile:"game128-flow"}:raw.displayProfile==="game128-edge"&&C.breathEdgeSeries.includes(a.series)?{displayProfile:"game128-edge"}:raw.displayProfile==="game128"?{displayProfile:"game128"}:{})};
 return {attack:a.id,hit:"none",strength,count:1,shapeMode,impact,blastShape};
}
function elementalBuild(o,a){
 const size=o.strength==="light"?"small":o.strength==="heavy"?"large":"normal";
 const c=o.breathType?(o.displayProfile==="game128-wind-pulse-drill"?C.breathWindPulseDrillSample(a.series,o.breathType,o.impact,o.blastShape):o.displayProfile==="game128-wind-rapid-drill"?C.breathWindRapidDrillSample(a.series,o.breathType,o.impact,o.blastShape):o.displayProfile==="game128-wind-vortex-drill"?C.breathWindVortexDrillSample(a.series,o.breathType,o.impact,o.blastShape):o.displayProfile==="game128-wind-dense-drill"?C.breathWindDenseDrillSample(a.series,o.breathType,o.impact,o.blastShape):o.displayProfile==="game128-wind-drill"?C.breathWindDrillSample(a.series,o.breathType,o.impact,o.blastShape):o.displayProfile==="game128-wind-turbulence"?C.breathWindTurbulenceSample(a.series,o.breathType,o.impact,o.blastShape):o.displayProfile==="game128-wind-axis"?C.breathWindAxisSample(a.series,o.breathType,o.impact,o.blastShape):o.displayProfile==="game128-wind-stack"?C.breathWindStackSample(a.series,o.breathType,o.impact,o.blastShape):o.displayProfile==="game128-wind-disk"?C.breathWindDiskSample(a.series,o.breathType,o.impact,o.blastShape):o.displayProfile==="game128-tip-lightning"?C.breathTipLightningSample(a.series,o.breathType,o.impact,o.blastShape):o.displayProfile==="game128-scaled-lightning"?C.breathScaledLightningSample(a.series,o.breathType,o.impact,o.blastShape):o.displayProfile==="game128-peripheral-lightning"?C.breathPeripheralLightningSample(a.series,o.breathType,o.impact,o.blastShape):o.displayProfile==="game128-gigantic-lightning"?C.breathGiganticLightningSample(a.series,o.breathType,o.impact,o.blastShape):o.displayProfile==="game128-spell-lightning"?C.breathSpellLightningSample(a.series,o.breathType,o.impact,o.blastShape):o.displayProfile==="game128-lightning"?C.breathLightningSample(a.series,o.breathType,o.impact,o.blastShape):o.displayProfile==="game128-wind-vortex"?C.breathWindVortexSample(a.series,o.breathType,o.impact,o.blastShape):o.displayProfile==="game128-element-flow"?C.breathElementFlowSample(a.series,o.breathType,o.impact,o.blastShape):o.displayProfile==="game128-wide"?C.breathWideSample(a.series,o.breathType,o.impact,o.blastShape):o.displayProfile==="game128-line"?C.breathLineSample(a.series,o.breathType,o.impact,o.blastShape):o.displayProfile==="game128-flow"?C.breathFlowSample(a.series,o.breathType,o.impact,o.blastShape):o.displayProfile==="game128-edge"?C.breathEdgeSample(a.series,o.breathType,o.impact,o.blastShape):(["game128","game128-wind-disk","game128-wind-vortex","game128-lightning","game128-spell-lightning","game128-gigantic-lightning","game128-peripheral-lightning","game128-scaled-lightning","game128-tip-lightning"].includes(o.displayProfile))?C.breathGameSample(a.series,o.breathType,o.impact,o.blastShape):C.breathFourSample(a.series,o.breathType,o.impact,o.blastShape)):C.elementalBreathSample(a.series,size,o.shapeMode,o.impact,a.burstOnly,o.blastShape);
 const r=C.compile(c);
 return {id:idFor(o),name:c.name,category:a.category,duration:c.duration,color:"#ff8634",note:"物理攻撃・"+a.category+" / "+a.name+" / "+(a.burstOnly?blastShapes[o.blastShape]:(o.breathType?C.breathTypes.find(t=>t.id===o.breathType).name:elementalShapes[o.shapeMode])+(o.impact?" ＋ "+blastShapes[o.blastShape]+"着弾炸裂":""))+"。横視点・制作試作。部品制作と共通GLSL。"+((["game128-edge","game128-flow","game128-line","game128-wide","game128-element-flow","game128-wind-stack","game128-wind-axis","game128-wind-turbulence","game128-wind-drill","game128-wind-dense-drill","game128-wind-vortex-drill","game128-wind-rapid-drill","game128-wind-pulse-drill"].includes(o.displayProfile)||["game128-wind-vortex","game128-lightning","game128-spell-lightning","game128-gigantic-lightning","game128-peripheral-lightning","game128-scaled-lightning","game128-tip-lightning"].includes(o.displayProfile)&&o.breathType!=="spit")?" "+C.breathEdgeLabel(o.breathType)+(o.impact?"／炸裂は独立部品（合成枠外可）":""):(["game128","game128-wind-disk","game128-wind-vortex","game128-lightning","game128-spell-lightning","game128-gigantic-lightning","game128-peripheral-lightning","game128-scaled-lightning","game128-tip-lightning"].includes(o.displayProfile))?" "+C.breathGameLabel(o.breathType):""),options:o,source:r.source,composition:r.composition,...((["game128-edge","game128-flow","game128-line","game128-wide","game128-element-flow","game128-wind-stack","game128-wind-axis","game128-wind-turbulence","game128-wind-drill","game128-wind-dense-drill","game128-wind-vortex-drill","game128-wind-rapid-drill","game128-wind-pulse-drill"].includes(o.displayProfile)||["game128-wind-vortex","game128-lightning","game128-spell-lightning","game128-gigantic-lightning","game128-peripheral-lightning","game128-scaled-lightning","game128-tip-lightning"].includes(o.displayProfile)&&o.breathType!=="spit")?{gameDisplay:C.breathEdgeInfo(o.breathType)}:(["game128","game128-wind-disk","game128-wind-vortex","game128-lightning","game128-spell-lightning","game128-gigantic-lightning","game128-peripheral-lightning","game128-scaled-lightning","game128-tip-lightning"].includes(o.displayProfile))?{gameDisplay:C.breathGameInfo(o.breathType)}:{})};
}

function options(raw={}){const ea=find(elementalChoices,raw.attack);if(ea)return elementalOptions(raw,ea);const a=find(attacks,raw.attack)||attacks[0],h=find(hits,raw.hit)||hits[0],s=find(strengths,raw.strength)||strengths[1];let count=Math.max(1,Math.min(4,Math.round(Number(raw.count)||1)));if(a.id==="rapid")count=Math.max(2,count);if(a.id==="cross")count=2;if(a.id==="hit-only")count=1;return {attack:a.id,hit:a.id==="hit-only"&&h.id==="none"?"flash":h.id,strength:s.id,count};}
function idFor(raw){const o=options(raw);if(o.breathType)return [o.displayProfile==="game128-wind-pulse-drill"?"physical-breath-v24":o.displayProfile==="game128-wind-rapid-drill"?"physical-breath-v23":o.displayProfile==="game128-wind-vortex-drill"?"physical-breath-v22":o.displayProfile==="game128-wind-dense-drill"?"physical-breath-v21":o.displayProfile==="game128-wind-drill"?"physical-breath-v20":o.displayProfile==="game128-wind-turbulence"?"physical-breath-v19":o.displayProfile==="game128-wind-axis"?"physical-breath-v18":o.displayProfile==="game128-wind-stack"?"physical-breath-v17":o.displayProfile==="game128-wind-disk"?"physical-breath-v16":o.displayProfile==="game128-tip-lightning"?"physical-breath-v15":o.displayProfile==="game128-scaled-lightning"?"physical-breath-v14":o.displayProfile==="game128-peripheral-lightning"?"physical-breath-v13":o.displayProfile==="game128-gigantic-lightning"?"physical-breath-v12":o.displayProfile==="game128-spell-lightning"?"physical-breath-v11":o.displayProfile==="game128-lightning"?"physical-breath-v10":o.displayProfile==="game128-wind-vortex"?"physical-breath-v9":o.displayProfile==="game128-element-flow"?"physical-breath-v8":o.displayProfile==="game128-wide"?"physical-breath-v7":o.displayProfile==="game128-line"?"physical-breath-v6":o.displayProfile==="game128-flow"?"physical-breath-v5":o.displayProfile==="game128-edge"?"physical-breath-v4":(["game128","game128-wind-disk","game128-wind-vortex","game128-lightning","game128-spell-lightning","game128-gigantic-lightning","game128-peripheral-lightning","game128-scaled-lightning","game128-tip-lightning"].includes(o.displayProfile))?"physical-breath-v3":"physical-breath-v2",o.attack,o.breathType,o.impact?1:0,o.blastShape].join("_");if(find(elementalChoices,o.attack))return ["physical-elemental-v1",o.attack,o.strength,o.shapeMode,o.impact?1:0,o.blastShape].join("_");return ["physical-v1",o.attack,o.hit,o.strength,o.count].join("_");}
function fromId(id){if(typeof id!=="string")return null;const v2=id.match(/^physical-breath-v(24|23|22|21|20|19|18|17|16|15|14|13|12|11|10|[23456789])_([a-z-]+)_(spit|breath|wide|line)_([01])_([0-5])$/);if(v2){const a=find(elementalChoices,v2[2]);if(!a||a.burstOnly)return null;const o=elementalOptions({breathType:v2[3],impact:v2[4]==="1",blastShape:Number(v2[5]),displayProfile:v2[1]==="24"?"game128-wind-pulse-drill":v2[1]==="23"?"game128-wind-rapid-drill":v2[1]==="22"?"game128-wind-vortex-drill":v2[1]==="21"?"game128-wind-dense-drill":v2[1]==="20"?"game128-wind-drill":v2[1]==="19"?"game128-wind-turbulence":v2[1]==="18"?"game128-wind-axis":v2[1]==="17"?"game128-wind-stack":v2[1]==="16"?"game128-wind-disk":v2[1]==="15"?"game128-tip-lightning":v2[1]==="14"?"game128-scaled-lightning":v2[1]==="13"?"game128-peripheral-lightning":v2[1]==="12"?"game128-gigantic-lightning":v2[1]==="11"?"game128-spell-lightning":v2[1]==="10"?"game128-lightning":v2[1]==="9"?"game128-wind-vortex":v2[1]==="8"?"game128-element-flow":v2[1]==="7"?"game128-wide":v2[1]==="6"?"game128-line":v2[1]==="5"?"game128-flow":v2[1]==="4"?"game128-edge":v2[1]==="3"?"game128":undefined},a);return idFor(o)===id?o:null;}const e=id.match(/^physical-elemental-v1_([a-z-]+)_(light|normal|heavy)_([0-4])_([01])_([0-5])$/);if(e){const a=find(elementalChoices,e[1]);if(!a||a.variant)return null;const o=elementalOptions({strength:e[2],shapeMode:Number(e[3]),impact:e[4]==="1",blastShape:Number(e[5])},a);return idFor(o)===id?o:null;}const m=id.match(/^physical-v1_([a-z-]+)_([a-z-]+)_([a-z-]+)_([1-4])$/);if(!m||!find(attacks,m[1])||!find(hits,m[2])||!find(strengths,m[3]))return null;return options({attack:m[1],hit:m[2],strength:m[3],count:Number(m[4])});}
function build(raw={}){const ea=find(elementalChoices,raw.attack);if(ea)return elementalBuild(elementalOptions(raw,ea),ea);
 const o=options(raw),a=find(attacks,o.attack),h=find(hits,o.hit),s=find(strengths,o.strength),parts=[],old=a.part.startsWith("physical-"),step=a.category==="打撃"?.22:a.category==="射撃"?.14:.18;
 return C.withDefinitions(definitions,()=>{
  let duration=.2;
  const ms=v=>Math.round(v*1000)/1000;
  const add=(part,begin,end,rotation=0,scale=1,x=0,y=0)=>{begin=ms(begin);end=ms(end);const p=C.instance(part,"p"+parts.length,begin,end,1);p.rotation=rotation;p.scale=scale;p.x=p.endX=x;p.y=p.endY=y;if("powerScale" in p.params)p.params.powerScale=s.power;parts.push(p);duration=Math.max(duration,end);};
  if(a.part!=="none"){
   if(old&&o.count===1){const part=a.part+"-1",d=C.get(part,1);add(part,0,d.duration,a.rotation,s.scale);}
   else for(let i=0;i<o.count;i++){
    const begin=i*step,part=old?a.part+"-1":"attackfx-"+a.part,d=old?C.get(part,1).duration:a.duration;
    const placement=comboPlacement(a,o.count,i,s.scale);
    add(part,begin,begin+d,placement?placement.rotation:a.id==="cross"?(i===0?-38:52):a.rotation,s.scale*(a.id==="wave-large"?1.24:1),placement?.x??0,placement?.y??0);
   }
  }
  if(h.id!=="none"){const special=["heavy-impact","piercing-impact"].includes(h.id),part=special?"attackfx-hit-"+h.id:"hit-"+h.id,d=C.get(part,1);for(let i=0;i<o.count;i++){
   const ranged=["射撃","投擲","斬撃波"].includes(a.category),placement=comboPlacement(a,o.count,i,s.scale);
   const begin=a.part==="none"?0:i*step+a.duration*(placement?placement.approach:ranged?.82:a.category==="打撃"?.48:.55);
   add(part,begin,begin+d.duration,special&&placement?placement.rotation:0,(a.part==="none"?1:.74)*s.scale,placement?placement.targetX:a.part==="none"?0:ranged?.50:a.category==="打撃"?.14:.04,placement?.targetY??0);
  }}
  if((a.id==="bomb"||a.id==="shot-blast")&&h.id==="none"){for(let i=0;i<o.count;i++){const placement=comboPlacement(a,o.count,i,s.scale),begin=i*step+a.duration*(placement?.approach??.8),x=placement?.targetX??.5,y=placement?.targetY??0;add("hit-ring",begin,begin+.40,0,s.scale,x,y);add("hit-dust",begin,begin+.65,0,s.scale,x,y);}}
  if(a.id==="blunt-crater"){for(let i=0;i<o.count;i++){const pos=comboPlacement(a,o.count,i,s.scale),begin=i*step+a.duration*pos.approach;add("attackfx-ground-crater",begin,begin+.72,0,s.scale*.82,pos.targetX,0);}}
  const name=a.name+(o.count>1?"・"+o.count+"連撃":"")+(h.id!=="none"?"＋"+h.name:"")+(s.id!=="normal"?"（"+s.name+"）":"");
  const c=C.create(duration,"SIDE");c.name=name;c.parts=parts;const compiled=C.compile(c);
  return {id:idFor(o),name,category:a.category,duration,color:a.id.startsWith("slime-tentacle-")?"#52cbb3":a.id.startsWith("tentacle-")?"#a65b9b":"#d8e3ec",note:"物理攻撃・"+a.category+" / "+o.count+"回 / "+s.name+" / ヒット："+h.name+"。横視点・左から右。制作試作。",options:o,source:compiled.source,composition:compiled.composition};
 });
}
return {attacks,allAttacks,elementalAttacks,elementalVariants,elementalShapes,breathTypes:C.breathTypes,breathGameLabel:C.breathGameLabel,breathEdgeSeries:C.breathEdgeSeries,breathEdgeLabel:C.breathEdgeLabel,blastShapes,hits,strengths,definitions,options,idFor,fromId,build,impactPlacement,comboPlacement};
})();
if(typeof module!=="undefined")module.exports=PhysicalCatalog;
