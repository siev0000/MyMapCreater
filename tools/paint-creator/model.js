(function(root){
"use strict";
const types=new Set(["stroke","erase","line","rect","ellipse","polygon","curve","fill","gradient"]);
const num=(v,min,max)=>typeof v==="number"&&Number.isFinite(v)&&v>=min&&v<=max;
const color=v=>typeof v==="string"&&/^#[0-9a-f]{6}$/i.test(v);
const point=p=>Array.isArray(p)&&p.length===2&&p.every(v=>num(v,-8192,8192));
function validate(d){
 if(!d||d.version!==1||!Number.isInteger(d.width)||!Number.isInteger(d.height)||!num(d.width,1,4096)||!num(d.height,1,4096)||d.width*d.height>8388608||!Array.isArray(d.layers)||!d.layers.length||d.layers.length>16||d.width*d.height*d.layers.length>33554432)throw Error("画像サイズまたはレイヤー数が不正です");
 const ids=new Set();let total=0,points=0;
 for(const l of d.layers){
 if(!l||typeof l.id!=="string"||!l.id||ids.has(l.id)||typeof l.name!=="string"||l.name.length>100||typeof l.visible!=="boolean"||!num(l.opacity,0,1)||!Array.isArray(l.commands))throw Error("レイヤーが不正です");
 ids.add(l.id);
 for(const c of l.commands){
 if(!c||!types.has(c.type)||!color(c.color)||!num(c.opacity,0,1)||!num(c.size,1,512)||!Array.isArray(c.points)||!c.points.every(point))throw Error("描画命令が不正です");
 const n=c.points.length; if(n<1||(["line","rect","ellipse","gradient"].includes(c.type)&&n!==2)||(c.type==="curve"&&n!==4)||(c.type==="polygon"&&n<3)||(c.type==="fill"&&n!==1)||(c.type==="gradient"&&!color(c.endColor)))throw Error("描画座標が不正です");
 if(++total>10000||(points+=n)>200000)throw Error("描画命令の上限を超えています");
 }
 }return d;
}
const clone=d=>JSON.parse(JSON.stringify(d));
function blank(width=1024,height=384){return validate({version:1,width,height,layers:[{id:"layer-1",name:"描画1",visible:true,opacity:1,commands:[]}]})}
function patch(d,p){if(!p||p.version!==1||!Array.isArray(p.operations)||p.operations.length>1000)throw Error("差分形式が不正です");const next=clone(d);
 for(const op of p.operations){if(!op)throw Error("不正な操作");const l=next.layers.find(x=>x.id===op.layerId);
 if(op.type==="addLayer")next.layers.push(clone(op.layer));
 else if(op.type==="append"&&l&&Array.isArray(op.commands))l.commands.push(...clone(op.commands));
 else if(op.type==="replaceCommands"&&l&&Array.isArray(op.commands))l.commands=clone(op.commands);
 else if(op.type==="updateLayer"&&l){for(const k of ["name","visible","opacity"])if(Object.hasOwn(op,k))l[k]=op[k];}
 else throw Error("未対応の差分操作またはレイヤーID");
 }return validate(next);}
const api={validate,blank,patch,clone};if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.PaintModel=api;
})(typeof globalThis!=="undefined"?globalThis:this);
