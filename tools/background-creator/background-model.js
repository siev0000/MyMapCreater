(function(root){const layers=["ground","background","sky"],names={ground:"足場",background:"背景",sky:"空"},defaults={schema:1,theme:"grassland",width:1024,height:384,pixel:2,seed:21,grass:65,hills:45,trees:35,clouds:45,groundHeight:20,period:"day",speed:80,visible:{ground:true,background:true,sky:true},code:{}};
const limits={width:[256,2048],height:[128,1024],pixel:[1,8],seed:[0,99999],grass:[0,100],hills:[0,100],trees:[0,100],clouds:[0,100],groundHeight:[10,40],speed:[0,300]};
function normalize(raw={}){const s={...defaults,visible:{...defaults.visible},code:{}};for(const [k,[lo,hi]] of Object.entries(limits)){if(raw[k]!=null&&raw[k]!==""&&Number.isFinite(Number(raw[k])))s[k]=Math.round(Math.max(lo,Math.min(hi,Number(raw[k]))));}if(Object.prototype.hasOwnProperty.call(themes,raw.theme))s.theme=raw.theme;if(["day","sunset","night"].includes(raw.period))s.period=raw.period;for(const k of layers){if(typeof raw.visible?.[k]==="boolean")s.visible[k]=raw.visible[k];if(typeof raw.code?.[k]==="string"&&raw.code[k].trim()){if(raw.code[k].length>100000)throw Error("GLSLは100,000文字以内");s.code[k]=raw.code[k];}}return s;}
const common=`
varying vec2 vUv;
uniform vec2 uResolution;
uniform float uSeed,uGrass,uHills,uTrees,uClouds,uGround,uPeriod;
const float TAU=6.283185307;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7))+uSeed*.013)*43758.5453);}
float cell(vec2 p,float n){return hash(vec2(mod(p.x,n),p.y));}
float noise(vec2 p,float n){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(cell(i,n),cell(i+vec2(1.,0.),n),f.x),mix(cell(i+vec2(0.,1.),n),cell(i+vec2(1.,1.),n),f.x),f.y);}
float tex(vec2 p,float n){return .55*noise(p,n)+.28*noise(p*2.,n*2.)+.12*noise(p*4.,n*4.)+.05*noise(p*8.,n*8.);}
vec3 shade(vec3 c){if(uPeriod>1.5)return c*vec3(.36,.51,.79);if(uPeriod>.5)return c*vec3(1.,.79,.61);return c;}
float hill(float x,float layer){float a=TAU*x;return .30+layer*.105+uHills*(.04*sin(a*2.+layer*1.7+uSeed*.021)+.025*sin(a*3.-layer+uSeed*.011)+.012*cos(a*5.+layer*2.));}
`;
const sources={ground:common+`
void main(){vec2 p=vUv;float y=p.y-uGround;float blade=cell(vec2(floor(p.x*220.),3.),220.);float tuft=noise(vec2(p.x*48.,1.),48.);float top=.003+uGrass*.019*pow(blade,2.)*(.3+.7*tuft);if(y>top){gl_FragColor=vec4(0.);return;}
float n=tex(vec2(p.x*64.,p.y*24.),64.);vec3 c=mix(vec3(.20,.125,.075),vec3(.59,.39,.22),n);float rock=noise(vec2(p.x*88.,p.y*34.),88.);c=mix(c,vec3(.65,.49,.32),smoothstep(.67,.81,rock)*.65);c*=.72+.28*smoothstep(-uGround,0.,y);float edge=-.032-.012*noise(vec2(p.x*94.,2.),94.);if(y>edge){c=mix(vec3(.13,.30,.105),vec3(.38,.62,.16),n);c=mix(c,vec3(.66,.78,.25),smoothstep(-.012,.002,y)*(.48+.35*blade));}gl_FragColor=vec4(shade(c),1.);}
`,background:common+`
void main(){vec2 p=vUv;vec4 outc=vec4(0.);for(int i=3;i>=0;i--){float k=float(i),top=hill(p.x,k)+uGround*.35;float n=tex(vec2(p.x*32.,p.y*13.+k*5.),32.);vec3 farc=mix(vec3(.32,.53,.59),vec3(.55,.69,.66),n),nearc=mix(vec3(.18,.37,.18),vec3(.47,.62,.25),n);if(p.y<=top)outc=vec4(shade(mix(nearc,farc,k/3.)),1.);}
for(int i=-1;i<=1;i++){float n=32.,ix=floor(p.x*n)+float(i),r=cell(vec2(ix,9.),n);float cx=(ix+.5+(r-.5)*.54)/n,ty=hill(cx,0.)+uGround*.35-.012,sz=.026+.035*cell(vec2(ix,8.),n);if(r<uTrees){vec2 z=vec2((p.x-cx)*uResolution.x/uResolution.y,p.y-ty);float trunk=step(abs(z.x),sz*.075)*step(0.,z.y)*step(z.y,sz*.62);float crown=length((z-vec2(0.,sz*.68))/vec2(sz*.50,sz*.57));if(trunk>.5)outc=vec4(shade(vec3(.29,.23,.13)),1.);if(crown<1.+.17*noise(vec2(p.x*128.,p.y*64.),128.))outc=vec4(shade(mix(vec3(.12,.30,.16),vec3(.32,.49,.20),clamp(z.y/sz*.8,0.,1.))),1.);}}gl_FragColor=outc;}
`,sky:common+`
void main(){vec2 p=vUv;vec3 a=vec3(.20,.52,.82),b=vec3(.76,.88,.94);if(uPeriod>.5){a=vec3(.28,.25,.48);b=vec3(.98,.65,.39);}if(uPeriod>1.5){a=vec3(.035,.065,.17);b=vec3(.20,.29,.44);}vec3 c=mix(b,a,pow(p.y,.7));float n=tex(vec2(p.x*8.,p.y*5.),8.);float band=smoothstep(.24,.40,p.y)*(1.-smoothstep(.87,1.,p.y));float cloud=smoothstep(.83-uClouds*.38,.91-uClouds*.38,n)*band*step(.001,uClouds);vec3 cc=mix(vec3(.60,.72,.84),vec3(.99,.98,.91),smoothstep(.42,.75,n));if(uPeriod>.5)cc=mix(vec3(.53,.38,.52),vec3(1.,.77,.59),n);if(uPeriod>1.5){cc=vec3(.22,.27,.39);vec2 s=vec2(p.x*160.,p.y*70.);c+=vec3(.75,.78,.70)*step(.987,cell(floor(s),160.))*(1.-step(.12,length(fract(s)-.5)));}gl_FragColor=vec4(mix(c,cc,cloud),1.);}
`};

const themeRows=[["grassland","平地（草原）","grass","grass","clear"],["forest","森","grass","forest","clear"],["hills","丘陵","grass","hills","clear"],["mountain","山岳","rock","mountain","clear"],["lake","湖","water","lake","clear"],["river","河川","water","river","clear"],["great-river","大河","water","greatRiver","clear"],["sea","海","sea","sea","clear"],["wasteland","荒野","dry","wasteland","dust"],["desert","砂漠","sand","desert","dust"],["swamp","沼地","swamp","swamp","mist"],["wetland","湿地","wet","wetland","mist"],["canyon","峡谷","rock","canyon","dust"],["cave","洞窟","rock","cave","cave"],["snow","雪原","snow","snow","cold"],["volcano","火山","ash","volcano","ash"],["lava","溶岩","lava","lava","ash"],["death-fog","死の霧","dead","dead","death"],["herbs","薬草の群生地","herbs","grass","clear"],["gold-mine","金山","gold","mountain","clear"],["silver-vein","銀鉱脈","silver","cave","cave"],["gem-vein","宝石脈","gem","cave","cave"],["spring","水脈","wet","spring","clear"],["battlefield","戦場後","battle","battle","dust"],["road-1","道路1","dirtRoad","grass","clear"],["road-2","道路2","stoneRoad","hills","clear"],["road-3","道路3","pavedRoad","grass","clear"],["sun-mountain","太陽の山","gold","sunMountain","sun"],["twilight-tree","黄昏の樹","herbs","giantTree","twilight"],["star-crater","星の火口","gem","crater","star"],["cosmic-sea","宇宙の海","cosmic","cosmicSea","star"],["acid-swamp","酸の沼","acid","acid","mist"],["poison-swamp","毒沼","poison","poison","death"],["fog-valley","常霧の谷","wet","canyon","mist"],["fumarole","噴気地帯","ash","fumarole","ash"],["extreme-cold","極寒地帯","ice","snow","cold"],["miasma","瘴気地帯","dead","ruins","death"],["rock-field","岩場","rock","rockField","clear"],["rock-wall","岩壁","rock","rockWall","clear"],["underwater","海域","sand","sea","clear"],["cosmic-sea-inner","宇宙の海・内部","cosmic","cosmicSea","star"],["twilight-tree-inner","黄昏の樹・内部","herbs","giantTree","twilight"],["star-crater-inner","星の火口・内部","rock","crater","ash"],["sun-mountain-inner","太陽の山・内部","gold","sunMountain","cave"],["twilight-tree-top","黄昏の樹・上部","herbs","giantTree","twilight"],["sun-mountain-summit","太陽の山・頂上","gold","sunMountain","sun"]];
const themes=Object.fromEntries(themeRows.map(([id,name,ground,background,sky])=>[id,{id,name,ground,background,sky}]));
const groundPal={"grass":["#3a2819","#8c6240","#35612c","#91bd48"],"rock":["#292d35","#77717a","#4e4d51","#a3a09a"],"dry":["#53372a","#a58359","#89623b","#bc9a68"],"sand":["#9b663b","#d8b574","#c69a5b","#f5d8a1"],"snow":["#52677b","#9bb4c9","#c5dce6","#f5fbff"],"ice":["#294f75","#6297ba","#8bc8e2","#d9f5ff"],"ash":["#252129","#645057","#514048","#9a7770"],"dead":["#26232e","#58505c","#4c4b42","#7a7664"],"herbs":["#392e25","#896444","#326a42","#a0ce69"],"gold":["#302a23","#827053","#786341","#dbb84e"],"silver":["#30343f","#6e7c8c","#6e8196","#d2e5ee"],"gem":["#252538","#625875","#5b4e92","#99d9f2"],"battle":["#332822","#775944","#4e4434","#988063"],"dirtRoad":["#4f3724","#98714c","#937452","#be9b72"],"stoneRoad":["#383d40","#7d807d","#727977","#b2b9ac"],"pavedRoad":["#30323a","#61666d","#777a82","#b5b8bb"],"wet":["#2d3930","#697553","#426f58","#8aa77a"],"swamp":["#26372d","#52604a","#3e6650","#76975e"],"water":["#15465e","#478c99","#519ea5","#a8dde0"],"sea":["#123354","#326ca2","#478bc1","#c6e9ef"],"lava":["#35191c","#793329","#c74b21","#ffe16c"],"acid":["#303c15","#597820","#8cbf25","#e0fc75"],"poison":["#30223e","#644576","#9352a3","#e5a0d8"],"cosmic":["#15132f","#343771","#5864b3","#9ee5ff"]},backPal={"forest":["#769c85","#365f43","#214b37"],"hills":["#8aa99c","#779c5a","#4c7436"],"mountain":["#9ba8b5","#697b86","#4c535b"],"lake":["#91b8bc","#689d91","#427f79"],"river":["#9abca7","#6b985e","#477d61"],"greatRiver":["#94b7bd","#568891","#387b8f"],"sea":["#7daabb","#527f9c","#315e8d"],"wasteland":["#ab9483","#94775b","#76533a"],"desert":["#e4c18a","#cda16b","#a97944"],"swamp":["#819b85","#496c53","#354a40"],"wetland":["#92b5ac","#618e76","#4e794e"],"canyon":["#b49b8d","#976e57","#704c3d"],"cave":["#69677c","#474459","#292a39"],"snow":["#b0c7dc","#83a9c0","#6287a7"],"volcano":["#958086","#60444b","#3c303b"],"lava":["#94706b","#713e39","#40272d"],"dead":["#9a97a3","#656377","#403d4f"],"grass":["#96b5a3","#739b68","#4c733e"],"spring":["#9ebeb7","#629d9a","#448075"],"battle":["#a69b88","#807361","#51463c"],"sunMountain":["#e1bd91","#ac936d","#766047"],"giantTree":["#b2a0b0","#715c70","#4e4b54"],"crater":["#77779f","#535575","#363a55"],"cosmicSea":["#626b9e","#434d8c","#29345f"],"acid":["#a6ba72","#7c9146","#465933"],"poison":["#b39ac0","#735a87","#493f5c"],"fumarole":["#ad9992","#7f6761","#503f42"],"ruins":["#90839a","#686075","#40394c"],"rockField":["#aaa6a2","#82817d","#56595c"],"rockWall":["#9d9fa6","#747780","#4b4c57"]},skyPal={"clear":["#347fca","#cce5ed","#eaf3f4"],"dust":["#8a9eaf","#ecd2a5","#f5dbb5"],"mist":["#77989d","#d7e2cc","#e9eedf"],"cave":["#141724","#373344","#5f5264"],"cold":["#658ba9","#dce9f3","#f2f8ff"],"ash":["#403e56","#b68a83","#9f8c8e"],"death":["#39384f","#a09cae","#c7bfd2"],"sun":["#bb8a67","#ffe1a1","#fff2ca"],"twilight":["#595477","#e9a5aa","#f4bdc3"],"star":["#141b44","#4b3f79","#828ac3"]};
const color=h=>"vec3("+[1,3,5].map(i=>(parseInt(h.slice(i,i+2),16)/255).toFixed(5)).join(",")+")";
function groundSource(mode){const [a,b,c,d]=groundPal[mode].map(color);const water=["water","sea","swamp","wet","acid","poison","cosmic","lava"].includes(mode);
let top=water?"float wave=.003*sin(TAU*p.x*12.)+.002*sin(TAU*p.x*27.);if(y>wave){gl_FragColor=vec4(0.);return;}":"float rough=.003+.005*noise(vec2(p.x*120.,4.),120.);if(y>rough){gl_FragColor=vec4(0.);return;}";
if(["grass","herbs","dead"].includes(mode))top="float rough=.003+uGrass*.02*pow(cell(vec2(floor(p.x*220.),3.),220.),2.);if(y>rough){gl_FragColor=vec4(0.);return;}";
let detail="float n=tex(vec2(p.x*64.,p.y*24.),64.);vec3 c=mix(A,B,n);float rock=noise(vec2(p.x*96.,p.y*40.),96.);c=mix(c,D,smoothstep(.68,.82,rock)*.45);if(y>-.035-.008*noise(vec2(p.x*84.,2.),84.))c=mix(C,D,n);";
if(water)detail="float n=tex(vec2(p.x*40.,p.y*19.),40.);vec3 c=mix(A,B,n);float waves=abs(sin(TAU*(p.y*45.+.25*noise(vec2(p.x*16.,p.y*4.),16.))));c=mix(c,C,smoothstep(.86,.99,waves)*.65);if(y>-.013)c=mix(C,D,.3+.5*n);";
if(mode==="lava"||mode==="acid"||mode==="poison")detail+="float f=abs(noise(vec2(p.x*27.,p.y*19.),27.)-.5);c=mix(c,D,(1.-smoothstep(.015,.085,f))*.8);";
if(mode==="cosmic")detail+="vec2 st=vec2(p.x*110.,p.y*46.);c=mix(c,D,step(.975,cell(floor(st),110.))*(1.-step(.20,length(fract(st)-.5))));";
if(mode==="sand")detail+="float ripple=.5+.5*sin(TAU*(p.y*29.+.32*noise(vec2(p.x*12.,p.y*5.),12.)));c=mix(c,D,ripple*.22);";
if(["gold","silver","gem","ice"].includes(mode))detail+="vec2 grid=vec2(p.x*70.,p.y*28.);vec2 z=fract(grid)-.5;float ore=step(.79,cell(floor(grid),70.))*(1.-step(.31,abs(z.x)+abs(z.y)*.8));c=mix(c,D,ore);";
if(mode==="herbs")detail+="vec2 z=vec2(p.x*115.,(y+.005)*100.);float flower=step(.82,cell(vec2(floor(z.x),9.),115.))*step(abs(fract(z.x)-.5),.22)*step(abs(z.y),.35);c=mix(c,vec3(.94,.81,.43),flower);";
if(mode==="stoneRoad"||mode==="pavedRoad")detail+="if(y>-.065){vec2 grid=vec2(p.x*"+(mode==="stoneRoad"?"42.":"24.")+",y*42.);grid.x+=.5*mod(floor(grid.y),2.);vec2 q=fract(grid);float seam=step(.055,q.x)*step(.08,q.y);c=mix(A,mix(C,D,cell(floor(grid),"+(mode==="stoneRoad"?"42.":"24.")+")),seam);}";
if(mode==="dirtRoad")detail+="if(y>-.055)c=mix(C,D,noise(vec2(p.x*38.,p.y*21.),38.));";
return common+"\nconst vec3 A="+a+",B="+b+",C="+c+",D="+d+";\nvoid main(){vec2 p=vUv;float y=p.y-uGround;"+top+detail+"gl_FragColor=vec4(shade(c),1.);}";
}
function backgroundSource(mode){const [a,b,c]=backPal[mode].map(color);let shape="float top=hill(p.x,k)+uGround*.35;";
const mountain=["mountain","snow","sunMountain","volcano","lava","crater","rockField","rockWall","canyon"].includes(mode);
if(mountain)shape="float ridge=1.-abs(2.*fract(p.x*(3.+k)+k*.13)-1.);float top=.24+k*.11+uGround*.25+uHills*(.24*ridge+.06*noise(vec2(p.x*18.,k),18.));";
if(mode==="canyon"||mode==="rockWall")shape="float cliff=step(.38,noise(vec2(p.x*8.,k*3.),8.));float top=.25+k*.11+uHills*.25*cliff;";
if(mode==="desert")shape="float top=.25+k*.105+uHills*(.105*sin(TAU*p.x*(2.+k)+k)+.03*cos(TAU*p.x*7.+k));";
if(["lake","river","greatRiver","sea","cosmicSea","spring"].includes(mode))shape="float top=.26+k*.07+uHills*.07*sin(TAU*p.x*(2.+k)+k);";
if(mode==="sea"||mode==="cosmicSea")shape="float top=.25+k*.025+.007*sin(TAU*p.x*(9.+k));";
if(mode==="cave")shape="float top=.16+k*.035+.04*sin(TAU*p.x*(3.+k));";
let extra="";
if(["forest","grass","hills","wetland","swamp","dead","river","lake","spring","acid","poison"].includes(mode)){const density=mode==="forest"?"min(1.,uTrees*2.+.25)":"uTrees";const size=mode==="forest"?".12+.13*cell(vec2(ix,8.),n)":".035+.05*cell(vec2(ix,8.),n)";
extra+="for(int i=-2;i<=2;i++){float n="+(mode==="forest"?"22.":"32.")+",ix=floor(p.x*n)+float(i),r=cell(vec2(ix,9.),n),cx=(ix+.5+(r-.5)*.5)/n,ty=hill(cx,0.)+uGround*.35-.02,sz="+size+";if(r<"+density+"){vec2 z=vec2((p.x-cx)*uResolution.x/uResolution.y,p.y-ty);float trunk=step(abs(z.x),sz*.07)*step(0.,z.y)*step(z.y,sz*.8);float crown=length((z-vec2(0.,sz*.83))/vec2(sz*.48,sz*.68));if(trunk>.5)outc=vec4(shade(B*.52),1.);if(crown<1.+.15*noise(vec2(p.x*128.,p.y*64.),128.))outc=vec4(shade(mix(C*.55,B,clamp(z.y/sz,0.,1.))),1.);}}";
}
if(["volcano","lava","fumarole"].includes(mode))extra+="for(int i=0;i<4;i++){float k=float(i),x=(k+.5)/4.;float dx=abs(fract(p.x-x+.5)-.5);float plume=exp(-dx*dx/(.001+.004*p.y))*smoothstep(.40,.66,p.y)*(1.-smoothstep(.82,1.,p.y));float n=tex(vec2(p.x*20.,p.y*10.+k),20.);vec4 sm=vec4(shade(mix(B,vec3(.70,.48,.38),n)),plume*n*.66);outc=mix(outc,vec4(sm.rgb,1.),sm.a);}";
if(mode==="cave")extra+="float ceiling=.85-.20*pow(1.-abs(2.*fract(p.x*13.)-1.),2.)-.08*noise(vec2(p.x*10.,2.),10.);if(p.y>ceiling)outc=vec4(shade(mix(C,B,tex(vec2(p.x*40.,p.y*25.),40.))),1.);";
if(mode==="giantTree")extra+="float x=(fract(p.x+.5)-.5)*uResolution.x/uResolution.y;float trunk=abs(x+.04*sin(p.y*12.));if(trunk<.045+.04*(1.-p.y)&&p.y>.28&&p.y<.89)outc=vec4(shade(B*.56),1.);float crown=length(vec2(x/.38,(p.y-.82)/.16));if(crown<1.+.15*noise(vec2(p.x*90.,p.y*70.),90.))outc=vec4(shade(mix(C,B,tex(vec2(p.x*50.,p.y*30.),50.))),1.);";
if(mode==="ruins"||mode==="battle")extra+="float ix=floor(p.x*18.),r=cell(vec2(ix,7.),18.),x=fract(p.x*18.);float top=.30+.18*r;if(r>.48&&x>.22&&x<.64&&p.y<top&&p.y>.20)outc=vec4(shade(mix(C,B,noise(vec2(p.x*120.,p.y*40.),120.))),1.);";
if(mode==="rockField"||mode==="rockWall")extra+="float i=floor(p.x*18.),r=cell(vec2(i,3.),18.);float q=abs(fract(p.x*18.)-.5);float top=.27+.26*r;if(q<.42&&p.y<top&&p.y>.18)outc=vec4(shade(mix(C,B,step(.21,q)*.65)),1.);";
if(mode==="crater")extra+="float rim=.31+.13*pow(abs(sin(TAU*p.x*2.)),.65);if(p.y<rim&&p.y>.24)outc=vec4(shade(mix(C,B,.6)),1.);";
return common+"\nconst vec3 A="+a+",B="+b+",C="+c+";\nvoid main(){vec2 p=vUv;vec4 outc=vec4(0.);for(int i=3;i>=0;i--){float k=float(i);"+shape+"float n=tex(vec2(p.x*32.,p.y*13.+k*5.),32.);vec3 col=mix(C,A,k/3.);col=mix(col,B,n*.43);"+(mountain?"col=mix(col,A,smoothstep(top-.035,top,p.y)*.35);":"")+"if(p.y<=top)outc=vec4(shade(col),1.);}"+extra+"gl_FragColor=outc;}";
}
function skySource(mode){if(mode==="clear")return sources.sky;const [a,b,c]=skyPal[mode].map(color);let extra="";
if(mode==="star")extra="vec2 s=vec2(p.x*180.,p.y*85.);col+=vec3(.6,.7,.9)*step(.976,cell(floor(s),180.))*(1.-step(.17,length(fract(s)-.5)));col+=vec3(.16,.07,.23)*tex(vec2(p.x*12.,p.y*4.),12.);";
if(mode==="mist"||mode==="death")extra="float f=tex(vec2(p.x*12.,p.y*6.),12.);col=mix(col,C,(1.-p.y)*f*.72);";
if(mode==="sun")extra="float d=length(vec2((fract(p.x+.5)-.5)*uResolution.x/uResolution.y,p.y-.72));col=mix(col,C,1.-smoothstep(.065,.083,d));col+=C*.20*exp(-d*12.);";
if(mode==="cold")extra="vec2 s=vec2(p.x*110.,p.y*44.);col=mix(col,C,step(.95,cell(floor(s),110.))*(1.-step(.19,length(fract(s)-.5))));";
return common+"\nconst vec3 A="+a+",B="+b+",C="+c+";\nvoid main(){vec2 p=vUv;vec3 col=mix(B,A,pow(p.y,.7));"+(mode==="cave"?"col=mix(col,C,tex(vec2(p.x*20.,p.y*16.),20.)*.35);":"float n=tex(vec2(p.x*8.,p.y*5.),8.);col=mix(col,C,smoothstep(.84-uClouds*.38,.92-uClouds*.38,n)*step(.001,uClouds)*.75);")+extra+(["cave","star","twilight"].includes(mode)?"":"col=shade(col);")+"gl_FragColor=vec4(col,1.);}";
}
// Gacha exploration artwork: submerged sea, distinct from the existing surface-sea theme.
const underwaterSources={
ground:common+`
void main(){
 vec2 p=vUv;float y=p.y-uGround;
 float rim=.003+.004*noise(vec2(p.x*96.,4.),96.);
 if(y>rim){gl_FragColor=vec4(0.);return;}
 float n=tex(vec2(p.x*68.,p.y*32.),68.);
 float ripple=.5+.5*sin(TAU*(p.x*20.+p.y*31.+.45*noise(vec2(p.x*12.,p.y*8.),12.)));
 vec3 c=mix(vec3(.095,.18,.22),vec3(.33,.40,.35),n);
 float sand=smoothstep(-.045,-.012,y);
 c=mix(c,mix(vec3(.25,.40,.39),vec3(.53,.61,.47),n*.8+.20*ripple),sand);
 float pebble=noise(vec2(p.x*115.,p.y*60.),115.);
 c=mix(c,vec3(.17,.29,.30),smoothstep(.73,.88,pebble)*.58);
 if(uPeriod>.5)c*=vec3(.81,.88,.95);
 if(uPeriod>1.5)c*=vec3(.61,.70,.89);
 gl_FragColor=vec4(c,1.);
}
`,
background:common+`
void main(){
 vec2 p=vUv;vec4 v=vec4(0.);
 for(int i=3;i>=0;i--){
  float k=float(i);
  float ridge=.12+.078*k+uGround*.32+uHills*(.050*sin(TAU*p.x*(2.+k)+k)+.075*noise(vec2(p.x*12.,k*3.+2.),12.));
  float grain=tex(vec2(p.x*48.,p.y*24.+k),48.);
  vec3 nearCol=mix(vec3(.08,.22,.25),vec3(.20,.36,.33),grain);
  vec3 farCol=mix(vec3(.085,.32,.42),vec3(.18,.47,.50),grain);
  vec3 c=mix(nearCol,farCol,k/3.);
  if(p.y<ridge)v=vec4(c,1.);
 }
 // Distant aquatic plants, not foreground obstacles or monsters.
 for(int i=-1;i<=1;i++){
  float n=30.,ix=floor(p.x*n)+float(i);
  float rnd=cell(vec2(ix,19.),n);
  float cx=(ix+.5+(rnd-.5)*.45)/n;
  float bottom=.15+uGround*.32;
  float y=p.y-bottom,h=.025+.13*cell(vec2(ix,7.),n);
  if(y>0.&&y<h&&rnd<uTrees*.75){
   float bend=.008*sin(y*34.+rnd*TAU)*y/max(.01,h);
   float dx=abs((p.x-cx+bend)*uResolution.x/uResolution.y);
   float blade=.004+.006*sin(3.14159265*y/h);
   if(dx<blade)v=vec4(mix(vec3(.055,.19,.20),vec3(.19,.40,.32),y/h),1.);
  }
 }
 if(uPeriod>.5)v.rgb*=vec3(.81,.88,.95);
 if(uPeriod>1.5)v.rgb*=vec3(.61,.70,.89);
 gl_FragColor=v;
}
`,
sky:common+`
void main(){
 vec2 p=vUv;
 vec3 deep=vec3(.025,.12,.23),shallow=vec3(.23,.63,.69);
 if(uPeriod>.5){deep=vec3(.035,.10,.23);shallow=vec3(.25,.45,.56);}
 if(uPeriod>1.5){deep=vec3(.012,.035,.095);shallow=vec3(.065,.22,.36);}
 vec3 c=mix(deep,shallow,pow(p.y,1.65));
 float haze=tex(vec2(p.x*8.,p.y*5.),8.);
 c=mix(c,c*vec3(.75,.90,1.05),haze*.30);
 // Periodic shafts descend through the water column; no sky or surface horizon.
 float bend=.06*sin(TAU*p.y*.65+uSeed*.014);
 float rays=pow(.5+.5*sin(TAU*(p.x*9.+bend)),7.);
 float rays2=pow(.5+.5*sin(TAU*(p.x*5.-p.y*.33)),10.);
 float lit=smoothstep(.04,.94,p.y)*(.14*rays+.08*rays2)*uClouds;
 if(uPeriod>1.5)lit*=.24;
 c+=vec3(.48,.83,.86)*lit;
 vec2 grid=vec2(p.x*96.,p.y*48.);
 float dust=step(.982,cell(floor(grid),96.))*(1.-smoothstep(.06,.23,length(fract(grid)-.5)));
 c+=vec3(.21,.40,.43)*dust*.38;
 gl_FragColor=vec4(c,1.);
}
`};

// Four divine regions: visual references are the original game map icons, not new world rules.
const shrineCommon=common+`
float shrineLine(vec2 p,vec2 a,vec2 b,float w){
 vec2 ab=b-a;
 float t=clamp(dot(p-a,ab)/max(dot(ab,ab),.00001),0.,1.);
 return 1.-smoothstep(w,w+.003,length(p-a-ab*t));
}
float shrineX(float x){return fract(x+.5)-.5;}
vec3 shrineShade(vec3 c){if(uPeriod>1.5)return c*vec3(.58,.65,.84);if(uPeriod>.5)return c*vec3(1.,.87,.74);return c;}
float shrineCrack(vec2 p,float n){
 vec2 q=p*vec2(n,n*.72);
 float f=abs(noise(q,n)-.5);
 return 1.-smoothstep(.022,.075,f);
}
float shrineRock(vec2 p,float n){return tex(vec2(p.x*n,p.y*n*.76),n);}
float shrineStar(vec2 p,float n){
 vec2 q=p*vec2(n,n*.48),z=fract(q)-.5;
 float r=cell(floor(q),n);
 return step(.982,r)*(1.-smoothstep(.035,.22,length(z)));
}
`;
const shrineSources={
"twilight-tree":{
 ground:shrineCommon+`
void main(){
 vec2 p=vUv;float y=p.y-uGround;
 float rim=.005+.006*noise(vec2(p.x*84.,4.),84.);
 if(y>rim){gl_FragColor=vec4(0.);return;}
 float n=shrineRock(p,64.);
 vec3 c=mix(vec3(.16,.085,.22),vec3(.40,.24,.48),n);
 float roots=0.;
 for(int i=0;i<5;i++){
  float k=float(i),w=.013+.005*k;
  float yy=-.012-.022*k+.017*sin(TAU*(p.x*(3.+k)+k*.17));
  roots=max(roots,(1.-smoothstep(w*.25,w,abs(y-yy)))*(.65+.35*sin(TAU*p.x*4.+k)));
 }
 c=mix(c,vec3(.60,.38,.70),roots*.76);
 float leaf=step(.81,cell(floor(vec2(p.x*112.,p.y*80.)),112.))*smoothstep(-.025,.005,y);
 c=mix(c,vec3(.92,.65,.12),leaf*.92);
 gl_FragColor=vec4(shrineShade(c),1.);
}`,
 background:shrineCommon+"\nvec4 exteriorOver(vec4 a,vec3 c,float m){\n m=clamp(m,0.,1.);float alpha=m+a.a*(1.-m);\n return vec4((c*m+a.rgb*a.a*(1.-m))/max(alpha,.00001),alpha);\n}\nfloat exteriorOval(vec2 p,vec2 c,vec2 r){\n float d=length((p-c)/r);\n return 1.-smoothstep(.97,1.02,d);\n}\nfloat exteriorPeak(vec2 p,vec2 foot,float w,float h){\n vec2 q=p-foot;\n float d=abs(q.x)/w+q.y/h;\n return (1.-smoothstep(.97,1.015,d))*smoothstep(-.012,0.,q.y);\n}\nfloat exteriorVein(vec2 p,float freq){\n float wave=sin(p.y*freq+2.8*sin(p.y*freq*.39)+p.x*freq*.32);\n return 1.-smoothstep(.025,.105,abs(wave));\n}\n\nvoid main(){\nvec2 p=vUv;float x=shrineX(p.x-.5),y=p.y-uGround;vec2 z=vec2(x,y);\nvec4 v=vec4(0.);\n// Reference: broad yellow crown over a spreading violet trunk and exposed roots.\nfloat height=max(.35,1.-uGround-.065);\nvec2 q=vec2(x,y/height);\nfloat wood=0.,shine=0.;\nfor(int i=0;i<9;i++){\n float k=float(i),a=(k-4.)/4.,sgn=a<0.?-1.:1.;\n float endX=a*.33;\n vec2 start=vec2(.012*sin(k*2.),.16+.04*abs(a));\n vec2 joint=vec2(a*.11,.40+.075*(1.-abs(a)));\n vec2 tip=vec2(endX,.65+.09*(1.-abs(a)));\n float w=.021+.010*(1.-abs(a));\n wood=max(wood,shrineLine(q,start,joint,w));\n wood=max(wood,shrineLine(q,joint,tip,w*.56));\n shine=max(shine,shrineLine(q-vec2(.006,0.),start,joint,w*.22));\n vec2 rootJoint=vec2(a*.19,.075+.025*cos(k*2.));\n vec2 rootTip=vec2(a*.39,-.012);\n wood=max(wood,shrineLine(q,vec2(.018*a,.23),rootJoint,.038-.009*abs(a)));\n wood=max(wood,shrineLine(q,rootJoint,rootTip,.018));\n shine=max(shine,shrineLine(q-vec2(.004,.006),rootJoint,rootTip,.006));\n}\nfloat trunkCenter=.017*sin(q.y*9.)-.012*sin(q.y*15.);\nfloat w=.031+.075*exp(-max(q.y,0.)*9.);\nfloat trunk=(1.-smoothstep(w*.92,w,abs(q.x-trunkCenter)))*smoothstep(-.025,.01,q.y)*(1.-smoothstep(.55,.65,q.y));\nwood=max(wood,trunk);\nfloat bark=.5+.5*sin((q.x-trunkCenter)*260.+11.*noise(vec2(q.x*37.,q.y*20.),37.));\nvec3 violet=mix(vec3(.13,.045,.22),vec3(.58,.34,.76),bark*.75+.25*shrineRock(p,59.));\nviolet=mix(violet,vec3(.80,.58,.94),shine*.64);\nv=exteriorOver(v,shrineShade(violet),wood);\n// Overlapping foliage lobes with a broad rounded outline and layered, warm gold shadows.\nfor(int j=0;j<3;j++){\n for(int i=0;i<9;i++){\n  float k=float(i),row=float(j),a=(k-4.)/4.;\n  float width=.37-.067*row;\n  vec2 center=vec2(a*width,.55+.13*row+.09*(1.-abs(a))+.023*sin(k*5.+row));\n  vec2 radius=vec2(.073+.018*(1.-abs(a)),.13-.017*row);\n  vec2 r=(q-center)/radius;\n  float grain=tex(vec2(p.x*122.,p.y*83.),122.);\n  float d=length(r)+.12*(grain-.5);\n  float m=1.-smoothstep(.93,1.02,d);\n  // Dark gaps keep the upper forks visible below the crown.\n  m*=smoothstep(.43,.52,q.y+.04*abs(a));\n  float lighting=clamp(.33+.33*row/2.+.25*r.y+.45*grain,0.,1.);\n  vec3 c=mix(vec3(.63,.25,.025),vec3(1.,.82,.19),lighting);\n  c=mix(c,vec3(1.,.96,.48),smoothstep(.75,.97,lighting)*.85);\n  v=exteriorOver(v,shrineShade(c),m);\n }\n}\ngl_FragColor=v;\n}\n",
 sky:shrineCommon+`
void main(){
 vec2 p=vUv;
 vec3 c=mix(vec3(.82,.43,.25),vec3(.24,.13,.38),pow(p.y,.8));
 if(uPeriod>.5)c=mix(vec3(.97,.43,.20),vec3(.26,.12,.38),pow(p.y,.8));
 if(uPeriod>1.5)c=mix(vec3(.38,.22,.43),vec3(.065,.045,.19),p.y);
 float haze=shrineRock(p,9.)*(1.-smoothstep(.15,.78,p.y));
 c=mix(c,vec3(.84,.45,.37),haze*.12);
 gl_FragColor=vec4(c,1.);
}`},
"sun-mountain":{
 ground:shrineCommon+`
void main(){
 vec2 p=vUv;float y=p.y-uGround;
 if(y>.004+.005*noise(vec2(p.x*100.,3.),100.)){gl_FragColor=vec4(0.);return;}
 float n=shrineRock(p,58.);
 vec3 c=shrineShade(mix(vec3(.19,.15,.13),vec3(.54,.43,.32),n));
 float fissure=shrineCrack(p,23.);
 c=mix(c,vec3(1.,.69,.12),fissure*.78);
 c=mix(c,vec3(1.,.94,.53),fissure*fissure*.65);
 gl_FragColor=vec4(c,1.);
}`,
 background:shrineCommon+"\nvec4 exteriorOver(vec4 a,vec3 c,float m){\n m=clamp(m,0.,1.);float alpha=m+a.a*(1.-m);\n return vec4((c*m+a.rgb*a.a*(1.-m))/max(alpha,.00001),alpha);\n}\nfloat exteriorOval(vec2 p,vec2 c,vec2 r){\n float d=length((p-c)/r);\n return 1.-smoothstep(.97,1.02,d);\n}\nfloat exteriorPeak(vec2 p,vec2 foot,float w,float h){\n vec2 q=p-foot;\n float d=abs(q.x)/w+q.y/h;\n return (1.-smoothstep(.97,1.015,d))*smoothstep(-.012,0.,q.y);\n}\nfloat exteriorVein(vec2 p,float freq){\n float wave=sin(p.y*freq+2.8*sin(p.y*freq*.39)+p.x*freq*.32);\n return 1.-smoothstep(.025,.105,abs(wave));\n}\n\nvoid main(){\nvec2 p=vUv;vec4 v=vec4(0.);float x=shrineX(p.x-.5);\nfloat height=max(.30,1.-uGround-.075);\nvec2 q=vec2(x,(p.y-uGround)/height);\n// Asymmetric sharp peaks arranged around the tall central golden mountain.\nfor(int i=0;i<7;i++){\n float k=float(i),a=(k-3.)/3.;\n float footX=a*.30;\n float h=.42+.48*exp(-a*a*8.);\n float w=.10+.060*(1.-abs(a));\n vec2 f=vec2(footX,-.012);\n vec2 z=q-f;\n float jag=.020*noise(vec2(p.x*44.,k+5.),44.);\n float peak=1.-smoothstep(.97,1.015,abs(z.x)/w+z.y/h+jag);\n peak*=smoothstep(-.025,.005,z.y);\n float face=step(0.,z.x+.022*sin(z.y*7.+k));\n float stone=shrineRock(p,74.);\n vec3 c=mix(vec3(.14,.115,.12),vec3(.58,.49,.40),stone*(.62+.38*face));\n float seamX=.025*sin(z.y*12.+k)+.014*sin(z.y*31.+k*2.);\n float seam=1.-smoothstep(.004,.014,abs(z.x-seamX));\n float fork=1.-smoothstep(.004,.010,abs(z.x-seamX-.09*(z.y-.22)));\n fork*=smoothstep(.16,.23,z.y)*(1.-smoothstep(.48,.61,z.y));\n float vein=max(seam,fork*.88);\n vein=max(vein,shrineCrack(p+vec2(k*.07,0.),25.)*.35);\n c=mix(shrineShade(c),vec3(1.,.61,.035),vein*.91);\n c=mix(c,vec3(1.,.97,.58),vein*vein*.85);\n v=exteriorOver(v,c,peak);\n}\n// Separate pale cloud clusters around the slopes, not an opaque fog over the summit.\nfor(int i=0;i<10;i++){\n float k=float(i),a=(k-4.5)/4.5;\n vec2 center=vec2(a*.32,.22+.24*cell(vec2(k,30.),10.));\n float grain=tex(vec2(p.x*56.,p.y*41.),56.);\n float cloud=exteriorOval(q,center,vec2(.075,.035+.02*grain));\n cloud*=smoothstep(.25,.45,grain)*uClouds;\n v=exteriorOver(v,mix(vec3(.68,.66,.62),vec3(1.,.99,.93),grain),cloud*.9);\n}\nfloat glow=exp(-length((q-vec2(0.,.90))*vec2(2.6,1.))*13.);\nv=exteriorOver(v,vec3(1.,.94,.58),glow*.86);\ngl_FragColor=v;\n}\n",
 sky:shrineCommon+`
void main(){
 vec2 p=vUv;vec3 c=mix(vec3(.99,.77,.41),vec3(.31,.45,.65),p.y);
 if(uPeriod>.5)c=mix(vec3(.95,.51,.17),vec3(.36,.23,.47),p.y);
 if(uPeriod>1.5)c=mix(vec3(.34,.25,.39),vec3(.06,.08,.22),p.y);
 float d=length(vec2(shrineX(p.x-.5)*uResolution.x/uResolution.y,p.y-.91));
 float halo=exp(-d*8.5);
 c=mix(c,vec3(1.,.80,.25),halo*.72);
 c=mix(c,vec3(1.,.99,.80),1.-smoothstep(.025,.065,d));
 gl_FragColor=vec4(c,1.);
}`},
"twilight-tree-top":{ground:shrineCommon+"\nvec3 crownWood(float grain){return mix(vec3(.28,.13,.055),vec3(.90,.62,.16),clamp(grain,0.,1.));}\n// Individual tapered leaves, not radial flowers. Search adjacent cells for overlapping foliage.\nvec2 crownLeaf(vec2 p,float nx,float ny,float density,float salt){\n vec2 grid=p*vec2(nx,ny),id=floor(grid);\n float mask=0.,light=0.;\n for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){\n  vec2 cellId=id+vec2(float(i),float(j));\n  float rnd=cell(cellId+vec2(0.,salt),nx);\n  vec2 offset=vec2(cell(cellId+vec2(0.,salt+11.),nx),cell(cellId+vec2(0.,salt+29.),nx))-.5;\n  vec2 z=grid-cellId-.5-offset*.72;\n  float a=(rnd-.5)*2.5;\n  vec2 q=vec2(cos(a)*z.x-sin(a)*z.y,sin(a)*z.x+cos(a)*z.y);\n  float axis=abs(q.y)/(.55+.28*rnd);\n  float shape=abs(q.x)/(.19+.09*rnd)+axis*axis;\n  float m=(1.-smoothstep(.88,1.,shape))*step(rnd,density);\n  if(m>mask){mask=m;light=clamp(.18+.60*rnd+.24*step(0.,q.x)-.20*(1.-smoothstep(.015,.065,abs(q.x))),0.,1.);}\n }\n return vec2(mask,light);\n}\nvec3 leafGold(float light){return mix(vec3(.58,.48,.035),vec3(1.,.99,.22),light);}\n\nvoid main(){\nvec2 p=vUv;float y=p.y-uGround;\n// Broad intertwined branches make one continuous, slightly uneven combat floor.\nfloat surface=.006+.004*sin(TAU*p.x*3.)+.005*noise(vec2(p.x*36.,4.),36.);\nif(y>surface){gl_FragColor=vec4(0.);return;}\nvec3 c=vec3(.28,.13,.055);\nfloat top=surface;\nfor(int i=4;i>=0;i--){\n float k=float(i),cy=-.014-.038*k+.014*sin(TAU*(p.x*(1.+mod(k,3.))+k*.21));\n float width=.040+.008*k;\n float d=abs(y-cy)/width;\n float strand=1.-smoothstep(.92,1.02,d);\n float grain=.5+.5*sin((y-cy)*245.+7.*noise(vec2(p.x*17.,p.y*11.+k),17.));\n vec3 wood=crownWood(grain*.42+.58*sqrt(max(0.,1.-d*d)));\n wood=mix(wood,vec3(.99,.78,.28),exp(-pow((y-cy-width*.35)*95.,2.))*.67);\n c=mix(c,wood,strand);\n}\nfloat thinVine=1.-smoothstep(.005,.011,abs(y+.055-.024*sin(TAU*p.x*5.)));\nc=mix(c,vec3(.98,.74,.18),thinVine*.80);\nvec2 leaves=crownLeaf(vec2(p.x,y+.034),88.,44.,.72,31.);\nfloat leafBand=smoothstep(-.055,-.009,y);\nc=mix(c,leafGold(leaves.y),leaves.x*leafBand*.90);\ngl_FragColor=vec4(mix(shrineShade(c),c,.62),1.);\n}\n",background:shrineCommon+"\nvec3 crownWood(float grain){return mix(vec3(.28,.13,.055),vec3(.90,.62,.16),clamp(grain,0.,1.));}\n// Individual tapered leaves, not radial flowers. Search adjacent cells for overlapping foliage.\nvec2 crownLeaf(vec2 p,float nx,float ny,float density,float salt){\n vec2 grid=p*vec2(nx,ny),id=floor(grid);\n float mask=0.,light=0.;\n for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){\n  vec2 cellId=id+vec2(float(i),float(j));\n  float rnd=cell(cellId+vec2(0.,salt),nx);\n  vec2 offset=vec2(cell(cellId+vec2(0.,salt+11.),nx),cell(cellId+vec2(0.,salt+29.),nx))-.5;\n  vec2 z=grid-cellId-.5-offset*.72;\n  float a=(rnd-.5)*2.5;\n  vec2 q=vec2(cos(a)*z.x-sin(a)*z.y,sin(a)*z.x+cos(a)*z.y);\n  float axis=abs(q.y)/(.55+.28*rnd);\n  float shape=abs(q.x)/(.19+.09*rnd)+axis*axis;\n  float m=(1.-smoothstep(.88,1.,shape))*step(rnd,density);\n  if(m>mask){mask=m;light=clamp(.18+.60*rnd+.24*step(0.,q.x)-.20*(1.-smoothstep(.015,.065,abs(q.x))),0.,1.);}\n }\n return vec2(mask,light);\n}\nvec3 leafGold(float light){return mix(vec3(.58,.48,.035),vec3(1.,.99,.22),light);}\n\nvoid main(){\nvec2 p=vUv;float y=p.y-uGround;vec4 v=vec4(0.);\n// Tall, sparsely spaced angular branches and climbing vines frame open sunset sky.\nfor(int i=-1;i<=1;i++){\n float n=7.,ix=floor(p.x*n)+float(i),r=cell(vec2(ix,41.),n);\n float cx=(ix+.5+(r-.5)*.60)/n;\n vec2 q=vec2(p.x-cx,y);\n float sgn=r<.5?-1.:1.;\n vec2 a=vec2(-sgn*.025,-.015),b=vec2(sgn*.037,.24+.08*r),c=vec2(-sgn*.018,.48+.08*r),d=vec2(sgn*.064,.88);\n float m=0.,highlight=0.;\n if(r>.17){\n m=max(shrineLine(q,a,b,.012),max(shrineLine(q,b,c,.009),shrineLine(q,c,d,.006)));\n m=max(m,shrineLine(q,b,vec2(sgn*.12,.39),.005));\n vec2 qq=q-vec2(.003,0.);\n highlight=max(shrineLine(qq,a,b,.003),max(shrineLine(qq,b,c,.0025),shrineLine(qq,c,d,.002)));\n }\n float vineX=(r-.5)*.055+.022*sin(y*6.+r*TAU);\n float vine=1.-smoothstep(.0025,.0055,abs(q.x-vineX));\n vine*=smoothstep(-.025,.025,y)*step(.32,r);\n float alpha=max(m,vine);\n vec3 wood=mix(vec3(.20,.085,.045),vec3(.68,.42,.09),shrineRock(p,53.));\n wood=mix(wood,vec3(.98,.78,.23),max(highlight,vine*.85));\n if(alpha>.01){float a2=alpha+v.a*(1.-alpha);v=vec4((wood*alpha+v.rgb*v.a*(1.-alpha))/max(a2,.0001),a2);}\n}\n// Several depth bands of dense yellow leaf crowns rise behind the branch floor.\nfloat bank=.17+.058*sin(TAU*p.x*5.)+.038*sin(TAU*p.x*9.+.7)+.045*noise(vec2(p.x*25.,4.),25.);\nfloat distant=1.-smoothstep(bank+.035,bank+.09,y);\nfloat near=1.-smoothstep(bank-.025,bank+.015,y);\nvec2 l0=crownLeaf(p,57.,29.,.94,7.);\nvec2 l1=crownLeaf(p+vec2(.007,.019),85.,43.,.96,19.);\nvec2 l2=crownLeaf(p+vec2(.003,.011),114.,57.,.92,49.);\nfloat m0=l0.x*distant,m1=l1.x*near,m2=l2.x*near;\nvec3 lc=mix(vec3(.69,.60,.065),vec3(.94,.88,.14),shrineRock(p,42.));\nfloat cover=max(near*.88,m0);\nlc=mix(lc,leafGold(l0.y)*.88,m0);\nlc=mix(lc,leafGold(l1.y),m1);\nlc=mix(lc,leafGold(l2.y),m2*.82);\ncover=max(cover,max(m1,m2));\ncover*=smoothstep(-.07,-.012,y);\nfloat outA=cover+v.a*(1.-cover);\nv=vec4((lc*cover+v.rgb*v.a*(1.-cover))/max(outA,.0001),outA);\ngl_FragColor=v;\n}\n",sky:shrineCommon+"\nvoid main(){\nvec2 p=vUv;\n// Red-orange twilight with dark red upper sky and luminous pale-blue cloud streaks.\nvec3 horizon=vec3(1.,.85,.20),middle=vec3(.98,.29,.045),zenith=vec3(.32,.035,.075);\nif(uPeriod>.5){horizon=vec3(1.,.76,.14);middle=vec3(.92,.16,.045);zenith=vec3(.25,.023,.075);}\nif(uPeriod>1.5){horizon=vec3(.83,.50,.12);middle=vec3(.56,.09,.065);zenith=vec3(.15,.025,.12);}\nvec3 c=mix(horizon,middle,smoothstep(.10,.70,p.y));\nc=mix(c,zenith,smoothstep(.58,1.,p.y));\nfloat wisps=tex(vec2(p.x*12.,(p.y-.105*sin(TAU*p.x))*35.),12.);\nfloat band=smoothstep(.34,.54,p.y)*(1.-smoothstep(.93,1.,p.y));\nfloat clouds=smoothstep(.58,.78,wisps)*band*uClouds;\nvec3 cloud=mix(vec3(.43,.45,.78),vec3(.92,.95,1.),smoothstep(.64,.82,wisps));\nc=mix(c,cloud,clouds*.78);\nc+=vec3(.90,.89,.78)*shrineStar(p,140.)*.65;\ngl_FragColor=vec4(clamp(c,0.,1.),1.);\n}\n"},
"sun-mountain-summit":{ground:shrineCommon+"\nvoid main(){\nvec2 p=vUv;float y=p.y-uGround;\nif(y>.004+.005*noise(vec2(p.x*100.,3.),100.)){gl_FragColor=vec4(0.);return;}\nfloat n=shrineRock(p,58.);\nvec3 c=mix(vec3(.29,.21,.14),vec3(.72,.54,.30),n);\nfloat fissure=shrineCrack(p,23.);\nc=mix(c,vec3(1.,.76,.22),fissure*.82);\nc=mix(c,vec3(1.,.97,.65),fissure*fissure*.60);\nc=mix(c,vec3(1.,.84,.44),smoothstep(-.027,.002,y)*.42);\ngl_FragColor=vec4(c,1.);\n}\n",background:shrineCommon+"\nvoid main(){\nvec2 p=vUv;vec4 v=vec4(0.);\nfor(int i=2;i>=0;i--){\nfloat k=float(i);float r=pow(abs(sin(TAU*(p.x*(3.+k)+k*.19))),2.);\nfloat top=uGround-.04+k*.048+.09*r+.025*noise(vec2(p.x*25.,k+5.),25.);\nif(p.y<top){float n=shrineRock(p,58.);vec3 c=mix(vec3(.48,.36,.24),vec3(.86,.68,.39),n);\nfloat vein=shrineCrack(p+vec2(0.,k*.14),19.);\nc=mix(c,vec3(1.,.78,.29),vein*.75);v=vec4(c,1.);}}\nfloat cloudNoise=tex(vec2(p.x*13.,p.y*22.),13.);\nfloat dy=(p.y-uGround-.015-.025*sin(TAU*p.x*2.))/.052;\nfloat cloud=smoothstep(.43,.73,cloudNoise)*exp(-dy*dy)*uClouds;\nfloat a=cloud+v.a*(1.-cloud);\nv=vec4((vec3(1.,.94,.78)*cloud+v.rgb*v.a*(1.-cloud))/max(a,.0001),a);\ngl_FragColor=v;\n}\n",sky:shrineCommon+"\nvoid main(){\nvec2 p=vUv;\nfloat aspect=uResolution.x/max(uResolution.y,1.);\n // Giant circle centered above the frame; only its broad lower limb is visible.\nfloat radius=max(7.5,aspect*aspect*.75);\nfloat limb=.67;\nvec2 q=vec2((p.x-.5)*aspect,p.y-(limb+radius));\n// Rationalized distance avoids catastrophic cancellation for very large radii.\nfloat h=p.y-limb;\nfloat distanceToLimb=(q.x*q.x+h*h-2.*radius*h)/(length(q)+radius);\nfloat halo=exp(-max(distanceToLimb,0.)*9.);\nvec3 c=mix(vec3(.89,.60,.22),vec3(.99,.79,.42),p.y);\nif(uPeriod>.5)c=mix(vec3(.85,.47,.17),vec3(1.,.73,.34),p.y);\nif(uPeriod>1.5)c=mix(vec3(.44,.29,.24),vec3(.91,.61,.25),p.y);\nc=mix(c,vec3(1.,.85,.42),halo*.78);\nfloat disk=1.-smoothstep(-.007,.008,distanceToLimb);\nfloat surface=tex(vec2(p.x*25.,p.y*17.),25.);\nfloat depth=clamp(-distanceToLimb*5.,0.,1.);\nvec3 sun=mix(vec3(1.,.77,.24),vec3(1.,.97,.72),depth*.74+surface*.22);\nfloat filament=shrineCrack(p,31.);\nsun=mix(sun,vec3(1.,.86,.44),filament*.18);\nc=mix(c,sun,disk);\nfloat rim=exp(-abs(distanceToLimb)*95.);\nc=mix(c,vec3(1.,.99,.84),rim*.8);\ngl_FragColor=vec4(clamp(c,0.,1.),1.);\n}\n"},
"star-crater":{
 ground:shrineCommon+`
void main(){
 vec2 p=vUv;float y=p.y-uGround;
 if(y>.004+.008*noise(vec2(p.x*90.,4.),90.)){gl_FragColor=vec4(0.);return;}
 float n=shrineRock(p,65.);
 vec3 c=shrineShade(mix(vec3(.12,.13,.17),vec3(.45,.42,.43),n));
 float fissure=shrineCrack(p,22.);
 float side=smoothstep(-.08,.08,shrineX(p.x-.5));
 vec3 heat=mix(vec3(1.,.26,.025),vec3(.12,.70,1.),side);
 c=mix(c,heat,fissure*.94);
 c=mix(c,mix(vec3(1.,.87,.33),vec3(.80,.95,1.),side),fissure*fissure*.72);
 gl_FragColor=vec4(c,1.);
}`,
 background:shrineCommon+"\nvec4 exteriorOver(vec4 a,vec3 c,float m){\n m=clamp(m,0.,1.);float alpha=m+a.a*(1.-m);\n return vec4((c*m+a.rgb*a.a*(1.-m))/max(alpha,.00001),alpha);\n}\nfloat exteriorOval(vec2 p,vec2 c,vec2 r){\n float d=length((p-c)/r);\n return 1.-smoothstep(.97,1.02,d);\n}\nfloat exteriorPeak(vec2 p,vec2 foot,float w,float h){\n vec2 q=p-foot;\n float d=abs(q.x)/w+q.y/h;\n return (1.-smoothstep(.97,1.015,d))*smoothstep(-.012,0.,q.y);\n}\nfloat exteriorVein(vec2 p,float freq){\n float wave=sin(p.y*freq+2.8*sin(p.y*freq*.39)+p.x*freq*.32);\n return 1.-smoothstep(.025,.105,abs(wave));\n}\n\nvoid main(){\nvec2 p=vUv;vec4 v=vec4(0.);\nfloat height=max(.32,1.-uGround-.06);\nvec2 q=vec2(shrineX(p.x-.5),(p.y-uGround)/height);\n// Slightly elevated view of a deep oval crater, with a rear rim and lower front rim.\nvec2 z=(q-vec2(0.,.42))/vec2(.34,.43);\nfloat outer=length(z);\nfloat rock=shrineRock(p,73.);\nfloat rimShape=1.+.055*sin(atan(z.y,z.x)*19.)+.05*(rock-.5);\nfloat mountain=1.-smoothstep(rimShape-.035,rimShape+.012,outer);\nfloat cut=length((q-vec2(0.,.49))/vec2(.222,.295));\nfloat bowl=1.-smoothstep(.96,1.01,cut);\nfloat side=smoothstep(-.025,.055,q.x);\nvec3 hot=mix(vec3(1.,.22,.025),vec3(.10,.64,1.),side);\nvec3 core=mix(vec3(1.,.93,.46),vec3(.72,.94,1.),side);\nfloat strata=.5+.5*sin(q.x*110.+q.y*8.+8.*noise(vec2(p.x*21.,p.y*19.),21.));\nvec3 stone=mix(vec3(.105,.09,.115),vec3(.54,.48,.43),rock*.7+strata*.3);\nfloat wall=mountain;\nfloat lavaHeat=exp(-pow(abs(q.x)/.18,2.))*exp(-pow(abs(q.y-.29)/.22,2.));\nvec3 pit=mix(vec3(.09,.025,.045),vec3(.86,.14,.018),lavaHeat);\npit=mix(pit,vec3(1.,.87,.25),lavaHeat*lavaHeat);\nfloat cracks=shrineCrack(p,17.)*.7+shrineCrack(p+vec2(.023,0.),29.)*.27;\nfloat seam=1.-smoothstep(.005,.015,abs(q.x-.17*sin(q.y*8.)));\nfloat veins=max(cracks,seam*.90)*(1.-bowl*.75);\nstone=mix(shrineShade(stone),hot,veins*.94);\nstone=mix(stone,core,veins*veins*.81);\nv=exteriorOver(v,mix(stone,pit,bowl),wall);\nfloat vertical=1.-smoothstep(.027,.09,abs(sin(q.x*85.+q.y*6.)));\nv=exteriorOver(v,mix(vec3(.90,.12,.015),vec3(1.,.77,.21),lavaHeat),vertical*bowl*wall*.58);\nfor(int i=0;i<11;i++){\n float k=float(i),a=(k-5.)/5.;\n float xx=a*.32;\n float h=.12+.12*cell(vec2(k,9.),11.);\n vec2 foot=vec2(xx,.09+.10*a*a);\n float peak=exteriorPeak(q,foot,.048+.018*rock,h);\n vec3 c=mix(vec3(.12,.12,.16),vec3(.57,.52,.47),rock);\n float m=1.-smoothstep(.003,.010,abs(q.x-xx-.018*sin(q.y*20.+k)));\n c=mix(c,mix(vec3(1.,.38,.035),vec3(.22,.75,1.),step(0.,a)),m*.9);\n v=exteriorOver(v,c,peak);\n}\ngl_FragColor=v;\n}\n",
 sky:shrineCommon+`
void main(){
 vec2 p=vUv;vec3 c=mix(vec3(.36,.19,.22),vec3(.055,.075,.18),p.y);
 float x=shrineX(p.x-.5);
 float glow=exp(-pow(x/.27,2.))*(1.-smoothstep(.15,.91,p.y));
 c+=vec3(.50,.13,.025)*glow*.55;
 c+=vec3(.55,.72,.96)*shrineStar(p,155.)*.55;
 gl_FragColor=vec4(c,1.);
}`},
"cosmic-sea":{
 ground:shrineCommon+`
void main(){
 vec2 p=vUv;float y=p.y-uGround;
 if(y>.003+.002*sin(TAU*p.x*12.)){gl_FragColor=vec4(0.);return;}
 float x=shrineX(p.x-.5);
 vec2 q=vec2(x*2.,y*5.+.45);
 float r=length(q),a=atan(q.y,q.x);
 float spiral=pow(.5+.5*sin(3.*a-r*12.),5.)*exp(-r*1.25)*(1.-smoothstep(.72,1.,r));
 vec3 c=mix(vec3(.025,.035,.13),vec3(.13,.075,.34),shrineRock(p,24.));
 c+=mix(vec3(.10,.32,1.),vec3(.63,.20,.96),.5+.5*sin(r*9.))*spiral*.64;
 c+=vec3(.62,.84,1.)*shrineStar(p,125.);
 gl_FragColor=vec4(c,1.);
}`,
 background:shrineCommon+"\nvec4 exteriorOver(vec4 a,vec3 c,float m){\n m=clamp(m,0.,1.);float alpha=m+a.a*(1.-m);\n return vec4((c*m+a.rgb*a.a*(1.-m))/max(alpha,.00001),alpha);\n}\nfloat exteriorOval(vec2 p,vec2 c,vec2 r){\n float d=length((p-c)/r);\n return 1.-smoothstep(.97,1.02,d);\n}\nfloat exteriorPeak(vec2 p,vec2 foot,float w,float h){\n vec2 q=p-foot;\n float d=abs(q.x)/w+q.y/h;\n return (1.-smoothstep(.97,1.015,d))*smoothstep(-.012,0.,q.y);\n}\nfloat exteriorVein(vec2 p,float freq){\n float wave=sin(p.y*freq+2.8*sin(p.y*freq*.39)+p.x*freq*.32);\n return 1.-smoothstep(.025,.105,abs(wave));\n}\n\nvoid main(){\nvec2 p=vUv;vec4 v=vec4(0.);\nfloat height=max(.32,1.-uGround-.05);\nvec2 q=vec2(shrineX(p.x-.5),(p.y-uGround)/height);\nvec2 z=(q-vec2(0.,.43))/vec2(.36,.39);\nfloat r=length(z),a=atan(z.y,z.x);\nfloat disk=1.-smoothstep(.97,1.025,r);\nfloat spiral=pow(.5+.5*cos(2.*a-r*13.5),5.);\nfloat halo=pow(.5+.5*cos(2.*a-r*13.5),1.6);\nfloat core=exp(-r*16.);\nvec3 c=mix(vec3(.015,.02,.085),vec3(.10,.025,.25),shrineRock(p,20.));\nvec3 arm=mix(vec3(.09,.26,.95),vec3(.66,.14,1.),.5+.5*sin(r*10.));\nc+=arm*(spiral*.78+halo*.21)*exp(-r*1.35);\nc+=vec3(.74,.84,1.)*core;\nc+=vec3(.65,.84,1.)*shrineStar(p,145.);\nc+=vec3(.16,.48,1.)*exp(-abs(r-.98)*35.)*.80;\nv=exteriorOver(v,clamp(c,0.,1.),disk);\n// Discrete stone outcrops ring the cosmic sea; bright blue edges connect them visually.\nfor(int i=0;i<12;i++){\n float k=float(i),theta=k*TAU/12.;\n vec2 center=vec2(.32*cos(theta),.43+.32*sin(theta));\n float n=cell(vec2(k,18.),12.);\n float wide=.040+.022*n;\n float high=.10+.13*n;\n float baseMask=exteriorOval(q,center,vec2(wide*1.45,.042+.017*n));\n v=exteriorOver(v,vec3(.12,.44,1.),baseMask);\n float island=exteriorOval(q,center,vec2(wide*1.2,.032+.014*n));\n v=exteriorOver(v,vec3(.065,.085,.18),island);\n float peak=exteriorPeak(q,center,wide,high);\n float grain=shrineRock(p,73.);\n vec3 rock=mix(vec3(.09,.11,.18),vec3(.69,.69,.62),grain);\n rock=mix(rock,vec3(.82,.85,.84),smoothstep(.5,.95,(q.y-center.y)/high)*.46);\n v=exteriorOver(v,rock,peak);\n}\ngl_FragColor=v;\n}\n",
 sky:shrineCommon+`
void main(){
 vec2 p=vUv;float x=shrineX(p.x-.5);
 vec2 q=vec2(x*2.7,(p.y-.53)*2.5);
 float r=length(q),a=atan(q.y,q.x);
 float arms=pow(.5+.5*sin(2.*a-r*12.5),5.);
 float envelope=exp(-r*2.2)*(1.-smoothstep(.95,1.3,r));
 float core=exp(-r*15.);
 float nebula=shrineRock(p,12.);
 vec3 c=mix(vec3(.012,.018,.065),vec3(.065,.035,.18),nebula*.68);
 vec3 lightCol=mix(vec3(.12,.30,1.),vec3(.70,.19,.98),.5+.5*sin(r*7.));
 c+=lightCol*arms*envelope*.92;
 c+=vec3(.52,.67,1.)*core*.92;
 c+=vec3(.70,.83,1.)*shrineStar(p,145.);
 c+=vec3(.35,.45,1.)*shrineStar(p,71.)*.7;
 gl_FragColor=vec4(c,1.);
}`}
};

// Independent battle interiors; preserve all exterior shader sources.
const innerShrineSources={
"cosmic-sea-inner":{ground:shrineCommon+"\nvoid main(){\nvec2 p=vUv;float y=p.y-uGround;\nif(y>.004+.007*noise(vec2(p.x*46.,2.),46.)){gl_FragColor=vec4(0.);return;}\nfloat n=shrineRock(p,61.);vec3 c=mix(vec3(.075,.085,.17),vec3(.33,.36,.49),n);\nfloat facet=step(.55,noise(vec2(p.x*35.,p.y*42.),35.));c*=.75+.25*facet;\nfloat vein=shrineCrack(p,26.);c=mix(c,vec3(.18,.46,.93),vein*.73);\nc=mix(c,vec3(.51,.70,1.),smoothstep(-.018,.006,y)*.86);gl_FragColor=vec4(c,1.);\n}\n",background:shrineCommon+"\n// Dedicated submerged cosmic interior, horizontally periodic and independent of raster art.\nvec4 cosmicOver(vec4 a,vec3 c,float m){\n m=clamp(m,0.,1.);float alpha=m+a.a*(1.-m);\n return vec4((c*m+a.rgb*a.a*(1.-m))/max(alpha,.00001),alpha);\n}\nvoid main(){\n vec2 p=vUv;float aspect=uResolution.x/max(1.,uResolution.y);\n float depth=1.-smoothstep(.10,.95,p.y);\n float mist=tex(vec2(p.x*6.,p.y*4.),6.);\n vec3 water=mix(vec3(.025,.065,.18),vec3(.13,.10,.30),mist);\n vec4 v=vec4(water,.20+.24*depth);\n float ray=pow(.5+.5*cos(TAU*(p.x*5.+.21*p.y+.035*sin(TAU*p.x*3.))),8.);\n float ripple=abs(sin(TAU*(p.x*12.+.17*sin(p.y*11.)))+sin(TAU*(p.x*7.-p.y*.62)));\n float caustic=(1.-smoothstep(.04,.21,ripple))*smoothstep(.15,.80,p.y);\n v=cosmicOver(v,vec3(.28,.60,.88),ray*.12*smoothstep(.18,.96,p.y)+caustic*.075);\n // Floating shards occupy different depths and gravity directions.\n for(int layer=0;layer<2;layer++){\n  float l=float(layer),n=layer==0?7.:4.;\n  for(int i=-1;i<=1;i++){\n   float ix=floor(p.x*n)+float(i);\n   float rnd=cell(vec2(ix,41.+l*19.),n);\n   float rnd2=cell(vec2(ix,48.+l*19.),n);\n   float cx=(ix+.5+(rnd2-.5)*.30)/n;\n   float cy=layer==0?.30+.53*rnd2:(rnd>.5?.86:.24);\n   float angle=TAU*cell(vec2(ix,57.+l*19.),n);\n   vec2 q=vec2((p.x-cx)*aspect,p.y-cy);\n   q=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*q;\n   float h=mix(.045,.11,l)*(.75+.5*rnd),w=h*(.62+.30*rnd2);\n   vec2 z=q/vec2(w,h);\n   float edge=abs(z.x+.18*z.y)*.75+max(z.y*.95,-z.y*.63);\n   float shape=(1.-smoothstep(.95,1.02,edge))*step(.19,rnd);\n   float grain=shrineRock(p,48.);\n   float facet=step(.0,z.x+.32*z.y);\n   vec3 stone=mix(vec3(.045,.07,.17),vec3(.20,.23,.38),facet*.55+grain*.30);\n   float rim=smoothstep(.74,.98,edge);\n   vec3 gleam=mix(vec3(.24,.49,.83),vec3(.52,.35,.91),rnd2);\n   stone=mix(stone,gleam,rim*.50);\n   float vein=(1.-smoothstep(.035,.12,abs(z.x+.16*sin(z.y*7.))))*smoothstep(-.60,.30,z.y);\n   stone=mix(stone,gleam,vein*.48);\n   v=cosmicOver(v,stone,shape*(.44+.32*l));\n  }\n }\n for(int i=-1;i<=1;i++){\n  float n=20.,ix=floor(p.x*n)+float(i),r=cell(vec2(ix,91.),n);\n  float cx=(ix+.5)/n,cy=.20+.73*cell(vec2(ix,92.),n);\n  vec2 q=vec2((p.x-cx)*aspect,p.y-cy);\n  float radius=.008+.009*r;\n  float ring=1.-smoothstep(.0015,.0045,abs(length(q)-radius));\n  v=cosmicOver(v,vec3(.57,.76,.94),ring*.27*step(.48,r));\n }\n v=cosmicOver(v,vec3(.54,.70,.94),shrineStar(p,92.)*.28);\n gl_FragColor=v;\n}\n",sky:shrineCommon+"\n// Cosmic interior: diffuse nebulae and a field of stars, never a central spiral.\n// Distinct local colors: blue, violet, cyan/teal, rose, amber.\nvec3 cosmicPalette(float h){\n vec3 c=mix(vec3(.20,.36,.74),vec3(.55,.26,.67),smoothstep(.12,.34,h));\n c=mix(c,vec3(.12,.63,.64),smoothstep(.35,.53,h));\n c=mix(c,vec3(.73,.25,.40),smoothstep(.55,.72,h));\n c=mix(c,vec3(.82,.57,.24),smoothstep(.76,.94,h));\n return c;\n}\nvec3 cosmicStarTint(float h){\n vec3 c=mix(vec3(.50,.72,1.),vec3(.84,.95,1.),smoothstep(.08,.28,h));\n c=mix(c,vec3(.67,1.,.87),smoothstep(.32,.47,h));\n c=mix(c,vec3(1.,.91,.68),smoothstep(.50,.68,h));\n c=mix(c,vec3(1.,.59,.57),smoothstep(.72,.91,h));\n return c;\n}\nvec3 cosmicStars(vec2 p,float nx,float ny,float threshold,float salt,float power,float spikes){\n vec2 g=p*vec2(nx,ny),id=floor(g);\n float r=cell(id+vec2(0.,salt),nx);\n vec2 pos=vec2(cell(id+vec2(0.,salt+13.),nx),cell(id+vec2(0.,salt+29.),nx));\n vec2 z=fract(g)-.5-(pos-.5)*.42;\n float d=length(z),radius=mix(.055,.125,r);\n float core=1.-smoothstep(radius*.30,radius,d);\n float glow=exp(-d*d*125.)*.32;\n float cross=exp(-abs(z.x)*95.-abs(z.y)*14.)+exp(-abs(z.y)*95.-abs(z.x)*14.);\n float mask=1.-smoothstep(.22,.28,d);\n vec3 tint=cosmicStarTint(pos.x);\n return tint*step(threshold,r)*mask*(core+glow+cross*spikes)*power;\n}\nvoid main(){\n vec2 p=vUv;\n // Warped periodic noise forms scattered irregular clouds, with dark gaps between them.\n vec2 warp=vec2(noise(vec2(p.x*5.,p.y*3.+11.),5.),noise(vec2(p.x*5.,p.y*4.+27.),5.))-.5;\n vec2 q=p+warp*vec2(.13,.22);\n float broad=tex(vec2(q.x*4.,q.y*3.+8.),4.);\n float knots=tex(vec2(q.x*9.,q.y*7.+23.),9.);\n float fine=tex(vec2(q.x*25.,q.y*19.+4.),25.);\n float ribbon=.53+.21*sin(TAU*(p.x*2.+.06))+.11*sin(TAU*(p.x*5.+.31));\n float bandDistance=(p.y-ribbon)/.27;\n float cloudBand=exp(-bandDistance*bandDistance);\n float clouds=smoothstep(.39,.71,broad*.65+knots*.35)*(.36+.64*cloudBand);\n float dust=smoothstep(.42,.65,knots*.60+fine*.40);\n float filament=pow(clamp(1.-abs(fine-.53)*4.5,0.,1.),3.);\n float hue=clamp((noise(vec2(q.x*6.,q.y*4.+41.),6.)-.5)*1.75+.5,0.,1.);\n vec3 c=vec3(.009,.012,.035)+vec3(.020,.026,.070)*broad;\n vec3 nebula=cosmicPalette(hue);\n c+=nebula*clouds*(.43+.57*dust);\n c+=mix(nebula,vec3(.64,.68,.82),.45)*clouds*dust*filament*.40;\n c*=1.-.48*clouds*smoothstep(.56,.78,fine);\n // Multiple independent star scales, not a star ring or single galactic core.\n c+=cosmicStars(p,240.,90.,.84,101.,.50,0.);\n c+=cosmicStars(p,120.,45.,.91,153.,.82,.12);\n c+=cosmicStars(p,52.,20.,.967,207.,1.10,.48);\n // A few scattered bright stars with different halo colors.\n for(int i=0;i<4;i++){\n  float k=float(i),cx=(k+.18+.56*cell(vec2(k,241.),4.))/4.;\n  float cy=.25+.63*cell(vec2(k,251.),4.);\n  vec2 z=vec2(shrineX(p.x-cx)*uResolution.x/max(1.,uResolution.y),p.y-cy);\n  float d=length(z);\n  vec3 tint=cosmicStarTint((k+.25+.50*cell(vec2(k,261.),4.))/4.);\n  float halo=exp(-d*d*520.)*.24+exp(-d*d*6400.)*.35;\n  float core=1.-smoothstep(.002,.009,d);\n  float flare=exp(-abs(z.x)*480.-abs(z.y)*70.)+exp(-abs(z.y)*480.-abs(z.x)*70.);\n  c+=tint*(halo+core*.95+flare*.18);\n }\n gl_FragColor=vec4(clamp(c,0.,1.),1.);\n}\n"},
"twilight-tree-inner":{ground:shrineCommon+"\nfloat goldenFlower(vec2 p,float nx,float ny,float density){\n vec2 q=p*vec2(nx,ny),id=floor(q),z=fract(q)-.5;\n float rnd=cell(id,nx),r=length(z),a=atan(z.y,z.x);\n float petal=.25+.10*cos(5.*a+rnd*TAU);\n return step(rnd,density)*(1.-smoothstep(petal-.045,petal,r));\n}\nvec3 goldenWood(float grain){return mix(vec3(.46,.24,.065),vec3(.98,.75,.24),clamp(grain,0.,1.));}\n\nvoid main(){\nvec2 p=vUv;float y=p.y-uGround;\nif(y>.004+.008*noise(vec2(p.x*65.,1.),65.)){gl_FragColor=vec4(0.);return;}\nfloat ring=.5+.5*sin(y*230.+9.*noise(vec2(p.x*18.,p.y*17.),18.));\nvec3 c=goldenWood(ring*.70+.30*shrineRock(p,64.));\nfloat rim=smoothstep(-.025,.004,y);\nc=mix(c,vec3(1.,.90,.45),rim*.72);\ngl_FragColor=vec4(c,1.);\n}\n",background:shrineCommon+"\nfloat goldenFlower(vec2 p,float nx,float ny,float density){\n vec2 q=p*vec2(nx,ny),id=floor(q),z=fract(q)-.5;\n float rnd=cell(id,nx),r=length(z),a=atan(z.y,z.x);\n float petal=.25+.10*cos(5.*a+rnd*TAU);\n return step(rnd,density)*(1.-smoothstep(petal-.045,petal,r));\n}\nvec3 goldenWood(float grain){return mix(vec3(.46,.24,.065),vec3(.98,.75,.24),clamp(grain,0.,1.));}\n\nvoid main(){\nvec2 p=vUv;vec4 v=vec4(0.);float y=p.y-uGround;\nfor(int i=-1;i<=1;i++){\nfloat n=5.,ix=floor(p.x*n)+float(i),r=cell(vec2(ix,8.),n);\nvec2 z=vec2(p.x-(ix+.5)/n,y);float curve=.050*sin(y*6.+r*TAU);\nfloat w=.030+.028*exp(-max(y,0.)*6.);\nfloat trunk=(1.-smoothstep(w*.80,w,abs(z.x-curve)))*smoothstep(-.02,.035,y);\nfloat b=max(shrineLine(z,vec2(curve,.18),vec2(-.097,.05),.025),shrineLine(z,vec2(curve,.22),vec2(.10,.04),.020));\nb=max(b,shrineLine(z,vec2(curve,.35),vec2(.09,.65),.022));\nfloat vine=1.-smoothstep(.007,.017,abs(z.x-curve-.045*sin(y*14.+r*TAU)));\nvine*=smoothstep(.01,.08,y);\nfloat grain=.5+.5*sin((z.x-curve)*240.+y*9.);\nfloat m=max(trunk,max(b,vine));\nvec3 bark=goldenWood(grain*.67+.33*shrineRock(p,49.));\nbark=mix(bark,vec3(1.,.91,.46),vine*.65);\nif(m>.02)v=vec4(bark,m);}\ngl_FragColor=v;\n}\n",sky:shrineCommon+"\nvoid main(){\nvec2 p=vUv;float n=shrineRock(p,47.);\nfloat grain=.5+.5*sin(TAU*p.x*11.+8.*noise(vec2(p.x*11.,p.y*7.),11.));\nvec3 c=mix(vec3(.42,.25,.08),vec3(.88,.64,.21),grain*.58+n*.42);\nfloat shafts=pow(.5+.5*cos(TAU*(p.x*5.+.10*p.y)),9.)*smoothstep(.05,.85,p.y);\nfloat glow=exp(-abs(p.y-.76)*2.3)*(.48+.52*shrineRock(p,9.));\nc=mix(c,vec3(1.,.92,.54),glow*.64);\nc+=vec3(.48,.39,.17)*shafts*.46;\nc+=vec3(.30,.24,.08)*shrineStar(p,102.);\ngl_FragColor=vec4(clamp(c,0.,1.),1.);\n}\n"},
"star-crater-inner":{ground:shrineCommon+"\nvoid main(){\nvec2 p=vUv;float y=p.y-uGround;\nif(y>.003+.005*noise(vec2(p.x*80.,4.),80.)){gl_FragColor=vec4(0.);return;}\nfloat n=shrineRock(p,64.);vec3 c=mix(vec3(.12,.105,.14),vec3(.37,.29,.29),n);\nfloat fissure=shrineCrack(p,28.);\nvec3 heat=mix(vec3(1.,.25,.035),vec3(.18,.70,1.),step(.68,noise(vec2(p.x*9.,2.),9.)));\nc=mix(c,heat,fissure*.84);gl_FragColor=vec4(c,1.);\n}\n",background:shrineCommon+"\nvoid main(){\nvec2 p=vUv;vec4 v=vec4(0.);float x=p.x;\nfloat shelf=uGround+.045+.065*noise(vec2(x*12.,4.),12.);\nif(p.y<shelf){float n=shrineRock(p,64.);v=vec4(mix(vec3(.19,.09,.11),vec3(.43,.25,.22),n),1.);}\nfloat dy=(p.y-uGround-.025)/.014;float lavaBand=exp(-dy*dy);\nfloat lavaNoise=.65+.35*sin(TAU*x*18.+5.*noise(vec2(x*18.,4.),18.));\nv.rgb=mix(v.rgb,vec3(1.,.35,.035),lavaBand*lavaNoise);v.a=max(v.a,lavaBand*.95);gl_FragColor=v;\n}\n",sky:shrineCommon+"\n// Star crater interior: deep basalt walls behind the existing lava and crystal PNG.\nvoid main(){\n vec2 p=vUv;\n float x=p.x;\n // Wide uneven buttresses and strata, rather than evenly spaced luminous stripes.\n float warp=noise(vec2(x*5.,p.y*2.5+9.),5.)-.5;\n vec2 q=vec2(x+warp*.055,p.y);\n float relief=tex(vec2(q.x*9.,q.y*3.2+8.),9.);\n float grain=tex(vec2(q.x*38.,q.y*19.+17.),38.);\n float strata=.5+.5*sin(TAU*(q.y*5.5+.34*noise(vec2(q.x*8.,q.y*4.),8.)));\n float facets=floor(clamp(relief*.76+strata*.24,0.,.999)*5.)/4.;\n vec3 stone=mix(vec3(.027,.024,.038),vec3(.135,.113,.151),facets);\n stone*=.86+.14*floor(grain*5.)/4.;\n // A darker recess at the cavern ceiling and deep channels between rock faces.\n float recess=smoothstep(.44,.76,noise(vec2(q.x*5.,q.y*2.+32.),5.));\n stone*=1.-.47*recess;\n float overhead=smoothstep(.43,1.,p.y);\n stone*=1.-.56*overhead;\n // Distant thermal reflection along the lower chasm, localized blue crystal glow.\n float height=max(0.,p.y-uGround);\n float heat=exp(-height*4.5);\n float pockets=noise(vec2(x*7.,p.y*4.+54.),7.);\n float cold=smoothstep(.52,.78,pockets);\n vec3 bounced=mix(vec3(.20,.063,.034),vec3(.045,.105,.21),cold);\n vec3 c=stone+bounced*heat*.55;\n // Sparse, muted mineral fissures. The nearer PNG remains the bright focal layer.\n float vein=abs(noise(vec2(q.x*13.,q.y*8.+41.),13.)-.5);\n float mask=smoothstep(.52,.72,noise(vec2(x*8.,p.y*6.+71.),8.));\n float crack=(1.-smoothstep(.012,.037,vein))*mask*(1.-.68*overhead);\n float halo=(1.-smoothstep(.02,.10,vein))*mask*(1.-.68*overhead);\n vec3 mineral=mix(vec3(.58,.16,.045),vec3(.15,.35,.64),cold);\n c+=mineral*(crack*.29+halo*.12);\n // Low contrast haze hides the far wall's base and joins the artwork's smoky depth.\n float haze=exp(-height*2.7)*(.35+.65*noise(vec2(x*6.,p.y*5.+88.),6.));\n c=mix(c,vec3(.16,.12,.16),haze*.19);\n gl_FragColor=vec4(clamp(c,0.,1.),1.);\n}\n"},
"sun-mountain-inner":{ground:shrineCommon+"\nvoid main(){\nvec2 p=vUv;float y=p.y-uGround;\nif(y>.004+.007*noise(vec2(p.x*75.,2.),75.)){gl_FragColor=vec4(0.);return;}\nvec3 c=mix(vec3(.18,.145,.10),vec3(.49,.39,.23),shrineRock(p,70.));\nfloat ore=shrineCrack(p,30.);c=mix(c,vec3(1.,.75,.19),ore*.85);gl_FragColor=vec4(shrineShade(c),1.);\n}\n",background:shrineCommon+"\nvoid main(){\nvec2 p=vUv;vec4 v=vec4(0.);float y=p.y-uGround;\nfor(int i=-1;i<=1;i++){float n=9.,ix=floor(p.x*n)+float(i),r=cell(vec2(ix,8.),n);\nvec2 q=vec2((p.x-(ix+.5)/n)*n,y);float height=.13+.42*r,w=.13+.16*r;\nfloat facet=abs(q.x+.08*q.y)/w+max(0.,y)/height;\nif(r>.28&&y>0.&&facet<1.){float grain=shrineRock(p,80.);vec3 c=mix(vec3(.20,.15,.11),vec3(.63,.48,.26),grain);\nfloat gold=shrineCrack(p,21.);c=mix(c,vec3(1.,.83,.28),gold*.9);v=vec4(shrineShade(c),1.);}}\ngl_FragColor=v;\n}\n",sky:shrineCommon+"\nvoid main(){\nvec2 p=vUv;float n=shrineRock(p,50.);\nfloat strata=.5+.5*sin(TAU*(p.y*14.+p.x*3.)+5.*noise(vec2(p.x*12.,p.y*8.),12.));\nvec3 c=mix(vec3(.105,.08,.075),vec3(.34,.26,.16),n*.7+strata*.3);\nfloat ore=shrineCrack(p,14.);\nfloat shafts=pow(.5+.5*cos(TAU*(p.x*4.+p.y*.16)),10.)*smoothstep(.20,.93,p.y);\nc=mix(c,vec3(1.,.68,.10),ore*.82);c+=vec3(.75,.49,.12)*shafts*.42;gl_FragColor=vec4(shrineShade(c),1.);\n}\n"}
};
const themeSources=Object.fromEntries(Object.values(themes).map(t=>[t.id,t.id==="grassland"?sources:t.id==="underwater"?underwaterSources:innerShrineSources[t.id]||shrineSources[t.id]||{ground:groundSource(t.ground),background:backgroundSource(t.background),sky:skySource(t.sky)}]));


const groups={
 base:["grassland","forest","hills","mountain","lake","river","great-river","sea","wasteland","desert","cave","snow","volcano","lava","underwater","twilight-tree","twilight-tree-top","twilight-tree-inner","sun-mountain","sun-mountain-summit","sun-mountain-inner","star-crater","star-crater-inner","cosmic-sea","cosmic-sea-inner"],
 special:["swamp","wetland","canyon"],
 environment:["acid-swamp","poison-swamp","fog-valley","fumarole","extreme-cold","miasma","death-fog"],
 extras:["herbs","gold-mine","silver-vein","gem-vein","spring","battlefield","road-1","road-2","road-3","rock-field","rock-wall"],
 landmark:[]
};
const presetBase={swamp:"grassland",wetland:"grassland",canyon:"mountain","acid-swamp":"grassland","poison-swamp":"forest","fog-valley":"mountain",fumarole:"volcano","extreme-cold":"snow",miasma:"cave","death-fog":"grassland",herbs:"grassland","gold-mine":"mountain","silver-vein":"cave","gem-vein":"cave",spring:"grassland",battlefield:"grassland","road-1":"grassland","road-2":"grassland","road-3":"grassland","rock-field":"mountain","rock-wall":"cave"};
// Previous layered settings stored these battle views as landmark overlays.
const legacyLandmarkBase={"sun-mountain":"sun-mountain-summit","twilight-tree":"twilight-tree-top","star-crater":"star-crater","cosmic-sea":"cosmic-sea"};
function preset(id){if(!Object.prototype.hasOwnProperty.call(themes,id))id="grassland";return {mode:"layers",theme:id,baseTerrain:presetBase[id]||id,special:groups.special.includes(id)?id:id==="acid-swamp"?"swamp":id==="fog-valley"?"canyon":"",environment:groups.environment.includes(id)?[id]:[],extras:groups.extras.includes(id)?[id]:[],landmark:groups.landmark.includes(id)?id:""};}
function cleanList(raw,allowed){return allowed.filter(id=>Array.isArray(raw)&&raw.includes(id));}
function normalizeScene(raw={}){const s=normalize(raw),p=preset(s.theme);s.mode=raw.mode==="legacy"||(!raw.mode&&Object.prototype.hasOwnProperty.call(raw,"theme"))?"legacy":"layers";s.baseTerrain=groups.base.includes(raw.baseTerrain)?raw.baseTerrain:p.baseTerrain;s.special=raw.special===""||groups.special.includes(raw.special)?raw.special:p.special;s.environment=cleanList(raw.environment??p.environment,groups.environment);s.extras=cleanList(raw.extras??p.extras,groups.extras);const roads=s.extras.filter(x=>x.startsWith("road-"));if(roads.length>1)s.extras=s.extras.filter(x=>!x.startsWith("road-")||x===roads.at(-1));if(s.mode!=="legacy"&&!Object.prototype.hasOwnProperty.call(innerShrineSources,s.baseTerrain)&&Object.prototype.hasOwnProperty.call(legacyLandmarkBase,raw.landmark))s.baseTerrain=legacyLandmarkBase[raw.landmark];s.landmark="";return s;}
const block=s=>"{"+s+"}";
function groundOverlay(id){const ore={"gold-mine":"vec3(.95,.72,.19)","silver-vein":"vec3(.80,.90,.99)","gem-vein":"vec3(.45,.80,.98)"}[id];if(ore)return block("vec2 z=vec2(p.x*58.,p.y*28.);vec2 q=fract(z)-.5;float m=step(.72,cell(floor(z),58.))*(1.-step(.32,abs(q.x)+abs(q.y)*.72));v.rgb=mix(v.rgb,shade("+ore+"),m*.85);");
if(id==="herbs")return block("float x=fract(p.x*95.);float r=cell(vec2(floor(p.x*95.),9.),95.);float m=step(.65,r)*step(abs(x-.5),.22)*step(abs(y+.008),.009);v.rgb=mix(v.rgb,shade(vec3(.92,.80,.36)),m);");
if(id==="spring"||id==="swamp"||id==="wetland"||id==="acid-swamp"||id==="poison-swamp"){const col={spring:"vec3(.35,.72,.80)",swamp:"vec3(.26,.43,.32)",wetland:"vec3(.32,.53,.38)","acid-swamp":"vec3(.67,.78,.19)","poison-swamp":"vec3(.37,.52,.18)"}[id];return block("float pool=noise(vec2(p.x*12.,2.),12.);float m=step(.43,pool)*smoothstep(-.06,-.015,y);float ripple=.5+.5*sin(TAU*(p.y*45.+noise(vec2(p.x*18.,p.y*6.),18.)*.3));v.rgb=mix(v.rgb,shade("+col+"*(.72+.28*ripple)),m*.88);");}
if(id.startsWith("road-")){const n=id==="road-1"?"42.":id==="road-2"?"32.":"20.";return block("vec2 z=vec2(p.x*"+n+",(y+.04)*36.);z.x+=.5*mod(floor(z.y),2.);float m=smoothstep(-.075,-.048,y)*(1.-step(.004,y));float q=cell(floor(z),"+n+");vec3 c="+(id==="road-1"?"mix(vec3(.48,.32,.18),vec3(.74,.57,.35),q)":"mix(vec3(.31,.33,.35),vec3(.72,.74,.69),q)*(.64+.36*step(.07,fract(z.x))*step(.1,fract(z.y)))")+";v.rgb=mix(v.rgb,shade(c),m);");}
if(id==="battlefield")return block("float n=tex(vec2(p.x*39.,p.y*21.),39.);v.rgb=mix(v.rgb,shade(vec3(.24,.18,.13)),smoothstep(.38,.73,n)*.65);");
if(id==="rock-field"||id==="rock-wall"||id==="canyon")return block("float n=tex(vec2(p.x*54.,p.y*28.),54.);v.rgb=mix(v.rgb,shade(mix(vec3(.30,.28,.26),vec3(.65,.60,.53),n)),smoothstep(.42,.75,n)*.7);");
if(id==="extreme-cold")return block("float n=tex(vec2(p.x*30.,p.y*13.),30.);v.rgb=mix(v.rgb,shade(vec3(.81,.92,.98)),smoothstep(-.07,.001,y)*(.55+.4*n));");
return "";}
function middleOverlay(id){if(["swamp","wetland","herbs","spring"].includes(id)){return block("float n=70.,ix=floor(p.x*n),r=cell(vec2(ix,31.),n);float z=abs(fract(p.x*n)-.5);float height=.016+.06*r;float m=step(.58,r)*step(z,.10)*step(uGround,p.y)*step(p.y,uGround+height);v=overlayOver(v,vec4(shade(vec3(.28,.43,.19)),m));");}
if(["canyon","rock-field","rock-wall","battlefield","gold-mine","silver-vein","gem-vein"].includes(id)){const n=id==="rock-wall"?"12.":"27.";const c={"gold-mine":"vec3(.82,.63,.20)","silver-vein":"vec3(.74,.83,.88)","gem-vein":"vec3(.39,.68,.89)"}[id]||"vec3(.40,.37,.34)";return block("float n="+n+",ix=floor(p.x*n),r=cell(vec2(ix,41.),n),z=abs(fract(p.x*n)-.5);float hh="+(id==="rock-wall"?".11+.23*r":".025+.09*r")+";float m=step(.53,r)*step(z,.42)*step(uGround,p.y)*step(p.y,uGround+hh*(1.-z*.65));v=overlayOver(v,vec4(shade("+c+"*(.62+.38*step(z,.2))),m));");}
if(id==="fumarole")return block("float n=8.,ix=floor(p.x*n),r=cell(vec2(ix,51.),n);float z=abs(fract(p.x*n)-.5);float h=max(0.,p.y-uGround);float plume=exp(-z*z/(.008+.07*h))*smoothstep(0.,.04,h)*(1.-smoothstep(.25,.65,h))*tex(vec2(p.x*32.,p.y*16.),32.)*step(.35,r);v=overlayOver(v,vec4(shade(vec3(.74,.66,.47)),plume*.8));");
return "";}
const atmosphereColors={"acid-swamp":"vec3(.70,.79,.30)","poison-swamp":"vec3(.42,.55,.23)","fog-valley":"vec3(.86,.91,.93)",fumarole:"vec3(.79,.69,.48)","extreme-cold":"vec3(.77,.90,.99)",miasma:"vec3(.53,.60,.25)","death-fog":"vec3(.55,.52,.65)"};
function atmosphere(id,k){const c=atmosphereColors[id];if(!c)return "";const density=id==="fog-valley"||id==="death-fog"||id==="miasma"?".63":".36";return block("float n=tex(vec2(p.x*12.,p.y*6.),12.);float f=(1.-smoothstep(uGround+.04,.87,p.y))*(.32+.68*n)*"+density+";v.rgb=mix(v.rgb,"+c+",f);"+(k==="background"?"float mist=(1.-smoothstep(uGround+.02,.72,p.y))*smoothstep(uGround-.04,uGround+.025,p.y)*n*"+density+"*.50;v=overlayOver(v,vec4("+c+",mist));":""));}

 // Original transparent artwork is an independent middle layer, not a replacement for the battle floor or sky.
const shrineArtIds=["twilight-tree","sun-mountain","star-crater","cosmic-sea"];
function shrineArtId(s){const id=s.mode==="legacy"?s.theme:s.baseTerrain;return s.interior==="none"&&shrineArtIds.includes(id)?id:null;}
// Scene-wide generated backgrounds are independent of the four exterior icon/ground pairs.
const shrineSceneArtPaths={"twilight-tree-inner":"shrine-art/twilight-tree-interior.png","twilight-tree-top":"shrine-art/twilight-tree-top.png","sun-mountain-inner":"shrine-art/sun-mountain-interior.png","sun-mountain-summit":"shrine-art/sun-mountain-summit.png","star-crater-inner":"shrine-art/star-crater-interior.png","cosmic-sea-inner":"shrine-art/cosmic-sea-interior.png"};
const shrineTreeGroundPaths={flat:"shrine-ground/twilight-tree-interior-flat.png",roots:"shrine-ground/twilight-tree-interior-roots.png"};
const shrineSceneGroundPaths={"twilight-tree-inner":shrineTreeGroundPaths,"twilight-tree-top":shrineTreeGroundPaths,"sun-mountain-inner":{flat:"shrine-ground/sun-mountain-interior.png"},"sun-mountain-summit":{flat:"shrine-ground/sun-mountain-interior.png"},"star-crater-inner":{flat:"shrine-ground/star-crater-interior.png"},"cosmic-sea-inner":{flat:"shrine-ground/cosmic-sea-interior.png"}};
function shrineGroundVariants(s){const id=shrineSceneArtId(s);return id&&shrineSceneGroundPaths[id]===shrineTreeGroundPaths?["flat","roots"]:[];}
// Medium-detail approved exteriors. Original WebPs remain available in original mode.
const shrineSurroundingsPaths=Object.fromEntries(["twilight-tree","sun-mountain","star-crater"].map(id=>[id,"shrine-art/"+id+"-surroundings-medium.png"]));
const shrineMediumObjectPaths={"twilight-tree":"shrine-art/twilight-tree-object-medium.png","sun-mountain":"shrine-art/sun-mountain-object-medium.png","star-crater":"shrine-art/star-crater-object-medium.png"};
// Alpha >= 128: centre-band visible lower edge of the new PNGs; tree median row 872 of 887.
const shrineMediumProfiles={
 "twilight-tree":{top:0,bottom:872/887,width:.94,backgroundRidge:607/768},
 "sun-mountain":{top:12/768,bottom:760/768,width:.94,backgroundRidge:628/768},
 "star-crater":{top:135/768,bottom:701/768,width:.96,backgroundRidge:603/768}
};
const twilightDistantForestPath="shrine-art/twilight-tree-distant-forest.png";
const twilightForestGroundPath="shrine-ground/twilight-tree-forest-floor.png";
function twilightDistantForest(s){return s.shrineArtMode==="generated"&&shrineArtId(s)==="twilight-tree";}
function shrineSurroundingsPlan(s){const id=shrineArtId(s);return s.shrineArtMode==="generated"&&id&&!twilightDistantForest(s)&&shrineSurroundingsPaths[id]?{id,path:shrineSurroundingsPaths[id]}:null;}
const shrineImagePaths=[twilightDistantForestPath,twilightForestGroundPath,...Object.values(shrineSurroundingsPaths),...Object.values(shrineMediumObjectPaths),...shrineArtIds.flatMap(id=>["shrine-art/"+id+".webp","shrine-ground/"+id+".png"]),...Object.values(shrineSceneArtPaths),...new Set(Object.values(shrineSceneGroundPaths).flatMap(Object.values))];
function shrineSceneArtId(s){const id=s.mode==="legacy"?s.theme:s.baseTerrain;return s.interior==="none"&&Object.prototype.hasOwnProperty.call(shrineSceneArtPaths,id)?id:null;}
function shrineArtPlan(s){
 if(s.shrineArtMode==="glsl")return null;
 const scene=shrineSceneArtId(s),id=shrineArtId(s);
 // Only the cosmic exterior omits its background image; the interior uses its approved PNG.
 if(s.shrineArtMode==="generated"&&id==="cosmic-sea")return null;
 if(twilightDistantForest(s))return {id,path:twilightDistantForestPath};
 if(scene)return {id:scene,path:shrineSceneArtPaths[scene]};
 return id?{id,path:(s.shrineArtMode==="generated"&&shrineMediumObjectPaths[id])||"shrine-art/"+id+".webp"}:null;
}
function shrineSceneArtRect(s,iw,ih){
 if(!(iw>0&&ih>0))throw Error("神域背景画像の寸法が不正です");
 const scale=Math.max(s.width/iw,s.height/ih),w=iw*scale,h=ih*scale;
 return {x:(s.width-w)/2,y:(s.height-h)/2,w,h};
}

// Generated transparent ground artwork, 2048x768. Contact rows measured on each source image.
const shrineGroundAnchors={
 "twilight-tree":{surface:585,iconBottom:197},
 "sun-mountain":{surface:644,iconBottom:196},
 "star-crater":{surface:684,iconBottom:193},
 "cosmic-sea":{surface:661,iconBottom:180}
};
function shrineGroundPlan(s){
 if(s.shrineArtMode!=="generated")return null;
 const scene=shrineSceneArtId(s),paths=shrineSceneGroundPaths[scene];
 if(paths)return {id:scene,path:paths[s.shrineGroundVariant]||paths.flat};
 const id=shrineArtId(s);
 return id?{id,path:twilightDistantForest(s)?twilightForestGroundPath:"shrine-ground/"+id+".png"}:null;
}
const shrineSceneGroundSurfaces={[twilightForestGroundPath]:589,"shrine-ground/twilight-tree-interior-flat.png":520,"shrine-ground/twilight-tree-interior-roots.png":520,"shrine-ground/sun-mountain-interior.png":540,"shrine-ground/star-crater-interior.png":540,"shrine-ground/cosmic-sea-interior.png":540};
function shrineGroundRect(s){
 const h=Math.max(1,Math.round(s.height*s.groundHeight/20));
 return {x:0,y:s.height-h,w:s.width,h};
}
function shrineGroundSurface(s){
 const plan=shrineGroundPlan(s);
 if(!plan)return null;
 const r=shrineGroundRect(s);
 return r.y+r.h*(shrineSceneGroundSurfaces[plan.path]??shrineGroundAnchors[plan.id].surface)/768;
}
function shrineGeneratedArtRect(s,iw,ih){
 if(!(iw>0&&ih>0))throw Error("神域原画像の寸法が不正です");
 const p=shrineGroundPlan(s),surface=shrineGroundSurface(s);
 if(!p)return shrineArtRect(s,iw,ih);
 const profile=shrineSurroundingsPlan(s)&&shrineMediumProfiles[p.id];
 if(profile){
  // Fit the visible silhouette, not its transparent canvas. Sink the visible foot slightly into the foreground.
  const contact=surface+Math.min(s.height-surface,Math.max(2,s.height*.015));
  const topMargin=s.height*.025;
  const scale=Math.min(s.width*profile.width/iw,Math.max(1,contact-topMargin)/(ih*(profile.bottom-profile.top)));
  const w=Math.max(1,Math.round(iw*scale)),h=Math.max(1,Math.round(ih*scale));
  return {x:Math.round((s.width-w)/2),y:Math.round(contact-h*profile.bottom),w,h};
 }
 const scale=Math.min(s.width*.80/iw,Math.max(1,surface*.96)/ih);
 const w=Math.max(1,Math.round(iw*scale)),h=Math.max(1,Math.round(ih*scale));
 const bottom=(shrineGroundAnchors[p.id]?.iconBottom??200)/200;
 return {x:Math.round((s.width-w)/2),y:Math.max(0,Math.round(surface-h*bottom+h*.025)),w,h};
}
function drawShrineGround(ctx,s,img){
 if(!shrineGroundPlan(s))return false;
 const r=shrineGroundRect(s);
 ctx.save();try{ctx.imageSmoothingEnabled=false;ctx.drawImage(img,r.x,r.y,r.w,r.h);}finally{ctx.restore();}
 return true;
}
function shrineLayerOffset(s,k,x,w){
 return ((x*(k==="sky"?.08:k==="background"&&(twilightDistantForest(s)||shrineSurroundingsPlan(s)||!(shrineArtId(s)&&shrineGroundPlan(s)))?.35:1)%w)+w)%w;
}

function shrineArtRect(s,iw,ih){
 if(!(iw>0&&ih>0))throw Error("神域原画像の寸法が不正です");
 const w=s.width,h=s.height,baseline=h*(1-s.groundHeight/100);
 const scale=Math.min(w*.80/iw,baseline*.96/ih);
 const dw=Math.max(1,Math.round(iw*scale)),dh=Math.max(1,Math.round(ih*scale));
 // The transparent icon's box is not its contact edge. Sink its lower part behind the foreground.
 const embed=Math.min(Math.round(h-baseline),Math.max(1,Math.round(dh*.075)));
 return {x:Math.round((w-dw)/2),y:Math.round(baseline-dh)+embed,w:dw,h:dh};
}
const shrineContactPalette={
 "twilight-tree":[[42,23,57],[83,49,105],[117,76,143]],
 "sun-mountain":[[49,39,33],[88,70,50],[133,105,74]],
 "star-crater":[[33,32,42],[66,59,64],[99,88,84]],
 "cosmic-sea":[[14,16,45],[30,30,76],[53,45,111]]
};
function shrineContactPlan(s,r){
 const id=shrineArtId(s);
 if(!id)return null;
 const base=s.height*(1-s.groundHeight/100),cx=r.x+r.w/2;
 const half=Math.max(1,Math.min(r.w*.80,s.width*.48));
 const rise=Math.max(2,Math.min(base*.14,r.h*.095));
 const bottom=Math.min(s.height,Math.ceil(base+Math.max(2,r.h*.055)));
 return {cx,base,half,rise,bottom,palette:shrineContactPalette[id]};
}
function shrineContactColor(s,palette,light){
 const f=Math.max(0,Math.min(1,light))*2,i=Math.min(1,Math.floor(f)),t=f-i;
 const shade=s.period==="night"?[.58,.65,.84]:s.period==="sunset"?[1,.87,.74]:[1,1,1];
 return "rgb("+palette[i].map((c,k)=>Math.round((c+(palette[i+1][k]-c)*t)*shade[k])).join(",")+")";
}
function drawShrineContact(ctx,s,r){
 const p=shrineContactPlan(s,r);if(!p)return;
 const step=Math.max(1,Math.round(s.pixel)),left=Math.floor(p.cx-p.half),right=Math.ceil(p.cx+p.half);
 // Low irregular mound follows the shrine art's parallax, including its contact shadow.
 for(let x=left;x<right;x+=step){
  const u=(x+step*.5-p.cx)/p.half,profile=Math.max(0,1-u*u);
  const jitter=.88+.12*Math.sin(x*.19+s.seed*.11)+.07*Math.sin(x*.47);
  const top=Math.round(p.base-p.rise*profile*profile*jitter);
  if(top>=p.bottom)continue;
  const light=.43+.14*Math.sin(x*.11+s.seed*.017)+.08*Math.sin(x*.59);
  ctx.fillStyle=shrineContactColor(s,p.palette,light);
  ctx.fillRect(x,top,Math.min(step,right-x),p.bottom-top);
  ctx.fillStyle=shrineContactColor(s,p.palette,light+.24);
  ctx.fillRect(x,top,Math.min(step,right-x),Math.min(step,p.bottom-top));
  const detail=top+Math.max(step,Math.round((p.bottom-top)*(.36+.12*Math.sin(x*.08))));
  if(detail<p.bottom){
   ctx.fillStyle=shrineContactColor(s,p.palette,light-.12);
   ctx.fillRect(x,detail,Math.min(step,right-x),Math.min(step,p.bottom-detail));
  }
 }
 // Darken the narrow contact area, without touching the transparent source image itself.
 for(let i=0;i<3;i++){
  ctx.fillStyle="rgba(15,10,24,"+(.10+i*.045)+")";
  ctx.beginPath();
  ctx.ellipse(p.cx,p.base-p.rise*.22,p.half*(.65-i*.13),Math.max(1,p.rise*(.38-i*.07)),0,0,Math.PI*2);
  ctx.fill();
 }
}
function shrineSurroundingsRect(s,iw,ih){
 const plan=shrineSurroundingsPlan(s);
 if(!plan)return null;
 const r=shrineSceneArtRect(s,iw,ih);
 // Raise/lower the valley floor with the unchanged foreground. Keep original aspect and enough overlap.
 return {...r,y:Math.round(shrineGroundSurface(s)-s.height*.045-r.h*shrineMediumProfiles[plan.id].backgroundRidge)};
}
function drawShrineSurroundings(ctx,s,img){
 if(!shrineSurroundingsPlan(s))return false;
 const r=shrineSurroundingsRect(s,img.naturalWidth,img.naturalHeight);
 ctx.save();try{ctx.imageSmoothingEnabled=false;ctx.drawImage(img,r.x,r.y,r.w,r.h);}finally{ctx.restore();}
 return true;
}
function drawShrineArt(ctx,s,img,groundImg){
 const plan=shrineArtPlan(s);
 if(!plan)return false;
 if(shrineSceneArtId(s)||twilightDistantForest(s)){
  const r=shrineSceneArtRect(s,img.naturalWidth,img.naturalHeight);
  ctx.save();try{ctx.imageSmoothingEnabled=false;ctx.drawImage(img,r.x,r.y,r.w,r.h);}finally{ctx.restore();}
  return true;
 }
 const generated=!!shrineGroundPlan(s),r=generated?shrineGeneratedArtRect(s,img.naturalWidth,img.naturalHeight):shrineArtRect(s,img.naturalWidth,img.naturalHeight);
 ctx.save();try{
  ctx.imageSmoothingEnabled=false;
  if(!generated)drawShrineContact(ctx,s,r);
  ctx.drawImage(img,r.x,r.y,r.w,r.h);
  // Only the split exterior prop: remove pixels hidden by the actual foreground alpha.
  // The existing ground layer and later GLSL props remain untouched; the exported prop is masked too.
  if(shrineSurroundingsPlan(s)&&groundImg){
   ctx.globalCompositeOperation="destination-out";
   const g=shrineGroundRect(s);
   ctx.drawImage(groundImg,g.x,g.y,g.w,g.h);
  }
 }finally{ctx.restore();}
 return true;
}
const shrineArtTransparent=common+"\nvoid main(){gl_FragColor=vec4(0.);}\n";
// Default cosmic exterior already has the galaxy in its sky: do not paint a second disk or rock ring.
function shrineBlankBackground(s){return !!shrineArtPlan(s)||(s.shrineArtMode==="generated"&&shrineArtId(s)==="cosmic-sea");}
function composedSource(s,k,split=false){const id=s.baseTerrain,src=(k==="background"&&shrineBlankBackground(s)||k==="ground"&&shrineGroundPlan(s))?shrineArtTransparent:themeSources[id][k];let additions="";const ids=[s.special,...s.extras,...s.environment].filter(Boolean);if(k==="ground")additions=ids.map(groundOverlay).join("");if(k==="background"&&!split)additions=ids.map(middleOverlay).join("");additions+=s.environment.map(id=>atmosphere(id,k)).join("");if(!additions)return src;return "vec4 terrainBaseColor;\n"+src.replace(/\bvoid main\s*\(\s*\)/,"void terrainBaseMain()").replace(/\bgl_FragColor\b/g,"terrainBaseColor")+"\nvec4 overlayOver(vec4 a,vec4 b){float alpha=b.a+a.a*(1.-b.a);return vec4((b.rgb*b.a+a.rgb*a.a*(1.-b.a))/max(alpha,.00001),alpha);}\nvoid main(){terrainBaseMain();vec4 v=terrainBaseColor;vec2 p=vUv;float y=p.y-uGround;"+additions+"gl_FragColor=v;}";}
function sceneSource(s,k){return s.code[k]||(s.mode==="legacy"?((k==="background"&&shrineBlankBackground(s)||k==="ground"&&shrineGroundPlan(s))?shrineArtTransparent:themeSources[s.theme][k]):composedSource(s,k));}
function filename(s){return s.mode==="legacy"?s.theme:[s.baseTerrain,s.special,...s.extras,...s.environment,s.landmark].filter(Boolean).join("+");}


const weatherRows=[["none","なし（晴れ）",null],["clouds","曇り","magic-cs-455-sustain"],["rain","雨","magic-cs-299-sustain"],["fog","霧・冷霧","magic-cs-277-sustain"],["snow","雪","magic-cs-278-sustain"],["snowfall","雪景色","magic-cs-272-sustain"],["blizzard","吹雪","magic-cs-282-sustain"],["ground-snow","地吹雪","magic-cs-286-sustain"],["wind","強風","magic-cs-460-sustain"],["storm","大嵐","magic-cs-468-sustain"],["rainstorm","暴風雨","magic-cs-470-sustain"],["sandstorm","砂嵐","magic-cs-497-sustain"],["duststorm","砂塵暴風","magic-cs-467-sustain"],["thundercloud","雷雲","thunder-thundercloud-sustain"],["thunder-rain","雷雨","thunder-thunder-rain-sustain"],["supercell","巨大積乱雲","thunder-supercell-sustain"],["poison-fog","毒霧","magic-cs-357-sustain"]];
const weather=Object.fromEntries(weatherRows.map(([id,name,sourceId])=>[id,{id,name,sourceId}]));
function weatherSource(id,studio){const r=weather[id];if(!r||!r.sourceId)return null;const record=studio.records.find(x=>x.id===r.sourceId&&x.loop),original=studio.sources[r.sourceId];if(!record||typeof original!=="string")throw Error("持続エフェクトが見つかりません: "+r.sourceId);
const main=/void main\(\)\{vec2 p=\(vUv-\.5\)\*2\.;p\*=vec2\(max\(1\.,uAspect\),max\(1\.,1\.\/uAspect\)\);p\/=max\(\.1,uSize\);gl_FragColor=effect\(p,uTime,uProgress\);\}\s*$/;
if(!main.test(original))throw Error("天候GLSLの座標形式が未対応: "+r.sourceId);
return {record,code:original.replace(main,"void main(){vec2 p=(vUv-.5)*2.;p.x*=1.12;gl_FragColor=effect(p,uTime,uProgress);}")};}
function weatherSettings(s,studio){const w=weatherSource(s.weather,studio);if(!w)return null;const [width,height]=[Math.ceil(s.width/s.pixel),Math.ceil(s.height/s.pixel)];return {width,height,duration:w.record.duration,speed:1,size:100,glow:45,seed:s.seed,color:w.record.color||"#b9d9ef",core:"#ffffff",shape:"lightning",shaderLayers:[studio.layer({name:weather[s.weather].name,code:w.code})]};}
function normalizeWeather(raw,s){s.weather=Object.prototype.hasOwnProperty.call(weather,raw.weather)?raw.weather:"none";const bound=(v,lo,hi,d)=>v!=null&&v!==""&&Number.isFinite(Number(v))?Math.max(lo,Math.min(hi,Number(v))):d;s.weatherOpacity=bound(raw.weatherOpacity,0,100,75);s.weatherSpeed=bound(raw.weatherSpeed,.25,3,1);s.weatherVisible=raw.weatherVisible!==false;return s;}

function editableScene(raw={}){const s=normalizeWeather(raw,normalizeScene(raw));return normalizeWeather(s,normalizeScene({...s,mode:"layers",theme:s.baseTerrain}));}

const sceneryCatalog={"settlement":{"none":"なし","village":"村","town":"街","city":"都市","castle":"城","wall":"城壁","ruins":"廃墟","bridge":"橋","harbor":"港"},"interior":{"none":"屋外","house":"民家","tavern":"酒場","temple":"神殿","palace":"城内","dungeon":"地下牢","shop":"商店","library":"図書館","forge":"鍛冶場"},"season":{"normal":"標準","spring":"春","summer":"夏","autumn":"秋","winter":"冬"},"altitude":{"ground":"地上","highland":"高山","clouds":"雲上","sky":"天空"},"celestial":{"none":"なし","sun":"太陽","moon":"月","stars":"星空","twomoons":"二つの月"},"props":{"none":"なし","trees":"木","rocks":"岩","flowers":"花","crystals":"結晶"},"motion":{"none":"なし","wind":"草木の揺れ","water":"流水・波","lava":"溶岩","cloud":"雲の流れ","auto":"地形に合わせる"},"disaster":{"none":"なし","fire":"山火事","flood":"洪水","typhoon":"台風","eruption":"噴火"}};
const sceneryDefaults={shrineArtMode:"generated",shrineGroundVariant:"flat",settlement:"none",interior:"none",season:"normal",altitude:"ground",celestial:"none",props:"none",motion:"none",disaster:"none",buildingDensity:60,propDensity:50,propSize:100,propOffset:0,tintGround:"#ffffff",tintBackground:"#ffffff",tintSky:"#ffffff",tintStrength:0};

const imageFormats=Object.freeze({png:Object.freeze({ext:"png",mime:"image/png",label:"PNG"}),webp:Object.freeze({ext:"webp",mime:"image/webp",label:"WebP"})});
function normalizeImageOptions(raw,s){s.imageFormat=raw.imageFormat==="webp"?"webp":"png";s.webpQuality=raw.webpQuality!=null&&raw.webpQuality!==""&&Number.isFinite(Number(raw.webpQuality))?Math.round(Math.max(1,Math.min(100,Number(raw.webpQuality)))):100;return s;}
function imageSpec(s){const opt=normalizeImageOptions(s||{},{}),format=imageFormats[opt.imageFormat];return {...format,quality:opt.imageFormat==="webp"?opt.webpQuality/100:undefined};}
function encodeImage(canvas,spec){return new Promise((resolve,reject)=>{canvas.toBlob(blob=>{if(!blob){reject(Error(spec.label+"出力失敗"));return;}if(blob.type!==spec.mime){reject(Error(spec.label+"形式の出力にこのブラウザは対応していません。PNGを選択してください。"));return;}resolve(blob);},spec.mime,spec.quality);});}

function normalizeScenery(raw,s){s.shrineArtMode=["glsl","original","generated"].includes(raw.shrineArtMode)?raw.shrineArtMode:"generated";s.shrineGroundVariant=raw.shrineGroundVariant==="roots"?"roots":"flat";for(const [k,opts] of Object.entries(sceneryCatalog))s[k]=Object.prototype.hasOwnProperty.call(opts,raw[k])?raw[k]:sceneryDefaults[k];for(const [k,lo,hi] of [["buildingDensity",0,100],["propDensity",0,100],["propSize",30,200],["propOffset",0,100],["tintStrength",0,100]])s[k]=raw[k]!=null&&raw[k]!==""&&Number.isFinite(Number(raw[k]))?Math.round(Math.max(lo,Math.min(hi,Number(raw[k])))):sceneryDefaults[k];for(const k of ["tintGround","tintBackground","tintSky"])s[k]=/^#[0-9a-f]{6}$/i.test(raw[k]||"")?raw[k].toLowerCase():sceneryDefaults[k];return normalizeImageOptions(raw,s);}
const indoorPalette={house:["#63432d","#a67b50","#87684e"],tavern:["#4d3023","#8a5e39","#6e4b32"],temple:["#65717b","#b8bdba","#868e9a"],palace:["#625568","#b4a4a1","#806779"],dungeon:["#30343f","#656974","#454957"],shop:["#664b35","#af8a56","#8c7554"],library:["#543b2d","#997444","#6e5140"],forge:["#35363c","#777472","#544c47"]};
function indoorSource(s,k){const [a,b,c]=indoorPalette[s.interior].map(color);let body="";
if(k==="sky")body="float n=tex(vec2(p.x*40.,p.y*24.),40.);v=vec4(mix(A,C,n)*(.65+.35*p.y),1.);";
if(k==="ground")body="if(p.y<=uGround){vec2 z=vec2(p.x*24.,p.y*30.);z.x+=.5*mod(floor(z.y),2.);float m=step(.04,fract(z.x))*step(.07,fract(z.y));v=vec4(mix(A*.55,mix(A,B,cell(floor(z),24.)),m),1.);}";
if(k==="background"){body="vec2 z=vec2(p.x*14.,p.y*13.);z.x+=.5*mod(floor(z.y),2.);float joint=step(.04,fract(z.x))*step(.06,fract(z.y));float n=cell(floor(z),14.);if(p.y>uGround&&p.y<.91)v=vec4(mix(A*.65,mix(A,B,n*.62),joint),1.);float x=abs(fract(p.x*6.)-.5),y=p.y-uGround;";
const fixtures={house:"if(x<.24&&y>.23&&y<.46)v=vec4(mix(vec3(.18,.20,.24),vec3(.74,.81,.75),step(.025,x)*step(.02,abs(y-.345))),1.);",tavern:"if(x<.38&&y<.16&&y>0.)v=vec4(A*.67,1.);if(x<.36&&y>.20&&y<.23)v=vec4(B,1.);if(x<.23&&y>.23&&y<.38)v=vec4(mix(A,B,step(.3,fract(p.x*96.))),1.);",temple:"if(x<.12||x<.19&&y<.07)v=vec4(B,1.);if(length(vec2(x/.32,(y-.48)/.15))<1.)v=vec4(mix(vec3(.24,.37,.66),vec3(.84,.63,.33),step(.22,abs(fract(p.x*72.)-.5))),1.);",palace:"if(x<.12)v=vec4(B,1.);if(x>.2&&y>.12&&y<.56)v=vec4(mix(vec3(.30,.09,.17),vec3(.53,.17,.27),.5+.5*sin(p.x*TAU*60.)),1.);",dungeon:"if(x<.32&&y>.08&&y<.46)v=vec4(mix(vec3(.10,.10,.13),B,step(.30,abs(fract(p.x*54.)-.5))),1.);",shop:"if(x<.38&&y<.16)v=vec4(A,1.);if(x<.35&&y>.18&&y<.43)v=vec4(mix(A,B,step(.13,fract(p.x*84.))*step(.18,fract(y*18.))),1.);",library:"if(x<.40&&y>.04&&y<.56){float book=cell(vec2(floor(p.x*120.),floor(y*12.)),120.);v=vec4(mix(A,mix(B,vec3(.33,.39,.30),book),step(.12,fract(y*12.))*step(.13,fract(p.x*120.))),1.);}",forge:"if(x<.30&&y>.04&&y<.32)v=vec4(mix(A,vec3(.95,.38,.08),(1.-smoothstep(0.,.28,length(vec2(x,y-.13))))),1.);if(x>.32&&y<.14)v=vec4(B*.65,1.);"};body+=fixtures[s.interior];}
return common+"\nconst vec3 A="+a+",B="+b+",C="+c+";\nvoid main(){vec2 p=vUv;vec4 v=vec4(0.);"+body+"gl_FragColor=v;}";}
function buildings(s){const mode=s.settlement;if(mode==="none")return "";const n={village:9,town:15,city:19,castle:5,wall:12,ruins:10,bridge:8,harbor:10}[mode];const h={village:.16,town:.23,city:.31,castle:.43,wall:.25,ruins:.26,bridge:.10,harbor:.19}[mode];return block("float n="+n+".;float ix=floor(p.x*n),r=cell(vec2(ix,73.),n),x=abs(fract(p.x*n)-.5),y=p.y-uGround,hh="+h.toFixed(3)+"*(.65+.5*r);if(r<"+(s.buildingDensity/100).toFixed(3)+"){float wall=step(x,.37)*step(0.,y)*step(y,hh);float roof=step(x,.44)*step(hh,y)*step(y,hh+.07*(1.-x/.44));vec3 c=mix(vec3(.32,.25,.20),vec3(.71,.61,.47),tex(vec2(p.x*80.,p.y*35.),80.));"+(mode==="castle"||mode==="wall"?"roof=step(hh,y)*step(y,hh+.035)*step(.23,abs(fract(p.x*n*5.)-.5));c=mix(vec3(.33,.35,.40),vec3(.67,.65,.60),noise(vec2(p.x*100.,p.y*60.),100.));":mode==="ruins"?"wall*=step(y,hh*(.65+.35*noise(vec2(p.x*80.,3.),80.)));roof=0.;":mode==="bridge"?"wall*=step(.065,y)+step(x,.06)*step(y,.065);roof=0.;":mode==="harbor"?"c=mix(c,vec3(.57,.36,.19),.6);":"")+"float win=step(.28,abs(fract(p.x*n*3.)-.5))*step(.25,fract(y*16.))*step(fract(y*16.),.62);c=mix(c,vec3(.23,.18,.15),win*.75);v=overlayOver(v,vec4(shade(c),clamp(wall,0.,1.)));v=overlayOver(v,vec4(shade(vec3(.43,.19,.14)),roof));}");}
function sceneProps(s,k){if(s.props==="none"||k!=="background")return "";const color={trees:"vec3(.21,.48,.25)",rocks:"vec3(.53,.52,.49)",flowers:"vec3(.94,.66,.35)",crystals:"vec3(.49,.76,.94)"}[s.props];return block("float n=32.,ix=floor(p.x*n+"+(s.propOffset/100).toFixed(2)+"),r=cell(vec2(ix,92.),n),x=abs(fract(p.x*n+"+(s.propOffset/100).toFixed(2)+")-.5);float y=p.y-uGround,hh="+(s.propSize/100).toFixed(2)+"*(.035+.09*r);float m=step(r,"+(s.propDensity/100).toFixed(2)+")*step(0.,y)*step(y,hh)*step(x,.42*(1.-.7*y/max(hh,.001)));"+(s.props==="trees"?"m=max(m,step(x,.065)*step(0.,y)*step(y,hh*.6)*step(r,"+(s.propDensity/100).toFixed(2)+"));":s.props==="flowers"?"m*=step(hh*.7,y);":"")+"v=overlayOver(v,vec4(shade("+color+"),m));");}
// A normalized scene clock. Each moving noise sample is blended back to the
// beginning of its path with zero blend slope at the seam. X noise stays tiled.
const sceneLoop=Object.freeze({duration:4,columns:4,rows:3,frames:12});
function scenePhase(t){return Number.isFinite(t)?((t%1)+1)%1:0;}
function sceneFramePhase(i){return scenePhase(i/sceneLoop.frames);}
function advanceScenePhase(t,seconds){return scenePhase(t+seconds/sceneLoop.duration);}
function sceneLoopNoise(coord,period,dx,dy){
 return "float t=fract(uSceneTime);vec2 q="+coord+",d=vec2("+dx+","+dy+");float n=mix(tex(q+d*t,"+period+"),tex(q+d*(t-1.),"+period+"),smoothstep(0.,1.,t));";
}

function sceneryAdd(s,k,split=false){let a="";if(s.interior==="none"){if(k==="background"&&!split)a+=buildings(s)+sceneProps(s,k);if(s.season!=="normal"){const c={spring:"vec3(.66,.85,.49)",summer:"vec3(.49,.72,.26)",autumn:"vec3(.74,.42,.17)",winter:"vec3(.83,.91,.96)"}[s.season];if(k!=="sky")a+=block("float n=tex(vec2(p.x*38.,p.y*20.),38.);float green=clamp((v.g-v.r)*4.+.3,0.,1.);v.rgb=mix(v.rgb,shade("+c+"),"+(s.season==="winter"?"(.35+.35*n)*smoothstep(uGround-.06,uGround+.03,p.y)":"green*(.25+.35*n)") +");");}
if(s.altitude!=="ground"&&k==="background"){a+=block("float n=tex(vec2(p.x*14.,p.y*8.),14.);float m=smoothstep(.40,.65,n)*(1.-smoothstep(.42,.62,p.y));v=overlayOver(v,vec4(vec3(.81,.89,.94),m*"+(s.altitude==="highland"?".25":".9")+"));");if(s.altitude==="sky")a+=block("float island=sin(TAU*p.x*5.)*.025+.52;float m=step(abs(fract(p.x*5.)-.5),.31)*step(island-.09,p.y)*step(p.y,island+.035);v=overlayOver(v,vec4(shade(vec3(.37,.44,.40)),m));");}
if(s.celestial!=="none"&&k==="sky"){if(s.celestial==="stars")a+=block("vec2 z=vec2(p.x*160.,p.y*72.);float m=step(.974,cell(floor(z),160.))*step(length(fract(z)-.5),.18);v.rgb=mix(v.rgb,vec3(.97,.96,.83),m);");else{const centers=s.celestial==="twomoons"?[.35,.69]:[.68];for(const x of centers)a+=block("float d=length(vec2((p.x-"+x+")*uResolution.x/uResolution.y,p.y-.77));float m=1.-smoothstep(.055,.063,d);v.rgb=mix(v.rgb,"+(s.celestial==="sun"?"vec3(1.,.88,.51)":"vec3(.89,.93,1.)")+",m);");}}
if(s.disaster==="flood"&&k==="ground")a+=block("float m=smoothstep(-.10,-.025,y);v.rgb=mix(v.rgb,vec3(.28,.52,.66),m*(.62+.24*sin(TAU*(p.y*40.+p.x*6.)-TAU*fract(uSceneTime))));");
if(["fire","eruption"].includes(s.disaster)&&k==="background")a+=block(sceneLoopNoise("vec2(p.x*28.,p.y*12.)","28.","0.","-3.")+"float h=p.y-uGround;float f=smoothstep(.46,.72,n)*(1.-smoothstep(.04,.32,h))*step(0.,h);v=overlayOver(v,vec4(mix(vec3(.95,.18,.035),vec3(1.,.80,.22),n),f*.85));float smoke=smoothstep(.48,.72,n)*smoothstep(.04,.15,h)*(1.-smoothstep(.42,.75,h));v=overlayOver(v,vec4(vec3(.32,.26,.27),smoke*.6));");
if(s.disaster==="typhoon"&&k==="sky")a+=block(sceneLoopNoise("vec2(p.x*10.,p.y*5.)","10.","2.","0.")+"float phase=TAU*fract(uSceneTime);vec2 z=vec2((p.x-.5)*uResolution.x/uResolution.y,p.y-.65);float r=length(z);float ang=r>.0001?atan(z.y,z.x):0.;float swirl=.5+.5*cos(ang*3.-r*15.-phase);float m=(1.-smoothstep(.10,.34,r))*smoothstep(.02,.08,r);v.rgb=mix(v.rgb,vec3(.21,.25,.34),clamp(.45+.28*n+.20*m*swirl,0.,1.));");
const motion=s.motion==="auto"?(["lake","river","great-river","sea"].includes(s.baseTerrain)?"water":s.baseTerrain==="lava"?"lava":s.baseTerrain==="forest"||s.baseTerrain==="grassland"?"wind":"cloud"):s.motion;
if((motion==="water"||motion==="lava")&&k==="ground")a+=block("float w=sin(TAU*(p.x*8.+p.y*35.)-TAU*fract(uSceneTime));v.rgb=mix(v.rgb,"+(motion==="water"?"vec3(.62,.83,.90)":"vec3(1.,.51,.13)")+",smoothstep(.70,1.,w)*.17);");
if(motion==="wind"&&k==="background")a+=block("float n=sin(TAU*(p.x*13.+p.y*5.)+TAU*fract(uSceneTime));v.rgb*=1.+.055*n*clamp((v.g-v.r)*5.,0.,1.);");
if(motion==="cloud"&&k==="sky")a+=block(sceneLoopNoise("vec2(p.x*8.,p.y*5.)","8.","-1.5","0.")+"v.rgb=mix(v.rgb,vec3(.87,.91,.94),smoothstep(.58,.75,n)*.20);");}
const tint=s[{ground:"tintGround",background:"tintBackground",sky:"tintSky"}[k]];if(s.tintStrength>0&&tint!=="#ffffff")a+=block("v.rgb=mix(v.rgb,v.rgb*"+color(tint)+","+(s.tintStrength/100).toFixed(3)+");");return a;}
function scenerySource(s,k,split=false){if(s.code[k])return s.code[k];const src=s.interior==="none"?(split&&s.mode!=="legacy"?composedSource(s,k,true):sceneSource(s,k)):indoorSource(s,k),a=sceneryAdd(s,k,split);if(!a)return src;return "uniform float uSceneTime;\nvec4 sceneryBaseColor;\n"+src.replace(/\bvoid main\s*\(\s*\)/,"void sceneryBaseMain()").replace(/\bgl_FragColor\b/g,"sceneryBaseColor")+"\n"+(src.includes("vec4 overlayOver(")?"":"vec4 overlayOver(vec4 a,vec4 b){float alpha=b.a+a.a*(1.-b.a);return vec4((b.rgb*b.a+a.rgb*a.a*(1.-b.a))/max(alpha,.00001),alpha);}")+"\nvoid main(){sceneryBaseMain();vec4 v=sceneryBaseColor;vec2 p=vUv;float y=p.y-uGround;"+a+"gl_FragColor=v;}";}
function animated(s){return s.interior==="none"&&(s.motion!=="none"||s.disaster!=="none");}
function sceneryFilename(s){return [filename(s),...Object.keys(sceneryCatalog).filter(k=>s[k]!==sceneryDefaults[k]&&k!=="motion").map(k=>s[k])].join("+");}


const batchPeriods={day:"昼",sunset:"夕方",night:"夜"};
function batchPlan(raw,terrainIds,periodIds,options={}){
 const base=normalizeScenery(raw||{},editableScene(raw||{}));
 const terrain=groups.base.filter(k=>Array.isArray(terrainIds)&&terrainIds.includes(k));
 const periods=Object.keys(batchPeriods).filter(k=>Array.isArray(periodIds)&&periodIds.includes(k));
 if(!terrain.length||!periods.length)throw Error("基本地形と時間帯を1つ以上選んでください");
 if(base.interior!=="none")throw Error("室内を「屋外」にしてから地形一括出力してください");
 if(terrain.length*periods.length>groups.base.length*Object.keys(batchPeriods).length)throw Error("基本地形・時間帯の組数が上限を超えています");
 const keep=options.keep===true;
 const jobs=[];
 for(const id of terrain)for(const period of periods){
  const s=normalizeScenery({...base,baseTerrain:id,theme:id,period,mode:"layers",code:{},weather:"none",...(keep?{}:{special:"",environment:[],extras:[],landmark:"",...sceneryDefaults})},editableScene({...base,baseTerrain:id,theme:id,period,mode:"layers",code:{},weather:"none",...(keep?{}:{special:"",environment:[],extras:[],landmark:""})}));
  jobs.push({id:id+"/"+period,terrain:id,period,state:s});
 }
 return jobs;
}


function allAssetPlan(raw={}){
 const input=normalizeScenery(raw,editableScene(raw));
 // Reproducible reference assets, independent of current editing choices.
 const common={...defaults,width:input.width,height:input.height,pixel:input.pixel,seed:input.seed,imageFormat:input.imageFormat,webpQuality:input.webpQuality,weatherOpacity:input.weatherOpacity,weatherSpeed:input.weatherSpeed,code:{},mode:"layers"};
 const jobs=[];
 function add(id,category,label,kind,patch){
  const r={...common,...preset(patch.baseTerrain||"grassland"),...patch};
  const s=normalizeScenery(r,editableScene(r));
  jobs.push({id,category,label,kind,state:s});
 }
 for(const [group,ids] of Object.entries(groups))for(const id of ids)for(const period of Object.keys(batchPeriods)){
  const p=preset(id);add("terrain/"+group+"/"+id+"/"+period,"terrain",themes[id].name+"・"+batchPeriods[period],"static",{...p,period});
 }
 const representative={settlement:{bridge:"river",harbor:"sea",castle:"hills"},altitude:{highland:"mountain",clouds:"mountain",sky:"hills"},props:{crystals:"cave"},motion:{water:"river",lava:"lava",wind:"forest",auto:"mountain",cloud:"grassland"},disaster:{fire:"forest",flood:"river",typhoon:"sea",eruption:"volcano"}};
 for(const key of ["settlement","interior","season","altitude","celestial","props","motion","disaster"]){
  for(const [id,label] of Object.entries(sceneryCatalog[key])){
   if(id===sceneryDefaults[key])continue;
   const kind=key==="motion"||key==="disaster"?"animated":"static";
   const period=key==="celestial"&&id!=="sun"?"night":"day";
   add("scenery/"+key+"/"+id,key,label,kind,{baseTerrain:representative[key]?.[id]||"grassland",[key]:id,period});
  }
 }
 for(const w of Object.values(weather))if(w.sourceId)add("weather/"+w.id,"weather",w.name,"weather",{weather:w.id});
 return jobs;
}
function allAssetSummary(raw){const jobs=allAssetPlan(raw);const staticSets=jobs.filter(j=>j.kind==="static").length,animatedSets=jobs.filter(j=>j.kind==="animated").length,weatherSets=jobs.filter(j=>j.kind==="weather").length;return {staticSets,animatedSets,weatherSets,total:jobs.length,images:jobs.reduce((n,j)=>n+(j.kind==='weather'?2:activeExportKeys(j.state).length),0)};}


const propKeys=["prop1","prop2","prop3","prop4","prop5"];
const renderKeys=["ground","background","sky",...propKeys];
const exportKeys=["background","ground",...propKeys];
const exportLabels={background:"背景",ground:"地面",...Object.fromEntries(propKeys.map((k,i)=>[k,"設置物"+(i+1)]))};
const exportStack={background:["sky","background"],ground:["ground"],...Object.fromEntries(propKeys.map(k=>[k,[k]]))};
function propPlan(s){
 if(s.interior!=="none")return [];
 if(s.code.background&&!s.code.background.includes("// separated-background-v1"))return shrineSurroundingsPlan(s)?[{label:"神域本体",code:"",shrine:true,key:"prop1"}]:[];
 const ids=[s.special,...s.extras,...s.environment].filter(Boolean);
 const selected=(list)=>ids.filter(id=>list.includes(id)).map(middleOverlay).join("");
 const explicit=s.props!=="none"&&s.propDensity>0?sceneProps(s,"background"):"";
 const groups=[
  {label:"建物・人工物",code:s.buildingDensity>0?buildings(s):""},
  {label:"岩・鉱石・大型装飾",code:selected(["canyon","rock-field","rock-wall","battlefield","gold-mine","silver-vein","gem-vein"])+(s.props==="rocks"||s.props==="crystals"?explicit:"")},
  {label:"樹木",code:s.props==="trees"?explicit:""},
  {label:"草花・湿地植生",code:selected(["swamp","wetland","herbs","spring"])+(s.props==="flowers"?explicit:"")},
  {label:"噴気",code:selected(["fumarole"])}
 ];
 const active=groups.filter(g=>g.code);
 if(shrineSurroundingsPlan(s)){
  // Keep the landmark independent, reserving a slot within the existing five-prop limit.
  if(active.length===propKeys.length){const last=active.pop();active[active.length-1]={label:active[active.length-1].label+"・"+last.label,code:active[active.length-1].code+last.code};}
  active.unshift({label:"神域本体",code:"",shrine:true});
 }
 return active.map((g,i)=>({...g,key:propKeys[i]}));
}
function activeExportKeys(s){return ["background","ground",...propPlan(s).map(g=>g.key)];}
function activeRenderKeys(s){return ["ground","background","sky",...propPlan(s).map(g=>g.key)];}
function terrainName(id){return id==="grassland"?"平地":themes[id]?.name||id;}
function weatherName(id){return id==="fog"?"霧":weather[id]?.name||id;}
function assetName(s){const parts=[terrainName(s.baseTerrain),s.special,...s.extras,...s.environment,s.landmark].filter(Boolean).map(x=>themes[x]?terrainName(x):x).concat(Object.keys(sceneryCatalog).filter(k=>s[k]!==sceneryDefaults[k]).map(k=>sceneryCatalog[k][s[k]]));if(s.shrineArtMode==="generated"&&s.shrineGroundVariant==="roots"&&shrineGroundVariants(s).length)parts.push("根の足場");return parts.join("+");}
function assetFile(prefix,k,ext,sheet=false){if(!exportKeys.includes(k))throw Error("未対応の画像レイヤー");return prefix+"_"+exportLabels[k]+(sheet?"_シート":"")+"."+ext;}
function assetLayout(job){if(job.category==="terrain"){const id=job.id.split("/")[2]||job.terrain;return {dir:"terrain/"+batchPeriods[job.state.period],prefix:terrainName(id)};}if(job.kind==="weather")return {dir:"weather",prefix:weatherName(job.state.weather)};return {dir:job.id,prefix:job.label};}
function propSource(s,k){
 let a=propPlan(s).find(g=>g.key===k)?.code||"";
 if(a&&s.tintStrength>0&&s.tintBackground!=="#ffffff")a+=block("v.rgb=mix(v.rgb,v.rgb*"+color(s.tintBackground)+","+(s.tintStrength/100).toFixed(3)+");");
 return common+"\nvec4 overlayOver(vec4 a,vec4 b){float alpha=b.a+a.a*(1.-b.a);return vec4((b.rgb*b.a+a.rgb*a.a*(1.-b.a))/max(alpha,.00001),alpha);}\nvoid main(){vec2 p=vUv;float y=p.y-uGround;vec4 v=vec4(0.);"+a+"gl_FragColor=v;}";
}
function renderSource(s,k){
 if(propKeys.includes(k))return propSource(s,k);
 let src=scenerySource(s,k,true);
 if(k==="background"&&!s.code.background)src="// separated-background-v1\n"+src;
 // Raise cloud sampling and narrow the visible band to the upper sky.
 if(k==="sky"&&!s.code.sky&&s.interior==="none"&&s.baseTerrain!=="cave"){
  const high=["mountain","snow","volcano","lava","hills"].includes(s.baseTerrain)||s.altitude!=="ground"||["sun-mountain","star-crater"].includes(s.landmark);
  const shift=high?".22":".12",lower=high?".62":".47",upper=high?".76":".63";
  src=src.replace("float n=tex(vec2(p.x*8.,p.y*5.),8.);","float n=tex(vec2(p.x*8.,(p.y-"+shift+")*5.),8.);");
  src=src.replace("smoothstep(.24,.40,p.y)*(1.-smoothstep(.87,1.,p.y))","smoothstep("+lower+","+upper+",p.y)*(1.-smoothstep(.94,1.,p.y))");
  src=src.replace("step(.001,uClouds)*.75","step(.001,uClouds)*.75*smoothstep("+lower+","+upper+",p.y)");
 }
 return src;
}

// Browser-local last applied scene. A corrupt or inaccessible store must not prevent startup.
const previewStorageKey="mymapcreater.background.preview.v1";
const previewTabs=["scene","ground","background","sky","weather","output"];
function normalizePreview(raw){
 if(!raw||raw.version!==1||!raw.state||typeof raw.state!=="object"||Array.isArray(raw.state))return null;
 const state=normalizeScenery(raw.state,editableScene(raw.state));
 const tab=previewTabs.includes(raw.tab)?raw.tab:"scene";
 const views=["all","ground","background","sky","weather",...propPlan(state).map(g=>g.key)];
 const number=(v,max)=>typeof v==="number"&&Number.isFinite(v)?Math.min(max,Math.max(0,v)):0;
 return {version:1,state,tab,view:views.includes(raw.view)?raw.view:"all",seam:raw.seam===true,
  distance:number(raw.distance,state.width*100),weatherTime:number(raw.weatherTime,1e9),sceneTime:scenePhase(number(raw.sceneTime,1e9))};
}
function readPreview(storage){try{return normalizePreview(JSON.parse(storage.getItem(previewStorageKey)));}catch{return null;}}
function writePreview(storage,raw){try{const value=normalizePreview(raw);if(!value)return false;storage.setItem(previewStorageKey,JSON.stringify(value));return true;}catch{return false;}}

const api={previewStorageKey,normalizePreview,readPreview,writePreview,shrineSurroundingsPlan,shrineSurroundingsRect,drawShrineSurroundings,shrineGroundVariants,shrineSceneArtId,shrineSceneArtRect,shrineImagePaths,shrineGroundPlan,shrineGroundRect,shrineGroundSurface,shrineGeneratedArtRect,drawShrineGround,shrineLayerOffset,shrineArtIds,shrineArtId,shrineArtPlan,shrineArtRect,shrineContactPlan,drawShrineArt,propKeys,propPlan,activeExportKeys,activeRenderKeys,renderKeys,exportKeys,exportLabels,exportStack,terrainName,weatherName,assetName,assetFile,assetLayout,renderSource,allAssetPlan,allAssetSummary,imageFormats,imageSpec,encodeImage,sceneLoop,scenePhase,sceneFramePhase,advanceScenePhase,batchPeriods,batchPlan,sceneryCatalog,sceneryDefaults,animated,editableScene:raw=>normalizeScenery(raw||{},editableScene(raw||{})),weather,weatherSource,weatherSettings,groups,preset,filename:sceneryFilename,themes,themeSources,layers,names,defaults,normalize:raw=>normalizeScenery(raw||{},normalizeWeather(raw||{},normalizeScene(raw||{}))),sources,source:scenerySource,size:s=>[Math.ceil(s.width/s.pixel),Math.ceil(s.height/s.pixel)],offset:(k,x,w)=>((x*({ground:1,background:.35,sky:.08}[k])%w)+w)%w};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.BackgroundModel=api;})(typeof globalThis!=="undefined"?globalThis:this);