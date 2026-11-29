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
Object.assign(presets,{
  "slash-fast": {
    "name": "高速一閃",
    "duration": 0.25,
    "freq": 2600,
    "end": 700,
    "noise": 95,
    "attack": 8,
    "decay": 5,
    "resonance": 8,
    "volume": 75
  },
  "slash-heavy": {
    "name": "大斬り",
    "duration": 0.65,
    "freq": 780,
    "end": 125,
    "noise": 83,
    "attack": 35,
    "decay": 3.2,
    "resonance": 22,
    "volume": 85
  },
  "slash-combo": {
    "name": "連続斬り",
    "duration": 0.9,
    "freq": 1900,
    "end": 450,
    "noise": 90,
    "attack": 8,
    "decay": 1.8,
    "resonance": 15,
    "volume": 80
  },
  "thrust": {
    "name": "刺突",
    "duration": 0.32,
    "freq": 2200,
    "end": 320,
    "noise": 78,
    "attack": 5,
    "decay": 6,
    "resonance": 15,
    "volume": 75
  },
  "pierce": {
    "name": "貫通突き",
    "duration": 0.48,
    "freq": 1800,
    "end": 230,
    "noise": 65,
    "attack": 6,
    "decay": 5,
    "resonance": 35,
    "volume": 80
  },
  "punch": {
    "name": "殴打",
    "duration": 0.3,
    "freq": 190,
    "end": 65,
    "noise": 45,
    "attack": 3,
    "decay": 10,
    "resonance": 9,
    "volume": 85
  },
  "smash": {
    "name": "重打・叩きつけ",
    "duration": 0.8,
    "freq": 150,
    "end": 32,
    "noise": 65,
    "attack": 4,
    "decay": 4,
    "resonance": 20,
    "volume": 88
  },
  "shock": {
    "name": "衝撃波",
    "duration": 0.9,
    "freq": 260,
    "end": 48,
    "noise": 65,
    "attack": 25,
    "decay": 3,
    "resonance": 25,
    "volume": 80
  },
  "arrow": {
    "name": "弓矢",
    "duration": 0.55,
    "freq": 2600,
    "end": 700,
    "noise": 82,
    "attack": 3,
    "decay": 4,
    "resonance": 8,
    "volume": 72
  },
  "bullet": {
    "name": "銃撃",
    "duration": 0.42,
    "freq": 1100,
    "end": 90,
    "noise": 93,
    "attack": 1,
    "decay": 7,
    "resonance": 8,
    "volume": 85
  },
  "rapid": {
    "name": "連射",
    "duration": 0.85,
    "freq": 1050,
    "end": 110,
    "noise": 95,
    "attack": 1,
    "decay": 1.5,
    "resonance": 7,
    "volume": 80
  },
  "cannon": {
    "name": "砲撃",
    "duration": 1.6,
    "freq": 180,
    "end": 28,
    "noise": 92,
    "attack": 3,
    "decay": 3,
    "resonance": 16,
    "volume": 85
  },
  "throw": {
    "name": "投擲",
    "duration": 0.6,
    "freq": 1300,
    "end": 270,
    "noise": 88,
    "attack": 40,
    "decay": 2.5,
    "resonance": 8,
    "volume": 72
  },
  "blade-wave": {
    "name": "飛ぶ斬撃",
    "duration": 0.85,
    "freq": 1200,
    "end": 200,
    "noise": 60,
    "attack": 25,
    "decay": 3,
    "resonance": 36,
    "volume": 77
  },
  "claw": {
    "name": "爪撃",
    "duration": 0.4,
    "freq": 2800,
    "end": 400,
    "noise": 94,
    "attack": 8,
    "decay": 4,
    "resonance": 10,
    "volume": 78
  },
  "fang": {
    "name": "噛みつき",
    "duration": 0.35,
    "freq": 550,
    "end": 95,
    "noise": 75,
    "attack": 2,
    "decay": 6,
    "resonance": 10,
    "volume": 78
  },
  "charge": {
    "name": "体当たり",
    "duration": 0.8,
    "freq": 140,
    "end": 58,
    "noise": 60,
    "attack": 35,
    "decay": 2,
    "resonance": 12,
    "volume": 85
  },
  "wing": {
    "name": "羽ばたき",
    "duration": 0.85,
    "freq": 620,
    "end": 160,
    "noise": 98,
    "attack": 50,
    "decay": 1.8,
    "resonance": 4,
    "volume": 75
  },
  "tentacle": {
    "name": "触手攻撃",
    "duration": 0.6,
    "freq": 400,
    "end": 85,
    "noise": 68,
    "attack": 25,
    "decay": 3,
    "resonance": 18,
    "volume": 80
  },
  "slime": {
    "name": "スライム型触手",
    "duration": 0.6,
    "freq": 310,
    "end": 65,
    "noise": 45,
    "attack": 20,
    "decay": 2.8,
    "resonance": 45,
    "volume": 75
  },
  "ground": {
    "name": "地面衝撃",
    "duration": 1.1,
    "freq": 150,
    "end": 30,
    "noise": 85,
    "attack": 5,
    "decay": 3,
    "resonance": 10,
    "volume": 85
  },
  "metal": {
    "name": "武器受け・金属衝突",
    "duration": 0.65,
    "freq": 1550,
    "end": 1000,
    "noise": 18,
    "attack": 2,
    "decay": 4,
    "resonance": 85,
    "volume": 75
  },
  "shield": {
    "name": "盾受け",
    "duration": 0.5,
    "freq": 380,
    "end": 90,
    "noise": 42,
    "attack": 3,
    "decay": 6,
    "resonance": 55,
    "volume": 80
  },
  "parry": {
    "name": "弾き・パリィ",
    "duration": 0.45,
    "freq": 1900,
    "end": 800,
    "noise": 20,
    "attack": 2,
    "decay": 5,
    "resonance": 85,
    "volume": 72
  },
  "magic-charge": {
    "name": "魔力収束",
    "duration": 1.3,
    "freq": 95,
    "end": 950,
    "noise": 18,
    "attack": 100,
    "decay": 0.5,
    "resonance": 70,
    "volume": 72
  },
  "magic-shot": {
    "name": "魔力弾",
    "duration": 0.65,
    "freq": 1150,
    "end": 150,
    "noise": 22,
    "attack": 5,
    "decay": 3,
    "resonance": 45,
    "volume": 75
  },
  "magic-barrier": {
    "name": "魔法障壁",
    "duration": 1.1,
    "freq": 260,
    "end": 500,
    "noise": 15,
    "attack": 50,
    "decay": 2,
    "resonance": 80,
    "volume": 72
  },
  "fireball": {
    "name": "火球・着弾",
    "duration": 1.4,
    "freq": 560,
    "end": 65,
    "noise": 90,
    "attack": 25,
    "decay": 2.5,
    "resonance": 18,
    "volume": 80
  },
  "inferno": {
    "name": "大炎・爆炎",
    "duration": 2.6,
    "freq": 190,
    "end": 45,
    "noise": 95,
    "attack": 110,
    "decay": 2,
    "resonance": 10,
    "volume": 85
  },
  "ice-shatter": {
    "name": "氷破砕",
    "duration": 0.9,
    "freq": 3100,
    "end": 1100,
    "noise": 60,
    "attack": 2,
    "decay": 3,
    "resonance": 65,
    "volume": 72
  },
  "thunder": {
    "name": "落雷",
    "duration": 1.8,
    "freq": 850,
    "end": 38,
    "noise": 92,
    "attack": 2,
    "decay": 3,
    "resonance": 18,
    "volume": 85
  },
  "electric": {
    "name": "放電",
    "duration": 0.9,
    "freq": 920,
    "end": 520,
    "noise": 65,
    "attack": 3,
    "decay": 1.8,
    "resonance": 25,
    "volume": 73
  },
  "tornado": {
    "name": "竜巻",
    "duration": 2.5,
    "freq": 480,
    "end": 110,
    "noise": 98,
    "attack": 220,
    "decay": 1,
    "resonance": 8,
    "volume": 77
  },
  "water": {
    "name": "水流",
    "duration": 1.5,
    "freq": 580,
    "end": 210,
    "noise": 88,
    "attack": 80,
    "decay": 1.8,
    "resonance": 20,
    "volume": 73
  },
  "earth": {
    "name": "岩・地割れ",
    "duration": 1.7,
    "freq": 120,
    "end": 28,
    "noise": 82,
    "attack": 10,
    "decay": 2.8,
    "resonance": 10,
    "volume": 83
  },
  "plant": {
    "name": "植物・蔓",
    "duration": 1.1,
    "freq": 740,
    "end": 180,
    "noise": 70,
    "attack": 65,
    "decay": 2,
    "resonance": 15,
    "volume": 72
  },
  "acid": {
    "name": "酸・溶解",
    "duration": 1.4,
    "freq": 480,
    "end": 105,
    "noise": 72,
    "attack": 35,
    "decay": 2,
    "resonance": 28,
    "volume": 73
  },
  "poison": {
    "name": "毒・瘴気",
    "duration": 1.7,
    "freq": 260,
    "end": 88,
    "noise": 70,
    "attack": 160,
    "decay": 1.4,
    "resonance": 30,
    "volume": 68
  },
  "light": {
    "name": "光・閃光",
    "duration": 1.1,
    "freq": 980,
    "end": 1750,
    "noise": 5,
    "attack": 10,
    "decay": 2.6,
    "resonance": 85,
    "volume": 67
  },
  "holy": {
    "name": "聖光・信仰",
    "duration": 2.2,
    "freq": 330,
    "end": 660,
    "noise": 3,
    "attack": 100,
    "decay": 1.8,
    "resonance": 85,
    "volume": 68
  },
  "curse": {
    "name": "呪い・悪",
    "duration": 1.8,
    "freq": 125,
    "end": 54,
    "noise": 30,
    "attack": 100,
    "decay": 1.7,
    "resonance": 65,
    "volume": 71
  },
  "gravity": {
    "name": "重力・圧縮",
    "duration": 1.8,
    "freq": 180,
    "end": 30,
    "noise": 28,
    "attack": 150,
    "decay": 1,
    "resonance": 65,
    "volume": 77
  },
  "force": {
    "name": "力場・衝圧",
    "duration": 1,
    "freq": 380,
    "end": 95,
    "noise": 35,
    "attack": 15,
    "decay": 2.8,
    "resonance": 45,
    "volume": 78
  },
  "sonic": {
    "name": "音・共振",
    "duration": 1.3,
    "freq": 280,
    "end": 730,
    "noise": 15,
    "attack": 8,
    "decay": 2,
    "resonance": 75,
    "volume": 72
  },
  "arcane": {
    "name": "魔術・言霊",
    "duration": 1.8,
    "freq": 220,
    "end": 880,
    "noise": 10,
    "attack": 110,
    "decay": 1.6,
    "resonance": 70,
    "volume": 68
  },
  "resurrection": {
    "name": "蘇生",
    "duration": 2.8,
    "freq": 220,
    "end": 660,
    "noise": 2,
    "attack": 200,
    "decay": 1,
    "resonance": 90,
    "volume": 65
  }
});
const categories={
  "slash": [
    "物理攻撃",
    "斬撃"
  ],
  "impact": [
    "物理攻撃",
    "打撃"
  ],
  "explosion": [
    "物理攻撃",
    "爆発"
  ],
  "fire": [
    "魔法",
    "炎"
  ],
  "ice": [
    "魔法",
    "氷"
  ],
  "lightning": [
    "魔法",
    "雷"
  ],
  "wind": [
    "魔法",
    "風"
  ],
  "dark": [
    "魔法",
    "闇"
  ],
  "heal": [
    "魔法",
    "回復"
  ],
  "ui": [
    "UI",
    "操作"
  ],
  "slash-fast": [
    "物理攻撃",
    "斬撃"
  ],
  "slash-heavy": [
    "物理攻撃",
    "斬撃"
  ],
  "slash-combo": [
    "物理攻撃",
    "斬撃"
  ],
  "thrust": [
    "物理攻撃",
    "刺突"
  ],
  "pierce": [
    "物理攻撃",
    "刺突"
  ],
  "punch": [
    "物理攻撃",
    "打撃"
  ],
  "smash": [
    "物理攻撃",
    "打撃"
  ],
  "shock": [
    "物理攻撃",
    "打撃"
  ],
  "arrow": [
    "物理攻撃",
    "射撃"
  ],
  "bullet": [
    "物理攻撃",
    "射撃"
  ],
  "rapid": [
    "物理攻撃",
    "射撃"
  ],
  "cannon": [
    "物理攻撃",
    "射撃"
  ],
  "throw": [
    "物理攻撃",
    "投擲"
  ],
  "blade-wave": [
    "物理攻撃",
    "斬撃波"
  ],
  "claw": [
    "物理攻撃",
    "特殊攻撃"
  ],
  "fang": [
    "物理攻撃",
    "特殊攻撃"
  ],
  "charge": [
    "物理攻撃",
    "特殊攻撃"
  ],
  "wing": [
    "物理攻撃",
    "特殊攻撃"
  ],
  "tentacle": [
    "物理攻撃",
    "触手攻撃"
  ],
  "slime": [
    "物理攻撃",
    "触手攻撃"
  ],
  "ground": [
    "物理攻撃",
    "地面攻撃"
  ],
  "metal": [
    "物理攻撃",
    "防御"
  ],
  "shield": [
    "物理攻撃",
    "防御"
  ],
  "parry": [
    "物理攻撃",
    "防御"
  ],
  "magic-charge": [
    "魔法",
    "共通魔法"
  ],
  "magic-shot": [
    "魔法",
    "共通魔法"
  ],
  "magic-barrier": [
    "魔法",
    "共通魔法"
  ],
  "fireball": [
    "魔法",
    "炎"
  ],
  "inferno": [
    "魔法",
    "炎"
  ],
  "ice-shatter": [
    "魔法",
    "氷"
  ],
  "thunder": [
    "魔法",
    "雷"
  ],
  "electric": [
    "魔法",
    "雷"
  ],
  "tornado": [
    "魔法",
    "風"
  ],
  "water": [
    "魔法",
    "水"
  ],
  "earth": [
    "魔法",
    "土・岩"
  ],
  "plant": [
    "魔法",
    "植物"
  ],
  "acid": [
    "魔法",
    "酸"
  ],
  "poison": [
    "魔法",
    "毒"
  ],
  "light": [
    "魔法",
    "光"
  ],
  "holy": [
    "魔法",
    "信仰"
  ],
  "curse": [
    "魔法",
    "悪"
  ],
  "gravity": [
    "魔法",
    "闇"
  ],
  "force": [
    "魔法",
    "力場"
  ],
  "sonic": [
    "魔法",
    "音"
  ],
  "arcane": [
    "魔法",
    "魔術・言霊"
  ],
  "resurrection": [
    "魔法",
    "回復"
  ]
};
function variant(type,t,u,phase,phase2,white,low,slower,high,band){
 const s=Math.sin,exp=Math.exp,max=Math.max,pow=Math.pow,gate=(center,width)=>exp(-pow((u-center)/width,2)),pulse=(rate)=>pow(max(0,Math.cos(t*rate)),8);
 let tone=s(phase),ns=band*1.7+high*.15,shape=1;
 switch(type){
 case "slash-fast":ns=high*1.3+band*.6;shape=gate(.35,.23);break;
 case "slash-heavy":ns=band*1.8+high*.25;shape=.8*gate(.32,.21)+.2*gate(.58,.28);tone=.7*s(phase)+.3*s(phase*.5);break;
 case "slash-combo":ns=high+band;shape=gate(.16,.08)+gate(.44,.08)+gate(.72,.09);break;
 case "thrust":ns=high*.9+band*.8;shape=gate(.2,.14)+.4*gate(.48,.09);break;
 case "pierce":ns=high*.7+band;shape=gate(.18,.12)+.7*gate(.42,.1);tone=.6*s(phase)+.4*s(phase*2.7);break;
 case "punch":ns=low*1.3+white*.25;shape=exp(-u*3);break;
 case "smash":ns=low*2+slower*2;shape=gate(.08,.1)+.7*gate(.22,.21);tone=.7*s(phase)+.3*s(phase*.5);break;
 case "shock":ns=low*1.4+band;shape=gate(.15,.12)+.6*gate(.46,.32);break;
 case "arrow":ns=high*.8+band;shape=.55*gate(.05,.035)+gate(.36,.23);break;
 case "bullet":ns=white*.6+low*1.1;shape=exp(-u*5)+.25*gate(.4,.23);break;
 case "rapid":ns=white*.65+low;shape=gate(.06,.035)+gate(.27,.035)+gate(.48,.035)+gate(.69,.035)+gate(.9,.035);break;
 case "cannon":ns=low*2+slower*2+white*.15;shape=.65+.35*exp(-u*12);tone=.8*s(phase)+.2*s(phase*.5);break;
 case "throw":ns=high*.7+band;shape=gate(.25,.25)+.25*gate(.7,.08);break;
 case "blade-wave":ns=band*1.5+high*.3;shape=gate(.2,.18)+.5*gate(.57,.25);tone=.7*s(phase)+.3*s(phase*2);break;
 case "claw":ns=high*1.2+band*.8;shape=gate(.25,.1)+.7*gate(.48,.13);break;
 case "fang":ns=band*1.5+white*.4;shape=gate(.13,.09)+.7*gate(.32,.12);break;
 case "charge":ns=low*1.8+band;shape=.3*gate(.22,.25)+gate(.64,.12);break;
 case "wing":ns=band*1.7+high*.25;shape=gate(.22,.18)+.8*gate(.65,.2);break;
 case "tentacle":ns=band*1.4+low*.7;tone=s(phase+1.5*s(phase*.13));shape=gate(.2,.2)+.8*gate(.55,.13);break;
 case "slime":ns=low*1.4+band*.6;tone=s(phase+2.8*s(phase*.12));shape=(.5+.5*pulse(33))*gate(.45,.32);break;
 case "ground":ns=low*1.9+slower*2;shape=gate(.09,.12)+.75*gate(.37,.22)+.3*pulse(53);break;
 case "metal":tone=.45*s(phase)+.28*s(phase*1.414)+.18*s(phase*2.37)+.09*s(phase*3.21);ns=high;shape=exp(-u*.8);break;
 case "shield":tone=.6*s(phase)+.4*s(phase*2.41);ns=low*1.2+white*.25;shape=exp(-u*1.8);break;
 case "parry":tone=.45*s(phase)+.35*s(phase*1.618)+.2*s(phase*2.2);ns=high;shape=gate(.09,.16)+.5*gate(.34,.21);break;
 case "magic-charge":tone=.55*s(phase)+.3*s(phase2)+.15*s(phase*2);shape=pow(u,.7)*(.75+.25*s(t*16));break;
 case "magic-shot":tone=s(phase+1.4*s(phase*.7));ns=band;shape=gate(.15,.18)+.4*gate(.65,.1);break;
 case "magic-barrier":tone=.55*s(phase)+.3*s(phase*1.414)+.15*s(phase*2);shape=gate(.15,.15)+.5*gate(.6,.37);break;
 case "fireball":ns=band*1.5+low*.8;shape=.5*gate(.22,.2)+gate(.58,.14)+.4*gate(.8,.2);break;
 case "inferno":ns=low*1.4+band*1.2+white*.2*pulse(83);shape=(.7+.3*s(t*43))*gate(.38,.4);break;
 case "ice-shatter":tone=.5*s(phase)+.3*s(phase*1.71)+.2*s(phase*2.37);ns=high;shape=gate(.06,.07)+.7*gate(.23,.07)+.5*gate(.41,.09)+.25*gate(.61,.1);break;
 case "thunder":ns=low*1.8+slower*1.6+white*.35;shape=.8*gate(.05,.08)+.65*gate(.23,.12)+.4*gate(.5,.32);break;
 case "electric":ns=white*.7+band;shape=.15+.85*pulse(58+13*s(t*9));tone=s(phase+1.1*s(phase*2));break;
 case "tornado":ns=band*1.7+low*.4;shape=gate(.52,.45)*(.7+.3*s(t*21));break;
 case "water":ns=band*1.3+high*.4;tone=s(phase+2*s(phase*.22));shape=(.7+.3*s(t*32+2*s(t*9)))*gate(.42,.36);break;
 case "earth":ns=low*1.8+slower*1.7;shape=gate(.11,.13)+.7*gate(.39,.2)+.4*gate(.67,.22);break;
 case "plant":ns=band*1.3+high*.3;shape=(.25+.75*pulse(28))*gate(.43,.38);break;
 case "acid":ns=band*1.3+high*.6*pulse(81);tone=s(phase+2.5*s(phase*.18));shape=.55+.45*pulse(39);break;
 case "poison":ns=band*1.5+low*.4;tone=s(phase+1.7*s(phase*.15));shape=gate(.48,.43)*(.7+.3*s(t*12));break;
 case "light":tone=.5*s(phase)+.3*s(phase*1.5)+.2*s(phase*2.5);shape=gate(.16,.18)+.4*gate(.49,.27);break;
 case "holy":tone=.4*s(phase)+.25*s(phase*1.25)+.22*s(phase*1.5)+.13*s(phase*2);shape=gate(.43,.42);break;
 case "curse":tone=.5*s(phase)+.3*s(phase*1.06)+.2*s(phase*1.414);shape=gate(.45,.42)*(.75+.25*s(t*17));break;
 case "gravity":tone=.75*s(phase)+.25*s(phase*.5);ns=low*1.4+slower;shape=gate(.53,.25)+.45*gate(.82,.1);break;
 case "force":tone=s(phase+1.2*s(phase*.5));ns=band*1.4;shape=gate(.25,.2)+.5*gate(.58,.16);break;
 case "sonic":tone=.6*s(phase)+.4*s(phase*1.01);shape=.65+.35*s(t*16);break;
 case "arcane":tone=.5*s(phase)+.28*s(phase*1.5)+.22*s(phase*2.1);shape=gate(.28,.2)+.65*gate(.72,.2);break;
 case "resurrection":tone=.45*s(phase)+.25*s(phase*1.25)+.2*s(phase*1.5)+.1*s(phase*2);shape=gate(.55,.4);break;
 }
 return {tone,ns,shape};
}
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
   default:({tone,ns,shape}=variant(p.type,t,u,phase,phase2,white,low,slower,high,band));break;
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
const api={presets,categories,ranges,validate,synth,wav};if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.SoundCreator=api;
})(typeof globalThis!=="undefined"?globalThis:this);
