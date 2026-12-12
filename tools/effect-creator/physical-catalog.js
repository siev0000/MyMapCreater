/* Physical attacks. Versioned existing parts and separate physical-only definitions. */
const PhysicalCatalog=(()=>{
const C=typeof EffectComponents!=="undefined"?EffectComponents:require("./effect-components.js");
const attacks=[
["slash","斬撃","斜め斬り","physical-slash",0,.34],["horizontal","斬撃","横薙ぎ","physical-slash",-32,.34],["horizontal-ggst","斬撃","横薙ぎ・格ゲー風（面残像）","melee-slash-horizontal-ggst",0,.34],["horizontal-samurai","斬撃","横薙ぎ・格ゲー風（筆一閃）","melee-slash-horizontal-samurai",0,.26],
["brush-vertical","斬撃","縦斬り・筆一閃","melee-slash-horizontal-samurai",-67,0.3],
["brush-diagonal","斬撃","袈裟斬り・筆一閃","melee-slash-horizontal-samurai",-35,0.26],
["brush-reverse","斬撃","逆袈裟・筆一閃","melee-slash-horizontal-samurai",35,0.26],
["brush-fast","斬撃","高速斬り・筆一閃","melee-slash-horizontal-samurai",0,0.2],
["brush-combo","斬撃","三連斬り・筆一閃","melee-slash-horizontal-samurai",0,0.24],
["vertical","斬撃","縦斬り","physical-slash",58,.34],["cross","斬撃","十字斬り","physical-slash",0,.34],["spin","斬撃","回転斬り","spin",0,.48],
["thrust","刺突","直線突き","physical-thrust",0,.34],["pierce","刺突","貫通突き","pierce",0,.4],
 ["thrust-ii","刺突Ⅱ","直線突きⅡ","melee-thrust-ii",0,0.34],
 ["thrust-ii-trial-brush","刺突Ⅱ","比較・筆一閃","melee-thrust-ii-trial-brush",0,0.34],
 ["thrust-ii-trial-blade","刺突Ⅱ","比較・剣身残像","melee-thrust-ii-trial-blade",0,0.34],
 ["thrust-ii-trial-air","刺突Ⅱ","比較・空気切裂き","melee-thrust-ii-trial-air",0,0.34],
 ["thrust-ii-trial-needle","刺突Ⅱ","比較・細剣閃光","melee-thrust-ii-trial-needle",0,0.34],
 ["thrust-ii-trial-ribbon","刺突Ⅱ","比較・双帯残像","melee-thrust-ii-trial-ribbon",0,0.34],
 ["thrust-ii-trial-wedge","刺突Ⅱ","比較・三角衝撃面","melee-thrust-ii-trial-wedge",0,0.34],
 ["thrust-ii-trial-shards","刺突Ⅱ","比較・裂片残像","melee-thrust-ii-trial-shards",0,0.34],
 ["thrust-ii-trial-pulse","刺突Ⅱ","比較・圧縮閃撃","melee-thrust-ii-trial-pulse",0,0.34],
 ["thrust-ii-fan","刺突Ⅱ","扇状刺突","melee-thrust-ii",0,0.34],
 ["thrust-ii-converge","刺突Ⅱ","収束刺突","melee-thrust-ii",0,0.34],
 ["thrust-ii-dual","刺突Ⅱ","双槍刺突","melee-thrust-ii",0,0.34],
 ["thrust-ii-cross","刺突Ⅱ","交差刺突","melee-thrust-ii",0,0.34],
 ["thrust-ii-flurry","刺突Ⅱ","乱舞刺突","melee-thrust-ii",0,0.24],
 ["thrust-ii-wave","刺突Ⅱ","波状刺突","melee-thrust-ii",0,0.3],
 ["thrust-ii-slice","刺突Ⅱ","切裂き刺突","melee-thrust-ii",0,0.34],
 ["thrust-ii-rise","刺突Ⅱ","掬い突き","melee-thrust-ii",0,0.34],
 ["thrust-ii-dive","刺突Ⅱ","飛び込み突き","melee-thrust-ii",0,0.34],
 ["thrust-ii-compress","刺突Ⅱ","圧縮刺突","melee-thrust-ii",0,0.3],
 ["thrust-ii-burst","刺突Ⅱ","炸裂刺突","melee-thrust-ii",0,0.34],
 ["thrust-ii-charge","刺突Ⅱ","溜め貫通突き","melee-thrust-ii",0,0.42],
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
,
["dash-slash-flash","斬撃","突進一閃","dash-slash-flash",0,0.46],
["dash-slash-spiral","斬撃","突進縦回転斬り","dash-slash-spiral",0,0.7],
["slash-front-spin-triple","斬撃","前方三連回転斬り","slash-front-spin-triple",0,1.0],
["dash-thrust-flash","刺突","瞬速刺突","dash-thrust-flash",0,0.4],
["dash-thrust-spiral","刺突","突進螺旋突き","dash-thrust-spiral",0,0.65],
["dash-blunt-flash","打撃","瞬撃","dash-blunt-flash",0,0.52],
["dash-blunt-spiral","打撃","螺旋衝撃","dash-blunt-spiral",0,0.72]
,
["brush-heavy","斬撃","重斬撃","melee-slash-horizontal-samurai",0,0.46],
["brush-draw","斬撃","抜刀一閃","melee-slash-horizontal-samurai",0,0.16],
["brush-scoop","斬撃","掬い斬り","melee-slash-horizontal-samurai",32,0.32],
["brush-turn","斬撃","反転斬り","melee-slash-horizontal-samurai",-12,0.34],
["brush-spin-horizontal","斬撃","水平回転斬り","melee-slash-horizontal-samurai",0,0.58],
["brush-spin-vertical","斬撃","縦回転斬り","melee-slash-horizontal-samurai",-70,0.58],
["brush-cross","斬撃","十字斬り","melee-slash-horizontal-samurai",0,0.28],
["brush-scissor","斬撃","交差斬り","melee-slash-horizontal-samurai",0,0.26],
["brush-dual","斬撃","双剣斬り","melee-slash-horizontal-samurai",0,0.28],
["brush-return","斬撃","往復斬り","melee-slash-horizontal-samurai",0,0.3],
["brush-ranbu","斬撃","乱舞斬り","melee-slash-horizontal-samurai",0,0.2],
["brush-charge","斬撃","溜め斬り","melee-slash-horizontal-samurai",0,0.78]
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
const dashDepthPatterns={
 1:[[0,1,1]],
 2:[[-9,.86,.76],[13,1.04,1]],
 3:[[-12,.80,.70],[5,.94,.86],[17,1.03,1]],
 4:[[-9,.78,.66],[3,.87,.76],[-9,1.00,.90],[14,1.05,1]]
};
function dashPlacement(a,count,i,scale){
 const [rotation,depthScale,opacity]=dashDepthPatterns[count][i];
 const rad=rotation*Math.PI/180,actualScale=scale*depthScale;
 const originX=-.90*scale,originY=0;
 const finish=a.id.startsWith("dash-blunt-")?.83:a.id.startsWith("dash-thrust-")?.94:.88;
 const x=originX+.90*actualScale*Math.cos(rad),y=originY+.90*actualScale*Math.sin(rad);
 return {rotation,scale:actualScale,opacity,x,y,targetX:originX+(.90+finish)*actualScale*Math.cos(rad),targetY:originY+(.90+finish)*actualScale*Math.sin(rad),approach:contactSpecs[a.part][0],originX,originY};
}
function impactPlacement(a,count,i,scale){
 if(a.id==="blunt")return meleeBasePlacement(a,count,i,scale);
 if(meleeBase[a.id])return meleeBasePlacement(a,count,i,scale);
 const spec=impactSpecs[a.part];if(!spec)return null;
 const center=spec.center??.16,approach=spec.approach??.48;
 const [dx,dy,da]=impactPatterns[count][i];
 // Preserve the down/up character of smash/upper, never turn a main strike left.
 const rotation=a.rotation===0?da:Math.sign(a.rotation)*Math.max(22,Math.min(45,Math.abs(a.rotation)+da*Math.sign(a.rotation)*.55));
 const rad=rotation*Math.PI/180;
 const targetX=(center+(a.category==="打撃"&&a.id!=="shock"?.30:0))*scale+dx,targetY=dy;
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
const newVariationIds=new Set(["dash-slash-flash","dash-slash-spiral","dash-thrust-flash","dash-thrust-spiral","dash-blunt-flash","dash-blunt-spiral","slash-combo","slash-arc","slash-reverse","slash-cross-heavy","slash-charge","thrust-multi","thrust-drill-multi","blunt-solid","blunt-explode","blunt-crater","blunt-hammer","shot-laser","claw-combo","counter-fire"]);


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
 "tail-low-sweep":"vec2 v=p-vec2(0.,-.25);vec2 uv=v/vec2(.62,.39);float a=atan(-uv.y,uv.x);float g=smoothstep(.08,.67,q),head=3.14159*(1.-g);float u=(a-head)/1.90;float m=step(0.,a)*step(a,3.14159)*step(0.,u)*step(u,1.)*(1.-smoothstep(.73,.96,q));float r=length(uv);float w=.10+.275*pow(sat(u),.65);float tail=(1.-smoothstep(w*.35,w,abs(r-1.)))*m;float edge=(1.-smoothstep(.018,.075,abs(r-1.-w*.65)))*m;float wake=(1.-smoothstep(.015,.065,abs(r-1.34)))*m*.48;float h=sat((q-.62)/.38),f=smoothstep(.62,.68,q)*(1.-smoothstep(.76,1.,q));vec2 c=p-vec2(.62,-.25);float dust=0.;for(int i=0;i<10;i++){float k=float(i),x=(.035+.22*hash(vec2(k,8.)))*h;vec2 d=vec2(x,(hash(vec2(k,19.))-.35)*.12*h);dust=max(dust,(1.-smoothstep(.012,.040,length(c-d)))*f);}float hit=exp(-length(c/vec2(.13,.09))*3.)*f;return vec4(mix(uColor,vec3(1.),sat(edge+hit+wake)),sat((tail*.80+edge+wake+dust*.45+hit)*e));",
 charge:"float g=smoothstep(.03,.58,q);float head=mix(-.48,.42,g);vec2 v=p-vec2(head,0.);float moving=1.-smoothstep(.55,.67,q);float rr=length(v/vec2(.48,1.));float front=(1.-smoothstep(.012,.048,abs(rr-.38)))*smoothstep(-.04,.09,v.x)*moving;float pressure=(1.-smoothstep(.035,.14,abs(rr-.38)))*smoothstep(-.04,.10,v.x)*moving*.34;float speed=0.;for(int i=0;i<9;i++){float k=float(i)-4.;float y=k*.067;float len=.18+.31*hash(vec2(float(i),19.));float d=abs(v.y-y);float u=sat((-v.x-.07)/len);float m=step(-len-.07,v.x)*step(v.x,-.07);speed=max(speed,(1.-smoothstep(.004,.017,d))*m*sin(3.14159*u)*moving);}float h=sat((q-.58)/.42),f=smoothstep(.58,.63,q)*(1.-smoothstep(.72,1.,q));vec2 w=p-vec2(.60,0.);float ring=(1.-smoothstep(.010,.041,abs(length(w/vec2(.58,1.))-(.045+.38*h))))*f;float rays=0.;for(int i=0;i<13;i++){float k=float(i),a=(hash(vec2(k,8.))-.5)*3.5;vec2 d=dir2(a);float len=(.10+.23*hash(vec2(k,13.)))*(.35+.65*h);rays=max(rays,(1.-smoothstep(.005,.022,seg(w,d*.025,d*len)))*f);}float flash=exp(-length(w/vec2(.12,.16))*3.)*f;return vec4(mix(mix(uColor,vec3(1.,.62,.22),f),vec3(1.),sat(front+flash+rays)),sat((front+pressure+speed*.75+ring+rays+flash)*e));",
 "wing-sweep":"float g=smoothstep(.07,.64,q),fade=1.-smoothstep(.64,.92,q);float z=0.,rim=0.,wake=0.;for(int j=0;j<2;j++){float side=1.-2.*float(j);float farScale=j==0?1.:.83;float phase=3.14159*g;vec2 tip=vec2(mix(-.64,.62,g),side*(.055+.33*sin(phase)));vec2 root=tip+vec2(-.40,-side*.14);for(int i=0;i<8;i++){float k=float(i)/7.;vec2 start=root+vec2(.23*k,side*.09*k);vec2 end=tip+vec2(-.45*k,side*(.08+.19*k)*(1.-.72*g));vec2 axis=end-start;float len=max(length(axis),.001);vec2 d=axis/len,n=vec2(-d.y,d.x);vec2 v=p-start;float u=dot(v,d)/len,a=sat(u);float bend=side*.045*sin(3.14159*a);float dist=abs(dot(v,n)-bend);float width=(.020+.065*pow(max(.001,sin(3.14159*a)),.65))*(1.-.37*k)*farScale;float m=step(0.,u)*step(u,1.)*fade;float f=(1.-smoothstep(width*.72,width,dist))*m;z=max(z,f*(.68+.32*(1.-k))*farScale);rim=max(rim,(1.-smoothstep(.003,.013,abs(dist-width*.75)))*m*farScale);}float u=(p.x+.70)/1.32,a=sat(u);float y=side*(.055+.33*sin(3.14159*a));float m=step(0.,u)*step(u,g)*smoothstep(g-.62,g-.04,u)*fade;float w=.026+.08*sin(3.14159*a);wake=max(wake,(1.-smoothstep(w*.25,w,abs(p.y-y)))*m*.68);}float f=smoothstep(.58,.65,q)*(1.-smoothstep(.70,.92,q));vec2 v=p-vec2(.62,0.);float h=sat((q-.58)/.42);float flash=exp(-length(v/vec2(.13,.12))*3.)*f;float ring=(1.-smoothstep(.009,.035,abs(length(v/vec2(.85,1.))-(.04+.25*h))))*f;return vec4(mix(uColor,vec3(1.),sat(rim+flash+ring)),sat((z+rim*.5+wake+flash+ring)*e));",
 "wing-flap":"float beat=smoothstep(.10,.47,q),fade=1.-smoothstep(.46,.64,q);float z=0.,rim=0.,wake=0.;for(int j=0;j<2;j++){float farScale=j==0?1.:.77;vec2 root=vec2(-.37+.13*float(j),.09+.07*float(j));float ang=mix(1.26,-.87,beat)+.20*float(j);vec2 d=dir2(ang),n=vec2(-d.y,d.x);for(int i=0;i<9;i++){float k=float(i)/8.;vec2 start=root+d*(.12+.23*k);vec2 end=root+d*(.65-.23*k)-n*(.05+.34*k);vec2 axis=end-start;float len=max(length(axis),.001);vec2 a0=axis/len,b0=vec2(-a0.y,a0.x);vec2 v=p-start;float u=dot(v,a0)/len,a=sat(u);float dist=abs(dot(v,b0)+.035*sin(3.14159*a));float w=(.012+.069*pow(max(.001,sin(3.14159*a)),.72))*(1.-.35*k)*farScale;float m=step(0.,u)*step(u,1.)*fade;z=max(z,(1.-smoothstep(w*.72,w,dist))*m*farScale);rim=max(rim,(1.-smoothstep(.003,.014,abs(dist-w*.76)))*m*farScale);}vec2 v=p-root;float r=length(v),a=atan(v.y,v.x);float m=step(ang,a)*step(a,ang+.8)*fade;wake=max(wake,(1.-smoothstep(.025,.11,abs(r-.60)))*m*.65);}float gust=smoothstep(.43,.53,q)*(1.-smoothstep(.83,1.,q));float h=smoothstep(.44,.88,q);vec2 v=p-vec2(mix(.02,.70,h),-.19);float wind=0.,front=0.;for(int i=0;i<11;i++){float k=float(i)-5.;float len=.32+.39*hash(vec2(float(i),13.));float u=sat(-v.x/len);float y=k*(.043+.021*u)+.038*sin(u*6.+k*.8);float w=.008+.015*sin(3.14159*u);float m=step(-len,v.x)*step(v.x,0.)*gust;wind=max(wind,(1.-smoothstep(w*.30,w,abs(v.y-y)))*m*sin(3.14159*u));}float rr=length(v/vec2(.48,1.));front=(1.-smoothstep(.014,.056,abs(rr-.27)))*smoothstep(-.08,.035,v.x)*gust;float pressure=(1.-smoothstep(.045,.16,abs(rr-.27)))*smoothstep(-.10,.04,v.x)*gust*.36;float dust=(1.-smoothstep(.035,.15,abs(v.y+.15)))*step(-.63,v.x)*step(v.x,.12)*fb(v*24.+h)*gust*.36;return vec4(mix(uColor,vec3(1.),sat(rim+wind+front)),sat((z+rim*.5+wake+wind+front+pressure+dust)*e));"
});
Object.assign(bodies,{"tentacle-thrust":"vec4 v=vec4(0.);for(int k=0;k<1;k++){float j=float(k),f=sat((q-j*.025)/.94);float g=smoothstep(0.,.40,f)*(1.-smoothstep(.78,1.,f));if(g>.005){vec2 root=vec2(-.78,(j-0.0)*.11);vec2 tip=vec2(.66,0.);float best=10.,along=0.,signedD=0.;vec2 a=root;for(int n=0;n<32;n++){float u=float(n)/32.,w=min(g,float(n+1)/32.);if(w>u){vec2 b=mix(root,tip,w)+vec2(.035*sin(w*8.+j),.19*sin(w*6.-f*9.+j*2.))*sin(3.14159*w);vec2 d=b-a;float h=sat(dot(p-a,d)/max(dot(d,d),.000001));vec2 off=p-a-d*h;float dist=length(off);if(dist<best){best=dist;along=mix(u,w,h);signedD=dot(off,vec2(-d.y,d.x))/max(length(d),.0001);}a=b;}}float width=.095*pow(max(.015,1.-along),.65);float m=1.-smoothstep(width*.85,width,best);float light=1.-smoothstep(.0,.85,abs(signedD/max(width,.001)-.32));float cup=(1.-smoothstep(.22,.42,abs(fract(along*19.)-.5)))*(1.-smoothstep(.15,.40,abs(signedD/max(width,.001)+.48)));vec3 col=mix(uColor*.30,uColor*.85+vec3(.12),light);col=mix(col,vec3(.88,.63,.75),cup*.65);v=over(v,vec4(col,m*e));}}return v;","tentacle-slam":"vec4 v=vec4(0.);for(int k=0;k<1;k++){float j=float(k),f=sat((q-j*.025)/.94);float g=smoothstep(0.,.40,f)*(1.-smoothstep(.78,1.,f));if(g>.005){vec2 root=vec2(-.78,(j-0.0)*.11);vec2 tip=vec2(.60,mix(.65,-.25,smoothstep(.25,.63,f)));float best=10.,along=0.,signedD=0.;vec2 a=root;for(int n=0;n<32;n++){float u=float(n)/32.,w=min(g,float(n+1)/32.);if(w>u){vec2 b=mix(root,tip,w)+vec2(.035*sin(w*8.+j),.19*sin(w*6.-f*9.+j*2.))*sin(3.14159*w);vec2 d=b-a;float h=sat(dot(p-a,d)/max(dot(d,d),.000001));vec2 off=p-a-d*h;float dist=length(off);if(dist<best){best=dist;along=mix(u,w,h);signedD=dot(off,vec2(-d.y,d.x))/max(length(d),.0001);}a=b;}}float width=.095*pow(max(.015,1.-along),.65);float m=1.-smoothstep(width*.85,width,best);float light=1.-smoothstep(.0,.85,abs(signedD/max(width,.001)-.32));float cup=(1.-smoothstep(.22,.42,abs(fract(along*19.)-.5)))*(1.-smoothstep(.15,.40,abs(signedD/max(width,.001)+.48)));vec3 col=mix(uColor*.30,uColor*.85+vec3(.12),light);col=mix(col,vec3(.88,.63,.75),cup*.65);v=over(v,vec4(col,m*e));}}return v;","tentacle-sweep":"vec4 v=vec4(0.);for(int k=0;k<1;k++){float j=float(k),f=sat((q-j*.025)/.94);float g=smoothstep(0.,.40,f)*(1.-smoothstep(.78,1.,f));if(g>.005){vec2 root=vec2(-.78,(j-0.0)*.11);vec2 tip=vec2(.62,.48*cos(f*3.14159));float best=10.,along=0.,signedD=0.;vec2 a=root;for(int n=0;n<32;n++){float u=float(n)/32.,w=min(g,float(n+1)/32.);if(w>u){vec2 b=mix(root,tip,w)+vec2(.035*sin(w*8.+j),.19*sin(w*6.-f*9.+j*2.))*sin(3.14159*w);vec2 d=b-a;float h=sat(dot(p-a,d)/max(dot(d,d),.000001));vec2 off=p-a-d*h;float dist=length(off);if(dist<best){best=dist;along=mix(u,w,h);signedD=dot(off,vec2(-d.y,d.x))/max(length(d),.0001);}a=b;}}float width=.095*pow(max(.015,1.-along),.65);float m=1.-smoothstep(width*.85,width,best);float light=1.-smoothstep(.0,.85,abs(signedD/max(width,.001)-.32));float cup=(1.-smoothstep(.22,.42,abs(fract(along*19.)-.5)))*(1.-smoothstep(.15,.40,abs(signedD/max(width,.001)+.48)));vec3 col=mix(uColor*.30,uColor*.85+vec3(.12),light);col=mix(col,vec3(.88,.63,.75),cup*.65);v=over(v,vec4(col,m*e));}}return v;","tentacle-bind":"vec4 v=vec4(0.);for(int k=0;k<3;k++){float j=float(k),f=sat((q-j*.025)/.94);float g=smoothstep(0.,.40,f)*(1.-smoothstep(.78,1.,f));if(g>.005){vec2 root=vec2(-.78,(j-1.0)*.11);vec2 tip=vec2(.53+.15*cos(j*2.1+f*5.),.32*sin(j*2.1+f*5.));float best=10.,along=0.,signedD=0.;vec2 a=root;for(int n=0;n<32;n++){float u=float(n)/32.,w=min(g,float(n+1)/32.);if(w>u){vec2 b=mix(root,tip,w)+vec2(.15*sin(w*12.+j*2.),.23*sin(w*12.+j*2.))*sin(3.14159*w);vec2 d=b-a;float h=sat(dot(p-a,d)/max(dot(d,d),.000001));vec2 off=p-a-d*h;float dist=length(off);if(dist<best){best=dist;along=mix(u,w,h);signedD=dot(off,vec2(-d.y,d.x))/max(length(d),.0001);}a=b;}}float width=.095*pow(max(.015,1.-along),.65);float m=1.-smoothstep(width*.85,width,best);float light=1.-smoothstep(.0,.85,abs(signedD/max(width,.001)-.32));float cup=(1.-smoothstep(.22,.42,abs(fract(along*19.)-.5)))*(1.-smoothstep(.15,.40,abs(signedD/max(width,.001)+.48)));vec3 col=mix(uColor*.30,uColor*.85+vec3(.12),light);col=mix(col,vec3(.88,.63,.75),cup*.65);v=over(v,vec4(col,m*e));}}return v;","tentacle-flurry":"vec4 v=vec4(0.);for(int k=0;k<4;k++){float j=float(k),f=sat((q-j*.10)/.60);float g=smoothstep(0.,.40,f)*(1.-smoothstep(.78,1.,f));if(g>.005){vec2 root=vec2(-.78,(j-1.5)*.11);vec2 tip=vec2(.64,.20*sin(j*2.4));float best=10.,along=0.,signedD=0.;vec2 a=root;for(int n=0;n<32;n++){float u=float(n)/32.,w=min(g,float(n+1)/32.);if(w>u){vec2 b=mix(root,tip,w)+vec2(.035*sin(w*8.+j),.19*sin(w*6.-f*9.+j*2.))*sin(3.14159*w);vec2 d=b-a;float h=sat(dot(p-a,d)/max(dot(d,d),.000001));vec2 off=p-a-d*h;float dist=length(off);if(dist<best){best=dist;along=mix(u,w,h);signedD=dot(off,vec2(-d.y,d.x))/max(length(d),.0001);}a=b;}}float width=.095*pow(max(.015,1.-along),.65);float m=1.-smoothstep(width*.85,width,best);float light=1.-smoothstep(.0,.85,abs(signedD/max(width,.001)-.32));float cup=(1.-smoothstep(.22,.42,abs(fract(along*19.)-.5)))*(1.-smoothstep(.15,.40,abs(signedD/max(width,.001)+.48)));vec3 col=mix(uColor*.30,uColor*.85+vec3(.12),light);col=mix(col,vec3(.88,.63,.75),cup*.65);v=over(v,vec4(col,m*e));}}return v;","tentacle-field":"vec4 v=vec4(0.);for(int k=0;k<5;k++){float j=float(k),f=sat((q-j*.025)/.94);float g=smoothstep(0.,.40,f)*(1.-smoothstep(.78,1.,f));if(g>.005){vec2 root=vec2(.13+j*.15,-.62);vec2 tip=vec2(.22+j*.14,.30+.16*sin(j*2.1));float best=10.,along=0.,signedD=0.;vec2 a=root;for(int n=0;n<32;n++){float u=float(n)/32.,w=min(g,float(n+1)/32.);if(w>u){vec2 b=mix(root,tip,w)+vec2(.035*sin(w*8.+j),.19*sin(w*6.-f*9.+j*2.))*sin(3.14159*w);vec2 d=b-a;float h=sat(dot(p-a,d)/max(dot(d,d),.000001));vec2 off=p-a-d*h;float dist=length(off);if(dist<best){best=dist;along=mix(u,w,h);signedD=dot(off,vec2(-d.y,d.x))/max(length(d),.0001);}a=b;}}float width=.095*pow(max(.015,1.-along),.65);float m=1.-smoothstep(width*.85,width,best);float light=1.-smoothstep(.0,.85,abs(signedD/max(width,.001)-.32));float cup=(1.-smoothstep(.22,.42,abs(fract(along*19.)-.5)))*(1.-smoothstep(.15,.40,abs(signedD/max(width,.001)+.48)));vec3 col=mix(uColor*.30,uColor*.85+vec3(.12),light);col=mix(col,vec3(.88,.63,.75),cup*.65);v=over(v,vec4(col,m*e));}}return v;"});
Object.assign(bodies,{"slime-tentacle-thrust":"vec4 v=vec4(0.);for(int k=0;k<1;k++){float j=float(k),f=sat((q-j*.025)/.94);float g=smoothstep(0.,.40,f)*(1.-smoothstep(.78,1.,f));if(g>.005){vec2 root=vec2(-.78,(j-0.0)*.11);vec2 tip=vec2(.66,0.);float best=10.,along=0.,signedD=0.;vec2 a=root;for(int n=0;n<32;n++){float u=float(n)/32.,w=min(g,float(n+1)/32.);if(w>u){vec2 b=mix(root,tip,w)+vec2(.035*sin(w*8.+j),.19*sin(w*6.-f*9.+j*2.))*sin(3.14159*w);vec2 d=b-a;float h=sat(dot(p-a,d)/max(dot(d,d),.000001));vec2 off=p-a-d*h;float dist=length(off);if(dist<best){best=dist;along=mix(u,w,h);signedD=dot(off,vec2(-d.y,d.x))/max(length(d),.0001);}a=b;}}float width=(.105+.025*sin(along*10.-f*12.))*mix(1.,.42,along)*(1.+.22*sin(f*6.283));float m=1.-smoothstep(width*.88,width,best);float crossD=signedD/max(width,.001);float rim=smoothstep(.55,.92,best/max(width,.001));float shine=exp(-pow((crossD-.38)*6.,2.));float inner=exp(-pow(crossD*2.4,2.));vec3 col=mix(uColor*.58,uColor*.65+vec3(.22,.34,.32),inner);col=mix(col,uColor*.42,rim*.55);col=mix(col,vec3(.88,1.,.96),shine*.72);v=over(v,vec4(col,m*e*(.48+.26*rim+.22*shine)));}}return v;","slime-tentacle-slam":"vec4 v=vec4(0.);for(int k=0;k<1;k++){float j=float(k),f=sat((q-j*.025)/.94);float g=smoothstep(0.,.40,f)*(1.-smoothstep(.78,1.,f));if(g>.005){vec2 root=vec2(-.78,(j-0.0)*.11);vec2 tip=vec2(.60,mix(.65,-.25,smoothstep(.25,.63,f)));float best=10.,along=0.,signedD=0.;vec2 a=root;for(int n=0;n<32;n++){float u=float(n)/32.,w=min(g,float(n+1)/32.);if(w>u){vec2 b=mix(root,tip,w)+vec2(.035*sin(w*8.+j),.19*sin(w*6.-f*9.+j*2.))*sin(3.14159*w);vec2 d=b-a;float h=sat(dot(p-a,d)/max(dot(d,d),.000001));vec2 off=p-a-d*h;float dist=length(off);if(dist<best){best=dist;along=mix(u,w,h);signedD=dot(off,vec2(-d.y,d.x))/max(length(d),.0001);}a=b;}}float width=(.105+.025*sin(along*10.-f*12.))*mix(1.,.42,along)*(1.+.22*sin(f*6.283));float m=1.-smoothstep(width*.88,width,best);float crossD=signedD/max(width,.001);float rim=smoothstep(.55,.92,best/max(width,.001));float shine=exp(-pow((crossD-.38)*6.,2.));float inner=exp(-pow(crossD*2.4,2.));vec3 col=mix(uColor*.58,uColor*.65+vec3(.22,.34,.32),inner);col=mix(col,uColor*.42,rim*.55);col=mix(col,vec3(.88,1.,.96),shine*.72);v=over(v,vec4(col,m*e*(.48+.26*rim+.22*shine)));}}return v;","slime-tentacle-sweep":"vec4 v=vec4(0.);for(int k=0;k<1;k++){float j=float(k),f=sat((q-j*.025)/.94);float g=smoothstep(0.,.40,f)*(1.-smoothstep(.78,1.,f));if(g>.005){vec2 root=vec2(-.78,(j-0.0)*.11);vec2 tip=vec2(.62,.48*cos(f*3.14159));float best=10.,along=0.,signedD=0.;vec2 a=root;for(int n=0;n<32;n++){float u=float(n)/32.,w=min(g,float(n+1)/32.);if(w>u){vec2 b=mix(root,tip,w)+vec2(.035*sin(w*8.+j),.19*sin(w*6.-f*9.+j*2.))*sin(3.14159*w);vec2 d=b-a;float h=sat(dot(p-a,d)/max(dot(d,d),.000001));vec2 off=p-a-d*h;float dist=length(off);if(dist<best){best=dist;along=mix(u,w,h);signedD=dot(off,vec2(-d.y,d.x))/max(length(d),.0001);}a=b;}}float width=(.105+.025*sin(along*10.-f*12.))*mix(1.,.42,along)*(1.+.22*sin(f*6.283));float m=1.-smoothstep(width*.88,width,best);float crossD=signedD/max(width,.001);float rim=smoothstep(.55,.92,best/max(width,.001));float shine=exp(-pow((crossD-.38)*6.,2.));float inner=exp(-pow(crossD*2.4,2.));vec3 col=mix(uColor*.58,uColor*.65+vec3(.22,.34,.32),inner);col=mix(col,uColor*.42,rim*.55);col=mix(col,vec3(.88,1.,.96),shine*.72);v=over(v,vec4(col,m*e*(.48+.26*rim+.22*shine)));}}return v;","slime-tentacle-bind":"vec4 v=vec4(0.);for(int k=0;k<3;k++){float j=float(k),f=sat((q-j*.025)/.94);float g=smoothstep(0.,.40,f)*(1.-smoothstep(.78,1.,f));if(g>.005){vec2 root=vec2(-.78,(j-1.0)*.11);vec2 tip=vec2(.53+.15*cos(j*2.1+f*5.),.32*sin(j*2.1+f*5.));float best=10.,along=0.,signedD=0.;vec2 a=root;for(int n=0;n<32;n++){float u=float(n)/32.,w=min(g,float(n+1)/32.);if(w>u){vec2 b=mix(root,tip,w)+vec2(.15*sin(w*12.+j*2.),.23*sin(w*12.+j*2.))*sin(3.14159*w);vec2 d=b-a;float h=sat(dot(p-a,d)/max(dot(d,d),.000001));vec2 off=p-a-d*h;float dist=length(off);if(dist<best){best=dist;along=mix(u,w,h);signedD=dot(off,vec2(-d.y,d.x))/max(length(d),.0001);}a=b;}}float width=(.105+.025*sin(along*10.-f*12.))*mix(1.,.42,along)*(1.+.22*sin(f*6.283));float m=1.-smoothstep(width*.88,width,best);float crossD=signedD/max(width,.001);float rim=smoothstep(.55,.92,best/max(width,.001));float shine=exp(-pow((crossD-.38)*6.,2.));float inner=exp(-pow(crossD*2.4,2.));vec3 col=mix(uColor*.58,uColor*.65+vec3(.22,.34,.32),inner);col=mix(col,uColor*.42,rim*.55);col=mix(col,vec3(.88,1.,.96),shine*.72);v=over(v,vec4(col,m*e*(.48+.26*rim+.22*shine)));}}return v;","slime-tentacle-flurry":"vec4 v=vec4(0.);for(int k=0;k<4;k++){float j=float(k),f=sat((q-j*.10)/.60);float g=smoothstep(0.,.40,f)*(1.-smoothstep(.78,1.,f));if(g>.005){vec2 root=vec2(-.78,(j-1.5)*.11);vec2 tip=vec2(.64,.20*sin(j*2.4));float best=10.,along=0.,signedD=0.;vec2 a=root;for(int n=0;n<32;n++){float u=float(n)/32.,w=min(g,float(n+1)/32.);if(w>u){vec2 b=mix(root,tip,w)+vec2(.035*sin(w*8.+j),.19*sin(w*6.-f*9.+j*2.))*sin(3.14159*w);vec2 d=b-a;float h=sat(dot(p-a,d)/max(dot(d,d),.000001));vec2 off=p-a-d*h;float dist=length(off);if(dist<best){best=dist;along=mix(u,w,h);signedD=dot(off,vec2(-d.y,d.x))/max(length(d),.0001);}a=b;}}float width=(.105+.025*sin(along*10.-f*12.))*mix(1.,.42,along)*(1.+.22*sin(f*6.283));float m=1.-smoothstep(width*.88,width,best);float crossD=signedD/max(width,.001);float rim=smoothstep(.55,.92,best/max(width,.001));float shine=exp(-pow((crossD-.38)*6.,2.));float inner=exp(-pow(crossD*2.4,2.));vec3 col=mix(uColor*.58,uColor*.65+vec3(.22,.34,.32),inner);col=mix(col,uColor*.42,rim*.55);col=mix(col,vec3(.88,1.,.96),shine*.72);v=over(v,vec4(col,m*e*(.48+.26*rim+.22*shine)));}}return v;","slime-tentacle-field":"vec4 v=vec4(0.);for(int k=0;k<5;k++){float j=float(k),f=sat((q-j*.025)/.94);float g=smoothstep(0.,.40,f)*(1.-smoothstep(.78,1.,f));if(g>.005){vec2 root=vec2(.13+j*.15,-.62);vec2 tip=vec2(.22+j*.14,.30+.16*sin(j*2.1));float best=10.,along=0.,signedD=0.;vec2 a=root;for(int n=0;n<32;n++){float u=float(n)/32.,w=min(g,float(n+1)/32.);if(w>u){vec2 b=mix(root,tip,w)+vec2(.035*sin(w*8.+j),.19*sin(w*6.-f*9.+j*2.))*sin(3.14159*w);vec2 d=b-a;float h=sat(dot(p-a,d)/max(dot(d,d),.000001));vec2 off=p-a-d*h;float dist=length(off);if(dist<best){best=dist;along=mix(u,w,h);signedD=dot(off,vec2(-d.y,d.x))/max(length(d),.0001);}a=b;}}float width=(.105+.025*sin(along*10.-f*12.))*mix(1.,.42,along)*(1.+.22*sin(f*6.283));float m=1.-smoothstep(width*.88,width,best);float crossD=signedD/max(width,.001);float rim=smoothstep(.55,.92,best/max(width,.001));float shine=exp(-pow((crossD-.38)*6.,2.));float inner=exp(-pow(crossD*2.4,2.));vec3 col=mix(uColor*.58,uColor*.65+vec3(.22,.34,.32),inner);col=mix(col,uColor*.42,rim*.55);col=mix(col,vec3(.88,1.,.96),shine*.72);v=over(v,vec4(col,m*e*(.48+.26*rim+.22*shine)));}}return v;"});
const revisedCreatureIds=new Set(["slime-tentacle-thrust","slime-tentacle-slam","slime-tentacle-sweep","slime-tentacle-bind","slime-tentacle-flurry","slime-tentacle-field","tentacle-thrust","tentacle-slam","tentacle-sweep","tentacle-bind","tentacle-flurry","tentacle-field","claw","fang","tail","tail-sweep","charge","wing","wing-flap","claw-heavy","claw-combo"]);

const contactSpecs={
"dash-slash-flash":[0.6,.88,0],"dash-slash-spiral":[0.7,.88,0],"dash-thrust-flash":[0.58,.94,0],"dash-thrust-spiral":[0.7,.94,0],"dash-blunt-flash":[0.59,.83,0],"dash-blunt-spiral":[0.7,.83,0],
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
 claw:[.66,.52,-.37],fang:[.57,.42,0],"fang-single-bite":[.57,.42,0],"fang-single-side":[.57,.42,0],"fang-side-interlock":[.57,.42,0],charge:[.58,.60,0],"tail-sweep":[.66,.60,-.22],"tail-low-sweep":[.67,.62,-.25],"wing-sweep":[.64,.62,0],"wing-flap":[.78,.65,-.19],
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
function meleeBasePlacement(a,count,i,scale){
 const m=meleeBase[a.id];if(!m)return null;
 const [approach,cx,cy]=m.contact,[dx,dy,da]=impactPatterns[count][i];
 if(a.category==="斬撃"){
  const dash=a.id.startsWith("dash-"),pattern=dash?dashDepthPatterns[count][i]:null;
  const brush=brushTransform(a.id,i);
  const rotation=pattern?pattern[0]:a.id==="cross"?(i===0?-24:24):brush?brush.rotation+da*.55:da*.55;
  const actualScale=scale*(pattern?pattern[1]:1),rad=rotation*Math.PI/180,hitY=brush?.flipY?-cy:cy;
  // Keep the transform at the unit center; the flash alone begins behind the unit.
  const origin=a.id==="dash-slash-flash"?-.45:0;
  return {rotation,scale:actualScale,opacity:pattern?pattern[2]:1,x:0,y:0,originX:origin*actualScale*Math.cos(rad),originY:origin*actualScale*Math.sin(rad),targetX:actualScale*(cx*Math.cos(rad)-hitY*Math.sin(rad)),targetY:actualScale*(cx*Math.sin(rad)+hitY*Math.cos(rad)),approach,...(brush?.flipY?{flipY:true}:{})};
 }
 if(a.category==="刺突"||a.id.startsWith("dash-blunt-")||a.id==="charge"||a.id==="charge-heavy"){
  const pattern=a.id.startsWith("dash-")?dashDepthPatterns[count][i]:null;
  const rotation=pattern?pattern[0]:da*.55,actualScale=scale*(pattern?pattern[1]:1),rad=rotation*Math.PI/180;
  const x=0,y=pattern?0:dy*.35;
  return {rotation,scale:actualScale,opacity:pattern?pattern[2]:1,x,y,originX:x+actualScale*(m.origin*Math.cos(rad)-(m.originY??0)*Math.sin(rad)),originY:y+actualScale*(m.origin*Math.sin(rad)+(m.originY??0)*Math.cos(rad)),targetX:x+actualScale*(cx*Math.cos(rad)-cy*Math.sin(rad)),targetY:y+actualScale*(cx*Math.sin(rad)+cy*Math.cos(rad)),approach};
 }
 const rotation=da*.55,rad=rotation*Math.PI/180;
 const x=dx*.35+(a.id==="blunt"?.10*scale:0),y=dy*.35;
 return {rotation,scale,x,y,targetX:x+scale*(cx*Math.cos(rad)-cy*Math.sin(rad)),targetY:y+scale*(cx*Math.sin(rad)+cy*Math.cos(rad)),approach};
}
function comboPlacement(a,count,i,scale){
 const melee=meleeBasePlacement(a,count,i,scale);if(melee)return melee;
 if(a.id.startsWith("dash-"))return dashPlacement(a,count,i,scale);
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

// Six dash trials V4: left-origin and near-right-edge stroke; contact matches each shape.
Object.assign(bodies,{"dash-slash-flash":"float travel=smoothstep(.08,0.60,q);\nfloat head=mix(-.90,.88,travel);\nvec2 v=p-vec2(head,0.);\nv.y/=1.28;\nfloat d=-v.x,tail=smoothstep(0.,.20,travel);\nfloat lengthTrail=1.66*tail;\nlengthTrail=min(lengthTrail,max(.02,head+.90));\nfloat mask=smoothstep(-.045,.015,d)*(1.-smoothstep(max(.02,lengthTrail-.17),max(.03,lengthTrail),d));\nfloat u=sat(d/max(.04,lengthTrail));\nfloat speed=smoothstep(.06,.20,q)*(1.-smoothstep(0.60,0.78,q));\nfloat trail=0.,hot=0.,front=0.;\nfloat yy=.15-.28*u;\nfloat width=.012+.075*sin(3.14159265*u);\ntrail=(1.-smoothstep(.004,width,abs(v.y-yy)))*mask;\nhot=(1.-smoothstep(.003,.013,abs(v.y-yy)))*mask;\nfront=(1.-smoothstep(.008,.038,seg(v,vec2(-.12,-.22),vec2(.025,.18))))*(1.-smoothstep(.15,.25,length(v)));\nfloat streak=0.;for(int j=0;j<5;j++){float k=float(j)-2.;float yy=k*.095;float wave=abs(v.y-yy);streak=max(streak,(1.-smoothstep(.003,.010,wave))*mask*(.35+.65*hash(vec2(float(j),5.))));}\nfloat alpha=sat((trail*.86+hot*.55+front+streak*.30)*speed);\n\nreturn vec4(mix(uColor,vec3(1.,.98,.94),sat(hot+front*.7)),sat(alpha*e*(1.-smoothstep(.965,.995,p.x))));","dash-slash-spiral":"float travel=smoothstep(.08,0.70,q);\nfloat head=mix(-.90,.88,travel);\nvec2 v=p-vec2(head,0.);\nv.y/=1.28;\nfloat d=-v.x,tail=smoothstep(0.,.20,travel);\nfloat lengthTrail=1.66*tail;\nlengthTrail=min(lengthTrail,max(.02,head+.90));\nfloat mask=smoothstep(-.045,.015,d)*(1.-smoothstep(max(.02,lengthTrail-.17),max(.03,lengthTrail),d));\nfloat u=sat(d/max(.04,lengthTrail));\nfloat speed=smoothstep(.06,.20,q)*(1.-smoothstep(0.70,0.88,q));\nfloat trail=0.,hot=0.,front=0.;\n// Project a rotating curved ribbon around the travel axis. Near/far halves have distinct shading and width.\nfloat radius=.105+.18*sin(u*1.57);\nfloat phase=d*23.-q*TAU*2.7;\nfloat farBand=0.,nearBand=0.;\nfor(int j=0;j<2;j++){\n float a=phase+float(j)*3.14159265;\n float depth=.5+.5*cos(a);\n float yy=radius*sin(a);\n float width=(.038+.063*u)*(.65+.35*depth);\n float edge=abs(v.y-yy);\n float band=(1.-smoothstep(width*.35,width,edge))*mask;\n farBand=max(farBand,band*(1.-depth));\n nearBand=max(nearBand,band*depth);\n hot=max(hot,(1.-smoothstep(.004,.017,abs(edge-width*.55)))*mask*(.28+.72*depth));\n}\ntrail=sat(farBand*.48+nearBand);\nfloat fy=abs(v.y);\nfront=(1.-smoothstep(.008,.042,abs(v.x-(.045-1.8*fy*fy))))*(1.-smoothstep(.15,.25,fy));\nfloat streak=0.;for(int j=0;j<5;j++){float k=float(j)-2.;float yy=k*.095;float wave=abs(v.y-yy);streak=max(streak,(1.-smoothstep(.003,.010,wave))*mask*(.35+.65*hash(vec2(float(j),5.))));}\nfloat alpha=sat((trail*.86+hot*.55+front+streak*.30)*speed);\n\nreturn vec4(mix(uColor,vec3(1.,.98,.94),sat(hot+front*.7)),sat(alpha*e*(1.-smoothstep(.965,.995,p.x))));","dash-thrust-flash":"float travel=smoothstep(.08,0.58,q);\nfloat head=mix(-.90,.94,travel);\nvec2 v=p-vec2(head,0.);\nv.y/=1.38;\nfloat d=-v.x,tail=smoothstep(0.,.20,travel);\nfloat lengthTrail=1.77*tail;\nlengthTrail=min(lengthTrail,max(.02,head+.90));\nfloat mask=smoothstep(-.045,.015,d)*(1.-smoothstep(max(.02,lengthTrail-.17),max(.03,lengthTrail),d));\nfloat u=sat(d/max(.04,lengthTrail));\nfloat speed=smoothstep(.06,.20,q)*(1.-smoothstep(0.58,0.76,q));\nfloat trail=0.,hot=0.,front=0.;\nfloat w=.012+.27*pow(u,.85);\ntrail=(1.-smoothstep(w*.18,w,abs(v.y)))*mask;\nhot=(1.-smoothstep(.003,.018+.035*u,abs(v.y)))*mask;\nfront=(1.-smoothstep(.005,.024,length(v/vec2(2.2,1.))));\nfloat streak=0.;for(int j=0;j<5;j++){float k=float(j)-2.;float yy=k*.075*pow(u,.85);float wave=abs(v.y-yy);streak=max(streak,(1.-smoothstep(.003,.010,wave))*mask*(.35+.65*hash(vec2(float(j),5.))));}\nfloat alpha=sat((trail*.86+hot*.55+front+streak*.30)*speed);\n\nreturn vec4(mix(uColor,vec3(1.,.98,.94),sat(hot+front*.7)),sat(alpha*e*(1.-smoothstep(.965,.995,p.x))));","dash-thrust-spiral":"float travel=smoothstep(.08,0.70,q);\nfloat head=mix(-.90,.94,travel);\nvec2 v=p-vec2(head,0.);\nv.y/=1.38;\nfloat d=-v.x,tail=smoothstep(0.,.20,travel);\nfloat lengthTrail=1.77*tail;\nlengthTrail=min(lengthTrail,max(.02,head+.90));\nfloat mask=smoothstep(-.045,.015,d)*(1.-smoothstep(max(.02,lengthTrail-.17),max(.03,lengthTrail),d));\nfloat u=sat(d/max(.04,lengthTrail));\nfloat speed=smoothstep(.06,.20,q)*(1.-smoothstep(0.70,0.88,q));\nfloat trail=0.,hot=0.,front=0.;\n// Project a rotating curved ribbon around the travel axis. Near/far halves have distinct shading and width.\nfloat radius=.025+.285*pow(u,.78);\nfloat phase=d*23.-q*TAU*2.7;\nfloat farBand=0.,nearBand=0.;\nfor(int j=0;j<2;j++){\n float a=phase+float(j)*3.14159265;\n float depth=.5+.5*cos(a);\n float yy=radius*sin(a);\n float width=(.024+.062*u)*(.65+.35*depth);\n float edge=abs(v.y-yy);\n float band=(1.-smoothstep(width*.35,width,edge))*mask;\n farBand=max(farBand,band*(1.-depth));\n nearBand=max(nearBand,band*depth);\n hot=max(hot,(1.-smoothstep(.004,.017,abs(edge-width*.55)))*mask*(.28+.72*depth));\n}\ntrail=sat(farBand*.48+nearBand);\nfloat cone=(1.-smoothstep(radius*.22,radius,abs(v.y)))*mask;\ntrail=max(trail,cone*.42);\nhot=max(hot,(1.-smoothstep(.008,.025+.025*u,abs(v.y)))*mask);\nfront=(1.-smoothstep(.004,.021,length(v/vec2(1.8,1.))));\nfloat streak=0.;for(int j=0;j<5;j++){float k=float(j)-2.;float yy=k*.075*pow(u,.85);float wave=abs(v.y-yy);streak=max(streak,(1.-smoothstep(.003,.010,wave))*mask*(.35+.65*hash(vec2(float(j),5.))));}\nfloat alpha=sat((trail*.86+hot*.55+front+streak*.30)*speed);\n\nreturn vec4(mix(uColor,vec3(1.,.98,.94),sat(hot+front*.7)),sat(alpha*e*(1.-smoothstep(.965,.995,p.x))));","dash-blunt-flash":"float travel=smoothstep(.08,0.59,q);\nfloat head=mix(-.90,.83,travel);\nvec2 v=p-vec2(head,0.);\nv.y/=1.28;\nfloat d=-v.x,tail=smoothstep(0.,.20,travel);\nfloat lengthTrail=1.66*tail;\nlengthTrail=min(lengthTrail,max(.02,head+.90));\nfloat mask=smoothstep(-.045,.015,d)*(1.-smoothstep(max(.02,lengthTrail-.17),max(.03,lengthTrail),d));\nfloat u=sat(d/max(.04,lengthTrail));\nfloat speed=smoothstep(.06,.20,q)*(1.-smoothstep(0.59,0.77,q));\nfloat trail=0.,hot=0.,front=0.;\nfloat fy=abs(v.y),bow=.065-1.7*fy*fy;\nfront=(1.-smoothstep(.013,.072,abs(v.x-bow)))*(1.-smoothstep(.18,.29,fy));\ntrail=(1.-smoothstep(.035,.22*(1.-.4*u),fy))*mask*.62;\nhot=(1.-smoothstep(.006,.025,abs(v.x-bow)))*(1.-smoothstep(.18,.28,fy));\nfloat streak=0.;for(int j=0;j<5;j++){float k=float(j)-2.;float yy=k*.095;float wave=abs(v.y-yy);streak=max(streak,(1.-smoothstep(.003,.010,wave))*mask*(.35+.65*hash(vec2(float(j),5.))));}\nfloat alpha=sat((trail*.86+hot*.55+front+streak*.30)*speed);\nfloat h=sat((q-0.59)/(1.-0.59));float impact=step(0.59,q)*(1.-smoothstep(.12,.80,h))*smoothstep(0.,.08,h);vec2 w=p-vec2(.83,0.);float rr2=length(w/vec2(.58,1.));float wave2=(1.-smoothstep(.010,.041,abs(rr2-(.04+.27*h))))*impact;float spark=0.;for(int j=0;j<9;j++){float a=float(j)*TAU/9.;vec2 ray=dir2(a);vec2 c=ray*(.05+.22*h);spark=max(spark,(1.-smoothstep(.004,.014,seg(w,c-ray*.055,c)))*impact);}alpha=sat(alpha+wave2*.8+spark*.65);hot=sat(hot+wave2+spark*.6);\nreturn vec4(mix(uColor,vec3(1.,.98,.94),sat(hot+front*.7)),sat(alpha*e*(1.-smoothstep(.965,.995,p.x))));","dash-blunt-spiral":"float travel=smoothstep(.08,0.70,q);\nfloat head=mix(-.90,.83,travel);\nvec2 v=p-vec2(head,0.);\nv.y/=1.28;\nfloat d=-v.x,tail=smoothstep(0.,.20,travel);\nfloat lengthTrail=1.66*tail;\nlengthTrail=min(lengthTrail,max(.02,head+.90));\nfloat mask=smoothstep(-.045,.015,d)*(1.-smoothstep(max(.02,lengthTrail-.17),max(.03,lengthTrail),d));\nfloat u=sat(d/max(.04,lengthTrail));\nfloat speed=smoothstep(.06,.20,q)*(1.-smoothstep(0.70,0.88,q));\nfloat trail=0.,hot=0.,front=0.;\n// Project a rotating curved ribbon around the travel axis. Near/far halves have distinct shading and width.\nfloat radius=.16+.13*sin(u*1.57);\nfloat phase=d*23.-q*TAU*2.7;\nfloat farBand=0.,nearBand=0.;\nfor(int j=0;j<2;j++){\n float a=phase+float(j)*3.14159265;\n float depth=.5+.5*cos(a);\n float yy=radius*sin(a);\n float width=(.055+.055*u)*(.65+.35*depth);\n float edge=abs(v.y-yy);\n float band=(1.-smoothstep(width*.35,width,edge))*mask;\n farBand=max(farBand,band*(1.-depth));\n nearBand=max(nearBand,band*depth);\n hot=max(hot,(1.-smoothstep(.004,.017,abs(edge-width*.55)))*mask*(.28+.72*depth));\n}\ntrail=sat(farBand*.48+nearBand);\nfloat rr=length(v/vec2(.55,1.));\nfront=(1.-smoothstep(.012,.060,abs(rr-.21)))*smoothstep(-.07,.02,v.x);\ntrail=max(trail,(1.-smoothstep(.04,.23,abs(v.y)))*mask*.40);\nfloat streak=0.;for(int j=0;j<5;j++){float k=float(j)-2.;float yy=k*.095;float wave=abs(v.y-yy);streak=max(streak,(1.-smoothstep(.003,.010,wave))*mask*(.35+.65*hash(vec2(float(j),5.))));}\nfloat alpha=sat((trail*.86+hot*.55+front+streak*.30)*speed);\nfloat h=sat((q-0.70)/(1.-0.70));float impact=step(0.70,q)*(1.-smoothstep(.12,.80,h))*smoothstep(0.,.08,h);vec2 w=p-vec2(.83,0.);float rr2=length(w/vec2(.58,1.));float wave2=(1.-smoothstep(.010,.041,abs(rr2-(.04+.27*h))))*impact;float spark=0.;for(int j=0;j<9;j++){float a=float(j)*TAU/9.;vec2 ray=dir2(a);vec2 c=ray*(.05+.22*h);spark=max(spark,(1.-smoothstep(.004,.014,seg(w,c-ray*.055,c)))*impact);}alpha=sat(alpha+wave2*.8+spark*.65);hot=sat(hot+wave2+spark*.6);\nreturn vec4(mix(uColor,vec3(1.,.98,.94),sat(hot+front*.7)),sat(alpha*e*(1.-smoothstep(.965,.995,p.x))));"});
// Central-unit melee trial: dedicated parts, original shared parts remain immutable.
Object.assign(bodies,{"melee-slash-center":"vec2 v=p-vec2(.10,.08);float ang=atan(v.y,v.x),r=length(v);float head=mix(1.20,-1.05,smoothstep(.04,.65,q));float d=ang-head;float span=smoothstep(-.08,.07,d)*(1.-smoothstep(1.05,1.65,d));float radius=.63+.055*cos(ang*2.);float width=.025+.12*sin(3.14159*sat(d/1.65));float edge=abs(r-radius);float body=(1.-smoothstep(.007,width,edge))*span;float core=(1.-smoothstep(.004,.023,edge))*span;float halo=(1.-smoothstep(width,width+.055,edge))*span*.24;return vec4(mix(uColor,uCore,sat(core+.38*body)),sat((body+core*.42+halo)*e));","melee-thrust-center":"vec2 v=p-vec2(.23,.06);float travel=smoothstep(.03,.60,q);float head=.64*travel;float d=head-v.x;float u=sat(d/max(.06,head));float mask=step(0.,v.x)*smoothstep(-.016,.025,d)*(1.-smoothstep(max(.0,head-.09),max(.012,head),d));float width=.012+.105*pow(u,.72);float body=(1.-smoothstep(width*.22,width,abs(v.y)))*mask;float core=(1.-smoothstep(.003,.015+u*.008,abs(v.y)))*mask;float point=exp(-length((v-vec2(head,0.))/vec2(.045,.023))*2.8)*travel;return vec4(mix(uColor,uCore,sat(core+point)),sat((body*.86+core*.5+point)*e));","melee-blunt-center":"float travel=smoothstep(.025,.48,q);float head=mix(.21,.54,travel);vec2 v=p-vec2(head,.035);float d=-v.x;float rush=(1.-smoothstep(.02,.115,abs(v.y)))*smoothstep(-.035,.018,d)*(1.-smoothstep(.13,.25,d))*(1.-smoothstep(.40,.55,q));float k=sat((q-.48)/.52);float burst=step(.48,q)*(1.-smoothstep(.25,1.,k));vec2 w=p-vec2(.54,.035);float r=length(w/vec2(.86,1.));float wave=(1.-smoothstep(.012,.042,abs(r-(.035+.30*k))))*burst;float spark=0.;for(int j=0;j<7;j++){float a=float(j)*TAU/7.;vec2 ray=dir2(a);vec2 c=ray*(.035+.29*k);spark=max(spark,(1.-smoothstep(.004,.017,seg(w,c-ray*.05,c)))*burst);}float flash=exp(-length(w)*24.)*burst;return vec4(mix(uColor,uCore,sat(flash+spark+.45*wave)),sat((rush*.75+wave*.78+spark*.72+flash)*e));"});
const meleeBase={slash:{part:"melee-slash-center",contact:[.65,.75,-.05]},thrust:{part:"melee-thrust-center",contact:[.60,.87,.06]},blunt:{part:"melee-blunt-center",contact:[.48,.54,.035]}};
// Basic sword trails: one swept blade renderer, three authored projections.
// The arc is written only where the blade has passed; the oldest portion is erased first.
function basicSwordTrail([rx,ry,start,end,peak,thickness]){
 return `float grow=smoothstep(.015,.15,q);
float head=smoothstep(.12,${fl(peak)},q);
float tail=head*.97*smoothstep(.70,1.,q);
vec2 v=p/vec2(${fl(rx)},${fl(ry)});
float ang=atan(v.y,v.x),rr=length(v);
float along=(ang-${fl(start)})/(${fl(end)}-${fl(start)});
float traced=smoothstep(tail-.018,tail+.018,along)*(1.-smoothstep(head-.018,head+.018,along))*smoothstep(.0,.07,head);
float trailU=sat((along-tail)/max(.001,head-tail));
float taper=pow(max(0.,sin(3.14159265*trailU)),.85);
float radius=grow*(.98+.02*cos(ang*2.));
float width=grow*(.009+${fl(thickness)}*taper);
float inside=radius-rr;
float face=smoothstep(-.006,.010,inside)*(1.-smoothstep(width*.15,max(.012,width),inside))*traced;
float edge=(1.-smoothstep(.002,.012,abs(inside)))*traced*(.32+.68*taper);
float tip=(1.-smoothstep(.01,.05,abs(along-head)))*(1.-smoothstep(.004,.022,abs(inside)))*smoothstep(.02,.13,head)*(1.-smoothstep(${fl(peak)},${fl(Math.min(.95,peak+.10))},q));
float fineLine=(1.-smoothstep(.002,.008,abs(inside-width*.33)))*traced*taper*.23;
float root=(1.-smoothstep(.005,.032,length(p)))*smoothstep(0.,.035,q)*(1.-smoothstep(.045,.15,q));
float alpha=sat(face*.64+edge*.74+fineLine+tip*.75+root*.45);
return vec4(mix(uColor,uCore,sat(edge+tip+fineLine*.25+root+face*.15)),sat(alpha*e));`;
}
// All 15 melee slash presets: actual visible origin at local zero; dedicated independent paths.
Object.assign(bodies,{"melee-slash-slash":basicSwordTrail([0.91,0.78,0.95,-0.58,0.6,0.27]),"melee-slash-horizontal":basicSwordTrail([0.95,0.43,1.65,-0.22,0.58,0.34]),"melee-slash-vertical":basicSwordTrail([0.69,0.94,1.4,-1.04,0.63,0.23]),"melee-slash-cross":"float body=0.,core=0.,halo=0.,birth=0.;for(int j=0;j<1;j++){float h=(q-float(j)*0.00000)/1.00000;if(h>0.&&h<1.){float g=smoothstep(0.02500,0.61000,h);float grow=smoothstep(0.01500,0.24000,h);float a0=1.05000,a1=-0.62000;float direction=sign(a1-a0);float angle=mix(a0,a1,g);vec2 v=p/vec2(0.85000,0.79000);float ang=atan(v.y,v.x),rr=length(v);float age=mod((angle-ang)*direction+TAU,TAU);float span=(1.-smoothstep(0.96560,1.42000,age))*smoothstep(-.015,.035,grow);float radius=grow*(.98+.02*cos(ang*2.));float width=0.10000*(.22+.78*sin(3.14159*sat(age/1.42000)))*max(.18,grow);float edge=abs(rr-radius);float env=smoothstep(0.,.045,h)*(1.-smoothstep(.72,1.,h));float root=(1.-smoothstep(.005,.045,length(p)))*(1.-smoothstep(.035,.20,h))*smoothstep(0.,.035,h);float front=(1.-smoothstep(.008,.022,abs(age)))*(1.-smoothstep(.016,.07,edge))*grow;body=max(body,(1.-smoothstep(width*.18,max(.003,width),edge))*span*env);core=max(core,((1.-smoothstep(.003,.018,edge))*span+front*.3)*env);halo=max(halo,(1.-smoothstep(width,width+.055,edge))*span*.24*env);birth=max(birth,root);}}return vec4(mix(uColor,uCore,sat(core+birth+.35*body)),sat((body+core*.55+halo+birth*.7)*e));","melee-slash-spin":"float body=0.,core=0.,halo=0.,birth=0.;for(int j=0;j<1;j++){float h=(q-float(j)*0.00000)/1.00000;if(h>0.&&h<1.){float g=smoothstep(0.02500,0.72000,h);float grow=smoothstep(0.01500,0.24000,h);float a0=3.14159,a1=9.42477;float direction=sign(a1-a0);float angle=mix(a0,a1,g);vec2 v=p/vec2(0.78000,0.70000);float ang=atan(v.y,v.x),rr=length(v);float age=mod((angle-ang)*direction+TAU,TAU);float span=(1.-smoothstep(2.51600,3.70000,age))*smoothstep(-.015,.035,grow);float radius=grow*(.98+.02*cos(ang*2.));float width=0.12000*(.22+.78*sin(3.14159*sat(age/3.70000)))*max(.18,grow);float edge=abs(rr-radius);float env=smoothstep(0.,.045,h)*(1.-smoothstep(.72,1.,h));float root=(1.-smoothstep(.005,.045,length(p)))*(1.-smoothstep(.035,.20,h))*smoothstep(0.,.035,h);float front=(1.-smoothstep(.008,.022,abs(age)))*(1.-smoothstep(.016,.07,edge))*grow;body=max(body,(1.-smoothstep(width*.18,max(.003,width),edge))*span*env);core=max(core,((1.-smoothstep(.003,.018,edge))*span+front*.3)*env);halo=max(halo,(1.-smoothstep(width,width+.055,edge))*span*.24*env);birth=max(birth,root);}}return vec4(mix(uColor,uCore,sat(core+birth+.35*body)),sat((body+core*.55+halo+birth*.7)*e));","melee-slash-slash-thin":"float body=0.,core=0.,halo=0.,birth=0.;for(int j=0;j<1;j++){float h=(q-float(j)*0.00000)/1.00000;if(h>0.&&h<1.){float g=smoothstep(0.02500,0.48000,h);float grow=smoothstep(0.01500,0.24000,h);float a0=0.78000,a1=-0.40000;float direction=sign(a1-a0);float angle=mix(a0,a1,g);vec2 v=p/vec2(0.94000,0.75000);float ang=atan(v.y,v.x),rr=length(v);float age=mod((angle-ang)*direction+TAU,TAU);float span=(1.-smoothstep(0.74800,1.10000,age))*smoothstep(-.015,.035,grow);float radius=grow*(.98+.02*cos(ang*2.));float width=0.03200*(.22+.78*sin(3.14159*sat(age/1.10000)))*max(.18,grow);float edge=abs(rr-radius);float env=smoothstep(0.,.045,h)*(1.-smoothstep(.72,1.,h));float root=(1.-smoothstep(.005,.045,length(p)))*(1.-smoothstep(.035,.20,h))*smoothstep(0.,.035,h);float front=(1.-smoothstep(.008,.022,abs(age)))*(1.-smoothstep(.016,.07,edge))*grow;body=max(body,(1.-smoothstep(width*.18,max(.003,width),edge))*span*env);core=max(core,((1.-smoothstep(.003,.018,edge))*span+front*.3)*env);halo=max(halo,(1.-smoothstep(width,width+.055,edge))*span*.24*env);birth=max(birth,root);}}return vec4(mix(uColor,uCore,sat(core+birth+.35*body)),sat((body+core*.55+halo+birth*.7)*e));","melee-slash-slash-heavy":"float body=0.,core=0.,halo=0.,birth=0.;for(int j=0;j<1;j++){float h=(q-float(j)*0.00000)/1.00000;if(h>0.&&h<1.){float g=smoothstep(0.02500,0.67000,h);float grow=smoothstep(0.01500,0.24000,h);float a0=1.23000,a1=-0.55000;float direction=sign(a1-a0);float angle=mix(a0,a1,g);vec2 v=p/vec2(0.89000,0.85000);float ang=atan(v.y,v.x),rr=length(v);float age=mod((angle-ang)*direction+TAU,TAU);float span=(1.-smoothstep(1.12200,1.65000,age))*smoothstep(-.015,.035,grow);float radius=grow*(.98+.02*cos(ang*2.));float width=0.19000*(.22+.78*sin(3.14159*sat(age/1.65000)))*max(.18,grow);float edge=abs(rr-radius);float env=smoothstep(0.,.045,h)*(1.-smoothstep(.72,1.,h));float root=(1.-smoothstep(.005,.045,length(p)))*(1.-smoothstep(.035,.20,h))*smoothstep(0.,.035,h);float front=(1.-smoothstep(.008,.022,abs(age)))*(1.-smoothstep(.016,.07,edge))*grow;body=max(body,(1.-smoothstep(width*.18,max(.003,width),edge))*span*env);core=max(core,((1.-smoothstep(.003,.018,edge))*span+front*.3)*env);halo=max(halo,(1.-smoothstep(width,width+.055,edge))*span*.24*env);birth=max(birth,root);}}return vec4(mix(uColor,uCore,sat(core+birth+.35*body)),sat((body+core*.55+halo+birth*.7)*e));","melee-slash-slash-combo":"float body=0.,core=0.,halo=0.,birth=0.;for(int j=0;j<3;j++){float h=(q-float(j)*0.23000)/0.54000;if(h>0.&&h<1.){float g=smoothstep(0.02500,0.58000,h);float grow=smoothstep(0.01500,0.24000,h);float a0=0.82000,a1=-0.48000;if(mod(float(j),2.)>.5){a0=-a0;a1=-a1;}float direction=sign(a1-a0);float angle=mix(a0,a1,g);vec2 v=p/vec2(0.88000,0.76000);float ang=atan(v.y,v.x),rr=length(v);float age=mod((angle-ang)*direction+TAU,TAU);float span=(1.-smoothstep(0.76840,1.13000,age))*smoothstep(-.015,.035,grow);float radius=grow*(.98+.02*cos(ang*2.));float width=0.08300*(.22+.78*sin(3.14159*sat(age/1.13000)))*max(.18,grow);float edge=abs(rr-radius);float env=smoothstep(0.,.045,h)*(1.-smoothstep(.72,1.,h));float root=(1.-smoothstep(.005,.045,length(p)))*(1.-smoothstep(.035,.20,h))*smoothstep(0.,.035,h);float front=(1.-smoothstep(.008,.022,abs(age)))*(1.-smoothstep(.016,.07,edge))*grow;body=max(body,(1.-smoothstep(width*.18,max(.003,width),edge))*span*env);core=max(core,((1.-smoothstep(.003,.018,edge))*span+front*.3)*env);halo=max(halo,(1.-smoothstep(width,width+.055,edge))*span*.24*env);birth=max(birth,root);}}return vec4(mix(uColor,uCore,sat(core+birth+.35*body)),sat((body+core*.55+halo+birth*.7)*e));","melee-slash-slash-arc":"float body=0.,core=0.,halo=0.,birth=0.;for(int j=0;j<1;j++){float h=(q-float(j)*0.00000)/1.00000;if(h>0.&&h<1.){float g=smoothstep(0.02500,0.67000,h);float grow=smoothstep(0.01500,0.24000,h);float a0=1.25000,a1=-0.88000;float direction=sign(a1-a0);float angle=mix(a0,a1,g);vec2 v=p/vec2(0.92000,0.87000);float ang=atan(v.y,v.x),rr=length(v);float age=mod((angle-ang)*direction+TAU,TAU);float span=(1.-smoothstep(1.29200,1.90000,age))*smoothstep(-.015,.035,grow);float radius=grow*(.98+.02*cos(ang*2.));float width=0.12000*(.22+.78*sin(3.14159*sat(age/1.90000)))*max(.18,grow);float edge=abs(rr-radius);float env=smoothstep(0.,.045,h)*(1.-smoothstep(.72,1.,h));float root=(1.-smoothstep(.005,.045,length(p)))*(1.-smoothstep(.035,.20,h))*smoothstep(0.,.035,h);float front=(1.-smoothstep(.008,.022,abs(age)))*(1.-smoothstep(.016,.07,edge))*grow;body=max(body,(1.-smoothstep(width*.18,max(.003,width),edge))*span*env);core=max(core,((1.-smoothstep(.003,.018,edge))*span+front*.3)*env);halo=max(halo,(1.-smoothstep(width,width+.055,edge))*span*.24*env);birth=max(birth,root);}}return vec4(mix(uColor,uCore,sat(core+birth+.35*body)),sat((body+core*.55+halo+birth*.7)*e));","melee-slash-slash-reverse":"float body=0.,core=0.,halo=0.,birth=0.;for(int j=0;j<1;j++){float h=(q-float(j)*0.00000)/1.00000;if(h>0.&&h<1.){float g=smoothstep(0.02500,0.63000,h);float grow=smoothstep(0.01500,0.24000,h);float a0=-1.05000,a1=0.62000;float direction=sign(a1-a0);float angle=mix(a0,a1,g);vec2 v=p/vec2(0.89000,0.79000);float ang=atan(v.y,v.x),rr=length(v);float age=mod((angle-ang)*direction+TAU,TAU);float span=(1.-smoothstep(1.04040,1.53000,age))*smoothstep(-.015,.035,grow);float radius=grow*(.98+.02*cos(ang*2.));float width=0.10500*(.22+.78*sin(3.14159*sat(age/1.53000)))*max(.18,grow);float edge=abs(rr-radius);float env=smoothstep(0.,.045,h)*(1.-smoothstep(.72,1.,h));float root=(1.-smoothstep(.005,.045,length(p)))*(1.-smoothstep(.035,.20,h))*smoothstep(0.,.035,h);float front=(1.-smoothstep(.008,.022,abs(age)))*(1.-smoothstep(.016,.07,edge))*grow;body=max(body,(1.-smoothstep(width*.18,max(.003,width),edge))*span*env);core=max(core,((1.-smoothstep(.003,.018,edge))*span+front*.3)*env);halo=max(halo,(1.-smoothstep(width,width+.055,edge))*span*.24*env);birth=max(birth,root);}}return vec4(mix(uColor,uCore,sat(core+birth+.35*body)),sat((body+core*.55+halo+birth*.7)*e));","melee-slash-slash-cross-heavy":"float body=0.,core=0.,halo=0.,birth=0.;for(int j=0;j<2;j++){float h=(q-float(j)*0.23000)/0.54000;if(h>0.&&h<1.){float g=smoothstep(0.02500,0.62000,h);float grow=smoothstep(0.01500,0.24000,h);float a0=1.02000,a1=-0.54000;if(mod(float(j),2.)>.5){a0=-a0;a1=-a1;}float direction=sign(a1-a0);float angle=mix(a0,a1,g);vec2 v=p/vec2(0.90000,0.82000);float ang=atan(v.y,v.x),rr=length(v);float age=mod((angle-ang)*direction+TAU,TAU);float span=(1.-smoothstep(0.95200,1.40000,age))*smoothstep(-.015,.035,grow);float radius=grow*(.98+.02*cos(ang*2.));float width=0.15500*(.22+.78*sin(3.14159*sat(age/1.40000)))*max(.18,grow);float edge=abs(rr-radius);float env=smoothstep(0.,.045,h)*(1.-smoothstep(.72,1.,h));float root=(1.-smoothstep(.005,.045,length(p)))*(1.-smoothstep(.035,.20,h))*smoothstep(0.,.035,h);float front=(1.-smoothstep(.008,.022,abs(age)))*(1.-smoothstep(.016,.07,edge))*grow;body=max(body,(1.-smoothstep(width*.18,max(.003,width),edge))*span*env);core=max(core,((1.-smoothstep(.003,.018,edge))*span+front*.3)*env);halo=max(halo,(1.-smoothstep(width,width+.055,edge))*span*.24*env);birth=max(birth,root);}}return vec4(mix(uColor,uCore,sat(core+birth+.35*body)),sat((body+core*.55+halo+birth*.7)*e));","melee-slash-slash-charge":"float body=0.,core=0.,halo=0.,birth=(1.-smoothstep(.025,.10,length(p)))*smoothstep(.02,.24,q)*(1.-smoothstep(.32,.39,q));for(int j=0;j<1;j++){float h=(q-float(j)*0.00000)/1.00000;if(h>0.&&h<1.){float g=smoothstep(0.34500,0.75000,h);float grow=smoothstep(0.33500,0.56000,h);float a0=1.08000,a1=-0.50000;float direction=sign(a1-a0);float angle=mix(a0,a1,g);vec2 v=p/vec2(0.95000,0.84000);float ang=atan(v.y,v.x),rr=length(v);float age=mod((angle-ang)*direction+TAU,TAU);float span=(1.-smoothstep(0.98600,1.45000,age))*smoothstep(-.015,.035,grow);float radius=grow*(.98+.02*cos(ang*2.));float width=0.16000*(.22+.78*sin(3.14159*sat(age/1.45000)))*max(.18,grow);float edge=abs(rr-radius);float env=smoothstep(0.,.045,h)*(1.-smoothstep(.72,1.,h));float root=(1.-smoothstep(.005,.045,length(p)))*(1.-smoothstep(.035,.20,h))*smoothstep(0.,.035,h);float front=(1.-smoothstep(.008,.022,abs(age)))*(1.-smoothstep(.016,.07,edge))*grow;body=max(body,(1.-smoothstep(width*.18,max(.003,width),edge))*span*env);core=max(core,((1.-smoothstep(.003,.018,edge))*span+front*.3)*env);halo=max(halo,(1.-smoothstep(width,width+.055,edge))*span*.24*env);birth=max(birth,root);}}return vec4(mix(uColor,uCore,sat(core+birth+.35*body)),sat((body+core*.55+halo+birth*.7)*e));","melee-slash-slash-draw":"float travel=smoothstep(.025,0.54000,q);float head=0.94000*travel;float d=head-p.x;float u=sat(d/max(.025,head));float mask=step(0.,p.x)*smoothstep(-.025,.018,d)*(1.-smoothstep(max(.0,head-.10),max(.012,head),d));float width=.018+.085*sin(3.14159*u);float yy=.22*sin(3.14159*sat(p.x/.94));float edge=abs(p.y-yy);float body=(1.-smoothstep(.006,width,edge))*mask;float core=(1.-smoothstep(.003,.015,edge))*mask;float birth=(1.-smoothstep(.006,.04,length(p)))*(1.-smoothstep(.06,.19,q))*smoothstep(0.,.03,q);float tip=exp(-length((p-vec2(head,.22*sin(3.14159*travel)))/vec2(.025,.035))*3.0)*travel;return vec4(mix(uColor,uCore,sat(core+tip+birth)),sat((body+core*.5+birth*.75+tip*.6)*e));","melee-slash-dash-slash-flash":"float travel=smoothstep(.025,0.60000,q);float head=0.94000*travel;float d=head-p.x;float u=sat(d/max(.025,head));float mask=step(0.,p.x)*smoothstep(-.025,.018,d)*(1.-smoothstep(max(.0,head-.10),max(.012,head),d));float width=.018+.085*sin(3.14159*u);float yy=.10*sin(3.14159*sat(p.x/.94));float edge=abs(p.y-yy);float body=(1.-smoothstep(.006,width,edge))*mask;float core=(1.-smoothstep(.003,.015,edge))*mask;float birth=(1.-smoothstep(.006,.04,length(p)))*(1.-smoothstep(.06,.19,q))*smoothstep(0.,.03,q);float tip=exp(-length((p-vec2(head,.10*sin(3.14159*travel)))/vec2(.025,.035))*3.0)*travel;return vec4(mix(uColor,uCore,sat(core+tip+birth)),sat((body+core*.5+birth*.75+tip*.6)*e));","melee-slash-dash-slash-spiral":"float travel=smoothstep(.025,0.70000,q);float head=0.94000*travel;float d=head-p.x;float u=sat(d/max(.025,head));float mask=step(0.,p.x)*smoothstep(-.025,.018,d)*(1.-smoothstep(max(.0,head-.10),max(.012,head),d));float width=.018+.13*sin(3.14159*u);float yy=.10*sin(3.14159*sat(p.x/.94));float edge=abs(p.y-yy);float body=(1.-smoothstep(.006,width,edge))*mask;float core=(1.-smoothstep(.003,.015,edge))*mask;float phase=p.x*25.-q*TAU*2.7;float r=.13*sqrt(sat(p.x/.94));for(int j=0;j<2;j++){float a=phase+float(j)*3.14159265;float depth=.5+.5*cos(a);float k=abs(p.y-r*sin(a));float z=(1.-smoothstep(.009,.035+.025*depth,k))*mask;body=max(body,z*(.42+.58*depth));core=max(core,z*depth*.65);}float birth=(1.-smoothstep(.006,.04,length(p)))*(1.-smoothstep(.06,.19,q))*smoothstep(0.,.03,q);float tip=exp(-length((p-vec2(head,.10*sin(3.14159*travel)))/vec2(.025,.035))*3.0)*travel;return vec4(mix(uColor,uCore,sat(core+tip+birth)),sat((body+core*.5+birth*.75+tip*.6)*e));"});
Object.assign(meleeBase,{"slash":{"part":"melee-slash-slash","contact":[0.6,0.7520367845322553,-0.4223235201716488],"kind":"arc"},"horizontal":{"part":"melee-slash-horizontal","contact":[0.58,0.9253364772946594,-0.09365997825051636],"kind":"arc"},"vertical":{"part":"melee-slash-vertical","contact":[0.63,0.3389006661904917,-0.7865431295723012],"kind":"arc"},"cross":{"part":"melee-slash-cross","contact":[0.61,0.6824546142779395,-0.4528191666560603],"kind":"arc"},"spin":{"part":"melee-slash-spin","contact":[0.3725,0.78,0],"kind":"arc"},"slash-thin":{"part":"melee-slash-slash-thin","contact":[0.48,0.8605455239111656,-0.29029213717429747],"kind":"arc"},"slash-heavy":{"part":"melee-slash-slash-heavy","contact":[0.67,0.7504551804762505,-0.4394289729951868],"kind":"arc"},"slash-combo":{"part":"melee-slash-slash-combo","contact":[0.7732,0.773897705362208,-0.34795869165543797],"kind":"arc"},"slash-arc":{"part":"melee-slash-slash-arc","contact":[0.67,0.5722505375444396,-0.6546096966532414],"kind":"arc"},"slash-reverse":{"part":"melee-slash-slash-reverse","contact":[0.63,0.714570125538078,0.4528191666560603],"kind":"arc"},"slash-cross-heavy":{"part":"melee-slash-slash-cross-heavy","contact":[0.5648000000000001,0.7637757806979398,-0.41713384365734446],"kind":"arc"},"slash-charge":{"part":"melee-slash-slash-charge","contact":[0.75,0.8260384028737388,-0.39901488674217866],"kind":"arc"},"slash-draw":{"part":"melee-slash-slash-draw","contact":[0.54,0.94,0],"kind":"sweep"},"dash-slash-flash":{"part":"melee-slash-dash-slash-flash","contact":[0.6,0.94,0],"kind":"sweep"},"dash-slash-spiral":{"part":"melee-slash-dash-slash-spiral","contact":[0.7,0.94,0],"kind":"sweep"}});
// V3: long straight flash, rolling vertical blade and stationary front three-turn blade.
Object.assign(bodies,{"melee-slash-dash-slash-flash":"float origin=-.45;float travel=smoothstep(.015,.48,q);float head=mix(origin,.96,travel);float extent=head-origin;float d=head-p.x;float u=sat(d/max(.03,extent));float mask=step(origin,p.x)*smoothstep(-.018,.012,d)*(1.-smoothstep(max(0.,extent-.08),max(.012,extent),d));float width=.009+.065*sin(3.14159*u);float y=abs(p.y);float blade=(1.-smoothstep(width*.20,width,y))*mask;float core=(1.-smoothstep(.002,.009,y))*mask;float wake=0.;for(int i=0;i<4;i++){float k=float(i)-1.5;float line=abs(p.y-k*.035*sin(3.14159*u));wake=max(wake,(1.-smoothstep(.002,.006,line))*mask*.34);}float root=(1.-smoothstep(.004,.035,length(p-vec2(origin,0.))))*(1.-smoothstep(.05,.19,q))*smoothstep(0.,.03,q);float tip=exp(-length((p-vec2(head,0.))/vec2(.027,.014))*3.)*travel;return vec4(mix(uColor,uCore,sat(core+tip+root)),sat((blade+core*.65+wake+root*.6+tip*.5)*e));","melee-slash-dash-slash-spiral":"float move=smoothstep(.04,.78,q);float cx=.59*move;float grow=smoothstep(.005,.18,q);vec2 v=(p-vec2(cx,0.))/vec2(.90,1.);float rr=length(v);float angle=atan(v.y,v.x);float phase=sat((q-.045)/.735);float head=-TAU*1.5*phase;float age=mod(angle-head+TAU,TAU);float radius=.31*grow;float span=(1.-smoothstep(1.75,3.65,age))*smoothstep(.004,.09,grow);float width=(.012+.073*sin(3.14159*sat(age/3.65)))*grow;float edge=abs(rr-radius);float blade=(1.-smoothstep(width*.25,max(.002,width),edge))*span;float core=(1.-smoothstep(.003,.014,edge))*span;float halo=(1.-smoothstep(width,width+.025,edge))*span*.26;float root=(1.-smoothstep(.005,.045,length(p)))*(1.-smoothstep(.04,.19,q))*smoothstep(0.,.03,q);float turnFade=1.-smoothstep(.78,1.,q);return vec4(mix(uColor,uCore,sat(core+root+blade*.34)),sat((blade+core*.55+halo+root*.7)*e*turnFade));","melee-slash-slash-front-spin-triple":"float move=smoothstep(.015,.16,q);float cx=.46*move;float grow=smoothstep(.005,.15,q);vec2 v=(p-vec2(cx,0.))/vec2(.88,1.);float rr=length(v);float angle=atan(v.y,v.x);float phase=sat((q-.16)/.62);float head=-TAU*3.0*phase;float age=mod(angle-head+TAU,TAU);float radius=.39*grow;float span=(1.-smoothstep(1.75,3.65,age))*smoothstep(.004,.09,grow);float width=(.012+.073*sin(3.14159*sat(age/3.65)))*grow;float edge=abs(rr-radius);float blade=(1.-smoothstep(width*.25,max(.002,width),edge))*span;float core=(1.-smoothstep(.003,.014,edge))*span;float halo=(1.-smoothstep(width,width+.025,edge))*span*.26;float root=(1.-smoothstep(.005,.045,length(p)))*(1.-smoothstep(.04,.19,q))*smoothstep(0.,.03,q);float turnFade=1.-smoothstep(.78,1.,q);return vec4(mix(uColor,uCore,sat(core+root+blade*.34)),sat((blade+core*.55+halo+root*.7)*e*turnFade));"});
Object.assign(meleeBase,{"dash-slash-flash":{"part":"melee-slash-dash-slash-flash","contact":[0.48,0.96,0],"kind":"sweep"},"dash-slash-spiral":{"part":"melee-slash-dash-slash-spiral","contact":[0.535,0.7178058024697451,0],"kind":"rolling"},"slash-front-spin-triple":{"part":"melee-slash-slash-front-spin-triple","contact":[0.78,0.8032,0],"kind":"front-spin"}});
// Two independently authored blade trajectories. Rasterize the swept polygon, not a ring.
// The visible inner edge is tapered toward the outer edge; the blade itself is never drawn.
// The same strip renderer is used for both trial styles. All control points are local SIDE coordinates.
function sweptSwordBody({peak,erase,width,brush,startPoint,endPoint,outer1,outer2}){
 const xy=p=>p.map(fl).join(",");
 const start="vec2("+xy(startPoint)+")",end="vec2("+xy(endPoint)+")";
 return `float head=smoothstep(.055,${fl(peak)},q);
float tail=head*smoothstep(${fl(erase)},.96,q);
float reveal=smoothstep(.045,.12,q);
float crossings=0.,outerDist=4.,innerDist=4.,capDist=4.;
vec2 lastTip=vec2(0.),lastRoot=vec2(0.);
for(int j=0;j<=24;j++){
 float u=mix(tail,head,float(j)/24.);
 float v=1.-u;
 // Independent cubic curves for projected blade tip and grip.
 vec2 tip=v*v*v*${start}+3.*v*v*u*vec2(${xy(outer1)})+3.*v*u*u*vec2(${xy(outer2)})+u*u*u*${end};
 vec2 grip=v*v*v*vec2(-.17,.07)+3.*v*v*u*vec2(.02,.05)+3.*v*u*u*vec2(.14,-.10)+u*u*u*vec2(.03,-.14);
 float taper=pow(max(0.,sin(3.14159265*u)),.72);
 float brushShape=1.-${fl(brush)}*(.5+.5*sin(u*61.+sin(u*17.)*1.4));
 vec2 root=mix(tip,grip,${fl(width)}*taper*brushShape);
 // Follow the authored blade path; never inflate the whole trail from zero.
 if(j==0||j==24){
  capDist=min(capDist,seg(p,root,tip));
  if((root.y>p.y)!=(tip.y>p.y)){
   float x=root.x+(p.y-root.y)*(tip.x-root.x)/(tip.y-root.y);
   if(p.x<x)crossings+=1.;
  }
 }
 if(j>0){
  outerDist=min(outerDist,seg(p,lastTip,tip));
  innerDist=min(innerDist,seg(p,lastRoot,root));
  if((lastTip.y>p.y)!=(tip.y>p.y)){
   float x=lastTip.x+(p.y-lastTip.y)*(tip.x-lastTip.x)/(tip.y-lastTip.y);
   if(p.x<x)crossings+=1.;
  }
  if((lastRoot.y>p.y)!=(root.y>p.y)){
   float x=lastRoot.x+(p.y-lastRoot.y)*(root.x-lastRoot.x)/(root.y-lastRoot.y);
   if(p.x<x)crossings+=1.;
  }
 }
 lastTip=tip;lastRoot=root;
}
float inside=mod(crossings,2.);
float boundary=min(min(outerDist,innerDist),capDist);
float signedD=mix(boundary,-boundary,inside);
float face=1.-smoothstep(-.008,.008,signedD);
float rim=(1.-smoothstep(.002,.017,outerDist))*face;
float inner=(1.-smoothstep(.004,.022,innerDist))*face;
float shade=mix(.35,1.,sat(innerDist/max(.006,innerDist+outerDist)));
float fine=(1.-smoothstep(.003,.010,abs(outerDist-.025)))*face;
float live=smoothstep(.0,.07,head-tail)*reveal;
float birth=(1.-smoothstep(.004,.036,length(p)))*smoothstep(0.,.028,q)*(1.-smoothstep(.035,.14,q));
float alpha=(face*shade*(.86-${fl(brush)}*.10)+rim*.66+fine*.20+inner*.07)*live;
return vec4(mix(uColor,uCore,sat(rim*.94+fine*.28+face*.12+birth)),sat((alpha+birth*.12)*e));`;
}
const sweptSwordTrials={
 "horizontal-ggst":{peak:.70,oldPeak:.58,erase:.73,width:.84,brush:0,startPoint:[-.52,.16],outer1:[.31,.61],outer2:[1.13,.05],endPoint:[.16,-.38]},
 "horizontal-samurai":{peak:.56,oldPeak:.48,erase:.56,width:.53,brush:.32,startPoint:[-.55,.08],outer1:[.35,.45],outer2:[1.13,-.02],endPoint:[.11,-.31]}
};
// Approved brush slash: derived attacks reuse the exact same GLSL component.
const brushVariants={
 "brush-vertical":{rotation:-67,flipY:false},
 "brush-diagonal":{rotation:-35,flipY:false},
 "brush-reverse":{rotation:35,flipY:true},
 "brush-fast":{rotation:0,flipY:false},
 "brush-combo":{rotation:0,flipY:false}
};
// New brush techniques are recipes over the approved, unchanged brush component.
// count is the number of strokes for paired/rapid techniques, and the number of cycles for spins.
const brushRecipes={
 "brush-heavy":{min:1,step:.30,strokes:[{angle:-18,d:.46,scale:1.10},{angle:-8,d:.41,scale:1.16,delay:.035,opacity:.46,decor:true}]},
 "brush-draw":{min:1,step:.18,strokes:[{angle:-5,d:.16,x:.05,y:-.13,scale:1.04}]},
 "brush-scoop":{min:1,step:.23,strokes:[{angle:48,flip:true,d:.32,y:-.09,scale:1.05}]},
 "brush-turn":{min:1,step:.24,strokes:[{angle:-13,flip:true,d:.34,x:-.09,scale:1.06}]},
 "brush-spin-horizontal":{min:1,step:.45,spin:true,strokes:[{angle:180,d:.34,opacity:.78,plane:"back",decor:true},{angle:0,d:.34,delay:.20,plane:"front"}]},
 "brush-spin-vertical":{min:1,step:.45,spin:true,strokes:[{angle:110,d:.34,opacity:.78,plane:"back",decor:true},{angle:-70,d:.34,delay:.20,plane:"front"}]},
 "brush-cross":{min:2,step:.115,alternate:true,strokes:[{angle:0,d:.28},{angle:-76,d:.28}]},
 "brush-scissor":{min:2,step:.055,alternate:true,strokes:[{angle:-37,d:.26},{angle:37,flip:true,d:.26}]},
 "brush-dual":{min:2,step:.025,alternate:true,strokes:[{angle:-22,d:.28,y:.11,scale:.94},{angle:22,flip:true,d:.28,y:-.11,scale:.94}]},
 "brush-return":{min:2,step:.23,alternate:true,strokes:[{angle:-15,d:.30},{angle:14,flip:true,d:.30}]},
 "brush-ranbu":{min:4,step:.10,alternate:true,strokes:[{angle:-42,d:.20,y:.08},{angle:28,flip:true,d:.20,y:-.09},{angle:-8,d:.19,x:.04},{angle:51,flip:true,d:.22,scale:1.04}]},
 "brush-charge":{min:1,step:.64,strokes:[{angle:-24,d:.42,delay:.36,scale:1.14}]}
};
function brushRecipeMinimum(id){return brushRecipes[id]?.min||1;}
function brushRecipePlan(raw){
 const recipe=brushRecipes[raw?.attack];if(!recipe)return null;
 const o=options(raw),s=strengths.find(v=>v.id===o.strength),[approach,cx,cy]=sweptContact(sweptSwordTrials["horizontal-samurai"]),out=[];
 for(let i=0;i<o.count;i++){
  const candidates=recipe.alternate?[recipe.strokes[i%recipe.strokes.length]]:recipe.strokes;
  for(const p of candidates){
   const angle=p.angle+(o.count>1&&!recipe.alternate&&!recipe.spin?impactPatterns[o.count][i][2]*.30:0),rad=angle*Math.PI/180;
   const scale=s.scale*(p.scale??1),x=(p.x??0)*s.scale,y=(p.y??0)*s.scale,hy=p.flip?-cy:cy;
   const start=i*recipe.step+(p.delay??0),end=start+p.d;
   out.push({start,end,rotation:angle,scale,x,y,opacity:p.opacity??1,flipY:!!p.flip,plane:p.plane||"front",contact:!p.decor,contactTime:start+p.d*approach,targetX:x+scale*(cx*Math.cos(rad)-hy*Math.sin(rad)),targetY:y+scale*(cx*Math.sin(rad)+hy*Math.cos(rad))});
  }
 }
 return out;
}
function brushRecipeFit(raw,plan){
 const radius=sweptHitRadius[options(raw).hit]??0;
 let bound=0;
 for(const p of plan){
  bound=Math.max(bound,Math.hypot(p.x,p.y)+.72*p.scale);
  if(radius&&p.contact)bound=Math.max(bound,Math.hypot(p.targetX,p.targetY)+sweptHitScale*radius*p.scale);
 }
 return Math.floor(.90/bound*1000)/1000;
}
function buildBrushRecipe(raw,side){
 const o=options(raw),a=find(attacks,o.attack),h=find(hits,o.hit),s=find(strengths,o.strength),plan=brushRecipePlan(o),recipe=brushRecipes[a.id];
 const partId="attackfx-melee-slash-horizontal-samurai",special=["heavy-impact","piercing-impact"].includes(h.id),hitId=special?"attackfx-hit-"+h.id:"hit-"+h.id;
 const defs=definitions.filter(d=>d.id===partId||special&&d.id===hitId);
 return C.withDefinitions(defs,()=>{
  const ms=n=>Math.round(n*1000)/1000,parts=[];
  let duration=.2;
  function add(id,start,end,p,plane){
   const v=C.instance(id,"p"+parts.length,ms(start),ms(end),1);
   v.rotation=p.rotation;v.scale=p.scale;v.opacity=p.opacity;v.x=v.endX=p.x;v.y=v.endY=p.y;if(p.flipY)v.flipY=true;
   if("powerScale" in v.params)v.params.powerScale=s.power;
   parts.push({v,plane});duration=Math.max(duration,v.end);
  }
  for(const p of plan)add(partId,p.start,p.end,p,p.plane);
  if(h.id!=="none"){
   const durationHit=C.get(hitId,1).duration;
   for(const p of plan.filter(p=>p.contact))add(hitId,p.contactTime,p.contactTime+durationHit,{rotation:special?p.rotation:0,scale:p.scale*sweptHitScale,opacity:1,x:p.targetX,y:p.targetY},"hit");
  }
  const name=a.name+(o.count>1?"・"+o.count+"回":"")+(h.id!=="none"?"＋"+h.name:"")+(s.id!=="normal"?"（"+s.name+"）":"");
  const c=C.create(duration,"SIDE");c.name=name;c.parts=parts.filter(p=>!recipe.spin||side==="combined"||p.plane===side).map(p=>p.v);
  const compiled=C.compile(c),fit=brushRecipeFit(o,plan),source=compiled.source.replace("p/=max(.1,uSize);","p/=max(.1,min(uSize,"+fl(fit)+"));/* swept-trial-fit */");
  return {id:idFor(o),name,category:a.category,duration,color:"#d8e3ec",note:"物理攻撃・斬撃 / 筆一閃部品の組み合わせ試作。左から右への攻撃。枠内倍率制限。",options:o,source,composition:compiled.composition};
 });
}
function sweptStyle(id){return sweptSwordTrials[id]||(brushVariants[id]?sweptSwordTrials["horizontal-samurai"]:null);}
function brushTransform(id,i){
 const v=brushVariants[id];if(!v)return null;
 if(id==="brush-combo")return {rotation:[-35,32,-18,25][i],flipY:i%2===1};
 return v;
}
// Contact at the right-front crossing; continue the swing toward the near side.
function sweptTip(style,u){
 const v=1-u,w=[v*v*v,3*v*v*u,3*v*u*u,u*u*u],p=[style.startPoint,style.outer1,style.outer2,style.endPoint];
 return [0,1].map(k=>p.reduce((n,point,i)=>n+w[i]*point[k],0));
}
function sweptContact(style){
 const u=.67;let lo=0,hi=1;
 for(let i=0;i<24;i++){const t=(lo+hi)/2;if(t*t*(3-2*t)<u)lo=t;else hi=t;}
 return [.055+(style.peak-.055)*(lo+hi)/2,...sweptTip(style,u)];
}
// Uniform fit for the two trials, including rotated combos and the selected impact.
// The flash tail is bounded at the 8-bit visible-alpha level.
const sweptHitRadius={none:0,flash:.85,sparks:.88,ring:.75,dust:.62,critical:.78,"heavy-impact":1.15,"piercing-impact":1.50};
const sweptHitScale=.29;
function sweptTrialFitLimit(raw){
 const thrustPlan=thrustRecipePlan(raw);if(thrustPlan)return thrustRecipeFit(raw,thrustPlan);
 const plan=brushRecipePlan(raw);if(plan)return brushRecipeFit(raw,plan);
 const style=sweptStyle(raw?.attack);if(!style)return null;
 const s=strengths.find(x=>x.id===raw.strength)||strengths[1];
 const radius=sweptHitRadius[raw.hit]??0,contact=sweptContact(style);
 const bound=Math.max(.72,Math.hypot(contact[1],contact[2])+sweptHitScale*radius)*s.scale;
 return Math.floor(.90/bound*1000)/1000;
}
for(const [id,style] of Object.entries(sweptSwordTrials)){
 const part="melee-slash-"+id;
 bodies[part]=sweptSwordBody(style);
 meleeBase[id]={part,contact:sweptContact(style),kind:"swept"};
}
for(const id of Object.keys(brushVariants))meleeBase[id]={...meleeBase["horizontal-samurai"]};
// Thrust II: a single reusable thrust component; all variants are placement/time recipes.
// Reference: thrust-comparison-v2.html single thrust (extension, tip extinguishes, rear advances).
const thrustIIPart="attackfx-melee-thrust-ii",thrustIIRoot=-.90,thrustIITip=.90,thrustIIPeak=.20,thrustIIGrip=.08;
const thrustIIMinimums={"thrust-ii-fan":3,"thrust-ii-converge":3,"thrust-ii-dual":2,"thrust-ii-cross":2,"thrust-ii-flurry":4,"thrust-ii-wave":3};
const thrustStyles=[{"id":"base","name":"現行"},{"id":"brush","name":"筆一閃"},{"id":"blade","name":"剣身残像"},{"id":"air","name":"空気切裂き"},{"id":"needle","name":"細剣閃光"},{"id":"ribbon","name":"双帯残像"},{"id":"wedge","name":"三角衝撃面"},{"id":"shards","name":"裂片残像"},{"id":"pulse","name":"圧縮閃撃"},{"id":"sweep-new","name":"掃引刺突"},{"id":"flash-new","name":"瞬間貫通"},{"id":"compress-new","name":"圧縮刺突"},{"id":"pressure-new","name":"空間貫通"},{"id":"fracture-new","name":"破砕残像刺突"},{"id":"follow-new","name":"多層追従刺突"}];
function isThrustIITrialAttack(id){return typeof id==="string"&&id.startsWith("thrust-ii-trial-");}
function isThrustIITrialPart(id){return typeof id==="string"&&id.startsWith("attackfx-melee-thrust-ii-trial-");}
function isThrustII(id){return id==="thrust-ii"||typeof id==="string"&&id.startsWith("thrust-ii-");}
function thrustRecipeMinimum(id){return thrustIIMinimums[id]||1;}
function recipeMinimum(id){return Math.max(brushRecipeMinimum(id),thrustRecipeMinimum(id));}
function thrustRecipePlan(raw){
 if(!isThrustII(raw?.attack)||!attacks.some(a=>a.id===raw.attack))return null;
 const o=options(raw),a=find(attacks,o.attack),s=find(strengths,o.strength),out=[],n=o.count,kind=o.attack.slice("thrust-ii".length);
 const point=(x,y,angle,scale,localX,localY=0)=>{const rad=angle*Math.PI/180;return [x+scale*(localX*Math.cos(rad)-localY*Math.sin(rad)),y+scale*(localX*Math.sin(rad)+localY*Math.cos(rad))];};
 function add({angle=0,x=0,y=0,scale=1,start=0,d=a.duration,opacity=1,contact=true,sound=contact?"thrust":null,partId=kind.startsWith("-trial-")?"attackfx-melee-"+o.attack:o.thrustStyle?"attackfx-melee-thrust-ii-trial-"+o.thrustStyle:thrustIIPart,anchor=null,target=null}){
  const z=scale*s.scale,rad=angle*Math.PI/180;
  let px=x*s.scale,py=y*s.scale;
  if(anchor){const pivot=contact?thrustIIGrip:thrustIIRoot;px=anchor[0]*s.scale-z*pivot*Math.cos(rad);py=anchor[1]*s.scale-z*pivot*Math.sin(rad);}
  if(target){px=target[0]*s.scale-z*thrustIITip*Math.cos(rad);py=target[1]*s.scale-z*thrustIITip*Math.sin(rad);}
  const [tx,ty]=point(px,py,angle,z,thrustIITip),[ox,oy]=point(px,py,angle,z,thrustIIRoot);
  out.push({partId,start,end:start+d,rotation:angle,scale:z,x:px,y:py,opacity,contact,sound,contactTime:start+d*({"attackfx-melee-thrust-ii-trial-sweep-new":0.2,"attackfx-melee-thrust-ii-trial-flash-new":0.2,"attackfx-melee-thrust-ii-trial-compress-new":0.43,"attackfx-melee-thrust-ii-trial-pressure-new":0.32,"attackfx-melee-thrust-ii-trial-fracture-new":0.2,"attackfx-melee-thrust-ii-trial-follow-new":0.26}[partId]??thrustIIPeak),targetX:tx,targetY:ty,originX:ox,originY:oy});
  return out[out.length-1];
 }
 for(let i=0;i<n;i++){
  const k=n===1?0:2*i/(n-1)-1,pattern=impactPatterns[n][i],begin=i*.18;
  if(kind==="-fan"){add({angle:k*25,anchor:[.08,0],start:i*.018});continue;}
  if(kind==="-converge"){add({angle:k*24,target:[.78,0],start:i*.018});continue;}
  if(kind==="-dual"){add({anchor:[.08,(i%2===0?.13:-.13)],start:Math.floor(i/2)*.20+i%2*.012});continue;}
  if(kind==="-cross"){add({angle:i%2===0?-30:30,anchor:[.08,i%2===0?.18:-.18],start:Math.floor(i/2)*.20+i%2*.022});continue;}
  if(kind==="-flurry"){add({angle:[-21,18,-8,12][i],anchor:[.08,[.08,-.10,.14,-.04][i]],start:i*.078,scale:[.9,1,.92,1.08][i]});continue;}
  if(kind==="-wave"){add({angle:0,anchor:[.08,Math.sin(k*Math.PI/2)*.22],start:i*.115,scale:.90+i*.045});continue;}
  if(kind==="-rise"){add({angle:32+pattern[2]*.20,anchor:[.05,-.22],start:begin});continue;}
  if(kind==="-dive"){add({angle:-32+pattern[2]*.20,anchor:[.05,.22],start:begin});continue;}
  if(kind==="-slice"){add({angle:pattern[2]*.35,y:pattern[1]*.28,start:i*.33});add({partId:"attackfx-melee-slash-horizontal-samurai",angle:-35,x:.12,y:pattern[1]*.28,scale:.85,start:i*.33+.105,d:.26,contact:false,sound:"slash-fast"});continue;}
  if(kind==="-compress"||kind==="-charge"){
   const charge=kind==="-charge",b=i*(charge?.68:.43),wait=charge?.36:.14;
   // Short converging accents use the same thrust; the full stroke releases afterwards.
   for(const side of [-1,1])add({angle:side*48,target:[.14,pattern[1]*.25],scale:charge?.32:.24,start:b+(charge?.07:0),d:charge?.33:.18,opacity:charge?.72:.55,contact:false});
   add({angle:pattern[2]*.25,y:pattern[1]*.25,start:b+wait,scale:charge?1.12:1});continue;
  }
  if(kind==="-burst"){
   const p=add({angle:pattern[2]*.28,y:pattern[1]*.25,start:i*.34});
   for(const angle of [-28,0,28])add({angle:p.rotation+angle,anchor:[p.targetX/s.scale,p.targetY/s.scale],scale:.22,d:.17,start:p.contactTime+.035,opacity:.70,contact:false});
   continue;
  }
  add({angle:pattern[2]*.55,y:pattern[1]*.35,start:begin});
 }
 return out;
}
// Conservative rectangular support for body and speed lines, plus the tip flare.
function thrustIIVisualBound(p){
 const rad=p.rotation*Math.PI/180,c=Math.cos(rad),s=Math.sin(rad);
 const hull=[[-.90,-.33],[-.90,.33],[.90,-.33],[.90,.33],[.946,0]];
 return Math.max(...hull.map(([x,y])=>Math.hypot(p.x+p.scale*(x*c-y*s),p.y+p.scale*(x*s+y*c))));
}
function thrustRecipeFit(raw,plan){
 const o=options(raw),radius=sweptHitRadius[o.hit]??0;let bound=0;
 for(const p of plan){
  const shape=(p.partId===thrustIIPart||isThrustIITrialPart(p.partId))?thrustIIVisualBound(p):Math.hypot(p.x,p.y)+.72*p.scale;
  bound=Math.max(bound,shape);
  if(p.contact&&radius)bound=Math.max(bound,Math.hypot(p.targetX,p.targetY)+sweptHitScale*radius*p.scale);
 }
 return Math.floor(.90/bound*1000)/1000;
}
function buildThrustRecipe(raw){
 const o=options(raw),a=find(attacks,o.attack),h=find(hits,o.hit),s=find(strengths,o.strength),plan=thrustRecipePlan(o);
 const special=["heavy-impact","piercing-impact"].includes(h.id),hitId=special?"attackfx-hit-"+h.id:"hit-"+h.id;
 const needed=new Set(plan.map(p=>p.partId));if(special)needed.add(hitId);
 return C.withDefinitions(definitions.filter(d=>needed.has(d.id)),()=>{
  const ms=n=>Math.round(n*1000)/1000,parts=[];
  function add(partId,start,end,p){
   const v=C.instance(partId,"p"+parts.length,ms(start),ms(end),1);
   v.x=v.endX=p.x;v.y=v.endY=p.y;v.rotation=p.rotation;v.scale=p.scale;v.opacity=p.opacity;
   if("powerScale" in v.params)v.params.powerScale=s.power;
   parts.push(v);
  }
  for(const p of plan)add(p.partId,p.start,p.end,p);
  if(h.id!=="none")for(const p of plan.filter(p=>p.contact)){
   add(hitId,p.contactTime,p.contactTime+C.get(hitId,1).duration,{x:p.targetX,y:p.targetY,scale:p.scale*sweptHitScale,rotation:special?p.rotation:0,opacity:1});
  }
  const duration=Math.max(.2,...parts.map(p=>p.end)),name=a.name+(o.count>1?"・"+o.count+"回":"")+(h.id!=="none"?"＋"+h.name:"")+(s.id!=="normal"?"（"+s.name+"）":"");
  const c=C.create(duration,"SIDE");c.name=name;c.parts=parts;
  const compiled=C.compile(c),fit=thrustRecipeFit(o,plan),source=compiled.source.replace("p/=max(.1,uSize);","p/=max(.1,min(uSize,"+fl(fit)+"));/* swept-trial-fit */");
  return {id:idFor(o),name,category:a.category,duration,color:"#d8e3ec",note:"物理攻撃・刺突Ⅱ / 共通刺突部品の配置・時間差合成。左から右への攻撃。枠内倍率制限。",options:o,source,composition:compiled.composition};
 });
}

 bodies["melee-thrust-ii"]="// Full-width fighting-game thrust. Rear silhouette is wind/afterimage, not a weapon.\nfloat root=-.90,tip=.90;\nfloat grow=smoothstep(.015,.20,q);\nfloat head=mix(root,tip,grow);\nfloat rear=mix(root,tip-.008,smoothstep(.27,.83,q));\nfloat span=max(.002,head-root);\nfloat u=sat((p.x-root)/span);\nfloat birth=smoothstep(.02,.105,q);\nfloat fade=1.-smoothstep(.28,.88,q);\nfloat mask=smoothstep(rear,rear+.045,p.x)*(1.-smoothstep(head-.012,head,p.x))*birth;\n// Broad swept face, uneven brush edges, long taper to a single sharp tip.\nfloat shoulder=smoothstep(0.,.18,u)*pow(max(0.,1.-u),.78);\nfloat width=(.008+.365*shoulder)*sqrt(grow);\nfloat mid=.025*sin(3.14159*u)*grow;\nfloat y=p.y-mid;\nfloat asym=y>0.?1.:.82;\nfloat edge=abs(y)/asym;\nfloat bite=.025*pow(abs(sin(u*42.+1.8)),6.)*(1.-u)*grow;\nfloat outline=max(.003,width-bite);\nfloat face=(1.-smoothstep(max(.001,outline-.012),outline,edge))*mask;\nfloat rim=(1.-smoothstep(.003,.017,abs(edge-outline+.006)))*mask;\nfloat inner=(1.-smoothstep(.012,.068,abs(y+.022*sin(3.14159*u))))*mask;\nfloat wedge=(1.-smoothstep(.004,.021+width*.35,abs(y)))*mask*smoothstep(.18,.84,u);\nfloat streak=0.;\nfor(int j=0;j<6;j++){\n float k=float(j);float side=mod(k,2.)*2.-1.;\n float yy=side*(.21+k*.020)*sin(3.14159*u)*pow(max(0.,1.-u),.38)*sqrt(grow);\n float line=(1.-smoothstep(.003,.011,abs(p.y-yy)));\n float strip=smoothstep(.035+k*.018,.11+k*.018,u)*(1.-smoothstep(.57+k*.045,.69+k*.045,u));\n streak=max(streak,line*strip*mask);\n}\nfloat flare=1.-smoothstep(.55,1.,abs(p.x-head)/.046+abs(p.y)/.040);\nflare*=smoothstep(.09,.20,q)*(1.-smoothstep(.20,.34,q));\nfloat alpha=sat((face*.77+rim*.65+inner*.55+wedge*.68+streak*.78)*fade+flare)*e;\nvec3 base=mix(uColor,uCore,sat(rim*.90+inner*.52+wedge*.94+streak*.45));\nbase=mix(base,vec3(1.),sat(flare*.90+wedge*.34));\nreturn vec4(base,alpha);";
// Unit-relative thrusts: visible blade grows from its grip; no detached projectile.
const meleeThrustSpecs={
 thrust:[.10,.87,.105,.60,0,1,.06],
 pierce:[-.12,.94,.065,.62,0,1,0],
 "thrust-quick":[.12,.79,.038,.70,0,1,.06],
 "thrust-heavy":[-.16,.94,.145,.70,0,1,.02],
 "thrust-drill":[.02,.90,.085,.70,1,1,0],
 "thrust-multi":[.08,.84,.045,.64,0,3,0],
 "thrust-drill-multi":[.02,.88,.072,.64,1,3,0],
 "dash-thrust-flash":[-.35,.94,.115,.58,0,1,0],
 "dash-thrust-spiral":[-.35,.94,.13,.70,1,1,0]
};
function unitThrustBody([root,tip,width,peak,spiral,count,y]){
 const span=count===3?.49:1,interval=count===3?.24:0;
 return "float body=0.,core=0.,coil=0.,point=0.;for(int j=0;j<"+count+";j++){float h=(q-float(j)*"+fl(interval)+")/"+fl(span)+";if(h>0.&&h<1.){float root="+fl(root)+",reach="+fl(tip)+",peak="+fl(peak)+";float g=smoothstep(.025,peak,h)*(1.-smoothstep(max(peak+.025,.78),1.,h));float head=mix(root,reach,g);float extent=max(.002,head-root);float u=sat((p.x-root)/extent);float yy="+fl(y)+"+(float(j)-"+fl((count-1)/2)+")*.14;float d=abs(p.y-yy);float m=step(root,p.x)*step(p.x,head)*smoothstep(.0,.09,u)*smoothstep(.0,.035,g);float w="+fl(width)+"*mix(1.,.06,pow(u,1.5));float env=smoothstep(0.,.045,h)*(1.-smoothstep(.84,1.,h));body=max(body,(1.-smoothstep(w*.22,max(.003,w),d))*m*env);core=max(core,(1.-smoothstep(.002,.012,d))*m*env);point=max(point,exp(-length((p-vec2(head,yy))/vec2(.025,.012))*3.)*g*env);"+(spiral?"float wave=.11*sin(u*TAU*2.3-h*TAU*2.)*sin(3.14159*u);coil=max(coil,max(1.-smoothstep(.004,.022,abs(p.y-yy-wave)),1.-smoothstep(.004,.022,abs(p.y-yy+wave)))*m*env);":"")+"}}return vec4(mix(uColor,uCore,sat(core+point+.5*coil)),sat((body*.9+core*.55+point*.7+coil*.7)*e));";
}
for(const [id,spec] of Object.entries(meleeThrustSpecs)){
 const [root,tip,width,peak,spiral,count,y]=spec;
 const part="melee-thrust-"+id;
 bodies[part]=unitThrustBody(spec);
 meleeBase[id]={part,contact:[count===3?.48+.49*peak:peak,tip,y+(count===3?.14:0)],origin:root};
}
// Fixed unit-relative rush previews; gameplay supplies travel and sustain duration.
function chargeSustain(heavy){
 const radius=heavy?".34":".27",width=heavy?".095":".055";
 return "vec2 v=p-vec2(.34,0.);float rr=length(v/vec2(.65,1.));float front=(1.-smoothstep(.012,"+width+",abs(rr-"+radius+")))*smoothstep(-.04,.06,v.x);float pressure=(1.-smoothstep(.035,.15,abs(rr-"+radius+")))*smoothstep(-.04,.08,v.x);float streak=0.;for(int j=0;j<9;j++){float k=float(j)-4.;float u=fract(q*3.+hash(vec2(float(j),19.)));float xx=.30-u*.65;float yy=k*.063;streak=max(streak,(1.-smoothstep(.004,.016,abs(p.y-yy)))*(1.-smoothstep(.06,.20,abs(p.x-xx)))*sin(3.14159*u));}float env=smoothstep(0.,.10,q)*(1.-smoothstep(.88,1.,q));return vec4(mix(uColor,uCore,sat(front+.3*streak)),sat((front+pressure*.4+streak*.65)*env));";
}
function thrustSustain(spiral){
 return "float grow=smoothstep(.02,.15,q);float head=mix(.06,.86,grow);float u=sat((p.x-.06)/max(.002,head-.06));float mask=step(.06,p.x)*step(p.x,head);float w=.11*mix(1.,.07,pow(u,1.5));float blade=(1.-smoothstep(w*.25,max(.003,w),abs(p.y)))*mask;float core=(1.-smoothstep(.003,.012,abs(p.y)))*mask;float coil=0.;"+(spiral?"float wave=.14*sin(u*TAU*2.3-q*TAU*4.)*sin(3.14159*u);coil=max(1.-smoothstep(.005,.023,abs(p.y-wave)),1.-smoothstep(.005,.023,abs(p.y+wave)))*mask;":"")+"float env=smoothstep(0.,.10,q)*(1.-smoothstep(.88,1.,q));return vec4(mix(uColor,uCore,sat(core+coil*.5)),sat((blade+core*.55+coil*.8)*env));";
}
Object.assign(bodies,{
 "melee-charge-sustain":chargeSustain(false),
 "melee-charge-heavy-sustain":chargeSustain(true),
 "melee-thrust-dash-thrust-flash":thrustSustain(false),
 "melee-thrust-dash-thrust-spiral":thrustSustain(true),
 "melee-slash-dash-slash-spiral":"float cx=.22;float grow=smoothstep(.02,.15,q);vec2 v=(p-vec2(cx,0.))/vec2(.90,1.);float rr=length(v),angle=atan(v.y,v.x);float head=-TAU*2.*q;float age=mod(angle-head+TAU,TAU);float radius=.46*grow;float span=1.-smoothstep(1.75,3.65,age);float w=(.012+.073*sin(3.14159*sat(age/3.65)))*grow;float edge=abs(rr-radius);float blade=(1.-smoothstep(w*.25,max(.002,w),edge))*span;float core=(1.-smoothstep(.003,.014,edge))*span;float root=(1.-smoothstep(.005,.045,length(p)))*(1.-smoothstep(.04,.15,q));float env=smoothstep(0.,.10,q)*(1.-smoothstep(.88,1.,q));return vec4(mix(uColor,uCore,sat(core+root+blade*.34)),sat((blade+core*.55+root*.35)*env));",
 "melee-blunt-scoop":"float g=smoothstep(.025,.59,q);vec2 a=vec2(-.42,-.42),b=vec2(.20,-.66),c=vec2(.69,.25);vec2 head=mix(mix(a,b,g),mix(b,c,g),g);float trail=0.,hot=0.;for(int j=0;j<20;j++){float u=max(0.,g-float(j)*.035);float v=max(0.,u-.035);vec2 x=mix(mix(a,b,u),mix(b,c,u),u);vec2 y=mix(mix(a,b,v),mix(b,c,v),v);float d=seg(p,x,y);float w=.09*(1.-float(j)/21.);trail=max(trail,(1.-smoothstep(.012,w,d))*(1.-float(j)/21.));}vec2 v=p-head;float punch=exp(-dot(v/vec2(.12,.12),v/vec2(.12,.12))*2.);float k=sat((q-.59)/.41);float burst=step(.59,q)*(1.-smoothstep(.12,.85,k));vec2 hit=p-c;float ring=(1.-smoothstep(.009,.045,abs(length(hit)-(.045+.24*k))))*burst;for(int j=0;j<9;j++){vec2 d=dir2(float(j)*TAU/9.);hot=max(hot,(1.-smoothstep(.005,.025,seg(hit,d*.03,d*(.07+.23*k))))*burst);}return vec4(mix(uColor,uCore,sat(punch+hot+ring)),sat((trail*.8+punch+ring+hot)*e));",
 "melee-blunt-spiral-flight":"float g=smoothstep(.06,.70,q);float cx=mix(.12,.76,g);vec2 v=p-vec2(cx,0.);float rr=length(v/vec2(.75,1.));float front=(1.-smoothstep(.012,.065,abs(rr-.18)))*smoothstep(-.07,.04,v.x);float mass=exp(-dot(v/vec2(.16,.15),v/vec2(.16,.15))*2.);float u=sat(-v.x/.43);float mask=step(-.43,v.x)*step(v.x,.025);float coil=0.;for(int j=0;j<2;j++){float phase=u*TAU*2.-q*TAU*4.+float(j)*3.14159265;float depth=.5+.5*cos(phase);float yy=.15*sin(phase)*mix(.65,1.,u);coil=max(coil,(1.-smoothstep(.007,.032,abs(v.y-yy)))*mask*(.35+.65*depth));}float trail=(1.-smoothstep(.015,.10,abs(v.y)))*mask*(1.-u);float moving=1.-smoothstep(.70,.86,q);float k=sat((q-.70)/.30),burst=step(.70,q)*(1.-smoothstep(.15,.95,k));float ring=(1.-smoothstep(.009,.037,abs(length(p-vec2(.76,0.))-(.035+.18*k))))*burst;return vec4(mix(uColor,uCore,sat(mass+front+ring)),sat(((mass+front+coil+trail*.5)*moving+ring)*e));"
});
Object.assign(meleeBase,{
 charge:{part:"melee-charge-sustain",contact:[.88,.5155,0],origin:.34},
 "charge-heavy":{part:"melee-charge-heavy-sustain",contact:[.88,.561,0],origin:.34},
 "dash-slash-spiral":{part:"melee-slash-dash-slash-spiral",contact:[.88,.634,0],kind:"rolling"},
 "dash-thrust-flash":{part:"melee-thrust-dash-thrust-flash",contact:[.88,.86,0],origin:.06},
 "dash-thrust-spiral":{part:"melee-thrust-dash-thrust-spiral",contact:[.88,.86,0],origin:.06},
 "dash-blunt-flash":{part:"melee-blunt-scoop",contact:[.59,.69,.25],origin:-.42,originY:-.42},
 "dash-blunt-spiral":{part:"melee-blunt-spiral-flight",contact:[.70,.76,0],origin:.12}
});
// Separate single-bite trial; retain the existing fang part for 2–4-hit variants.
bodies["fang-single-bite"]="// Single bite: two curved rows of teeth lunge to the right, close once, then fade.\nfloat lunge=smoothstep(.045,.48,q);\nfloat biteClose=smoothstep(.35,.57,q);\nfloat cx=mix(-.43,.42,lunge);\nvec2 v=p-vec2(cx,0.);\nfloat gap=mix(.36,.115,biteClose);\nfloat fade=1.-smoothstep(.70,.97,q);\nfloat teeth=0.,jaw=0.,halo=0.;\nfor(int j=0;j<2;j++){\n float side=1.-2.*float(j);\n vec2 w=vec2(v.x,v.y*side);\n float ax=abs(w.x)/.32;\n float curve=gap+.075*ax*ax;\n float jawWidth=.037*(1.-.44*sat(ax));\n float arcMask=1.-smoothstep(.94,1.04,ax);\n jaw=max(jaw,(1.-smoothstep(jawWidth*.58,jawWidth,abs(w.y-curve)))*arcMask);\n halo=max(halo,(1.-smoothstep(jawWidth,jawWidth+.062,abs(w.y-curve)))*arcMask);\n for(int i=0;i<7;i++){\n  float k=float(i);\n  float tx=-.279+k*.092+(j==1?.042:0.);\n  float n=abs(tx)/.32;\n  float valid=1.-step(.319,abs(tx));\n  float root=gap+.075*n*n+.008;\n  float len=.112+.056*pow(n,1.5);\n  float h=(root-w.y)/len;\n  float u=sat(h);\n  float mid=tx-.021*sign(tx)*u*u;\n  float width=.039*pow(max(0.,1.-u),.85)+.002;\n  float mask=smoothstep(-.075,.035,h)*(1.-smoothstep(.95,1.04,h))*valid;\n  float d=abs(w.x-mid);\n  teeth=max(teeth,(1.-smoothstep(width*.70,width+.003,d))*mask);\n  halo=max(halo,(1.-smoothstep(width,width+.036,d))*mask*.70);\n }\n}\nfloat snap=smoothstep(.43,.57,q)*(1.-smoothstep(.60,.82,q));\nfloat dust=(1.-smoothstep(.24,1.,length(v/vec2(.48,.42+.26*(1.-biteClose)))))*(.35+.30*fb(v*17.+q*6.));\nfloat lines=0.;\nfor(int i=0;i<15;i++){\n float k=float(i),x=(hash(vec2(k,11.))-.5)*.71;\n float reach=.10+.29*hash(vec2(k,19.));\n float phase=smoothstep(.43,.63,q);\n float yy=mix(.11,.30,phase);\n vec2 a=vec2(x,yy),b=vec2(x,yy+reach);\n float top=1.-smoothstep(.002,.010,seg(v,a,b));\n float bottom=1.-smoothstep(.002,.010,seg(v,vec2(x,-yy),vec2(x,-yy-reach*.65)));\n lines=max(lines,max(top,bottom)*snap*(.28+.58*hash(vec2(k,7.))));\n}\nfloat flash=exp(-length((p-vec2(.42,0.))/vec2(.26,.09))*3.)*snap;\nfloat core=sat(max(teeth,jaw));\nfloat warm=sat(halo*.38+dust*.24+lines*.32+flash*.72);\nvec3 gold=mix(vec3(.86,.48,.13),uColor,.18);\nvec3 ivory=mix(vec3(1.,.89,.61),vec3(1.,1.,.94),core*.78);\nreturn vec4(mix(gold,ivory,sat(core+flash*.66+lines*.27)),sat((core*.95+warm)*fade*e));";
bodies["fang-single-side"]="// Side-profile single bite. Left hinge, right-facing muzzle, one closing motion.\nfloat lunge=smoothstep(.045,.48,q);\nfloat biteClose=smoothstep(.35,.57,q);\nfloat cx=mix(-.43,.42,lunge);\nvec2 v=p-vec2(cx,0.);\nfloat fade=1.-smoothstep(.70,.97,q);\nfloat teeth=0.,jaw=0.,halo=0.;\nvec2 hinge=vec2(-.33,0.);\nfor(int j=0;j<2;j++){\n float side=1.-2.*float(j);\n float opening=mix(j==0?.58:.46,.018,biteClose);\n vec2 axis=vec2(cos(opening),sin(opening));\n vec2 normal=vec2(-axis.y,axis.x);\n vec2 local=vec2(v.x-hinge.x,v.y*side);\n vec2 w=vec2(dot(local,axis),dot(local,normal));\n float u=sat(w.x/.65);\n float curve=.055+.055*smoothstep(0.,.22,u)+.025*sin(3.14159*u)-.035*smoothstep(.78,1.,u);\n float jawWidth=mix(.025,.044,sin(3.14159*u));\n float jawMask=smoothstep(0.,.07,w.x)*(1.-smoothstep(.60,.67,w.x));\n jaw=max(jaw,(1.-smoothstep(jawWidth*.62,jawWidth,abs(w.y-curve)))*jawMask);\n halo=max(halo,(1.-smoothstep(jawWidth,jawWidth+.055,abs(w.y-curve)))*jawMask);\n for(int i=0;i<6;i++){\n  float k=float(i);\n  float tx=.105+k*.091+(j==1?.035:0.);\n  float n=sat(tx/.65);\n  float root=.055+.055*smoothstep(0.,.22,n)+.025*sin(3.14159*n)-.035*smoothstep(.78,1.,n)+.008;\n  float canine=smoothstep(.68,.91,n);\n  float len=mix(.070,.155,canine)+.012*mod(k,2.);\n  float h=(root-w.y)/len;\n  float t=sat(h);\n  float mid=tx-.028*t*t;\n  float width=mix(.033,.050,canine)*pow(max(0.,1.-t),.79)+.002;\n  float mask=smoothstep(-.075,.035,h)*(1.-smoothstep(.95,1.04,h));\n  float d=abs(w.x-mid);\n  teeth=max(teeth,(1.-smoothstep(width*.72,width+.003,d))*mask);\n  halo=max(halo,(1.-smoothstep(width,width+.036,d))*mask*.70);\n }\n}\nfloat snap=smoothstep(.43,.57,q)*(1.-smoothstep(.60,.82,q));\nfloat dust=(1.-smoothstep(.24,1.,length(v/vec2(.48,.42+.26*(1.-biteClose)))))*(.35+.30*fb(v*17.+q*6.));\nfloat lines=0.;\nfor(int i=0;i<15;i++){\n float k=float(i),x=(hash(vec2(k,11.))-.5)*.71;\n float reach=.10+.29*hash(vec2(k,19.));\n float phase=smoothstep(.43,.63,q);\n float yy=mix(.11,.30,phase);\n vec2 a=vec2(x,yy),b=vec2(x,yy+reach);\n float top=1.-smoothstep(.002,.010,seg(v,a,b));\n float bottom=1.-smoothstep(.002,.010,seg(v,vec2(x,-yy),vec2(x,-yy-reach*.65)));\n lines=max(lines,max(top,bottom)*snap*(.28+.58*hash(vec2(k,7.))));\n}\nfloat flash=exp(-length((p-vec2(.42,0.))/vec2(.26,.09))*3.)*snap;\nfloat core=sat(max(teeth,jaw));\nfloat warm=sat(halo*.38+dust*.24+lines*.32+flash*.72);\nvec3 gold=mix(vec3(.86,.48,.13),uColor,.18);\nvec3 ivory=mix(vec3(1.,.89,.61),vec3(1.,1.,.94),core*.78);\nreturn vec4(mix(gold,ivory,sat(core+flash*.66+lines*.27)),sat((core*.95+warm)*fade*e));";
bodies["fang-side-interlock"]="// Side-profile bite: alternate upper/lower teeth and interlock at full closure.\nfloat lunge=smoothstep(.045,.48,q);\nfloat biteClose=smoothstep(.35,.57,q);\nfloat cx=mix(-.43,.42,lunge);\nvec2 v=p-vec2(cx,0.);\nfloat fade=1.-smoothstep(.70,.97,q);\nfloat teeth=0.,jaw=0.,halo=0.;\nvec2 hinge=vec2(-.33,0.);\nfor(int j=0;j<2;j++){\n float side=1.-2.*float(j);\n float opening=mix(j==0?.58:.46,.018,biteClose);\n vec2 axis=vec2(cos(opening),sin(opening));\n vec2 normal=vec2(-axis.y,axis.x);\n vec2 local=vec2(v.x-hinge.x,v.y*side);\n vec2 w=vec2(dot(local,axis),dot(local,normal));\n float u=sat(w.x/.65);\n float curveOpen=.055+.055*smoothstep(0.,.22,u)+.025*sin(3.14159*u)-.035*smoothstep(.78,1.,u);\n float curveClosed=.042+.020*sin(3.14159*u)+.052*smoothstep(.67,.96,u);\n float curve=mix(curveOpen,curveClosed,biteClose);\n float jawWidth=mix(.025,.044,sin(3.14159*u));\n float jawMask=smoothstep(0.,.07,w.x)*(1.-smoothstep(.60,.67,w.x));\n jaw=max(jaw,(1.-smoothstep(jawWidth*.62,jawWidth,abs(w.y-curve)))*jawMask);\n halo=max(halo,(1.-smoothstep(jawWidth,jawWidth+.055,abs(w.y-curve)))*jawMask);\n for(int i=0;i<6;i++){\n  float k=float(i);\n  float pitch=.091;\n  float tx=.105+k*pitch+(j==1?.5*pitch:0.);\n  float n=sat(tx/.65);\n  float rootOpen=.055+.055*smoothstep(0.,.22,n)+.025*sin(3.14159*n)-.035*smoothstep(.78,1.,n);\n  float rootClosed=.042+.020*sin(3.14159*n)+.052*smoothstep(.67,.96,n);\n  float root=mix(rootOpen,rootClosed,biteClose)+.008;\n  float canine=smoothstep(.68,.91,n);\n  float len=mix(.070,.155,canine)+.012*mod(k,2.);\n  float h=(root-w.y)/len;\n  float t=sat(h);\n  float mid=tx-.028*t*t;\n  float width=mix(.033,.050,canine)*pow(max(0.,1.-t),.79)+.002;\n  width*=1.-.19*biteClose*smoothstep(.25,.65,t);\n  float mask=smoothstep(-.075,.035,h)*(1.-smoothstep(.95,1.04,h));\n  float d=abs(w.x-mid);\n  teeth=max(teeth,(1.-smoothstep(width*.72,width+.003,d))*mask);\n  halo=max(halo,(1.-smoothstep(width,width+.036,d))*mask*.70);\n }\n}\nfloat snap=smoothstep(.43,.57,q)*(1.-smoothstep(.60,.82,q));\nfloat dust=(1.-smoothstep(.24,1.,length(v/vec2(.48,.42+.26*(1.-biteClose)))))*(.35+.30*fb(v*17.+q*6.));\nfloat lines=0.;\nfor(int i=0;i<15;i++){\n float k=float(i),x=(hash(vec2(k,11.))-.5)*.71;\n float reach=.10+.29*hash(vec2(k,19.));\n float phase=smoothstep(.43,.63,q);\n float yy=mix(.11,.30,phase);\n vec2 a=vec2(x,yy),b=vec2(x,yy+reach);\n float top=1.-smoothstep(.002,.010,seg(v,a,b));\n float bottom=1.-smoothstep(.002,.010,seg(v,vec2(x,-yy),vec2(x,-yy-reach*.65)));\n lines=max(lines,max(top,bottom)*snap*(.28+.58*hash(vec2(k,7.))));\n}\nfloat flash=exp(-length((p-vec2(.42,0.))/vec2(.26,.09))*3.)*snap;\nfloat core=sat(max(teeth,jaw));\nfloat warm=sat(halo*.38+dust*.24+lines*.32+flash*.72);\nvec3 gold=mix(vec3(.86,.48,.13),uColor,.18);\nvec3 ivory=mix(vec3(1.,.89,.61),vec3(1.,1.,.94),core*.78);\nreturn vec4(mix(gold,ivory,sat(core+flash*.66+lines*.27)),sat((core*.95+warm)*fade*e));";
 bodies["melee-thrust-ii-trial-brush"]="// Trial brush: distinct silhouette; shared root/tip and contact convention.\nfloat root=-.90,tip=.90;\nfloat grow=smoothstep(.025,.20,q);\nfloat head=mix(root,tip,grow);\nfloat rear=mix(root,tip-.008,smoothstep(.24,.86,q));\nfloat u=sat((p.x-root)/max(.002,head-root));\nfloat y=p.y/max(.15,sqrt(grow));\nfloat mask=smoothstep(rear,rear+.04,p.x)*(1.-smoothstep(head-.01,head,p.x))*smoothstep(.02,.10,q);\nfloat a=0.,c=0.;\nfloat w=.31*pow(1.-u,.68);float jag=.045*sin(47.*u+3.*y)+.025*sin(93.*u);float f=1.-smoothstep(max(.0,w+jag-.018),max(.002,w+jag),abs(y-.028*sin(9.*u)));float torn=smoothstep(.12,.27,abs(sin(19.*u+12.*y)));a=f*mix(.35,1.,torn);c=(1.-smoothstep(.012,.055,abs(y)))*f;\nfloat flare=(1.-smoothstep(.55,1.,abs(p.x-head)/.046+abs(p.y)/.04))*smoothstep(.12,.20,q)*(1.-smoothstep(.20,.31,q));\nfloat fade=1.-smoothstep(.27,.90,q);\nreturn vec4(mix(uColor,uCore,sat(c+flare)),sat((a*mask*fade+flare)*e));";
 bodies["melee-thrust-ii-trial-blade"]="// Trial blade: distinct silhouette; shared root/tip and contact convention.\nfloat root=-.90,tip=.90;\nfloat grow=smoothstep(.025,.20,q);\nfloat head=mix(root,tip,grow);\nfloat rear=mix(root,tip-.008,smoothstep(.24,.86,q));\nfloat u=sat((p.x-root)/max(.002,head-root));\nfloat y=p.y/max(.15,sqrt(grow));\nfloat mask=smoothstep(rear,rear+.04,p.x)*(1.-smoothstep(head-.01,head,p.x))*smoothstep(.02,.10,q);\nfloat a=0.,c=0.;\nfloat z=abs(y);float outer=(1.-smoothstep(.29*(1.-u),.29*(1.-u)+.012,z))*smoothstep(.0,.15,u);float mid=(1.-smoothstep(.15*(1.-u),.15*(1.-u)+.008,abs(y+.025*(1.-u))));float inner=1.-smoothstep(.021,.035,z);a=max(outer*.48,max(mid*.85,inner));c=max(inner,mid*.37);\nfloat flare=(1.-smoothstep(.55,1.,abs(p.x-head)/.046+abs(p.y)/.04))*smoothstep(.12,.20,q)*(1.-smoothstep(.20,.31,q));\nfloat fade=1.-smoothstep(.27,.90,q);\nreturn vec4(mix(uColor,uCore,sat(c+flare)),sat((a*mask*fade+flare)*e));";
 bodies["melee-thrust-ii-trial-air"]="// Trial air: distinct silhouette; shared root/tip and contact convention.\nfloat root=-.90,tip=.90;\nfloat grow=smoothstep(.025,.20,q);\nfloat head=mix(root,tip,grow);\nfloat rear=mix(root,tip-.008,smoothstep(.24,.86,q));\nfloat u=sat((p.x-root)/max(.002,head-root));\nfloat y=p.y/max(.15,sqrt(grow));\nfloat mask=smoothstep(rear,rear+.04,p.x)*(1.-smoothstep(head-.01,head,p.x))*smoothstep(.02,.10,q);\nfloat a=0.,c=0.;\nfloat w=.30*pow(1.-u,.72);float arc=abs(abs(y)-w);float outer=(1.-smoothstep(.005,.025,arc))*smoothstep(.02,.15,u);float second=(1.-smoothstep(.004,.016,abs(abs(y)-w*.57)));float core=1.-smoothstep(.008,.022,abs(y));a=max(core,max(outer,second*.63));c=max(core,outer*.45);\nfloat flare=(1.-smoothstep(.55,1.,abs(p.x-head)/.046+abs(p.y)/.04))*smoothstep(.12,.20,q)*(1.-smoothstep(.20,.31,q));\nfloat fade=1.-smoothstep(.27,.90,q);\nreturn vec4(mix(uColor,uCore,sat(c+flare)),sat((a*mask*fade+flare)*e));";
 bodies["melee-thrust-ii-trial-needle"]="// Trial needle: distinct silhouette; shared root/tip and contact convention.\nfloat root=-.90,tip=.90;\nfloat grow=smoothstep(.025,.20,q);\nfloat head=mix(root,tip,grow);\nfloat rear=mix(root,tip-.008,smoothstep(.24,.86,q));\nfloat u=sat((p.x-root)/max(.002,head-root));\nfloat y=p.y/max(.15,sqrt(grow));\nfloat mask=smoothstep(rear,rear+.04,p.x)*(1.-smoothstep(head-.01,head,p.x))*smoothstep(.02,.10,q);\nfloat a=0.,c=0.;\nfloat needle=(1.-smoothstep(.006,.024,abs(y)))*smoothstep(.0,.22,u);float fan=0.;for(int j=0;j<7;j++){float k=float(j)-3.;float yy=k*.075*(1.-u);float line=1.-smoothstep(.002,.009,abs(y-yy));fan=max(fan,line*smoothstep(.02,.20,u)*(1.-smoothstep(.70,.98,u)));}a=max(needle,fan*.83);c=max(needle,fan*.27);\nfloat flare=(1.-smoothstep(.55,1.,abs(p.x-head)/.046+abs(p.y)/.04))*smoothstep(.12,.20,q)*(1.-smoothstep(.20,.31,q));\nfloat fade=1.-smoothstep(.27,.90,q);\nreturn vec4(mix(uColor,uCore,sat(c+flare)),sat((a*mask*fade+flare)*e));";
 bodies["melee-thrust-ii-trial-ribbon"]="// Trial ribbon: distinct silhouette; shared root/tip and contact convention.\nfloat root=-.90,tip=.90;\nfloat grow=smoothstep(.025,.20,q);\nfloat head=mix(root,tip,grow);\nfloat rear=mix(root,tip-.008,smoothstep(.24,.86,q));\nfloat u=sat((p.x-root)/max(.002,head-root));\nfloat y=p.y/max(.15,sqrt(grow));\nfloat mask=smoothstep(rear,rear+.04,p.x)*(1.-smoothstep(head-.01,head,p.x))*smoothstep(.02,.10,q);\nfloat a=0.,c=0.;\nfloat w=.25*sin(3.14159*u)*pow(1.-u,.28);float band=1.-smoothstep(.018,.045,abs(abs(y)-w));float slit=1.-smoothstep(.003,.009,abs(abs(y)-w*.55));float core=1.-smoothstep(.009,.035,abs(y));a=max(band,max(slit*.58,core*.85));c=max(slit,core);\nfloat flare=(1.-smoothstep(.55,1.,abs(p.x-head)/.046+abs(p.y)/.04))*smoothstep(.12,.20,q)*(1.-smoothstep(.20,.31,q));\nfloat fade=1.-smoothstep(.27,.90,q);\nreturn vec4(mix(uColor,uCore,sat(c+flare)),sat((a*mask*fade+flare)*e));";
 bodies["melee-thrust-ii-trial-wedge"]="// Trial wedge: distinct silhouette; shared root/tip and contact convention.\nfloat root=-.90,tip=.90;\nfloat grow=smoothstep(.025,.20,q);\nfloat head=mix(root,tip,grow);\nfloat rear=mix(root,tip-.008,smoothstep(.24,.86,q));\nfloat u=sat((p.x-root)/max(.002,head-root));\nfloat y=p.y/max(.15,sqrt(grow));\nfloat mask=smoothstep(rear,rear+.04,p.x)*(1.-smoothstep(head-.01,head,p.x))*smoothstep(.02,.10,q);\nfloat a=0.,c=0.;\nfloat w=.32*max(0.,1.-u);float f=(1.-smoothstep(w-.009,w+.003,abs(y)))*smoothstep(.01,.17,u);float border=(1.-smoothstep(.004,.018,abs(abs(y)-w)))*smoothstep(.01,.17,u);float slant=1.-smoothstep(.004,.022,abs(y-.10*(1.-u)));float slant2=1.-smoothstep(.005,.019,abs(y+.13*(1.-u)));a=max(f*.63,border);c=max(border,max(slant,slant2)*f);\nfloat flare=(1.-smoothstep(.55,1.,abs(p.x-head)/.046+abs(p.y)/.04))*smoothstep(.12,.20,q)*(1.-smoothstep(.20,.31,q));\nfloat fade=1.-smoothstep(.27,.90,q);\nreturn vec4(mix(uColor,uCore,sat(c+flare)),sat((a*mask*fade+flare)*e));";
 bodies["melee-thrust-ii-trial-shards"]="// Trial shards: distinct silhouette; shared root/tip and contact convention.\nfloat root=-.90,tip=.90;\nfloat grow=smoothstep(.025,.20,q);\nfloat head=mix(root,tip,grow);\nfloat rear=mix(root,tip-.008,smoothstep(.24,.86,q));\nfloat u=sat((p.x-root)/max(.002,head-root));\nfloat y=p.y/max(.15,sqrt(grow));\nfloat mask=smoothstep(rear,rear+.04,p.x)*(1.-smoothstep(head-.01,head,p.x))*smoothstep(.02,.10,q);\nfloat a=0.,c=0.;\nfloat f=0.;for(int j=0;j<9;j++){float k=float(j);float cy=(mod(k,3.)-1.)*.13;float st=.025+k*.037;float en=.50+k*.052;float v=sat((u-st)/max(.02,en-st));float yy=cy*(1.-v);float w=.052*(1.-v);float m=smoothstep(st,st+.045,u)*(1.-smoothstep(en-.04,en,u));f=max(f,(1.-smoothstep(max(.001,w-.008),max(.002,w),abs(y-yy)))*m);}float core=1.-smoothstep(.006,.022,abs(y));a=max(f,core*.9);c=max(core,f*.43);\nfloat flare=(1.-smoothstep(.55,1.,abs(p.x-head)/.046+abs(p.y)/.04))*smoothstep(.12,.20,q)*(1.-smoothstep(.20,.31,q));\nfloat fade=1.-smoothstep(.27,.90,q);\nreturn vec4(mix(uColor,uCore,sat(c+flare)),sat((a*mask*fade+flare)*e));";
 bodies["melee-thrust-ii-trial-pulse"]="// Trial pulse: distinct silhouette; shared root/tip and contact convention.\nfloat root=-.90,tip=.90;\nfloat grow=smoothstep(.025,.20,q);\nfloat head=mix(root,tip,grow);\nfloat rear=mix(root,tip-.008,smoothstep(.24,.86,q));\nfloat u=sat((p.x-root)/max(.002,head-root));\nfloat y=p.y/max(.15,sqrt(grow));\nfloat mask=smoothstep(rear,rear+.04,p.x)*(1.-smoothstep(head-.01,head,p.x))*smoothstep(.02,.10,q);\nfloat a=0.,c=0.;\nfloat w=.29*sin(3.14159*u)*pow(1.-u,.36);float edge=1.-smoothstep(.004,.022,abs(abs(y)-w));float front=1.-smoothstep(.006,.024,abs(u-.78+abs(y)*.88));float inner=1.-smoothstep(.01,.05,abs(y));float f=(1.-smoothstep(max(.0,w-.01),max(.002,w),abs(y)));a=max(edge,max(front*f,inner*.9));c=max(inner,front*f);\nfloat flare=(1.-smoothstep(.55,1.,abs(p.x-head)/.046+abs(p.y)/.04))*smoothstep(.12,.20,q)*(1.-smoothstep(.20,.31,q));\nfloat fade=1.-smoothstep(.27,.90,q);\nreturn vec4(mix(uColor,uCore,sat(c+flare)),sat((a*mask*fade+flare)*e));";
bodies["melee-thrust-ii-trial-sweep-new"]="float head=smoothstep(.025,.20,q),tail=head*smoothstep(.25,.91,q);float crossings=0.,outerDist=4.,innerDist=4.,capDist=4.;vec2 lastTip=vec2(0.),lastRoot=vec2(0.);\nfor(int j=0;j<=32;j++){float u=mix(tail,head,float(j)/32.),v=1.-u;vec2 tip=v*v*v*vec2(-.88,0.)+3.*v*v*u*vec2(-.60,.33)+3.*v*u*u*vec2(.44,.20)+u*u*u*vec2(.90,0.);float w=.32*pow(max(0.,sin(3.14159265*u)),.72)*(1.-.23*(.5+.5*sin(u*61.+sin(u*17.)*1.4)));vec2 root=tip-vec2(.13*w,w);if(j==0||j==32){capDist=min(capDist,seg(p,root,tip));if((root.y>p.y)!=(tip.y>p.y)){if(p.x<root.x+(p.y-root.y)*(tip.x-root.x)/(tip.y-root.y))crossings+=1.;}}if(j>0){outerDist=min(outerDist,seg(p,lastTip,tip));innerDist=min(innerDist,seg(p,lastRoot,root));if((lastTip.y>p.y)!=(tip.y>p.y)){if(p.x<lastTip.x+(p.y-lastTip.y)*(tip.x-lastTip.x)/(tip.y-lastTip.y))crossings+=1.;}if((lastRoot.y>p.y)!=(root.y>p.y)){if(p.x<lastRoot.x+(p.y-lastRoot.y)*(root.x-lastRoot.x)/(root.y-lastRoot.y))crossings+=1.;}}lastTip=tip;lastRoot=root;}\nfloat boundary=min(min(outerDist,innerDist),capDist);float face=1.-smoothstep(-.009,.009,mix(boundary,-boundary,mod(crossings,2.)));float rim=(1.-smoothstep(.002,.018,outerDist))*face;float fine=(1.-smoothstep(.003,.012,abs(outerDist-.027)))*face;float shade=mix(.32,1.,sat(innerDist/max(.006,innerDist+outerDist)));float live=smoothstep(0.,.07,head-tail);return vec4(mix(uColor,uCore,sat(rim*.94+fine*.30+face*.15)),sat((face*shade*.86+rim*.64+fine*.22)*live*e));";
bodies["melee-thrust-ii-trial-flash-new"]="float on=smoothstep(.12,.20,q)*(1.-smoothstep(.22,.38,q));float u=sat((p.x+.88)/1.78);float m=smoothstep(-.89,-.83,p.x)*(1.-smoothstep(.885,.90,p.x));float drift=smoothstep(.22,.72,q);float w=.13*pow(max(0.,sin(3.14159*u)),.72);float y=abs(p.y);float core=(1.-smoothstep(.012,.038,y))*m*on;float d=y-w-.11*drift*sin(3.14159*u);float face=(1.-smoothstep(-.009,.009,d))*m*on;float rim=(1.-smoothstep(.003,.020,abs(d)))*m*smoothstep(.15,.20,q)*(1.-smoothstep(.32,.75,q));float fine=(1.-smoothstep(.003,.012,abs(d+.025)))*m*on;return vec4(mix(uColor,uCore,sat(core+rim*.9+fine*.3)),sat((face*.42+core*.85+rim*.76+fine*.25)*e));";
bodies["melee-thrust-ii-trial-compress-new"]="float u=sat((p.x+.88)/1.78);float m=smoothstep(-.89,-.83,p.x)*(1.-smoothstep(.885,.90,p.x));float gather=smoothstep(.035,.34,q),release=smoothstep(.34,.43,q);float a=0.,c=0.;for(int i=0;i<2;i++){float side=2.*float(i)-1.;float curve=side*(.27*(1.-gather)*pow(1.-u,.6)+.012)*sin(1.1+u*1.9);float w=.075*pow(max(0.,sin(3.14159*u)),.72);float d=abs(p.y-curve)-w;float live=m*(1.-smoothstep(.34,.45,q));a=max(a,(1.-smoothstep(-.009,.009,d))*live*.7);c=max(c,(1.-smoothstep(.002,.018,abs(d)))*live);}float front=mix(-.88,.90,release),tail=mix(-.88,.89,smoothstep(.44,.77,q));float clip=smoothstep(tail,tail+.035,p.x)*(1.-smoothstep(front-.014,front,p.x));float w=.09*pow(max(0.,sin(3.14159*u)),.7);float d=abs(p.y)-w;float f=(1.-smoothstep(-.009,.009,d))*clip*release;float rim=(1.-smoothstep(.002,.018,abs(d)))*clip*release;return vec4(mix(uColor,uCore,sat(c*.9+rim+f*.32)),sat((a+c*.6+f*.76+rim*.65)*e));";
bodies["melee-thrust-ii-trial-pressure-new"]="float front=mix(-.88,.90,smoothstep(.025,.32,q)),back=front-.50;float m=smoothstep(back,back+.12,p.x)*(1.-smoothstep(front-.012,front,p.x))*smoothstep(-.89,-.84,p.x);float u=sat((p.x-back)/.5);float w=.075*pow(max(0.,sin(3.14159*u)),.7);float d=abs(p.y)-w;float live=1.-smoothstep(.33,.52,q);float face=(1.-smoothstep(-.009,.009,d))*m*live;float core=(1.-smoothstep(.003,.018,abs(d)))*m*live;float rings=0.,light=0.;for(int i=0;i<5;i++){float k=float(i),birth=.065+k*.055,t0=sat((q-birth)/.38);vec2 rad=vec2(.045+.038*t0,.045+.23*t0);vec2 v=p-vec2(-.69+k*.31+.10*t0,0.);float sd=(length(v/rad)-1.)*min(rad.x,rad.y);float life=smoothstep(birth,birth+.025,q)*(1.-smoothstep(.35,1.,t0));rings=max(rings,(1.-smoothstep(.009,.025,abs(sd)))*life);light=max(light,(1.-smoothstep(.002,.010,abs(sd)))*life);}return vec4(mix(uColor,uCore,sat(core+light*.85+face*.15)),sat((face*.75+core*.65+rings*.55+light*.55)*e));";
bodies["melee-thrust-ii-trial-fracture-new"]="float on=smoothstep(.08,.20,q)*(1.-smoothstep(.22,.34,q));float u=sat((p.x+.88)/1.78);float w=.17*pow(max(0.,sin(3.14159*u)),.72)*(1.-.18*(.5+.5*sin(u*61.)));float m=smoothstep(-.89,-.84,p.x)*(1.-smoothstep(.885,.90,p.x));float d=abs(p.y)-w;float a=(1.-smoothstep(-.009,.009,d))*m*on;float c=(1.-smoothstep(.002,.018,abs(d)))*m*on;float shards=0.,rim=0.;for(int i=0;i<13;i++){float k=float(i),birth=.22+.007*k,age=sat((q-birth)/.56),side=mod(k,2.)*2.-1.;vec2 v=p-vec2(-.80+.105*k+.12*age,side*(.025+.19*age));float ang=side*(.15+.8*age);vec2 z=vec2(v.x*cos(ang)+v.y*sin(ang),-v.x*sin(ang)+v.y*cos(ang));float h=sat((z.x+.12)/.24);float sd=max(abs(z.x)-.12,abs(z.y)-.039*pow(max(0.,sin(3.14159*h)),.65));float life=smoothstep(birth,birth+.018,q)*(1.-smoothstep(.2,1.,age));shards=max(shards,(1.-smoothstep(-.009,.009,sd))*life);rim=max(rim,(1.-smoothstep(.002,.014,abs(sd)))*life);}return vec4(mix(uColor,uCore,sat(c+rim*.9+a*.15)),sat((a*.8+c*.65+shards*.74+rim*.45)*e));";
bodies["melee-thrust-ii-trial-follow-new"]="float a=0.,c=0.;for(int i=0;i<3;i++){float k=float(i),delay=.045*k,local=sat((q-delay)/.78);float head=mix(-.88,.90,smoothstep(.015,.333,local)),back=mix(-.88,.89,smoothstep(.37,.95,local));float u=sat((p.x+.88)/1.78),side=i==0?0.:(i==1?1.:-1.);float y=side*.22*(1.-u)*sin(1.1+u*1.9);float w=(i==0?.085:.055)*pow(max(0.,sin(3.14159*u)),.72)*(1.-.18*(.5+.5*sin(u*61.)));float d=abs(p.y-y)-w;float mask=smoothstep(back,back+.035,p.x)*(1.-smoothstep(head-.014,head,p.x))*smoothstep(delay,delay+.025,q)*(1.-smoothstep(.6,1.,local));float face=(1.-smoothstep(-.009,.009,d))*mask;float rim=(1.-smoothstep(.002,.018,abs(d)))*mask;float fine=(1.-smoothstep(.003,.010,abs(d+.025)))*mask;a=max(a,(face*.78+rim*.62+fine*.2)*(1.-k*.12));c=max(c,rim*.94+fine*.28+face*.13);}return vec4(mix(uColor,uCore,sat(c)),sat(a*e));";
const definitions=Object.entries(bodies).map(([id,code])=>({id:"attackfx-"+id,version:1,name:"物理・"+id,category:"物理攻撃・追加",view:"BOTH",duration:.5,description:"物理攻撃制作素材",dependencies:["fire-common@1"],params:[],body:"if(q<=0.||q>=1.)return vec4(0.);float e=smoothstep(0.,.045,q)*(1.-smoothstep(.72,1.,q));"+code}));
const find=(rows,id)=>rows.find(x=>x.id===id);

const elementalAttacks=C.elementalBreathSeries.flatMap(s=>[
 {id:"breath-"+s.id,category:"ブレス",name:s.name,series:s.id,elemental:true,burstOnly:false,blastShapes:s.shapes},
 {id:"burst-"+s.id,category:"爆発・炸裂",name:s.name,series:s.id,elemental:true,burstOnly:true,blastShapes:s.shapes}
]);
const elementalVariants=[{...elementalAttacks.find(a=>a.id==="breath-thunder"),id:"breath-thunder-lightning",name:"雷・稲妻型",variant:"lightning"}];
const elementalChoices=elementalAttacks.flatMap(a=>a.id==="breath-thunder"?[...elementalVariants,a]:[a]);
const allAttacks=attacks.concat(elementalChoices);
// Retired slash trials stay addressable by their original IDs for saved projects.
// Only approved brush, its current derivatives and dash flash are offered for new work.
const activeSlashIds=new Set(["horizontal-samurai","brush-vertical","brush-diagonal","brush-reverse","brush-fast","brush-combo","dash-slash-flash",...Object.keys(brushRecipes)]);
const archivedAttackIds=new Set(attacks.filter(a=>a.category==="斬撃"&&!activeSlashIds.has(a.id)).map(a=>a.id));
const isArchivedAttack=id=>archivedAttackIds.has(id);
const selectableAttacks=allAttacks.filter(a=>!isArchivedAttack(a.id));
function pickerAttacks(group,selectedId=""){
 const list=selectableAttacks.filter(a=>a.category===group&&!isThrustIITrialAttack(a.id));
 const previous=allAttacks.find(a=>a.category===group&&a.id===selectedId&&(isArchivedAttack(a.id)||isThrustIITrialAttack(a.id)));
 return previous?[...list,previous]:list;
}
const elementalShapes=["直線","扇状","拡散","薙ぎ払い","連射"];
const blastShapes=["球状","地表","方向性","破片","衝撃波","霧状","爆発","ドーム型","爆発","ドーム型"];
function elementalOptions(raw,a){
 if(a.variant==="lightning")raw={...raw,breathType:C.breathTypes.some(t=>t.id===raw.breathType)?raw.breathType:"breath",displayProfile:raw.displayProfile==="game128-lightning"?"game128-lightning":raw.displayProfile==="game128-spell-lightning"||raw.breathType==="spit"?"game128-spell-lightning":raw.displayProfile==="game128-gigantic-lightning"?"game128-gigantic-lightning":raw.displayProfile==="game128-peripheral-lightning"?(raw.breathType==="line"?"game128-gigantic-lightning":"game128-peripheral-lightning"):raw.displayProfile==="game128-scaled-lightning"?"game128-scaled-lightning":"game128-tip-lightning"};
 const strength=find(strengths,raw.strength)?.id||"normal";
 const m=Number(raw.shapeMode),b=Number(raw.blastShape);
 const shapeMode=a.burstOnly?0:Number.isInteger(m)&&m>=0&&m<=4?m:1;
 const impact=!a.burstOnly&&raw.impact===true;
 const blastShape=(impact||a.burstOnly)&&(a.blastShapes.includes(b)||C.burstV31Shapes(a.series).includes(b))?b:a.blastShapes[0];
 const type=!a.burstOnly&&C.breathTypes.find(x=>x.id===raw.breathType);
 if(type)return {attack:a.id,hit:"none",strength:type.size==="small"?"light":type.size==="large"?"heavy":"normal",count:1,shapeMode:type.shape,impact,blastShape,breathType:type.id,...(a.variant==="lightning"?{displayProfile:raw.displayProfile}:raw.displayProfile==="game128-attribute-v29"&&C.breathAttributeV29Target(a.series,type.id)?{displayProfile:"game128-attribute-v29"}:raw.displayProfile==="game128-ring-line"&&["sound","gravity"].includes(a.series)&&type.id==="line"?{displayProfile:"game128-ring-line"}:raw.displayProfile==="game128-spiral-line"&&C.breathSpiralLineSeries.includes(a.series)&&type.id==="line"?{displayProfile:"game128-spiral-line"}:raw.displayProfile==="game128-wind-ragged-drill"&&a.series==="wind"&&type.id==="line"?{displayProfile:"game128-wind-ragged-drill"}:raw.displayProfile==="game128-wind-distinct-drill"&&a.series==="wind"&&type.id==="line"?{displayProfile:"game128-wind-distinct-drill"}:raw.displayProfile==="game128-wind-pulse-drill"&&a.series==="wind"&&type.id==="line"?{displayProfile:"game128-wind-pulse-drill"}:raw.displayProfile==="game128-wind-rapid-drill"&&a.series==="wind"&&type.id==="line"?{displayProfile:"game128-wind-rapid-drill"}:raw.displayProfile==="game128-wind-vortex-drill"&&a.series==="wind"&&type.id==="line"?{displayProfile:"game128-wind-vortex-drill"}:raw.displayProfile==="game128-wind-dense-drill"&&a.series==="wind"&&type.id==="line"?{displayProfile:"game128-wind-dense-drill"}:raw.displayProfile==="game128-wind-drill"&&a.series==="wind"&&type.id==="line"?{displayProfile:"game128-wind-drill"}:raw.displayProfile==="game128-wind-turbulence"&&a.series==="wind"&&type.id!=="spit"?{displayProfile:"game128-wind-turbulence"}:raw.displayProfile==="game128-wind-axis"&&a.series==="wind"&&type.id==="line"?{displayProfile:"game128-wind-axis"}:raw.displayProfile==="game128-wind-stack"&&a.series==="wind"&&type.id!=="spit"?{displayProfile:"game128-wind-stack"}:raw.displayProfile==="game128-wind-disk"&&a.series==="wind"&&type.id==="spit"?{displayProfile:"game128-wind-disk"}:raw.displayProfile==="game128-wind-vortex"&&a.series==="wind"?{displayProfile:"game128-wind-vortex"}:raw.displayProfile==="game128-element-flow"&&a.series!=="fire"&&type.id!=="spit"?{displayProfile:"game128-element-flow"}:raw.displayProfile==="game128-wide"&&a.series==="fire"&&type.id==="wide"?{displayProfile:"game128-wide"}:raw.displayProfile==="game128-line"&&a.series==="fire"&&type.id==="line"?{displayProfile:"game128-line"}:raw.displayProfile==="game128-flow"&&a.series==="fire"&&type.id!=="spit"?{displayProfile:"game128-flow"}:raw.displayProfile==="game128-edge"&&C.breathEdgeSeries.includes(a.series)?{displayProfile:"game128-edge"}:raw.displayProfile==="game128"?{displayProfile:"game128"}:{})};
 return {attack:a.id,hit:"none",strength,count:1,shapeMode,impact,blastShape};
}
function elementalBuild(o,a){
 const size=o.strength==="light"?"small":o.strength==="heavy"?"large":"normal";
 if(o.blastShape>=6){
  if(a.burstOnly){
   const c=C.burstV30Sample(a.series,size,o.blastShape),r=C.compile(c);
   return {id:idFor(o),name:c.name,category:a.category,duration:c.duration,color:"#ff8634",note:"属性別大型炸裂 v"+(o.blastShape>=8?"31":"30")+"／"+blastShapes[o.blastShape],options:o,source:r.source,composition:r.composition};
  }
  const base=elementalBuild({...o,impact:false,blastShape:a.blastShapes[0]},a);
  const c=C.attachBurstV30(base.composition,a.series,size,o.blastShape),r=C.compile(c);
  return {...base,id:idFor(o),name:c.name,duration:c.duration,note:base.note+"／"+blastShapes[o.blastShape]+" v"+(o.blastShape>=8?"31":"30")+"（独立炸裂・合成枠外可）",options:o,source:r.source,composition:r.composition};
 }
 const c=o.breathType?(o.displayProfile==="game128-attribute-v29"?C.breathAttributeV29Sample(a.series,o.breathType,o.impact,o.blastShape):o.displayProfile==="game128-ring-line"?C.breathRingLineSample(a.series,o.breathType,o.impact,o.blastShape):o.displayProfile==="game128-spiral-line"?C.breathSpiralLineSample(a.series,o.breathType,o.impact,o.blastShape):o.displayProfile==="game128-wind-ragged-drill"?C.breathWindRaggedDrillSample(a.series,o.breathType,o.impact,o.blastShape):o.displayProfile==="game128-wind-distinct-drill"?C.breathWindDistinctDrillSample(a.series,o.breathType,o.impact,o.blastShape):o.displayProfile==="game128-wind-pulse-drill"?C.breathWindPulseDrillSample(a.series,o.breathType,o.impact,o.blastShape):o.displayProfile==="game128-wind-rapid-drill"?C.breathWindRapidDrillSample(a.series,o.breathType,o.impact,o.blastShape):o.displayProfile==="game128-wind-vortex-drill"?C.breathWindVortexDrillSample(a.series,o.breathType,o.impact,o.blastShape):o.displayProfile==="game128-wind-dense-drill"?C.breathWindDenseDrillSample(a.series,o.breathType,o.impact,o.blastShape):o.displayProfile==="game128-wind-drill"?C.breathWindDrillSample(a.series,o.breathType,o.impact,o.blastShape):o.displayProfile==="game128-wind-turbulence"?C.breathWindTurbulenceSample(a.series,o.breathType,o.impact,o.blastShape):o.displayProfile==="game128-wind-axis"?C.breathWindAxisSample(a.series,o.breathType,o.impact,o.blastShape):o.displayProfile==="game128-wind-stack"?C.breathWindStackSample(a.series,o.breathType,o.impact,o.blastShape):o.displayProfile==="game128-wind-disk"?C.breathWindDiskSample(a.series,o.breathType,o.impact,o.blastShape):o.displayProfile==="game128-tip-lightning"?C.breathTipLightningSample(a.series,o.breathType,o.impact,o.blastShape):o.displayProfile==="game128-scaled-lightning"?C.breathScaledLightningSample(a.series,o.breathType,o.impact,o.blastShape):o.displayProfile==="game128-peripheral-lightning"?C.breathPeripheralLightningSample(a.series,o.breathType,o.impact,o.blastShape):o.displayProfile==="game128-gigantic-lightning"?C.breathGiganticLightningSample(a.series,o.breathType,o.impact,o.blastShape):o.displayProfile==="game128-spell-lightning"?C.breathSpellLightningSample(a.series,o.breathType,o.impact,o.blastShape):o.displayProfile==="game128-lightning"?C.breathLightningSample(a.series,o.breathType,o.impact,o.blastShape):o.displayProfile==="game128-wind-vortex"?C.breathWindVortexSample(a.series,o.breathType,o.impact,o.blastShape):o.displayProfile==="game128-element-flow"?C.breathElementFlowSample(a.series,o.breathType,o.impact,o.blastShape):o.displayProfile==="game128-wide"?C.breathWideSample(a.series,o.breathType,o.impact,o.blastShape):o.displayProfile==="game128-line"?C.breathLineSample(a.series,o.breathType,o.impact,o.blastShape):o.displayProfile==="game128-flow"?C.breathFlowSample(a.series,o.breathType,o.impact,o.blastShape):o.displayProfile==="game128-edge"?C.breathEdgeSample(a.series,o.breathType,o.impact,o.blastShape):(["game128-attribute-v29","game128","game128-wind-disk","game128-wind-vortex","game128-lightning","game128-spell-lightning","game128-gigantic-lightning","game128-peripheral-lightning","game128-scaled-lightning","game128-tip-lightning"].includes(o.displayProfile))?C.breathGameSample(a.series,o.breathType,o.impact,o.blastShape):C.breathFourSample(a.series,o.breathType,o.impact,o.blastShape)):C.elementalBreathSample(a.series,size,o.shapeMode,o.impact,a.burstOnly,o.blastShape);
 const r=C.compile(c);
 return {id:idFor(o),name:c.name,category:a.category,duration:c.duration,color:"#ff8634",note:"物理攻撃・"+a.category+" / "+a.name+" / "+(a.burstOnly?blastShapes[o.blastShape]:(o.breathType?C.breathTypes.find(t=>t.id===o.breathType).name:elementalShapes[o.shapeMode])+(o.impact?" ＋ "+blastShapes[o.blastShape]+"着弾炸裂":""))+"。横視点・制作試作。部品制作と共通GLSL。"+((o.displayProfile==="game128-attribute-v29"&&(o.breathType!=="spit"||a.series==="ice")||["game128-edge","game128-flow","game128-line","game128-wide","game128-element-flow","game128-wind-stack","game128-wind-axis","game128-wind-turbulence","game128-wind-drill","game128-wind-dense-drill","game128-wind-vortex-drill","game128-wind-rapid-drill","game128-wind-pulse-drill","game128-wind-distinct-drill","game128-wind-ragged-drill","game128-spiral-line","game128-ring-line"].includes(o.displayProfile)||["game128-wind-vortex","game128-lightning","game128-spell-lightning","game128-gigantic-lightning","game128-peripheral-lightning","game128-scaled-lightning","game128-tip-lightning"].includes(o.displayProfile)&&o.breathType!=="spit")?" "+C.breathEdgeLabel(o.breathType)+(o.impact?"／炸裂は独立部品（合成枠外可）":""):(["game128-attribute-v29","game128","game128-wind-disk","game128-wind-vortex","game128-lightning","game128-spell-lightning","game128-gigantic-lightning","game128-peripheral-lightning","game128-scaled-lightning","game128-tip-lightning"].includes(o.displayProfile))?" "+C.breathGameLabel(o.breathType):""),options:o,source:r.source,composition:r.composition,...((o.displayProfile==="game128-attribute-v29"&&(o.breathType!=="spit"||a.series==="ice")||["game128-edge","game128-flow","game128-line","game128-wide","game128-element-flow","game128-wind-stack","game128-wind-axis","game128-wind-turbulence","game128-wind-drill","game128-wind-dense-drill","game128-wind-vortex-drill","game128-wind-rapid-drill","game128-wind-pulse-drill","game128-wind-distinct-drill","game128-wind-ragged-drill","game128-spiral-line","game128-ring-line"].includes(o.displayProfile)||["game128-wind-vortex","game128-lightning","game128-spell-lightning","game128-gigantic-lightning","game128-peripheral-lightning","game128-scaled-lightning","game128-tip-lightning"].includes(o.displayProfile)&&o.breathType!=="spit")?{gameDisplay:C.breathEdgeInfo(o.breathType)}:(["game128-attribute-v29","game128","game128-wind-disk","game128-wind-vortex","game128-lightning","game128-spell-lightning","game128-gigantic-lightning","game128-peripheral-lightning","game128-scaled-lightning","game128-tip-lightning"].includes(o.displayProfile))?{gameDisplay:C.breathGameInfo(o.breathType)}:{})};
}

function options(raw={}){const ea=find(elementalChoices,raw.attack);if(ea)return elementalOptions(raw,ea);const a=find(attacks,raw.attack)||attacks[0],h=find(hits,raw.hit)||hits[0],s=find(strengths,raw.strength)||strengths[1];let count=Math.max(1,Math.min(4,Math.round(Number(raw.count)||1)));if(a.id==="rapid")count=Math.max(2,count);if(a.id==="brush-combo")count=Math.max(3,count);if(brushRecipes[a.id]||isThrustII(a.id))count=Math.max(recipeMinimum(a.id),count);if(a.id==="cross")count=2;if(a.id==="hit-only")count=1;return {attack:a.id,hit:a.id==="hit-only"&&h.id==="none"?"flash":h.id,strength:s.id,count,...(isThrustII(a.id)&&!isThrustIITrialAttack(a.id)&&raw.thrustStyle!=="base"&&thrustStyles.some(v=>v.id===raw.thrustStyle)?{thrustStyle:raw.thrustStyle}:{})};}
function idFor(raw){const o=options(raw);if(o.breathType)return [o.displayProfile==="game128-attribute-v29"?"physical-breath-v29":o.displayProfile==="game128-ring-line"?"physical-breath-v28":o.displayProfile==="game128-spiral-line"?"physical-breath-v27":o.displayProfile==="game128-wind-ragged-drill"?"physical-breath-v26":o.displayProfile==="game128-wind-distinct-drill"?"physical-breath-v25":o.displayProfile==="game128-wind-pulse-drill"?"physical-breath-v24":o.displayProfile==="game128-wind-rapid-drill"?"physical-breath-v23":o.displayProfile==="game128-wind-vortex-drill"?"physical-breath-v22":o.displayProfile==="game128-wind-dense-drill"?"physical-breath-v21":o.displayProfile==="game128-wind-drill"?"physical-breath-v20":o.displayProfile==="game128-wind-turbulence"?"physical-breath-v19":o.displayProfile==="game128-wind-axis"?"physical-breath-v18":o.displayProfile==="game128-wind-stack"?"physical-breath-v17":o.displayProfile==="game128-wind-disk"?"physical-breath-v16":o.displayProfile==="game128-tip-lightning"?"physical-breath-v15":o.displayProfile==="game128-scaled-lightning"?"physical-breath-v14":o.displayProfile==="game128-peripheral-lightning"?"physical-breath-v13":o.displayProfile==="game128-gigantic-lightning"?"physical-breath-v12":o.displayProfile==="game128-spell-lightning"?"physical-breath-v11":o.displayProfile==="game128-lightning"?"physical-breath-v10":o.displayProfile==="game128-wind-vortex"?"physical-breath-v9":o.displayProfile==="game128-element-flow"?"physical-breath-v8":o.displayProfile==="game128-wide"?"physical-breath-v7":o.displayProfile==="game128-line"?"physical-breath-v6":o.displayProfile==="game128-flow"?"physical-breath-v5":o.displayProfile==="game128-edge"?"physical-breath-v4":(["game128-attribute-v29","game128","game128-wind-disk","game128-wind-vortex","game128-lightning","game128-spell-lightning","game128-gigantic-lightning","game128-peripheral-lightning","game128-scaled-lightning","game128-tip-lightning"].includes(o.displayProfile))?"physical-breath-v3":"physical-breath-v2",o.attack,o.breathType,o.impact?1:0,o.blastShape].join("_");if(find(elementalChoices,o.attack))return ["physical-elemental-v1",o.attack,o.strength,o.shapeMode,o.impact?1:0,o.blastShape].join("_");return ["physical-v1",o.attack,o.hit,o.strength,o.count,...(o.thrustStyle?[o.thrustStyle]:[])].join("_");}
function fromId(id){if(typeof id!=="string")return null;const v2=id.match(/^physical-breath-v(29|28|27|26|25|24|23|22|21|20|19|18|17|16|15|14|13|12|11|10|[23456789])_([a-z-]+)_(spit|breath|wide|line)_([01])_([0-9])$/);if(v2){const a=find(elementalChoices,v2[2]);if(!a||a.burstOnly)return null;const o=elementalOptions({breathType:v2[3],impact:v2[4]==="1",blastShape:Number(v2[5]),displayProfile:v2[1]==="29"?"game128-attribute-v29":v2[1]==="28"?"game128-ring-line":v2[1]==="27"?"game128-spiral-line":v2[1]==="26"?"game128-wind-ragged-drill":v2[1]==="25"?"game128-wind-distinct-drill":v2[1]==="24"?"game128-wind-pulse-drill":v2[1]==="23"?"game128-wind-rapid-drill":v2[1]==="22"?"game128-wind-vortex-drill":v2[1]==="21"?"game128-wind-dense-drill":v2[1]==="20"?"game128-wind-drill":v2[1]==="19"?"game128-wind-turbulence":v2[1]==="18"?"game128-wind-axis":v2[1]==="17"?"game128-wind-stack":v2[1]==="16"?"game128-wind-disk":v2[1]==="15"?"game128-tip-lightning":v2[1]==="14"?"game128-scaled-lightning":v2[1]==="13"?"game128-peripheral-lightning":v2[1]==="12"?"game128-gigantic-lightning":v2[1]==="11"?"game128-spell-lightning":v2[1]==="10"?"game128-lightning":v2[1]==="9"?"game128-wind-vortex":v2[1]==="8"?"game128-element-flow":v2[1]==="7"?"game128-wide":v2[1]==="6"?"game128-line":v2[1]==="5"?"game128-flow":v2[1]==="4"?"game128-edge":v2[1]==="3"?"game128":undefined},a);return idFor(o)===id?o:null;}const e=id.match(/^physical-elemental-v1_([a-z-]+)_(light|normal|heavy)_([0-4])_([01])_([0-9])$/);if(e){const a=find(elementalChoices,e[1]);if(!a||a.variant)return null;const o=elementalOptions({strength:e[2],shapeMode:Number(e[3]),impact:e[4]==="1",blastShape:Number(e[5])},a);return idFor(o)===id?o:null;}const m=id.match(/^physical-v1_([a-z-]+)_([a-z-]+)_([a-z-]+)_([1-4])(?:_([a-z-]+))?$/);if(!m||!find(attacks,m[1])||!find(hits,m[2])||!find(strengths,m[3]))return null;const o=options({attack:m[1],hit:m[2],strength:m[3],count:Number(m[4]),thrustStyle:m[5]});return m[5]&&idFor(o)!==id?null:o;}
// Depth is local to the authored motion, not the left/right position on screen.
const depthParts={spin:{part:"melee-slash-spin",split(body,side){const key="float env=smoothstep(0.,.045,h)*(1.-smoothstep(.72,1.,h));";if(!body.includes(key))throw Error("spin depth anchor missing");const mask=side==="back"?"(1.-step(0.,sin(ang)))":"step(0.,sin(ang))";return body.replace(key,key+"env*="+mask+";").replace("birth=max(birth,root);",side==="back"?"birth=max(birth,0.);":"birth=max(birth,root);");}}};
function depthMode(id){return depthParts[id]||brushRecipes[id]?.spin?"both":"front";}
function build(raw={},side="combined"){if(isThrustII(raw.attack)&&find(attacks,raw.attack))return buildThrustRecipe(raw);if(brushRecipes[raw.attack])return buildBrushRecipe(raw,side);const ea=find(elementalChoices,raw.attack);if(ea)return elementalBuild(elementalOptions(raw,ea),ea);
 const o=options(raw),original=find(attacks,o.attack),a=original.id==="fang"?{...original,part:"fang-side-interlock"}:meleeBase[original.id]?{...original,part:meleeBase[original.id].part}:original,h=find(hits,o.hit),s=find(strengths,o.strength),parts=[],old=a.part.startsWith("physical-"),step=a.id.startsWith("dash-")?a.duration*.22:a.category==="打撃"?.22:a.category==="射撃"?.14:.18;
 // Only stage the additional parts referenced by this attack, not the entire catalog.
 const needed=new Set([a.part==="none"||old?"":"attackfx-"+a.part]);
 if(["heavy-impact","piercing-impact"].includes(h.id))needed.add("attackfx-hit-"+h.id);
 if(a.id==="blunt-crater")needed.add("attackfx-ground-crater");
 const depth=depthParts[a.id],split=depth&&["back","front","hit"].includes(side);
 const defs=definitions.filter(d=>needed.has(d.id)).map(d=>split&&side!=="hit"&&d.id==="attackfx-"+depth.part?{...d,body:depth.split(d.body,side)}:d);
 return C.withDefinitions(defs,()=>{
  let duration=.2;
  const ms=v=>Math.round(v*1000)/1000;
  const add=(part,begin,end,rotation=0,scale=1,x=0,y=0,opacity=1)=>{begin=ms(begin);end=ms(end);const p=C.instance(part,"p"+parts.length,begin,end,1);p.rotation=rotation;p.scale=scale;p.opacity=opacity;p.x=p.endX=x;p.y=p.endY=y;if("powerScale" in p.params)p.params.powerScale=s.power;parts.push(p);duration=Math.max(duration,end);};
  if(a.part!=="none"){
   if(old&&o.count===1){const part=a.part+"-1",d=C.get(part,1);add(part,0,d.duration,a.rotation,s.scale);}
   else for(let i=0;i<o.count;i++){
    const begin=i*step,part=old?a.part+"-1":"attackfx-"+a.part,d=old?C.get(part,1).duration:a.duration;
    const placement=comboPlacement(a,o.count,i,s.scale);
    add(part,begin,begin+d,placement?placement.rotation:a.id==="cross"?(i===0?-38:52):a.rotation,placement?.scale??s.scale*(a.id==="wave-large"?1.24:1),placement?.x??0,placement?.y??0,placement?.opacity??1);
    if(placement?.flipY)parts[parts.length-1].flipY=true;
   }
  }
  if(h.id!=="none"){const special=["heavy-impact","piercing-impact"].includes(h.id),part=special?"attackfx-hit-"+h.id:"hit-"+h.id,d=C.get(part,1);for(let i=0;i<o.count;i++){
   const ranged=["射撃","投擲","斬撃波"].includes(a.category),placement=comboPlacement(a,o.count,i,s.scale);
   const begin=a.part==="none"?0:i*step+a.duration*(placement?placement.approach:ranged?.82:a.category==="打撃"?.48:.55);
   add(part,begin,sweptStyle(a.id)?i*step+a.duration*sweptStyle(a.id).oldPeak+d.duration:begin+d.duration,special&&placement?placement.rotation:0,(a.part==="none"?1:sweptStyle(a.id)?sweptHitScale:.74)*(placement?.scale??s.scale),placement?placement.targetX:a.part==="none"?0:ranged?.50:a.category==="打撃"?.14:.04,placement?.targetY??0,placement?.opacity??1);
  }}
  if((a.id==="bomb"||a.id==="shot-blast")&&h.id==="none"){for(let i=0;i<o.count;i++){const placement=comboPlacement(a,o.count,i,s.scale),begin=i*step+a.duration*(placement?.approach??.8),x=placement?.targetX??.5,y=placement?.targetY??0;add("hit-ring",begin,begin+.40,0,s.scale,x,y);add("hit-dust",begin,begin+.65,0,s.scale,x,y);}}
  if(a.id==="blunt-crater"){for(let i=0;i<o.count;i++){const pos=comboPlacement(a,o.count,i,s.scale),begin=i*step+a.duration*pos.approach;add("attackfx-ground-crater",begin,begin+.72,0,s.scale*.82,pos.targetX,0);}}
  const name=a.name+(o.count>1?"・"+o.count+"連撃":"")+(h.id!=="none"?"＋"+h.name:"")+(s.id!=="normal"?"（"+s.name+"）":"");
  const c=C.create(duration,"SIDE");c.name=name;c.parts=split?parts.filter(p=>side==="hit"?p.partId!=="attackfx-"+depth.part:p.partId==="attackfx-"+depth.part):parts;const compiled=C.compile(c);
  const fitLimit=sweptTrialFitLimit(o);
  const source=fitLimit===null?compiled.source:compiled.source.replace("p/=max(.1,uSize);","p/=max(.1,min(uSize,"+fl(fitLimit)+"));/* swept-trial-fit */");
  return {id:idFor(o),name,category:a.category,duration,color:a.id==="fang"?"#f1bb68":a.id.startsWith("slime-tentacle-")?"#52cbb3":a.id.startsWith("tentacle-")?"#a65b9b":"#d8e3ec",note:"物理攻撃・"+a.category+" / "+o.count+"回 / "+s.name+" / ヒット："+h.name+"。横視点・左から右。制作試作。"+(a.id==="fang"?(o.count===1?" 右向きの横から見た上下の顎が左端を支点に開閉し、左から右へ一度だけ噛みつく。":" 右向きの横から見た上下の顎が左端を支点に開閉し、左から右への噛みつきを連続して行う。"):brushVariants[a.id]?" 承認済み筆一閃部品の派生。枠内に収まるよう最大描画倍率を制限。":sweptSwordTrials[a.id]?" 剣の振り抜き・残像面の比較試作。枠内に収まるよう最大描画倍率を制限。":a.category==="斬撃"?" 中心発生・斬撃V2。":meleeBase[a.id]?" 中央ユニット基準・改修初版。":""),options:o,source,composition:compiled.composition};
 });
}
return {attacks,allAttacks,selectableAttacks,isArchivedAttack,pickerAttacks,elementalAttacks,elementalVariants,elementalShapes,breathTypes:C.breathTypes,breathGameLabel:C.breathGameLabel,breathEdgeSeries:C.breathEdgeSeries,breathSpiralLineSeries:C.breathSpiralLineSeries,breathAttributeV29Target:C.breathAttributeV29Target,burstV31Shapes:C.burstV31Shapes,breathEdgeLabel:C.breathEdgeLabel,blastShapes,hits,strengths,definitions,options,idFor,fromId,build,depthMode,impactPlacement,comboPlacement,sweptTrialFitLimit,brushRecipePlan,brushRecipeMinimum,thrustRecipePlan,thrustRecipeMinimum,recipeMinimum,thrustIIVisualBound,thrustStyles};
})();
if(typeof module!=="undefined")module.exports=PhysicalCatalog;
