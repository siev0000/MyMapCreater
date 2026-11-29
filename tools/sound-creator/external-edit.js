(function(root){"use strict";
function processPCM(source,rate,options){
 if(!source||source.length<1||!Number.isFinite(rate)||rate<=0)throw Error("音源がありません");
 const {start=0,end=source.length/rate,speed=1,gain=1,fadeIn=0,fadeOut=0,reverse=false}=options;
 if(![start,end,speed,gain,fadeIn,fadeOut].every(Number.isFinite)||start<0||end>source.length/rate+1e-6||end<=start||speed<.25||speed>4||gain<0||gain>4||fadeIn<0||fadeOut<0)throw Error("加工設定が範囲外です");
 const lo=Math.min(source.length-1,Math.round(start*rate)),hi=Math.min(source.length,Math.round(end*rate)),length=hi-lo;
 if(length<1)throw Error("切り出し範囲が短すぎます");
 const n=Math.max(1,Math.round(length/speed));if(n>rate*60)throw Error("加工後の音源は60秒以内にしてください");
 const out=new Float32Array(n);let peak=0,clipped=0;
 for(let i=0;i<n;i++){
 const x=Math.min(length-1,i*speed),pos=reverse?hi-1-x:lo+x,j=Math.floor(pos),f=pos-j;
 let v=(source[j]*(1-f)+source[Math.min(hi-1,j+1)]*f)*gain;
 if(fadeIn>0)v*=Math.min(1,i/(rate*fadeIn));
 if(fadeOut>0)v*=Math.min(1,(n-1-i)/(rate*fadeOut));
 if(Math.abs(v)>1)clipped++;v=Math.max(-1,Math.min(1,v));out[i]=v;peak=Math.max(peak,Math.abs(v));
 }
 return {samples:out,peak,clipped,duration:n/rate};
}
const api={processPCM};if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.ExternalAudioEdit=api;
})(typeof globalThis!=="undefined"?globalThis:this);
