const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const {setupCompactHeader}=require("./effect-preview-settings.js");
function mock(){
 const nodes={};
 function node(id){const n={id,parentNode:null,children:[],hidden:false,append(child){this.insertBefore(child,null)},insertBefore(child,before){if(child.parentNode){const siblings=child.parentNode.children;siblings.splice(siblings.indexOf(child),1)}const i=before===null?this.children.length:this.children.indexOf(before);assert.ok(i>=0);this.children.splice(i,0,child);child.parentNode=this}};nodes[id]=n;return n;}
 const header=node("header"),title=node("title"),canvas=node("canvasHeaderControls"),external=node("externalHeaderControls"),resolution=node("headerResolution"),gear=node("gear"),slot=node("mobileHeaderSettings");
 for(const n of [title,canvas,external,resolution,gear])header.append(n);
 canvas.hidden=true;external.value="200%";slot.hidden=true;
 let listener;const media={matches:false,addEventListener(name,fn){assert.equal(name,"change");listener=fn}};
 const setMobile=mobile=>{media.matches=mobile;listener()};
 setupCompactHeader({getElementById:id=>nodes[id]},media);
 assert.deepEqual(header.children.map(n=>n.id),["title","canvasHeaderControls","externalHeaderControls","headerResolution","gear"]);
 assert.equal(slot.hidden,true);
 setMobile(true);assert.deepEqual(header.children.map(n=>n.id),["title","headerResolution","gear"]);assert.equal(slot.children[0],canvas);assert.equal(slot.children[1],external);assert.equal(slot.children.length,2);assert.equal(slot.hidden,false);
 assert.equal(canvas.hidden,true);assert.equal(external.value,"200%");
 canvas.hidden=false;external.hidden=true;external.value="300%";setMobile(true);assert.equal(slot.children.length,2);
 setMobile(false);assert.deepEqual(header.children.map(n=>n.id),["title","canvasHeaderControls","externalHeaderControls","headerResolution","gear"]);assert.equal(slot.hidden,true);assert.equal(canvas.hidden,false);assert.equal(external.hidden,true);assert.equal(external.value,"300%");
 setMobile(true);assert.equal(slot.children[0],canvas);assert.equal(slot.children[1],external);assert.equal(resolution.parentNode,header);
}
mock();
const html=fs.readFileSync(path.join(__dirname,"index.html"),"utf8"),css=fs.readFileSync(path.join(__dirname,"style.css"),"utf8");
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);
assert.ok(html.includes('id="mobileHeaderSettings"'));assert.ok(css.includes('.app-header{flex-wrap:nowrap;gap:5px'));assert.ok(!css.includes('.header-resolution{order:3;width:100%'));
console.log("compact mobile header: control identity, resize, visibility, values and unique IDs passed");
