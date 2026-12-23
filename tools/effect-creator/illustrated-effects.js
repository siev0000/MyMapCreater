/* Optional illustrated versions keep the original preset IDs and art intact. */
const IllustratedEffects=(()=>{
 // Nine transparent cells per sheet. Coordinates here are relative to the cell centre.
 function helpers(config,uniform){
  const key=config.tiles;
  return `
vec4 ${key}Tile(float cell,vec2 delta,vec2 size,float angle){
 float cs=cos(angle),sn=sin(angle);
 vec2 uv=mat2(cs,-sn,sn,cs)*delta/max(size,vec2(.001));
 uv=vec2(uv.x,-uv.y)+.5;
 if(any(greaterThan(abs(uv-.5),vec2(.495))))return vec4(0.);
 vec4 art=texture2D(${uniform},(uv+vec2(mod(cell,3.),floor(cell/3.)))/3.);
 return vec4(art.rgb/max(.001,art.a),art.a);
}
vec4 ${key}Over(vec4 a,vec4 b){
 float alpha=b.a+a.a*(1.-b.a);
 return vec4((a.rgb*a.a*(1.-b.a)+b.rgb*b.a)/max(.0001,alpha),alpha);
}
`;
 }
 function tree(width,height){
  return `float growTrunk=smoothstep(0.,.79,g);
  float leaves=smoothstep(.32,1.,g);
  vec4 trunk=floraTile(4.,p-vec2(0.,-.68+.5*growTrunk),vec2(1.25,1.27)*growTrunk,0.);
  vec4 crown=floraTile(5.,p-vec2(.04,-.64+${height}*growTrunk+.37*leaves),vec2(${width},1.12)*leaves,0.);
  crown.rgb+=vec3(.12,.105,.01)*(1.+sin(10.*t));
  vec4 w=floraOver(trunk,crown);`;
 }
 function eyeBody(offset){return `float opening=smoothstep(.13,.36,q)*(1.-smoothstep(.83,1.,q));
 vec2 d=p-vec2(.06,.46);
 d.y/=max(.025,opening);
 vec4 iris=beastTile(1.,d-vec2(${offset},0.),vec2(.183),0.);
 vec4 eye=beastOver(beastTile(0.,d,vec2(.69,.53),0.),iris);
 eye.a*=opening;
 return eye;`;}
 const art={
  thorn:`vec2 tipArt=a+(b-a)*(1.+.40*hard);
 vec4 spike=floraTile(0.,p-mix(a,tipArt,.5),vec2(.26*u,1.46*length(tipArt-a)),atan(a.x-tipArt.x,tipArt.y-a.y+.00001));`,
  bramble:`v=over(v,floraTile(2.,p-c,vec2(.37,.32),atan(axis.y,axis.x)+.34*cos(u*TAU*1.5+seed)));`,
  leaf:`v=over(v,floraTile(1.,p-c-dir*.056,vec2(.21),atan(dir.y,dir.x)-.8));`,
  blossom:`v=blend222(v,floraTile(3.,p-tip,vec2(.26*bloom),k+.16*float(j)));`,
  sapling:tree(1.27,.70),
  ancient:tree(1.75,.76),
  rock:`if(min(r.x,r.y)<.006)return vec4(0.);
 return floraTile(heat>.1?7.:(r.x<.09?8.:6.),p-c,2.35*r,ang);`,
  tail:`float stab=smoothstep(.08,.66,q);
 vec2 pos=mix(vec2(-.46,-.11),vec2(.15,-.21),stab);
 return beastTile(7.,p-pos,vec2(1.08,.74),.24*sin(stab*3.14));`,
  sweep:`float sw=smoothstep(.09,.72,q);
 vec2 pos=mix(vec2(-.37,.18),vec2(.14,-.25),sw);
 return beastTile(7.,p-pos,vec2(1.17,.79),.86-1.02*sw);`,
  bind:`float wrap=smoothstep(.08,.62,q);
 vec2 pos=mix(vec2(-.48,-.35),vec2(.38,-.04),wrap);
 vec2 at=p-pos;
 at.y+=.062*sin(at.x*7.-q*12.);
 vec4 front=beastTile(8.,at,vec2(.91,.66),.42*wrap);
 vec4 rear=beastTile(8.,vec2(-at.x,at.y-.29*wrap),vec2(.85,.61),.29*wrap);
 rear.a*=wrap;
 return beastOver(rear,front);`,

  eye:eyeBody(".02*sin(q*7.)"),
  gaze:eyeBody(".12*gaze*smoothstep(.24,.44,q)"),
  prism:`vec4 iris=beastTile(1.,p-vec2(-.56,.06),vec2(.36),q*.35);
 iris.a*=smoothstep(.04,.25,q)*(1.-smoothstep(.7,1.,q));
 return iris;`,
  fang:`float hit=smoothstep(.26,.57,q),jaw=.38*(1.-hit)+.13*smoothstep(.7,.96,q);
 vec2 d=p-vec2(mix(-.43,.20,hit),.0);
 vec4 top=beastTile(3.,d-vec2(0.,.087+jaw*.32),vec2(.78,.59),jaw);
 vec4 bottom=beastTile(4.,d+vec2(0.,.098+jaw*.32),vec2(.78,.59),-jaw);
 return beastOver(top,bottom);`,
  claw:`float slash=smoothstep(.12,.76,q);
 return beastTile(5.,p-mix(vec2(-.46,.47),vec2(.29,-.32),slash),vec2(.81,.64),-.69);`,
  heavy:`float slash=smoothstep(.18,.69,q);
 return beastTile(5.,p-mix(vec2(-.38,.42),vec2(.18,-.20),slash),vec2(1.10,.93),-.74);`,
  combo:`float slash=smoothstep(.0,.83,fract(q*3.));
 vec4 paw=beastTile(5.,p-mix(vec2(-.37,.35),vec2(.32,-.23),slash),vec2(.70,.56),-.57);
 paw.a*=sin(fract(q*3.)*3.14159);
 return paw;`,
  wing:`float sweep=smoothstep(.09,.70,q);
 vec4 wing=beastTile(6.,p-vec2(mix(-.37,.10,sweep),.16-.2*sweep),vec2(1.18,.94),.28-1.28*sweep);
 for(int i=0;i<3;i++){
  float k=float(i),f=smoothstep(.27+.06*k,1.,q);
  vec4 feather=beastTile(2.,p-vec2(-.2+f*.91,.3-.24*k-.32*f*f),vec2(.16),f*4.+k);
  feather.a*=f;
  wing=beastOver(wing,feather);
 }
 return wing;`,
  flap:`float angle=.85*cos(q*10.);
 return beastTile(6.,p-vec2(-.37+.11*cos(angle),.11+.27*sin(angle)),vec2(.94,.82),angle-.62);`,
  guardian:`vec2 d=vec2(abs(p.x),p.y);
 float rise=smoothstep(.04,.39,q);
 vec4 wing=beastTile(6.,d-vec2(.46,.2),vec2(.89,.77)*rise,-.45+.25*rise);
 wing.a*=rise*(1.-smoothstep(.59,.94,q));
 return wing;`
 };
 function imageBody(mode,sheet="beast"){
  return "// @"+sheet+"-atlas-v1 "+mode+"\nreturn vec4(0.);\n// @end-"+sheet+"-atlas\n";
 }
 function paint(config,mode){
  if(!Object.hasOwn(art,mode))throw Error("画像部品がありません "+mode);
  const body=art[mode];
  return ["fang","claw","heavy","combo","wing","flap","tail","sweep","bind"].includes(mode)
   ?body.replace(/return (.*);$/, "vec4 moving=$1; moving.a*=smoothstep(0.,.13,q)*(1.-smoothstep(.69,1.,q));return moving;"):body;
 }
 function overlay(src,mode,sheet="beast"){
  const marker=imageBody(mode,sheet);
  return src.replace(/void main\s*\(\s*(?:void)?\s*\)\s*\{/,`vec4 artLayer(vec2 p,float q){
${marker}}
void artOriginal(){`).replace(/\}\s*$/,`}
void main(){
 artOriginal();
 vec2 artP=(vUv-.5)*2.*vec2(max(1.,uAspect),max(1.,1./uAspect))/max(.1,uSize);
 vec4 artColor=artLayer(artP,uProgress);
 vec4 fx=gl_FragColor;
 float opacity=artColor.a+fx.a*(1.-artColor.a);
 gl_FragColor=vec4((artColor.rgb*artColor.a+fx.rgb*fx.a*(1.-artColor.a))/max(.0001,opacity),opacity);
}`);
 }
 function addMagic(records,sources,code,rows){
  function variant(id,note,build){
   const base=records.find(r=>r.id===id);
   const item={...base,id:id+"-art",name:base.name+"（画像版）",note};
   const original=code(base),source=build(original);
   if(source===original)throw Error("画像合成位置がありません: "+id);
   records.splice(records.indexOf(base)+1,0,item);
   sources[item.id]=source;
   if(rows[id])rows[item.id]={...rows[id],name:item.name};
  }
  for(const [id,mode,note] of [
   ["magic-cs-176","eye","瞳孔のある魔眼が開く。"],
   ["magic-trial-prism-eye","prism","浮遊眼の虹彩に光を集めて七彩の光線を放つ。"],
   ["magic-cs-200","guardian","白い翼を左右に開き、守護光をまとう。"]
  ])variant(id,note,s=>overlay(s,mode));
  // Store the previous GLSL between the markers as a no-texture fallback.
  function insert(src,mode,pattern){
   return src.replace(pattern,match=>"\n// @flora-atlas-v1 "+mode+"\n"+match+"\n// @end-flora-atlas\n");
  }
  variant("magic-cs-207","育った草から湾曲した棘が突き出す。",s=>insert(s,"thorn",/vec4 spike=p3Spike\(p,a,a\+[^;]+;/));
  variant("magic-cs-212","棘のある蔓が波打ちながら伸びる。",s=>insert(s,"bramble","v=over(v,p3Spike(p,c,tip,.020*thorns,k));"));
  variant("magic-cs-217","葉のついた蔓が対象を絡め取る。",s=>insert(s,"leaf","v=over(v,leafShape(p,c+dir*.045,dir,.065,.028,.65));"));
  for(const [row,mode] of [[219,"sapling"],[221,"ancient"]]){
   variant("magic-cs-"+row,"根と幹から樹冠が広がり、光が巡る。",s=>insert(s,mode,/vec4 w=p3Tree\([^;]+;/));
  }
  variant("magic-cs-222","伸びる枝の先に白い五弁花が開く。",s=>insert(s,"blossom","v=blend222(v,white222(p,tip,.092*bloom,k+float(j)));"));
  for(const row of [482,491,509,515]){
   variant("magic-cs-"+row,"岩肌・亀裂・破片の画像を落下軌道と着弾に同期。",s=>
    s.replace(/(vec4 stoneShape\([^{]+\{)([\s\S]*?)(?=\n\})/,(_,signature,body)=>signature+insert(body,"rock",body)));
  }
  function hand(kind){
   return `vec4 artHand(vec2 p,float q,float grip,float spread){
    float grab=0.;
    // @${kind}-atlas-v1 grip
    return vec4(0.);
    // @end-${kind}-atlas
   }
   `;
  }
  variant("magic-cs-165","白い霊体の掌で挟み込み、二段目で握り潰す。",s=>s.replace("vec4 effect(",hand("spectral")+"vec4 effect(")
   .replace("v=over(v,fpPalm(p,c,-side,.25+.55*h+.20*squeeze,1.12*g,e));",`
    vec2 localPalm=(p-c)/max(.01,.69*g);
    localPalm.x*=-side;
    vec4 palmArt=artHand(localPalm,q,.24*h+.49*squeeze,1.);
    palmArt.rgb=mix(palmArt.rgb,vec3(1.),.68);
    palmArt.a*=e;
    v=over(v,palmArt);`));
  variant("magic-cs-355","亡者の手が掴んだ跡に酸と泡が残る。",s=>s.replace("vec4 effect(",hand("ghoul")+"vec4 effect(")
   .replace("vec4 v=vec4(0.);float e=gate(q,0.,1.),g=phase(q,.06,.36);",`
    vec4 v=artHand((p-vec2(0.,.16*smoothstep(.3,.55,q)))/.69,q,smoothstep(.06,.32,q),1.);
    v.a*=smoothstep(0.,.1,q)*(1.-smoothstep(.33,.61,q));
    float e=gate(q,0.,1.),g=phase(q,.06,.36);`));
  variant("magic-cs-157","握った霊体の拳が圧縮光をまとって飛び込む。",s=>s.replace("vec4 effect(",hand("spectral")+"vec4 effect(")
   .replace("v=over(v,fxPunch(p,c,.90*g,e));",`
    vec2 rel=(p-c)/max(.01,.56*g);
    vec4 fist=artHand(vec2(-rel.y,rel.x+.13),q,1.,.7);
    fist.rgb=mix(fist.rgb,vec3(1.),.65);fist.a*=e;
    v=over(v,fist);`));
 }
 return {addMagic,imageBody,paint,helpers};
})();
if(typeof module!=="undefined")module.exports=IllustratedEffects;
