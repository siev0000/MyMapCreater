(function(root){
"use strict";
const presets={
  "slash": {
    "name": "斬撃",
    "duration": 0.55,
    "freq": 1700,
    "end": 330,
    "noise": 85,
    "attack": 20,
    "decay": 5,
    "resonance": 15,
    "volume": 75
  },
  "impact": {
    "name": "打撃",
    "duration": 0.45,
    "freq": 155,
    "end": 48,
    "noise": 35,
    "attack": 5,
    "decay": 9,
    "resonance": 18,
    "volume": 80
  },
  "explosion": {
    "name": "爆発",
    "duration": 1.8,
    "freq": 125,
    "end": 35,
    "noise": 88,
    "attack": 8,
    "decay": 4,
    "resonance": 12,
    "volume": 80
  },
  "fire": {
    "name": "炎",
    "duration": 1.3,
    "freq": 450,
    "end": 110,
    "noise": 96,
    "attack": 80,
    "decay": 3,
    "resonance": 10,
    "volume": 70
  },
  "ice": {
    "name": "氷結",
    "duration": 1.1,
    "freq": 2400,
    "end": 900,
    "noise": 35,
    "attack": 8,
    "decay": 4,
    "resonance": 70,
    "volume": 70
  },
  "lightning": {
    "name": "雷",
    "duration": 1.2,
    "freq": 680,
    "end": 75,
    "noise": 85,
    "attack": 5,
    "decay": 5,
    "resonance": 30,
    "volume": 75
  },
  "wind": {
    "name": "風",
    "duration": 1.4,
    "freq": 850,
    "end": 270,
    "noise": 98,
    "attack": 180,
    "decay": 2,
    "resonance": 12,
    "volume": 70
  },
  "dark": {
    "name": "闇魔法",
    "duration": 1.7,
    "freq": 85,
    "end": 46,
    "noise": 28,
    "attack": 220,
    "decay": 2,
    "resonance": 60,
    "volume": 70
  },
  "heal": {
    "name": "回復魔法",
    "duration": 1.5,
    "freq": 440,
    "end": 660,
    "noise": 3,
    "attack": 40,
    "decay": 2.8,
    "resonance": 85,
    "volume": 65
  },
  "ui": {
    "name": "決定音",
    "duration": 0.22,
    "freq": 650,
    "end": 1000,
    "noise": 0,
    "attack": 5,
    "decay": 7,
    "resonance": 30,
    "volume": 60
  }
};
const ranges={"duration":[0.1,5],"freq":[20,4000],"end":[20,4000],"noise":[0,100],"attack":[1,500],"decay":[0,12],"resonance":[0,100],"volume":[0,100],"seed":[1,2147483647]};
function validate(input){
 const p=presets[input.type]; if(!p)throw Error("未対応のプリセット");
 const result={type:input.type};
 for(const [k,[lo,hi]] of Object.entries(ranges)){const n=Number(input[k]??p[k]??1);if(!Number.isFinite(n)||n<lo||n>hi)throw Error(k+" の値が範囲外です");result[k]=k==="seed"?Math.round(n):n;}
 return result;
}
function synth(input,rate=44100){
 const p=validate(input),n=Math.round(rate*p.duration),out=new Float32Array(n);
 let seed=p.seed>>>0,low=0,slower=0,phase=0,phase2=0,peak=0;
 const rnd=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/2147483648-1;};
 const tau=2*Math.PI,noise=p.noise/100,res=p.resonance/100,vol=p.volume/100,attack=Math.min(p.attack/1000,p.duration*.8);
 for(let i=0;i<n;i++){
  const t=i/rate,u=i/(n-1),f=p.freq*Math.pow(p.end/p.freq,u);
  phase+=tau*f/rate;phase2+=tau*f*1.503/rate;
  const white=rnd(),a=1-Math.exp(-tau*Math.min(9000,Math.max(80,f*1.9))/rate);
  low+=a*(white-low);slower+=(1-Math.exp(-tau*90/rate))*(white-slower);
  const high=white-low,band=low-slower;
  let tone=Math.sin(phase),ns=band*1.7+high*.15,shape=1;
  switch(p.type){
   case "slash":ns=high*.75+band*1.2;shape=Math.sin(Math.PI*Math.min(1,u))**.65;break;
   case "impact":ns=band*1.3+white*.35;shape=Math.exp(-u*2);break;
   case "explosion":ns=low*1.8+slower*2;shape=.75+.25*Math.sin(95*t+2*Math.sin(14*t));break;
   case "fire":ns=band*1.8+high*.3;shape=.55+.25*Math.sin(t*41)+.2*Math.sin(t*89);ns+=white*(Math.max(0,Math.sin(t*113+Math.sin(t*17)))**14)*.3;break;
   case "ice":tone=.5*Math.sin(phase)+.3*Math.sin(phase*1.71)+.2*Math.sin(phase*2.37);ns=high*.75;shape=.6+.4*Math.abs(Math.cos(t*19));break;
   case "lightning":ns=white*.5+low*1.2;shape=(.25+.75*Math.max(0,Math.cos(t*47+Math.sin(t*19)))**4);break;
   case "wind":ns=band*1.5+high*.25;shape=Math.sin(Math.PI*u)**.8;break;
   case "dark":tone=.6*Math.sin(phase)+.4*Math.sin(phase2+1.8*Math.sin(phase*.22));shape=.8+.2*Math.sin(t*13);break;
   case "heal":tone=.5*Math.sin(phase)+.27*Math.sin(phase2)+.18*Math.sin(phase*2)+.05*Math.sin(phase*3);break;
   case "ui":tone=.85*Math.sin(phase)+.15*Math.sin(phase*2);break;
  }
  const env=Math.min(1,t/attack)*Math.exp(-p.decay*u)*Math.min(1,(p.duration-t)/.018);
  const signal=((1-noise)*tone+noise*ns+res*.28*Math.sin(phase2))*env*shape*vol;
  out[i]=signal;peak=Math.max(peak,Math.abs(signal));
 }
 out[0]=0;out[n-1]=0;
 if(peak>.96)for(let i=0;i<n;i++)out[i]*=.96/peak;
 return out;
}
function wav(samples,rate=44100){
 const buf=new ArrayBuffer(44+samples.length*2),v=new DataView(buf);
 const s=(offset,str)=>{for(let i=0;i<str.length;i++)v.setUint8(offset+i,str.charCodeAt(i));};
 s(0,"RIFF");v.setUint32(4,buf.byteLength-8,true);s(8,"WAVE");s(12,"fmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);s(36,"data");v.setUint32(40,samples.length*2,true);
 for(let i=0;i<samples.length;i++){const x=Math.max(-1,Math.min(1,samples[i]));v.setInt16(44+2*i,Math.round(x*(x<0?32768:32767)),true);}
 return buf;
}
const api={presets,ranges,validate,synth,wav};if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.SoundCreator=api;
})(typeof globalThis!=="undefined"?globalThis:this);
