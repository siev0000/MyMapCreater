// Editable contour in weapon space. X is a fraction of full length, Y points up.
// Sparse [part,vertex,dx,dy] offsets preserve the four basic shape controls.
const WeaponVertices=(()=>{
 const O=typeof WeaponOutlines!=="undefined"?WeaponOutlines:require("./weapon-outlines.js");
 const names={
  single:["柄","鍔","刀身"],katana:["柄","鍔","刀身"],axe:["柄","斧刃"],
  warhammer:["柄","槌頭","杭","打撃面"],battleaxe:["柄","口金","斧刃","杭"],
  staff:["柄","口金","宝石","上飾り","下飾り"],halberd:["柄","穂先","斧刃","鉤"],
  trident:["柄","中央の穂","上の穂","下の穂"],whip:["握り","鞭身"],katar:["上枠","下枠","後ろの握り","前の握り","刃"],
  club:["握り","打撃部"]
 };
 const kind=id=>id==="attackfx-melee-thrust-ii-trial-profile"||id==="weapon-point-profile"?"thrust":id?.match(/^weapon-([a-z]+)-profile$/)?.[1];
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
 const round=n=>Math.round(n*100000)/100000;
 function section(rows){
  const lower=rows.map(([x,y])=>[x,y]),upper=rows.map(([x,,y])=>[x,y]).reverse();
  if(rows[0][1]===rows[0][2])upper.pop();
  if(rows.at(-1)[1]===rows.at(-1)[2])upper.shift();
  return lower.concat(upper);
 }
 const sym=rows=>section(rows.map(([x,w])=>[x,-w,w]));
 const rect=(a,b,r)=>sym([[a,r],[b,r]]);
 function parts(id,s){
  const type=kind(id),len=1.8*s.reach,j=s.peakAt,r=s.radius,b=s.bend;
  const result=[],add=(name,points)=>result.push({name,points:points.map(([x,y])=>[clamp(x,0,1),clamp(y,-.48,.48)])});
  if(type==="sword"||type==="hammer"){
   add("柄頭",sym([[0,.038],[.016/len,.055],[.054/len,.055],[.07/len,.038]]));
   add("柄",rect(.055/len,j+(type==="hammer" ? .14*(1-j):0),.034));
   if(type==="sword"){
    add("鍔",rect(j-.032/len,j+.032/len,r+.065));
    add("刀身",sym([[j,r],[1-b*(1-j),.74*r],[1,0]]));
   }else{
    const c=.5*b*Math.min(r,len*(1-j)/2),gap=(1-j)*.12;
    add("槌頭",rect(j+gap,1-gap,.68*r));
    const head=section([[j,.62*r,r-c],[j+c/len,.62*r,r],[1-c/len,.62*r,r],[1,.62*r,r-c]]);
    add("上の打撃面",head);add("下の打撃面",head.map(([x,y])=>[x,-y]).reverse());
   }
  }else if(type==="spear"){
   const shaft=.05*b;
   add("柄",rect(0,j+(1-j)*.13,shaft));
   add("穂先",sym([[j,shaft],[j+(1-j)*.115/.36,r],[1,0]]));
  }else if(type==="thrust"){
   const rows=[[0,0],[j,r]];
   for(let i=1;i<=8;i++){const t=i/8;rows.push([j+(1-j)*t,r*(1-t)*(1+b*t)])}
   add("輪郭",sym(rows));
  }else{
   const d=O.shapes[type];
   if(!d||d.retired)throw Error("この形状は頂点編集に対応していません");
   const strips=type==="club"?[d.strips[0].slice(0,4),d.strips[0].slice(3)]:d.strips;
   strips.forEach((strip,i)=>{
    const rows=[];
    for(let k=0;k<strip.length;k++){
     const [x,l,h]=strip[k];rows.push([x,l,h]);
     if(k===strip.length-1)continue;
     const [a,m,n]=strip[k+1];
     const cuts=type==="whip"?24:d.curve?10:2;
     for(let u=0;u<cuts;u++){
      const v=u/cuts;if(v<=x||v>=a)continue;
      const t=(v-x)/(a-x);rows.push([v,l+t*(m-l),h+t*(n-h)]);
     }
    }
    add(names[type]?.[i]||"部位"+(i+1),section(rows.map(([x,l,h])=>{
     const u=O.mapSection(d,s,x);
     return [x<0?j*(1+x):j+(1-j)*u.x,(l+u.y)*r,(h+u.y)*r];
    })));
   });
  }
  return result;
 }
 function resolve(id,s){
  const data=parts(id,s),seen=new Set(),edits=s.vertices??[];
  if(!Array.isArray(edits)||edits.length>128)throw Error("頂点データが不正です");
  for(const edit of edits){
   if(!Array.isArray(edit)||edit.length!==4)throw Error("頂点の形式が不正です");
   const [i,k,dx,dy]=edit,key=i+"/"+k;
   if(!Number.isInteger(i)||!Number.isInteger(k)||!data[i]?.points[k]||seen.has(key)||
      !Number.isFinite(dx)||!Number.isFinite(dy)||Math.abs(dx)>1||Math.abs(dy)>1)throw Error("頂点の位置が不正です");
   seen.add(key);
   const p=data[i].points[k];p[0]=clamp(p[0]+dx,0,1);p[1]=clamp(p[1]+dy,-.48,.48);
  }
  return data;
 }
 function move(id,s,i,k,x,y){
  const [a,b]=parts(id,s)[i].points[k],dx=round(clamp(x,0,1)-a),dy=round(clamp(y,-.48,.48)-b);
  const vertices=(s.vertices||[]).filter(v=>v[0]!==i||v[1]!==k);
  if(dx||dy)vertices.push([i,k,dx,dy]);
  return {...s,vertices};
 }
 // Even-odd fill per contour, then union the parts. Only edited shapes pay this cost.
 const helper=`void wmEdge(vec2 p,vec2 a,vec2 b,inout float side,inout float d){
 vec2 ab=b-a,ap=p-a;
 vec2 delta=ap-ab*clamp(dot(ap,ab)/max(dot(ab,ab),.000001),0.,1.);
 d=min(d,dot(delta,delta));
 if((a.y>p.y)!=(b.y>p.y)){
  if(p.x<a.x+ab.x*ap.y/ab.y)side=-side;
 }
}
`;
 function body(id,s){
  const sections=resolve(id,s);
  const lines=["vec2 wmP=vec2(p.x+.90,p.y),wa,wb;float ws,wd,wmD=4.,wmGrip=0.;"];
  const literal=([x,y])=>"vec2("+(x*s.reach*1.8).toFixed(6)+","+y.toFixed(6)+")";
  for(const {name,points} of sections){
   const xs=points.map(p=>p[0]*s.reach*1.8),ys=points.map(p=>p[1]);
   const low=a=>(Math.min(...a)-.012).toFixed(6),high=a=>(Math.max(...a)+.012).toFixed(6);
   lines.push(`if(wmP.x>=${low(xs)}&&wmP.x<=${high(xs)}&&wmP.y>=${low(ys)}&&wmP.y<=${high(ys)}){ws=1.;wd=4.;wa=${literal(points.at(-1))};`);
   for(const v of points)lines.push("wb="+literal(v)+";wmEdge(wmP,wa,wb,ws,wd);wa=wb;");
   lines.push("wd=ws*sqrt(wd);if(wd<wmD){wmD=wd;wmGrip="+(["柄","握り"].includes(name)?"1.":"0.")+";}}");
  }
  if(kind(id)==="spear"){
   lines.push(`float back=(1.8*reach-.90-p.x)*.36/(1.80*reach*(1.-peakAt));
float shaftWidth=.05*bend,pointWidth=radius,fade=1.,mask=1.;
`+O.spearSurface+"return vec4(metal,1.-smoothstep(-.011,.011,wmD));");
   return lines.join("\n");
  }
  lines.push(`float wmLight=1.-smoothstep(0.,.016,abs(wmD));
vec3 wmMetal=mix(uColor*.59,uCore,.14+.52*smoothstep(-.012,.012,-p.y));
vec3 wmWood=uColor*(.36+.18*step(.5,fract(wmP.x*15.)));
return vec4(mix(mix(wmMetal,wmWood,wmGrip),uCore,.74*wmLight),1.-smoothstep(-.008,.008,wmD));`);
  return lines.join("\n");
 }
 return {kind,parts,resolve,move,body,helper};
})();
if(typeof module!=="undefined")module.exports=WeaponVertices;
