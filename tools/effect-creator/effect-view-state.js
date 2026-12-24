/* Restore navigation and built-in preset IDs, never stale shader code. */
const EffectViewState=(function viewFactory(storage){
 const key="myMapCreater.effect.view.v1",engines=["shader","canvas","pixi","three","quarks","ts","code"],tabs=["magic","layers","output","save"],shapes=["lightning","burst","fire","vortex","ring"];
 const shootingId=id=>typeof id==="string"&&/^shooting-trial_[a-z-]+_(?:direct|fast|scatter|rapid|fall)_(?:stop|pierce|burst)_[a-z-]+_(?:light|normal|heavy)_[1-4](?:_(?:[1-9]|1[0-6])_(?:0[.][0-9]{1,2}|1(?:[.][0-9]{1,2})?)_(?:0(?:[.][0-9]{1,2})?|1))?$/.test(id);
 // Redirect only the last UI selection. Saved compositions keep their original source.
 const retiredThrust=/^physical-v1_(?:thrust|pierce|thrust-(?:quick|heavy|drill|multi|drill-multi)|dash-thrust-(?:flash|spiral))_/;
 function normalize(raw={}){if(!raw||typeof raw!=="object")raw={};const s={engine:engines.includes(raw.engine)?raw.engine:"shader",canvasTab:tabs.includes(raw.canvasTab)?raw.canvasTab:"layers",shaderTab:[...tabs,"physical","utility","audio"].includes(raw.shaderTab)?raw.shaderTab:"layers",samples:{},shaderCategory:["magic","physical","shield","ring","charge","aura","move","teleport","time","summon","status","undead"].includes(raw.shaderCategory)?raw.shaderCategory:raw.shaderTab==="physical"?"physical":"magic",shaderUtility:typeof raw.shaderUtility==="string"&&/^utility-(?:pending-[a-z-]+|(?:move|charge|teleport|time|summon|status|undead)-[a-z-]+-v1|aura-[a-z-]+(?:-rise|-unique)?-v1-(?:back|front)|(?:shield-[a-z-]+-v[123]|ring-wind-v1)-(?:activation|sustain))$/.test(raw.shaderUtility)?raw.shaderUtility:""};for(const k of ["canvasMagic","shaderMagic","canvasLoaded","shaderLoaded","shaderPhysical"])s[k]=typeof raw[k]==="string"&&(k.startsWith("shader")?/^(?:thunder-[a-z-]+|magic-trial-wind-tornado(?:-disks|-helices|-disk-parts|-disk-storm|-legacy-464|-turbulence(?:-dense(?:-lower(?:-hybrid(?:-aligned(?:-upper)?)?)?)?)?)?|magic-trial-(?:solar|lunar|prism)-[a-z-]+(?:-sustain)?|magic-cs-[1-9][0-9]{0,3}(?:-sustain|-art)?|utility-(?:pending-[a-z-]+|(?:move|charge|teleport|time|summon|status|undead)-[a-z-]+-v1|aura-[a-z-]+(?:-rise|-unique)?-v1-(?:back|front)|(?:shield-[a-z-]+-v[123]|ring-wind-v1)-(?:activation|sustain))|physical-v1_[a-z-]+_[a-z-]+_[a-z-]+_[1-4](?:_(?:brush|blade|air|needle|ribbon|wedge|shards|pulse|rebuild-(?:sweep|dual|gather|break)|split-wake|spiral-lunge|profile))?|physical-elemental-v1_[a-z-]+_(?:light|normal|heavy)_[0-4]_[01]_[0-9]|physical-breath-v(?:2[0-9]|1[0-9]|[23456789])_[a-z-]+_(?:spit|breath|wide|line)_[01]_[0-9])$/:/^thunder-[a-z-]+$/).test(raw[k])?raw[k]:"";for(const k of ["shaderLoaded","shaderUtility"])s[k]=s[k].replace(/^utility-pending-undead-(wraith|skull)$/,"utility-undead-$1-v1");if(s.shaderTab==="utility"&&s.shaderCategory==="shield"&&/^utility-shield-(?!wind-)[a-z-]+-v1-/.test(s.shaderUtility))s.shaderCategory="ring";
 for(const k of ["shaderPhysical","shaderLoaded"]){
  s[k]=shootingId(raw[k])?raw[k]:s[k].replace(retiredThrust,"physical-v1_thrust-ii_");
 }
 s.shaderShooting=shootingId(raw.shaderShooting)?raw.shaderShooting:shootingId(s.shaderPhysical)?s.shaderPhysical:shootingId(s.shaderLoaded)?s.shaderLoaded:"";s.shaderScatter=shootingId(raw.shaderScatter)&&raw.shaderScatter.includes("_scatter_")?raw.shaderScatter:s.shaderShooting.includes("_scatter_")?s.shaderShooting:"";if(s.shaderPhysical&&!s.shaderPhysical.startsWith("physical-")&&!shootingId(s.shaderPhysical))s.shaderPhysical="";if(!s.shaderPhysical&&(s.shaderLoaded.startsWith("physical-")||shootingId(s.shaderLoaded)))s.shaderPhysical=s.shaderLoaded;s.previewPause=Number.isFinite(raw.previewPause)&&raw.previewPause>=0&&raw.previewPause<=1?raw.previewPause:null;s.previewMode=raw.previewMode==="battle"?"battle":"edit";s.battleTiming=raw.battleTiming==="game"?"game":"edit";s.previewLoop=typeof raw.previewLoop==="boolean"?raw.previewLoop:true;for(const k of ["width","height"])s[k]=Number.isInteger(raw[k])&&raw[k]>=16&&raw[k]<=1280?raw[k]:128;for(const e of engines)if(shapes.includes(raw.samples?.[e]))s.samples[e]=raw.samples[e];return s}
 let state;try{state=normalize(JSON.parse(storage.getItem(key)||"{}"))}catch{state=normalize()}
 function patch(v){state=normalize({...state,...v});try{storage.setItem(key,JSON.stringify(state))}catch{}return state}
 // null means autoplay. Only explicit transport controls update this preference.
 function rememberPlayback(playing,position,end){
  patch({previewPause:playing?null:Math.max(0,Math.min(1,position/Math.max(end,1e-6)))});
 }
 function pausedFrame(frames){
  return state.previewPause===null?null:Math.round(state.previewPause*Math.max(0,frames-1));
 }
 // Preview loop is a shared UI preference, independent of catalog/runtime loop metadata.
 function bindPreviewLoop(...controls){
  const sync=()=>{for(const el of controls)el.checked=state.previewLoop;};
  for(const el of controls)el.addEventListener("change",()=>{patch({previewLoop:el.checked});sync();});
  sync();
 }
 return {get:()=>state,patch,rememberPlayback,pausedFrame,bindPreviewLoop,sample:(engine,id)=>patch({samples:{...state.samples,[engine]:id}}),normalize};
})((()=>{try{return localStorage}catch{return null}})());
if(typeof module!=='undefined')module.exports=EffectViewState;
