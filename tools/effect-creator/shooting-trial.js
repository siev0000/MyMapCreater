/* Shooting composition trial: stationary materials, reusable flight/impact recipes. */
const ShootingTrial=(()=>{
 const C=typeof EffectComponents!=="undefined"?EffectComponents:require("./effect-components.js");
 const P=typeof PhysicalCatalog!=="undefined"?PhysicalCatalog:require("./physical-catalog.js");
 const coreId="trial-projectile-material",trailId="trial-projectile-trail",scatterId="trial-projectile-scatter";
 const definitions=[
  {id:coreId,version:1,name:"射撃試作・材質弾体",category:"飛翔",view:"SIDE",duration:.4,description:"既存銃弾と同じ細身形状。属性は色・陰影のみ。飛行・回数・着弾は構成側で制御。",dependencies:["fire-common@1"],params:[{id:"material",name:"材質の陰影",type:"int",min:0,max:7,default:0,step:1},{id:"materialColor",name:"材質色",type:"color",default:"#cad2df"}],body:`
   float e=1.;
   // Match the existing physical bullet: length(v / vec2(1.7,1.)),
   // smoothstep(.015,.045). Material changes shading, not the silhouette.
   vec2 v=p;float d=length(v/vec2(1.7,1.));
   float tip=1.-smoothstep(.015,.045,d);
   vec2 uv=v/vec2(.0765,.045);
   float detail=0.;
   if(material==1)detail=.12*exp(-abs(uv.x*.65+uv.y)*9.);
   else if(material==2)detail=.10*exp(-length((uv-vec2(.25,.25))*vec2(1.,2.))*3.);
   else if(material==3)detail=.08*(.5+.5*sin(uv.x*16.+uv.y*9.));
   else if(material==4)detail=.12*exp(-abs(uv.y-.12*sin(uv.x*4.))*9.);
   else if(material==5)detail=.12*(1.-smoothstep(.1,.9,abs(uv.y)));
   else if(material==6)detail=-.20*(1.-smoothstep(.12,.8,abs(uv.y)));
   else if(material==7)detail=.12*exp(-abs(uv.x+.12*sin(uv.y*5.))*10.);
   vec3 col=material==0?mix(materialColor,vec3(1.,1.,.9),tip):mix(materialColor,vec3(1.),clamp(tip*.32+detail,0.,.65));
   if(material==6)col=mix(col,materialColor*.45,.30);
   return vec4(col,tip*e);
  `},
  {id:trailId,version:1,name:"射撃試作・共通尾光",category:"飛翔",view:"SIDE",duration:.4,description:"中心から後方へ伸びる尾光。軌道は構成側。",dependencies:["fire-common@1"],params:[{id:"lengthScale",name:"長さ",min:.08,max:.7,default:.25,step:.01},{id:"trailColor",name:"尾光色",type:"color",default:"#c5d5ff"}],body:`
   float z=-p.x/lengthScale,k=clamp(z,0.,1.);float width=mix(.018,.003,k);
   float a=(1.-smoothstep(width*.28,width,abs(p.y)))*step(0.,z)*step(z,1.)*(1.-k);
   float e=smoothstep(0.,.10,q);
   return vec4(mix(trailColor,vec3(1.),a*.45),a*e*.8);
  `}
 ];
 const pelletLayout=[[-0.1,-0.29,0.6,0.65],[-0.02,0.18,0.6,0.65],[0.06,-0.04,0.6,0.65],[-0.13,0.07,0.6,0.65],[0.1,0.34,0.6,0.65],[-0.07,-0.38,0.8,0.85],[0.04,-0.15,0.8,0.85],[-0.04,0.26,0.8,0.85],[0.12,0.02,0.8,0.85],[-0.12,-0.2,1,1],[0.02,0.11,1,1],[0.09,0.39,1,1],[-0.16,-0.06,0.6,0.65],[0.15,-0.27,0.8,0.85],[-0.05,0.43,0.6,0.65],[0.16,0.22,1,1]].map(([dx,dy,scale,opacity],i)=>({dx,dy,scale,opacity,index:i}));
 const scatterPellets=n=>pelletLayout.slice(0,n).sort((a,b)=>a.scale-b.scale||a.index-b.index);
 const scatterEnd=(p,spread,depth)=>({x:.80+p.dx*depth,y:p.dy*spread});
 const scatterStart=()=>({x:-.80,y:0});
 const scatterVisual=(p,depth,progress)=>{const u=Math.max(0,Math.min(1,progress)),z=p.scale===1?1.12:p.scale;return {scale:1+depth*((.86+(z-.86)*u)-1),opacity:1+depth*(p.opacity-1)*u};};
 const gl=n=>Number(n).toFixed(5);
 const bulletBody=definitions[0].body;
 const scatterBody="vec4 result=vec4(0.);for(int i=0;i<16;i++){float dx=0.,dy=0.,bs=1.,alpha=1.;int idx=0;"+scatterPellets(16).map((p,i)=>(i?"else ":"")+"if(i=="+i+"){dx="+gl(p.dx)+";dy="+gl(p.dy)+";bs="+gl(p.scale)+";alpha="+gl(p.opacity)+";idx="+p.index+";}").join("")+`if(idx>=pelletCount)continue;vec2 from=vec2(-.80,0.);vec2 to=vec2(.80+dx*depth,dy*spread);vec2 delta=to-from;float progress=q*flightRatio;vec2 center=mix(from,to,progress);float ang=atan(delta.y,delta.x);float endScale=bs>.99?1.12:bs;float evolvingScale=mix(.86,endScale,clamp(progress,0.,1.));vec2 local=mat2(cos(ang),-sin(ang),sin(ang),cos(ang))*(p-center)/(bulletScale*mix(1.,evolvingScale,depth));float z=-local.x/.17;float k=clamp(z,0.,1.);float w=mix(.014,.002,k);float trail=(1.-smoothstep(w*.28,w,abs(local.y)))*step(0.,z)*step(z,1.)*(1.-k)*.55;vec4 pellet=vec4(materialColor,trail);{vec2 p=local;`+bulletBody.replace("return vec4(col,tip*e);","pellet=over(pellet,vec4(col,tip*e));")+`}pellet.a*=mix(1.,alpha,depth*clamp(progress,0.,1.));result=over(result,pellet);}return result;`;
 definitions.push({id:scatterId,version:2,name:"射撃試作・立体散弾",category:"飛翔",view:"SIDE",duration:.46,description:"共通弾体を奥・中・手前に分けて描く散弾。位置・倍率・濃さを奥行きで変化。",dependencies:["fire-common@1"],params:[...definitions[0].params,{id:"pelletCount",name:"弾数",type:"int",min:1,max:16,default:12,step:1},{id:"spread",name:"拡散",min:.5,max:1.5,default:1,step:.05},{id:"depth",name:"奥行き",min:0,max:1,default:1,step:.05},{id:"bulletScale",name:"弾体倍率",min:.5,max:1.5,default:1,step:.01},{id:"flightRatio",name:"飛行倍率",min:1,max:1.4,default:1,step:.01}],body:scatterBody});
 // Every material uses the same slender physical-bullet silhouette; existing burst parts remain fixed.
 const materials=[
  ["normal","通常弾","#ff942f",0,null,1,"fire-burst"],["fire","炎弾","#ff7b32",5,null,1,"fire-burst"],
  ["ice","氷弾","#a5e9ff",1,null,1,"ice-shards"],["water","水弾","#48b8f4",2],
  ["thunder","雷弾","#8aabff",5,null,1,"electric-sparks"],["wind","風弾","#a5e6c7",5],
  ["earth","地弾","#b19a76",3],["plant","植物弾","#83be55",4],["poison","毒弾","#a8d94c",2],
  ["light","光弾","#fff0b1",5],["dark","闇弾","#9874dc",6],
  ["force","力場弾","#71b9ff",5,null,1,"plasma-burst"],
  ["gravity","重力弾","#a28ce1",6],["sound","音弾","#c4e4f4",7],
  ["faith","信仰弾","#f8d88d",5],["evil","悪弾","#df5a92",3]
 ].map(([id,name,color,shape,part,scale,burst])=>({id,name,color,shape,part:part||coreId,scale:scale||1,burst:burst||"current-fragments"}));
 const slenderMaterials=materials.slice();
 // Resolve exactly the same spit versions as the current physical picker. The source body is reused, not hand-copied.
 function spitMaterial(a){
  const profile=P.breathAttributeV29Target(a.series,"spit")?"game128-attribute-v29":a.id==="breath-thunder-lightning"?"game128-spell-lightning":a.series==="wind"?"game128-wind-disk":P.breathEdgeSeries.includes(a.series)?"game128-edge":"game128";
  const rec=P.build({attack:a.id,breathType:"spit",displayProfile:profile,impact:false});
  if(rec.composition.parts.length!==1)throw Error("唾の単体部品を確認してください: "+a.id);
  const part=rec.composition.parts[0],def=C.get(part.partId,part.version),base=slenderMaterials.find(m=>m.id===(a.series==="chaos"?"evil":a.series.split("-")[0]))||slenderMaterials[0];
  return {...base,id:"spit-"+a.id.slice(7),name:a.name+"（唾）",part:"trial-"+a.id+"-projectile",scale:part.scale,spit:true,original:part,originalDefinition:def};
 }
 materials.push(...P.allAttacks.filter(a=>a.elemental&&!a.burstOnly).map(spitMaterial));
 // A derived wrapper keeps original material GLSL/dependencies and removes the internal flight offset.
 // Only the current source is read; existing source definitions are untouched.
 function spitDefinition(m){
  const original=m.originalDefinition,part=m.original,reach=.40;
  const params=original.params.map(k=>{const val=k.id==="reach"?reach:part.params[k.id];return (k.type==="int"?"int":"float")+" "+k.id+"="+(k.type==="int"?String(val):gl(val))+";"}).join("");
  const body=original.body.replace(/return vec4\(0\.\);/g,"continue;").replace(/return ([^;]+);/g,"pellet=$1;");
  const offset=original.id==="breath-fire-spit"?"reach*(1.-pow(1.-q,1.4))":"reach*smoothstep(0.,1.,q)";
  const dispatch=scatterPellets(16).map((p,i)=>(i?"else ":"")+"if(i=="+i+"){dx="+gl(p.dx)+";dy="+gl(p.dy)+";bs="+gl(p.scale)+";alpha="+gl(p.opacity)+";idx="+p.index+";}").join("");
  return {id:m.part,version:1,name:m.name+"・射撃用",category:"飛翔",view:"SIDE",duration:.46,description:"元部品 "+original.id+"@"+original.version+" の描画を流用し、内部飛翔を補正。射撃合成の位置と規模を使用。",dependencies:original.dependencies,params:[{id:"pelletCount",name:"散弾数（0は単発）",type:"int",min:0,max:16,default:0,step:1},{id:"spreadScale",name:"拡散",min:.5,max:1.5,default:1,step:.05},{id:"depth",name:"奥行き",min:0,max:1,default:1,step:.05},{id:"bulletScale",name:"弾体倍率",min:.3,max:1.5,default:1,step:.01},{id:"flightRatio",name:"飛行倍率",min:1,max:1.4,default:1,step:.01}],body:"vec4 result=vec4(0.);float progress=q*flightRatio;float phase=mix(.18,.80,clamp(progress,0.,1.));for(int i=0;i<16;i++){float dx=0.,dy=0.,bs=1.,alpha=1.;int idx=0;"+dispatch+`if(pelletCount==0&&i>0)continue;if(pelletCount>0&&idx>=pelletCount)continue;vec2 local=p;if(pelletCount>0){vec2 from=vec2(-.80,0.);vec2 to=vec2(.80+dx*depth,dy*spreadScale);vec2 delta=to-from;vec2 center=mix(from,to,progress);float ang=atan(delta.y,delta.x);float endScale=bs>.99?1.12:bs;float sc=mix(.86,endScale,clamp(progress,0.,1.));local=mat2(cos(ang),-sin(ang),sin(ang),cos(ang))*(p-center)/(bulletScale*mix(1.,sc,depth));}vec4 pellet=vec4(0.);{float q=phase;`+params+`vec2 p=local+vec2(`+offset+`,0.);`+body+`}if(pelletCount>0)pellet.a*=mix(1.,alpha,depth*clamp(progress,0.,1.));result=over(result,pellet);}return result;`};
 }
 const launches=[["direct","通常射撃"],["fast","高速射撃"],["scatter","散弾"],["rapid","連射"],["fall","落下"]].map(([id,name])=>({id,name}));
 const impacts=[["stop","通常"],["pierce","貫通"],["burst","炸裂"]].map(([id,name])=>({id,name}));
 const pick=(a,id)=>a.find(x=>x.id===id)||a[0];
 function options(raw={}){
  const material=pick(materials,raw.material),launch=pick(launches,raw.launch),impact=pick(impacts,raw.impact),hit=pick(P.hits,raw.hit),strength=P.strengths.find(s=>s.id===raw.strength)||P.strengths[1];
  let count=Math.max(1,Math.min(4,Math.round(Number(raw.count)||1)));
  if(launch.id==="rapid")count=Math.max(2,count);
  const scatter=launch.id==="scatter";const bounded=(v,d,lo,hi)=>Math.max(lo,Math.min(hi,Number.isFinite(Number(v))&&v!==""&&v!=null?Number(v):d));
  return {material:material.id,launch:launch.id,impact:impact.id,hit:hit.id,strength:strength.id,count,...(scatter?{pellets:Math.round(bounded(raw.pellets,12,1,16)),spread:Math.round(bounded(raw.spread,1,.5,1.5)*100)/100,depth:Math.round(bounded(raw.depth,1,0,1)*100)/100}:{})};
 }
 function build(raw={}){
  const o=options(raw),m=pick(materials,o.material),l=pick(launches,o.launch),impact=pick(impacts,o.impact),h=pick(P.hits,o.hit),s=pick(P.strengths,o.strength);
  const special=["heavy-impact","piercing-impact"].includes(h.id);
  const extraId=h.id==="none"?null:special?"attackfx-hit-"+h.id:"hit-"+h.id;
  const staged=[...(m.spit?[spitDefinition(m)]:definitions.filter(d=>o.launch==="scatter"?d.id===scatterId:d.id!==scatterId)),...P.definitions.filter(d=>d.id===extraId)];
  return C.withDefinitions(staged,()=>{
   const parts=[],events=[],burstEvents=[],burstGroups=[],ms=x=>Math.round(x*1000)/1000;let duration=.2;
   function add(id,start,end,x,y,endX=x,endY=y,rotation=0,scale=1,params={},tint=false){
    const p=C.instance(id,"p"+parts.length,ms(start),ms(end),id===scatterId?2:1);
    Object.assign(p,{x,y,endX,endY,rotation,scale});Object.assign(p.params,params);
    if(tint){p.tint=m.color;p.tintMix=.72;}
    if("powerScale" in p.params)p.params.powerScale=s.power;
    duration=Math.max(duration,p.end);parts.push(p);return p;
   }
   const flight=o.launch==="fast"?.22:o.launch==="rapid"?.33:o.launch==="fall"?.55:.46,interval=o.launch==="rapid"?.115:.18;
   const angles=[0];
   for(let i=0;i<o.count;i++){
    const start=i*interval;
    if(o.launch==="scatter"){
     const ratio=o.impact==="pierce"?1.23:1,end=start+flight*ratio,contact=ms(start+flight);
     if(m.spit)add(m.part,start,end,0,0,0,0,0,1,{pelletCount:o.pellets,spreadScale:o.spread,depth:o.depth,bulletScale:s.scale*m.scale,flightRatio:ratio});else add(scatterId,start,end,0,0,0,0,0,1,{material:m.shape,materialColor:m.color,pelletCount:o.pellets,spread:o.spread,depth:o.depth,bulletScale:s.scale,flightRatio:ratio});
     const pellets=scatterPellets(o.pellets),volleyEvents=[];
     for(const p of pellets){
      const dest=scatterEnd(p,o.spread,o.depth),origin=scatterStart(p,o.depth);
      const event={volley:i+1,pellet:p.index,angle:Math.atan2(dest.y-origin.y,dest.x-origin.x)*180/Math.PI,start:ms(start),contact,end:ms(end),x:dest.x,y:dest.y,originX:origin.x,originY:origin.y,...scatterVisual(p,o.depth,1)};events.push(event);volleyEvents.push(event);
     }
     // One reusable composite per volley, with the existing explosion part at every actual contact.
     if(o.impact==="burst"){
      const def=C.get(m.burst,1),group=C.create(ms(def.duration),"SIDE");group.name="散弾・全着点炸裂";
      for(const e of volleyEvents){
       const p=C.instance(m.burst,"pellet-"+e.pellet,0,group.duration,1);
       Object.assign(p,{x:e.x,y:e.y,endX:e.x,endY:e.y,scale:.42*s.scale*e.scale,opacity:e.opacity});
       Object.assign(p.params,m.burst==="current-fragments"?{effectColor:m.color,radius:.48}:m.burst==="electric-sparks"?{electricColor:m.color}:{});
       if("powerScale" in p.params)p.params.powerScale=s.power;
       group.parts.push(p);burstEvents.push({...e,partId:m.burst,version:1,scale:p.scale,opacity:p.opacity});
      }
      // Identical geometry in each volley: one definition, repeated at the event times.
      const id="trial-scatter-burst-"+m.id;
      if(!burstGroups.length)burstGroups.push(C.makeComposite(group,{id,version:1,name:group.name,category:"炸裂",description:"各弾の着弾情報から自動生成。"},[]));
      parts.push({uid:"p"+parts.length,partId:id,version:1,start:contact,end:ms(contact+group.duration),x:0,y:0,endX:0,endY:0,arc:0,scale:1,rotation:0,opacity:1,speed:1,timeMode:"local",tint:"#ffffff",tintMix:0,enabled:true,params:{}});
      duration=Math.max(duration,ms(contact+group.duration));
     }
     if(extraId){const d=C.get(extraId,1);add(extraId,contact,contact+d.duration,.80,0,.80,0,0,.60*s.scale);}
     continue;
    }
    for(const angle of angles){
     const fall=o.launch==="fall",a=angle*Math.PI/180;
     const x=fall?.26:-.80,y=fall?.80:0;
     const cx=fall?.26:.80,cy=fall?-.80:Math.tan(a)*(cx-x);
     const ex=o.impact==="pierce"?(fall?.26:1.12):cx,ey=o.impact==="pierce"?(fall?-1.12:Math.tan(a)*(ex-x)):cy;
     const ratio=Math.hypot(cx-x,cy-y)/Math.hypot(ex-x,ey-y);
     const travel=flight/ratio,end=start+travel,contact=ms(start+flight),rotation=fall?-90:angle;
     // Per-pellet trajectories; each body stays the same ID and material across all recipes.
     if(!m.spit&&o.launch!=="scatter")add(trailId,start,end,x,y,ex,ey,rotation,s.scale,{lengthScale:o.launch==="fast"||o.impact==="pierce"?.38:.18,trailColor:m.color});
     add(m.part,start,end,x,y,ex,ey,rotation,m.scale*s.scale,m.spit?{}:{material:m.shape,materialColor:m.color});
     if(o.impact==="burst"){
      const d=C.get(m.burst,1);add(m.burst,contact,contact+d.duration,cx,cy,cx,cy,0,.62*s.scale,m.burst==="current-fragments"?{effectColor:m.color,radius:.48}:m.burst==="electric-sparks"?{electricColor:m.color}:{});
     }
     // Additional hit remains separate from the actual explosion.
     if(extraId&&(o.impact!=="burst"||angle===0)){
      const d=C.get(extraId,1);add(extraId,contact,contact+d.duration,cx,cy,cx,cy,special?rotation:0,.60*s.scale);
     }
     events.push({volley:i+1,angle,start:ms(start),contact,end:ms(end),x:cx,y:cy});
    }
   }
   const c=C.create(ms(duration+.05),"SIDE");c.name=m.name+"・"+l.name+(o.impact==="stop"?"":"・"+impact.name)+"・"+o.count+"回"+(extraId?"＋"+h.name:"");c.parts=parts;
   return C.withDefinitions(burstGroups,()=>{const compiled=C.compile(c);
   return {id:["shooting-trial",o.material,o.launch,o.impact,o.hit,o.strength,o.count,...(o.launch==="scatter"?[o.pellets,o.spread,o.depth]:[])].join("_"),name:c.name,options:o,color:m.color,core:"#ffffff",duration:c.duration,composition:compiled.composition,definitions:C.referencedDefinitions(c),source:compiled.source,events,burstEvents,bodyPart:o.launch==="scatter"&&!m.spit?scatterId:m.part};});
  });
 }
 return {materials,launches,impacts,hits:P.hits,strengths:P.strengths,options,build,scatterPellets,scatterVisual};
})();
if(typeof module!=="undefined")module.exports=ShootingTrial;
