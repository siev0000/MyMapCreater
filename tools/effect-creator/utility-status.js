/* Target-centred status overlays. No caster, hit flash or unit in the sheet. */
const UtilityStatus=(()=>{
 const id="utility-status-fear-v1",duration=1.5;
 const tremor={
  id:"status-fear-tremor",version:1,name:"恐怖・震え線",category:"状態異常",view:"SIDE",duration,
  description:"頭上からこめかみへ震えながら落ちる五筋の影。",
  color:"#46246c",core:"#c5afff",dependencies:["fire-common@1"],params:[],
  body:`
if(abs(p.x)>.32 || abs(p.y)>.31)return vec4(0.);
float shadow=0.,light=0.;
for(int i=0;i<5;i++){
 float k=float(i)-2.,side=abs(k);
 float cycle=fract(q+.19*side+.07*k);
 float wave=6.2831853*cycle;
 float envelope=.58-.42*cos(wave);
 float top=.18-.047*side*side-.075*envelope;
 float h=(top-p.y)/(.16+.035*side);
 float fade=smoothstep(0.,.12,h)*(1.-smoothstep(.62,1.,h));
 float shake=.011*sin(5.*wave+k)+.009*sin(10.*h+2.*wave);
 float dx=abs(p.x-.105*k-shake);
 float width=.017-.008*clamp(h,0.,1.);
 shadow=max(shadow,(1.-smoothstep(width,width+.025,dx))*fade*envelope);
 light=max(light,(1.-smoothstep(.002,width,dx))*fade*envelope);
}
return vec4(mix(vec3(.10,.035,.19),vec3(.77,.68,1.),light),shadow*.94);
`};
 let cached;
 function get(key){
  if(key!==id)throw Error("未登録の状態異常: "+key);
  if(cached)return cached;
  const C=typeof EffectComponents!=="undefined"?EffectComponents:require("./effect-components.js");
  return C.withDefinitions([tremor],()=>{
   const c=C.create(duration,"SIDE");c.name="恐怖（持続）";c.loop=true;
   const mist=C.instance("ld-390-loop-1","mist",0,duration);
   mist.y=mist.endY=.44;mist.scale=.41;mist.opacity=.38;
   const lines=C.instance(tremor.id,"shiver",0,duration);
   lines.y=lines.endY=.63;
   c.parts.push(mist,lines);
   const {source,composition}=C.compile(c);
   cached=Object.freeze({id,key:"fear",category:"status",name:c.name,duration,loop:true,
    color:tremor.color,core:tremor.core,note:"対象の頭上で黒紫の靄と震え線が巡る。",
    source,composition,definitions:C.referencedDefinitions(c)});
   return cached;
  });
 }
 return {get};
})();
if(typeof module!=="undefined")module.exports=UtilityStatus;
