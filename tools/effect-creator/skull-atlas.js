// Two square cells in a single transparent atlas. All joint coordinates are
// measured in original cell pixels, from the top left (before downsampling).
const SkullAtlas=(()=>{
 const marker="// @skull-atlas-v1";
 const base=typeof document!=="undefined"&&document.currentScript?
  new URL("../../assets/effect-parts/skull/",document.currentScript.src):null;
 let pending,bitmap,body;
 function shader({cellSize,cranium,jaw}){
  const f=x=>x.toFixed(6),vec=xy=>"vec2("+xy.map(f).join(",")+")";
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
 async function load(){
  const res=await fetch(new URL("composition.json",base));
  if(!res.ok)throw Error("composition.json: "+res.status);
  const rig=await res.json(),image=new Image();
  image.src=new URL(rig.image,base).href;
  await image.decode();
  if(image.naturalWidth!==rig.cellSize*2||image.naturalHeight!==rig.cellSize)throw Error("骸骨の画像寸法が不一致です");
  const canvas=document.createElement("canvas");
  canvas.width=rig.textureCell*2;canvas.height=rig.textureCell;
  const context=canvas.getContext("2d");
  context.imageSmoothingQuality="high";
  context.drawImage(image,0,0,canvas.width,canvas.height);
  body=shader(rig);
  bitmap=canvas;
 }
 function prepare(){
  if(!pending)pending=load().catch(error=>console.warn("骸骨画像の読込失敗。従来の輪郭を使用します。",error));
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
 function replace(code,glsl){
  const result=code.replace(/\/\/ @skull-atlas-v1[\s\S]*?\/\/ @end-skull-atlas/g,()=>glsl);
  return result===code?code:"uniform sampler2D uSkullParts;\n"+result;
 }
 return {prepare,uses:code=>code?.includes(marker),shader,replace,upload,
  fragment:code=>bitmap&&code.includes(marker)?replace(code,body):code};
})();
if(typeof module!=="undefined")module.exports=SkullAtlas;
