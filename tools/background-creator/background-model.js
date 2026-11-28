(function(root){const layers=["ground","background","sky"],names={ground:"足場",background:"背景",sky:"空"},defaults={schema:1,theme:"grassland",width:1024,height:384,pixel:2,seed:21,grass:65,hills:45,trees:35,clouds:45,groundHeight:20,period:"day",speed:80,visible:{ground:true,background:true,sky:true},code:{}};
const limits={width:[256,2048],height:[128,1024],pixel:[1,8],seed:[0,99999],grass:[0,100],hills:[0,100],trees:[0,100],clouds:[0,100],groundHeight:[10,40],speed:[0,300]};
function normalize(raw={}){const s={...defaults,visible:{...defaults.visible},code:{}};for(const [k,[lo,hi]] of Object.entries(limits)){if(raw[k]!=null&&raw[k]!==""&&Number.isFinite(Number(raw[k])))s[k]=Math.round(Math.max(lo,Math.min(hi,Number(raw[k]))));}if(["day","sunset","night"].includes(raw.period))s.period=raw.period;for(const k of layers){if(typeof raw.visible?.[k]==="boolean")s.visible[k]=raw.visible[k];if(typeof raw.code?.[k]==="string"&&raw.code[k].trim()){if(raw.code[k].length>100000)throw Error("GLSLは100,000文字以内");s.code[k]=raw.code[k];}}return s;}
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
const api={layers,names,defaults,normalize,sources,source:(s,k)=>s.code[k]||sources[k],size:s=>[Math.ceil(s.width/s.pixel),Math.ceil(s.height/s.pixel)],offset:(k,x,w)=>((x*({ground:1,background:.35,sky:.08}[k])%w)+w)%w};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.BackgroundModel=api;})(typeof globalThis!=="undefined"?globalThis:this);