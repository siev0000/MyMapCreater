"use strict";
const assert=require("node:assert/strict");
global.LightningEffects=require("./lightning-presets");
const C=global.EffectComponents=require("./effect-components");
const V=require("./weapon-vertices"),W=require("./weapon-shapes.js");
const S=require("./shader-studio"),P=require("./physical-catalog");
const catalog=require("./weapon-shapes.json");
const shapes=W.validate(catalog);
const spiral=S.layer({code:P.build({attack:"thrust-ii",thrustStyle:"spiral-lunge",count:3,hit:"flash"}).source});
const swing=S.layer({code:P.build({attack:"brush-diagonal",count:2}).source});
const strike=S.layer({code:P.build({attack:"blunt-hammer",hit:"flash"}).source});
const free=S.layer({code:P.build({attack:"thrust-ii",thrustStyle:"profile",hit:"none"}).source});
global.localStorage={getItem(k){return this[k]},setItem(k,v){this[k]=v}};
global.document={dispatchEvent(){}};
global.CustomEvent=class{};
for(const s of shapes){
 const d=W.library("",[s]).find(d=>d.name===s.name);
 const sections=V.parts(d.id,s),last=sections.length-1;
 for(const part of sections){
  assert.ok(part.points.length>=3);
  assert.ok(part.points.every(([x,y])=>x>=0&&x<=1&&Math.abs(y)<=.48));
  if(["斧刃","打撃面"].includes(part.name))assert.ok(Math.min(...part.points.map(p=>p[1]))<-.25);
  if(["杭","鉤"].includes(part.name))assert.ok(Math.max(...part.points.map(p=>p[1]))>.18);
 }
 const [x,y]=sections[last].points[0],edit=V.move(d.id,s,last,0,x+.018,y+.01);
 const changed=V.resolve(d.id,edit);
 assert.deepEqual(changed.slice(0,last),sections.slice(0,last));
 assert.notDeepEqual(changed[last].points[0],sections[last].points[0]);
 assert.deepEqual(changed[last].points.slice(1),sections[last].points.slice(1));
 W.saveLocal(s.type,s.name,W.uniforms(edit));
 assert.deepEqual(W.localShapes().find(row=>row.name===s.name),edit);
 for(const base of [null,spiral,free,swing,strike]){
  const layer=W.apply(edit,base,S.layer);
  assert.match(layer.code,/void wmEdge/);
  assert.deepEqual(S.layer(JSON.parse(JSON.stringify(layer))),layer);
  const reset=W.apply(s,layer,S.layer);
  assert.equal(reset.code,W.apply(s,base,S.layer).code);
  if(base)assert.equal(C.weaponMotion(layer.code),C.weaponMotion(base.code));
 }
 const c=C.create(1,"SIDE"),p=C.instance(d.id,"first",0,1);
 Object.assign(p.params,d.weaponParams,{vertices:edit.vertices});
 c.parts=[p];
 const preview=C.compile(c,{editableThrust:true});
 assert.deepEqual(S.layer({code:preview.source}).values.vertices,edit.vertices);
 c.parts.push({...p,uid:"second",params:d.weaponParams});
 const pair=C.compile(JSON.parse(JSON.stringify(c)));
 assert.match(pair.source,/editedWeapon0\(pt/);
 assert.equal(pair.composition.parts[1].params.vertices,undefined);
}
for(const vertices of [[[0,99,0,0]],[[0,1,0,NaN]],[[0,1,0,0],[0,1,0,0]]]){
 assert.throws(()=>W.validate({version:1,shapes:[{...shapes[0],vertices}]}));
}
console.log(shapes.length+" weapon outlines: orientation, isolated edits, save, reload and thrust passed");
