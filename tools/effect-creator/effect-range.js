/* Preview-only measurement of alpha coverage; coordinates are inclusive pixels. */
const EffectRange=(()=>{
 const ALPHA_THRESHOLD=8;
 function bounds(data,w,h,threshold=ALPHA_THRESHOLD){
  if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||data.length!==w*h*4)throw Error("描画範囲の画像サイズが不正");
  let x0=w,y0=h,x1=-1,y1=-1;
  for(let y=0,i=3;y<h;y++)for(let x=0;x<w;x++,i+=4)if(data[i]>=threshold){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
  return x1<0?null:{x0,y0,x1,y1};
 }
 function merge(a,b){if(!a)return b?{...b}:null;if(!b)return {...a};return {x0:Math.min(a.x0,b.x0),y0:Math.min(a.y0,b.y0),x1:Math.max(a.x1,b.x1),y1:Math.max(a.y1,b.y1)}}
 function metrics(b,w,h){if(!b)return null;const width=b.x1-b.x0+1,height=b.y1-b.y0+1;return {width,height,widthPercent:Math.round(width/w*100),heightPercent:Math.round(height/h*100),touchesEdge:b.x0===0||b.y0===0||b.x1===w-1||b.y1===h-1}}
 return {ALPHA_THRESHOLD,bounds,merge,metrics};
})();
if(typeof module!=="undefined")module.exports=EffectRange;
