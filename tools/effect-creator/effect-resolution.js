/* Shared header output resolution. One block = 128px. */
const EffectResolution=(()=>{
const MIN=16,MAX=1280,UNIT=128;
function pixels(n){return Math.max(MIN,Math.min(MAX,Math.round(Number(n)||128)));}
function blocks(n){const x=Number(n);if(!Number.isInteger(x)||x<1||x>10)throw Error("解像度は1〜10");return x*UNIT;}
function dimensions(raw){return {width:pixels(raw.width),height:pixels(raw.height)};}
function square(n){const size=blocks(n);return {width:size,height:size};}
function setup({onChange,getState,save}){
 const select=document.getElementById("headerResolutionSize"),label=document.getElementById("headerResolutionPixels");
 let current=dimensions(getState());
 select.replaceChildren();
 for(let i=1;i<=10;i++)select.add(new Option(String(i),String(i)));
 function sync(next){
  current=dimensions(next);
  for(const op of [...select.options])if(op.dataset.custom)op.remove();
  const standard=current.width===current.height&&current.width%UNIT===0;
  if(!standard){const op=new Option("任意","custom");op.dataset.custom="1";op.disabled=true;select.add(op);}
  select.value=standard?String(current.width/UNIT):"custom";
  label.textContent=current.width+"×"+current.height+"px";
 }
 function set(next,notify=true){const n=dimensions(next);sync(n);save(n);if(notify)onChange(n);return n;}
 select.addEventListener("change",()=>{if(select.value!=="custom")set(square(select.value));});
 sync(current);return {set,sync,lock(b){select.disabled=!!b;},get:()=>({...current})};
}
return {MIN,MAX,UNIT,blocks,pixels,dimensions,square,setup};
})();
if(typeof module!=="undefined")module.exports=EffectResolution;
