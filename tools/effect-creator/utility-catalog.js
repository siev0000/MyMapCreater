/* Utility effects selection catalog. Placeholder entries never produce image output. */
const UtilityCatalog=(()=>{
 const attributes=[["fire","炎"],["ice","氷"],["water","水"],["thunder","雷"],["wind","風"],["earth-rock","地・岩石"],["earth-gravel","地・石礫"],["earth-sand","地・砂"],["earth-cluster","地・集合弾"],["plant-branch","植物・木枝"],["plant-nut","植物・木の実"],["poison","毒霧"],["poison-liquid","毒液"],["acid","酸"],["light","光"],["dark","闇"],["force","力場"],["gravity","重力"],["sound","音"],["faith","信仰"],["chaos","悪・混沌"]];
 const groups=[["shield","盾",attributes],["charge","溜め",attributes],["aura","オーラ",attributes],["move","移動",attributes],["teleport","転移",[["vanish","消失"],["appear","出現"],["portal","転移門"]]],["time","時間",[["accelerate","加速"],["slow","減速"],["stop","停止"],["reverse","逆行"]]],["summon","召喚",[["circle","魔法陣"],["gate","召喚門"],["materialize","実体化"]]]];
 const records=Object.freeze(groups.flatMap(([category,label,items])=>items.map(([key,name])=>Object.freeze({id:category+"-"+key,category,key,name,label,status:category==="shield"?"trial":"pending",variants:Object.freeze(category==="shield"?["utility-shield-"+key+"-v1-activation","utility-shield-"+key+"-v1-sustain"]:[])}))));
 const categories=Object.freeze(groups.map(([id,name])=>Object.freeze({id,name})));
 function get(id){const r=records.find(r=>r.id===id);if(!r)throw Error("未登録の項目: "+id);return r;}
 function items(category){if(!categories.some(c=>c.id===category))throw Error("未登録のカテゴリ: "+category);return records.filter(r=>r.category===category);}
 function entryFor(id){return records.find(r=>r.variants.includes(id)||("utility-pending-"+r.id===id))||null;}
 function preset(id,wind){const p=entryFor(id);if(!p)return null;if(p.variants.length){id=p.variants.includes(id)?id:p.variants[0];const r=p.key==="wind"?wind.get(id):(typeof UtilityAttributeShieldV1!=="undefined"?UtilityAttributeShieldV1:require("./utility-attribute-shield-v1.js")).get(id);return {...r,note:p.key==="wind"?p.label+" / "+p.name+" / 壁風固定版":r.note,source:r.source};}return {id,name:p.label+" / "+p.name+"（未制作）",source:"void main(){gl_FragColor=vec4(0.);}",color:"#ffffff",duration:1,loop:false,note:"未制作：描画・画像出力は未実装",pending:true};}
 return Object.freeze({categories,records,get,items,preset,entryFor});
})();
if(typeof module!=="undefined")module.exports=UtilityCatalog;
