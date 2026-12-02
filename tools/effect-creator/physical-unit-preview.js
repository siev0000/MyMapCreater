/* Physical reference silhouette: preview only. Never draw into the renderer/export canvas. */
const PhysicalUnitPreview=(()=>{
 const clamp=(v,lo,hi,def)=>{const n=Number(v);return Number.isFinite(n)?Math.max(lo,Math.min(hi,n)):def;};
 function isPhysical(p){return p?.engine==="shader"&&/^physical-v1_/.test(p.shaderPresetId||"")&&!!PhysicalCatalog.fromId(p.shaderPresetId);}
 function layout(w,h,unitPercent=100,powerPercent=100){
  const unit=clamp(unitPercent,50,150,100)/100,power=clamp(powerPercent,50,150,100)/100;
  return {cx:w/2,cy:h/2,height:Math.min(w,h)*.5*unit,effectScale:unit*power};
 }
 function silhouette(g,x,y,h){
  g.save();g.translate(x,y);g.scale(h/100,h/100);
  // Right-facing combat-ready human, 100 units high, center fixed.
  g.fillStyle="#536477";g.strokeStyle="#536477";g.lineJoin="round";g.lineCap="round";
  g.beginPath();g.ellipse(4,-39,9,11,.12,0,Math.PI*2);g.fill();
  g.beginPath();g.moveTo(-11,-27);g.lineTo(8,-28);g.lineTo(14,-5);g.lineTo(7,13);g.lineTo(-11,13);g.lineTo(-16,-9);g.closePath();g.fill();
  g.lineWidth=12;g.beginPath();g.moveTo(-8,8);g.lineTo(-17,29);g.lineTo(-20,44);g.moveTo(5,8);g.lineTo(13,27);g.lineTo(21,44);g.stroke();
  g.lineWidth=10;g.beginPath();g.moveTo(-11,-19);g.lineTo(-22,-3);g.lineTo(-13,8);g.moveTo(8,-19);g.lineTo(21,-9);g.lineTo(31,-12);g.stroke();
  g.fillRect(-26,43,15,7);g.fillRect(15,43,16,7);
  g.fillStyle="#78899b";g.beginPath();g.arc(7,-42,2,0,Math.PI*2);g.fill();g.restore();
 }
 function setup({preview,refresh}){
  const $=id=>document.getElementById(id),panel=$("physicalUnitPreviewPanel"),visible=$("physicalUnitVisible"),unit=$("physicalUnitScale"),power=$("physicalEffectScale"),unitValue=$("physicalUnitScaleValue"),powerValue=$("physicalEffectScaleValue"),total=$("physicalEffectTotal");
  let active=false;
  const scratch=document.createElement("canvas");
  function update(){const v=layout(1,1,unit.value,power.value);unitValue.textContent=unit.value+"%";powerValue.textContent=power.value+"%";total.textContent=Math.round(v.effectScale*100)+"%";}
  function activate(p){active=isPhysical(p);panel.hidden=!active;update();}
  function dispose(){active=false;panel.hidden=true;}
  function compose(adapter,p){
   if(!active||!isPhysical(p)||!visible.checked)return false;
   const w=preview.width,h=preview.height,v=layout(w,h,unit.value,power.value),g=preview.getContext("2d");
   g.clearRect(0,0,w,h);silhouette(g,v.cx,v.cy,v.height);
   const dw=w*v.effectScale,dh=h*v.effectScale;
   g.drawImage(adapter.canvas,(w-dw)/2,(h-dh)/2,dw,dh);return true;
  }
  // Measure the unscaled effect, never the silhouette or the display-only transform.
  function rangeContext(adapter,w,h){
   if(scratch.width!==w)scratch.width=w;if(scratch.height!==h)scratch.height=h;
   const g=scratch.getContext("2d",{willReadFrequently:true});g.clearRect(0,0,w,h);g.drawImage(adapter.canvas,0,0,w,h);return g;
  }
  for(const el of [visible,unit,power])el.addEventListener("input",()=>{update();refresh();});
  update();return {activate,dispose,compose,rangeContext};
 }
 return {isPhysical,layout,setup};
})();
if(typeof module!=="undefined")module.exports=PhysicalUnitPreview;
