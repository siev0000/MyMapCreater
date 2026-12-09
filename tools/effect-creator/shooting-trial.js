/* Shooting composition trial: stationary materials, reusable flight/impact recipes. */
const ShootingTrial=(()=>{
 const C=typeof EffectComponents!=="undefined"?EffectComponents:require("./effect-components.js");
 const P=typeof PhysicalCatalog!=="undefined"?PhysicalCatalog:require("./physical-catalog.js");
 const coreId="trial-projectile-material",trailId="trial-projectile-trail";
 const definitions=[
  {id:coreId,version:1,name:"射撃試作・材質弾体",category:"飛翔",view:"SIDE",duration:.4,description:"中心固定。材質・色のみ。飛行・回数・着弾は構成側で制御。",dependencies:["fire-common@1"],params:[{id:"material",name:"材質形状",type:"int",min:0,max:7,default:0,step:1},{id:"materialColor",name:"材質色",type:"color",default:"#cad2df"}],body:`
   float e=smoothstep(0.,.035,q)*(1.-smoothstep(.92,1.,q));
   vec2 v=p/vec2(.135,.075);float d=length(v);float detail=0.;
   if(material==0){d=max(abs(v.y),max(-v.x-.12,v.x+abs(v.y)*.65-.8));detail=(1.-smoothstep(.08,.3,abs(v.y-.34)))*.6;}
   else if(material==1){d=abs(v.x)*.62+abs(v.y)*.77;detail=exp(-abs(v.x*.65+v.y)*8.)*.65;}
   else if(material==2){d=length(vec2(v.x*(v.x<0.?.72:1.4),v.y));detail=exp(-length((v-vec2(.28,.3))*vec2(1.,2.))*2.5);}
   else if(material==3){d=max(abs(v.y+.14*sin(v.x*5.)),abs(v.x)*.78)+.12*sin(v.x*9.+v.y*7.);detail=.18+.18*sin(v.x*17.+v.y*11.);}
   else if(material==4){d=abs(v.x)*.66+abs(v.y)*.95;detail=exp(-abs(v.y-.14*sin(v.x*3.))*9.)*.6;}
   else if(material==5){d=length(v);detail=exp(-abs(d-.68)*12.)*.8;}
   else if(material==6){d=length(v);detail=exp(-abs(d-.72)*14.)*.8;}
   else {d=max(abs(v.x)*1.1,abs(v.y)*.7);detail=exp(-abs(v.x+.2*sin(v.y*3.))*10.)*.8;}
   float a=1.-smoothstep(.83,1.02,d),halo=exp(-max(0.,d-.6)*4.)*(1.-smoothstep(1.,1.65,d))*.23;
   vec3 col=mix(materialColor*.45,materialColor,sat(.45+.35*v.y+detail));
   if(material==5||material==7)col=mix(col,vec3(1.),sat(detail+.45*(1.-d)));
   if(material==6){col=mix(materialColor*.1,materialColor,sat(detail));a*=.85;}
   return vec4(col,sat(a+halo)*e);
  `},
  {id:trailId,version:1,name:"射撃試作・共通尾光",category:"飛翔",view:"SIDE",duration:.4,description:"中心から後方へ伸びる尾光。軌道は構成側。",dependencies:["fire-common@1"],params:[{id:"lengthScale",name:"長さ",min:.08,max:.7,default:.25,step:.01},{id:"trailColor",name:"尾光色",type:"color",default:"#c5d5ff"}],body:`
   float z=-p.x/lengthScale,k=clamp(z,0.,1.);float width=mix(.045,.004,k);
   float a=(1.-smoothstep(width*.2,width,abs(p.y)))*step(0.,z)*step(z,1.)*(1.-k);
   float e=smoothstep(0.,.18,q)*(1.-smoothstep(.88,1.,q));
   return vec4(mix(trailColor,vec3(1.),a*.45),a*e*.8);
  `}
 ];
 // Existing centered parts are reused at their fixed versions; all other materials share one shape shader.
 const materials=[
  ["normal","通常弾","#d5d6df",0,null,1,"fire-burst"],["fire","炎弾","#ff7b32",5,"fire-projectile",.52,"fire-burst"],
  ["ice","氷弾","#a5e9ff",1,null,1,"ice-shards"],["water","水弾","#48b8f4",2],
  ["thunder","雷弾","#8aabff",5,"electric-corona",.35,"electric-sparks"],["wind","風弾","#a5e6c7",5],
  ["earth","地弾","#b19a76",3],["plant","植物弾","#83be55",4],["poison","毒弾","#a8d94c",2],
  ["light","光弾","#fff0b1",5],["dark","闇弾","#9874dc",6],
  ["force","力場弾","#71b9ff",5,"plasma-projectile",.48,"plasma-burst"],
  ["gravity","重力弾","#a28ce1",6],["sound","音弾","#c4e4f4",7],
  ["faith","信仰弾","#f8d88d",5],["evil","悪弾","#df5a92",3]
 ].map(([id,name,color,shape,part,scale,burst])=>({id,name,color,shape,part:part||coreId,scale:scale||1,burst:burst||"current-fragments"}));
 const launches=[["direct","通常射撃"],["fast","高速射撃"],["scatter","散弾"],["rapid","連射"],["fall","落下"]].map(([id,name])=>({id,name}));
 const impacts=[["stop","通常"],["pierce","貫通"],["burst","炸裂"]].map(([id,name])=>({id,name}));
 const pick=(a,id)=>a.find(x=>x.id===id)||a[0];
 function options(raw={}){
  const material=pick(materials,raw.material),launch=pick(launches,raw.launch),impact=pick(impacts,raw.impact),hit=pick(P.hits,raw.hit),strength=P.strengths.find(s=>s.id===raw.strength)||P.strengths[1];
  let count=Math.max(1,Math.min(4,Math.round(Number(raw.count)||1)));
  if(launch.id==="rapid")count=Math.max(2,count);
  return {material:material.id,launch:launch.id,impact:impact.id,hit:hit.id,strength:strength.id,count};
 }
 function build(raw={}){
  const o=options(raw),m=pick(materials,o.material),l=pick(launches,o.launch),impact=pick(impacts,o.impact),h=pick(P.hits,o.hit),s=pick(P.strengths,o.strength);
  const special=["heavy-impact","piercing-impact"].includes(h.id);
  const extraId=h.id==="none"?null:special?"attackfx-hit-"+h.id:"hit-"+h.id;
  const staged=[...definitions.filter(d=>d.id===coreId?m.part===coreId:o.launch!=="scatter"),...P.definitions.filter(d=>d.id===extraId)];
  return C.withDefinitions(staged,()=>{
   const parts=[],events=[],ms=x=>Math.round(x*1000)/1000;let duration=.2;
   function add(id,start,end,x,y,endX=x,endY=y,rotation=0,scale=1,params={},tint=false){
    const p=C.instance(id,"p"+parts.length,ms(start),ms(end),1);
    Object.assign(p,{x,y,endX,endY,rotation,scale});Object.assign(p.params,params);
    if(tint){p.tint=m.color;p.tintMix=.72;}
    if("powerScale" in p.params)p.params.powerScale=s.power;
    duration=Math.max(duration,p.end);parts.push(p);return p;
   }
   const flight=o.launch==="fast"?.22:o.launch==="rapid"?.33:o.launch==="fall"?.55:.46,interval=o.launch==="rapid"?.115:.18;
   const angles=o.launch==="scatter"?[-14,0,14]:[0];
   for(let i=0;i<o.count;i++){
    const start=i*interval;
    for(const angle of angles){
     const fall=o.launch==="fall",a=angle*Math.PI/180;
     const x=fall?.26:-.68,y=fall?.72:0;
     const cx=fall?.26:.28,cy=fall?-.27:Math.tan(a)*(cx-x);
     const ex=o.impact==="pierce"?(fall?.26:.74):cx,ey=o.impact==="pierce"?(fall?-.73:Math.tan(a)*(ex-x)):cy;
     const ratio=Math.hypot(cx-x,cy-y)/Math.hypot(ex-x,ey-y);
     const travel=flight/ratio,end=start+travel,contact=ms(start+flight),rotation=fall?-90:angle;
     // Per-pellet trajectories; each body stays the same ID and material across all recipes.
     if(o.launch!=="scatter")add(trailId,start,end,x,y,ex,ey,rotation,s.scale,{lengthScale:o.launch==="fast"||o.impact==="pierce"?.38:.18,trailColor:m.color});
     add(m.part,start,end,x,y,ex,ey,rotation,m.scale*s.scale,m.part===coreId?{material:m.shape,materialColor:m.color}:m.part==="electric-corona"?{electricColor:m.color,radius:.32}:{});
     if(o.impact==="burst"){
      const d=C.get(m.burst,1);add(m.burst,contact,contact+d.duration,cx,cy,cx,cy,0,.62*s.scale,m.burst==="current-fragments"?{effectColor:m.color,radius:.48}:m.burst==="electric-sparks"?{electricColor:m.color}:{});
     }
     // Scatter burst: one optional supplemental hit per volley; every pellet retains its own explosion.
     if(extraId&&(o.impact!=="burst"||angle===0)){
      const d=C.get(extraId,1);add(extraId,contact,contact+d.duration,cx,cy,cx,cy,special?rotation:0,.60*s.scale);
     }
     events.push({volley:i+1,angle,start:ms(start),contact,end:ms(end),x:cx,y:cy});
    }
   }
   const c=C.create(ms(duration+.05),"SIDE");c.name=m.name+"・"+l.name+(o.impact==="stop"?"":"・"+impact.name)+"・"+o.count+"回"+(extraId?"＋"+h.name:"");c.parts=parts;
   const compiled=C.compile(c);
   return {id:["shooting-trial",o.material,o.launch,o.impact,o.hit,o.strength,o.count].join("_"),name:c.name,options:o,color:m.color,core:"#ffffff",duration:c.duration,composition:compiled.composition,definitions:C.referencedDefinitions(c),source:compiled.source,events,bodyPart:m.part};
  });
 }
 return {materials,launches,impacts,hits:P.hits,strengths:P.strengths,options,build};
})();
if(typeof module!=="undefined")module.exports=ShootingTrial;
