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
return {tracks,attackSounds,hitSounds};
})();
if(typeof module!=="undefined")module.exports=EffectAudioDefaults;
