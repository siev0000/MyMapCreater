"use strict";
const UnitRenderer=(()=>{
 const vertex='attribute vec2 pos; varying vec2 v; void main(){v=vec2(pos.x*.5+.5,.5-pos.y*.5);gl_Position=vec4(pos,0.,1.);}';
 const fragment="precision mediump float;\nvarying vec2 v;\nuniform sampler2D tex;\nuniform vec2 center,bodySize;\nuniform vec4 shape; // sx sy angle warp\nuniform vec4 fx; // reach glow alpha family\nuniform float time,flip;\nuniform vec3 tint;\nvec4 over(vec4 a,vec4 b){float al=b.a+a.a*(1.-b.a);return vec4((b.rgb*b.a+a.rgb*a.a*(1.-b.a))/max(al,.00001),al);}\nfloat segment(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/max(dot(d,d),.000001),0.,1.));}\nvoid main(){\n vec2 p=v;vec2 d=p-center;float cs=cos(shape.z),sn=sin(shape.z);\n vec2 z=vec2(cs*d.x+sn*d.y,-sn*d.x+cs*d.y);\n z.x-=shape.w*bodySize.x*sin(clamp(-z.y/max(bodySize.y,.001),0.,1.)*1.57)*sin(time*6.283+z.y*8.);\n vec2 uv=vec2(z.x/(bodySize.x*shape.x)+.5,z.y/(bodySize.y*shape.y)+1.);\n uv.x=mix(uv.x,1.-uv.x,flip);\n vec4 body=vec4(0.);\n if(uv.x>=0.&&uv.x<=1.&&uv.y>=0.&&uv.y<=1.)body=texture2D(tex,uv);\n vec4 extra=vec4(0.);\n float reach=clamp(fx.x,0.,1.2);\n if(reach>.001){\n  if(fx.w<1.5){\n   for(int k=0;k<3;k++){\n    float j=float(k)-1.;vec2 root=center+vec2(bodySize.x*.17,-bodySize.y*(.32+.08*j));\n    vec2 prev=root;float best=10.;float width=.016;float along=0.;\n    for(int i=1;i<=24;i++){\n     float u=float(i)/24.;\n     vec2 end=root+vec2((.22+.025*j)*reach*u,reach*(j*.085*u+sin(u*6.3-time*6.3+j)*.035*sin(u*3.14159)));\n     float rad=mix(fx.w<.5?.023:.017,fx.w<.5?.013:.003,u);\n     float dist=segment(p,prev,end)-rad;\n     if(dist<best){best=dist;width=rad;along=u;}prev=end;\n    }\n    float al=(1.-smoothstep(-.001,.004,best))*smoothstep(0.,.12,reach);\n    vec3 c=tint*(.62+.38*clamp(1.+best/max(width,.003),0.,1.));\n    c=mix(c,vec3(1.),(1.-smoothstep(.001,.007,abs(best+width*.45)))*.27);\n    if(fx.w>.5)c=mix(c,tint*.45,.25*step(.6,fract(along*11.)));\n    extra=over(extra,vec4(c,al*(fx.w<.5?.82:.98)));\n   }\n  }else{\n   vec2 root=center+vec2(bodySize.x*.27,-bodySize.y*.55);vec2 tip=root+vec2(.23*reach,0.);\n   float dist=segment(p,root,tip);float al=exp(-dist*dist/ .0012)*smoothstep(0.,.1,reach);\n   extra=vec4(mix(tint,vec3(1.),exp(-dist*dist/.00013)),al*.8);\n  }\n }\n vec4 outc=over(extra,body);outc=over(outc,vec4(extra.rgb,extra.a*.22));\n if(fx.y>.001){vec2 off=(p-(center-vec2(0.,bodySize.y*.5)))/max(bodySize,vec2(.01));float g=exp(-dot(off,off)*5.)*fx.y*.27;outc=over(vec4(tint,clamp(g,0.,.5)),outc);outc.rgb=mix(outc.rgb,vec3(1.),clamp(fx.y*.12,0.,.2));}\n outc.a*=fx.z;gl_FragColor=outc;\n}";
 function create(canvas){
  const gl=canvas.getContext("webgl",{alpha:true,premultipliedAlpha:false,preserveDrawingBuffer:true,antialias:false});
  if(!gl)throw Error("WebGLを利用できません");
  function compile(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){const e=gl.getShaderInfoLog(s);gl.deleteShader(s);throw Error(e);}return s;}
  const vs=compile(gl.VERTEX_SHADER,vertex),fs=compile(gl.FRAGMENT_SHADER,fragment),p=gl.createProgram();gl.attachShader(p,vs);gl.attachShader(p,fs);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));gl.deleteShader(vs);gl.deleteShader(fs);
  gl.useProgram(p);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);const loc=gl.getAttribLocation(p,"pos");gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
  const u=Object.fromEntries(["tex","center","bodySize","shape","fx","time","flip","tint"].map(k=>[k,gl.getUniformLocation(p,k)]));gl.uniform1i(u.tex,0);
  let source=null;
  function setSource(c){source=c;gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);}
  function draw(s,q,still=false){
   if(!source)throw Error("画像が未選択です");
   if(canvas.width!==s.size||canvas.height!==s.size){canvas.width=s.size;canvas.height=s.size;}
   gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
   const m=still?UnitModel.pose("idle",s.family,0,0):UnitModel.pose(s.motion,s.family,q,s.intensity);
   const fit=.57*s.scale/Math.max(source.width,source.height),w=source.width*fit,h=source.height*fit;
   gl.uniform2f(u.center,.34+m.x,.82+m.y);gl.uniform2f(u.bodySize,w,h);gl.uniform4f(u.shape,m.sx,m.sy,m.angle,m.warp);gl.uniform4f(u.fx,m.reach,m.glow,m.alpha,UnitModel.families.indexOf(s.family));gl.uniform1f(u.time,q);gl.uniform1f(u.flip,s.flip?1:0);
   const c=parseInt(s.color.slice(1),16);gl.uniform3f(u.tint,(c>>16&255)/255,(c>>8&255)/255,(c&255)/255);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
   if(gl.isContextLost())throw Error("WebGLコンテキストが失われました。再読み込みしてください");return canvas;
  }
  return {setSource,draw};
 }
 return {create,vertex,fragment};
})();