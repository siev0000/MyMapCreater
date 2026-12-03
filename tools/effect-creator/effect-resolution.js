/* Shared header output resolution. One block = 128px. */
const EffectResolution=(()=>{
const MIN=16,MAX=1280,UNIT=128;
function pixels(n){return Math.max(MIN,Math.min(MAX,Math.round(Number(n)||128)));}
function blocks(n){const x=Number(n);if(!Number.isInteger(x)||x<1||x>10)throw Error("解像度は1〜10");return x*UNIT;}
function dimensions(raw){return {width:pixels(raw.width),height:pixels(raw.height)};}
function setup({onChange,getState,save}){
 const w=document.getElementById("headerResolutionWidth"),h=document.getElementById("headerResolutionHeight"),label=document.getElementById("headerResolutionPixels");
 let current=dimensions(getState());
 for(const select of [w,h]){select.replaceChildren();for(let i=1;i<=10;i++)select.add(new Option(String(i),String(i*UNIT)));}
 function sync(next){current=dimensions(next);for(const [el,key] of [[w,"width"],[h,"height"]]){for(const op of [...el.options])if(op.dataset.custom)op.remove();const n=current[key];if(n%UNIT){const op=new Option(n+"px",String(n));op.dataset.custom="1";el.add(op);}el.value=String(n);}label.textContent=current.width+"×"+current.height+"px";}
 function set(next,notify=true){const n=dimensions(next);sync(n);save(n);if(notify)onChange(n);return n;}
 for(const el of [w,h])el.addEventListener("change",()=>set({width:Number(w.value),height:Number(h.value)}));
 sync(current);return {set,sync,lock(b){w.disabled=h.disabled=!!b;},get:()=>({...current})};
}
return {MIN,MAX,UNIT,blocks,pixels,dimensions,setup};
})();
if(typeof module!=="undefined")module.exports=EffectResolution;
