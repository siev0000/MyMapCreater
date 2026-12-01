/* Shared two-color aura palette. Colors are authored in each aura shader; this module only supplies defaults. */
const AuraPalette=(()=>{
 const colors=Object.freeze({"fire":["#e84615","#ffd044"],"ice":["#60c8ef","#eafbff"],"water":["#236dda","#64d6e8"],"thunder":["#f0d93c","#fffde0"],"wind":["#64ba82","#d5f5e8"],"earth-rock":["#806345","#ceb178"],"plant-branch":["#397d32","#76502e"],"poison":["#719d24","#aa61b8"],"light":["#fff8df","#f3d071"],"dark":["#17121f","#633596"],"force":["#479efa","#d5f5ff"],"gravity":["#493c80","#b3a1e6"],"sound":["#728bc0","#dde9f5"],"faith":["#e8b744","#fff8df"],"chaos":["#810d32","#521a85"]});
 const isAura=id=>/^utility-aura-[a-z-]+-v1-(?:back|front)$/.test(id||"");
 function preset(r){if(!r||!isAura(r.id))return r;const pair=colors[r.key];if(!pair)throw Error("未登録オーラ色: "+r.key);if(!r.source.includes("AURA_ELEMENT_COLORS"))throw Error("要素別配色未設定: "+r.id);return {...r,color:pair[0],core:pair[1],auraMix:35};}
 return Object.freeze({colors,isAura,preset});
})();
if(typeof module!=="undefined")module.exports=AuraPalette;
