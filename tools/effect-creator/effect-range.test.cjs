const assert=require("node:assert/strict"),R=require("./effect-range.js");
const data=new Uint8ClampedArray(8*6*4);
assert.equal(R.bounds(data,8,6),null);
function alpha(x,y,a){data[(y*8+x)*4+3]=a}
alpha(1,2,8);alpha(5,4,255);alpha(7,0,7);
const b=R.bounds(data,8,6);assert.deepEqual(b,{x0:1,y0:2,x1:5,y1:4});
assert.deepEqual(R.metrics(b,8,6),{width:5,height:3,widthPercent:63,heightPercent:50,touchesEdge:false});
alpha(7,0,8);const c=R.bounds(data,8,6);assert.deepEqual(c,{x0:1,y0:0,x1:7,y1:4});
assert.equal(R.metrics(c,8,6).touchesEdge,true);
assert.deepEqual(R.merge(b,{x0:0,y0:4,x1:2,y1:5}),{x0:0,y0:2,x1:5,y1:5});
assert.deepEqual(R.merge(null,b),b);assert.equal(R.merge(null,null),null);
assert.throws(()=>R.bounds(data,7,6));
console.log("preview alpha bounds tests passed");
