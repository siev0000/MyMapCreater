// Coordinates use original cell pixels, measured from the top left.
const UndeadAtlas=(()=>{
const script=typeof document!=="undefined"?document.currentScript?.src:null;
const f=x=>x.toFixed(6),vec=xy=>"vec2("+xy.map(f).join(",")+")";
function skullShader({cellSize,cranium,jaw}){
  return `
vec2 skullPixel=${vec(cranium.origin)}+vec2(a.x,-a.y)*${f(cranium.radius)};
float opening=gape*${f(jaw.maxDegrees*Math.PI/180)};
float cs=cos(opening),sn=sin(opening);
vec2 jawPixel=${vec(jaw.pivot)}+mat2(cs,-sn,sn,cs)*(skullPixel-${vec(jaw.attach)})/${f(jaw.scale)};
vec2 upperUV=skullPixel/${f(cellSize)};
vec2 lowerUV=jawPixel/${f(cellSize)};
vec4 upperBone=vec4(0.),lowerBone=vec4(0.);
if(upperOn>.5&&all(lessThan(abs(upperUV-.5),vec2(.499))))
 upperBone=texture2D(uSkullParts,vec2((upperUV.x+${f(cranium.cell)})*.5,upperUV.y));
if(lowerOn>.5&&all(lessThan(abs(lowerUV-.5),vec2(.499))))
 lowerBone=texture2D(uSkullParts,vec2((lowerUV.x+${f(jaw.cell)})*.5,lowerUV.y));
// The upload is premultiplied to avoid dark fringes along teeth and cracks.
vec4 bone=upperBone+lowerBone*(1.-upperBone.a);
if(bone.a<.001)return col;
vec3 rgb=bone.rgb/bone.a;
vec2 leftOrb=(skullPixel-${vec(cranium.eyes[0])})/vec2(49.,37.);
vec2 rightOrb=(skullPixel-${vec(cranium.eyes[1])})/vec2(21.,32.);
float light=exp(-dot(leftOrb,leftOrb))+exp(-dot(rightOrb,rightOrb));
rgb+=mix(uColor,uCore,.32)*light*(.34+gape+snap)*uGlow*upperBone.a;
rgb=mix(rgb,uCore,(1.-smoothstep(.0,.066,seam))*.72);
return over(col,vec4(rgb,bone.a*appear*(1.-smoothstep(.32,1.,breakTime))));
`;
 }
// Each part uses its own square in the same 2 x 2 image. Generate only the
// samples needed by this part. The flight path tracks the face, not the hem.
function wraithShader(rig,mode){
 const flying=mode==="flight";
 const layers=Object.entries(rig.parts).filter(([key])=>flying||mode==="whole"||mode===key);
 if(!layers.length)throw Error("未登録の死霊部品");
 const pixel=flying?"a":"p";
 const origin=flying?rig.flightOrigin:rig.origin;
 const radius=flying?rig.flightRadius:rig.radius;
 const swing={
  face:"0.045*sin(q*16.)",
  right:"0.17*sin(q*17.-1.4)-.28*smoothstep(.3,.67,q)",
  left:"0.20*sin(q*17.-2.5)+.24*smoothstep(.29,.68,q)"
 };
 const samples=layers.map(([key,d])=>{
  const angle=f(d.degrees*Math.PI/180)+(flying&&swing[key]?"+"+swing[key]:"");
  const cell=[d.cell%2,Math.floor(d.cell/2)];
  const flutter=flying&&key==="torso"?
   "uv.x+=.04*smoothstep(.35,.91,uv.y)*sin(uv.y*8.-q*25.);":"";
  return `{
   float turn=${angle};
   vec2 uv=(${vec(d.pivot)}+mat2(cos(turn),-sin(turn),sin(turn),cos(turn))*(ghostPixel-${vec(d.attach)})/${f(d.scale)})/${f(rig.cellSize)};
   ${flutter}
   if(all(lessThan(abs(uv-.5),vec2(.499)))){
    vec4 partColor=texture2D(uWraithParts,(uv+${vec(cell)})*.5);
    spirit=partColor+spirit*(1.-partColor.a);
   }
  }`;
 }).join("\n");
 return `vec2 ghostPixel=${vec(origin)}+vec2(${pixel}.x,-${pixel}.y)*${f(radius)};
 vec4 spirit=vec4(0.);
 ${samples}
 if(spirit.a>.001){
  vec3 ghostRGB=spirit.rgb/spirit.a;
  float veilOpacity=${flying?".85+.065*sin(23.*q)":".94"};
  col=over(col,vec4(ghostRGB,spirit.a*born*(1.-smoothstep(.04,.40,fade))*veilOpacity));
 }`;
}
function wispShader(rig,mode){
 const flying=mode==="flight";
 const origin=flying?rig.flightOrigin:rig.origin;
 const radius=flying?rig.flightRadius:rig.radius;
 return `{
  vec2 localPoint=${flying?"a":"p"};
  vec2 uv=(${vec(origin)}+vec2(localPoint.x,-localPoint.y)*${f(radius)})/${f(rig.cellSize)};
  ${flying?`float wake=1.-smoothstep(.1,.68,uv.x);
  uv.y+=wake*(.043*sin(uv.x*11.-q*24.)+.018*sin(uv.x*19.+q*21.));
  uv.x+=wake*.025*sin(uv.y*13.+q*16.);`:""}
  if(all(lessThan(abs(uv-.5),vec2(.5)))){
   vec4 soul=texture2D(uWispParts,uv);
   if(soul.a>.001)col=over(col,vec4(soul.rgb/soul.a,soul.a*born*(1.-smoothstep(.04,.40,fade))*.96));
  }
 }`;
}
function createAtlas(key,uniform,rows,shader,columns=2){
 const base=script?new URL("../../assets/effect-parts/"+key+"/",script):null;
 const marker="// @"+key+"-atlas-v1";
 const pattern=new RegExp(marker+"(?: ([a-z]+))?[\\s\\S]*?// @end-"+key+"-atlas","g");
 let pending,bitmap,rig;
 async function load(){
  const res=await fetch(new URL("composition.json",base));
  if(!res.ok)throw Error("composition.json: "+res.status);
  rig=await res.json();
  const image=new Image();
  image.src=new URL(rig.image,base).href;
  await image.decode();
  if(image.naturalWidth!==rig.cellSize*columns||image.naturalHeight!==rig.cellSize*rows)throw Error(key+"の画像寸法が不一致です");
  const canvas=document.createElement("canvas");
  canvas.width=rig.textureCell*columns;canvas.height=rig.textureCell*rows;
  const context=canvas.getContext("2d");
  context.imageSmoothingQuality="high";
  context.drawImage(image,0,0,canvas.width,canvas.height);
  bitmap=canvas;
 }
 function prepare(){
  if(!pending)pending=load().catch(error=>console.warn(key+"画像の読込失敗。数式描画を使用します。",error));
  return pending;
 }
 function upload(gl){
  const texture=gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,bitmap);
  return texture;
 }
 function replace(code,config){
  const result=code.replace(pattern,(_,mode)=>shader(config,mode));
  return result===code?code:"uniform sampler2D "+uniform+";\n"+result;
 }
 return {uniform,prepare,uses:code=>code?.includes(marker),replace,upload,
  fragment:code=>bitmap&&code.includes(marker)?replace(code,rig):code};
}
const skull=createAtlas("skull","uSkullParts",1,skullShader);
const wraith=createAtlas("wraith","uWraithParts",2,wraithShader);
const wisp=createAtlas("wisp","uWispParts",1,wispShader,1);
const all=[skull,wraith,wisp];
function prepare(sources){
 return Promise.all(all.filter(a=>!sources||sources.some(a.uses)).map(a=>a.prepare()));
}
// Texture units are shared by the programs of one renderer, never by WebGL contexts.
function bind(gl,program,textures){
 for(const [unit,atlas] of all.entries()){
  const loc=gl.getUniformLocation(program,atlas.uniform);
  if(loc===null)continue;
  if(!textures[unit]){
   gl.activeTexture(gl.TEXTURE0+unit);
   textures[unit]=atlas.upload(gl);
  }
  gl.useProgram(program);
  gl.uniform1i(loc,unit);
 }
}
return {skull,wraith,wisp,prepare,bind,fragment:code=>all.reduce((s,a)=>a.fragment(s),code)};
})();
if(typeof module!=="undefined")module.exports=UndeadAtlas;
