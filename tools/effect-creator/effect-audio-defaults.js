/* Initial audio suggestions; timings use the compiled physical composition. */
const EffectAudioDefaults=(()=>{
const attackSounds={
 slash:"slash",horizontal:"slash",vertical:"slash-heavy",cross:"slash-fast",spin:"slash",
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
const hitSounds={flash:"impact",sparks:"metal",ring:"shock",dust:"ground",critical:"slash-heavy","heavy-impact":"smash","piercing-impact":"pierce"};
function tracks(record,physical,duration=record?.duration){
 if(!record?.options||!Number.isFinite(duration)||duration<=0)return [];
 const o=record.options,a=physical.attacks.find(x=>x.id===o.attack),s=physical.strengths.find(x=>x.id===o.strength);if(!a||!s)return [];
 const step=a.category==="打撃"?.22:a.category==="射撃"?.14:.18,scale=duration/record.duration,volume=o.strength==="light"?.48:o.strength==="heavy"?.85:.65,out=[];
 const add=(id,start,gain)=>{if(!id)return;start=Math.max(0,start*scale);if(start>=duration)return;out.push({id:"synth:"+id,start,end:duration,volume:gain,rate:o.strength==="light"?1.12:o.strength==="heavy"?.88:1,loop:false})};
 for(let i=0;i<o.count;i++){
 const begin=i*step,placement=physical.comboPlacement(a,o.count,i,s.scale),ranged=["射撃","投擲","斬撃波"].includes(a.category),contact=a.part==="none"?0:begin+a.duration*(placement?.approach??(ranged?.82:a.category==="打撃"?.48:.55));
 const sound=attackSounds[a.id]||(a.id.startsWith("slime-tentacle-")?"slime":a.id.startsWith("tentacle-")?"tentacle":null);
 if(a.part!=="none")add(sound,a.category==="打撃"||a.category==="防御"?contact:begin,volume);
 if(o.hit!=="none")add(hitSounds[o.hit],contact,volume*.72);
 else if(["bomb","shot-blast"].includes(a.id))add("explosion",contact,volume);
 }
 return out.sort((a,b)=>a.start-b.start).slice(0,16);
}
function magicTracks(r,duration=r?.duration){
 if(!r||!Number.isFinite(duration)||duration<=0)return [];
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
return {tracks,magicTracks,attackSounds,hitSounds};
})();
if(typeof module!=="undefined")module.exports=EffectAudioDefaults;
