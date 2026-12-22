const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const read=n=>fs.readFileSync(path.join(__dirname,n),"utf8");
const html=read("index.html"),css=read("style.css"),js=read("shader-studio.js");
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);
const shape=html.slice(html.indexOf('<div id="physicalElementalFields"'),html.indexOf('<div class="physical-compact-fields"'));
for(const id of ["physicalShape","physicalShapePrev","physicalShapeNext"])assert.ok(shape.includes('id="'+id+'"'),id);
const row=html.slice(html.indexOf('<div class="physical-compact-fields"'),html.indexOf('<p id="physicalGameDisplay"'));
for(const id of ["physicalCount","physicalStrength","physicalHit","physicalImpact","physicalBlast"])assert.ok(row.includes('id="'+id+'"'),id);
assert.ok(css.includes(".physical-compact-fields{display:flex;flex-wrap:wrap"));
for(const id of ["physicalCount","physicalStrength","shootingCount","shootingStrength"]){
 assert.match(html,new RegExp('<div data-choice="[^"]+"><select id="'+id+'">'));
}
const limit=new Function(js.match(/function limitAttackCount\(select,min\)\{[^}]+\}/)[0]+";return limitAttackCount")();
const count={value:"1",options:["1","2","3","4"].map(value=>({value,matches(){return this.disabled}}))};
limit(count,2);assert.equal(count.value,"2");
assert.equal(require("./effect-layout.js").nextChoice({...count,selectedIndex:1},-1),3);
limit(count,1);assert.equal(count.options[0].disabled,false);
assert.ok(css.includes(".physical-hit-field{flex:1 1 185px"));
assert.ok(js.includes('$("physicalShapePrev").onclick=()=>stepPhysical(-1,"physicalShape")'));
assert.ok(js.includes('$("physicalShapeNext").onclick=()=>stepPhysical(1,"physicalShape")'));
assert.ok(js.includes('$(id).disabled=$("physicalShape").disabled||$("physicalShape").options.length<2'));
const source=js.match(/function stepPhysical\(n,id="physicalAttack"\)\{[^\n]+\}/)[0];
const controls={physicalAttack:{selectedIndex:0,options:[1,2,3],disabled:false},physicalShape:{selectedIndex:1,options:[1,2,3,4],disabled:false}};
let updates=0,loads=0;
const make=locked=>new Function("$","physicalUpdate","loadPhysical","locked",source+";return stepPhysical")(id=>controls[id],()=>updates++,()=>loads++,locked);
const step=make(false);
step(1,"physicalShape");assert.equal(controls.physicalShape.selectedIndex,2);
step(1,"physicalShape");step(1,"physicalShape");assert.equal(controls.physicalShape.selectedIndex,0);
step(-1,"physicalShape");assert.equal(controls.physicalShape.selectedIndex,3);
assert.equal(controls.physicalAttack.selectedIndex,0);
step(-1);assert.equal(controls.physicalAttack.selectedIndex,2);
controls.physicalShape.disabled=true;step(1,"physicalShape");assert.equal(controls.physicalShape.selectedIndex,3);
controls.physicalShape.disabled=false;make(true)(1,"physicalShape");assert.equal(controls.physicalShape.selectedIndex,3);
assert.equal(updates,5);assert.equal(loads,5);
console.log("physical compact picker checks passed");

// Physical color inputs are the original live controls; moving back restores their original position.
const Layout=require("./effect-layout.js");
assert.ok(html.includes('id="physicalColorFields"'));
assert.equal(html.split('id="extColor"').length,2);assert.equal(html.split('id="extCore"').length,2);
function host(){return {children:[],insertBefore(node,before){if(node.parentElement)node.parentElement.children.splice(node.parentElement.children.indexOf(node),1);const at=before?this.children.indexOf(before):this.children.length;this.children.splice(at,0,node);node.parentElement=this;}};}
const fields=host(),physicalFields=host(),colorLabel={},coreLabel={},mixLabel={};
for(const node of [colorLabel,coreLabel,mixLabel])fields.insertBefore(node,null);
const color={parentElement:colorLabel,value:"#13579b"},core={parentElement:coreLabel,value:"#fedcba"},mix={parentElement:mixLabel};
const fake={getElementById:id=>({extFields:fields,physicalColorFields:physicalFields,extColor:color,extCore:core,extAuraMix:mix})[id]};
Layout.movePhysicalColors(fake,true);assert.deepEqual(physicalFields.children,[colorLabel,coreLabel]);assert.equal(color.value,"#13579b");assert.equal(core.value,"#fedcba");
Layout.movePhysicalColors(fake,true);assert.equal(physicalFields.children.length,2);
Layout.movePhysicalColors(fake,false);assert.deepEqual(fields.children,[colorLabel,coreLabel,mixLabel]);assert.equal(physicalFields.children.length,0);
