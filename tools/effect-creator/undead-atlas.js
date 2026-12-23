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
// Reproject each phalanx between its joints. The palm stays in place.
// End-on bones keep a rounded knuckle as their projected length approaches zero.
const fingerGLSL=(size,tiles,uniform,segment)=>`
void ${segment}(inout vec4 dst,vec2 pos,vec2 a,vec2 b,vec2 start,vec2 end,float radius,float light,float tip){
 vec2 axis=end-start;
 float len=length(axis);
 vec2 u=len<.5?vec2(0.,-1.):axis/len;
 vec2 d=pos-start;
 float along=dot(d,u),across=dot(d,vec2(-u.y,u.x));
 if(abs(across)>radius||along< -radius||along>len+radius)return;
 vec2 src=normalize(b-a);
 float k=clamp(along/max(len,.5),0.,1.);
 float cap=along-clamp(along,0.,len);
 if(length(vec2(cap,across))>radius)return;
 float inset=cap>0. && tip>.5?cap:-cap;
 vec2 pixel=mix(a,b,k)+inset*src+across*vec2(-src.y,src.x);
 vec4 c=texture2D(${uniform},pixel/${vec([size*tiles,size])});
 c.rgb*=light;
 dst=c+dst*(1.-c.a);
}
`;
function fingers(digits,radii,segment){
 return digits.map((points,index)=>{
  const n=(points.length-1)/2,thumb=n===2;
  const lines=["{","float bend="+(thumb?"smoothstep(.16,1.,curl)":"curl")+";","vec2 j0="+vec(points[0])+";"];
  for(let i=1;i<=n;i++){
   // digits contains open joint positions followed by the bent endpoints.
   // The fingertips travel inwards in an arc before settling against the palm.
   const bow=thumb?[0,-22,12][i]:[0,6,35,53][i];
   const lift=thumb?[0,-21,-115][i]:[0,-26,-45,-19][i];
   lines.push("vec2 j"+i+"=mix("+vec(points[i])+","+vec(points[i+n])+",bend)+vec2("+f(bow)+","+f(lift)+")*(4.*bend*(1.-bend));");
  }
  for(let i=1;i<=n;i++){
   const radius=radii?.[index][i-1]??(thumb?55:index===3?41:[0,55,48,42][i]);
   lines.push(segment+"(texel,pixel,"+vec(points[i-1])+","+vec(points[i])+",j"+(i-1)+",j"+i+","+f(radius)+",1.-bend*"+f(i===1?.28:i===2?.11:0)+","+(i===n?"1.":"0.")+");");
  }
  return lines.join("\n")+"\n}";
 }).join("\n");
}
function handShader({origin,radius,cellSize,shoulder,upper,forearm,palm,scapula,digits,radii,opacity},mode,uniform,segment,tiles){
 const count=f(tiles);
 // Apply translucency once after compositing, including the wrist and curled fingers.
 const finish=layer=>opacity?`{
  vec4 spirit=${layer};
  float light=smoothstep(.22,.94,spirit.g);
  float pulse=.04*sin(12.56637*q-5.*p.y);
  spirit.a*=mix(${f(opacity[0])},${f(opacity[1])},light)+pulse;
  return spirit;
 }`:"return "+layer+";";
 const arm=mode==="arm"||mode==="armgrip";
 const flex=mode==="grip"||mode==="armgrip";
 const delta=part=>vec(part.end.map((v,i)=>(v-part.start[i])/part.scale));
 const sample=(part,point,x)=>`{
  vec2 pixel=(${vec(part.start)}+${point}*${f(part.scale)})/${f(cellSize)};
  if(abs(pixel.x-${x})<.249 && abs(pixel.y-.5)<.499){
   vec4 layer=texture2D(${uniform},vec2((1.+pixel.x)/${count},pixel.y));
   limb=layer+limb*(1.-layer.a);
  }
 }`;
 const pose=arm?`
 vec2 upperPoint=p-${vec(shoulder)};
 float e=radians(elbow),w=radians(wristAngle);
 vec2 lowerPoint=mat2(cos(e),sin(e),-sin(e),cos(e))*(upperPoint-${delta(upper)});
 vec2 palmPoint=mat2(cos(w),sin(w),-sin(w),cos(w))*(lowerPoint-${delta(forearm)});
 ${scapula?`vec2 blade=(${vec(scapula.socket)}+upperPoint*${f(scapula.scale)})/${f(cellSize)};
 if(all(lessThan(abs(blade-.5),vec2(.499))))limb=texture2D(${uniform},vec2((2.+blade.x)/3.,blade.y));`:""}
 ${sample(upper,"upperPoint",".25")}
 ${sample(forearm,"lowerPoint",".75")}
 vec2 uv=(${vec(palm.start)}+vec2(palmPoint.x,-palmPoint.y)*${f(palm.scale)})/${f(cellSize)};`
 :`vec2 uv=(${vec(origin)}+vec2(p.x,-p.y)*${f(radius)})/${f(cellSize)};`;
 // Shift fingers about the knuckles, with a lower hinge for the thumb.
 return `
 vec4 limb=vec4(0.);
 ${pose}
 float curl=${flex?"max(grip,grab*smoothstep(.12,.48,q)*(1.-smoothstep(.73,.97,q)))":"0."};
 float thumb=1.-smoothstep(.24,.35,uv.x);
 float fan=1.-smoothstep(.06,.44,uv.y);
 float reach=max(fan,thumb*.55*(1.-smoothstep(.46,.68,uv.y)));
 float side=smoothstep(.025,.14,abs(uv.x-.5))*sign(uv.x-.5);
 uv.x-=(clamp(spread,.4,1.5)-1.)*reach*side*.118*(1.-curl);
 vec3 tint=uCore/vec3(1.,.941,.812);
 vec4 armColor=vec4(limb.rgb/max(.001,limb.a)*tint,limb.a);
 if(any(greaterThan(abs(uv-.5),vec2(.499))))${finish("armColor")}
 ${arm&&scapula?"if(uv.y>.815)return armColor;":""}
 vec2 pixel=uv*${f(cellSize)};
 uv.x/=${count};
 vec4 texel=texture2D(${uniform},uv);
 ${flex?`if(curl>.001){
  // Remove the extended fingers along the knuckles before layering bent bones.
  ${scapula?`float edgeY=502.+.12*abs(pixel.x-620.)+.72*max(0.,pixel.x-752.);
  if(pixel.y<edgeY || (pixel.x<423. && pixel.x+pixel.y<1200.))texel=vec4(0.);`:`
  float edgeY=525.+.18*abs(pixel.x-634.)+.66*max(0.,pixel.x-746.);
  if(pixel.y<edgeY || (pixel.x<335. && pixel.x+pixel.y<1100.))texel=vec4(0.);`}
  ${fingers(digits,radii,segment)}
 }`:""}
 vec3 bone=texel.rgb/max(.001,texel.a);
 vec4 hand=vec4(bone*tint,texel.a);
 if(curl<.15 && uGlow>0. && texel.a<.99 && abs(uv.y-.5)<.487){
  vec2 offset=vec2(.012/${count},0.);
  float halo=texture2D(${uniform},uv+offset).a+texture2D(${uniform},uv-offset).a
            +texture2D(${uniform},uv+offset.yx*${count}).a+texture2D(${uniform},uv-offset.yx*${count}).a;
  hand=over(vec4(uColor,sat(halo*.10*uGlow)*(1.-smoothstep(.0,.15,curl))),hand);
 }
 ${finish("over(armColor,hand)")}`;
}
function createAtlas(key,uniform,rows,shader,columns=2,segment=null){
 const base=script?new URL("../../assets/effect-parts/"+key+"/",script):null;
 const marker="// @"+key+"-atlas-v1";
 const pattern=new RegExp(marker+"(?: ([a-z]+))?[\\s\\S]*?// @end-"+key+"-atlas","g");
 let pending,bitmap,rig;
 async function load(){
  const res=await fetch(new URL("composition.json",base));
  if(!res.ok)throw Error("composition.json: "+res.status);
  rig=await res.json();
  const images=await Promise.all([rig.image,rig.armImage,rig.scapulaImage].filter(Boolean).map(async name=>{
   const image=new Image();
   image.src=new URL(name,base).href;
   await image.decode();
   if(image.naturalWidth!==(rig.width??rig.cellSize*columns)||image.naturalHeight!==(rig.height??rig.cellSize*rows))throw Error(key+"の画像寸法が不一致です");
   return image;
  }));
  const canvas=document.createElement("canvas"),width=rig.textureCell*columns;
  canvas.width=width*images.length;canvas.height=rig.textureCell*rows;
  const context=canvas.getContext("2d");
  context.imageSmoothingQuality="high";
  images.forEach((image,i)=>context.drawImage(image,i*width,0,width,canvas.height));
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
  const tiles=1+Number(!!config.armImage)+Number(!!config.scapulaImage);
  if(!code.includes(marker))return code;
  const result=code.replace(pattern,(_,mode)=>shader(config,mode,uniform,segment,tiles));
  const helpers=config.tiles?illustrated.helpers(config,uniform):segment&&result.includes(segment+"(")?fingerGLSL(config.cellSize,tiles,uniform,segment):"";
  return result===code?code:"uniform sampler2D "+uniform+";\n"+helpers+result;
 }
 return {uniform,prepare,uses:code=>code?.includes(marker),replace,upload,
  fragment:code=>bitmap&&code.includes(marker)?replace(code,rig):code};
}
const skull=createAtlas("skull","uSkullParts",1,skullShader);
const wraith=createAtlas("wraith","uWraithParts",2,wraithShader);
const wisp=createAtlas("wisp","uWispParts",1,wispShader,1);
const boneHand=createAtlas("bonehand","uBoneHand",1,handShader,1,"boneSegment");
const ghoul=createAtlas("ghoul","uGhoulHand",1,handShader,1,"ghoulSegment");
const spectral=createAtlas("spectral","uSpectralHand",1,handShader,1,"spectralSegment");
const illustrated=typeof IllustratedEffects!=="undefined"?IllustratedEffects:typeof module!=="undefined"?require("./illustrated-effects.js"):null;
const beast=createAtlas("beast","uBeast",3,illustrated?.paint,3);
const flora=createAtlas("flora","uFlora",3,illustrated?.paint,3);
const all=[skull,wraith,wisp,boneHand,ghoul,spectral,beast,flora];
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
return {skull,wraith,wisp,boneHand,ghoul,spectral,beast,flora,prepare,bind,fragment:code=>all.reduce((s,a)=>a.fragment(s),code)};
})();
if(typeof module!=="undefined")module.exports=UndeadAtlas;
