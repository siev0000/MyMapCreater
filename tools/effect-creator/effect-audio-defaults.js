/* Initial audio suggestions; timings use the compiled physical composition. */
const EffectAudioDefaults=(()=>{
const attackSounds={
 slash:"slash",horizontal:"slash","horizontal-ggst":"slash","horizontal-samurai":"slash-fast",vertical:"slash-heavy",cross:"slash-fast",spin:"slash",
 "brush-vertical":"slash-heavy","brush-diagonal":"slash-fast","brush-reverse":"slash-fast","brush-fast":"slash-fast","brush-combo":"slash-fast",
 "brush-heavy":"slash-heavy","brush-draw":"slash-fast","brush-scoop":"slash-fast","brush-turn":"slash-fast","brush-spin-horizontal":"slash","brush-spin-vertical":"slash","brush-cross":"slash-fast","brush-scissor":"slash-fast","brush-dual":"slash-fast","brush-return":"slash","brush-ranbu":"slash-fast","brush-charge":"slash-heavy",
 "slash-thin":"slash-fast","slash-heavy":"slash-heavy","slash-draw":"slash-fast","slash-combo":"slash-combo","slash-arc":"slash","slash-reverse":"slash","slash-cross-heavy":"slash-heavy","slash-charge":"slash-heavy",
 thrust:"thrust",pierce:"pierce","thrust-quick":"thrust","thrust-heavy":"pierce","thrust-drill":"pierce","thrust-multi":"thrust","thrust-drill-multi":"pierce",
 blunt:"punch",smash:"smash",upper:"punch",shock:"shock","blunt-light":"punch","blunt-heavy":"smash","blunt-recoil":"impact","blunt-solid":"impact","blunt-explode":"explosion","blunt-crater":"smash","blunt-hammer":"smash",
 arrow:"arrow",bullet:"bullet",scatter:"bullet",rapid:"bullet",cannon:"cannon","shot-fast":"bullet","shot-pierce":"bullet","shot-blast":"bullet","shot-laser":"electric",
 knife:"throw",javelin:"throw",stone:"throw",bomb:"throw","throw-axe":"throw","throw-boomerang":"throw","throw-volley":"throw",
 wave:"blade-wave","wave-large":"blade-wave","wave-thin":"blade-wave","wave-double":"blade-wave","wave-wide":"blade-wave",
 claw:"claw",fang:"fang",tail:"thrust","tail-sweep":"slash",charge:"charge",wing:"wing","wing-flap":"wing","claw-heavy":"claw","charge-heavy":"charge",crush:"smash","claw-combo":"claw",
 crack:"ground",ground:"ground",debris:"ground","ground-crater":"ground","ground-spray":"ground","ground-dust":"ground",
 "guard-weapon":"metal","guard-shield":"shield",parry:"parry",deflect:"parry","guard-break":"smash","parry-flash":"parry",counter:"parry","counter-fire":"parry"
};
const hitSounds={flash:"impact",sparks:"metal",ring:"shock",dust:"ground",critical:"slash-heavy","heavy-impact":"smash","piercing-impact":"pierce","spatial-hit":"impact","spatial-smash":"smash","spatial-pierce":"pierce","spatial-pop":"impact","spatial-flare":"impact","spatial-star":"metal","spatial-blunt":"smash","spatial-crush":"smash","spatial-rift":"slash-heavy","spatial-stab":"pierce","spatial-hole":"pierce","spatial-grand":"smash","spatial-layer":"slash-heavy"};
function tracks(record,physical,duration=record?.duration){
 if(!record?.options||!Number.isFinite(duration)||duration<=0)return [];
 const o=record.options,a=physical.attacks.find(x=>x.id===o.attack),s=physical.strengths.find(x=>x.id===o.strength);if(!a||!s)return [];
 const step=a.category==="打撃"?.22:a.category==="射撃"?.14:.18,scale=duration/record.duration,volume=o.strength==="light"?.48:o.strength==="heavy"?.85:.65,out=[];
 const add=(id,start,gain)=>{if(!id)return;start=Math.max(0,start*scale);if(start>=duration)return;out.push({id:"synth:"+id,start,end:duration,volume:gain,rate:o.strength==="light"?1.12:o.strength==="heavy"?.88:1,loop:false})};
 const thrustPlan=physical.thrustRecipePlan?.(o);
 if(thrustPlan){
  for(const p of thrustPlan){
   if(p.sound)add(p.sound,p.start,volume);
   if(p.contact&&o.hit!=="none")add(hitSounds[o.hit],p.contactTime,volume*.72);
  }
  return out.sort((a,b)=>a.start-b.start).slice(0,16);
 }
 const brushPlan=physical.brushRecipePlan?.(o);
 if(brushPlan){
  for(const p of brushPlan.filter(p=>p.contact)){
   add(attackSounds[a.id],p.start,volume);
   if(o.hit!=="none")add(hitSounds[o.hit],p.contactTime,volume*.72);
  }
  return out.sort((a,b)=>a.start-b.start).slice(0,16);
 }
 for(let i=0;i<o.count;i++){
 const begin=i*step,placement=physical.comboPlacement(a,o.count,i,s.scale),ranged=["射撃","投擲","斬撃波"].includes(a.category),contact=a.part==="none"?0:begin+a.duration*(placement?.approach??(ranged?.82:a.category==="打撃"?.48:.55));
 const sound=attackSounds[a.id]||(a.id.startsWith("slime-tentacle-")?"slime":a.id.startsWith("tentacle-")?"tentacle":null);
 if(a.part!=="none")add(sound,a.category==="打撃"||a.category==="防御"?contact:begin,volume);
 if(o.hit!=="none")add(hitSounds[o.hit],contact,volume*.72);
 else if(["bomb","shot-blast"].includes(a.id))add("explosion",contact,volume);
 }
 return out.sort((a,b)=>a.start-b.start).slice(0,16);
}
// Individual fire cues follow fireDetails GLSL phase boundaries; sound choices are provisional.
const fireRecipes={
  "234": [
    [
      "external:v10-sp-flame-thrower",
      0.015,
      0.88,
      0.65,
      1.15,
      0.025,
      0.14
    ],
    [
      "external:v10-fire-fire-loop",
      0.16,
      1,
      0.24,
      1.12,
      0.08,
      0.2,
      0,
      0.2,
      0.35,
      true
    ]
  ],
  "235": [
    [
      "light",
      0.012,
      0.49,
      0.19,
      1.4,
      0.02,
      0.05
    ],
    [
      "fire",
      0.4861111,
      1,
      0.5,
      1.3,
      0.015,
      0.12
    ]
  ],
  "236": [
    [
      "external:v10-sp-flame-thrower",
      0.015,
      0.88,
      0.73,
      1.35,
      0.025,
      0.14
    ],
    [
      "external:v10-fire-fire-loop",
      0.18,
      1,
      0.25,
      1.15,
      0.08,
      0.2,
      0,
      0.2,
      0.35,
      true
    ]
  ],
  "237": [
    [
      "wind",
      0.025,
      0.86,
      0.23,
      1.3,
      0.08,
      0.18
    ],
    [
      "fire",
      0.375,
      0.475,
      0.24,
      1.5,
      0,
      0.035
    ],
    [
      "fire",
      0.43,
      0.53,
      0.3,
      1.75,
      0,
      0.035
    ],
    [
      "fire",
      0.485,
      0.585,
      0.36,
      1.5,
      0,
      0.035
    ],
    [
      "fire",
      0.54,
      0.64,
      0.24,
      1.75,
      0,
      0.035
    ],
    [
      "fire",
      0.595,
      0.695,
      0.3,
      1.5,
      0,
      0.035
    ],
    [
      "fire",
      0.65,
      0.75,
      0.36,
      1.75,
      0,
      0.035
    ],
    [
      "fire",
      0.7050000000000001,
      0.805,
      0.24,
      1.5,
      0,
      0.035
    ],
    [
      "fire",
      0.76,
      0.86,
      0.3,
      1.75,
      0,
      0.035
    ],
    [
      "fire",
      0.815,
      0.9149999999999999,
      0.36,
      1.5,
      0,
      0.035
    ],
    [
      "fire",
      0.87,
      0.97,
      0.24,
      1.75,
      0,
      0.035
    ]
  ],
  "238": [
    [
      "fireball",
      0.08,
      0.55,
      0.65,
      1.12,
      0.02,
      0.075
    ],
    [
      "explosion",
      0.52,
      1,
      0.8,
      1.15,
      0,
      0.1,
      0.18,
      0.12,
      0.32
    ],
    [
      "external:v10-fire-fire-loop",
      0.55,
      1,
      0.25,
      1,
      0.08,
      0.2,
      0,
      0.2,
      0.35,
      true
    ]
  ],
  "239": [
    [
      "wind",
      0.02,
      0.8,
      0.4,
      0.72,
      0.08,
      0.18
    ]
  ],
  "240": [
    [
      "fire",
      0.07,
      0.78,
      0.32,
      1.55,
      0.025,
      0.12
    ],
    [
      "electric",
      0.2,
      0.86,
      0.2,
      1.4,
      0.02,
      0.16
    ]
  ],
  "241": [
    [
      "external:v10-sp-flame-thrower",
      0.015,
      0.7,
      0.48,
      1.1,
      0.025,
      0.14
    ],
    [
      "external:v10-fire-fire-loop",
      0.06,
      1,
      0.42,
      1,
      0.08,
      0.2,
      0,
      0.2,
      0.35,
      true
    ]
  ],
  "242": [
    [
      "magic-charge",
      0,
      0.2,
      0.42,
      0.9,
      0.04,
      0.08
    ],
    [
      "fireball",
      0.2,
      0.59,
      0.65,
      0.92,
      0.03,
      0.08
    ],
    [
      "explosion",
      0.56,
      1,
      0.84,
      0.9,
      0,
      0.1,
      0.18,
      0.12,
      0.32
    ],
    [
      "external:v10-fire-fire-loop",
      0.57,
      1,
      0.42,
      1,
      0.08,
      0.2,
      0,
      0.2,
      0.35,
      true
    ]
  ],
  "243": [
    [
      "external:v10-sp-flame-thrower",
      0.015,
      0.55,
      0.72,
      0.85,
      0.025,
      0.14
    ],
    [
      "external:v10-fire-fire-loop",
      0.08,
      1,
      0.55,
      1,
      0.08,
      0.2,
      0,
      0.2,
      0.35,
      true
    ]
  ],
  "244": [
    [
      "ground",
      0.02,
      0.35,
      0.26,
      1.1,
      0.03,
      0.2
    ],
    [
      "wind",
      0.05,
      1,
      0.36,
      0.7,
      0.08,
      0.18
    ]
  ],
  "245": [
    [
      "electric",
      0.015,
      0.49,
      0.55,
      0.82,
      0.08,
      0.07
    ],
    [
      "magic-shot",
      0.49,
      0.56,
      0.68,
      2.1,
      0,
      0.015
    ],
    [
      "external:v10-elec-deathboom",
      0.55,
      1,
      0.8,
      1,
      0,
      0.14,
      0.12,
      0.11,
      0.28
    ]
  ],
  "246": [
    [
      "magic-charge",
      0,
      0.32,
      0.42,
      0.9,
      0.04,
      0.08
    ],
    [
      "explosion",
      0.32,
      0.8,
      0.88,
      0.92,
      0,
      0.1,
      0.18,
      0.12,
      0.32
    ],
    [
      "explosion",
      0.58,
      1,
      0.57,
      1.3,
      0,
      0.1,
      0.18,
      0.12,
      0.32
    ]
  ],
  "247": [
    [
      "magic-charge",
      0,
      0.31,
      0.42,
      0.9,
      0.04,
      0.08
    ],
    [
      "external:v10-sp-flame-thrower",
      0.32,
      0.91,
      0.85,
      0.85,
      0.025,
      0.14
    ],
    [
      "external:v10-fire-fire-loop",
      0.35,
      1,
      0.38,
      1,
      0.08,
      0.2,
      0,
      0.2,
      0.35,
      true
    ]
  ],
  "248": [
    [
      "magic-charge",
      0,
      0.31,
      0.42,
      0.9,
      0.04,
      0.08
    ],
    [
      "tornado",
      0.23,
      1,
      0.58,
      0.8,
      0.18,
      0.3
    ],
    [
      "external:v10-fire-fire-loop",
      0.27,
      1,
      0.5,
      1,
      0.08,
      0.2,
      0,
      0.2,
      0.35,
      true
    ]
  ],
  "249": [
    [
      "ground",
      0.01,
      0.32,
      0.36,
      0.85,
      0.03,
      0.2
    ],
    [
      "explosion",
      0.19,
      1,
      0.77,
      0.8,
      0,
      0.1,
      0.18,
      0.12,
      0.32
    ],
    [
      "external:v10-fire-fire-loop",
      0.19,
      1,
      0.62,
      1,
      0.08,
      0.2,
      0,
      0.2,
      0.35,
      true
    ]
  ],
  "250": [
    [
      "electric",
      0,
      0.36,
      0.52,
      0.8,
      0.05,
      0.07
    ],
    [
      "magic-shot",
      0.36,
      0.7,
      0.62,
      0.95,
      0.01,
      0.1
    ],
    [
      "electric",
      0.46,
      0.88,
      0.4,
      1.2,
      0.01,
      0.13
    ]
  ],
  "251": [
    [
      "magic-charge",
      0,
      0.32,
      0.42,
      0.9,
      0.04,
      0.08
    ],
    [
      "external:v10-sp-flame-thrower",
      0.13,
      0.88,
      0.65,
      0.8,
      0.025,
      0.14
    ],
    [
      "external:v10-fire-fire-loop",
      0.32,
      1,
      0.55,
      1,
      0.08,
      0.2,
      0,
      0.2,
      0.35,
      true
    ]
  ],
  "252": [
    [
      "magic-charge",
      0.015,
      0.75,
      0.56,
      0.65,
      0.1,
      0.16
    ],
    [
      "external:v10-fire-fire-loop",
      0.08,
      0.81,
      0.48,
      1.25,
      0.08,
      0.2,
      0,
      0.2,
      0.35,
      true
    ],
    [
      "explosion",
      0.75,
      1,
      0.89,
      0.94,
      0,
      0.1,
      0.18,
      0.12,
      0.32
    ]
  ],
  "253": [
    [
      "fireball",
      0.09479166666666668,
      0.30625,
      0.64,
      0.95,
      0.02,
      0.08
    ],
    [
      "magic-charge",
      0.284375,
      0.4484375,
      0.5,
      1.1,
      0.06,
      0.03
    ],
    [
      "explosion",
      0.43750000000000006,
      1,
      0.93,
      0.72,
      0,
      0.1,
      0.18,
      0.12,
      0.32
    ],
    [
      "external:v10-fire-fire-loop",
      0.46666666666666673,
      1,
      0.63,
      0.85,
      0.08,
      0.2,
      0,
      0.2,
      0.35,
      true
    ]
  ],
  "254": [
    [
      "magic-charge",
      0,
      0.23,
      0.42,
      0.9,
      0.04,
      0.08
    ],
    [
      "tornado",
      0.22,
      1,
      0.66,
      0.76,
      0.19,
      0.32
    ],
    [
      "external:v10-fire-fire-loop",
      0.24,
      1,
      0.55,
      1,
      0.08,
      0.2,
      0,
      0.2,
      0.35,
      true
    ]
  ],
  "255": [
    [
      "ground",
      0.03,
      0.33,
      0.4,
      0.85,
      0.03,
      0.2
    ],
    [
      "explosion",
      0.22,
      1,
      0.83,
      0.8,
      0,
      0.1,
      0.18,
      0.12,
      0.32
    ],
    [
      "explosion",
      0.31,
      1,
      0.63,
      0.94,
      0,
      0.1,
      0.18,
      0.12,
      0.32
    ],
    [
      "external:v10-fire-fire-loop",
      0.22,
      1,
      0.65,
      1,
      0.08,
      0.2,
      0,
      0.2,
      0.35,
      true
    ]
  ],
  "256": [
    [
      "magic-charge",
      0,
      0.42,
      0.42,
      0.9,
      0.04,
      0.08
    ],
    [
      "magic-shot",
      0.42,
      0.8,
      0.72,
      0.85,
      0.01,
      0.12
    ],
    [
      "explosion",
      0.53,
      1,
      0.52,
      1.2,
      0,
      0.1,
      0.18,
      0.12,
      0.32
    ]
  ],
  "257": [
    [
      "magic-charge",
      0.015,
      0.75,
      0.52,
      0.65,
      0.1,
      0.16
    ],
    [
      "external:v10-fire-fire-loop",
      0.08,
      0.81,
      0.48,
      1.25,
      0.08,
      0.2,
      0,
      0.2,
      0.35,
      true
    ],
    [
      "fire",
      0.28,
      0.54,
      0.43,
      1.15,
      0,
      0.08
    ],
    [
      "fire",
      0.515,
      0.775,
      0.43,
      1.15,
      0,
      0.08
    ],
    [
      "fire",
      0.75,
      1,
      0.43,
      1.15,
      0,
      0.08
    ],
    [
      "explosion",
      0.75,
      1,
      0.93,
      0.88,
      0,
      0.1,
      0.18,
      0.12,
      0.32
    ]
  ],
  "258": [
    [
      "dark",
      0.01,
      0.42,
      0.55,
      0.9,
      0.04,
      0.08
    ],
    [
      "fireball",
      0.14,
      0.42,
      0.48,
      0.9,
      0.02,
      0.06
    ],
    [
      "curse",
      0.39,
      1,
      0.57,
      0.85,
      0.02,
      0.2
    ],
    [
      "external:v10-fire-fire-loop",
      0.4,
      1,
      0.29,
      0.75,
      0.08,
      0.2,
      0,
      0.2,
      0.35,
      true
    ]
  ],
  "259": [
    [
      "holy",
      0.01,
      0.45,
      0.54,
      1.1,
      0.05,
      0.1
    ],
    [
      "external:v10-sp-flame-thrower",
      0.25,
      0.65,
      0.55,
      0.9,
      0.025,
      0.14
    ],
    [
      "external:v10-fire-fire-loop",
      0.25,
      1,
      0.43,
      1,
      0.08,
      0.2,
      0,
      0.2,
      0.35,
      true
    ]
  ],
  "260": [
    [
      "magic-charge",
      0.02,
      0.3,
      0.6,
      0.7,
      0.07,
      0.06
    ],
    [
      "explosion",
      0.3,
      1,
      0.95,
      0.65,
      0,
      0.1,
      0.18,
      0.12,
      0.32
    ],
    [
      "ground",
      0.3,
      0.8,
      0.5,
      0.7,
      0.03,
      0.2
    ],
    [
      "external:v10-fire-fire-loop",
      0.3,
      1,
      0.68,
      1,
      0.08,
      0.2,
      0,
      0.2,
      0.35,
      true
    ]
  ],
  "261": [
    [
      "magic-charge",
      0,
      0.35,
      0.59,
      0.65,
      0.06,
      0.08
    ],
    [
      "explosion",
      0.35,
      1,
      0.98,
      0.55,
      0,
      0.1,
      0.18,
      0.12,
      0.32
    ],
    [
      "shock",
      0.35,
      0.67,
      0.52,
      0.7,
      0,
      0.13
    ],
    [
      "shock",
      0.43,
      0.81,
      0.38,
      0.65,
      0,
      0.15
    ],
    [
      "external:v10-fire-fire-loop",
      0.42,
      0.9,
      0.35,
      0.8,
      0.08,
      0.2,
      0,
      0.2,
      0.35,
      true
    ]
  ],
  "262": [
    [
      "ground",
      0.02,
      0.53,
      0.45,
      0.85,
      0.03,
      0.2
    ],
    [
      "explosion",
      0.14,
      0.7,
      0.65,
      0.85,
      0,
      0.1,
      0.18,
      0.12,
      0.32
    ],
    [
      "explosion",
      0.25,
      0.8099999999999999,
      0.79,
      0.97,
      0,
      0.1,
      0.18,
      0.12,
      0.32
    ],
    [
      "explosion",
      0.36,
      0.9199999999999999,
      0.65,
      0.85,
      0,
      0.1,
      0.18,
      0.12,
      0.32
    ],
    [
      "explosion",
      0.47000000000000003,
      1,
      0.79,
      0.97,
      0,
      0.1,
      0.18,
      0.12,
      0.32
    ],
    [
      "external:v10-fire-fire-loop",
      0.14,
      1,
      0.6,
      1,
      0.08,
      0.2,
      0,
      0.2,
      0.35,
      true
    ]
  ],
  "263": [
    [
      "magic-charge",
      0,
      0.36,
      0.62,
      0.65,
      0.08,
      0.08
    ],
    [
      "explosion",
      0.36,
      0.8,
      0.86,
      0.78,
      0,
      0.1,
      0.18,
      0.12,
      0.32
    ],
    [
      "explosion",
      0.45999999999999996,
      0.9,
      0.91,
      0.88,
      0,
      0.1,
      0.18,
      0.12,
      0.32
    ],
    [
      "explosion",
      0.56,
      1,
      0.96,
      0.98,
      0,
      0.1,
      0.18,
      0.12,
      0.32
    ],
    [
      "external:v10-fire-fire-loop",
      0.36,
      1,
      0.46,
      1,
      0.08,
      0.2,
      0,
      0.2,
      0.35,
      true
    ]
  ]
};
const fireSustain={
  "239": [
    [
      "wind",
      0,
      1,
      0.22,
      0.7,
      0,
      0,
      0,
      0.2,
      0.35,
      true
    ]
  ],
  "241": [
    [
      "external:v10-fire-fire-loop",
      0,
      1,
      0.36,
      1.04,
      0,
      0,
      0,
      0.2,
      0.35,
      true
    ]
  ],
  "243": [
    [
      "external:v10-fire-fire-loop",
      0,
      1,
      0.48,
      0.95,
      0,
      0,
      0,
      0.2,
      0.35,
      true
    ]
  ],
  "244": [
    [
      "wind",
      0,
      1,
      0.25,
      0.65,
      0,
      0,
      0,
      0.2,
      0.35,
      true
    ]
  ]
};
function fireTracks(r,duration=r?.duration){if(r?.attribute!=="炎"||!Number.isFinite(duration)||duration<=0)return null;const row=Number(r.row),isSustain=r.variant==="sustain"||r.id?.endsWith("-sustain")||r.loop===true,recipe=(isSustain?fireSustain:fireRecipes)[row];if(!recipe)return null;return recipe.map(([id,a,b,volume,rate=1,fadeIn=0,fadeOut=0,echoMix=0,echoDelay=.2,echoFeedback=.35,loop=false])=>({id:id.includes(":")?id:"synth:"+id,start:a*duration,end:b*duration,volume,rate,fadeIn,fadeOut,echoMix,echoDelay,echoFeedback,loop})).sort((a,b)=>a.start-b.start);}

// Ice: individual phase recipes, based on iceDetails GLSL. Timing ratios are provisional listening defaults.
const iceRecipes={
  "265": [
    [
      "wind",
      0.04,
      1,
      0.18,
      0.8,
      0.07,
      0.18,
      0,
      0.12,
      0.3,
      false
    ],
    [
      "external:v11-ice-coldsnap",
      0.12,
      0.85,
      0.38,
      1.15,
      0.06,
      0.15,
      0,
      0.12,
      0.3,
      false
    ]
  ],
  "266": [
    [
      "magic-shot",
      0.05,
      0.61,
      0.36,
      1.5,
      0.01,
      0.07,
      0,
      0.12,
      0.3,
      false
    ],
    [
      "external:v11-ice-ice",
      0.24,
      0.95,
      0.5,
      1.2,
      0.01,
      0.1,
      0,
      0.12,
      0.3,
      false
    ]
  ],
  "267": [
    [
      "external:v11-ice-coldsnap",
      0.02,
      0.8,
      0.55,
      1.2,
      0.025,
      0.12,
      0,
      0.12,
      0.3,
      false
    ],
    [
      "external:glass-light",
      0.42,
      0.96,
      0.18,
      1.5,
      0,
      0.08,
      0,
      0.12,
      0.3,
      false
    ]
  ],
  "268": [
    [
      "external:v11-ice-ice",
      0.05,
      0.85,
      0.45,
      0.85,
      0.05,
      0.14,
      0.12,
      0.12,
      0.3,
      false
    ],
    [
      "light",
      0.35,
      0.96,
      0.22,
      1.3,
      0,
      0.08,
      0,
      0.12,
      0.3,
      false
    ]
  ],
  "269": [
    [
      "external:v11-ice-coldsnap",
      0.06,
      0.9,
      0.42,
      0.8,
      0.09,
      0.18,
      0,
      0.12,
      0.3,
      false
    ],
    [
      "external:glass-light",
      0.5,
      1,
      0.14,
      1.4,
      0,
      0.08,
      0,
      0.12,
      0.3,
      false
    ]
  ],
  "270": [
    [
      "wind",
      0.04,
      0.98,
      0.55,
      1.12,
      0.07,
      0.18,
      0,
      0.12,
      0.3,
      false
    ],
    [
      "ice",
      0.18,
      0.9,
      0.24,
      1.1,
      0.05,
      0.15,
      0,
      0.12,
      0.3,
      false
    ]
  ],
  "271": [
    [
      "magic-shot",
      0.1,
      0.69,
      0.48,
      2,
      0.005,
      0.018,
      0,
      0.12,
      0.3,
      false
    ],
    [
      "ice-shatter",
      0.69,
      1,
      0.69,
      1.8,
      0,
      0.025,
      0,
      0.12,
      0.3,
      false
    ]
  ],
  "272": [
    [
      "wind",
      0.03,
      1,
      0.18,
      0.65,
      0.07,
      0.18,
      0,
      0.12,
      0.3,
      false
    ],
    [
      "light",
      0.3,
      0.75,
      0.12,
      1.3,
      0.06,
      0.16,
      0,
      0.12,
      0.3,
      false
    ]
  ],
  "273": [
    [
      "magic-charge",
      0,
      0.28,
      0.31,
      1.25,
      0.02,
      0.05,
      0,
      0.12,
      0.3,
      false
    ],
    [
      "external:v11-ice-ice",
      0.28,
      0.9,
      0.54,
      1.1,
      0.01,
      0.14,
      0,
      0.12,
      0.3,
      false
    ]
  ],
  "274": [
    [
      "wind",
      0.02,
      0.5,
      0.23,
      0.8,
      0.07,
      0.18,
      0,
      0.12,
      0.3,
      false
    ],
    [
      "external:v11-ice-coldsnap",
      0.2,
      0.82,
      0.62,
      0.8,
      0.025,
      0.12,
      0,
      0.12,
      0.3,
      false
    ],
    [
      "external:glass-light",
      0.5,
      0.96,
      0.42,
      0.85,
      0,
      0.12,
      0,
      0.12,
      0.3,
      false
    ]
  ],
  "275": [
    [
      "magic-charge",
      0.04,
      0.38,
      0.39,
      0.85,
      0.04,
      0.06,
      0,
      0.12,
      0.3,
      false
    ],
    [
      "magic-shot",
      0.38,
      0.69,
      0.49,
      1.6,
      0,
      0.07,
      0,
      0.12,
      0.3,
      false
    ],
    [
      "magic-shot",
      0.418,
      0.74,
      0.32,
      1.8,
      0,
      0.07,
      0,
      0.12,
      0.3,
      false
    ],
    [
      "external:glass-light",
      0.7,
      0.98,
      0.51,
      1.25,
      0,
      0.08,
      0,
      0.12,
      0.3,
      false
    ],
    [
      "ice-shatter",
      0.738,
      1,
      0.36,
      1.5,
      0,
      0.08,
      0,
      0.12,
      0.3,
      false
    ]
  ],
  "276": [
    [
      "light",
      0.05,
      0.65,
      0.21,
      1.3,
      0.06,
      0.12,
      0,
      0.12,
      0.3,
      false
    ],
    [
      "external:v11-ice-ice",
      0.35,
      0.9,
      0.17,
      1.4,
      0.06,
      0.15,
      0,
      0.12,
      0.3,
      false
    ]
  ],
  "277": [
    [
      "wind",
      0.02,
      1,
      0.3,
      0.75,
      0.07,
      0.18,
      0,
      0.12,
      0.3,
      false
    ],
    [
      "external:v11-ice-coldsnap",
      0.25,
      0.85,
      0.25,
      1,
      0.08,
      0.2,
      0,
      0.12,
      0.3,
      false
    ]
  ],
  "278": [
    [
      "wind",
      0.02,
      1,
      0.29,
      0.65,
      0.07,
      0.18,
      0,
      0.12,
      0.3,
      false
    ],
    [
      "ice",
      0.45,
      0.94,
      0.13,
      0.75,
      0.08,
      0.18,
      0,
      0.12,
      0.3,
      false
    ]
  ],
  "279": [
    [
      "wind",
      0.03,
      0.85,
      0.37,
      0.8,
      0.07,
      0.18,
      0,
      0.12,
      0.3,
      false
    ],
    [
      "water",
      0.38,
      0.9,
      0.31,
      1.2,
      0.05,
      0.14,
      0,
      0.12,
      0.3,
      false
    ],
    [
      "external:v11-ice-coldsnap",
      0.48,
      0.96,
      0.65,
      0.9,
      0.03,
      0.14,
      0,
      0.12,
      0.3,
      false
    ],
    [
      "external:glass-light",
      0.7,
      1,
      0.29,
      1.2,
      0,
      0.08,
      0,
      0.12,
      0.3,
      false
    ]
  ],
  "280": [
    [
      "magic-charge",
      0,
      0.29,
      0.46,
      0.9,
      0.04,
      0.08,
      0,
      0.12,
      0.3,
      false
    ],
    [
      "wind",
      0.29,
      1,
      0.65,
      1.15,
      0.07,
      0.18,
      0,
      0.12,
      0.3,
      false
    ],
    [
      "ice",
      0.3,
      0.94,
      0.42,
      1.15,
      0.03,
      0.16,
      0,
      0.12,
      0.3,
      false
    ]
  ],
  "281": [
    [
      "wind",
      0,
      0.34,
      0.3,
      0.8,
      0.07,
      0.18,
      0,
      0.12,
      0.3,
      false
    ],
    [
      "external:v11-ice-coldsnap",
      0.22,
      0.85,
      0.71,
      0.75,
      0.05,
      0.16,
      0,
      0.12,
      0.3,
      false
    ],
    [
      "external:glass-light",
      0.49,
      1,
      0.36,
      1,
      0,
      0.08,
      0,
      0.12,
      0.3,
      false
    ]
  ],
  "282": [
    [
      "wind",
      0.02,
      1,
      0.62,
      0.9,
      0.07,
      0.18,
      0,
      0.12,
      0.3,
      false
    ],
    [
      "ice",
      0.4,
      1,
      0.25,
      0.8,
      0.12,
      0.18,
      0,
      0.12,
      0.3,
      false
    ]
  ],
  "283": [
    [
      "external:v11-ice-ice",
      0.1,
      0.48,
      0.52,
      0.7,
      0.1,
      0.06,
      0,
      0.12,
      0.3,
      false
    ],
    [
      "wind",
      0.48,
      0.68,
      0.6,
      1.3,
      0.07,
      0.18,
      0,
      0.12,
      0.3,
      false
    ],
    [
      "smash",
      0.68,
      1,
      0.8,
      0.7,
      0,
      0.15,
      0.18,
      0.12,
      0.3,
      false
    ],
    [
      "external:glass-medium",
      0.68,
      1,
      0.67,
      0.78,
      0,
      0.13,
      0.12,
      0.12,
      0.3,
      false
    ],
    [
      "external:v11-ice-coldsnap",
      0.72,
      1,
      0.3,
      0.9,
      0,
      0.08,
      0,
      0.12,
      0.3,
      false
    ]
  ],
  "284": [
    [
      "magic-charge",
      0,
      0.35,
      0.49,
      0.8,
      0.05,
      0.08,
      0,
      0.12,
      0.3,
      false
    ],
    [
      "magic-shot",
      0.35,
      0.83,
      0.58,
      0.75,
      0.02,
      0.14,
      0,
      0.12,
      0.3,
      false
    ],
    [
      "external:v11-ice-coldsnap",
      0.45,
      0.96,
      0.65,
      0.8,
      0.03,
      0.14,
      0,
      0.12,
      0.3,
      false
    ],
    [
      "external:glass-light",
      0.46,
      0.96,
      0.32,
      1.15,
      0,
      0.08,
      0,
      0.12,
      0.3,
      false
    ]
  ],
  "285": [
    [
      "ground",
      0,
      0.36,
      0.38,
      0.8,
      0.04,
      0.12,
      0,
      0.12,
      0.3,
      false
    ],
    [
      "smash",
      0.17,
      0.66,
      0.74,
      0.8,
      0,
      0.13,
      0.15,
      0.12,
      0.3,
      false
    ],
    [
      "external:v11-ice-ice",
      0.19,
      0.85,
      0.6,
      0.7,
      0.02,
      0.14,
      0,
      0.12,
      0.3,
      false
    ],
    [
      "external:glass-light",
      0.29,
      0.75,
      0.42,
      1.1,
      0,
      0.08,
      0,
      0.12,
      0.3,
      false
    ]
  ],
  "286": [
    [
      "wind",
      0.02,
      1,
      0.68,
      0.85,
      0.07,
      0.18,
      0,
      0.12,
      0.3,
      false
    ],
    [
      "ice",
      0.35,
      0.95,
      0.27,
      0.9,
      0.08,
      0.2,
      0,
      0.12,
      0.3,
      false
    ]
  ],
  "287": [
    [
      "magic-charge",
      0,
      0.4,
      0.53,
      0.72,
      0.08,
      0.08,
      0,
      0.12,
      0.3,
      false
    ],
    [
      "ground",
      0.4,
      0.96,
      0.75,
      0.65,
      0,
      0.2,
      0.18,
      0.12,
      0.3,
      false
    ],
    [
      "external:glass-medium",
      0.4,
      0.9,
      0.71,
      0.75,
      0,
      0.12,
      0.18,
      0.12,
      0.3,
      false
    ],
    [
      "shock",
      0.502,
      1,
      0.55,
      0.8,
      0,
      0.15,
      0.12,
      0.12,
      0.3,
      false
    ]
  ],
  "288": [
    [
      "dark",
      0,
      0.7,
      0.48,
      0.75,
      0.12,
      0.2,
      0,
      0.12,
      0.3,
      false
    ],
    [
      "wind",
      0.12,
      1,
      0.5,
      0.7,
      0.07,
      0.18,
      0,
      0.12,
      0.3,
      false
    ],
    [
      "external:v11-ice-coldsnap",
      0.18,
      0.86,
      0.47,
      0.65,
      0.08,
      0.2,
      0,
      0.12,
      0.3,
      false
    ]
  ],
  "289": [
    [
      "wind",
      0.02,
      1,
      0.75,
      0.65,
      0.07,
      0.18,
      0,
      0.12,
      0.3,
      false
    ],
    [
      "tornado",
      0.18,
      1,
      0.62,
      0.75,
      0.18,
      0.22,
      0,
      0.12,
      0.3,
      false
    ],
    [
      "ice",
      0.48,
      1,
      0.35,
      0.8,
      0.12,
      0.18,
      0,
      0.12,
      0.3,
      false
    ]
  ]
};
const iceSustain={
  "272": [
    [
      "wind",
      0,
      1,
      0.12,
      0.8,
      0,
      0,
      0,
      0.12,
      0.3,
      true
    ]
  ],
  "276": [
    [
      "ice",
      0,
      1,
      0.12,
      0.8,
      0,
      0,
      0,
      0.12,
      0.3,
      true
    ]
  ],
  "277": [
    [
      "wind",
      0,
      1,
      0.22,
      0.8,
      0,
      0,
      0,
      0.12,
      0.3,
      true
    ]
  ],
  "278": [
    [
      "wind",
      0,
      1,
      0.24,
      0.8,
      0,
      0,
      0,
      0.12,
      0.3,
      true
    ]
  ],
  "282": [
    [
      "wind",
      0,
      1,
      0.46,
      0.8,
      0,
      0,
      0,
      0.12,
      0.3,
      true
    ]
  ],
  "286": [
    [
      "wind",
      0,
      1,
      0.53,
      0.8,
      0,
      0,
      0,
      0.12,
      0.3,
      true
    ]
  ],
  "288": [
    [
      "wind",
      0,
      1,
      0.36,
      0.8,
      0,
      0,
      0,
      0.12,
      0.3,
      true
    ]
  ],
  "289": [
    [
      "tornado",
      0,
      1,
      0.58,
      0.8,
      0,
      0,
      0,
      0.12,
      0.3,
      true
    ]
  ]
};
function iceTracks(r,duration=r?.duration){if(r?.attribute!=="氷"||!Number.isFinite(duration)||duration<=0)return null;const row=Number(r.row),isSustain=r.variant==="sustain"||r.id?.endsWith("-sustain")||r.loop===true,recipe=(isSustain?iceSustain:iceRecipes)[row];if(!recipe)return null;return recipe.map(([id,a,b,volume,rate,fadeIn,fadeOut,echoMix,echoDelay,echoFeedback,loop])=>({id:id.includes(":")?id:"synth:"+id,start:a*duration,end:b*duration,volume,rate,fadeIn,fadeOut,echoMix,echoDelay,echoFeedback,loop})).sort((a,b)=>a.start-b.start);}

// Lightning: external recordings and designed electrical sounds; no retro-labelled assets.
const thunderRecipes={
  "spark": [
    {
      "id": "external:v16-sp-lightning",
      "a": 0.015,
      "b": 0.98,
      "volume": 0.72,
      "rate": 1.15,
      "fadeIn": 0,
      "fadeOut": 0.025,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    }
  ],
  "contact": [
    {
      "id": "external:v16-sp-lightning",
      "a": 0.015,
      "b": 0.9,
      "volume": 0.65,
      "rate": 1.05,
      "fadeIn": 0,
      "fadeOut": 0.04,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:v10-elec-snaploop",
      "a": 0.31,
      "b": 0.9,
      "volume": 0.28,
      "rate": 0.95,
      "fadeIn": 0.002,
      "fadeOut": 0.07,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": true
    }
  ],
  "st-elmo": [
    {
      "id": "external:v10-elec-snaploop",
      "a": 0.02,
      "b": 0.46,
      "volume": 0.11000000000000001,
      "rate": 0.9,
      "fadeIn": 0.035,
      "fadeOut": 0.06,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": true
    },
    {
      "id": "external:v10-elec-snaploop",
      "a": 0.15,
      "b": 1,
      "volume": 0.25200000000000006,
      "rate": 1.1,
      "fadeIn": 0.035,
      "fadeOut": 0.06,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": true
    }
  ],
  "arc": [
    {
      "id": "external:v10-elec-snaploop",
      "a": 0,
      "b": 0.12,
      "volume": 0.132,
      "rate": 0.9,
      "fadeIn": 0.035,
      "fadeOut": 0.06,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": true
    },
    {
      "id": "external:v16-sp-lightning",
      "a": 0.12,
      "b": 0.96,
      "volume": 0.47700000000000004,
      "rate": 1.12,
      "fadeIn": 0.002,
      "fadeOut": 0.035,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:v16-sp-lightning",
      "a": 0.63,
      "b": 1,
      "volume": 0.385,
      "rate": 1.05,
      "fadeIn": 0,
      "fadeOut": 0.045,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    }
  ],
  "spark-shield": [
    {
      "id": "external:v10-elec-snaploop",
      "a": 0,
      "b": 0.38,
      "volume": 0.198,
      "rate": 0.9,
      "fadeIn": 0.035,
      "fadeOut": 0.06,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": true
    },
    {
      "id": "external:v10-elec-shieldloop",
      "a": 0.25,
      "b": 1,
      "volume": 0.44,
      "rate": 1,
      "fadeIn": 0.05,
      "fadeOut": 0.1,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": true
    }
  ],
  "guide": [
    {
      "id": "external:v10-elec-snaploop",
      "a": 0,
      "b": 0.24,
      "volume": 0.1925,
      "rate": 0.9,
      "fadeIn": 0.035,
      "fadeOut": 0.06,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": true
    },
    {
      "id": "external:v16-sp-lightning",
      "a": 0.13,
      "b": 0.48,
      "volume": 0.189,
      "rate": 1.3,
      "fadeIn": 0.002,
      "fadeOut": 0.035,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:v16-sp-lightning",
      "a": 0.48,
      "b": 0.88,
      "volume": 0.513,
      "rate": 1.12,
      "fadeIn": 0.002,
      "fadeOut": 0.035,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:v16-sp-lightning",
      "a": 0.72,
      "b": 1,
      "volume": 0.385,
      "rate": 1.1,
      "fadeIn": 0,
      "fadeOut": 0.045,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    }
  ],
  "thunderbolt": [
    {
      "id": "external:v10-elec-snaploop",
      "a": 0,
      "b": 0.32,
      "volume": 0.21450000000000002,
      "rate": 0.9,
      "fadeIn": 0.035,
      "fadeOut": 0.06,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": true
    },
    {
      "id": "external:v16-sp-lightning",
      "a": 0.32,
      "b": 0.74,
      "volume": 0.5166,
      "rate": 0.92,
      "fadeIn": 0.002,
      "fadeOut": 0.035,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:rd-general-sfx100v2-thunder-01",
      "a": 0.385,
      "b": 1,
      "volume": 0.76,
      "rate": 1.08,
      "fadeIn": 0,
      "fadeOut": 0.18,
      "echoMix": 0.12,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    }
  ],
  "thundercloud": [
    {
      "id": "external:rd-general-sfx100v2-air-02",
      "a": 0,
      "b": 1,
      "volume": 0.25,
      "rate": 0.8,
      "fadeIn": 0.08,
      "fadeOut": 0.2,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:v10-elec-snaploop",
      "a": 0.35,
      "b": 1,
      "volume": 0.342,
      "rate": 0.85,
      "fadeIn": 0.035,
      "fadeOut": 0.06,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": true
    }
  ],
  "net": [
    {
      "id": "external:v10-elec-snaploop",
      "a": 0,
      "b": 0.35,
      "volume": 0.18700000000000003,
      "rate": 0.9,
      "fadeIn": 0.035,
      "fadeOut": 0.06,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": true
    },
    {
      "id": "external:v10-elec-snaploop",
      "a": 0.18,
      "b": 1,
      "volume": 0.387,
      "rate": 1,
      "fadeIn": 0.035,
      "fadeOut": 0.06,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": true
    }
  ],
  "streamer": [
    {
      "id": "external:v10-elec-snaploop",
      "a": 0,
      "b": 0.29,
      "volume": 0.17600000000000002,
      "rate": 0.9,
      "fadeIn": 0.035,
      "fadeOut": 0.06,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": true
    },
    {
      "id": "external:v16-sp-lightning",
      "a": 0.15,
      "b": 0.6,
      "volume": 0.225,
      "rate": 1.3,
      "fadeIn": 0.002,
      "fadeOut": 0.035,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:v16-sp-lightning",
      "a": 0.33,
      "b": 0.8,
      "volume": 0.371,
      "rate": 1.1,
      "fadeIn": 0,
      "fadeOut": 0.045,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:v16-sp-lightning",
      "a": 0.47,
      "b": 0.95,
      "volume": 0.25200000000000006,
      "rate": 1.25,
      "fadeIn": 0.002,
      "fadeOut": 0.035,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    }
  ],
  "spark-burst": [
    {
      "id": "external:v10-elec-snaploop",
      "a": 0,
      "b": 0.4,
      "volume": 0.2805,
      "rate": 0.9,
      "fadeIn": 0.035,
      "fadeOut": 0.06,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": true
    },
    {
      "id": "external:v10-elec-deathboom",
      "a": 0.4,
      "b": 1,
      "volume": 0.78,
      "rate": 1.08,
      "fadeIn": 0,
      "fadeOut": 0.13,
      "echoMix": 0.16,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:v16-sp-lightning",
      "a": 0.42,
      "b": 0.95,
      "volume": 0.35100000000000003,
      "rate": 1.2,
      "fadeIn": 0.002,
      "fadeOut": 0.035,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    }
  ],
  "thunder-rain": [
    {
      "id": "external:rd-general-sfx100v2-air-02",
      "a": 0,
      "b": 1,
      "volume": 0.32,
      "rate": 0.8,
      "fadeIn": 0.08,
      "fadeOut": 0.2,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:rd-water-loop-rain",
      "a": 0.25,
      "b": 1,
      "volume": 0.35,
      "rate": 1,
      "fadeIn": 0.12,
      "fadeOut": 0.18,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": true
    },
    {
      "id": "external:v10-elec-snaploop",
      "a": 0.32,
      "b": 1,
      "volume": 0.279,
      "rate": 0.95,
      "fadeIn": 0.035,
      "fadeOut": 0.06,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": true
    }
  ],
  "blue-jet": [
    {
      "id": "external:v10-elec-snaploop",
      "a": 0,
      "b": 0.3,
      "volume": 0.231,
      "rate": 0.9,
      "fadeIn": 0.035,
      "fadeOut": 0.06,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": true
    },
    {
      "id": "external:v16-sp-lightning",
      "a": 0.3,
      "b": 0.96,
      "volume": 0.549,
      "rate": 1.02,
      "fadeIn": 0.002,
      "fadeOut": 0.035,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:v16-sp-lightning",
      "a": 0.49,
      "b": 0.97,
      "volume": 0.357,
      "rate": 1.12,
      "fadeIn": 0,
      "fadeOut": 0.045,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    }
  ],
  "ball-lightning": [
    {
      "id": "external:v10-elec-snaploop",
      "a": 0.02,
      "b": 0.54,
      "volume": 0.2255,
      "rate": 0.9,
      "fadeIn": 0.035,
      "fadeOut": 0.06,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": true
    },
    {
      "id": "external:v10-elec-snaploop",
      "a": 0.12,
      "b": 0.83,
      "volume": 0.315,
      "rate": 1.05,
      "fadeIn": 0.035,
      "fadeOut": 0.06,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": true
    },
    {
      "id": "external:v10-elec-deathboom",
      "a": 0.54,
      "b": 0.79,
      "volume": 0.38,
      "rate": 1.05,
      "fadeIn": 0,
      "fadeOut": 0.13,
      "echoMix": 0.16,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:v10-elec-deathboom",
      "a": 0.56,
      "b": 0.81,
      "volume": 0.435,
      "rate": 1.12,
      "fadeIn": 0,
      "fadeOut": 0.13,
      "echoMix": 0.16,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:v10-elec-deathboom",
      "a": 0.58,
      "b": 0.83,
      "volume": 0.49,
      "rate": 1.19,
      "fadeIn": 0,
      "fadeOut": 0.13,
      "echoMix": 0.16,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:v10-elec-deathboom",
      "a": 0.6,
      "b": 0.85,
      "volume": 0.38,
      "rate": 1.05,
      "fadeIn": 0,
      "fadeOut": 0.13,
      "echoMix": 0.16,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:v10-elec-deathboom",
      "a": 0.62,
      "b": 0.87,
      "volume": 0.435,
      "rate": 1.12,
      "fadeIn": 0,
      "fadeOut": 0.13,
      "echoMix": 0.16,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:v10-elec-deathboom",
      "a": 0.65,
      "b": 0.9,
      "volume": 0.49,
      "rate": 1.19,
      "fadeIn": 0,
      "fadeOut": 0.13,
      "echoMix": 0.16,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:v10-elec-deathboom",
      "a": 0.68,
      "b": 0.93,
      "volume": 0.38,
      "rate": 1.05,
      "fadeIn": 0,
      "fadeOut": 0.13,
      "echoMix": 0.16,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:v10-elec-deathboom",
      "a": 0.71,
      "b": 0.96,
      "volume": 0.435,
      "rate": 1.12,
      "fadeIn": 0,
      "fadeOut": 0.13,
      "echoMix": 0.16,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    }
  ],
  "thunderstorm": [
    {
      "id": "external:rd-general-sfx100v2-air-02",
      "a": 0,
      "b": 1,
      "volume": 0.5,
      "rate": 0.8,
      "fadeIn": 0.08,
      "fadeOut": 0.2,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:rd-water-loop-rain",
      "a": 0.18,
      "b": 1,
      "volume": 0.37,
      "rate": 1,
      "fadeIn": 0.12,
      "fadeOut": 0.18,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": true
    },
    {
      "id": "external:v10-elec-snaploop",
      "a": 0.24,
      "b": 0.99,
      "volume": 0.27,
      "rate": 0.9,
      "fadeIn": 0.035,
      "fadeOut": 0.06,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": true
    },
    {
      "id": "external:rd-general-sfx100v2-thunder-01",
      "a": 0.24,
      "b": 0.54,
      "volume": 0.35,
      "rate": 1.1,
      "fadeIn": 0,
      "fadeOut": 0.18,
      "echoMix": 0.12,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:rd-general-sfx100v2-thunder-01",
      "a": 0.33,
      "b": 0.63,
      "volume": 0.38999999999999996,
      "rate": 1.06,
      "fadeIn": 0,
      "fadeOut": 0.18,
      "echoMix": 0.12,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:rd-general-sfx100v2-thunder-01",
      "a": 0.42,
      "b": 0.72,
      "volume": 0.43,
      "rate": 1.02,
      "fadeIn": 0,
      "fadeOut": 0.18,
      "echoMix": 0.12,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:rd-general-sfx100v2-thunder-01",
      "a": 0.51,
      "b": 0.81,
      "volume": 0.47,
      "rate": 0.9800000000000001,
      "fadeIn": 0,
      "fadeOut": 0.18,
      "echoMix": 0.12,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:rd-general-sfx100v2-thunder-01",
      "a": 0.6,
      "b": 0.8999999999999999,
      "volume": 0.51,
      "rate": 0.9400000000000001,
      "fadeIn": 0,
      "fadeOut": 0.18,
      "echoMix": 0.12,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:rd-general-sfx100v2-thunder-01",
      "a": 0.69,
      "b": 0.99,
      "volume": 0.55,
      "rate": 0.9000000000000001,
      "fadeIn": 0,
      "fadeOut": 0.18,
      "echoMix": 0.12,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:rd-general-sfx100v2-thunder-01",
      "a": 0.78,
      "b": 1,
      "volume": 0.59,
      "rate": 0.8600000000000001,
      "fadeIn": 0,
      "fadeOut": 0.18,
      "echoMix": 0.12,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:rd-general-sfx100v2-thunder-01",
      "a": 0.87,
      "b": 1,
      "volume": 0.63,
      "rate": 0.8200000000000001,
      "fadeIn": 0,
      "fadeOut": 0.18,
      "echoMix": 0.12,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    }
  ],
  "gigantic-jet": [
    {
      "id": "external:v10-elec-snaploop",
      "a": 0,
      "b": 0.25,
      "volume": 0.275,
      "rate": 0.9,
      "fadeIn": 0.035,
      "fadeOut": 0.06,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": true
    },
    {
      "id": "external:v10-elec-snaploop",
      "a": 0.25,
      "b": 0.95,
      "volume": 0.63,
      "rate": 0.75,
      "fadeIn": 0.035,
      "fadeOut": 0.06,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": true
    },
    {
      "id": "external:v10-elec-deathboom",
      "a": 0.46,
      "b": 1,
      "volume": 0.55,
      "rate": 0.9,
      "fadeIn": 0,
      "fadeOut": 0.13,
      "echoMix": 0.16,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    }
  ],
  "elves": [
    {
      "id": "external:v10-elec-snaploop",
      "a": 0,
      "b": 0.34,
      "volume": 0.22000000000000003,
      "rate": 0.9,
      "fadeIn": 0.035,
      "fadeOut": 0.06,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": true
    },
    {
      "id": "external:v16-sp-lightning",
      "a": 0.34,
      "b": 0.79,
      "volume": 0.33599999999999997,
      "rate": 1.1,
      "fadeIn": 0,
      "fadeOut": 0.045,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:v16-sp-lightning",
      "a": 0.3825,
      "b": 0.8325,
      "volume": 0.294,
      "rate": 1.2000000000000002,
      "fadeIn": 0,
      "fadeOut": 0.045,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:v16-sp-lightning",
      "a": 0.425,
      "b": 0.875,
      "volume": 0.252,
      "rate": 1.3,
      "fadeIn": 0,
      "fadeOut": 0.045,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:v16-sp-lightning",
      "a": 0.34,
      "b": 0.78,
      "volume": 0.261,
      "rate": 1.1,
      "fadeIn": 0.002,
      "fadeOut": 0.035,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    }
  ],
  "positive": [
    {
      "id": "external:v10-elec-snaploop",
      "a": 0,
      "b": 0.31,
      "volume": 0.24750000000000003,
      "rate": 0.9,
      "fadeIn": 0.035,
      "fadeOut": 0.06,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": true
    },
    {
      "id": "external:v16-sp-lightning",
      "a": 0.31,
      "b": 0.69,
      "volume": 0.6068,
      "rate": 0.78,
      "fadeIn": 0.002,
      "fadeOut": 0.035,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:rd-general-sfx100v2-thunder-01",
      "a": 0.4,
      "b": 1,
      "volume": 0.94,
      "rate": 0.84,
      "fadeIn": 0,
      "fadeOut": 0.18,
      "echoMix": 0.12,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    }
  ],
  "side-flash": [
    {
      "id": "external:v10-elec-snaploop",
      "a": 0,
      "b": 0.25,
      "volume": 0.231,
      "rate": 0.9,
      "fadeIn": 0.035,
      "fadeOut": 0.06,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": true
    },
    {
      "id": "external:rd-general-sfx100v2-thunder-01",
      "a": 0.34,
      "b": 1,
      "volume": 0.77,
      "rate": 0.95,
      "fadeIn": 0,
      "fadeOut": 0.18,
      "echoMix": 0.12,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:v10-elec-snaploop",
      "a": 0.35,
      "b": 1,
      "volume": 0.423,
      "rate": 1,
      "fadeIn": 0.035,
      "fadeOut": 0.06,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": true
    },
    {
      "id": "external:v16-sp-lightning",
      "a": 0.52,
      "b": 0.85,
      "volume": 0.24499999999999997,
      "rate": 1.1,
      "fadeIn": 0,
      "fadeOut": 0.045,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:v16-sp-lightning",
      "a": 0.6,
      "b": 0.96,
      "volume": 0.22399999999999998,
      "rate": 1.2,
      "fadeIn": 0,
      "fadeOut": 0.045,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    }
  ],
  "volcanic": [
    {
      "id": "external:rd-general-sfx100v2-air-02",
      "a": 0,
      "b": 1,
      "volume": 0.38,
      "rate": 0.65,
      "fadeIn": 0.08,
      "fadeOut": 0.2,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:v10-elec-snaploop",
      "a": 0.19,
      "b": 0.69,
      "volume": 0.21450000000000002,
      "rate": 0.9,
      "fadeIn": 0.035,
      "fadeOut": 0.06,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": true
    },
    {
      "id": "external:v10-elec-snaploop",
      "a": 0.27,
      "b": 0.95,
      "volume": 0.36000000000000004,
      "rate": 0.85,
      "fadeIn": 0.035,
      "fadeOut": 0.06,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": true
    },
    {
      "id": "external:v10-elec-deathboom",
      "a": 0.69,
      "b": 0.94,
      "volume": 0.42,
      "rate": 1.05,
      "fadeIn": 0,
      "fadeOut": 0.13,
      "echoMix": 0.16,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:v10-elec-deathboom",
      "a": 0.715,
      "b": 0.965,
      "volume": 0.475,
      "rate": 1.12,
      "fadeIn": 0,
      "fadeOut": 0.13,
      "echoMix": 0.16,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:v10-elec-deathboom",
      "a": 0.74,
      "b": 0.99,
      "volume": 0.53,
      "rate": 1.19,
      "fadeIn": 0,
      "fadeOut": 0.13,
      "echoMix": 0.16,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:v10-elec-deathboom",
      "a": 0.765,
      "b": 1,
      "volume": 0.42,
      "rate": 1.05,
      "fadeIn": 0,
      "fadeOut": 0.13,
      "echoMix": 0.16,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:v10-elec-deathboom",
      "a": 0.79,
      "b": 1,
      "volume": 0.475,
      "rate": 1.12,
      "fadeIn": 0,
      "fadeOut": 0.13,
      "echoMix": 0.16,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:v10-elec-deathboom",
      "a": 0.815,
      "b": 1,
      "volume": 0.53,
      "rate": 1.19,
      "fadeIn": 0,
      "fadeOut": 0.13,
      "echoMix": 0.16,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    }
  ],
  "sprite": [
    {
      "id": "external:v10-elec-snaploop",
      "a": 0.04,
      "b": 0.33,
      "volume": 0.17600000000000002,
      "rate": 0.9,
      "fadeIn": 0.035,
      "fadeOut": 0.06,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": true
    },
    {
      "id": "external:v10-elec-snaploop",
      "a": 0.33,
      "b": 0.97,
      "volume": 0.468,
      "rate": 1.2,
      "fadeIn": 0.035,
      "fadeOut": 0.06,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": true
    },
    {
      "id": "external:v16-sp-lightning",
      "a": 0.37,
      "b": 0.73,
      "volume": 0.21,
      "rate": 1.25,
      "fadeIn": 0,
      "fadeOut": 0.045,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:v16-sp-lightning",
      "a": 0.44,
      "b": 0.94,
      "volume": 0.27299999999999996,
      "rate": 0.95,
      "fadeIn": 0,
      "fadeOut": 0.045,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    }
  ],
  "divine": [
    {
      "id": "external:bell",
      "a": 0.02,
      "b": 0.45,
      "volume": 0.28,
      "rate": 0.72,
      "fadeIn": 0.06,
      "fadeOut": 0.18,
      "echoMix": 0.2,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:v10-elec-snaploop",
      "a": 0.08,
      "b": 0.42,
      "volume": 0.33,
      "rate": 0.9,
      "fadeIn": 0.035,
      "fadeOut": 0.06,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": true
    },
    {
      "id": "external:v10-elec-snaploop",
      "a": 0.2,
      "b": 0.93,
      "volume": 0.441,
      "rate": 0.75,
      "fadeIn": 0.035,
      "fadeOut": 0.06,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": true
    },
    {
      "id": "external:rd-general-sfx100v2-thunder-01",
      "a": 0.46960526315789475,
      "b": 1,
      "volume": 0.98,
      "rate": 0.7,
      "fadeIn": 0,
      "fadeOut": 0.18,
      "echoMix": 0.12,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:v10-elec-deathboom",
      "a": 0.49,
      "b": 1,
      "volume": 0.72,
      "rate": 0.75,
      "fadeIn": 0,
      "fadeOut": 0.13,
      "echoMix": 0.16,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    }
  ],
  "many": [
    {
      "id": "external:v10-elec-snaploop",
      "a": 0.015,
      "b": 0.25,
      "volume": 0.23650000000000002,
      "rate": 0.9,
      "fadeIn": 0.035,
      "fadeOut": 0.06,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": true
    },
    {
      "id": "external:rd-general-sfx100v2-thunder-01",
      "a": 0.135,
      "b": 0.425,
      "volume": 0.29,
      "rate": 1.15,
      "fadeIn": 0,
      "fadeOut": 0.18,
      "echoMix": 0.12,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:rd-general-sfx100v2-thunder-01",
      "a": 0.16199999999999998,
      "b": 0.45199999999999996,
      "volume": 0.315,
      "rate": 1.15,
      "fadeIn": 0,
      "fadeOut": 0.18,
      "echoMix": 0.12,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:rd-general-sfx100v2-thunder-01",
      "a": 0.189,
      "b": 0.479,
      "volume": 0.33999999999999997,
      "rate": 1.15,
      "fadeIn": 0,
      "fadeOut": 0.18,
      "echoMix": 0.12,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:rd-general-sfx100v2-thunder-01",
      "a": 0.216,
      "b": 0.506,
      "volume": 0.365,
      "rate": 1.15,
      "fadeIn": 0,
      "fadeOut": 0.18,
      "echoMix": 0.12,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:rd-general-sfx100v2-thunder-01",
      "a": 0.325,
      "b": 0.615,
      "volume": 0.41,
      "rate": 1.02,
      "fadeIn": 0,
      "fadeOut": 0.18,
      "echoMix": 0.12,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:rd-general-sfx100v2-thunder-01",
      "a": 0.352,
      "b": 0.6419999999999999,
      "volume": 0.435,
      "rate": 1.02,
      "fadeIn": 0,
      "fadeOut": 0.18,
      "echoMix": 0.12,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:rd-general-sfx100v2-thunder-01",
      "a": 0.379,
      "b": 0.669,
      "volume": 0.45999999999999996,
      "rate": 1.02,
      "fadeIn": 0,
      "fadeOut": 0.18,
      "echoMix": 0.12,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:rd-general-sfx100v2-thunder-01",
      "a": 0.406,
      "b": 0.696,
      "volume": 0.485,
      "rate": 1.02,
      "fadeIn": 0,
      "fadeOut": 0.18,
      "echoMix": 0.12,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:rd-general-sfx100v2-thunder-01",
      "a": 0.515,
      "b": 0.8049999999999999,
      "volume": 0.53,
      "rate": 0.8899999999999999,
      "fadeIn": 0,
      "fadeOut": 0.18,
      "echoMix": 0.12,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:rd-general-sfx100v2-thunder-01",
      "a": 0.542,
      "b": 0.8320000000000001,
      "volume": 0.555,
      "rate": 0.8899999999999999,
      "fadeIn": 0,
      "fadeOut": 0.18,
      "echoMix": 0.12,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:rd-general-sfx100v2-thunder-01",
      "a": 0.569,
      "b": 0.859,
      "volume": 0.5800000000000001,
      "rate": 0.8899999999999999,
      "fadeIn": 0,
      "fadeOut": 0.18,
      "echoMix": 0.12,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:rd-general-sfx100v2-thunder-01",
      "a": 0.5960000000000001,
      "b": 0.8860000000000001,
      "volume": 0.605,
      "rate": 0.8899999999999999,
      "fadeIn": 0,
      "fadeOut": 0.18,
      "echoMix": 0.12,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    }
  ],
  "supercell": [
    {
      "id": "external:rd-general-sfx100v2-air-02",
      "a": 0,
      "b": 1,
      "volume": 0.56,
      "rate": 0.65,
      "fadeIn": 0.08,
      "fadeOut": 0.2,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:v10-elec-snaploop",
      "a": 0.05,
      "b": 0.42,
      "volume": 0.1705,
      "rate": 0.9,
      "fadeIn": 0.035,
      "fadeOut": 0.06,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": true
    },
    {
      "id": "external:v10-elec-snaploop",
      "a": 0.28,
      "b": 1,
      "volume": 0.45,
      "rate": 0.8,
      "fadeIn": 0.035,
      "fadeOut": 0.06,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": true
    }
  ],
  "chain-ball-lightning": [
    {
      "id": "external:v10-elec-snaploop",
      "a": 0.02,
      "b": 0.54,
      "volume": 0.3135,
      "rate": 0.9,
      "fadeIn": 0.035,
      "fadeOut": 0.06,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": true
    },
    {
      "id": "external:v10-elec-snaploop",
      "a": 0.12,
      "b": 0.96,
      "volume": 0.432,
      "rate": 0.9,
      "fadeIn": 0.035,
      "fadeOut": 0.06,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": true
    },
    {
      "id": "external:v10-elec-deathboom",
      "a": 0.54,
      "b": 0.79,
      "volume": 0.49,
      "rate": 1.05,
      "fadeIn": 0,
      "fadeOut": 0.13,
      "echoMix": 0.16,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:v10-elec-deathboom",
      "a": 0.56,
      "b": 0.81,
      "volume": 0.545,
      "rate": 1.12,
      "fadeIn": 0,
      "fadeOut": 0.13,
      "echoMix": 0.16,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:v10-elec-deathboom",
      "a": 0.58,
      "b": 0.83,
      "volume": 0.6,
      "rate": 1.19,
      "fadeIn": 0,
      "fadeOut": 0.13,
      "echoMix": 0.16,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:v10-elec-deathboom",
      "a": 0.6,
      "b": 0.85,
      "volume": 0.49,
      "rate": 1.05,
      "fadeIn": 0,
      "fadeOut": 0.13,
      "echoMix": 0.16,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:v10-elec-deathboom",
      "a": 0.62,
      "b": 0.87,
      "volume": 0.545,
      "rate": 1.12,
      "fadeIn": 0,
      "fadeOut": 0.13,
      "echoMix": 0.16,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:v10-elec-deathboom",
      "a": 0.64,
      "b": 0.89,
      "volume": 0.6,
      "rate": 1.19,
      "fadeIn": 0,
      "fadeOut": 0.13,
      "echoMix": 0.16,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:v10-elec-deathboom",
      "a": 0.66,
      "b": 0.91,
      "volume": 0.49,
      "rate": 1.05,
      "fadeIn": 0,
      "fadeOut": 0.13,
      "echoMix": 0.16,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:v10-elec-deathboom",
      "a": 0.68,
      "b": 0.93,
      "volume": 0.545,
      "rate": 1.12,
      "fadeIn": 0,
      "fadeOut": 0.13,
      "echoMix": 0.16,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:v16-sp-lightning",
      "a": 0.71,
      "b": 0.97,
      "volume": 0.294,
      "rate": 0.9,
      "fadeIn": 0,
      "fadeOut": 0.045,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    }
  ]
};
const thunderSustain={
  "st-elmo": [
    {
      "id": "external:v10-elec-snaploop",
      "a": 0,
      "b": 1,
      "volume": 0.198,
      "rate": 1.05,
      "fadeIn": 0.035,
      "fadeOut": 0.06,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": true
    }
  ],
  "spark-shield": [
    {
      "id": "external:v10-elec-shieldloop",
      "a": 0,
      "b": 1,
      "volume": 0.34,
      "rate": 1,
      "fadeIn": 0,
      "fadeOut": 0,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": true
    }
  ],
  "thundercloud": [
    {
      "id": "external:rd-general-sfx100v2-air-02",
      "a": 0,
      "b": 1,
      "volume": 0.18,
      "rate": 0.8,
      "fadeIn": 0,
      "fadeOut": 0,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": true
    },
    {
      "id": "external:v10-elec-snaploop",
      "a": 0,
      "b": 1,
      "volume": 0.261,
      "rate": 1.05,
      "fadeIn": 0.035,
      "fadeOut": 0.06,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": true
    }
  ],
  "net": [
    {
      "id": "external:v10-elec-snaploop",
      "a": 0,
      "b": 1,
      "volume": 0.333,
      "rate": 1.05,
      "fadeIn": 0.035,
      "fadeOut": 0.06,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": true
    }
  ],
  "thunder-rain": [
    {
      "id": "external:rd-water-loop-rain",
      "a": 0,
      "b": 1,
      "volume": 0.35,
      "rate": 1,
      "fadeIn": 0,
      "fadeOut": 0,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": true
    },
    {
      "id": "external:v10-elec-snaploop",
      "a": 0,
      "b": 1,
      "volume": 0.162,
      "rate": 1.05,
      "fadeIn": 0.035,
      "fadeOut": 0.06,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": true
    },
    {
      "id": "external:rd-general-sfx100v2-thunder-01",
      "a": 0.07,
      "b": 0.27,
      "volume": 0.29,
      "rate": 1.2,
      "fadeIn": 0,
      "fadeOut": 0.18,
      "echoMix": 0.12,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:rd-general-sfx100v2-thunder-01",
      "a": 0.23,
      "b": 0.43000000000000005,
      "volume": 0.35,
      "rate": 1.08,
      "fadeIn": 0,
      "fadeOut": 0.18,
      "echoMix": 0.12,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:rd-general-sfx100v2-thunder-01",
      "a": 0.39,
      "b": 0.5900000000000001,
      "volume": 0.41,
      "rate": 0.96,
      "fadeIn": 0,
      "fadeOut": 0.18,
      "echoMix": 0.12,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:rd-general-sfx100v2-thunder-01",
      "a": 0.55,
      "b": 0.75,
      "volume": 0.29,
      "rate": 1.2,
      "fadeIn": 0,
      "fadeOut": 0.18,
      "echoMix": 0.12,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:rd-general-sfx100v2-thunder-01",
      "a": 0.71,
      "b": 0.9099999999999999,
      "volume": 0.35,
      "rate": 1.08,
      "fadeIn": 0,
      "fadeOut": 0.18,
      "echoMix": 0.12,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:rd-general-sfx100v2-thunder-01",
      "a": 0.87,
      "b": 1,
      "volume": 0.41,
      "rate": 0.96,
      "fadeIn": 0,
      "fadeOut": 0.18,
      "echoMix": 0.12,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    }
  ],
  "supercell": [
    {
      "id": "external:rd-general-sfx100v2-air-02",
      "a": 0,
      "b": 1,
      "volume": 0.45,
      "rate": 0.7,
      "fadeIn": 0,
      "fadeOut": 0,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": true
    },
    {
      "id": "external:v10-elec-snaploop",
      "a": 0,
      "b": 1,
      "volume": 0.333,
      "rate": 1.05,
      "fadeIn": 0.035,
      "fadeOut": 0.06,
      "echoMix": 0,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": true
    },
    {
      "id": "external:rd-general-sfx100v2-thunder-01",
      "a": 0.08,
      "b": 0.3,
      "volume": 0.32,
      "rate": 0.95,
      "fadeIn": 0,
      "fadeOut": 0.18,
      "echoMix": 0.12,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:rd-general-sfx100v2-thunder-01",
      "a": 0.29,
      "b": 0.51,
      "volume": 0.39,
      "rate": 0.8899999999999999,
      "fadeIn": 0,
      "fadeOut": 0.18,
      "echoMix": 0.12,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:rd-general-sfx100v2-thunder-01",
      "a": 0.47,
      "b": 0.69,
      "volume": 0.46,
      "rate": 0.83,
      "fadeIn": 0,
      "fadeOut": 0.18,
      "echoMix": 0.12,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:rd-general-sfx100v2-thunder-01",
      "a": 0.69,
      "b": 0.9099999999999999,
      "volume": 0.32,
      "rate": 0.95,
      "fadeIn": 0,
      "fadeOut": 0.18,
      "echoMix": 0.12,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    },
    {
      "id": "external:rd-general-sfx100v2-thunder-01",
      "a": 0.84,
      "b": 1,
      "volume": 0.39,
      "rate": 0.8899999999999999,
      "fadeIn": 0,
      "fadeOut": 0.18,
      "echoMix": 0.12,
      "echoDelay": 0.14,
      "echoFeedback": 0.32,
      "loop": false
    }
  ]
};
function thunderTracks(r,duration=r?.duration){if(r?.attribute!=="雷"||!Number.isFinite(duration)||duration<=0||!r.id?.startsWith("thunder-"))return null;const k=r.id.slice(8).replace(/-sustain$/,""),s=r.variant==="sustain"||r.id.endsWith("-sustain")||r.loop===true,recipe=(s?thunderSustain:thunderRecipes)[k];if(!recipe)return null;return recipe.map(({a,b,...t})=>({...t,start:a*duration,end:b*duration})).sort((a,b)=>a.start-b.start);}

// Wind CS448–470: phase-specific external audio. All ratios are initial listening suggestions.
// Convert the original GLSL phase to current time for the 3x flight-retimed effects.
const windRetime={448:[.85,.035,.91],450:[1.35,.06,.92],452:[1.95,.24,.94],453:[2.15,.22,.98],457:[2.9,.24,.78],461:[2.7,.24,.78],462:[2.5,.24,.78],463:[2.8,.26,.99],466:[3,.26,.98],469:[3.8,.30,.99]};
function windPhase(row,q){const v=windRetime[row];if(!v)return q;const [d,a,b]=v;const elapsed=x=>d*(Math.min(x,a)+Math.max(0,Math.min(x,b)-a)/3+Math.max(0,x-b));return elapsed(q)/elapsed(1);}
const windAir1="rd-general-sfx100v2-air-01",windAir2="rd-general-sfx100v2-air-02",windAir3="rd-general-sfx100v2-air-03",windCast="v16-sp-spell-cast",windSpell="v16-sp-wind-spell",windCut1="v10-sp-woosh-1",windCut2="v10-sp-woosh-2",windCut3="v10-sp-woosh-3",windStone="rd-general-sfx100v2-stones-01",windRain="rd-water-loop-rain",windWater="rd-water-loop-water-01",windSplash="rd-water-splash-03";
// [source, original phase start/end, gain, rate, loop, fade-in/out seconds]
const windRecipes={
 448:[[windCut1,.035,.91,.79,1.25,false,.005,.035]],
 449:[[windSpell,.04,.70,.44,.90,false,.04,.12],[windAir2,.12,1,.30,.95,true,.28,.06]],
 450:[[windCut2,.06,.77,.58,1.18,false,.005,.07],[windCut1,.21,.92,.48,1.28,false,.005,.07],[windAir1,.04,.65,.26,1.1,false,.01,.05]],
 451:[[windCut3,.06,.48,.37,1.18,false,.025,.10],[windAir1,.10,1,.23,1.1,true,.2,.06]],
 452:[[windAir1,0,.24,.27,.78,false,.05,.07],[windCut2,.24,.91,.70,.98,false,.01,.08],[windAir3,.28,.94,.42,.95,false,.02,.08]],
 453:[[windAir1,0,.22,.23,.9,false,.04,.06],[windCut1,.22,.67,.50,1.1,false,.005,.05],[windCut2,.30,.75,.44,1.2,false,.005,.05],[windCut3,.38,.83,.47,1.25,false,.005,.05],[windAir2,.56,.98,.38,1.05,false,.02,.07]],
 454:[[windSpell,.05,.78,.42,.9,false,.04,.10],[windAir2,.12,1,.26,1.02,true,.30,.06]],
 455:[[windAir1,.03,.65,.23,.7,true,.3,.14],[windAir2,.35,1,.29,.85,true,.45,.06]],
 456:[[windAir1,0,.29,.31,.9,false,.06,.09],[windAir3,.20,.96,.56,.93,true,.28,.20],[windStone,.29,.91,.25,1.1,false,.04,.18]],
 457:[[windAir1,0,.24,.35,.75,false,.08,.07],[windAir3,.24,.78,.75,.83,false,.01,.08],["boom-2",.61,.99,.64,.85,false,0,.16],[windAir2,.64,.99,.46,.9,false,.02,.09]],
 458:[[windAir1,0,.36,.25,.85,false,.06,.12],[windSpell,.18,.80,.51,1.04,false,.03,.14],[windAir3,.18,1,.38,1.02,true,.24,.18]],
 459:[[windSpell,.06,.62,.38,1.05,false,.035,.12],[windAir1,.10,1,.30,1.02,true,.26,.06],[windAir2,.22,1,.15,1.16,true,.25,.06]],
 460:[[windAir1,.03,.66,.25,.66,true,.35,.15],[windAir3,.35,1,.38,.8,true,.48,.06]],
 461:[[windAir1,0,.24,.29,.88,false,.06,.07],[windAir3,.24,.78,.66,1.05,false,.01,.07],["boom-2",.61,.99,.46,1.08,false,0,.13],[windAir2,.64,.99,.38,1.1,false,.01,.08]],
 462:[[windAir1,0,.24,.21,1.04,false,.04,.05],[windCut3,.24,.78,.65,1.22,false,.005,.06],[windCut2,.61,.96,.40,1.14,false,0,.06],[windAir1,.64,.99,.24,1.25,false,.01,.07]],
 463:[[windAir1,0,.26,.29,.82,false,.05,.09],[windCut2,.26,.69,.48,1,false,.005,.07],[windCut1,.325,.755,.43,1.1,false,.005,.07],[windCut2,.39,.82,.44,1.17,false,.005,.07],[windCut3,.455,.885,.43,1.1,false,.005,.07],[windAir3,.58,.99,.48,.9,false,.01,.09]],
 464:[[windAir1,.02,.40,.32,.78,false,.10,.12],[windAir3,.08,.97,.67,.78,true,.45,.25],[windAir2,.25,.96,.40,.90,true,.35,.25],[windStone,.10,.86,.20,.86,false,.05,.20]],
 465:[[windAir1,0,.46,.28,.83,false,.06,.10],[windAir3,.25,.98,.59,.85,true,.30,.22],[windWater,.25,.95,.40,1.05,true,.32,.20],[windSplash,.38,.93,.40,.95,false,.03,.15]],
 466:[[windAir1,0,.26,.33,.8,false,.06,.07],[windAir3,.26,.98,.79,1.03,false,.01,.07],[windCut2,.26,.72,.37,1.08,false,.005,.06]],
 467:[[windAir2,.08,1,.44,.88,true,.35,.06],[windAir3,.15,1,.39,.92,true,.40,.06],[windStone,.24,1,.23,1.1,true,.30,.06]],
 468:[[windAir1,.02,.46,.35,.70,true,.30,.14],[windAir3,.10,1,.65,.72,true,.48,.06],[windAir2,.18,1,.43,.83,true,.42,.06]],
 469:[[windAir1,0,.30,.42,.68,false,.09,.10],[windAir3,.30,.99,.87,.75,false,.015,.09],[windAir2,.34,.88,.53,.85,false,.02,.09],[windCut2,.30,.72,.44,.86,false,.01,.07]],
 470:[[windAir2,.03,1,.39,.82,true,.45,.06],[windAir3,.35,1,.45,.86,true,.38,.06],[windRain,.35,1,.55,1,true,.40,.06]]
};
const windSustain={
 449:[[windAir2,0,1,.30,.95,true]],451:[[windAir1,0,1,.23,1.1,true]],
 454:[[windAir2,0,1,.26,1.02,true]],455:[[windAir2,0,1,.29,.85,true]],
 459:[[windAir1,0,1,.30,1.02,true],[windAir2,0,1,.15,1.16,true]],
 460:[[windAir3,0,1,.38,.8,true]],467:[[windAir2,0,1,.44,.88,true],[windAir3,0,1,.39,.92,true],[windStone,0,1,.23,1.1,true]],
 468:[[windAir3,0,1,.65,.72,true],[windAir2,0,1,.43,.83,true]],
 470:[[windAir2,0,1,.39,.82,true],[windAir3,0,1,.45,.86,true],[windRain,0,1,.55,1,true]]
};
function windTracks(r,duration=r?.duration){
 if(r?.attribute!=="風"||!Number.isFinite(duration)||duration<=0)return null;
 const trial=r.id?.startsWith("magic-trial-wind-tornado"),row=trial?464:Number(r.row);
 if(!trial&&!/^magic-cs-\d+(?:-sustain)?$/.test(r.id||""))return null;
 const sustain=r.variant==="sustain"||r.id?.endsWith("-sustain")||r.loop===true;
 const recipe=(sustain?windSustain:windRecipes)[row];if(!recipe)return null;
 return recipe.map(([id,a,b,volume,rate,loop,fadeIn=0,fadeOut=0])=>{
 const start=windPhase(row,a)*duration,end=windPhase(row,b)*duration,span=end-start;
 return {id:"external:"+id,start,end,volume,rate,loop,fadeIn:Math.min(fadeIn,span*.35),fadeOut:Math.min(fadeOut,span*.35)};
 }).sort((a,b)=>a.start-b.start);
}

function magicTracks(r,duration=r?.duration){
 if(!r||!Number.isFinite(duration)||duration<=0)return [];
 const fire=fireTracks(r,duration);if(fire!==null)return fire;
 const ice=iceTracks(r,duration);if(ice!==null)return ice;
 const thunder=thunderTracks(r,duration);if(thunder!==null)return thunder;
 const wind=windTracks(r,duration);if(wind!==null)return wind;
 const primary={"炎":"fire","氷":"ice","雷":"electric","風":"wind","水":"water","地":"earth","植物":"plant","重力":"gravity","力場":"force","防御":"magic-barrier","毒":"poison","光":"light","闇":"dark","信仰":"holy","悪":"curse","音":"sonic","言霊":"arcane","魔術":"arcane","回復":"heal"};
 const attr=r.attribute,base=primary[attr]||"arcane",name=r.name||"",id=r.id||"",mode=r.mode||"";
 const sustain=r.variant==="sustain"||r.loop===true,activation=r.variant==="activation",level=Math.max(1,Math.min(7,Number(r.lv)||1)),gain=.48+level*.04,rate=1.12-level*.035,tracks=[];
 const add=(sound,start,volume=gain,loop=false,end=1,speed=rate)=>{if(!sound||start>=end)return;tracks.push({id:sound.includes(":")?sound:"synth:"+sound,start:duration*start,end:duration*end,volume,rate:speed,loop})};
 const charge=(end=.3)=>add("magic-charge",0,gain*.58,false,end);
 const hit=(sound,start=.68)=>add(sound,start,gain*.95);
 const field=attr==="炎"?"external:v10-fire-fire-loop":attr==="雷"?"electric":attr==="風"&&/竜巻|渦/.test(name)?"tornado":base;
 // The bark sustain is a transparent compatibility asset, not a visible or audible effect.
 if(id==="magic-cs-209-sustain")return [];
 if(sustain){add(field,0,gain*.48,true,1,1);return tracks}
 if(/蘇生/.test(name)||mode==="revive"){charge(.32);add("resurrection",.24,gain);return tracks}
 if(/吸収|吸魔|吸命|吸引|ドレイン/.test(name)){add("external:v15-energy-drain",.05,gain,false,1,1);return tracks}
 if(attr==="重力"&&/反転|無重力|反重力/.test(name)){add("external:v15-gravity-inverter",.08,gain,false,1,1);return tracks}
 if(mode==="warp"||/転移|瞬間移動|脱出/.test(name)){charge(.28);add("external:rd-sci-teleport-01",.24,gain,false,1,1);return tracks}
 if(activation){charge(.32);add(mode==="shield"?"magic-barrier":base,.28,gain,false,1);return tracks}
 if(attr==="雷"&&id.startsWith("thunder-")){
  if(/ball-lightning/.test(id)){charge(.35);add("electric",.25,gain*.45,false,.7);for(const q of [.58,.72,.85])hit("thunder",q)}
  else if(/many|storm|supercell/.test(id)){charge(.23);for(const q of [.3,.52,.74])hit("thunder",q)}
  else if(/spark|contact|net|st-elmo/.test(id)){add("electric",.05,gain);if(/spark/.test(id))hit("lightning",.38)}
  else {charge(.25);hit("lightning",.3);hit("external:rd-general-sfx100v2-thunder-01",.43)}
  return tracks
 }
 if(/^(heal|cleanse)$/.test(mode)||attr==="回復"){add("heal",.12,gain);if(level>=4)hit("external:v14-blessing-1",.5);return tracks}
 if(/^(projectile|orb|icicle|stone|slash|whip)$/.test(mode)){charge(.2);add(attr==="炎"?"fireball":attr==="風"?"wind":"magic-shot",.18,gain*.65,false,.72);hit(attr==="氷"?"ice-shatter":attr==="炎"?"explosion":base,.7)}
 else if(/^(fall|eruption|crack|burst|nova|firestorm|downburst)$/.test(mode)){charge(.27);hit(attr==="炎"?"explosion":attr==="氷"?"ice-shatter":base,.36);if(level>=5)hit(attr==="地"?"ground":attr==="炎"?"inferno":base,.66)}
 else if(/^(beam|jet|wave)$/.test(mode)){charge(.2);add(base,.22,gain,false,.86);if(level>=4)hit(attr==="炎"?"explosion":base,.72)}
 else if(/^(collapse|blackhole|distort|lift)$/.test(mode)){add(attr==="重力"?"gravity":base,0,gain*.75,false,.76);if(mode==="collapse"||mode==="blackhole")hit("shock",.72)}
 else if(/^(shield|cage|wall|platform)$/.test(mode)){charge(.24);add("magic-barrier",.2,gain);if(attr!=="防御"&&attr!=="力場")add(base,.35,gain*.45)}
 else if(/^(vortex|rain|fog|swarm|forest)$/.test(mode)){charge(.2);add(attr==="風"?"tornado":field,.18,gain,false,1)}
 else if(/^(vine|growth|roots|tree)$/.test(mode)){add("plant",.1,gain);if(mode==="roots"||mode==="vine")hit("plant",.52)}
 else if(/^(dissolve|flash|contact)$/.test(mode)){add(base,.1,gain);if(mode==="dissolve")add("magic-charge",.02,gain*.3,false,.25)}
 else {charge(.25);add(base,.22,gain)}
 return tracks.sort((a,b)=>a.start-b.start).slice(0,16);
}
const retroIds=new Set(["external:retro-sword-1","external:retro-sword-2","external:retro-shot-1","external:retro-shot-2","external:retro-rapid-1","external:retro-rapid-2","external:retro-beam","external:retro-hit","external:rd-sci-retro-laser-01","external:rd-sci-retro-laser-02"]);
const modernSources={"synth:magic-shot":"external:rd-general-sfx100v2-air-01","synth:wind":"external:rd-general-sfx100v2-air-02","synth:ice-shatter":"external:glass-medium","synth:explosion":"external:boom-2","synth:ground":"external:rd-general-sfx100v2-stones-01","synth:fireball":"external:flame-1","synth:fire":"external:rd-rpg-spell-fire-01","synth:light":"external:bell","synth:water":"external:rd-water-splash-03"};
function modernize(tracks){return tracks.filter(t=>!retroIds.has(t.id)).map(t=>({...t,id:modernSources[t.id]||t.id}));}

/* SpritePilot trial defaults. Preserve existing phase layouts, replace only matching layers. */
function spritePilotTracks(r,tracks,duration){
 if(!r||!Number.isFinite(duration)||duration<=0)return tracks;
 const name=r.name||"",attr=r.attribute||"",mode=r.mode||"",id=r.id||"",sustain=r.variant==="sustain"||r.loop===true||id.endsWith("-sustain");
 if(id.startsWith("utility-pending-")||!tracks.length||windTracks(r,duration)!==null||thunderTracks(r,duration)!==null)return tracks;
 const sp=s=>"external:v16-sp-"+s;
 const add=(s,start,end,volume=.55,loop=false)=>({id:sp(s),start:duration*start,end:duration*end,volume,rate:1,loop,fadeIn:.025,fadeOut:loop?0:.12});
 if(sustain){if(/転移門|ポータル/.test(name))return [add("portal",0,1,.48,true)];return tracks;}
 if(/蘇生/.test(name)||/吸収|吸魔|吸命|吸引|ドレイン/.test(name))return tracks;
 if(/転移門|ポータル/.test(name))return [add("portal",0,1,.48,true)];
 if(mode==="warp"||/転移|瞬間移動/.test(name))return [add("teleport",0,1,.66)];
 if(/召喚/.test(name))return [add("summon",0,1,.65)];
 if(/弱体|衰弱/.test(name))return [add("debuff",0,1,.55)];
 if(/強化/.test(name))return [add("buff",0,1,.55)];
 if(mode==="heal"||attr==="回復")return [add("heal",0,1,.62)];
 if(mode==="shield"||/障壁|魔法盾/.test(name))return [add("magic-shield",0,1,.57),...tracks.filter(t=>t.loop).slice(0,2)];
 if(attr==="炎"&&/火球/.test(name)){const i=tracks.findIndex(t=>/fireball|flame|woosh|whoosh|magic-shot|air-01/.test(t.id));if(i>=0)return tracks.map((t,j)=>j===i?{...t,id:sp("fireball"),loop:false,sourceStart:0,sourceEnd:0}:t);}
 if(attr==="氷"&&/氷柱|凍結|氷震/.test(name)){const i=tracks.findIndex(t=>/ice-shatter|glass|coldsnap/.test(t.id));if(i>=0)return tracks.map((t,j)=>j===i?{...t,id:sp("ice"),loop:false,sourceStart:0,sourceEnd:0}:t);}
 if(attr==="雷"&&/^(thunder-thunderbolt|thunder-positive|thunder-divine)$/.test(id)){const i=tracks.findIndex(t=>/thunder-01/.test(t.id));if(i>=0)return tracks.map((t,j)=>j===i?{...t,id:sp("lightning"),loop:false,sourceStart:0,sourceEnd:0}:t);}
 if(attr==="風"&&/^(projectile|orb|wave|jet|vortex|downburst|burst)$/.test(mode))return tracks.map(t=>/synth:wind|synth:tornado|air-0[123]/.test(t.id)&&!t.loop?{...t,id:sp("wind-spell"),sourceStart:0,sourceEnd:0}:t);
 if(attr==="地"&&/^(eruption|fall|crack|stone|growth|burst)$/.test(mode))return tracks.map(t=>/synth:earth|synth:ground|stones-0[123]/.test(t.id)&&!t.loop?{...t,id:sp("earth-spell"),sourceStart:0,sourceEnd:0}:t);
 if(attr==="毒")return tracks.map(t=>t.id==="synth:poison"&&!t.loop?{...t,id:sp("poison"),sourceStart:0,sourceEnd:0}:t);
 if(attr==="悪"&&/呪/.test(name))return [add("curse",0,1,.55)];
 return tracks.map(t=>t.id==="synth:magic-charge"&&!t.loop?{...t,id:sp("spell-cast"),sourceStart:0,sourceEnd:0,volume:t.volume*.8}:t);
}
return {tracks,magicTracks,fireTracks,iceTracks,thunderTracks,windTracks,windPhase,spritePilotTracks,attackSounds,hitSounds,modernize,retroIds};
})();
if(typeof module!=="undefined")module.exports=EffectAudioDefaults;
