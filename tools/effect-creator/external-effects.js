/* Experimental image-free rendering adapters. Libraries are lazy-loaded. */
const ExternalEffects=(function externalFactory(){
const M=ExternalModel;
const cache=new Map();
const diagnostics=[];
const cdns=["https://cdn.jsdelivr.net/npm/","https://unpkg.com/"];
const report=(s)=>{diagnostics.push(s);if(diagnostics.length>80)diagnostics.shift();const el=document.getElementById("extDiagnostic");if(el)el.value=diagnostics.join("\n")};
const err=e=>e?.message||String(e);
function timed(p,url,ms=10000){let timer;return Promise.race([p,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error("タイムアウト "+url)),ms)})]).finally(()=>clearTimeout(timer))}
async function trySources(name,urls,load,check){const errors=[];for(const url of urls){try{report(name+" 読込: "+url);const v=await load(url);if(!check(v))throw Error("必要なAPIが見つかりません");report(name+" OK: "+url);return v}catch(e){errors.push(url+" : "+err(e));report(name+" NG: "+err(e))}}throw Error(name+" 読込失敗\n"+errors.join("\n"))}
function script(url){return new Promise((resolve,reject)=>{const tag=document.createElement("script");tag.src=url;tag.async=true;let timer=setTimeout(()=>{tag.remove();reject(Error("タイムアウト"))},10000);tag.onload=()=>{clearTimeout(timer);resolve()};tag.onerror=()=>{clearTimeout(timer);tag.remove();reject(Error("スクリプト取得失敗"))};document.head.append(tag)})}
const moduleLoad=url=>timed(import(url),url);
function browserBuild(name,path,get,check,extra=[]){const urls=[...cdns.map(c=>c+path),...extra];return trySources(name,urls,async url=>{await script(url);return get()},check)}
const globals={pixi:()=>globalThis.PIXI,filters:()=>globalThis.PIXI?.filters||globalThis.PixiFilters||globalThis.pixiFilters,ts:()=>({tsParticles:globalThis.tsParticles}),tsBasic:()=>({loadBasic:globalThis.loadBasic})};
async function load(k){
switch(k){
case "pixi":return browserBuild("PixiJS","pixi.js@8.10.0/dist/pixi.min.js",globals.pixi,v=>typeof v?.Application==="function",["https://pixijs.download/v8.10.0/pixi.min.js"]);
case "filters":await lib("pixi");return browserBuild("GlowFilter","pixi-filters@6.1.4/dist/browser/pixi-filters.min.js",globals.filters,v=>typeof v?.GlowFilter==="function");
case "three":return trySources("Three.js",[...cdns.map(c=>c+"three@0.169.0/build/three.module.js"),"https://esm.sh/three@0.169.0"],moduleLoad,v=>typeof v?.WebGLRenderer==="function");
case "quarks":{const T=await lib("three");globalThis.THREE=T;return browserBuild("three.quarks","three.quarks@0.15.7/build/three.quarks.min.js",()=>globalThis.QUARKS,v=>typeof v?.BatchedRenderer==="function"&&typeof v?.ParticleSystem==="function")}
case "ts":return browserBuild("tsParticles","@tsparticles/engine@4.4.0/tsparticles.engine.min.js",globals.ts,v=>typeof v?.tsParticles?.load==="function");
case "tsBasic":await lib("ts");return browserBuild("tsParticles basic","@tsparticles/basic@4.4.0/tsparticles.basic.bundle.min.js",globals.tsBasic,v=>typeof v?.loadBasic==="function");
default:throw Error("未対応ライブラリ: "+k)
}}
function lib(k){if(!cache.has(k)){const q=load(k).catch(e=>{cache.delete(k);throw e});cache.set(k,q)}return cache.get(k)}
function gpuInfo(){const c=document.createElement("canvas");let gl=null;try{gl=c.getContext("webgl2");if(gl){gl.getExtension("WEBGL_lose_context")?.loseContext();return "WebGL2: 利用可能"}gl=c.getContext("webgl");if(gl){gl.getExtension("WEBGL_lose_context")?.loseContext();return "WebGL1のみ利用可能"}return "WebGL: 利用不可"}catch(e){return "WebGL確認失敗: "+err(e)}}
const descriptions={pixi:"図形・粒子をPixiJSで生成。GlowFilterで発光。全形状・固定フレーム出力。",three:"Three.jsの空間座標・粒子・線を透過描画。全形状・固定フレーム出力。",quarks:"three.quarksの粒子シミュレーション。形状は発生源の球・円・円錐として解釈。固定ステップ再生、シード再現性は実機未確認。",shader:"数式で直接描くGLSL。雷・炎・爆発・渦・円環。粒子数は使用せず、色・サイズ・光・速度・シードを反映。",ts:"tsParticlesのリアルタイム粒子。色・粒子数・サイズ・速度を反映。静止PNGのみ。固定フレーム・形状別の専用演出は非対応。"};
function color(v){return parseInt(v.slice(1),16)}
function copy(src,dst){const g=dst.getContext("2d");g.clearRect(0,0,dst.width,dst.height);g.drawImage(src,0,0,dst.width,dst.height);return dst}
async function pixi(p){const P=await lib("pixi");let app=new P.Application();try{await app.init({width:p.width,height:p.height,backgroundAlpha:0,antialias:true,autoStart:false,preference:"webgl",preferWebGLVersion:2,preserveDrawingBuffer:true,resolution:1});app.stop();const g=new P.Graphics();app.stage.addChild(g);let info="PixiJS";if(p.glow>0){try{const F=await lib("filters");g.filters=[new F.GlowFilter({distance:Math.max(2,Math.round(Math.min(p.width,p.height)*.06)),outerStrength:p.glow/18,innerStrength:0,color:color(p.color),quality:.3})];info+=" + GlowFilter"}catch(e){report("GlowFilterを省略: "+err(e));info+="（GlowFilter未読込・基本描画のみ）"}}const s=Math.min(p.width,p.height)/2;const xy=v=>[p.width/2+v[0]*s,p.height/2+v[1]*s];return {info,canvas:app.canvas,render(time){let f=M.frame(p,time);g.clear();for(const path of f.paths){for(let j=0;j<2;j++){g.moveTo(...xy(path[0]));for(let i=1;i<path.length;i++)g.lineTo(...xy(path[i]));g.stroke({color:color(j?p.core:p.color),width:Math.max(.7,s*(j?.017:.052)),alpha:j?1:.8})}}for(const o of f.points){const [x,y]=xy([o.x,o.y]);g.circle(x,y,Math.max(.7,o.r*s*1.9)).fill({color:color(p.color),alpha:o.a*.35});g.circle(x,y,Math.max(.5,o.r*s*.7)).fill({color:color(p.core),alpha:o.a})}app.render()},dispose(){app.destroy(true,{children:true})}}}catch(e){try{app.destroy(true,{children:true})}catch{}throw e}}
async function threeBase(p){const T=await lib("three");let renderer;try{renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})}catch(e){throw Error("Three.js WebGL2初期化失敗: "+err(e))}renderer.setPixelRatio(1);renderer.setSize(p.width,p.height,false);renderer.setClearColor(0,0);const scene=new T.Scene(),aspect=p.width/p.height,camera=new T.OrthographicCamera(-Math.max(1,aspect),Math.max(1,aspect),Math.max(1,1/aspect),-Math.max(1,1/aspect),.1,100);camera.position.set(0,0,5);camera.lookAt(0,0,0);return {T,renderer,scene,camera,canvas:renderer.domElement,dispose(){scene.traverse(o=>{o.geometry?.dispose();if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material?.dispose()});renderer.dispose();renderer.forceContextLoss()}}}
async function three(p){const b=await threeBase(p),{T,scene,renderer,camera}=b;const group=new T.Group();scene.add(group);const geo=new T.BufferGeometry(),pos=new Float32Array(p.count*3),alpha=new Float32Array(p.count),sizes=new Float32Array(p.count);geo.setAttribute("position",new T.BufferAttribute(pos,3));geo.setAttribute("aAlpha",new T.BufferAttribute(alpha,1));geo.setAttribute("aSize",new T.BufferAttribute(sizes,1));const material=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{color:{value:new T.Color(p.color)},core:{value:new T.Color(p.core)},glow:{value:p.glow/100},scale:{value:Math.min(p.width,p.height)}},vertexShader:"attribute float aAlpha; attribute float aSize; varying float vAlpha; uniform float scale; void main(){vAlpha=aAlpha; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);gl_PointSize=max(1.0,aSize*scale);}",fragmentShader:"varying float vAlpha; uniform vec3 color; uniform vec3 core; uniform float glow; void main(){float r=length(gl_PointCoord-0.5)*2.0;float a=smoothstep(1.0,0.0,r);float c=smoothstep(0.4,0.0,r);gl_FragColor=vec4(mix(color,core,c),vAlpha*max(c,a*glow));}"});group.add(new T.Points(geo,material));const lineGeo=new T.BufferGeometry(),lineMat=new T.LineBasicMaterial({color:p.core,transparent:true,opacity:.95});const lines=new T.LineSegments(lineGeo,lineMat);group.add(lines);return {...b,info:"Three.js / Points + LineSegments",render(time){const f=M.frame(p,time);f.points.forEach((o,i)=>{pos.set([o.x,-o.y,o.z],i*3);alpha[i]=o.a;sizes[i]=o.r*(2+p.glow/30)});for(const a of Object.values(geo.attributes))a.needsUpdate=true;geo.computeBoundingSphere();let v=[];for(const path of f.paths)for(let i=1;i<path.length;i++)for(const pt of [path[i-1],path[i]])v.push(pt[0],-pt[1],pt[2]);lineGeo.setAttribute("position",new T.Float32BufferAttribute(v,3));lineGeo.computeBoundingSphere();group.rotation.y=p.shape==="lightning"?0:Math.sin(f.u*Math.PI*2)*.35;renderer.render(scene,camera)}}}
const frag="varying vec2 vUv;uniform float uTime,uSize,uGlow,uSeed,uAspect;uniform int uMode;uniform vec3 uColor,uCore;float hash(vec2 v){return fract(sin(dot(v,vec2(127.1,311.7))+uSeed)*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return n(p)*.55+n(p*2.1)*.28+n(p*4.3)*.12+n(p*8.0)*.05;}void main(){vec2 p=(vUv-.5)*2.;p*=vec2(max(1.,uAspect),max(1.,1./uAspect));p/=max(.1,uSize);float r=length(p),a=atan(p.y,p.x),t=uTime;float z=0.;if(uMode==0){float bend=(fb(vec2(p.x*8.,floor(t*18.)))-.5)*.75;float d=abs(p.y-bend);float mask=1.-smoothstep(.8,1.08,abs(p.x));z=mask*(exp(-d*95.)+uGlow*exp(-d*14.));}else if(uMode==1){float q=fract(t);float d=abs(r-(.15+q*.9)+(fb(p*6.+t)-.5)*.25);z=(1.-q)*exp(-d*11.)*(.35+.65*fb(p*12.));}else if(uMode==2){float h=(p.y+.9)/1.8;float width=.55*(1.-clamp(h,0.,1.));float mask=(1.-smoothstep(width*.2,width+.02,abs(p.x+(fb(vec2(p.y*3.,t*2.))-.5)*.24)))*smoothstep(-1.,-.65,p.y)*(1.-smoothstep(.45,.95,p.y));z=mask*(.4+.9*fb(p*5.-vec2(0,t*4.)));}else if(uMode==3){float q=abs(sin(a*3.-r*12.+t*8.));z=exp(-q*8.)*(1.-smoothstep(.6,1.,r))*smoothstep(.04,.2,r);}else{float d=abs(r-(.2+fract(t)*.75));z=exp(-d*70.)+uGlow*exp(-d*13.);z*=1.-smoothstep(.9,1.15,r);}float alpha=clamp(z,0.,1.);vec3 c=mix(uColor,uCore,smoothstep(.55,1.1,z));gl_FragColor=vec4(c,alpha);}";
// Native WebGL shader: independent of all CDNs, supports WebGL1 as well.
async function shader(p){
 // Empty slots have no shader to render. Keep their reference silhouettes usable without WebGL.
 if(/^utility-pending-undead-(wraith|skull)$/.test(p.shaderPresetId)){
  const canvas=document.createElement("canvas");canvas.width=p.width;canvas.height=p.height;
  return {canvas,info:"未制作・参照人影のみ",render(){},dispose(){}};
 }
 if(typeof UndeadAtlas!=="undefined"&&p.shaderLayers?.length)await UndeadAtlas.prepare(p.shaderLayers.map(l=>l.code));
 if(p.shaderLayers?.length)return ShaderStudio.createRenderer(p,frag);
 const canvas=document.createElement("canvas");canvas.width=p.width;canvas.height=p.height;
 const opts={alpha:true,premultipliedAlpha:false,preserveDrawingBuffer:true,antialias:false};
 let gl=canvas.getContext("webgl",opts)||canvas.getContext("experimental-webgl",opts);
 if(!gl)throw Error("GLSL: WebGLコンテキストを取得できません");
 const precision=gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT)?.precision?"highp":"mediump";
 const vertex="attribute vec2 position; varying vec2 vUv; void main(){vUv=position*.5+.5;gl_Position=vec4(position,0.0,1.0);}";
 function compile(type,code){const sh=gl.createShader(type);gl.shaderSource(sh,code);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)){let message=gl.getShaderInfoLog(sh);gl.deleteShader(sh);throw Error("GLSLコンパイル失敗: "+message)}return sh}
 let vs,fs,program,buffer;
 try{vs=compile(gl.VERTEX_SHADER,vertex);fs=compile(gl.FRAGMENT_SHADER,"precision "+precision+" float;\n"+frag);program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error("GLSLリンク失敗: "+gl.getProgramInfoLog(program));gl.useProgram(program);buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);const loc=gl.getAttribLocation(program,"position");gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);const uniform=name=>gl.getUniformLocation(program,name);const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);gl.uniform1f(uniform("uSize"),p.size/100);gl.uniform1f(uniform("uGlow"),p.glow/100);gl.uniform1f(uniform("uSeed"),p.seed%10000);gl.uniform1f(uniform("uAspect"),p.width/p.height);gl.uniform1i(uniform("uMode"),M.shapes.indexOf(p.shape));gl.uniform3fv(uniform("uColor"),rgb(p.color));gl.uniform3fv(uniform("uCore"),rgb(p.core));const timeLoc=uniform("uTime");return {info:"GLSL / WebGL（CDN不要）",canvas,render(time){if(gl.isContextLost())throw Error("WebGLコンテキスト消失");gl.viewport(0,0,p.width,p.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform1f(timeLoc,time*p.speed/p.duration);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);const e=gl.getError();if(e!==gl.NO_ERROR)throw Error("WebGL描画エラー: "+e)},dispose(){gl.deleteBuffer(buffer);gl.deleteProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);gl.getExtension("WEBGL_lose_context")?.loseContext()}}}catch(e){if(buffer)gl.deleteBuffer(buffer);if(program)gl.deleteProgram(program);if(vs)gl.deleteShader(vs);if(fs)gl.deleteShader(fs);gl.getExtension("WEBGL_lose_context")?.loseContext();throw e}
}
function seeded(seed){let n=seed>>>0;return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
async function quarks(p){const Q=await lib("quarks"),b=await threeBase(p),{T,scene,renderer,camera}=b;let batch=new Q.BatchedRenderer();scene.add(batch);let sys=null,elapsed=0,random=seeded(p.seed),col=new T.Color(p.color);
const textureCanvas=document.createElement("canvas");textureCanvas.width=textureCanvas.height=32;let ctx=textureCanvas.getContext("2d"),grad=ctx.createRadialGradient(16,16,0,16,16,16);grad.addColorStop(0,p.core);grad.addColorStop(.25,p.color);grad.addColorStop(1,p.color+"00");ctx.fillStyle=grad;ctx.fillRect(0,0,32,32);const tex=new T.CanvasTexture(textureCanvas);const material=new T.MeshBasicMaterial({map:tex,color:0xffffff,transparent:true,depthWrite:false,blending:T.NormalBlending});
function fixed(fn){let old=Math.random;Math.random=random;try{return fn()}finally{Math.random=old}}
function reset(){if(sys){batch.deleteSystem?.(sys);scene.remove(sys.emitter);sys.dispose?.()}random=seeded(p.seed);elapsed=0;fixed(()=>{let size=p.size/100,shape=p.shape==="fire"||p.shape==="vortex"?new Q.ConeEmitter({radius:.15*size,angle:.45}):p.shape==="ring"?new Q.CircleEmitter({radius:.55*size}):new Q.SphereEmitter({radius:.1*size,thickness:1});sys=new Q.ParticleSystem({duration:p.duration,looping:true,shape,startLife:new Q.IntervalValue(.2,Math.max(.25,p.duration*.7)),startSpeed:new Q.ConstantValue(p.speed*size*.8),startSize:new Q.ConstantValue(.10+.14*p.glow/100),startColor:new Q.ConstantColor(new T.Vector4(1,1,1,1)),emissionOverTime:new Q.ConstantValue(p.count/Math.max(.2,p.duration)),material,worldSpace:true});scene.add(sys.emitter);batch.addSystem(sys)})}
try{reset()}catch(e){material.dispose();tex.dispose();b.dispose();throw e}
return {...b,info:"three.quarks / ParticleSystem（固定ステップ試験）",render(time){let target=Math.round(time*120);if(target<elapsed)reset();fixed(()=>{while(elapsed<target){batch.update(1/120);elapsed++}});renderer.render(scene,camera)},dispose(){try{batch.deleteSystem?.(sys);sys?.dispose?.()}finally{material.dispose();tex.dispose();b.dispose()}}}}
async function ts(p){const T=await lib("ts"),B=await lib("tsBasic");await B.loadBasic(T.tsParticles);let host=document.createElement("div");host.id="ext-particle-host-"+Date.now();host.className="external-offscreen";host.style.width=p.width+"px";host.style.height=p.height+"px";document.body.append(host);let instance;try{instance=await T.tsParticles.load({id:host.id,options:{fullScreen:{enable:false},detectRetina:false,fpsLimit:p.fps,particles:{number:{value:p.count,density:{enable:false}},color:{value:[p.color,p.core]},shape:{type:"circle"},opacity:{value:{min:.25,max:1}},size:{value:{min:1,max:Math.max(2,4*p.size/100)}},move:{enable:true,speed:p.speed*2,direction:p.shape==="fire"?"top":"none",outModes:{default:"out"}}}}});if(!instance||!host.querySelector("canvas"))throw Error("tsParticles Canvasなし");return {info:"tsParticles / リアルタイム（静止画のみ）",canvas:host.querySelector("canvas"),live:true,render(){},pause(){instance.pause()},play(){instance.play()},dispose(){instance.destroy();host.remove()}}}catch(e){instance?.destroy();host.remove();throw e}}
const engines={pixi,three,shader,quarks,ts};
function setup({getProject,exporter,resolution,onResolution}){const $=id=>document.getElementById(id),preview=$("externalPreview"),stage=$("externalStage"),controls=[...document.querySelectorAll("[data-ext-export]")],keys=["engine","shape","color","core","auraMix","count","size","glow","speed","seed","width","height","fps","duration","columns","notes"];const input=k=>$("ext"+k[0].toUpperCase()+k.slice(1));let adapter=null,p=null,playing=false,active=false,busy=false,pos=0,last=0,shown=-1,dirty=true,fallbackPreview=false;const drafts=new Map();let currentEngine=null,pendingImport=null;const header=$('engineSelect'),D=EffectComparison;
const status=s=>$("extStatus").textContent=s;
const aura=AuraIntegrated.setup({preview,status,refresh(){if(active&&adapter&&p&&!busy){try{render(Math.max(0,shown));}catch(e){status("オーラ表示失敗: "+err(e));}}}});

const physicalUnit=PhysicalUnitPreview.setup({preview,refresh(){if(active&&adapter&&p&&!busy){try{render(Math.max(0,shown));battle.redraw();}catch(e){status("ユニット表示失敗: "+err(e));}}}});


const battle=BattlePreview.setup({
 image:physicalUnit.battleImage,
 position:()=>Math.floor(pos),
 frame(i){
  pos=i;
  $("externalSeek").value=i;
  $("externalTime").textContent=(i+1)+"/"+EffectEngine.plan(p).frames+" コマ";
 },
 pause(){const wasPlaying=playing;setPlay(false);return wasPlaying;},
 resume(wasPlaying){if(active&&adapter&&p){render(Math.max(0,shown));setPlay(wasPlaying);resize();}},
 capture(){
  if(!adapter||busy||dirty||adapter.live||rangeScanActive)throw Error("設定を反映してから再生してください");
  const split=physicalUnit.exportProject(p),source=split||adapter,q=split?.project||p;
  const {width,height,frames,cols}=EffectEngine.plan(q);
  if(width>16384||height>16384||width*height>33554432)throw Error("シートが大きすぎます。解像度かコマ数を下げてください");
  const sheet=Object.assign(document.createElement("canvas"),{width,height}),g=sheet.getContext("2d");
  try{
   for(let j=0;j<frames;j++){
    source.render(j/q.fps);
    g.drawImage(source.canvas,j%cols*q.width,Math.floor(j/cols)*q.height,q.width,q.height);
   }
  }finally{source.render(Math.max(0,shown)/q.fps);}
  return {sheet,frames,side:split?.side};
 }
});
const rangeToggle=$("externalRangeToggle"),rangeOverlay=$("externalRangeOverlay"),rangeInfo=$("externalRangeInfo"),rangeScan=$("externalRangeScan");
let rangeUnion=null,rangeCurrent=null,rangeSeen=new Set(),rangeFailure=false,rangeScanActive=false;
function resetRange(){rangeUnion=null;rangeCurrent=null;rangeSeen=new Set();rangeFailure=false;updateRange();}
function drawRangeRect(id,b){const el=$(id);el.toggleAttribute("hidden",!b);if(!b)return;el.setAttribute("x",b.x0);el.setAttribute("y",b.y0);el.setAttribute("width",b.x1-b.x0+1);el.setAttribute("height",b.y1-b.y0+1);}
function updateRange(){
 const show=rangeToggle.checked&&!!p;
 rangeOverlay.toggleAttribute("hidden",!show);rangeScan.disabled=!show||busy||dirty||!adapter||!!adapter.live||rangeScanActive||rangeFailure;
 if(!show){rangeInfo.textContent=rangeToggle.checked?"計測待ち":"詳細表示を有効にすると計測します。";return;}
 const w=p.width,h=p.height,n=EffectEngine.plan(p).frames;
 rangeOverlay.setAttribute("viewBox","0 0 "+w+" "+h);
 $("externalRangeAxes").setAttribute("d","M"+w/2+" 0V"+h+" M0 "+h/2+"H"+w);
 drawRangeRect("externalRangeCurrent",rangeCurrent);drawRangeRect("externalRangeUnion",rangeUnion);
 if(rangeFailure){rangeInfo.textContent="黄：出力 "+w+"×"+h+" px / 描画範囲の読取不可";return;}
 const fmt=b=>{const m=EffectRange.metrics(b,w,h);return m?m.width+"×"+m.height+" px ("+m.widthPercent+"%×"+m.heightPercent+"%)"+(m.touchesEdge?" 端接触":""):"透明";};
 rangeInfo.textContent="黄：出力 "+w+"×"+h+" px / 桃：現在 "+fmt(rangeCurrent)+" / 水色破線："+(adapter?.live?"累積（リアルタイム）":rangeSeen.size===n?"全コマ":"計測 "+rangeSeen.size+"/"+n+"コマ")+" "+fmt(rangeUnion);
}
function measureRange(i){
 if(!p||!rangeToggle.checked||rangeFailure)return;
 try{const ctx=PhysicalUnitPreview.supports(p)?physicalUnit.rangeContext(adapter,p.width,p.height):(AuraIntegrated.isAura(p)?adapter.canvas:preview).getContext("2d");rangeCurrent=EffectRange.bounds(ctx.getImageData(0,0,p.width,p.height).data,p.width,p.height);rangeUnion=EffectRange.merge(rangeUnion,rangeCurrent);rangeSeen.add(i);}catch(e){rangeFailure=true;rangeCurrent=null;rangeUnion=null;}
 updateRange();
}
rangeToggle.onchange=()=>{if(rangeToggle.checked&&p&&adapter)measureRange(shown);else updateRange();};
rangeScan.onclick=async()=>{
 if(busy||dirty||!adapter||adapter.live||!p||rangeFailure||rangeScanActive)return;
 const renderer=adapter,project=p,frame=Math.max(0,Math.floor(pos)),total=EffectEngine.plan(p).frames;
 rangeScanActive=true;busy=true;setPlay(false);buttons();updateRange();
 const scratch=document.createElement("canvas");scratch.width=project.width;scratch.height=project.height;
 const ctx=scratch.getContext("2d",{willReadFrequently:true});let union=null;const seen=new Set();
 try{
  for(let i=0;i<total;i++){
   renderer.render(i/project.fps);copy(renderer.canvas,scratch);
   union=EffectRange.merge(union,EffectRange.bounds(ctx.getImageData(0,0,project.width,project.height).data,project.width,project.height));seen.add(i);
   if(i%4===3){rangeInfo.textContent="全コマ計測中 "+(i+1)+"/"+total;await new Promise(resolve=>requestAnimationFrame(resolve));}
  }
  rangeUnion=union;rangeSeen=seen;
 }catch(e){rangeFailure=true;rangeInfo.textContent="計測失敗: "+err(e);}
 finally{try{render(frame)}catch(e){status("計測後の描画復元失敗: "+err(e));}rangeScanActive=false;busy=false;buttons();updateRange();}
};

const audio=EffectAudio.setup({synth:SoundCreator,external:ExternalSoundCatalog,host:$("effectAudioPanel"),getDuration:()=>p?.duration||Number(input("duration").value)||1,exporter,previewStatus:$("externalAudioStatus"),previewToggle:$("externalAudioToggle"),defaults:(key,duration)=>{const o=PhysicalCatalog.fromId(key.startsWith("shader:")?key.slice(7):"");if(o)return EffectAudioDefaults.modernize(EffectAudioDefaults.tracks(PhysicalCatalog.build(o),PhysicalCatalog,duration));const record=key.startsWith("shader:")?ShaderStudio.records.find(r=>r.id===key.slice(7)):null;return EffectAudioDefaults.modernize(EffectAudioDefaults.spritePilotTracks(record,EffectAudioDefaults.magicTracks(record,duration),duration))}});
const audioKey=c=>c.engine+":"+(c.shaderPresetId||c.shape);
const form=()=>M.normalize({...Object.fromEntries(keys.map(k=>[k,input(k).value])),...studio.read()});
// Independent batch controls: never replace the currently edited preset or preview renderer.
const batchOpen=$("mainMagicBatchOpen"),batchStop=$("mainMagicBatchStop");
let batchRunning=false,batchCanceled=false;
// Keep generated ZIPs available until the next confirmed batch, explicit clear, or page reload.
const batchResults=$("mainMagicBatchResults"),batchResultList=$("mainMagicBatchResultList"),batchClear=$("mainMagicBatchClear");
const generatedArchives=[];
const batchViewer=MagicBatchViewer.setup({getArchives:()=>generatedArchives.slice(),exporter});
function clearBatchResults(){generatedArchives.length=0;batchViewer.clearGenerated();batchResultList.replaceChildren();batchResults.hidden=true;}
function saveBatchArchive(entry){try{exporter.download(entry.blob,entry.filename);entry.status.textContent="保存を要求済み（ダウンロード一覧で確認）";}catch(e){entry.status.textContent="保存要求失敗: "+e.message;}}
function deliverBatchArchive(blob,filename,info){
 const row=document.createElement("div");row.className="magic-note";
 const label=document.createElement("div");label.textContent=filename+" / "+info.exported+" 件 / "+(blob.size/1048576).toFixed(1)+" MiB";label.style.overflowWrap="anywhere";
 const button=document.createElement("button");button.type="button";button.textContent="ZIPを保存";
 const result=document.createElement("p");result.className="hint";result.textContent="生成済み・保存未確認";
 const entry={blob,filename,status:result};
 button.onclick=()=>saveBatchArchive(entry);
 generatedArchives.push(entry);
 row.append(label,button,result);batchResultList.append(row);batchResults.hidden=false;
 // Attempt automatic download, but retain the archive even when browser blocks it silently.
 saveBatchArchive(entry);
}
batchClear.onclick=()=>{if(!batchRunning&&confirm("生成済みZIPの再保存用データを破棄しますか？"))clearBatchResults()};

const batchSelection=BatchSelectionDialog.setup({onExport:exportMagicBatch});
batchOpen.onclick=()=>{
 if(busy||input("engine").value!=="shader")return;
 try{batchSelection.open(studio.batchContext(true));}
 catch(e){$("mainMagicBatchStatus").textContent="対象取得失敗: "+e.message;}
};
function batchButtons(){
 const shaderMode=input("engine").value==="shader";
 $("mainMagicBatch").hidden=!shaderMode;
 batchOpen.disabled=busy||!shaderMode;
 batchStop.disabled=!batchRunning;batchClear.disabled=batchRunning;
}
batchStop.onclick=()=>{if(batchRunning){batchCanceled=true;batchStop.disabled=true;$("mainMagicBatchStatus").textContent="中止中…"}};
async function exportMagicBatch(kind,selection){
 if(busy||input("engine").value!=="shader")return;
 const message=s=>$("mainMagicBatchStatus").textContent=s;
 let batch;
 try{
  batch=MagicBatchExport.prepare({records:selection.records,attribute:MagicBatchExport.ALL,category:selection.category,label:selection.label,settings:form(),kind,shader:ShaderStudio,engine:EffectEngine,exporter,normalize:M.normalize});
 }
 catch(e){message("一括出力失敗: "+e.message);return}
 if(generatedArchives.length&&!confirm("前回生成したZIPの再保存用データを破棄して、新しい一括出力を開始しますか？"))return;
 clearBatchResults();
 const wasPlaying=playing;
 busy=true;batchRunning=true;batchCanceled=false;setPlay(false);buttons();message("一括出力を開始: "+batch.jobs.length+" 件 / 予定ZIP "+batch.groups.length+" 個");
 try{
  const manifest=await MagicBatchExport.run(batch,{shader:ShaderStudio,exporter,isCanceled:()=>batchCanceled,deliver:deliverBatchArchive,onProgress:(n,total,name,i,frames,part)=>message("ZIP "+part+" / "+n+"/"+total+" "+name+" "+i+"/"+frames+" コマ"),onPart:(parts,done,total,name)=>message("ZIP "+parts+" 個生成済み / "+done+"/"+total+" 件: "+name)});
  const errors=manifest.items.filter(x=>x.error).length;
  message("生成 "+manifest.exported+"/"+manifest.requested+" 件 / ZIP "+manifest.parts.length+" 個 / エラー "+errors+" 件"+(manifest.canceled?"（"+manifest.reason+"）":"")+(manifest.parts.length?"。実際の保存は下のZIP一覧とブラウザーのダウンロード一覧で確認してください。":"。生成なし。"));
 }catch(e){message("一括出力失敗: "+e.message)}
 finally{batchRunning=false;busy=false;last=0;setPlay(wasPlaying);buttons()}
}

function showConfig(c){for(const k of keys)input(k).value=c[k];studio.write(c);info();dirty=true;buttons()}
function info(){const isShader=input("engine").value==="shader";$("extEngineInfo").textContent=descriptions[input("engine").value];studio.show(isShader);input("auraMix").parentElement.hidden=!(isShader&&AuraPalette.isAura(studio.read().shaderPresetId));input("count").parentElement.hidden=isShader;input("shape").parentElement.hidden=isShader&&studio.read().shaderLayers.length>0;}
function buttons(){if(active)resolution?.lock(busy);$("physicalExportSide").disabled=busy;audio.lock(busy);studio.lock(busy);header.disabled=busy;$("resumeEffect").disabled=busy;$("openLocalEffect").disabled=busy;$("extSample").disabled=busy;$("extSampleLoad").disabled=busy;const pending=input("engine").value==="shader"&&studio.read().shaderPresetId.startsWith("utility-pending-");let usable=!!adapter&&!busy&&!dirty&&!pending,previewUsable=!!adapter&&!busy&&(!dirty||fallbackPreview)&&!pending;for(const b of controls)b.disabled=!usable||(adapter?.live&&b.dataset.extExport!=="png");for(const id of ["externalRewind","externalPrev","externalNext","externalSeek"])$(id).disabled=!previewUsable||!!adapter?.live;$("externalPlay").disabled=!previewUsable;$("extApply").disabled=busy;$("extCopySize").disabled=busy;$("extLoad").disabled=busy;for(const k of keys)input(k).disabled=busy;rangeToggle.disabled=rangeScanActive;updateRange();batchButtons()}
function resize(){if(!stage.clientWidth||!stage.clientHeight)return;let q=EffectLayout.fitSize(preview.width,preview.height,stage.clientWidth,stage.clientHeight,$("externalZoom").value);const frame=$("externalPreviewFrame");frame.style.width=preview.style.width=q.width+"px";frame.style.height=preview.style.height=q.height+"px"}
function setPlay(v){if(battle.active())v=false;if(!v)audio.stop();playing=v;if(!battle.active())$("externalPlay").textContent=v?"停止":"再生";if(adapter?.live){if(v&&active)adapter.play();else adapter.pause()}}
function render(i){if(!adapter||!p)return;adapter.render(i/p.fps);if(!aura.compose(adapter,p,i/p.fps)&&!physicalUnit.compose(adapter,p,i/p.fps))copy(adapter.canvas,preview);shown=i;measureRange(i);$("externalSeek").value=i;$("externalTime").textContent=adapter.live?"リアルタイム":(i+1)+"/"+EffectEngine.plan(p).frames+" コマ"}
function tick(t){const dt=last?Math.min(.1,(t-last)/1000):0;last=t;if(active&&battle.active()){if(!busy)battle.tick(dt);}else if(active&&adapter&&!busy&&(!dirty||fallbackPreview)){try{const n=EffectEngine.plan(p).frames;if(playing){pos+=dt*p.fps*Number($("externalSpeed").value);if(pos>=n){if($("externalLoop").checked||adapter.live)pos%=n;else{pos=n-1;setPlay(false)}}}audio.sync({playing:playing&&p.engine==="shader",time:pos/p.fps,duration:p.duration,speed:Number($("externalSpeed").value)});const i=Math.floor(pos);if(adapter.live?playing:i!==shown)render(i)}catch(e){setPlay(false);dirty=true;fallbackPreview=false;report("描画失敗: "+err(e));status("描画失敗: "+err(e));$("extDiagnosticBox").open=true;buttons()}}requestAnimationFrame(tick)}
async function start(options={}){
 if(busy)return;
 const candidate=form(),oldAdapter=adapter,oldProject=p,oldPos=pos,oldShown=shown,wasPlaying=playing;
 const retain=!!oldAdapter&&oldProject?.engine==="shader"&&candidate.engine==="shader";
 const preserve=retain&&options.preservePosition===true;
 let next=null;
 busy=true;buttons();setPlay(false);
 diagnostics.length=0;report("エンジン: "+candidate.engine+(retain?" / 既存プレビューを保持":" / "+gpuInfo()));status("設定反映中…");
 try{
  if(!retain){aura.dispose();physicalUnit.dispose();oldAdapter?.dispose();adapter=null;p=null;resetRange();preview.getContext("2d").clearRect(0,0,preview.width,preview.height);$("externalTime").textContent="起動中"}
  next=await engines[candidate.engine](candidate);
  const a=EffectEngine.plan(candidate),newPos=EffectViewState.pausedFrame(a.frames)??(preserve?Math.min(a.frames-1,Math.max(0,oldPos*candidate.fps/oldProject.fps)):0);
  const i=Math.floor(newPos);
  // Validate the new renderer before discarding the last successful one.
  next.render(i/candidate.fps);
  preview.width=candidate.width;preview.height=candidate.height;copy(next.canvas,preview);
  adapter=next;next=null;p=candidate;audio.select(audioKey(candidate));pos=newPos;shown=i;dirty=false;fallbackPreview=false;aura.activate(p);physicalUnit.activate(p);if(!aura.compose(adapter,p,i/p.fps))physicalUnit.compose(adapter,p,i/p.fps);resetRange();measureRange(i);
  if(retain){try{oldAdapter.dispose()}catch(e){report("旧描画の解放: "+err(e))}}
  drafts.set(p.engine,p);onResolution?.({width:p.width,height:p.height});EffectViewState.sample(p.engine,p.shape);if(p.engine==="shader")EffectViewState.patch({shaderLoaded:p.shaderPresetId||""});
  $("externalSeek").max=a.frames-1;$("externalSeek").value=i;$("extDimensions").textContent=a.frames+"コマ / "+a.width+" × "+a.height+" px";
  $("externalTime").textContent=adapter.live?"リアルタイム":(i+1)+"/"+a.frames+" コマ";
  resize();if(p.engine==="shader"&&audio.enabled&&audio.unlocked)try{await audio.ready(p.duration)}catch(e){$("externalAudioStatus").textContent="音声準備失敗: "+e.message}const pending=candidate.shaderPresetId.startsWith("utility-pending-");setPlay(!pending&&EffectViewState.get().previewPause===null&&(!preserve||wasPlaying));battle.sync(p,PhysicalUnitPreview.supports(p)?studio.exportName(p):"");report(adapter.info+" 初期描画完了");status(pending?"未制作：描画・画像出力は未実装":"設定反映済み / "+adapter.info);
 }catch(e){
  try{next?.dispose()}catch{}
  dirty=true;
  if(retain&&adapter===oldAdapter){p=oldProject;pos=oldPos;shown=oldShown;fallbackPreview=true;setPlay(wasPlaying);$("externalTime").textContent="前回成功した描画";status("設定反映失敗（前回の描画を保持）: "+err(e))}
  else{aura.dispose();physicalUnit.dispose();try{adapter?.dispose()}catch{}adapter=null;p=null;battle.sync(null);resetRange();fallbackPreview=false;$("externalTime").textContent="起動失敗";status("起動失敗: "+err(e))}
  report("起動失敗: "+err(e));$("extDiagnosticBox").open=true;
 }finally{busy=false;buttons()}
}
for(const k of keys)input(k).addEventListener("change",()=>{if(k==="notes")return;if(!busy&&input("engine").value==="shader"){start({preservePosition:true});return;}dirty=true;fallbackPreview=false;setPlay(false);info();status("設定変更あり。「設定を反映してプレビュー更新」で更新してください。");buttons()});
function loadEngine(engine,imported){if(!M.modes.includes(engine)||busy)return;if(currentEngine&&currentEngine!==engine){drafts.set(currentEngine,form())}if(!imported&&currentEngine===engine){if(adapter&&!dirty&&p.width===getProject().width&&p.height===getProject().height){buttons();resize();return}drafts.set(currentEngine,form())}currentEngine=engine;const b=getProject();const draft=imported||drafts.get(engine),saved=EffectViewState.get();const initial=draft||D.config(engine,saved.samples[engine]||D.defaults[engine],{width:b.width,height:b.height,fps:b.fps,columns:b.columns});showConfig(M.normalize(initial));D.populate($("extSample"),engine);$("extSample").value=initial.shape;if(engine==="shader"&&!draft){const preferred=saved.shaderTab==="physical"?saved.shaderPhysical:saved.shaderTab==="magic"?saved.shaderMagic:saved.shaderTab==="utility"?saved.shaderUtility:"";const r=studio.restorePreset(preferred||saved.shaderLoaded);if(r)applyPresetSettings(r)}start()}
document.addEventListener("effect-engine-change",e=>{if(M.modes.includes(e.detail))loadEngine(e.detail,pendingImport);else if(currentEngine){drafts.set(currentEngine,form());currentEngine=null}});
$("extSampleLoad").onclick=()=>{if(busy)return;if(studio.read().shaderLayers.length&&!confirm("現在のシェーダーレイヤーを解除して基本形状を作成しますか？"))return;showConfig(M.normalize({...D.config(currentEngine,$("extSample").value,form()),shaderLayers:[],shaderPresetId:""}));start()};
$("extCopyDiagnostic").onclick=async()=>{const s=diagnostics.join("\n");try{await navigator.clipboard.writeText(s);status("診断情報をコピーしました")}catch{const el=$("extDiagnostic");el.focus();el.select();status("診断情報を選択しました。コピーしてください")}};
$("extApply").onclick=()=>start({preservePosition:true});$("extCopySize").onclick=()=>{const b=getProject();showConfig(M.normalize({...form(),width:b.width,height:b.height,fps:b.fps,duration:b.duration,columns:b.columns}));status("設定をコピーしました。反映してください。")};
$("externalPlay").onclick=async()=>{if(busy||!p)return;if(battle.active())return battle.toggle();if(playing){EffectViewState.rememberPlayback(false,Math.floor(pos),EffectEngine.plan(p).frames-1);setPlay(false);return}const current=p;setPlay(false);if(p.engine==="shader"&&audio.enabled){busy=true;buttons();try{$("externalAudioStatus").textContent="音声準備中…";const ok=await audio.unlock();if(!ok)throw Error("音声再生を許可してください");await audio.ready(current.duration)}catch(e){$("externalAudioStatus").textContent="音声準備失敗: "+e.message}finally{busy=false;buttons()}}if(p!==current)return;if(pos>=EffectEngine.plan(p).frames-1||current.engine==="shader")pos=0;EffectViewState.rememberPlayback(true);setPlay(true)};$("externalRewind").onclick=()=>seek(0);$("externalZoom").onchange=resize;$("externalBackground").onchange=()=>stage.className="preview-stage checker "+$("externalBackground").value+(battle.active()?" battle-active":"");function seek(i){setPlay(false);pos=Math.max(0,Math.min(EffectEngine.plan(p).frames-1,i));EffectViewState.rememberPlayback(false,pos,EffectEngine.plan(p).frames-1);if(battle.active())return battle.seek(pos);try{render(pos)}catch(e){status(e.message)}}$("externalPrev").onclick=()=>seek(Math.floor(pos)-1);$("externalNext").onclick=()=>seek(Math.floor(pos)+1);$("externalSeek").oninput=()=>seek(Number($("externalSeek").value));
document.addEventListener("effect-preset-tab-request",e=>{if(currentEngine==="shader"&&!studio.activatePresetTab(e.detail))e.preventDefault()});
let showingParts=false;
document.addEventListener("effect-tab-change",e=>{
 const restore=showingParts&&e.detail==="external";
 showingParts=e.detail==="component";
 active=e.detail==="external";battle.sync(active?p:null,p&&PhysicalUnitPreview.supports(p)?studio.exportName(p):"");
 if(restore){
  if(adapter&&p){
   preview.width=p.width;preview.height=p.height;
   $("externalSeek").max=EffectEngine.plan(p).frames-1;
   const paused=EffectViewState.pausedFrame(EffectEngine.plan(p).frames);
   if(paused!==null){setPlay(false);pos=shown=paused;}
   try{render(Math.max(0,shown))}catch(error){status(err(error))}
  }else{preview.getContext("2d").clearRect(0,0,preview.width,preview.height);$("externalTime").textContent="未起動"}
  if(!battle.active())$("externalPlay").textContent=playing?"停止":"再生";buttons();last=performance.now();
 }
if(!active)audio.stop();if(adapter?.live){if(active&&playing)adapter.play();else adapter.pause()}if(active){resize();batchButtons()}});if(typeof ResizeObserver==="function")new ResizeObserver(resize).observe(stage);else window.addEventListener("resize",resize);
for(const b of controls)b.onclick=async()=>{if(busy||dirty||!adapter||studio.read().shaderPresetId.startsWith("utility-pending-"))return;busy=true;setPlay(false);buttons();try{const split=physicalUnit.exportProject(p),project={...(split?.project||p),notes:form().notes},name=studio.exportName(p),i=Math.floor(pos),provider=async(q,j,c)=>{if(split){split.render(j/q.fps);return copy(split.canvas,c)}adapter.render(j/q.fps);return copy(adapter.canvas,c)},progress=(n,total)=>status("出力 "+n+"/"+total);if(b.dataset.extExport==="package"){status("合成音声を準備中…");const wav=await audio.wavBytes(project.duration);await exporter.package(project,progress,provider,wav,{version:1,...project,audioTracks:audio.read()},audio.sources(),name);}else await exporter.run(project,b.dataset.extExport,i,progress,provider,name);status("出力完了。ダウンロード先を確認してください。")}catch(e){status("出力失敗: "+e.message)}finally{busy=false;shown=-1;buttons()}};
$("extSave").onclick=()=>exporter.download(new Blob([JSON.stringify({version:1,...form(),audioTracks:audio.read()},null,2)],{type:"application/json"}),"external-effect.json");
function importProject(raw){
 const imported=M.normalize(raw);
 audio.select(audioKey(imported),raw.audioTracks||[]);
 if(header.value===imported.engine){showConfig(imported);$("extSample").value=imported.shape;start();return}
 pendingImport=imported;
 try{header.value=imported.engine;header.dispatchEvent(new Event("change"))}finally{pendingImport=null}
}
function applyPresetSettings(r){for(const [key,value] of Object.entries(ShaderStudio.presetDefaults(r)))input(key).value=value;info()}const studio=ShaderStudio.setup({defaultSource:frag,getConfig:form,onApply:start,onChange(kind){dirty=true;info();if(kind==="code"){fallbackPreview=!!adapter&&p?.engine==="shader";status("GLSL編集中。「コードを反映して再生」で更新してください。");buttons();return}start({preservePosition:kind!=="part"})},onPreset(r){audio.unlock();applyPresetSettings(r);start()}});info();buttons();requestAnimationFrame(tick);return {importProject,profileEditor:studio.profileEditor,strokeTools:studio.strokeTools,addPart:studio.addPart,changeResolution(n){if(!currentEngine||busy)return;input("width").value=n.width;input("height").value=n.height;dirty=true;if(active)start({preservePosition:true});}}}
return {setup};
})();
