/* Reusable wind disks, shared by the component studio and the tornado trial. */
(function(root,factory){const api=factory();if(typeof module!=="undefined")module.exports=api;else root.WindDiskComponents=api;})(globalThis,function(){
"use strict";
const sizes=[["xs","極小",.12,.065,2,1.75],["s","小",.22,.078,3,1.53],["m","中",.34,.090,4,1.34],["l","大",.46,.104,3,1.18],["xl","特大",.62,.120,5,1.05]];
const param=(id,name,min,max,def,step=.005,type="float")=>({id,name,type,min,max,default:def,step});
const body=`if(q<=0.||q>=1.)return vec4(0.);
float env=smoothstep(0.,.12,q)*(1.-smoothstep(.77,1.,q));
float cap=1.;vec2 d=p;
if(stackY>=0.){
 float h=1.48*smoothstep(.02,.32,q);
 float y=(p.y+.76)/max(.01,h);
 float cx=.07*sin(stackY*5.+t*2.3)*sin(stackY*3.14159);
 d=vec2(p.x-cx,y-stackY);
 cap=smoothstep(-.02,.04,y)*(1.-smoothstep(.96,1.045,y));
}
d/=vec2(radiusX,radiusY);
float a=atan(d.y,d.x);
float rot=a-t*TAU*spin+shapeSeed*2.39996;
float lobes=float(arms);
float warp=1.+.065*sin(rot*lobes+shapeSeed)+.035*cos(rot*(lobes+2.)-shapeSeed);
float rr=length(d)/warp;
float grain=fb(vec2(cos(rot)*4.+shapeSeed,sin(rot)*4.+rr*3.));
float pattern=.52+.48*sin(rot*lobes+rr*(7.+shapeSeed*.17)+.8*sin(rot*(lobes+2.)));
float depth=.5-.5*sin(a);
float mask=1.-smoothstep(.82,1.08,rr);
float band=1.-smoothstep(bandWidth*.35,bandWidth,abs(rr-(.70+.08*sin(rot*lobes))));
float inner=1.-smoothstep(.10,.29,abs(rr-.38-.065*cos(rot*(lobes+1.))));
float fill=mask*(.59+.24*grain);
float alpha=sat(fill+band*(.13+.24*pattern)+inner*.10*pattern)*env*cap*density;
vec3 col=mix(vec3(.33,.32,.30),vec3(.94,.92,.86),sat(depth*.50+pattern*.27+band*.17+grain*.08));
return vec4(col,sat(alpha));`;
const definitions=sizes.map(([id,label,rx,ry,arms,spin],i)=>({id:"wind-disk-"+id,version:1,name:"風円盤・"+label,category:"風・円盤",view:"SIDE",duration:3.3,description:"厚い半透明の風円盤。横幅・縦厚・風帯・回転・模様を個別調整。積層位置-1は単体表示。",body,dependencies:["fire-common@1"],params:[param("radiusX","横半径",.035,.80,rx),param("radiusY","縦半径",.025,.23,ry),param("bandWidth","風帯の厚み",.1,.55,.31+i*.025),param("spin","回転速度",.1,4,spin,.05),param("arms","模様の分岐数",2,7,arms,1,"int"),param("shapeSeed","模様の種",0,20,i*2.3,.1),param("density","濃さ",.1,1,.96,.01),param("stackY","積層位置（-1:単体）",-1,1,-1,.01)]}));
const layers=[["xs",.045,.086,.084,1.85,2,.3],["xs",.145,.132,.091,1.66,3,1.8],["s",.245,.182,.096,1.58,4,3.4],["s",.345,.237,.103,1.49,3,5.1],["m",.445,.300,.115,1.42,5,7.2],["m",.545,.365,.105,1.31,4,9.4],["l",.645,.431,.122,1.24,3,11.5],["l",.745,.499,.113,1.19,5,13.1],["xl",.845,.574,.131,1.09,4,16.2],["xl",.945,.645,.120,1.02,6,18.4]].map(([id,stackY,radiusX,radiusY,spin,arms,shapeSeed],i)=>({id:"wind-disk-"+id,params:{stackY,radiusX,radiusY,spin,arms,shapeSeed,bandWidth:[.36,.38,.32,.39,.35,.41,.37,.43,.39,.44][i],density:.97}}));
const baseColor="#b9dc65";
const coloredDefinitions=definitions.map(d=>({...d,version:2,description:d.description+" 色を個別指定可能。",body:d.body.replace("return vec4(col,sat(alpha));","float light=sat(depth*.50+pattern*.27+band*.17+grain*.08);col=mix(effectColor*.38,mix(effectColor,vec3(1.),.35),light);return vec4(col,sat(alpha));"),params:[...d.params,{id:"effectColor",name:"風円盤の色",type:"color",default:baseColor}]}));
const adoptedColor="#bcb8ad",rotationMultiplier=4;
// Preserve the exact original grey-white shading at the default color; other colors tint the same shading.
const adoptedDefinitions=coloredDefinitions.map((d,i)=>({...d,version:3,description:definitions[i].description+" 灰白基準の個別色・高速回転。",body:definitions[i].body.replace("return vec4(col,sat(alpha));","col=clamp(col*effectColor/(vec3(188.,184.,173.)/255.),0.,1.);return vec4(col,sat(alpha));"),params:d.params.map(p=>p.id==="spin"?{...p,max:16,default:p.default*rotationMultiplier}:p.id==="effectColor"?{...p,default:adoptedColor}:p)}));
// Fixed v4: layers appear from the ground upward instead of compressing the whole stack.
const formationStart=.025,formationInterval=.25,formationSpan=.085;
const formedDefinitions=adoptedDefinitions.map(d=>({...d,version:4,description:d.description+" 下から時間差で積層形成。",body:d.body.replace(" float h=1.48*smoothstep(.02,.32,q);"," float formed=smoothstep(formationDelay,formationDelay+formationDuration,q);\n if(formed<=0.)return vec4(0.);\n env*=formed;\n float h=1.48;").replace(" d=vec2(p.x-cx,y-stackY);"," d=vec2(p.x-cx,y-stackY)/mix(.70,1.,formed);"),params:[...d.params,param("formationDelay","形成開始（進行率）",0,.65,formationStart,.005),param("formationDuration","形成時間（進行率）",.02,.30,formationSpan,.005)]}));
// Fixed v5: a shared, transparent mouth across the overlapping top disks.
const eyeDefinitions=formedDefinitions.map(d=>({...d,version:5,description:d.description+" 上部の渦穴を調整可能。",body:d.body.replace("return vec4(col,sat(alpha));",`if(eyeWidth>0.001){
 vec2 eyePoint=p;
 if(stackY>=0.){
  float eyeCx=.07*sin(.945*5.+t*2.3)*sin(.945*3.14159);
  eyePoint=vec2(p.x-eyeCx,(p.y+.76)/1.48-eyeY);
 }
 float eyeD=length(eyePoint/vec2(max(.001,eyeWidth),max(.001,eyeHeight)));
 alpha*=smoothstep(.78,1.08,eyeD);
}
return vec4(col,sat(alpha));`),params:[...d.params,param("eyeWidth","渦穴の横半径",0,.60,d.id==="wind-disk-xl"?.30:0),param("eyeHeight","渦穴の縦半径",.01,.12,.045),param("eyeY","渦穴の高さ（積層）",.75,1.05,.96)]}));
const selectDefinitions=mode=>mode===5?eyeDefinitions:mode===4?formedDefinitions:mode===3?adoptedDefinitions:mode?coloredDefinitions:definitions;
function layerParams(l,mode){const p={...l.params};if(mode===3||mode===4||mode===5)p.spin*=rotationMultiplier;if(mode===4||mode===5){p.formationDelay=formationStart+p.stackY*formationInterval;p.formationDuration=formationSpan;}if(mode===5){p.eyeWidth=p.stackY>=.84?.30:0;p.eyeHeight=.045;p.eyeY=.96;}return p;}
const symbol=d=>"windDisk_"+d.id.replace(/-/g,"_")+"_v"+d.version;
const num=n=>Number.isInteger(n)?n+".":String(n);
const glslFunctions=(colored=false)=>selectDefinitions(colored).map(d=>"vec4 "+symbol(d)+"(vec2 p,float t,float q"+d.params.map(a=>","+(a.type==="int"?"int":a.type==="color"?"vec3":"float")+" "+a.id).join("")+"){\n"+d.body+"\n}").join("\n")+"\n";
const variantBody=(colored=false)=>layers.map(l=>{const d=selectDefinitions(colored).find(x=>x.id===l.id),p=layerParams(l,colored);return "  v=over(v,"+symbol(d)+"(p,t,q"+d.params.map(a=>","+(a.type==="color"?"uColor":a.type==="int"?String(p[a.id]??a.default):num(p[a.id]??a.default))).join("")+"));";}).join("\n");
function sample(api,record){const colored=record.id==="magic-cs-464";if(!colored&&record.id!=="magic-trial-wind-tornado-disk-parts")return null;const c=api.create(record.duration,"SIDE");c.name=record.name;for(const [i,l] of layers.entries()){const p=api.instance(l.id,"disk-"+i,0,record.duration,colored?5:1);Object.assign(p.params,layerParams(l,colored?5:1));if(colored)p.params.effectColor=record.color||adoptedColor;p.timeMode="scene";c.parts.push(p);}return api.validate(c);}
return {definitions,coloredDefinitions,adoptedDefinitions,formedDefinitions,eyeDefinitions,baseColor,adoptedColor,rotationMultiplier,layers,layerParams,glslFunctions,variantBody,sample};
});
