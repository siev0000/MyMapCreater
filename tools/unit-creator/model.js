"use strict";
const UnitModel=(function unitModel(){
  const motions=["idle","move","attack","special","guard","magic","hit","death"];
  const families=["slime","plant","spirit","golem"];
  const defaultColors=Object.freeze({slime:"#258fda",plant:"#718b36",spirit:"#ff7623",golem:"#777b80"});
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  function family(name){return /^粘体/.test(name)?"slime":/^(トレント|植物・水系)/.test(name)?"plant":/^エレメンタル/.test(name)?"spirit":/^ゴーレム/.test(name)?"golem":"generic";}
  const references=Object.freeze({
    slime:{file:"粘体_ユニット集1.webp",slot:1},plant:{file:"トレント_ユニット集.webp",slot:1},
    spirit:{file:"エレメンタル_ユニット集1.webp",slot:3},golem:{file:"ゴーレム_ユニット集.webp",slot:3}
  });
  function referenceFor(f,entries){
    const preferred=references[f];
    if(!preferred)return null;
    if(entries.some(x=>x.file===preferred.file))return {...preferred};
    const fallback=entries.find(x=>family(x.file)===f);
    return fallback?{file:fallback.file,slot:1}:null;
  }
  function crop(w,h,cols,rows,index){
    if(![w,h,cols,rows,index].every(Number.isInteger)||cols<1||rows<1||cols>16||rows>16||w<cols||h<rows||index<0||index>=cols*rows)throw Error("分割設定が不正です");
    const x=index%cols,y=Math.floor(index/cols),left=Math.floor(x*w/cols),top=Math.floor(y*h/rows);
    return {x:left,y:top,w:Math.floor((x+1)*w/cols)-left,h:Math.floor((y+1)*h/rows)-top};
  }
  function bounds(data,w,h){
    let x0=w,y0=h,x1=-1,y1=-1;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(data[(y*w+x)*4+3]>0){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}
    return x1<0?null:{x:x0,y:y0,w:x1-x0+1,h:y1-y0+1};
  }
  function pose(m,f,t,intensity){
    if(!motions.includes(m)||!families.includes(f))throw Error("モーション設定が不正です");
    const q=clamp(t,0,1),a=clamp(intensity,0,1.5),s=Math.sin(2*Math.PI*q),pulse=Math.sin(Math.PI*q),strike=Math.pow(pulse,4);
    let x=0,y=0,sx=1,sy=1,angle=0,warp=0,reach=0,glow=0,alpha=1;
    const soft=f==="slime",air=f==="spirit";
    if(m==="idle"){sx+=a*s*(soft?.08:.018);sy-=a*s*(soft?.1:.02);warp=a*s*(soft?.08:air?.09:.035);if(air)y=-.025*a*(1-Math.cos(q*2*Math.PI));}
    if(m==="move"){x=.035*a*s;y=-.075*a*Math.abs(s);sx+=a*Math.abs(s)*(soft?-.1:.01);sy+=a*Math.abs(s)*(soft?.16:.015);angle=.09*a*s;warp=.045*a*s;}
    if(m==="attack"){x=a*(.13*strike-.025*pulse*(1-strike));sx+=a*strike*(soft?.23:.04);sy-=a*strike*(soft?.18:.02);angle=-.15*a*strike;warp=.06*a*strike;}
    if(m==="special"){reach=a*Math.pow(pulse,1.5);sx+=a*pulse*(soft?.1:.025);warp=.08*a*s*pulse;angle=-.05*a*pulse;glow=air?.8*reach:0;}
    if(m==="guard"){sx+=a*pulse*(soft?.18:.04);sy-=a*pulse*(soft?.25:.1);angle=.04*a*pulse;}
    if(m==="magic"){glow=a*pulse;warp=.045*a*s*pulse;y=air?-.045*a*pulse:0;}
    if(m==="hit"){x=-.045*a*pulse;angle=.14*a*pulse;sy-=a*pulse*(soft?.18:.04);sx+=a*pulse*(soft?.16:.02);glow=.25*a*pulse;}
    if(m==="death"){alpha=1-q;sy=1-.72*q;sx=1+(soft?.35:.1)*q;angle=(soft?0:.32)*a*q;warp=.08*a*q;}
    if(f==="golem"){
      // Rigid rocks: move joints in GLSL, never stretch the whole body.
      sx=1;sy=1;warp=0;
      if(m==="idle"){x=0;y=0;angle=0;}
      if(m==="move"){x*=.4;y*=.32;angle*=.4;}
      if(m==="attack"){x*=.48;angle*=.65;}
      if(m==="special"){x=.035*a*strike;reach=0;angle=-.08*a*pulse;}
      if(m==="guard"){y=.012*a*pulse;angle=.045*a*pulse;}
      if(m==="death"){angle=.5*a*q;y=.12*q;}
    }
    return {x,y,sx,sy,angle,warp,reach,glow,alpha};
  }
  function settings(raw){
    const n=(key,min,max,def,integer=false)=>{const v=raw[key];if(v===""||v==null)return def;const x=Number(v);if(!Number.isFinite(x)||x<min||x>max||(integer&&!Number.isInteger(x)))throw Error(key+" の設定範囲を確認してください");return x;};
    const motion=raw.motion??"idle",family=raw.family??"slime";if(!motions.includes(motion)||!families.includes(family))throw Error("不明なモーションまたは系統");
    const color=raw.color??defaultColors[family];if(!/^#[0-9a-f]{6}$/i.test(color))throw Error("色が不正です");
    const size=n("size",64,512,256,true),duration=n("duration",.2,5,1.2),fps=n("fps",1,30,12,true),columns=n("columns",0,32,8,true);
    return {motion,family,color,size,width:size,height:size,duration,fps,columns,intensity:n("intensity",0,1.5,1),scale:n("scale",.35,1.3,.85),flip:!!raw.flip,trim:raw.trim!==false};
  }
  return {motions,families,defaultColors,family,referenceFor,crop,bounds,pose,settings};
})();
if(typeof module!=="undefined")module.exports=UnitModel;
