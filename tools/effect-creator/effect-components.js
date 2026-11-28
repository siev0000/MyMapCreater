
(function(root,factory){const api=factory();if(typeof module!=="undefined")module.exports=api;else root.EffectComponents=api;})(globalThis,function(){
"use strict";
const deepFreeze=x=>{if(x&&typeof x==="object"&&!Object.isFrozen(x)){Object.values(x).forEach(deepFreeze);Object.freeze(x)}return x};
const library=deepFreeze([{"id":"fire-convergence","version":1,"name":"炎・螺旋収束","category":"収束","view":"TOP","duration":2.268,"description":"旧CS252の旋回収束を抽出。","body":"float q0=q;q=q0*.81;if(q<=0.||q>=1.)return vec4(0.);vec4 v=vec4(0.);float build=smoothstep(.015,.16,q)*(1.-smoothstep(.74,.81,q)),g=phase(q,.03,.77),r=length(p),a=atan(p.y,p.x);float n=lfFlow(p*8.,vec2(0.,4.),t);float spin=5.*(a+3.8*r)+1.2*(n-.5)-t*TAU*7.;float arms=(1.-smoothstep(.32,.97,abs(sin(spin*.5))))*(.55+.5*n);float env=smoothstep(.055,.22,r)*(1.-smoothstep(.68,.86,r))*build;float band=.6+.4*sin(r*26.+t*TAU*9.+n*2.);float z=arms*env*(.65+.35*band);v=vec4(firePalette(sat(z+.10*n)),sat(z));vec4 core=fm(p,vec2(0.),.08+.30*g,t,15.);core.a*=build;v=over(v,core);return v;","dependencies":["fire-common@1"],"params":[]},{"id":"fire-burst","version":1,"name":"炎・球状爆発","category":"爆発","view":"BOTH","duration":0.7,"description":"密度のある爆炎。","body":"return denseBurst(p,vec2(0.),q,.79,t,23.);","dependencies":["fire-common@1"],"params":[]},{"id":"fire-ring","version":1,"name":"炎・拡大環","category":"炎","view":"TOP","duration":0.728,"description":"拡大する炎環。","body":"vec4 w=fr(p,vec2(0.),.09+.69*fq(q),.09,t,9.);w.a*=sin(3.14159*q);return w;","dependencies":["fire-common@1"],"params":[]},{"id":"charge","version":1,"name":"エネルギー収束","category":"チャージ","view":"BOTH","duration":0.8,"description":"粒子が中心へ集まり発光。","body":"return tone(charge(p,vec2(0.),q,.55)*1.8+ball(p,vec2(0.),.045+.12*q)*smoothstep(0.,.1,q),uColor);","dependencies":["fire-common@1"],"params":[]},{"id":"compression","version":1,"name":"爆発前の圧縮","category":"チャージ","view":"BOTH","duration":0.6,"description":"炎の圧縮と白熱。","body":"vec4 v=fm(p,vec2(0.),mix(.28,.018,q),t,19.);v.rgb=mix(v.rgb,vec3(1.,.98,.86),smoothstep(.20,.94,q));v.a*=smoothstep(0.,.08,q)*(1.-smoothstep(.95,1.,q));return v;","dependencies":["fire-common@1"],"params":[]},{"id":"plasma-projectile","version":1,"name":"電漿砲弾","category":"飛翔","view":"SIDE","duration":0.15,"description":"独立した白青色の球状弾。軌道は配置設定。","body":"vec2 pos=p;pos.x/=1.25;float n=lfFlow(pos*28.,vec2(5.,0.),t),d=length(pos)/.185;float edge=1.-smoothstep(.72,1.12,d+(n-.5)*.22),core=1.-smoothstep(.12,.78,d),halo=(1.-smoothstep(.82,1.65,d))*.35;return vec4(mix(vec3(.22,.51,1.),vec3(.96,1.,1.),sat(core+.25*n)),sat(edge*.95+halo));","dependencies":["fire-common@1"],"params":[]},{"id":"plasma-burst","version":1,"name":"電漿爆発","category":"爆発","view":"BOTH","duration":0.8,"description":"白青色の電漿の炸裂。","body":"float g=fq(q),e=smoothstep(0.,.04,q)*(1.-smoothstep(.28,1.,q));float n=lfFlow(p*24.,vec2(0.,3.),t),d=length(p)/(.035+.29*g)+(n-.5)*.36;return vec4(mix(vec3(.20,.50,1.),vec3(.96,1.,1.),sat((1.-smoothstep(.05,.72,d))*(1.-smoothstep(.22,.75,q))+.23*n)),sat((1.-smoothstep(.55,1.17,d))*e*1.35));","dependencies":["fire-common@1"],"params":[]},{"id":"fire-projectile","version":1,"name":"火炎弾","category":"飛翔","view":"SIDE","duration":0.7,"description":"炎の弾体。軌道は配置設定。","body":"return fm(p,vec2(0.),.15,t,3.);","dependencies":["fire-common@1"],"params":[]},{"id":"fire-wall","version":1,"name":"炎壁","category":"炎","view":"SIDE","duration":1.5,"description":"地面から形成される炎壁。","body":"float g=smoothstep(.01,.25,q);vec4 v=lfWall(vec2(p.x,(p.y+.64)/max(.025,g)-.64),t);v.a*=smoothstep(0.,.08,q)*(1.-smoothstep(.85,1.,q));return v;","dependencies":["fire-common@1"],"params":[]},{"id":"fire-plume","version":1,"name":"火柱","category":"炎","view":"SIDE","duration":1.2,"description":"上向きに伸びる炎。","body":"float g=fq(phase(q,0.,.35));vec4 v=lfPlume(p,vec2(0.,-.64),vec2(0.,-.64+1.2*g),.25*g,t,6.);v.a*=gate(q,0.,1.);return v;","dependencies":["fire-common@1"],"params":[]},{"id":"fire-vortex","version":1,"name":"炎竜巻","category":"炎","view":"SIDE","duration":2,"description":"既存の炎竜巻共通関数。","body":"vec4 v=lfVortex(p,t,fq(phase(q,0.,.30)));v.a*=gate(q,0.,1.);return v;","dependencies":["fire-common@1"],"params":[]},{"id":"ground-smoke","version":1,"name":"地表残煙","category":"煙","view":"SIDE","duration":2,"description":"固定発煙点から繰り返し上昇する半透明煙。","body":"float mass=0.,shade=0.;for(int i=0;i<12;i++){float k=float(i),lane=mod(k,6.),x=(lane-2.5)/2.5;float age=fract(q*2.35+floor(k/6.)*.5+hash(vec2(lane,15.))*.26);float born=smoothstep(0.,.12,q-age/2.35);vec2 c=vec2(x*.57+.065*sin(age*5.+k),-.60+age*.95);vec2 w=(p-c)/vec2(.11+.105*age,.10+.18*age);float n=lfFlow(w*3.2+k,vec2(.3,1.8),t);float a=(1.-smoothstep(.43,1.19,length(w)+(n-.5)*.55))*sin(3.14159*age)*born;mass=max(mass,a);shade=max(shade,a*n);}return vec4(mix(vec3(.075,.067,.062),vec3(.29,.27,.25),shade),mass*smoothstep(.055,.19,q)*(1.-smoothstep(.86,1.,q))*smoothstep(-.655,-.565,p.y)*.72);","dependencies":["fire-common@1"],"params":[]},{"id":"napalm-cloud","version":1,"name":"ナパーム爆炎雲（複合）","category":"爆発","view":"SIDE","duration":2.56,"description":"CS253の爆炎・残煙・残留燃焼の複合部品。個別分離は後続。","body":"return napalmRoll(p,vec2(0.,-.47),q,t);","dependencies":["fire-common@1","napalm-roll@1"],"params":[]},{"id":"shockwave","version":1,"name":"地表衝撃波","category":"衝撃波","view":"BOTH","duration":0.65,"description":"地表の拡大波。SIDEは横1:縦0.34。","body":"vec2 rr=vec2(.03+.8*fq(q),(.03+.8*fq(q))*squash);float z=ring(p,vec2(0.),rr,.008)*sin(3.14159*q);return tone(z,uColor);","dependencies":["fire-common@1"],"params":[{"id":"squash","name":"縦横比","min":0.15,"max":1,"default":0.34,"step":0.01}]}]),shared="// 炎収束 / CS 252 / 個別改修版\nconst float LEVEL=5.0, POWER=1.40, LOOP=0., MAGIC_SEED=3.45240, FAMILY=1.0;\nvarying vec2 vUv;\nuniform float uTime,uProgress,uSize,uGlow,uSeed,uAspect,uDuration;\nuniform vec2 uResolution;\nuniform vec3 uColor,uCore;\n// @param uNoise 1 0 3 0.05\n// @param uDensity 1 0.1 3 0.05\n// @param uInner 1 0 3 0.05\n// @param uOuter 1 0 3 0.05\nuniform float uNoise;\nuniform float uDensity;\nuniform float uInner;\nuniform float uOuter;\nconst float TAU=6.2831853;\nfloat sat(float x){return clamp(x,0.,1.);}\nfloat hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7))+uSeed*.013+MAGIC_SEED)*43758.5453);}\nfloat noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}\nfloat fb(vec2 p){return .57*noise(p)+.28*noise(p*2.03)+.15*noise(p*4.13);}\nvec2 dir2(float a){return vec2(cos(a),sin(a));}\nfloat seg(vec2 p,vec2 a,vec2 b){vec2 v=b-a;return length(p-a-v*sat(dot(p-a,v)/max(dot(v,v),.00001)));}\nfloat glw(float d,float w){w=max(w,.003);return uInner*exp(-d/w)+uGlow*uOuter*.70*exp(-d/(w*4.));}\nfloat ball(vec2 p,vec2 c,float r){float d=length(p-c)/max(.01,r);return exp(-d*d*3.)*uInner+exp(-d*d)*uGlow*uOuter*.55;}\nfloat ring(vec2 p,vec2 c,vec2 r,float w){r=max(r,vec2(.015));return glw(abs(length((p-c)/r)-1.)*min(r.x,r.y),w);}\nfloat gate(float q,float a,float b){if(q<=a||q>=b)return 0.;float f=(q-a)/(b-a);return smoothstep(0.,.13,f)*(1.-smoothstep(.55,1.,f));}\nfloat phase(float q,float a,float b){return sat((q-a)/max(.001,b-a));}\nvec3 rainbow(float a){return .55+.45*cos(TAU*(a+vec3(0.,.667,.333)));}\nvec4 light(float z){return vec4(mix(uColor,uCore,smoothstep(.6,1.65,z)),sat(z));}\nvec4 tone(float z,vec3 c){return vec4(mix(c,uCore,smoothstep(.72,1.9,z)),sat(z));}\nvec4 over(vec4 a,vec4 b){float c=b.a+a.a*(1.-b.a);return vec4((b.rgb*b.a+a.rgb*a.a*(1.-b.a))/max(c,.0001),c);}\nfloat shell(vec2 p,vec2 a,vec2 r,float t){vec2 v=(p-a)/max(r,vec2(.02));float n=fb(v*3.4+dir2(TAU*t)*.37);return 1.-smoothstep(.59,1.12,length(v)+(.5-n)*.38*uNoise);}\nfloat spark(vec2 p,vec2 c,float f,float radius,float seed){if(f<=0.||f>=1.)return 0.;float z=0.;for(int j=0;j<20;j++){float k=float(j);if(k>=6.+LEVEL*1.8*uDensity)break;float a=TAU*hash(vec2(k,seed)),r=radius*(.45+.55*hash(vec2(k,seed+1.)))*sqrt(f);vec2 d=dir2(a),v=c+d*r;z+=glw(seg(p,v-d*.045*(1.-f),v),.005)*(.5+.5*hash(vec2(k,seed+3.)));}return z*(1.-smoothstep(.45,1.,f));}\nfloat charge(vec2 p,vec2 c,float f,float r){if(f<=0.||f>=1.)return 0.;float z=0.;for(int i=0;i<8;i++){float k=float(i),a=TAU*hash(vec2(k,31.))+f*.8;z+=ball(p,c+dir2(a)*r*(1.-f)*(.4+.6*hash(vec2(k,19.))),.015);}return z*gate(f,0.,1.)*.7;}\nfloat cone(vec2 p,vec2 a,vec2 b,float w){vec2 v=b-a;float u=sat(dot(p-a,v)/max(dot(v,v),.00001));return glw(length(p-mix(a,b,u)),w*(.3+.7*sin(3.14159*u)));}\nfloat shard(vec2 p,vec2 c,float a,float size){vec2 v=p-c;v=vec2(dot(v,dir2(a)),dot(v,dir2(a+1.5707963)))/max(.02,size);float d=abs(v.x)*.7+abs(v.y)*2.1;return (1.-smoothstep(.79,1.05,d))*.55+glw(abs(d-1.)*size,.0045)*.7;}\nfloat flame(vec2 p,vec2 a,float h,float w,float t){vec2 v=p-a;float y=v.y/max(.05,h);float x=v.x-.07*sin(y*8.-t*TAU*2.)*uNoise;float width=w*max(.08,1.-sat(y))*(.8+.2*sin(y*18.-t*TAU*3.));float d=abs(x)/max(.015,width);float mask=smoothstep(-.10,.06,y)*(1.-smoothstep(.78,1.05,y));return mask*(exp(-d*d*2.)+.35*exp(-d*d*.45))*uInner;}\nfloat loopEnv(float q){return LOOP>0.?1.:smoothstep(0.,.10,q)*(1.-smoothstep(.73,1.,q));}\n// Same four-octave value noise and density-based color as the GLSL basic flame.\nfloat lfHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7))+uSeed)*43758.5453);}\nfloat lfNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(lfHash(i),lfHash(i+vec2(1.,0.)),f.x),mix(lfHash(i+vec2(0.,1.)),lfHash(i+vec2(1.,1.)),f.x),f.y);}\nfloat lfFB(vec2 p){return lfNoise(p)*.55+lfNoise(p*2.1)*.28+lfNoise(p*4.3)*.12+lfNoise(p*8.)*.05;}\nfloat lfFlow(vec2 p,vec2 speed,float t){if(LOOP<.5)return lfFB(p-speed*t);float f=fract(t);return mix(lfFB(p-speed*f),lfFB(p-speed*(f-1.)),smoothstep(0.,1.,f));}\nvec3 firePalette(float heat){\n heat=sat(heat);\n vec3 col=mix(vec3(.70,.055,.012),vec3(1.,.30,.018),smoothstep(.04,.60,heat));\n col=mix(col,vec3(1.,.76,.13),smoothstep(.45,.84,heat));\n return mix(col,vec3(1.,.96,.76),smoothstep(.74,1.03,heat)*.93);\n}\nvec4 lfColor(float z){return vec4(firePalette(z),sat(z));}\nvec4 lfPlume(vec2 p,vec2 a,vec2 b,float w,float t,float seed){\n vec2 d=b-a;float len=length(d);if(len<.015||w<.005)return vec4(0.);vec2 ax=d/len,v=p-a;float h=dot(v,ax)/len,x=dot(v,vec2(-ax.y,ax.x))/w;\n if(h<-.16||h>1.10||abs(x)>1.7)return vec4(0.);\n float u=sat(h);float bend=(lfFlow(vec2(h*3.4,seed),vec2(0.,-2.6),t)-.5)*.75*uNoise*smoothstep(0.,.16,h);\n float n=lfFlow(vec2(x*2.4+seed,h*3.8),vec2(0.,3.4),t);\n float broad=lfFlow(vec2(h*4.5,seed+3.),vec2(0.,-2.1),t);\n float width=(.68+.24*sin(3.14159*u))*(1.-.30*u)*(.70+.54*broad);\n float tip=(h-.65)/.40;float cap=sqrt(max(0.,1.-max(0.,tip)*max(0.,tip)));\n float silhouette=abs(x+bend)/max(.08,width*cap)+(n-.50)*.54*uNoise;\n float envelope=(1.-smoothstep(.53,1.12,silhouette))*smoothstep(-.13,.08,h)*(1.-smoothstep(.77+.16*n,1.06,h));\n float detail=lfFlow(vec2((x+bend)*3.8+seed,h*5.1),vec2(0.,4.5),t);\n float density=envelope*(.42+.76*n)*(.65+.44*detail);\n vec3 col=firePalette(sat((1.-min(1.,abs(x+bend)/max(.08,width*cap))*.74)*(.53+.75*n+.18*detail)-.08*u));\n return vec4(col,sat(density*1.13));\n}\nvec4 lfWall(vec2 p,float t){\n float x=p.x;float peaks=lfFlow(vec2(x*4.8,13.),vec2(0.,-2.),t);float h=.43+.85*peaks;\n float y=(p.y+.64)/h;float n=lfFlow(p*vec2(5.5,4.6),vec2(0.,4.),t);float top=1.+.18*(n-.5)*uNoise;\n float side=1.-smoothstep(.60,.84,abs(x)+(n-.5)*.10);float base=smoothstep(-.12,.15,y);float tip=1.-smoothstep(top-.34,top,y);\n float density=side*base*tip*(.44+.67*n)*mix(1.,.65+.35*n,smoothstep(.30,.95,y));\n vec3 c=firePalette(sat(density*1.1));return vec4(c,sat(density*1.1));\n}\nvec4 lfVortex(vec2 p,float t,float g){if(g<.02)return vec4(0.);float h=(p.y+.64)/(1.35*g);if(h<-.06||h>1.08)return vec4(0.);float x=p.x;float r=(.12+.34*sat(h))*g;float angle=h*TAU*2.-t*TAU*3.;float center=cos(angle)*r;float n=lfFlow(vec2(x*8.+sin(angle)*.6,h*7.),vec2(0.,5.),t);float w=(.135+.11*sat(h))*g;float bend=(n-.5)*w*1.2*uNoise;float band=1.-smoothstep(w*.15,w,abs(x-center+bend));float back=1.-smoothstep(w*.15,w,abs(x+center+bend));float mask=smoothstep(-.035,.09,h)*(1.-smoothstep(.77,1.04,h));float spiral=max(band*(.76+.24*sin(angle)),back*(.76-.24*sin(angle)));float volume=(1.-smoothstep(r*.35,r+w*.65,abs(x+bend)))*smoothstep(.18,.80,n)*.65;vec4 core=lfPlume(p,vec2(0.,-.64),vec2(.045*sin(t*TAU),-.64+1.32*g),.30*g,t,5.);vec4 wrap=lfColor(max(spiral,volume)*mask*(.4+.9*n));return over(core,wrap);}\nfloat fe(float q,float a,float b){return gate(q,a,b);}\nfloat fq(float f){return 1.-pow(1.-sat(f),3.);}\nvec4 fm(vec2 p,vec2 c,float r,float t,float seed){if(r<.009)return vec4(0.);vec2 v=(p-c)/r;float l=length(v);if(l>1.4)return vec4(0.);float n=lfFlow(v*3.8+seed,vec2(0.,3.),t);float d=l+(n-.5)*.45*uNoise;float z=(1.-smoothstep(.48,1.17,d))*(.40+.9*n);return lfColor(z);}\nvec4 fr(vec2 p,vec2 c,float r,float w,float t,float seed){if(r<.01)return vec4(0.);vec2 v=p-c;float l=length(v);float n=lfFlow(v*11.+seed,vec2(0.,3.),t);float d=abs(l-r+(n-.5)*w*.85*uNoise);return lfColor((1.-smoothstep(w*.20,w,d))*(.4+.9*n));}\nvec4 fp(vec2 p,vec2 c,float f,float r,float squash){if(f<=0.||f>=1.)return vec4(0.);vec2 v=(p-c)/vec2(1.,squash);float d=abs(length(v)-r*fq(f));return lfColor((1.-smoothstep(.006,.025,d))*sin(3.14159*f));}\nvec4 fc(vec2 p,vec2 c,float q,float stop,float r){float f=phase(q,0.,stop);return lfColor(charge(p,c,f,r)*1.4+ball(p,c,.045+.07*f)*fe(q,0.,stop+.06));}\nvec4 fx(vec2 p,vec2 c,float f,float r,float t,float seed){if(f<=0.||f>=1.)return vec4(0.);float g=fq(f),rad=r*(.12+.70*g);vec4 v=fm(p,c,rad,t,seed);v.a*=1.-smoothstep(.28,1.,f);for(int i=0;i<7;i++){float k=float(i),a=k*TAU/7.+hash(vec2(k,seed))*.55;vec2 b=c+dir2(a)*rad*.57;vec4 w=fm(p,b,rad*(.32+.16*hash(vec2(k,seed+1.))),t,k+seed);w.a*=sin(3.14159*f)*(1.-smoothstep(.65,1.,f));v=over(v,w);}return over(v,lfColor(spark(p,c,f,r,seed)*.65));}\nvec4 fj(vec2 p,vec2 a,vec2 b,float w,float t,float spread){vec4 v=vec4(0.);for(int i=0;i<5;i++){float k=float(i),s=(k-2.)/2.;v=over(v,lfPlume(p,a+vec2(0.,s*.035),b+vec2(0.,s*spread),w,t+k*.07,k+8.));}return v;}\nvec4 fs(vec2 p,vec2 c,vec2 r,float t,float seed){vec2 v=(p-c)/max(r,vec2(.01));float n=lfFlow(v*4.+seed,vec2(.4,1.),t);float a=(1.-smoothstep(.45,1.15,length(v)+(n-.5)*.55))*(.35+.65*n);return vec4(mix(vec3(.06,.055,.055),vec3(.48,.44,.42),n),a);}\nvec4 fl(vec2 p,vec2 root,float f,float width,float h,float seed,float count){if(f<=0.||f>=1.)return vec4(0.);vec4 v=vec4(0.);for(int i=0;i<18;i++){float k=float(i);if(k>=count)break;float u=phase(f,hash(vec2(k,seed))*.2,.95);vec2 c=root+vec2((hash(vec2(k,seed+2.))-.5)*2.*width*u,4.*u*(1.-u)*h*(.55+.45*hash(vec2(k,seed+4.))));vec4 w=fm(p,c,.035+.035*hash(vec2(k,seed+5.)),f,k+seed);w.a*=sin(3.14159*u);v=over(v,w);}return v;}\nvec4 fpl(vec2 p,vec2 c,float r,float t){if(r<.01)return vec4(0.);vec2 v=(p-c)/r;float d=length(v),n=lfFlow(v*4.,vec2(0.,2.),t);float a=(1.-smoothstep(.45,1.08,d))*(.65+.35*n);float arc=(1.-smoothstep(.025,.11,abs(d-.9-.055*sin(atan(v.y,v.x)*13.-t*28.))))*(.4+.6*n);return vec4(mix(vec3(.58,.24,1.),vec3(.95,.89,1.),sat(a+arc*.6)),sat(a+arc*.65));}\nvec4 fblack(vec4 v){v.rgb=mix(vec3(.045,.019,.060),vec3(.38,.19,.45),sat(v.a*.65));return v;}\nvec4 fgold(vec4 v){v.rgb=mix(vec3(1.,.64,.13),vec3(1.,.98,.82),sat(v.a));return v;}\n\nvec4 denseBurst(vec2 p,vec2 c,float f,float r,float t,float seed){\n if(f<=0.||f>=1.)return vec4(0.);float g=fq(f),e=smoothstep(0.,.065,f)*(1.-smoothstep(.44,1.,f));vec4 v=vec4(0.);float rad=r*(.13+.72*g);\n for(int i=0;i<8;i++){float k=float(i),a=k*TAU/8.+hash(vec2(k,seed))*.45;vec2 b=c+dir2(a)*rad*.47;vec4 w=fm(p,b,rad*(.40+.16*hash(vec2(k,seed+1.))),t,k+seed);w.a*=e;v=over(v,w);}\n vec4 w=fm(p,c,rad*.76,t,seed+11.);w.a*=e;return over(v,w);\n}\nvec4 denseSmoke(vec2 p,vec2 c,vec2 r,float t,float seed){\n vec2 v=(p-c)/max(r,vec2(.01));float n=lfFlow(v*3.6+seed,vec2(.4,2.),t);float det=lfFlow(v*8.2+seed,vec2(.3,3.4),t);float d=length(v)+(n-.5)*.46;float a=(1.-smoothstep(.62,1.13,d))*(.83+.17*det);vec3 color=mix(vec3(.055,.047,.043),vec3(.27,.23,.20),sat((n-.28)*1.4+det*.23));return vec4(color,a);\n}\nvec4 rollingBlast(vec2 p,vec2 root,float f,float t,float huge){\n if(f<=0.||f>=1.)return vec4(0.);\n float g=fq(f),e=smoothstep(0.,.055,f)*(1.-smoothstep(.72,1.,f));vec4 v=vec4(0.);\n for(int i=0;i<10;i++){float k=float(i),j=hash(vec2(k,31.)),side=hash(vec2(k,11.))*2.-1.;float rise=phase(f,k*.018,.95);vec2 c=root+vec2(side*(.12+.41*g),(.18+.92*j)*g);vec2 r=vec2(.23+.17*j,.23+.15*j)*(.45+.55*g);vec4 w=denseSmoke(p,c,r,t,k+23.);w.a*=e*smoothstep(0.,.10,rise)*mix(1.,.18,huge);v=over(v,w);}\n for(int i=0;i<9;i++){float k=float(i),j=hash(vec2(k,72.)),side=hash(vec2(k,13.))*2.-1.;float u=phase(f,k*.027,.79+k*.016);vec2 c=root+vec2(side*(.05+.43*g),(.14+.86*j)*g);float rad=(.19+.20*j)*(.25+.75*fq(u));vec4 w=fm(p,c,rad,t,k+41.);float n=lfFlow((p-c)*19.+k,vec2(0.,4.),t);w.rgb=firePalette(sat((.86-.65*length(p-c)/max(.02,rad))+.33*n));w.a*=smoothstep(0.,.10,u)*(1.-smoothstep(.62,1.,u))*e;v=over(v,w);}\n for(int i=0;i<4;i++){float k=float(i),side=k<2.?-1.:1.,j=hash(vec2(k,53.));vec2 c=root+vec2(side*(.27+.20*j)*g,(.38+.54*j)*g);vec4 w=denseSmoke(p,c,vec2(.18,.22)*(.35+.65*g),t,k+81.);w.a*=smoothstep(.12,.38,f)*(1.-smoothstep(.78,1.,f))*.90*mix(1.,.20,huge);v=over(v,w);}\n return v;\n}\nvec4 eruptionScene(vec2 p,float t,float q,float big){\n if(q<=0.||q>=1.)return vec4(0.);vec2 a=vec2(0.,-.62);float ch=phase(q,.025,.34),g=fq(phase(q,.34,.51)),f=phase(q,.34,1.);vec4 v=vec4(0.);float z=0.;\n for(int i=0;i<7;i++){float k=float(i),side=mod(k,2.)*2.-1.,len=(.21+.36*hash(vec2(k,42.)))*mix(.72,1.,big)*ch;vec2 c=a+vec2(side*len,.04*(hash(vec2(k,21.))-.5));vec2 m=mix(a,c,.52)+vec2(0.,.052*sin(k*2.));z+=1.-smoothstep(.008,.026,seg(p,a,m));z+=1.-smoothstep(.008,.024,seg(p,m,c));}\n v=vec4(firePalette(.55+.40*ch),sat(z)*smoothstep(.02,.10,q)*(1.-smoothstep(.39,.69,q)));\n float width=mix(.25,.43,big),height=mix(.86,1.35,big);float e=fe(q,.33,1.);\n for(int i=0;i<7;i++){float k=float(i),side=hash(vec2(k,62.))*2.-1.,j=hash(vec2(k,17.)),u=phase(q,.35+k*.025,.96);vec2 c=a+vec2(side*width*(.4+.65*g),height*(.43+.49*j)*g+.06*u);vec4 w=denseSmoke(p,c,vec2(.20+.15*big,.25+.09*big)*(.33+.67*g),t,k+19.);w.a*=smoothstep(0.,.16,u)*(1.-smoothstep(.72,1.,u))*smoothstep(.34,.49,q);v=over(v,w);}\n for(int i=0;i<5;i++){float k=float(i),x=(k-2.)/2.;vec4 w=lfPlume(p,a+vec2(x*width*.28,0.),a+vec2(x*width*.9,height*g*(.70+.30*cos(k))),width*.74*g,t,k);w.a*=e;v=over(v,w);}\n return over(v,fl(p,a,f,mix(.44,.72,big),height,17.,mix(9.,15.,big)));\n}\n\n",napalm="vec4 napalmRoll(vec2 p,vec2 root,float h,float t){\n if(h<=0.||h>=1.)return vec4(0.);\n vec2 pos=p-root;\n float spread=1.-pow(1.-phase(h,0.,.27),3.);\n float lift=phase(h,.08,.72);\n float appear=smoothstep(0.,.045,h),endFade=1.-smoothstep(.86,1.,h);\n float flameFade=appear*(1.-smoothstep(.51,.76,h));\n float smokeFade=smoothstep(.055,.19,h)*endFade;\n // Fresh smoke originates at fixed ground locations; age controls rising and widening.\n float groundSmoke=0.;float groundShade=0.;\n for(int i=0;i<12;i++){\n  float k=float(i),lane=mod(k,6.),x=(lane-2.5)/2.5;\n  float age=fract(h*2.35+floor(k/6.)*.5+hash(vec2(lane,15.))*.26);\n  float born=smoothstep(.0,.12,h-age/2.35);\n  vec2 center=vec2(x*.57*spread+.065*sin(age*5.+k),.015+age*.72);\n  vec2 radii=vec2(.11+.105*age,.10+.18*age);\n  vec2 w=(pos-center)/radii;\n  float n=lfFlow(w*3.2+k,vec2(.3,1.8),t);\n  float a0=(1.-smoothstep(.43,1.19,length(w)+(n-.5)*.55))*sin(3.14159*age)*born;\n  groundSmoke=max(groundSmoke,a0);\n  groundShade=max(groundShade,a0*n);\n }\n float groundMask=smoothstep(-.055,.035,pos.y);\n vec4 v=vec4(mix(vec3(.075,.067,.062),vec3(.29,.27,.25),groundShade),groundSmoke*smokeFade*groundMask*.72);\n // Broad contiguous billowing front. Rotate each local noise field as its lobe rises.\n float mass=0.;float heat=0.;float soot=0.;\n for(int i=0;i<9;i++){\n  float k=float(i),side=(k-4.)/4.;\n  float jitter=hash(vec2(k,31.));\n  float age=phase(h,.012*abs(side),.58+.10*jitter);\n  float up=1.-pow(1.-age,2.);\n  vec2 center=vec2(side*(.12+.47*spread),.055+(.22+.35*jitter)*up+.29*lift);\n  vec2 radii=vec2(.105+.17*spread,.085+.20*spread+.07*jitter);\n  vec2 w=(pos-center)/radii;\n  float turn=sign(side+.01)*(age*4.6+.35*jitter);\n  float cs=cos(turn),sn=sin(turn);vec2 rot=vec2(cs*w.x-sn*w.y,sn*w.x+cs*w.y);\n  float n=lfFlow(rot*3.0+k*5.,vec2(.3,1.9),t);\n  float detail=lfFlow(rot*7.0+k*2.,vec2(.1,3.1),t);\n  float shape=1.-smoothstep(.65,1.19,length(w)+(n-.5)*.60+(detail-.5)*.17);\n  float cold=smoothstep(.25,.70,h)* (1.-smoothstep(-.85,.55,w.y));\n  float pockets=smoothstep(.46,.75,n+.15*detail);\n  float fire=shape*(1.-.76*cold);\n  mass=max(mass,fire);\n  heat=max(heat,fire*sat(.26+.68*n+.33*detail-.22*length(w)));\n  soot=max(soot,shape*max(pockets*.62,cold));\n }\n vec3 flameCol=firePalette(sat(heat*1.28));\n // The lifted flame cloud has dark folds, not a collection of opaque orange circles.\n float fireAlpha=mass*flameFade*groundMask;\n v=over(v,vec4(flameCol,fireAlpha));\n float fold=soot*appear*(1.-smoothstep(.74,1.,h))*groundMask;\n v=over(v,vec4(mix(vec3(.055,.047,.042),vec3(.19,.16,.13),sat(heat)),fold*.72));\n // Residual low flames anchor the source of the continuous smoke.\n float n=lfFlow(vec2(pos.x*16.,pos.y*15.),vec2(0.,4.),t);\n float base=(1.-smoothstep(.48,.69,abs(pos.x)))*smoothstep(-.035,.015,pos.y)*(1.-smoothstep(.025,.075+.11*n,pos.y));\n float baseFire=base*appear*(1.-smoothstep(.67,.88,h))*(.5+.5*n);\n v=over(v,vec4(firePalette(.38+.58*n),baseFire));\n return v;\n}\n\n";
const MAX_PARTS=32,MAX_SOURCE=50000,SCHEMA=1;
const additionalBuiltins=deepFreeze([{"id":"napalm-cloud","version":2,"name":"ナパーム爆炎雲（複合）","category":"爆発","view":"SIDE","duration":2.56,"description":"膨張・乱流・煙・上昇・減衰を個別調整可能な爆炎雲。旧v1を保持。","body":"float h=q;vec2 root=vec2(0.,-.47);\n\n if(h<=0.||h>=1.)return vec4(0.);\n vec2 pos=(p-root)/blastScale;\n float spread=1.-pow(1.-phase(h,0.,.27/expansion),3.);\n float lift=phase(h,.08,.72);\n float appear=smoothstep(0.,.045,h),endFade=1.-smoothstep(.86,1.,h);\n float flameFade=appear*(1.-smoothstep(1.-.49*decay,1.-.24*decay,h));\n float smokeFade=smoothstep(.055,.19,h)*endFade;\n // Fresh smoke originates at fixed ground locations; age controls rising and widening.\n float groundSmoke=0.;float groundShade=0.;\n for(int i=0;i<12;i++){\n  float k=float(i),lane=mod(k,6.),x=(lane-2.5)/2.5;\n  float age=fract(h*2.35+floor(k/6.)*.5+hash(vec2(lane,15.))*.26);\n  float born=smoothstep(.0,.12,h-age/2.35);\n  vec2 center=vec2(x*.57*spread+.065*sin(age*5.+k),.015+age*.72*rise);\n  vec2 radii=vec2(.11+.105*age,.10+.18*age);\n  vec2 w=(pos-center)/radii;\n  float n=lfFlow(w*3.2+k,vec2(.3,1.8),t);\n  float a0=(1.-smoothstep(.43,1.19,length(w)+(n-.5)*.55*turbulence))*sin(3.14159*age)*born;\n  groundSmoke=max(groundSmoke,a0);\n  groundShade=max(groundShade,a0*n);\n }\n float groundMask=smoothstep(-.055,.035,pos.y);\n vec4 v=vec4(mix(vec3(.075,.067,.062),vec3(.29,.27,.25),groundShade),groundSmoke*smokeFade*groundMask*.72*smoke);\n // Broad contiguous billowing front. Rotate each local noise field as its lobe rises.\n float mass=0.;float heat=0.;float soot=0.;\n for(int i=0;i<9;i++){\n  float k=float(i),side=(k-4.)/4.;\n  float jitter=hash(vec2(k,31.));\n  float age=phase(h,.012*abs(side),.58+.10*jitter);\n  float up=1.-pow(1.-age,2.);\n  vec2 center=vec2(side*(.12+.47*spread),.055+((.22+.35*jitter)*up+.29*lift)*rise);\n  vec2 radii=vec2(.105+.17*spread,.085+.20*spread+.07*jitter);\n  vec2 w=(pos-center)/radii;\n  float turn=sign(side+.01)*(age*4.6*turbulence+.35*jitter);\n  float cs=cos(turn),sn=sin(turn);vec2 rot=vec2(cs*w.x-sn*w.y,sn*w.x+cs*w.y);\n  float n=lfFlow(rot*3.0+k*5.,vec2(.3,1.9),t);\n  float detail=lfFlow(rot*7.0+k*2.,vec2(.1,3.1),t);\n  float shape=1.-smoothstep(.65,1.19,length(w)+((n-.5)*.60+(detail-.5)*.17)*turbulence);\n  float cold=smoothstep(.25,.70,h)* (1.-smoothstep(-.85,.55,w.y));\n  float pockets=smoothstep(.46,.75,n+.15*detail);\n  float fire=shape*(1.-.76*cold);\n  mass=max(mass,fire);\n  heat=max(heat,fire*sat(.26+.68*n+.33*detail-.22*length(w)));\n  soot=max(soot,shape*max(pockets*.62,cold));\n }\n vec3 flameCol=firePalette(sat(heat*1.28));\n // The lifted flame cloud has dark folds, not a collection of opaque orange circles.\n float fireAlpha=mass*flameFade*groundMask;\n v=over(v,vec4(flameCol,fireAlpha));\n float fold=soot*appear*(1.-smoothstep(.74,1.,h))*groundMask;\n v=over(v,vec4(mix(vec3(.055,.047,.042),vec3(.19,.16,.13),sat(heat)),fold*.72*smoke));\n // Residual low flames anchor the source of the continuous smoke.\n float n=lfFlow(vec2(pos.x*16.,pos.y*15.),vec2(0.,4.),t);\n float base=(1.-smoothstep(.48,.69,abs(pos.x)))*smoothstep(-.035,.015,pos.y)*(1.-smoothstep(.025,.075+.11*n,pos.y));\n float baseFire=base*appear*(1.-smoothstep(.67,.88,h))*(.5+.5*n);\n if(residual)v=over(v,vec4(firePalette(.38+.58*n),baseFire));\n return v;\n","dependencies":["fire-common@1"],"params":[{"id":"blastScale","name":"爆発規模","type":"float","unit":"倍","min":0.4,"max":1.8,"default":1,"step":0.05},{"id":"expansion","name":"膨張速度","type":"float","unit":"倍","min":0.5,"max":2,"default":1,"step":0.05},{"id":"turbulence","name":"乱流の強さ","type":"float","unit":"倍","min":0,"max":2,"default":1,"step":0.05},{"id":"smoke","name":"煙の濃さ","type":"float","unit":"倍","min":0,"max":1,"default":1,"step":0.05},{"id":"rise","name":"上昇速度・高さ","type":"float","unit":"倍","min":0.3,"max":1.8,"default":1,"step":0.05},{"id":"decay","name":"炎の減衰時間","type":"float","unit":"倍","min":0.5,"max":1.5,"default":1,"step":0.05},{"id":"residual","name":"残留燃焼","type":"bool","default":true}]}]);
const extractedBuiltins=deepFreeze([{"id":"ground-smoke","version":2,"name":"地表残煙・連続上昇","category":"煙","view":"SIDE","duration":2.56,"description":"EFX-07：地表残煙・連続上昇の再利用部品。固定版。","body":"float h=q;vec2 root=vec2(0.,-.47);\n\n if(h<=0.||h>=1.)return vec4(0.);\n vec2 pos=(p-root)/blastScale;\n float spread=1.-pow(1.-phase(h,0.,.27/expansion),3.);\n float lift=phase(h,.08,.72);\n float appear=smoothstep(0.,.045,h),endFade=1.-smoothstep(.86,1.,h);\n \n float smokeFade=smoothstep(.055,.19,h)*endFade;\n // Fresh smoke originates at fixed ground locations; age controls rising and widening.\n float groundSmoke=0.;float groundShade=0.;\n for(int i=0;i<12;i++){\n  float k=float(i),lane=mod(k,6.),x=(lane-2.5)/2.5;\n  float age=fract(h*2.35+floor(k/6.)*.5+hash(vec2(lane,15.))*.26);\n  float born=smoothstep(.0,.12,h-age/2.35);\n  vec2 center=vec2(x*.57*spread+.065*sin(age*5.+k),.015+age*.72*rise);\n  vec2 radii=vec2(.11+.105*age,.10+.18*age);\n  vec2 w=(pos-center)/radii;\n  float n=lfFlow(w*3.2+k,vec2(.3,1.8),t);\n  float a0=(1.-smoothstep(.43,1.19,length(w)+(n-.5)*.55*turbulence))*sin(3.14159*age)*born;\n  groundSmoke=max(groundSmoke,a0);\n  groundShade=max(groundShade,a0*n);\n }\n float groundMask=smoothstep(-.055,.035,pos.y);\n vec4 v=vec4(mix(vec3(.075,.067,.062),vec3(.29,.27,.25),groundShade),groundSmoke*smokeFade*groundMask*.72*smoke);\n\nreturn v;","dependencies":["fire-common@1"],"params":[{"id":"blastScale","name":"爆発規模","type":"float","unit":"倍","min":0.4,"max":1.8,"default":1,"step":0.05},{"id":"expansion","name":"膨張速度","type":"float","unit":"倍","min":0.5,"max":2,"default":1,"step":0.05},{"id":"turbulence","name":"乱流の強さ","type":"float","unit":"倍","min":0,"max":2,"default":1,"step":0.05},{"id":"smoke","name":"煙の濃さ","type":"float","unit":"倍","min":0,"max":1,"default":1,"step":0.05},{"id":"rise","name":"上昇速度・高さ","type":"float","unit":"倍","min":0.3,"max":1.8,"default":1,"step":0.05}]},{"id":"fire-roll-cloud","version":1,"name":"巻き上がる爆炎","category":"爆発","view":"SIDE","duration":2.56,"description":"EFX-07：巻き上がる爆炎の再利用部品。固定版。","body":"float h=q;vec2 root=vec2(0.,-.47);\n\n if(h<=0.||h>=1.)return vec4(0.);\n vec2 pos=(p-root)/blastScale;\n float spread=1.-pow(1.-phase(h,0.,.27/expansion),3.);\n float lift=phase(h,.08,.72);\n float appear=smoothstep(0.,.045,h),endFade=1.-smoothstep(.86,1.,h);\n float flameFade=appear*(1.-smoothstep(1.-.49*decay,1.-.24*decay,h));\n float smokeFade=smoothstep(.055,.19,h)*endFade;\nfloat groundMask=smoothstep(-.055,.035,pos.y);\n // Broad contiguous billowing front. Rotate each local noise field as its lobe rises.\n float mass=0.;float heat=0.;float soot=0.;\n for(int i=0;i<9;i++){\n  float k=float(i),side=(k-4.)/4.;\n  float jitter=hash(vec2(k,31.));\n  float age=phase(h,.012*abs(side),.58+.10*jitter);\n  float up=1.-pow(1.-age,2.);\n  vec2 center=vec2(side*(.12+.47*spread),.055+((.22+.35*jitter)*up+.29*lift)*rise);\n  vec2 radii=vec2(.105+.17*spread,.085+.20*spread+.07*jitter);\n  vec2 w=(pos-center)/radii;\n  float turn=sign(side+.01)*(age*4.6*turbulence+.35*jitter);\n  float cs=cos(turn),sn=sin(turn);vec2 rot=vec2(cs*w.x-sn*w.y,sn*w.x+cs*w.y);\n  float n=lfFlow(rot*3.0+k*5.,vec2(.3,1.9),t);\n  float detail=lfFlow(rot*7.0+k*2.,vec2(.1,3.1),t);\n  float shape=1.-smoothstep(.65,1.19,length(w)+((n-.5)*.60+(detail-.5)*.17)*turbulence);\n  float cold=smoothstep(.25,.70,h)* (1.-smoothstep(-.85,.55,w.y));\n  float pockets=smoothstep(.46,.75,n+.15*detail);\n  float fire=shape*(1.-.76*cold);\n  mass=max(mass,fire);\n  heat=max(heat,fire*sat(.26+.68*n+.33*detail-.22*length(w)));\n  soot=max(soot,shape*max(pockets*.62,cold));\n }\n\nreturn vec4(firePalette(sat(heat*1.28)),mass*flameFade*groundMask);","dependencies":["fire-common@1"],"params":[{"id":"blastScale","name":"爆発規模","type":"float","unit":"倍","min":0.4,"max":1.8,"default":1,"step":0.05},{"id":"expansion","name":"膨張速度","type":"float","unit":"倍","min":0.5,"max":2,"default":1,"step":0.05},{"id":"turbulence","name":"乱流の強さ","type":"float","unit":"倍","min":0,"max":2,"default":1,"step":0.05},{"id":"rise","name":"上昇速度・高さ","type":"float","unit":"倍","min":0.3,"max":1.8,"default":1,"step":0.05},{"id":"decay","name":"炎の減衰時間","type":"float","unit":"倍","min":0.5,"max":1.5,"default":1,"step":0.05}]},{"id":"fire-roll-soot","version":1,"name":"爆炎内部の煤煙","category":"煙","view":"SIDE","duration":2.56,"description":"EFX-07：爆炎内部の煤煙の再利用部品。固定版。","body":"float h=q;vec2 root=vec2(0.,-.47);\n\n if(h<=0.||h>=1.)return vec4(0.);\n vec2 pos=(p-root)/blastScale;\n float spread=1.-pow(1.-phase(h,0.,.27/expansion),3.);\n float lift=phase(h,.08,.72);\n float appear=smoothstep(0.,.045,h),endFade=1.-smoothstep(.86,1.,h);\n \n float smokeFade=smoothstep(.055,.19,h)*endFade;\nfloat groundMask=smoothstep(-.055,.035,pos.y);\n // Broad contiguous billowing front. Rotate each local noise field as its lobe rises.\n float mass=0.;float heat=0.;float soot=0.;\n for(int i=0;i<9;i++){\n  float k=float(i),side=(k-4.)/4.;\n  float jitter=hash(vec2(k,31.));\n  float age=phase(h,.012*abs(side),.58+.10*jitter);\n  float up=1.-pow(1.-age,2.);\n  vec2 center=vec2(side*(.12+.47*spread),.055+((.22+.35*jitter)*up+.29*lift)*rise);\n  vec2 radii=vec2(.105+.17*spread,.085+.20*spread+.07*jitter);\n  vec2 w=(pos-center)/radii;\n  float turn=sign(side+.01)*(age*4.6*turbulence+.35*jitter);\n  float cs=cos(turn),sn=sin(turn);vec2 rot=vec2(cs*w.x-sn*w.y,sn*w.x+cs*w.y);\n  float n=lfFlow(rot*3.0+k*5.,vec2(.3,1.9),t);\n  float detail=lfFlow(rot*7.0+k*2.,vec2(.1,3.1),t);\n  float shape=1.-smoothstep(.65,1.19,length(w)+((n-.5)*.60+(detail-.5)*.17)*turbulence);\n  float cold=smoothstep(.25,.70,h)* (1.-smoothstep(-.85,.55,w.y));\n  float pockets=smoothstep(.46,.75,n+.15*detail);\n  float fire=shape*(1.-.76*cold);\n  mass=max(mass,fire);\n  heat=max(heat,fire*sat(.26+.68*n+.33*detail-.22*length(w)));\n  soot=max(soot,shape*max(pockets*.62,cold));\n }\n\nfloat fold=soot*appear*(1.-smoothstep(.74,1.,h))*groundMask;return vec4(mix(vec3(.055,.047,.042),vec3(.19,.16,.13),sat(heat)),fold*.72*smoke);","dependencies":["fire-common@1"],"params":[{"id":"blastScale","name":"爆発規模","type":"float","unit":"倍","min":0.4,"max":1.8,"default":1,"step":0.05},{"id":"expansion","name":"膨張速度","type":"float","unit":"倍","min":0.5,"max":2,"default":1,"step":0.05},{"id":"turbulence","name":"乱流の強さ","type":"float","unit":"倍","min":0,"max":2,"default":1,"step":0.05},{"id":"rise","name":"上昇速度・高さ","type":"float","unit":"倍","min":0.3,"max":1.8,"default":1,"step":0.05},{"id":"smoke","name":"煙の濃さ","type":"float","unit":"倍","min":0,"max":1,"default":1,"step":0.05}]},{"id":"fire-residual","version":1,"name":"地表残留燃焼","category":"炎","view":"SIDE","duration":2.56,"description":"EFX-07：地表残留燃焼の再利用部品。固定版。","body":"float h=q;if(h<=0.||h>=1.)return vec4(0.);vec2 pos=(p-vec2(0.,-.47))/blastScale;float appear=smoothstep(0.,.045,h);\n // Residual low flames anchor the source of the continuous smoke.\n float n=lfFlow(vec2(pos.x*16.,pos.y*15.),vec2(0.,4.),t);\n float base=(1.-smoothstep(.48,.69,abs(pos.x)))*smoothstep(-.035,.015,pos.y)*(1.-smoothstep(.025,.075+.11*n,pos.y));\n float baseFire=base*appear*(1.-smoothstep(.67,.88,h))*(.5+.5*n);\n\nreturn vec4(firePalette(.38+.58*n),baseFire*intensity);","dependencies":["fire-common@1"],"params":[{"id":"blastScale","name":"爆発規模","type":"float","unit":"倍","min":0.4,"max":1.8,"default":1,"step":0.05},{"id":"intensity","name":"燃焼強度","type":"float","unit":"倍","min":0,"max":1,"default":1,"step":0.05}]},{"id":"plasma-charge","version":1,"name":"電漿チャージ","category":"チャージ","view":"BOTH","duration":1.05,"description":"EFX-07：電漿チャージの再利用部品。固定版。","body":"float g=smoothstep(0.,1.,q),r=.025+(radius-.025)*g;float e=smoothstep(0.,.08,q);float z=0.;for(int i=0;i<12;i++){float k=float(i),u=fract(t*2.4+hash(vec2(k,19.))),ang=k*2.39996+t*TAU*1.5;vec2 dir=dir2(ang),pos=dir*(r+.28*(1.-u));z+=glw(seg(p,pos,pos+dir*.045),.007)*sin(3.14159*u);}float n=lfFlow(p*28.,vec2(5.,0.),t),d=length(p)/r,edge=1.-smoothstep(.72,1.12,d+(n-.5)*.22),core=1.-smoothstep(.12,.78,d),halo=(1.-smoothstep(.82,1.65,d))*.35;return over(vec4(.45,.75,1.,sat(z)*e*(1.-smoothstep(.82,1.,q))),vec4(mix(vec3(.22,.51,1.),vec3(.96,1.,1.),sat(core+.25*n)),sat(edge*.95+halo)*e));","dependencies":["fire-common@1"],"params":[{"id":"radius","name":"半径","type":"float","unit":"座標","min":0.04,"max":0.35,"default":0.185,"step":0.005}]},{"id":"plasma-projectile","version":2,"name":"電漿砲弾・尾光付き","category":"飛翔","view":"SIDE","duration":0.13,"description":"EFX-07：電漿砲弾・尾光付きの再利用部品。固定版。","body":"vec2 pos=p;pos.x/=1.25;float n=lfFlow(pos*28.,vec2(5.,0.),t),d=length(pos)/radius;float edge=1.-smoothstep(.72,1.12,d+(n-.5)*.22),core=1.-smoothstep(.12,.78,d),halo=(1.-smoothstep(.82,1.65,d))*.35;float x=-p.x,w=radius*.65;float tail=smoothstep(.025,.09,x)*(1.-smoothstep(.10,.29,x))*exp(-pow(p.y/max(.01,w*(1.-.65*sat(x/.29))),2.));return over(vec4(.35,.67,1.,tail*.48*tailPower),vec4(mix(vec3(.22,.51,1.),vec3(.96,1.,1.),sat(core+.25*n)),sat(edge*.95+halo)));","dependencies":["fire-common@1"],"params":[{"id":"radius","name":"半径","type":"float","unit":"座標","min":0.04,"max":0.35,"default":0.185,"step":0.005},{"id":"tailPower","name":"尾光","type":"float","unit":"倍","min":0,"max":1,"default":1,"step":0.05}]},{"id":"plasma-impact-sparks","version":1,"name":"電漿着弾火花","category":"放電","view":"BOTH","duration":0.8,"description":"EFX-07：電漿着弾火花の再利用部品。固定版。","body":"float g=1.-pow(1.-q,3.),fade=smoothstep(0.,.04,q)*(1.-smoothstep(.28,1.,q));float z=0.;for(int i=0;i<12;i++){float k=float(i),ang=k*TAU/12.+hash(vec2(k,42.))*.6;vec2 dir=dir2(ang);vec2 c=dir*(.04+radius*g)*(.65+.35*hash(vec2(k,18.)));z+=glw(seg(p,c,c-dir*.045*(1.-q)),.007)*sin(3.14159*q);}return vec4(.52,.82,1.,sat(z*intensity)*fade);","dependencies":["fire-common@1"],"params":[{"id":"radius","name":"拡散半径","type":"float","unit":"座標","min":0.1,"max":0.55,"default":0.27,"step":0.01},{"id":"intensity","name":"強度","type":"float","unit":"倍","min":0.1,"max":2,"default":1,"step":0.05}]},{"id":"electric-bolt","version":1,"name":"枝分かれ雷撃","category":"放電","view":"BOTH","duration":0.65,"description":"EFX-07：枝分かれ雷撃の再利用部品。固定版。","body":"vec2 a=vec2(-extent*.5,0.),b=vec2(extent*.5,0.);float g=sat(q*4.5);float env=smoothstep(0.,.08,q)*(1.-smoothstep(.35,1.,q));float z=ecBranching(p,a,b,18.,width,g,t);return tone(z*env*intensity,electricColor);","dependencies":["fire-common@1","electric-common@1"],"params":[{"id":"width","name":"電撃の太さ","type":"float","unit":"座標","min":0.003,"max":0.03,"default":0.012,"step":0.001},{"id":"extent","name":"長さ","type":"float","unit":"座標","min":0.2,"max":1.4,"default":1.1,"step":0.05},{"id":"intensity","name":"強度","type":"float","unit":"倍","min":0.1,"max":2,"default":1,"step":0.05},{"id":"electricColor","name":"雷の外光","type":"color","default":"#438aff"}]},{"id":"electric-fall","version":1,"name":"落雷本体","category":"放電","view":"SIDE","duration":0.65,"description":"EFX-07：落雷本体の再利用部品。固定版。","body":"vec2 a=vec2(0.,extent*.5),b=vec2(0.,-extent*.5);float g=sat(q*7.);float env=smoothstep(0.,.04,q)*(1.-smoothstep(.18,.8,q));float z=ecBranching(p,a,b,31.,width,g,t);return tone(z*env*intensity,electricColor);","dependencies":["fire-common@1","electric-common@1"],"params":[{"id":"width","name":"電撃の太さ","type":"float","unit":"座標","min":0.003,"max":0.03,"default":0.012,"step":0.001},{"id":"extent","name":"長さ","type":"float","unit":"座標","min":0.2,"max":1.4,"default":1.1,"step":0.05},{"id":"intensity","name":"強度","type":"float","unit":"倍","min":0.1,"max":2,"default":1,"step":0.05},{"id":"electricColor","name":"雷の外光","type":"color","default":"#438aff"}]},{"id":"electric-sparks","version":1,"name":"放射状火花","category":"放電","view":"BOTH","duration":0.55,"description":"EFX-07：放射状火花の再利用部品。固定版。","body":"return tone(ecSparks(p,vec2(0.),q,radius,19.,count)*intensity,electricColor);","dependencies":["fire-common@1","electric-common@1"],"params":[{"id":"radius","name":"拡散半径","type":"float","unit":"座標","min":0.05,"max":0.6,"default":0.3,"step":0.01},{"id":"count","name":"火花数","type":"int","min":1,"max":20,"default":10,"step":1},{"id":"intensity","name":"強度","type":"float","unit":"倍","min":0.1,"max":2,"default":1,"step":0.05},{"id":"electricColor","name":"雷の外光","type":"color","default":"#438aff"}]},{"id":"electric-wave","version":1,"name":"電撃衝撃波","category":"衝撃波","view":"BOTH","duration":0.7,"description":"EFX-07：電撃衝撃波の再利用部品。固定版。","body":"return tone(ecShock(p,vec2(0.),q,radius,squash,width,17.)*intensity,electricColor);","dependencies":["fire-common@1","electric-common@1"],"params":[{"id":"radius","name":"半径","type":"float","unit":"座標","min":0.08,"max":0.65,"default":0.38,"step":0.01},{"id":"squash","name":"縦横比","type":"float","unit":"倍","min":0.15,"max":1,"default":1,"step":0.01},{"id":"width","name":"電撃の太さ","type":"float","unit":"座標","min":0.003,"max":0.03,"default":0.012,"step":0.001},{"id":"intensity","name":"強度","type":"float","unit":"倍","min":0.1,"max":2,"default":1,"step":0.05},{"id":"electricColor","name":"雷の外光","type":"color","default":"#438aff"}]},{"id":"electric-contact","version":1,"name":"身体を走る電流","category":"放電","view":"SIDE","duration":0.9,"description":"EFX-07：身体を走る電流の再利用部品。固定版。","body":"float z=0.;float env=smoothstep(0.,.065,q)*(1.-smoothstep(.58,1.,q));for(int i=0;i<6;i++){if(i>=count)break;float k=float(i),side=mod(k,2.)*2.-1.,x=(k-2.5)*.115,delay=.035+k*.025,run=phase(q,delay,.34+delay);vec2 a=vec2(x*.7,.57-.10*mod(k,3.)),m=vec2(x+side*.14,.02+.10*sin(k*2.)),b=vec2(x*.80-side*.09,-.61+.09*mod(k,3.));float f0=sat(run*2.),f1=sat(run*2.-1.);float e=gate(q,delay,.96)*(.65+.35*sin(t*25.+k));if(f0>0.)z+=ecBolt(p,a,mix(a,m,f0),k+12.,width,e>0.?t:0.)*e;if(f1>0.)z+=ecBolt(p,m,mix(m,b,f1),k+28.,width,t)*e;if(f0>.65)z+=ecBolt(p,m,m+vec2(side*.15,.14*sin(k*1.8)),k+44.,width*.5,t)*e*.7;}float body=length(p/vec2(.32,.66));vec4 wash=vec4(electricColor,exp(-body*body*1.4)*.18*env);return over(wash,tone(z*intensity,electricColor));","dependencies":["fire-common@1","electric-common@1"],"params":[{"id":"count","name":"電流本数","type":"int","min":1,"max":6,"default":6,"step":1},{"id":"width","name":"電撃の太さ","type":"float","unit":"座標","min":0.003,"max":0.03,"default":0.012,"step":0.001},{"id":"intensity","name":"強度","type":"float","unit":"倍","min":0.1,"max":2,"default":1,"step":0.05},{"id":"electricColor","name":"雷の外光","type":"color","default":"#438aff"}]},{"id":"electric-corona","version":1,"name":"雷火コロナ","category":"放電","view":"BOTH","duration":1.4,"description":"EFX-07：雷火コロナの再利用部品。固定版。","body":"float tt=TAU*q;vec2 c=vec2(.012*sin(tt*2.),-.07),v=p-c;float coreY=(v.y-.045)/.27,ww=.19*(.84+.16*cos(coreY*2.5)),shape=length(vec2((v.x-.027*sin(coreY*6.-tt*3.))/max(.06,ww),coreY))+.09*(fb(v*12.+vec2(cos(tt),sin(tt))*.8)-.5)*uNoise;float z=(1.-smoothstep(.18,1.,shape))*1.2+exp(-shape*shape*.88)*uGlow*.62,arcs=0.;for(int i=0;i<7;i++){if(i>=count)break;float k=float(i),ang=TAU*k/float(count)+.12*sin(tt*2.+k*1.7);vec2 dir=dir2(ang),side=vec2(-dir.y,dir.x);float strength=.32+.68*pow(.5+.5*sin(tt*3.+k*2.4),2.);vec2 a=c+dir*vec2(.13,.18),b=c+dir*radius+side*.07*sin(tt*4.+k),m=mix(a,b,.45)+side*.055*sin(tt*3.+k*2.);arcs+=ecLoopBolt(p,a,m,k+11.,width,q)*strength;arcs+=ecLoopBolt(p,m,b,k+31.,width*.85,q)*strength;arcs+=ecLoopBolt(p,mix(m,b,.37),mix(m,b,.82)+side*.095*(mod(k,2.)*2.-1.),k+51.,width*.5,q)*strength*.53;}return over(tone(z*intensity,vec3(.58,.37,.95)),tone(arcs*.85*intensity,electricColor));","dependencies":["fire-common@1","electric-common@1"],"params":[{"id":"count","name":"枝数","type":"int","min":1,"max":7,"default":7,"step":1},{"id":"radius","name":"放電半径","type":"float","unit":"座標","min":0.2,"max":0.7,"default":0.55,"step":0.01},{"id":"width","name":"電撃の太さ","type":"float","unit":"座標","min":0.003,"max":0.03,"default":0.012,"step":0.001},{"id":"intensity","name":"強度","type":"float","unit":"倍","min":0.1,"max":2,"default":1,"step":0.05},{"id":"electricColor","name":"紫電色","type":"color","default":"#a34cff"}]},{"id":"electric-storm-cloud","version":1,"name":"雷雲","category":"煙","view":"BOTH","duration":2,"description":"EFX-07：雷雲の再利用部品。固定版。","body":"vec4 v=ecStormCloud(p,vec2(0.,.05),vec2(.6,.28)*size,q,11.);v.a*=smoothstep(0.,.12,q)*(1.-smoothstep(.8,1.,q))*opacity;return v;","dependencies":["fire-common@1","electric-common@1"],"params":[{"id":"size","name":"雲の大きさ","type":"float","unit":"倍","min":0.3,"max":1.2,"default":1,"step":0.05},{"id":"opacity","name":"雲の濃さ","type":"float","unit":"倍","min":0,"max":1,"default":1,"step":0.05}]}]);
const electricCommon="float ecBolt(vec2 p,vec2 a,vec2 b,float seed,float w,float t){vec2 v=b-a;float len=length(v);if(len<.001)return 0.;vec2 ax=v/len,ay=vec2(-ax.y,ax.x);vec2 d=p-a;float x=dot(d,ax)/len,y=dot(d,ay);float q=sat(x);float bend=(noise(vec2(q*9.*uDensity+seed*17.,floor(t*18.)))-.5)*.27*len*sin(q*3.14159)*uNoise;float ds=length(vec2((x-q)*len,y-bend));return glw(ds,w)*(1.-smoothstep(.0,.14,abs(x-q)));}\nfloat ecLoopBolt(vec2 p,vec2 a,vec2 b,float seed,float w,float t){\n vec2 v=b-a;float len=length(v);if(len<.001)return 0.;\n vec2 ax=v/len,ay=vec2(-ax.y,ax.x);vec2 d=p-a;\n float x=dot(d,ax)/len,y=dot(d,ay),q=sat(x);\n float bend=(noise(vec2(q*11.*uDensity+seed*13.+cos(TAU*t)*.8,sin(TAU*t)*1.6+seed*.17))-.5)*.25*len*sin(q*3.14159)*uNoise;\n return glw(length(vec2((x-q)*len,y-bend)),w)*(1.-smoothstep(0.,.12,abs(x-q)));\n}\nfloat ecSparks(vec2 p,vec2 c,float f,float radius,float seed,int count){\n if(f<=0.||f>=1.)return 0.;\n float z=0.;\n for(int j=0;j<20;j++){if(j>=count)break;float k=float(j),a=TAU*hash(vec2(k,seed)),r=radius*(.42+.58*hash(vec2(k,seed+9.)))*sqrt(f);vec2 d=dir2(a),v=c+d*r;\n z+=glw(seg(p,v-d*.04*(1.-f),v),.0045)*(.6+.4*hash(vec2(k,seed+5.)));}\n return z*(1.-smoothstep(.4,1.,f));\n}\nfloat ecShock(vec2 p,vec2 c,float f,float radius,float flattening,float w,float seed){\n if(f<=0.||f>=1.)return 0.;\n float r=.025+radius*(1.-(1.-f)*(1.-f));\n vec2 d=(p-c)/vec2(1.,max(.15,flattening));\n float ang=atan(d.y,d.x);\n float edge=abs(length(d)-r-.006*sin(ang*17.+seed+f*18.)*uNoise);\n return glw(edge,w)*smoothstep(0.,.09,f)*(1.-smoothstep(.48,1.,f));\n}\nfloat ecBranching(vec2 p,vec2 a,vec2 b,float seed,float w,float f,float t){\n if(f<=0.)return 0.;vec2 tip=mix(a,b,sat(f)),d=b-a,side=normalize(vec2(-d.y,d.x)+vec2(.0001,0.));\n float z=ecBolt(p,a,tip,seed,w,t);\n float s=sat((f-.36)/.64);\n if(s>0.){vec2 base=mix(a,b,.36);z+=ecBolt(p,base,base+(d*.36+side*.18)*s,seed+13.,w*.48,t);base=mix(a,b,.58);z+=ecBolt(p,base,base+(d*.27-side*.13)*s,seed+29.,w*.42,t);}\n return z;\n}\nvec4 ecStormCloud(vec2 p,vec2 c,vec2 r,float t,float seed){\n vec2 v=(p-c)/max(r,vec2(.02));\n vec2 drift=vec2(cos(TAU*t),sin(TAU*t))*.30;\n float n=fb(v*3.4+drift+vec2(seed,seed*.3)),d=length(v)+(.48-n)*.46*uNoise;\n float alpha=(1.-smoothstep(.64,1.18,d))*.83;\n return vec4(mix(vec3(.045,.065,.11),vec3(.29,.34,.47),n),alpha);\n}";
const representativeBuiltins=deepFreeze([{"id":"fire-ring","version":2,"name":"炎・拡大環（乱数調整）","category":"炎","view":"TOP","duration":0.728,"description":"EFX-08代表魔法比較用の固定版部品。","body":"vec4 w=fr(p,vec2(0.),.09+.69*fq(q),.09,t,ringSeed);w.a*=sin(3.14159*q);return w;","dependencies":["fire-common@1"],"params":[{"id":"ringSeed","name":"模様シード","type":"float","min":0,"max":100,"default":9,"step":1}]},{"id":"fire-smoky-flight","version":1,"name":"煙を引く火炎弾","category":"飛翔","view":"SIDE","duration":1.12,"description":"EFX-08代表魔法比較用の固定版部品。","body":"float f=phase(q,.09375,.90625);vec2 delta=vec2(dx,dy);vec4 v=vec4(0.);for(int i=0;i<5;i++){float k=float(i),j=max(0.,f-k*.10);vec2 d=delta*j+vec2(0.,4.*arcHeight*j*(1.-j));vec4 w=fs(p,d,vec2(.11,.10),t,k);w.a*=gate(.10+.32*q,.10,.48)*(1.-k*.14)*smokePower*(1.-smoothstep(.96,1.,q));v=over(v,w);}vec2 c=delta*f+vec2(0.,4.*arcHeight*f*(1.-f));vec4 w=fm(p,c,.115,t,3.);w.a*=gate(.10+.32*q,.11,.45)*(1.-smoothstep(.96,1.,q));return over(v,w);","dependencies":["fire-common@1"],"params":[{"id":"dx","name":"飛翔距離X","type":"float","min":-1.5,"max":1.5,"default":0.81,"step":0.01},{"id":"dy","name":"飛翔距離Y","type":"float","min":-1.5,"max":1.5,"default":-0.35,"step":0.01},{"id":"arcHeight","name":"放物線高さ","type":"float","min":-0.5,"max":0.8,"default":0.3,"step":0.01},{"id":"smokePower","name":"尾煙濃度","type":"float","min":0,"max":1,"default":0.7,"step":0.01}]},{"id":"compression","version":2,"name":"爆発前の白熱圧縮","category":"チャージ","view":"BOTH","duration":0.7875,"description":"EFX-08代表魔法比較用の固定版部品。","body":"float ch=phase(q,0.,.93333333),ce=smoothstep(0.,.13333333,q)*(1.-smoothstep(.91111111,1.,q));vec4 hot=fm(p,vec2(0.),mix(radius,.018,ch),t,19.);hot.rgb=mix(hot.rgb,vec3(1.,.98,.86),smoothstep(.20,.94,ch));hot.a*=ce;float z=0.;for(int i=0;i<9;i++){float k=float(i),ang=k*TAU/9.+.25*sin(k*2.1);vec2 dir=dir2(ang);float r=mix(.31,.024,ch);vec2 c=dir*r;z+=glw(seg(p,c,c+dir*.075*(1.-ch)),.008)*ce*(.45+.55*ch);}return over(hot,vec4(1.,.72+.26*ch,.26+.62*ch,sat(z)*ce));","dependencies":["fire-common@1"],"params":[{"id":"radius","name":"圧縮開始半径","type":"float","min":0.06,"max":0.4,"default":0.2,"step":0.01}]},{"id":"impact-flash","version":1,"name":"白熱閃光","category":"爆発","view":"BOTH","duration":0.105,"description":"EFX-08代表魔法比較用の固定版部品。","body":"return vec4(1.,.99,.90,sat(ball(p,vec2(0.),radius)*gate(q,0.,1.)));","dependencies":["fire-common@1"],"params":[{"id":"radius","name":"閃光半径","type":"float","min":0.02,"max":0.2,"default":0.045,"step":0.005}]}]);
const iceBuiltins=deepFreeze([{"id":"ice-cold-mist","version":1,"name":"冷気・冷霧","category":"氷・冷気","view":"BOTH","duration":1.9,"description":"EFX-10A 氷属性の再利用部品。CS備考2026-11-27参照。","body":"float env=smoothstep(0.,.13,q)*(1.-smoothstep(.78,1.,q));vec4 v=vec4(0.);for(int i=0;i<5;i++){float k=float(i),a=k*TAU/5.+t*.35*flowSpeed;vec2 c=dir2(a)*radius*.28;vec4 w=coldMist(p,c,vec2(radius*.62,radius*.46*squash),t*flowSpeed,k+11.);w.a*=env*strength;v=over(v,w);}return v;","dependencies":["fire-common@1","ice-common@1"],"params":[{"id":"radius","name":"範囲","type":"float","min":0.1,"max":0.8,"default":0.55,"step":0.05},{"id":"squash","name":"縦横比","type":"float","min":0.15,"max":1,"default":1,"step":0.05},{"id":"flowSpeed","name":"流速","type":"float","min":0.1,"max":3,"default":1,"step":0.05},{"id":"strength","name":"強度","type":"float","min":0,"max":1,"default":1,"step":0.05}]},{"id":"ice-frost-coat","version":1,"name":"対象を包む霜・氷膜","category":"氷・凍結","view":"SIDE","duration":1.9,"description":"EFX-10A 氷属性の再利用部品。CS備考2026-11-27参照。","body":"float g=swift(phase(q,.12,.60)),e=1.-smoothstep(.80,1.,q);vec4 w=frost(p,vec2(0.),vec2(width,height*.5),g,43.);w.a*=e*strength;return w;","dependencies":["fire-common@1","ice-common@1"],"params":[{"id":"width","name":"幅","type":"float","min":0.03,"max":0.55,"default":0.32,"step":0.05},{"id":"height","name":"高さ","type":"float","min":0.1,"max":1.5,"default":1.05,"step":0.05},{"id":"strength","name":"強度","type":"float","min":0,"max":1,"default":1,"step":0.05}]},{"id":"ice-cracks","version":1,"name":"氷面の枝状亀裂","category":"氷・凍結","view":"BOTH","duration":1.2,"description":"EFX-10A 氷属性の再利用部品。CS備考2026-11-27参照。","body":"vec2 v=p/vec2(radius,radius*squash);float g=swift(q),z=0.;for(int i=0;i<7;i++){float k=float(i),a=k*TAU/7.+.24*hash(vec2(k,7.));vec2 dir=dir2(a),side=vec2(-dir.y,dir.x);vec2 root=dir*.07,mid=dir*.45+side*.10*(hash(vec2(k,11.))-.5),end=dir*(.72+.16*hash(vec2(k,17.)));float f0=sat(g*2.),f1=sat(g*2.-1.);z=max(z,(1.-smoothstep(.009,.026,seg(v,root,mix(root,mid,f0))))*smoothstep(0.,.06,f0));z=max(z,(1.-smoothstep(.007,.023,seg(v,mid,mix(mid,end,f1))))*smoothstep(0.,.06,f1));vec2 branch=mid+dir2(a+.65)*.26;z=max(z,(1.-smoothstep(.006,.020,seg(v,mid,mix(mid,branch,f1))))*smoothstep(0.,.06,f1));}float e=smoothstep(0.,.06,q)*(1.-smoothstep(.82,1.,q));return vec4(mix(vec3(.15,.34,.53),vec3(.84,.97,1.),z),z*e*strength);","dependencies":["fire-common@1","ice-common@1"],"params":[{"id":"radius","name":"範囲","type":"float","min":0.1,"max":0.8,"default":0.55,"step":0.05},{"id":"squash","name":"縦横比","type":"float","min":0.15,"max":1,"default":1,"step":0.05},{"id":"strength","name":"強度","type":"float","min":0,"max":1,"default":1,"step":0.05}]},{"id":"ice-ground-freeze","version":1,"name":"中心から拡大する凍結面","category":"氷・凍結","view":"BOTH","duration":2.5,"description":"EFX-10A 氷属性の再利用部品。CS備考2026-11-27参照。","body":"float g=swift(phase(q,.05,.68)),e=1.-smoothstep(.80,1.,q);vec4 v=frost(p,vec2(0.),vec2(radius,radius*squash),g,21.);v.a*=e*strength;return v;","dependencies":["fire-common@1","ice-common@1"],"params":[{"id":"radius","name":"凍結半径","type":"float","min":0.15,"max":0.85,"default":0.76,"step":0.05},{"id":"squash","name":"縦横比","type":"float","min":0.15,"max":1,"default":1,"step":0.05},{"id":"strength","name":"強度","type":"float","min":0,"max":1,"default":1,"step":0.05}]},{"id":"ice-freeze-front","version":1,"name":"凍結前線","category":"氷・凍結","view":"BOTH","duration":1.7,"description":"EFX-10A 氷属性の再利用部品。CS備考2026-11-27参照。","body":"float g=swift(q),r=.03+radius*g;float n=fb(p*17.+t*.2),d=abs(length(p/vec2(1.,squash))-r);float z=(1.-smoothstep(.012,.045,d+(.5-n)*.025));return vec4(mix(vec3(.43,.77,.95),vec3(.93,.99,1.),n),z*sin(3.14159*q)*strength);","dependencies":["fire-common@1","ice-common@1"],"params":[{"id":"radius","name":"拡大半径","type":"float","min":0.15,"max":0.8,"default":0.72,"step":0.05},{"id":"squash","name":"縦横比","type":"float","min":0.15,"max":1,"default":1,"step":0.05},{"id":"strength","name":"強度","type":"float","min":0,"max":1,"default":1,"step":0.05}]},{"id":"ice-crystal-grow","version":1,"name":"地表から伸びる氷晶","category":"氷・氷柱","view":"SIDE","duration":1.9,"description":"EFX-10A 氷属性の再利用部品。CS備考2026-11-27参照。","body":"float g=swift(phase(q,.08,.59)),e=smoothstep(0.,.07,q)*(1.-smoothstep(.82,1.,q));vec4 v=vec4(0.);for(int i=0;i<11;i++){if(i>=count)break;float k=float(i),u=count==1?0.:2.*k/float(count-1)-1.;float h=height*(.65+.35*(1.-abs(u)))*sat(g*1.4-abs(u)*.30);vec2 a=vec2(u*width,-.52+.035*sin(k)),b=a+vec2(-u*.07,h);vec4 w=iceFacet(p,a,b,.075*g);w.a*=e*strength;v=over(v,w);}return v;","dependencies":["fire-common@1","ice-common@1"],"params":[{"id":"width","name":"幅","type":"float","min":0.03,"max":0.55,"default":0.32,"step":0.05},{"id":"height","name":"高さ","type":"float","min":0.1,"max":1.5,"default":1.05,"step":0.05},{"id":"count","name":"結晶数","type":"int","min":1,"max":11,"default":7,"step":1},{"id":"strength","name":"強度","type":"float","min":0,"max":1,"default":1,"step":0.05}]},{"id":"ice-tower-rise","version":1,"name":"巨大氷柱・地面から出現","category":"氷・氷柱","view":"SIDE","duration":2.8,"description":"EFX-10A 氷属性の再利用部品。CS備考2026-11-27参照。","body":"float g=swift(phase(q,.14,.65)),e=smoothstep(.10,.19,q)*(1.-smoothstep(.81,1.,q));vec4 v=vec4(0.);for(int i=0;i<5;i++){float k=float(i),u=k-2.,h=height*(1.-.20*abs(u))*g;vec2 a=vec2(u*width*.38,-.61+.025*abs(u)),b=a+vec2(u*.055,h);vec4 w=iceFacet(p,a,b,width*(.60-.09*abs(u))*g);w.a*=e*strength;v=over(v,w);}return v;","dependencies":["fire-common@1","ice-common@1"],"params":[{"id":"width","name":"氷柱幅","type":"float","min":0.1,"max":0.4,"default":0.25,"step":0.05},{"id":"height","name":"氷柱高さ","type":"float","min":0.5,"max":1.5,"default":1.36,"step":0.05},{"id":"strength","name":"強度","type":"float","min":0,"max":1,"default":1,"step":0.05}]},{"id":"ice-shards","version":1,"name":"氷片飛散","category":"氷・破片","view":"BOTH","duration":0.85,"description":"EFX-10A 氷属性の再利用部品。CS備考2026-11-27参照。","body":"return iceBurst(p,vec2(0.),q,radius,13.,float(count))*vec4(1.,1.,1.,strength);","dependencies":["fire-common@1","ice-common@1"],"params":[{"id":"radius","name":"範囲","type":"float","min":0.1,"max":0.8,"default":0.55,"step":0.05},{"id":"count","name":"破片数","type":"int","min":1,"max":20,"default":14,"step":1},{"id":"strength","name":"強度","type":"float","min":0,"max":1,"default":1,"step":0.05}]},{"id":"ice-wind","version":1,"name":"冷たい風・吹雪の流れ","category":"氷・冷気","view":"BOTH","duration":3,"description":"EFX-10A 氷属性の再利用部品。CS備考2026-11-27参照。","body":"float e=sin(3.14159*q),z=0.;for(int i=0;i<15;i++){float k=float(i),f=fract(q+hash(vec2(k,13.))),y=(hash(vec2(k,15.))-.5)*radius*1.6;vec2 a=vec2(mix(-radius,radius,f),y+.07*sin(k+f*TAU)),b=a-vec2(.06+.11*hash(vec2(k,19.)),.025);z+=exp(-seg(p,a,b)/.012)*sin(3.14159*f);}float n=fb(p*8.+vec2(-t*flowSpeed,.2));float mask=1.-smoothstep(.65,1.,length(p/vec2(radius,radius*squash)));return vec4(mix(vec3(.43,.67,.84),vec3(.9,.97,1.),n),sat(z*.8+n*.17)*mask*e*strength);","dependencies":["fire-common@1","ice-common@1"],"params":[{"id":"radius","name":"風の範囲","type":"float","min":0.2,"max":0.9,"default":0.75,"step":0.05},{"id":"squash","name":"縦横比","type":"float","min":0.15,"max":1,"default":1,"step":0.05},{"id":"flowSpeed","name":"流速","type":"float","min":0.1,"max":3,"default":1,"step":0.05},{"id":"strength","name":"強度","type":"float","min":0,"max":1,"default":1,"step":0.05}]},{"id":"ice-polar-dark","version":1,"name":"極夜の暗い冷気領域","category":"氷・冷気","view":"BOTH","duration":3,"description":"EFX-10A 氷属性の再利用部品。CS備考2026-11-27参照。","body":"float e=smoothstep(0.,.18,q)*(1.-smoothstep(.82,1.,q)),d=length(p/vec2(radius,radius*squash));float n=fb(p*5.+dir2(t*TAU)*.22);float a=(1.-smoothstep(.58,1.05,d))*e*strength;return vec4(mix(vec3(.022,.034,.09),vec3(.12,.21,.34),n),a*.78);","dependencies":["fire-common@1","ice-common@1"],"params":[{"id":"radius","name":"暗域半径","type":"float","min":0.2,"max":0.9,"default":0.8,"step":0.05},{"id":"squash","name":"縦横比","type":"float","min":0.15,"max":1,"default":1,"step":0.05},{"id":"strength","name":"強度","type":"float","min":0,"max":1,"default":1,"step":0.05}]},{"id":"ice-snow-crystals","version":1,"name":"漂う雪晶","category":"氷・粒子","view":"BOTH","duration":2.5,"description":"EFX-10A 氷属性の再利用部品。CS備考2026-11-27参照。","body":"vec4 v=vec4(0.);float e=sin(3.14159*q);for(int i=0;i<24;i++){if(i>=count)break;float k=float(i),a=TAU*hash(vec2(k,8.)),f=fract(q+hash(vec2(k,9.)));vec2 c=dir2(a)*radius*(.2+.7*hash(vec2(k,11.)))+vec2(.10*sin(TAU*f),.07*cos(TAU*f));vec4 w=iceFlake(p,c,flakeSize,k+q*TAU);w.a*=e*strength;v=over(v,w);}return v;","dependencies":["fire-common@1","ice-common@1"],"params":[{"id":"radius","name":"範囲","type":"float","min":0.1,"max":0.8,"default":0.55,"step":0.05},{"id":"count","name":"雪晶数","type":"int","min":1,"max":24,"default":16,"step":1},{"id":"flakeSize","name":"雪晶サイズ","type":"float","min":0.015,"max":0.065,"default":0.035,"step":0.005},{"id":"strength","name":"強度","type":"float","min":0,"max":1,"default":1,"step":0.05}]},{"id":"ice-polar-dark-sustain","version":1,"name":"極夜の暗域（持続）","category":"氷・持続","view":"BOTH","duration":3,"description":"極夜持続用の周期部品。単体試写では構成をループ設定。","body":"float d=length(p/vec2(radius,radius*squash)),n=fb(p*5.+dir2(q*TAU)*.22);return vec4(mix(vec3(.022,.034,.09),vec3(.12,.21,.34),n),(1.-smoothstep(.58,1.05,d))*.78*strength);","dependencies":["fire-common@1","ice-common@1"],"params":[{"id":"radius","name":"範囲","type":"float","min":0.2,"max":0.9,"default":0.8,"step":0.05},{"id":"squash","name":"縦横比","type":"float","min":0.15,"max":1,"default":1,"step":0.05},{"id":"strength","name":"強度","type":"float","min":0,"max":1,"default":1,"step":0.05}]},{"id":"ice-wind-sustain","version":1,"name":"冷風・氷晶（持続）","category":"氷・持続","view":"BOTH","duration":3,"description":"極夜持続用の周期部品。単体試写では構成をループ設定。","body":"float z=0.;for(int i=0;i<15;i++){float k=float(i),f=fract(q+hash(vec2(k,13.))),y=(hash(vec2(k,15.))-.5)*radius*1.6;vec2 a=vec2(mix(-radius,radius,f),y+.07*sin(k+f*TAU)),b=a-vec2(.06+.11*hash(vec2(k,19.)),.025);z+=exp(-seg(p,a,b)/.012)*sin(3.14159*f);}float n=fb(p*8.+dir2(q*TAU)*.4),mask=1.-smoothstep(.65,1.,length(p/vec2(radius,radius*squash)));return vec4(mix(vec3(.43,.67,.84),vec3(.9,.97,1.),n),sat(z*.8+n*.17)*mask*strength);","dependencies":["fire-common@1","ice-common@1"],"params":[{"id":"radius","name":"範囲","type":"float","min":0.2,"max":0.9,"default":0.8,"step":0.05},{"id":"squash","name":"縦横比","type":"float","min":0.15,"max":1,"default":1,"step":0.05},{"id":"strength","name":"強度","type":"float","min":0,"max":1,"default":1,"step":0.05}]},{"id":"ice-frozen-sustain","version":1,"name":"凍結面・霜（持続）","category":"氷・持続","view":"BOTH","duration":3,"description":"極夜持続用の周期部品。単体試写では構成をループ設定。","body":"vec4 v=frost(p,vec2(0.),vec2(radius,radius*squash),1.,21.);v.a*=strength;return v;","dependencies":["fire-common@1","ice-common@1"],"params":[{"id":"radius","name":"範囲","type":"float","min":0.2,"max":0.9,"default":0.8,"step":0.05},{"id":"squash","name":"縦横比","type":"float","min":0.15,"max":1,"default":1,"step":0.05},{"id":"strength","name":"強度","type":"float","min":0,"max":1,"default":1,"step":0.05}]},{"id":"ice-radial-dispersion","version":1,"name":"氷柱・放射状拡散（旧演出）","category":"氷・破片","view":"BOTH","duration":1.85,"description":"旧CS275 氷柱の拡散を保存。中心へ収束し、6方向の氷晶を形成後、16個の氷片を放射状に飛散させる。共通色は氷色推奨。","body":"float g=phase(q,0.,.31),f=phase(q,.34,1.);vec4 v=iceCharge(p,vec2(0.),q,.39);for(int i=0;i<6;i++){float k=float(i),a=k*TAU/6.;vec2 d=dir2(a);vec4 w=iceFacet(p,d*.02,d*.23*g,.075*g);w.a*=gate(q,0.,.40);v=over(v,w);}return over(v,iceBurst(p,vec2(0.),f,.69,17.,16.));","dependencies":["fire-common@1","ice-common@1"],"params":[]},{"id":"ice-tower-rise","version":2,"name":"巨大氷柱・地面から出現","category":"氷・氷柱","view":"SIDE","duration":2.8,"description":"太い不規則な氷晶、白い反射面と青い陰影、根元から突き上がる立体的な氷塊。CS285参考画像に基づく改修版。","body":"if(q<=0.||q>=1.)return vec4(0.);\nvec2 root=vec2(0.,-.60);\nfloat fade=1.-smoothstep(.84,1.,q);\nvec4 v=vec4(0.);\n// The cold ground remains elliptical in the SIDE view.\nfloat g=swift(phase(q,.13,.36));\nvec4 ground=frost(p,root,vec2(.66,.66*.34),g,17.);\nground.a*=fade*.72;v=over(v,ground);\nfor(int j=0;j<5;j++){\n float k=float(j);\n vec4 mist=coldMist(p,root+vec2((k-2.)*.18,.055),vec2(.25,.13),t,k+8.);\n mist.a*=smoothstep(0.,.08,q)*(1.-smoothstep(.40,.85,q))*.72;\n v=over(v,mist);\n}\n// Irregular, wide crystals. Rear blades first; central and front blades last.\n// Geometry grows upwards from broad bases, with different slants and heights.\nfor(int i=0;i<5;i++){\n float k=float(i);\n vec2 base=root;\n float tall=1.39,halfW=.27,lean=.055,delay=.19;\n if(i==0){base+=vec2(-.27,.07);tall=1.12;halfW=.19;lean=-.32;delay=.23;}\n if(i==1){base+=vec2(.28,.075);tall=1.19;halfW=.20;lean=.33;delay=.25;}\n if(i==2){base+=vec2(.04,.075);tall=1.45;halfW=.28;lean=-.04;delay=.17;}\n if(i==3){base+=vec2(-.18,-.035);tall=.60;halfW=.18;lean=-.20;delay=.29;}\n if(i==4){base+=vec2(.21,-.045);tall=.71;halfW=.19;lean=.16;delay=.31;}\n float rise=swift(phase(q,delay,delay+.17));\n if(rise<.005)continue;\n // Translate the full shape out of the ground, rather than widening a needle.\n vec2 pp=p-base+vec2(0.,tall*(1.-rise));\n float y=pp.y/tall;\n float axis=lean*y+.022*sin(y*6.+k);\n float x=pp.x-axis;\n float leftWidth=halfW*mix(1.0,.68,smoothstep(.04,.68,y));\n float rightWidth=halfW*mix(.91,.58,smoothstep(.08,.72,y));\n float point=1.-smoothstep(.66,1.005,y);\n leftWidth*=point;rightWidth*=point;\n float silhouette=(1.-smoothstep(leftWidth-.007,leftWidth+.004,-x))*(1.-smoothstep(rightWidth-.007,rightWidth+.004,x));\n silhouette*=smoothstep(-.012,.009,y)*(1.-smoothstep(.994,1.004,y));\n // Local ground clipping gives a solid rooted base throughout the emergence.\n silhouette*=smoothstep(-.017,.015,p.y-base.y);\n if(silhouette<.001)continue;\n float nx=x/max(.006,x<0.?leftWidth:rightWidth);\n float ridge=-.12+.14*sin(y*7.+k*.8);\n float split=smoothstep(ridge-.012,ridge+.012,nx);\n float n=fb(vec2(nx*3.2+k*4.7,y*9.));\n float grain=noise(vec2(nx*18.+k*3.,y*34.));\n vec3 shadow=vec3(.23,.46,.65),mid=vec3(.54,.78,.90),lit=vec3(.85,.96,1.);\n vec3 col=mix(shadow,mid,.38+.42*n);\n col=mix(col,lit,split*.63);\n // Thin white ridge, irregular reflected light patches, and internal cloudy ice.\n float streak=1.-smoothstep(.018,.065,abs(nx-ridge-.045*sin(y*14.+k)));\n float inner=fb(vec2(nx*6.+y*2.+k*4.,y*12.));\n float white=smoothstep(.58,.81,inner+.16*grain);\n col=mix(col,vec3(.96,.99,1.),white*.67+streak*.48);\n float edge=smoothstep(.83,.99,abs(nx));\n col=mix(col,vec3(.76,.92,.99),edge*.62);\n float crack=0.;\n for(int j=0;j<3;j++){\n  float n0=float(j),h=.22+n0*.23+.045*hash(vec2(k,n0));\n  vec2 a=vec2(-.65,h),b=vec2(-.10,h+.085),c=vec2(.42,h+.038);\n  float z=min(seg(vec2(nx,y),a,b),seg(vec2(nx,y),b,c));\n  crack=max(crack,(1.-smoothstep(.008,.026,z))*.38);\n }\n col=mix(col,vec3(.38,.62,.77),crack);\n v=over(v,vec4(col,silhouette*fade*.97));\n}\n// Brief chips during the upward impact, not continuous floating specks.\nv=over(v,iceBurst(p,root+vec2(0.,.13),phase(q,.23,.59),.41,13.,10.));\nreturn v;","dependencies":["fire-common@1","ice-common@1"],"params":[]}]);
const iceCommon="float swift(float f){return 1.-pow(1.-sat(f),3.);}\nfloat activeEnv(float q,float a,float b){return smoothstep(a,a+.05,q)*(1.-smoothstep(b,1.,q));}\nfloat icyShock(vec2 p,vec2 c,float f,float r,float squash){if(f<=0.||f>=1.)return 0.;return ring(p,c,vec2(.03+r*swift(f),(.03+r*swift(f))*squash),.009)*sin(3.14159*f);}\nvec4 iceFacet(vec2 p,vec2 a,vec2 b,float w){\n vec2 d=b-a;float l=length(d);if(l<.008)return vec4(0.);vec2 ax=d/l,side=vec2(-ax.y,ax.x),v=p-a;\n float y=dot(v,ax)/l,x=dot(v,side);\n float width=w*min(sat(y*5.),sat((1.-y)*2.4));float aa=1.-smoothstep(width-.009,width+.004,abs(x));aa*=smoothstep(-.008,.01,y)*(1.-smoothstep(.975,1.005,y));\n float sideShade=smoothstep(-.011,.012,x);float facet=abs(x)/max(.004,width);\n vec3 c=mix(vec3(.13,.39,.65),mix(uColor,vec3(.72,.96,1.),.5),sideShade*.60+.26);\n c=mix(c,uCore,(1.-smoothstep(.64,1.,facet))*.18+(1.-smoothstep(0.,.012,abs(x)))*.43);\n float rim=(1.-smoothstep(.003,.014,abs(abs(x)-width)))*aa;c=mix(c,vec3(.88,.98,1.),rim*.72);\n return vec4(c,aa*.90);\n}\nvec4 iceFlake(vec2 p,vec2 c,float r,float a){\n if(r<.004)return vec4(0.);float z=0.;\n for(int j=0;j<6;j++){float k=float(j),ang=a+k*TAU/6.;vec2 d=dir2(ang),v=c+d*r;z+=glw(seg(p,c,v),.0035);vec2 b=c+d*r*.63;z+=glw(seg(p,b,b+dir2(ang+.8)*r*.28),.0025)+glw(seg(p,b,b+dir2(ang-.8)*r*.28),.0025);}\n return tone(z*.82,mix(uColor,vec3(.80,.96,1.),.65));\n}\nvec4 frost(vec2 p,vec2 c,vec2 r,float g,float seed){\n vec2 v=(p-c)/max(r,vec2(.01));float d=length(v);float n=fb(v*8.+seed);\n float a=(1.-smoothstep(g-.13,g+.03,d+(.5-n)*.16))*smoothstep(0.,.1,g);\n float veins=(1.-smoothstep(.019,.065,abs(noise(v*12.+seed)-.48)));\n vec3 col=mix(vec3(.20,.52,.75),vec3(.88,.98,1.),n*.6+veins*.30);\n return vec4(col,a*(.48+.37*veins));\n}\nvec4 iceBurst(vec2 p,vec2 c,float f,float r,float seed,float count){\n if(f<=0.||f>=1.)return vec4(0.);vec4 v=vec4(0.);\n for(int i=0;i<20;i++){float k=float(i);if(k>=count)break;float a=k*TAU/count+.20*hash(vec2(k,seed));vec2 d=dir2(a),a0=c+d*r*swift(f)*(.45+.55*hash(vec2(k,seed+1.)));vec4 w=iceFacet(p,a0,a0+d*(.045+.09*hash(vec2(k,seed+3.)))*(1.-.45*f),.025);w.a*=sin(3.14159*f);v=over(v,w);}\n return v;\n}\nvec4 coldMist(vec2 p,vec2 c,vec2 r,float t,float seed){float n=fb((p-c)*9.+vec2(t*2.,seed));float a=shell(p,c,r,t+seed*.03);return vec4(mix(vec3(.37,.63,.76),vec3(.88,.97,1.),n),a*.56);}\nvec4 snowField(vec2 p,float t,float e,float slant,float amount,float size){\n vec4 v=vec4(0.);for(int i=0;i<28;i++){float k=float(i);if(k>=amount*uDensity)break;float f=fract(t+hash(vec2(k,8.))),x=(hash(vec2(k,17.))-.5)*1.7;vec2 c=vec2(x+slant*(.5-f)+.045*sin(t*TAU+k),.87-1.74*f);vec4 w=iceFlake(p,c,size*(.60+.4*hash(vec2(k,2.))),k+t*TAU);w.a*=sin(3.14159*f)*e;v=over(v,w);}return v;\n}\nvec4 frostJet(vec2 p,vec2 a,vec2 b,float w,float t){\n vec2 d=b-a;float l=length(d);if(l<.01)return vec4(0.);vec2 ax=d/l,side=vec2(-ax.y,ax.x),v=p-a;\n float u=dot(v,ax)/l,x=dot(v,side);float n=fb(vec2(u*9.-t*5.,x*18.));\n float a0=(1.-smoothstep(.46,1.2,abs(x)/max(.01,w*(.4+.6*sat(u)))+(.5-n)*.75))*smoothstep(-.05,.045,u)*(1.-smoothstep(.82,1.06,u));\n vec4 col=vec4(mix(vec3(.31,.68,.87),vec3(.93,.99,1.),n),a0*.83);\n float z=0.;for(int j=0;j<13;j++){float k=float(j),f=fract(t*2.+hash(vec2(k,8.)));vec2 c=mix(a,b,f)+side*(hash(vec2(k,11.))-.5)*w*1.5;z+=glw(seg(p,c,c-ax*.07),.0035)*sin(3.14159*f);}\n return over(col,tone(z*.65,uColor));\n}\nvec4 iceCharge(vec2 p,vec2 c,float q,float radius){\n float f=phase(q,0.,.36);float z=charge(p,c,f,radius)+ball(p,c,.045+.065*f)*gate(q,0.,.43)*(.6+.65*f);\n return tone(z,mix(uColor,vec3(.80,.96,1.),.4));\n}\nvec4 freezeFloor(vec2 p,float g,float t,float wide){\n vec4 v=frost(p,vec2(0.,-.52),vec2(wide,.30),g,21.);\n for(int i=0;i<11;i++){float k=float(i),x=(k-5.)*wide*.17,h=sat(g*1.45-abs(k-5.)*.105);vec2 a=vec2(x,-.52+.035*sin(k));vec2 b=a+vec2(.045*sin(k),(.18+.19*hash(vec2(k,12.)))*h);vec4 w=iceFacet(p,a,b,.065*h);v=over(v,w);}return v;\n}\nvec4 freezeBeam(vec2 p,vec2 a,vec2 b,float w,float t,float e){\n vec2 d=b-a;float l=length(d);if(l<.01)return vec4(0.);vec2 ax=d/l,side=vec2(-ax.y,ax.x),v=p-a;\n float u=dot(v,ax)/l,x=dot(v,side);float n=fb(vec2(u*14.-t*4.,x*29.));\n float mask=smoothstep(-.04,.02,u)*(1.-smoothstep(.96,1.04,u));\n float z=glw(abs(x),w)*mask*e*(.78+.22*n);\n vec4 col=tone(z,mix(uColor,vec3(.65,.92,1.),.45));\n for(int i=0;i<7;i++){float k=float(i),s=fract(t*1.7+hash(vec2(k,7.)));vec2 c=mix(a,b,s)+side*(hash(vec2(k,13.))-.5)*w*4.;vec4 wv=iceFacet(p,c,c+ax*.085,w*.27);wv.a*=e*sin(3.14159*s);col=over(col,wv);}return col;\n}";
const thunderModule=typeof ThunderComponents!=="undefined"?ThunderComponents:typeof module!=="undefined"?require("./thunder-components.js"):null;
const thunderBuiltins=deepFreeze(thunderModule?thunderModule.definitions:[]);
// Fixed v1 drafts: physical attacks, hit overlays and summon/gacha effects.
const combatGachaBuiltins=deepFreeze([
  {
    "id": "physical-slash-1",
    "version": 1,
    "name": "斬撃・1連撃",
    "category": "物理・斬撃",
    "view": "BOTH",
    "duration": 0.34,
    "description": "弧状の軌跡を交互に角度変更。1回。",
    "body": "if(q<=0.||q>=1.)return vec4(0.);vec4 vout=vec4(0.);float elapsed=q*0.340;p/=spreadScale;for(int i=0;i<1;i++){float k=float(i);float h=(elapsed-k*0.180)/0.340;if(h>0.&&h<1.){float env=smoothstep(0.,.075,h)*(1.-smoothstep(.58,1.,h));vec2 v=p-vec2(-.12+.07*mod(k,3.),.07*(mod(k,2.)*2.-1.));float a=.55+mod(k,2.)*1.65+floor(k/2.)*.42;v=vec2(dot(v,dir2(a)),dot(v,dir2(a+1.5707963)));if(mod(k,2.)>.5)v.y=-v.y;vec2 e=v-vec2(-.30,0.);float ang=atan(e.y,e.x),rad=length(e);float front=mix(-1.1,1.35,smoothstep(0.,.64,h)),tail=front-1.2;float span=smoothstep(tail,tail+.16,ang)*(1.-smoothstep(front-.08,front+.08,ang));float w=.01+.08*pow(sat((ang-tail)/1.2),.8),d=abs(rad-.62);float edge=(1.-smoothstep(w*.45,w,d))*span,blade=(1.-smoothstep(.004,.018,d))*span;float halo=(1.-smoothstep(w,w+.035,d))*span*.22;vout=over(vout,vec4(mix(uColor,vec3(.98,1.,1.),sat(blade+.35*edge)),sat((edge+halo)*env*powerScale)));}}return vout;",
    "dependencies": [
      "fire-common@1"
    ],
    "params": [
      {
        "id": "powerScale",
        "name": "強さ",
        "min": 0.5,
        "max": 1.5,
        "default": 1,
        "step": 0.05
      },
      {
        "id": "spreadScale",
        "name": "広がり",
        "min": 0.6,
        "max": 1.2,
        "default": 1,
        "step": 0.05
      }
    ]
  },
  {
    "id": "physical-slash-2",
    "version": 1,
    "name": "斬撃・2連撃",
    "category": "物理・斬撃",
    "view": "BOTH",
    "duration": 0.52,
    "description": "弧状の軌跡を交互に角度変更。2回。",
    "body": "if(q<=0.||q>=1.)return vec4(0.);vec4 vout=vec4(0.);float elapsed=q*0.520;p/=spreadScale;for(int i=0;i<2;i++){float k=float(i);float h=(elapsed-k*0.180)/0.340;if(h>0.&&h<1.){float env=smoothstep(0.,.075,h)*(1.-smoothstep(.58,1.,h));vec2 v=p-vec2(-.12+.07*mod(k,3.),.07*(mod(k,2.)*2.-1.));float a=.55+mod(k,2.)*1.65+floor(k/2.)*.42;v=vec2(dot(v,dir2(a)),dot(v,dir2(a+1.5707963)));if(mod(k,2.)>.5)v.y=-v.y;vec2 e=v-vec2(-.30,0.);float ang=atan(e.y,e.x),rad=length(e);float front=mix(-1.1,1.35,smoothstep(0.,.64,h)),tail=front-1.2;float span=smoothstep(tail,tail+.16,ang)*(1.-smoothstep(front-.08,front+.08,ang));float w=.01+.08*pow(sat((ang-tail)/1.2),.8),d=abs(rad-.62);float edge=(1.-smoothstep(w*.45,w,d))*span,blade=(1.-smoothstep(.004,.018,d))*span;float halo=(1.-smoothstep(w,w+.035,d))*span*.22;vout=over(vout,vec4(mix(uColor,vec3(.98,1.,1.),sat(blade+.35*edge)),sat((edge+halo)*env*powerScale)));}}return vout;",
    "dependencies": [
      "fire-common@1"
    ],
    "params": [
      {
        "id": "powerScale",
        "name": "強さ",
        "min": 0.5,
        "max": 1.5,
        "default": 1,
        "step": 0.05
      },
      {
        "id": "spreadScale",
        "name": "広がり",
        "min": 0.6,
        "max": 1.2,
        "default": 1,
        "step": 0.05
      }
    ]
  },
  {
    "id": "physical-slash-3",
    "version": 1,
    "name": "斬撃・3連撃",
    "category": "物理・斬撃",
    "view": "BOTH",
    "duration": 0.7,
    "description": "弧状の軌跡を交互に角度変更。3回。",
    "body": "if(q<=0.||q>=1.)return vec4(0.);vec4 vout=vec4(0.);float elapsed=q*0.700;p/=spreadScale;for(int i=0;i<3;i++){float k=float(i);float h=(elapsed-k*0.180)/0.340;if(h>0.&&h<1.){float env=smoothstep(0.,.075,h)*(1.-smoothstep(.58,1.,h));vec2 v=p-vec2(-.12+.07*mod(k,3.),.07*(mod(k,2.)*2.-1.));float a=.55+mod(k,2.)*1.65+floor(k/2.)*.42;v=vec2(dot(v,dir2(a)),dot(v,dir2(a+1.5707963)));if(mod(k,2.)>.5)v.y=-v.y;vec2 e=v-vec2(-.30,0.);float ang=atan(e.y,e.x),rad=length(e);float front=mix(-1.1,1.35,smoothstep(0.,.64,h)),tail=front-1.2;float span=smoothstep(tail,tail+.16,ang)*(1.-smoothstep(front-.08,front+.08,ang));float w=.01+.08*pow(sat((ang-tail)/1.2),.8),d=abs(rad-.62);float edge=(1.-smoothstep(w*.45,w,d))*span,blade=(1.-smoothstep(.004,.018,d))*span;float halo=(1.-smoothstep(w,w+.035,d))*span*.22;vout=over(vout,vec4(mix(uColor,vec3(.98,1.,1.),sat(blade+.35*edge)),sat((edge+halo)*env*powerScale)));}}return vout;",
    "dependencies": [
      "fire-common@1"
    ],
    "params": [
      {
        "id": "powerScale",
        "name": "強さ",
        "min": 0.5,
        "max": 1.5,
        "default": 1,
        "step": 0.05
      },
      {
        "id": "spreadScale",
        "name": "広がり",
        "min": 0.6,
        "max": 1.2,
        "default": 1,
        "step": 0.05
      }
    ]
  },
  {
    "id": "physical-slash-4",
    "version": 1,
    "name": "斬撃・4連撃",
    "category": "物理・斬撃",
    "view": "BOTH",
    "duration": 0.88,
    "description": "弧状の軌跡を交互に角度変更。4回。",
    "body": "if(q<=0.||q>=1.)return vec4(0.);vec4 vout=vec4(0.);float elapsed=q*0.880;p/=spreadScale;for(int i=0;i<4;i++){float k=float(i);float h=(elapsed-k*0.180)/0.340;if(h>0.&&h<1.){float env=smoothstep(0.,.075,h)*(1.-smoothstep(.58,1.,h));vec2 v=p-vec2(-.12+.07*mod(k,3.),.07*(mod(k,2.)*2.-1.));float a=.55+mod(k,2.)*1.65+floor(k/2.)*.42;v=vec2(dot(v,dir2(a)),dot(v,dir2(a+1.5707963)));if(mod(k,2.)>.5)v.y=-v.y;vec2 e=v-vec2(-.30,0.);float ang=atan(e.y,e.x),rad=length(e);float front=mix(-1.1,1.35,smoothstep(0.,.64,h)),tail=front-1.2;float span=smoothstep(tail,tail+.16,ang)*(1.-smoothstep(front-.08,front+.08,ang));float w=.01+.08*pow(sat((ang-tail)/1.2),.8),d=abs(rad-.62);float edge=(1.-smoothstep(w*.45,w,d))*span,blade=(1.-smoothstep(.004,.018,d))*span;float halo=(1.-smoothstep(w,w+.035,d))*span*.22;vout=over(vout,vec4(mix(uColor,vec3(.98,1.,1.),sat(blade+.35*edge)),sat((edge+halo)*env*powerScale)));}}return vout;",
    "dependencies": [
      "fire-common@1"
    ],
    "params": [
      {
        "id": "powerScale",
        "name": "強さ",
        "min": 0.5,
        "max": 1.5,
        "default": 1,
        "step": 0.05
      },
      {
        "id": "spreadScale",
        "name": "広がり",
        "min": 0.6,
        "max": 1.2,
        "default": 1,
        "step": 0.05
      }
    ]
  },
  {
    "id": "physical-thrust-1",
    "version": 1,
    "name": "刺突・1連撃",
    "category": "物理・刺突",
    "view": "BOTH",
    "duration": 0.34,
    "description": "左から右への細い直線。位置をずらして連続。1回。",
    "body": "if(q<=0.||q>=1.)return vec4(0.);vec4 vout=vec4(0.);float elapsed=q*0.340;p/=spreadScale;for(int i=0;i<1;i++){float k=float(i);float h=(elapsed-k*0.180)/0.340;if(h>0.&&h<1.){float env=smoothstep(0.,.075,h)*(1.-smoothstep(.58,1.,h));float a=(mod(k,2.)*2.-1.)*(.12+.11*floor(k/2.));vec2 v=p-vec2(.04*(mod(k,2.)*2.-1.),.13*(mod(k,3.)-1.));v=vec2(dot(v,dir2(a)),dot(v,dir2(a+1.5707963)));float head=mix(-.58,.66,smoothstep(.01,.52,h)),len=.5+.16*sin(3.14159*h),x=(head-v.x)/len;float shape=smoothstep(-.012,.05,x)*(1.-smoothstep(.78,1.,x));float w=.014+.055*sin(3.14159*sat(x));float z=(1.-smoothstep(w*.35,w,abs(v.y)))*shape,core=(1.-smoothstep(.005,.014,abs(v.y)))*shape;float halo=(1.-smoothstep(w,w+.035,abs(v.y)))*shape*.22;vout=over(vout,vec4(mix(uColor,vec3(1.,1.,.96),sat(core+.25*z)),sat((z+halo)*env*powerScale)));}}return vout;",
    "dependencies": [
      "fire-common@1"
    ],
    "params": [
      {
        "id": "powerScale",
        "name": "強さ",
        "min": 0.5,
        "max": 1.5,
        "default": 1,
        "step": 0.05
      },
      {
        "id": "spreadScale",
        "name": "広がり",
        "min": 0.6,
        "max": 1.2,
        "default": 1,
        "step": 0.05
      }
    ]
  },
  {
    "id": "physical-thrust-2",
    "version": 1,
    "name": "刺突・2連撃",
    "category": "物理・刺突",
    "view": "BOTH",
    "duration": 0.52,
    "description": "左から右への細い直線。位置をずらして連続。2回。",
    "body": "if(q<=0.||q>=1.)return vec4(0.);vec4 vout=vec4(0.);float elapsed=q*0.520;p/=spreadScale;for(int i=0;i<2;i++){float k=float(i);float h=(elapsed-k*0.180)/0.340;if(h>0.&&h<1.){float env=smoothstep(0.,.075,h)*(1.-smoothstep(.58,1.,h));float a=(mod(k,2.)*2.-1.)*(.12+.11*floor(k/2.));vec2 v=p-vec2(.04*(mod(k,2.)*2.-1.),.13*(mod(k,3.)-1.));v=vec2(dot(v,dir2(a)),dot(v,dir2(a+1.5707963)));float head=mix(-.58,.66,smoothstep(.01,.52,h)),len=.5+.16*sin(3.14159*h),x=(head-v.x)/len;float shape=smoothstep(-.012,.05,x)*(1.-smoothstep(.78,1.,x));float w=.014+.055*sin(3.14159*sat(x));float z=(1.-smoothstep(w*.35,w,abs(v.y)))*shape,core=(1.-smoothstep(.005,.014,abs(v.y)))*shape;float halo=(1.-smoothstep(w,w+.035,abs(v.y)))*shape*.22;vout=over(vout,vec4(mix(uColor,vec3(1.,1.,.96),sat(core+.25*z)),sat((z+halo)*env*powerScale)));}}return vout;",
    "dependencies": [
      "fire-common@1"
    ],
    "params": [
      {
        "id": "powerScale",
        "name": "強さ",
        "min": 0.5,
        "max": 1.5,
        "default": 1,
        "step": 0.05
      },
      {
        "id": "spreadScale",
        "name": "広がり",
        "min": 0.6,
        "max": 1.2,
        "default": 1,
        "step": 0.05
      }
    ]
  },
  {
    "id": "physical-thrust-3",
    "version": 1,
    "name": "刺突・3連撃",
    "category": "物理・刺突",
    "view": "BOTH",
    "duration": 0.7,
    "description": "左から右への細い直線。位置をずらして連続。3回。",
    "body": "if(q<=0.||q>=1.)return vec4(0.);vec4 vout=vec4(0.);float elapsed=q*0.700;p/=spreadScale;for(int i=0;i<3;i++){float k=float(i);float h=(elapsed-k*0.180)/0.340;if(h>0.&&h<1.){float env=smoothstep(0.,.075,h)*(1.-smoothstep(.58,1.,h));float a=(mod(k,2.)*2.-1.)*(.12+.11*floor(k/2.));vec2 v=p-vec2(.04*(mod(k,2.)*2.-1.),.13*(mod(k,3.)-1.));v=vec2(dot(v,dir2(a)),dot(v,dir2(a+1.5707963)));float head=mix(-.58,.66,smoothstep(.01,.52,h)),len=.5+.16*sin(3.14159*h),x=(head-v.x)/len;float shape=smoothstep(-.012,.05,x)*(1.-smoothstep(.78,1.,x));float w=.014+.055*sin(3.14159*sat(x));float z=(1.-smoothstep(w*.35,w,abs(v.y)))*shape,core=(1.-smoothstep(.005,.014,abs(v.y)))*shape;float halo=(1.-smoothstep(w,w+.035,abs(v.y)))*shape*.22;vout=over(vout,vec4(mix(uColor,vec3(1.,1.,.96),sat(core+.25*z)),sat((z+halo)*env*powerScale)));}}return vout;",
    "dependencies": [
      "fire-common@1"
    ],
    "params": [
      {
        "id": "powerScale",
        "name": "強さ",
        "min": 0.5,
        "max": 1.5,
        "default": 1,
        "step": 0.05
      },
      {
        "id": "spreadScale",
        "name": "広がり",
        "min": 0.6,
        "max": 1.2,
        "default": 1,
        "step": 0.05
      }
    ]
  },
  {
    "id": "physical-thrust-4",
    "version": 1,
    "name": "刺突・4連撃",
    "category": "物理・刺突",
    "view": "BOTH",
    "duration": 0.88,
    "description": "左から右への細い直線。位置をずらして連続。4回。",
    "body": "if(q<=0.||q>=1.)return vec4(0.);vec4 vout=vec4(0.);float elapsed=q*0.880;p/=spreadScale;for(int i=0;i<4;i++){float k=float(i);float h=(elapsed-k*0.180)/0.340;if(h>0.&&h<1.){float env=smoothstep(0.,.075,h)*(1.-smoothstep(.58,1.,h));float a=(mod(k,2.)*2.-1.)*(.12+.11*floor(k/2.));vec2 v=p-vec2(.04*(mod(k,2.)*2.-1.),.13*(mod(k,3.)-1.));v=vec2(dot(v,dir2(a)),dot(v,dir2(a+1.5707963)));float head=mix(-.58,.66,smoothstep(.01,.52,h)),len=.5+.16*sin(3.14159*h),x=(head-v.x)/len;float shape=smoothstep(-.012,.05,x)*(1.-smoothstep(.78,1.,x));float w=.014+.055*sin(3.14159*sat(x));float z=(1.-smoothstep(w*.35,w,abs(v.y)))*shape,core=(1.-smoothstep(.005,.014,abs(v.y)))*shape;float halo=(1.-smoothstep(w,w+.035,abs(v.y)))*shape*.22;vout=over(vout,vec4(mix(uColor,vec3(1.,1.,.96),sat(core+.25*z)),sat((z+halo)*env*powerScale)));}}return vout;",
    "dependencies": [
      "fire-common@1"
    ],
    "params": [
      {
        "id": "powerScale",
        "name": "強さ",
        "min": 0.5,
        "max": 1.5,
        "default": 1,
        "step": 0.05
      },
      {
        "id": "spreadScale",
        "name": "広がり",
        "min": 0.6,
        "max": 1.2,
        "default": 1,
        "step": 0.05
      }
    ]
  },
  {
    "id": "physical-blunt-1",
    "version": 1,
    "name": "打撃・1連撃",
    "category": "物理・打撃",
    "view": "BOTH",
    "duration": 0.42,
    "description": "衝撃閃光・拡大波・飛散線。着点を変える。1回。",
    "body": "if(q<=0.||q>=1.)return vec4(0.);vec4 vout=vec4(0.);float elapsed=q*0.420;p/=spreadScale;for(int i=0;i<1;i++){float k=float(i);float h=(elapsed-k*0.220)/0.420;if(h>0.&&h<1.){float env=smoothstep(0.,.075,h)*(1.-smoothstep(.58,1.,h));vec2 v=p-vec2(.12*(mod(k,3.)-1.),.11*(mod(k,2.)*2.-1.));float r=length(v),g=1.-pow(1.-h,3.);float flash=(1.-smoothstep(.025,.18+.05*g,r))*(1.-smoothstep(.12,.45,h));float wave=(1.-smoothstep(.009,.04,abs(r-(.06+.54*g))))*(1.-smoothstep(.38,1.,h));float rays=0.;for(int j=0;j<9;j++){float a=float(j)*TAU/9.+k*.77;vec2 d=dir2(a);float rr=(.12+.48*g)*(.72+.28*hash(vec2(float(j),k+3.)));rays=max(rays,(1.-smoothstep(.008,.026,seg(v,d*rr*.55,d*rr)))*(1.-smoothstep(.52,1.,h)));}float dust=(1.-smoothstep(.16,.33,abs(r-.39*g)))*smoothstep(.45,.80,fb(v*24.+k))*g*.28*(1.-h);vout=over(vout,vec4(.45,.42,.38,dust));vout=over(vout,vec4(mix(vec3(1.,.59,.22),vec3(1.,.98,.85),sat(flash+.5*rays)),sat((flash+wave*.7+rays*.85)*env*powerScale)));}}return vout;",
    "dependencies": [
      "fire-common@1"
    ],
    "params": [
      {
        "id": "powerScale",
        "name": "強さ",
        "min": 0.5,
        "max": 1.5,
        "default": 1,
        "step": 0.05
      },
      {
        "id": "spreadScale",
        "name": "広がり",
        "min": 0.6,
        "max": 1.2,
        "default": 1,
        "step": 0.05
      }
    ]
  },
  {
    "id": "physical-blunt-2",
    "version": 1,
    "name": "打撃・2連撃",
    "category": "物理・打撃",
    "view": "BOTH",
    "duration": 0.64,
    "description": "衝撃閃光・拡大波・飛散線。着点を変える。2回。",
    "body": "if(q<=0.||q>=1.)return vec4(0.);vec4 vout=vec4(0.);float elapsed=q*0.640;p/=spreadScale;for(int i=0;i<2;i++){float k=float(i);float h=(elapsed-k*0.220)/0.420;if(h>0.&&h<1.){float env=smoothstep(0.,.075,h)*(1.-smoothstep(.58,1.,h));vec2 v=p-vec2(.12*(mod(k,3.)-1.),.11*(mod(k,2.)*2.-1.));float r=length(v),g=1.-pow(1.-h,3.);float flash=(1.-smoothstep(.025,.18+.05*g,r))*(1.-smoothstep(.12,.45,h));float wave=(1.-smoothstep(.009,.04,abs(r-(.06+.54*g))))*(1.-smoothstep(.38,1.,h));float rays=0.;for(int j=0;j<9;j++){float a=float(j)*TAU/9.+k*.77;vec2 d=dir2(a);float rr=(.12+.48*g)*(.72+.28*hash(vec2(float(j),k+3.)));rays=max(rays,(1.-smoothstep(.008,.026,seg(v,d*rr*.55,d*rr)))*(1.-smoothstep(.52,1.,h)));}float dust=(1.-smoothstep(.16,.33,abs(r-.39*g)))*smoothstep(.45,.80,fb(v*24.+k))*g*.28*(1.-h);vout=over(vout,vec4(.45,.42,.38,dust));vout=over(vout,vec4(mix(vec3(1.,.59,.22),vec3(1.,.98,.85),sat(flash+.5*rays)),sat((flash+wave*.7+rays*.85)*env*powerScale)));}}return vout;",
    "dependencies": [
      "fire-common@1"
    ],
    "params": [
      {
        "id": "powerScale",
        "name": "強さ",
        "min": 0.5,
        "max": 1.5,
        "default": 1,
        "step": 0.05
      },
      {
        "id": "spreadScale",
        "name": "広がり",
        "min": 0.6,
        "max": 1.2,
        "default": 1,
        "step": 0.05
      }
    ]
  },
  {
    "id": "physical-blunt-3",
    "version": 1,
    "name": "打撃・3連撃",
    "category": "物理・打撃",
    "view": "BOTH",
    "duration": 0.86,
    "description": "衝撃閃光・拡大波・飛散線。着点を変える。3回。",
    "body": "if(q<=0.||q>=1.)return vec4(0.);vec4 vout=vec4(0.);float elapsed=q*0.860;p/=spreadScale;for(int i=0;i<3;i++){float k=float(i);float h=(elapsed-k*0.220)/0.420;if(h>0.&&h<1.){float env=smoothstep(0.,.075,h)*(1.-smoothstep(.58,1.,h));vec2 v=p-vec2(.12*(mod(k,3.)-1.),.11*(mod(k,2.)*2.-1.));float r=length(v),g=1.-pow(1.-h,3.);float flash=(1.-smoothstep(.025,.18+.05*g,r))*(1.-smoothstep(.12,.45,h));float wave=(1.-smoothstep(.009,.04,abs(r-(.06+.54*g))))*(1.-smoothstep(.38,1.,h));float rays=0.;for(int j=0;j<9;j++){float a=float(j)*TAU/9.+k*.77;vec2 d=dir2(a);float rr=(.12+.48*g)*(.72+.28*hash(vec2(float(j),k+3.)));rays=max(rays,(1.-smoothstep(.008,.026,seg(v,d*rr*.55,d*rr)))*(1.-smoothstep(.52,1.,h)));}float dust=(1.-smoothstep(.16,.33,abs(r-.39*g)))*smoothstep(.45,.80,fb(v*24.+k))*g*.28*(1.-h);vout=over(vout,vec4(.45,.42,.38,dust));vout=over(vout,vec4(mix(vec3(1.,.59,.22),vec3(1.,.98,.85),sat(flash+.5*rays)),sat((flash+wave*.7+rays*.85)*env*powerScale)));}}return vout;",
    "dependencies": [
      "fire-common@1"
    ],
    "params": [
      {
        "id": "powerScale",
        "name": "強さ",
        "min": 0.5,
        "max": 1.5,
        "default": 1,
        "step": 0.05
      },
      {
        "id": "spreadScale",
        "name": "広がり",
        "min": 0.6,
        "max": 1.2,
        "default": 1,
        "step": 0.05
      }
    ]
  },
  {
    "id": "physical-blunt-4",
    "version": 1,
    "name": "打撃・4連撃",
    "category": "物理・打撃",
    "view": "BOTH",
    "duration": 1.08,
    "description": "衝撃閃光・拡大波・飛散線。着点を変える。4回。",
    "body": "if(q<=0.||q>=1.)return vec4(0.);vec4 vout=vec4(0.);float elapsed=q*1.080;p/=spreadScale;for(int i=0;i<4;i++){float k=float(i);float h=(elapsed-k*0.220)/0.420;if(h>0.&&h<1.){float env=smoothstep(0.,.075,h)*(1.-smoothstep(.58,1.,h));vec2 v=p-vec2(.12*(mod(k,3.)-1.),.11*(mod(k,2.)*2.-1.));float r=length(v),g=1.-pow(1.-h,3.);float flash=(1.-smoothstep(.025,.18+.05*g,r))*(1.-smoothstep(.12,.45,h));float wave=(1.-smoothstep(.009,.04,abs(r-(.06+.54*g))))*(1.-smoothstep(.38,1.,h));float rays=0.;for(int j=0;j<9;j++){float a=float(j)*TAU/9.+k*.77;vec2 d=dir2(a);float rr=(.12+.48*g)*(.72+.28*hash(vec2(float(j),k+3.)));rays=max(rays,(1.-smoothstep(.008,.026,seg(v,d*rr*.55,d*rr)))*(1.-smoothstep(.52,1.,h)));}float dust=(1.-smoothstep(.16,.33,abs(r-.39*g)))*smoothstep(.45,.80,fb(v*24.+k))*g*.28*(1.-h);vout=over(vout,vec4(.45,.42,.38,dust));vout=over(vout,vec4(mix(vec3(1.,.59,.22),vec3(1.,.98,.85),sat(flash+.5*rays)),sat((flash+wave*.7+rays*.85)*env*powerScale)));}}return vout;",
    "dependencies": [
      "fire-common@1"
    ],
    "params": [
      {
        "id": "powerScale",
        "name": "強さ",
        "min": 0.5,
        "max": 1.5,
        "default": 1,
        "step": 0.05
      },
      {
        "id": "spreadScale",
        "name": "広がり",
        "min": 0.6,
        "max": 1.2,
        "default": 1,
        "step": 0.05
      }
    ]
  },
  {
    "id": "hit-flash",
    "version": 1,
    "name": "ヒット・瞬間閃光",
    "category": "ヒット",
    "view": "BOTH",
    "duration": 0.25,
    "description": "命中点の短い白熱閃光。",
    "body": "float e=smoothstep(0.,.07,q)*(1.-smoothstep(.18,1.,q));float r=length(p),core=1.-smoothstep(.02,.16,r);float crossZ=max(exp(-abs(p.x)*70.)*exp(-abs(p.y)*10.),exp(-abs(p.y)*70.)*exp(-abs(p.x)*10.));return vec4(mix(uColor,vec3(1.),core),sat((core+crossZ*.5)*e*powerScale));",
    "dependencies": [
      "fire-common@1"
    ],
    "params": [
      {
        "id": "powerScale",
        "name": "強さ",
        "min": 0.5,
        "max": 1.5,
        "default": 1,
        "step": 0.05
      }
    ]
  },
  {
    "id": "hit-sparks",
    "version": 1,
    "name": "ヒット・金属火花",
    "category": "ヒット",
    "view": "BOTH",
    "duration": 0.42,
    "description": "命中点から金色の火花。",
    "body": "float e=smoothstep(0.,.06,q)*(1.-smoothstep(.45,1.,q)),z=0.;for(int i=0;i<12;i++){float k=float(i),a=hash(vec2(k,7.))*TAU;vec2 d=dir2(a);float r=(.12+.57*q)*(.45+.55*hash(vec2(k,3.)));vec2 c=d*r+vec2(0.,-.15*q*q);z=max(z,1.-smoothstep(.004,.014,seg(p,c-d*.12*(1.-q),c)));}return vec4(mix(vec3(1.,.44,.08),vec3(1.,.97,.67),sat(z)),sat(z*e*powerScale));",
    "dependencies": [
      "fire-common@1"
    ],
    "params": [
      {
        "id": "powerScale",
        "name": "強さ",
        "min": 0.5,
        "max": 1.5,
        "default": 1,
        "step": 0.05
      }
    ]
  },
  {
    "id": "hit-ring",
    "version": 1,
    "name": "ヒット・衝撃輪",
    "category": "ヒット",
    "view": "BOTH",
    "duration": 0.4,
    "description": "輪状の衝撃波が拡大。",
    "body": "float g=1.-pow(1.-q,3.),r=length(p),e=smoothstep(0.,.06,q)*(1.-smoothstep(.32,1.,q));float z=(1.-smoothstep(.007,.032,abs(r-(.06+.63*g))))*e;return vec4(mix(uColor,vec3(.98,1.,1.),.7),sat(z*powerScale));",
    "dependencies": [
      "fire-common@1"
    ],
    "params": [
      {
        "id": "powerScale",
        "name": "強さ",
        "min": 0.5,
        "max": 1.5,
        "default": 1,
        "step": 0.05
      }
    ]
  },
  {
    "id": "hit-dust",
    "version": 1,
    "name": "ヒット・粉塵",
    "category": "ヒット",
    "view": "BOTH",
    "duration": 0.65,
    "description": "打撃後に粉塵が膨らみ消える。",
    "body": "float e=smoothstep(0.,.12,q)*(1.-smoothstep(.50,1.,q));float g=1.-pow(1.-q,3.),z=0.;for(int i=0;i<7;i++){float k=float(i),a=k*TAU/7.;vec2 c=dir2(a)*(.04+.28*g);vec2 v=(p-c)/(.08+.11*g);float n=fb(v*3.+k);z=max(z,(1.-smoothstep(.48,1.15,length(v)+(n-.5)*.4))*(.5+.5*n));}return vec4(.53,.48,.42,sat(z*e*.75*powerScale));",
    "dependencies": [
      "fire-common@1"
    ],
    "params": [
      {
        "id": "powerScale",
        "name": "強さ",
        "min": 0.5,
        "max": 1.5,
        "default": 1,
        "step": 0.05
      }
    ]
  },
  {
    "id": "hit-critical",
    "version": 1,
    "name": "ヒット・クリティカル",
    "category": "ヒット",
    "view": "BOTH",
    "duration": 0.55,
    "description": "星形閃光・放射線・二重衝撃輪。",
    "body": "float r=length(p),a=atan(p.y,p.x),g=1.-pow(1.-q,3.);float e=smoothstep(0.,.045,q)*(1.-smoothstep(.46,1.,q));float star=(1.-smoothstep(.045,.19+.25*pow(abs(cos(a*4.)),14.),r))*(1.-smoothstep(.10,.43,q));float wave=(1.-smoothstep(.009,.027,abs(r-.66*g)))+.45*(1.-smoothstep(.006,.022,abs(r-.44*g)));float rays=pow(abs(cos(a*6.+.3)),22.)*smoothstep(.13,.25,r)*(1.-smoothstep(.52,.73,r));return vec4(mix(vec3(1.,.53,.10),vec3(1.,1.,.91),sat(star+.5*rays)),sat((star+wave*.6+rays*.6)*e*powerScale));",
    "dependencies": [
      "fire-common@1"
    ],
    "params": [
      {
        "id": "powerScale",
        "name": "強さ",
        "min": 0.5,
        "max": 1.5,
        "default": 1,
        "step": 0.05
      }
    ]
  },
  {
    "id": "gacha-charge",
    "version": 1,
    "name": "ガチャ・光の収束",
    "category": "ガチャ",
    "view": "BOTH",
    "duration": 1.15,
    "description": "粒子が中心へ集まり発光。",
    "body": "float e=smoothstep(0.,.07,q)*(1.-smoothstep(.86,1.,q)),z=0.;for(int i=0;i<20;i++){float k=float(i),a=k*2.39996+q*1.8,h=fract(q*1.6+k*.113),r=.72-.65*h;vec2 c=dir2(a)*r;z=max(z,(1.-smoothstep(.008,.025,length(p-c)))*sin(3.14159*h));}float core=1.-smoothstep(.025,.055+.13*q,length(p));return vec4(mix(vec3(.38,.72,1.),vec3(.98,1.,1.),core),sat((z+core)*e*powerScale));",
    "dependencies": [
      "fire-common@1"
    ],
    "params": [
      {
        "id": "powerScale",
        "name": "強さ",
        "min": 0.5,
        "max": 1.5,
        "default": 1,
        "step": 0.05
      }
    ]
  },
  {
    "id": "gacha-ring",
    "version": 1,
    "name": "ガチャ・召喚陣",
    "category": "ガチャ",
    "view": "BOTH",
    "duration": 1.5,
    "description": "二重円と回転する刻印。",
    "body": "float r=length(p),a=atan(p.y,p.x),e=smoothstep(0.,.22,q)*(1.-smoothstep(.83,1.,q)),g=smoothstep(0.,.42,q);float z=(1.-smoothstep(.007,.018,abs(r-.64)))+(1.-smoothstep(.006,.015,abs(r-.50)));float ticks=pow(abs(cos((a-q*.7)*12.)),16.)*smoothstep(.51,.54,r)*(1.-smoothstep(.60,.63,r));float poly=1.-smoothstep(.008,.019,abs(r-(.32+.09*cos((a+q)*6.))));return vec4(mix(vec3(.32,.63,1.),vec3(.90,.98,1.),sat(ticks+.35*poly)),sat((z+ticks+poly*.75)*e*g*powerScale));",
    "dependencies": [
      "fire-common@1"
    ],
    "params": [
      {
        "id": "powerScale",
        "name": "強さ",
        "min": 0.5,
        "max": 1.5,
        "default": 1,
        "step": 0.05
      }
    ]
  },
  {
    "id": "gacha-pillar",
    "version": 1,
    "name": "ガチャ・光柱解放",
    "category": "ガチャ",
    "view": "BOTH",
    "duration": 0.9,
    "description": "光柱が立ち上がり輪を解放。",
    "body": "float e=smoothstep(0.,.07,q)*(1.-smoothstep(.48,1.,q)),g=1.-pow(1.-q,3.),h=.08+.69*g;float beam=(1.-smoothstep(.015,.09+.06*g,abs(p.x)))*(1.-smoothstep(h*.7,h,abs(p.y)));float r=length(p/vec2(1.,.40)),wave=1.-smoothstep(.008,.025,abs(r-.63*g));float rays=((1.-smoothstep(.008,.028,abs(p.x+.18)))+(1.-smoothstep(.008,.028,abs(p.x-.18))))*(1.-smoothstep(.35,.72,abs(p.y)))*.38;return vec4(mix(vec3(.38,.73,1.),vec3(1.),sat(beam)),sat((beam+wave*.6+rays)*e*powerScale));",
    "dependencies": [
      "fire-common@1"
    ],
    "params": [
      {
        "id": "powerScale",
        "name": "強さ",
        "min": 0.5,
        "max": 1.5,
        "default": 1,
        "step": 0.05
      }
    ]
  },
  {
    "id": "gacha-gold",
    "version": 1,
    "name": "ガチャ・金色確定",
    "category": "ガチャ",
    "view": "BOTH",
    "duration": 1.35,
    "description": "金色の光輪と星が放射。",
    "body": "float g=1.-pow(1.-q,3.),e=smoothstep(0.,.07,q)*(1.-smoothstep(.68,1.,q));float r=length(p),a=atan(p.y,p.x);float z=pow(abs(cos(a*7.+q*.6)),12.)*smoothstep(.05,.15,r)*(1.-smoothstep(.48,.76,r))*g;float ringZ=1.-smoothstep(.008,.028,abs(r-.70*g)),stars=0.;for(int i=0;i<10;i++){float k=float(i),ang=k*TAU/10.;vec2 v=p-dir2(ang)*(.12+.5*g);float d=abs(v.x)+abs(v.y);stars=max(stars,(1.-smoothstep(.008,.032,d))*sin(3.14159*q));}return vec4(mix(vec3(1.,.56,.07),vec3(1.,.98,.72),sat(z+stars)),sat((z*.65+ringZ*.75+stars)*e*powerScale));",
    "dependencies": [
      "fire-common@1"
    ],
    "params": [
      {
        "id": "powerScale",
        "name": "強さ",
        "min": 0.5,
        "max": 1.5,
        "default": 1,
        "step": 0.05
      }
    ]
  },
  {
    "id": "gacha-rainbow",
    "version": 1,
    "name": "ガチャ・虹色確定",
    "category": "ガチャ",
    "view": "BOTH",
    "duration": 1.65,
    "description": "虹色の螺旋と中心閃光。",
    "body": "float r=length(p),a=atan(p.y,p.x),g=1.-pow(1.-q,3.),e=smoothstep(0.,.09,q)*(1.-smoothstep(.72,1.,q));float arms=pow(abs(cos(a*3.+r*10.-q*7.)),9.)*smoothstep(.06,.16,r)*(1.-smoothstep(.64,.80,r))*smoothstep(.01,.28,q);float wave=1.-smoothstep(.009,.035,abs(r-.72*g));float core=(1.-smoothstep(.02,.17,r))*(1.-smoothstep(.12,.45,q));vec3 c=.58+.42*cos(a+q*5.+vec3(0.,2.0944,4.1888));return vec4(mix(c,vec3(1.),sat(core)),sat((arms*.75+wave*.8+core)*e*powerScale));",
    "dependencies": [
      "fire-common@1"
    ],
    "params": [
      {
        "id": "powerScale",
        "name": "強さ",
        "min": 0.5,
        "max": 1.5,
        "default": 1,
        "step": 0.05
      }
    ]
  },
  {
    "id": "gacha-reveal",
    "version": 1,
    "name": "ガチャ・結果公開",
    "category": "ガチャ",
    "view": "BOTH",
    "duration": 0.75,
    "description": "結果表示に重ねる閃光と星。カード・文字なし。",
    "body": "float g=1.-pow(1.-q,3.),e=smoothstep(0.,.06,q)*(1.-smoothstep(.54,1.,q));float r=length(p),a=atan(p.y,p.x);float flash=(1.-smoothstep(.05,.28+.22*pow(abs(cos(a*4.)),10.),r))*(1.-smoothstep(.14,.42,q));float z=0.;for(int i=0;i<8;i++){float k=float(i),a0=k*TAU/8.+.28;vec2 v=p-dir2(a0)*(.08+.60*g);float d=abs(v.x)+abs(v.y);z=max(z,1.-smoothstep(.01,.038,d));}return vec4(mix(vec3(1.,.76,.27),vec3(1.),sat(flash)),sat((flash+z)*e*powerScale));",
    "dependencies": [
      "fire-common@1"
    ],
    "params": [
      {
        "id": "powerScale",
        "name": "強さ",
        "min": 0.5,
        "max": 1.5,
        "default": 1,
        "step": 0.05
      }
    ]
  }
]);
const currentMagicCommon="float rrEase(float x){return 1.-pow(1.-sat(x),3.);}\nfloat rrStar(vec2 p,vec2 c,float r){vec2 v=(p-c)/max(.01,r);return exp(-dot(v,v)*5.)+exp(-abs(v.x)*32.-abs(v.y)*3.)+exp(-abs(v.y)*32.-abs(v.x)*3.);}\nfloat rrFloor(vec2 p,vec2 c,float r){float d=length((p-c)/vec2(1.,.34))/max(.01,r);return exp(-d*d*3.)*.8+exp(-d*d*9.)*.55;}\nfloat rrGather(vec2 p,vec2 c,float q,float r,int n){float z=0.;for(int i=0;i<36;i++){if(i>=n)break;float k=float(i),f=sat(q),a=k*2.39996+f*1.7;vec2 d=dir2(a),v=c+d*r*(1.-f*f)*(.38+.62*hash(vec2(k,18.)));z+=ball(p,v,.012+.012*hash(vec2(k,31.)))+glw(seg(p,v,v+d*.09*(1.-f)),.004)*.55;}return z;}\nfloat rrRise(vec2 p,float t,float w,float h,int n){float z=0.;for(int i=0;i<36;i++){if(i>=n)break;float k=float(i),f=fract(t+hash(vec2(k,7.))),x=(hash(vec2(k,13.))-.5)*2.*w;vec2 c=vec2(x+.05*sin(f*TAU+k),-.57+h*f);z+=rrStar(p,c,.021+.016*hash(vec2(k,31.)))*sin(3.14159*f)*.7;}return z;}\nfloat rrColumn(vec2 p,vec2 c,float h,float w){vec2 v=p-c;float y=v.y/max(.01,h);return smoothstep(-.04,.03,y)*(1.-smoothstep(.72,1.,y))*(exp(-pow(v.x/w,4.))*.8+exp(-pow(v.x/(w*2.),2.))*.4);}\nfloat rrCurve(vec2 p,vec2 a,vec2 b,vec2 c,float w){float d=10.;vec2 prev=a;for(int j=1;j<=16;j++){float f=float(j)/16.;vec2 v=mix(mix(a,b,f),mix(b,c,f),f);d=min(d,seg(p,prev,v));prev=v;}return glw(d,w);}\nfloat rrWave(vec2 p,float x,float h,float w,float bend){return rrCurve(p,vec2(x-bend,h),vec2(x+bend,0.),vec2(x-bend,-h),w);}\nfloat rrFog(vec2 p,vec2 c,vec2 r,float t,float seed){vec2 v=(p-c)/max(r,vec2(.01));float n=fb(v*3.8+vec2(t*.9,seed));return (1.-smoothstep(.52,1.12,length(v)+(.5-n)*.55))*(.35+.65*n);}\nfloat rrDome(vec2 p,float r,float h,float w){vec2 v=(p-vec2(0.,-.54))/vec2(max(.01,r),max(.01,h));float d=length(v);return smoothstep(-.03,.04,v.y)*(glw(abs(d-1.)*min(r,h),w)+(1.-smoothstep(.88,1.03,d))*.10);}\nfloat rrCrack(vec2 p,vec2 c,float g,float r,float seed){float z=0.;for(int i=0;i<12;i++){float k=float(i),a=k*2.39996+seed;vec2 d=dir2(a),v=c+d*r*(.45+.55*hash(vec2(k,seed)))*g,m=mix(c,v,.48)+dir2(a+1.57)*.055*g;z+=glw(seg(p,c,m),.004)+glw(seg(p,m,v),.004);}return z;}\nfloat rrBeam(vec2 p,float x,float w,float t){float m=smoothstep(-.86,-.79,p.x)*(1.-smoothstep(x-.06,x+.05,p.x));float y=p.y-.018*sin(p.x*17.-t*TAU*4.);return m*(exp(-pow(y/w,4.))*1.3+exp(-pow(y/(w*2.3),2.))*.58);}\nfloat rrFragments(vec2 p,vec2 c,float g,float r,int n){float z=0.;for(int i=0;i<30;i++){if(i>=n)break;float k=float(i),a=k*2.39996;vec2 v=c+dir2(a)*r*g*(.35+.65*hash(vec2(k,19.)));z+=shard(p,v,a+g*3.,.025+.025*hash(vec2(k,7.)));}return z;}\nfloat rrGlyph(vec2 p,vec2 c,float r,float seed){vec2 v=(p-c)/max(.01,r);float z=glw(seg(v,vec2(-.55,-.7),vec2(-.55,.7))*r,.005);z+=glw(seg(v,vec2(-.55,.2),vec2(.6,.7))*r,.005);z+=glw(seg(v,vec2(-.55,-.25),vec2(.5,-.75))*r,.005);z+=glw(seg(v,vec2(.5,-.75),vec2(.5,.15))*r,.004);return z*(.7+.3*sin(seed));}\nfloat rrEdge(vec2 p){return (1.-smoothstep(.88,.99,abs(p.x)))*(1.-smoothstep(.88,.99,abs(p.y)));}\n\n";
const currentMagicBuiltins=deepFreeze([{"id":"current-gather","version":1,"name":"多方向・生命光収束","category":"収束","view":"SIDE","duration":0.8,"description":"2026-11-29現行個別GLSLの共通関数から抽出。固定v1。","body":"float z=rrGather(p,vec2(0.),rrEase(q),radius,particleCount)*strength*gate(q,0.,1.);return tone(z,effectColor);","dependencies":["fire-common@1","current-magic-common@1"],"params":[{"id":"radius","name":"半径","type":"float","min":0.05,"max":1,"default":0.55,"step":0.01},{"id":"particleCount","name":"粒子数","type":"int","min":1,"max":36,"default":24,"step":1},{"id":"strength","name":"発光強度","type":"float","min":0,"max":3,"default":1,"step":0.05},{"id":"effectColor","name":"色","type":"color","default":"#ffffff"}]},{"id":"current-floor","version":1,"name":"地表・面発光","category":"地表","view":"SIDE","duration":1.2,"description":"2026-11-29現行個別GLSLの共通関数から抽出。固定v1。","body":"return tone(rrFloor(p,vec2(0.,-.55),radius*max(.02,rrEase(q)))*strength*gate(q,0.,1.),effectColor);","dependencies":["fire-common@1","current-magic-common@1"],"params":[{"id":"radius","name":"半径","type":"float","min":0.05,"max":1,"default":0.55,"step":0.01},{"id":"strength","name":"発光強度","type":"float","min":0,"max":3,"default":1,"step":0.05},{"id":"effectColor","name":"色","type":"color","default":"#ffffff"}]},{"id":"current-rise","version":1,"name":"上昇光粒","category":"粒子","view":"SIDE","duration":1.4,"description":"2026-11-29現行個別GLSLの共通関数から抽出。固定v1。","body":"return tone(rrRise(p,t,radius,height,particleCount)*strength*gate(q,0.,1.),effectColor);","dependencies":["fire-common@1","current-magic-common@1"],"params":[{"id":"radius","name":"半径","type":"float","min":0.05,"max":1,"default":0.55,"step":0.01},{"id":"height","name":"高さ","type":"float","min":0.05,"max":1.5,"default":1.1,"step":0.01},{"id":"particleCount","name":"粒子数","type":"int","min":1,"max":36,"default":24,"step":1},{"id":"strength","name":"発光強度","type":"float","min":0,"max":3,"default":1,"step":0.05},{"id":"effectColor","name":"色","type":"color","default":"#ffffff"}]},{"id":"current-column","version":1,"name":"地表光柱","category":"光線","view":"SIDE","duration":1.2,"description":"2026-11-29現行個別GLSLの共通関数から抽出。固定v1。","body":"return tone(rrColumn(p,vec2(0.,-.55),height*max(.01,rrEase(phase(q,0.,.3))),beamWidth)*strength*gate(q,0.,1.),effectColor);","dependencies":["fire-common@1","current-magic-common@1"],"params":[{"id":"height","name":"高さ","type":"float","min":0.05,"max":1.5,"default":1.1,"step":0.01},{"id":"beamWidth","name":"幅","type":"float","min":0.005,"max":0.45,"default":0.12,"step":0.005},{"id":"strength","name":"発光強度","type":"float","min":0,"max":3,"default":1,"step":0.05},{"id":"effectColor","name":"色","type":"color","default":"#ffffff"}]},{"id":"current-star","version":1,"name":"星形閃光","category":"光","view":"SIDE","duration":0.45,"description":"2026-11-29現行個別GLSLの共通関数から抽出。固定v1。","body":"return tone(rrStar(p,vec2(0.),radius*max(.02,rrEase(phase(q,0.,.25))))*strength*gate(q,0.,1.),effectColor);","dependencies":["fire-common@1","current-magic-common@1"],"params":[{"id":"radius","name":"半径","type":"float","min":0.05,"max":1,"default":0.55,"step":0.01},{"id":"strength","name":"発光強度","type":"float","min":0,"max":3,"default":1,"step":0.05},{"id":"effectColor","name":"色","type":"color","default":"#ffffff"}]},{"id":"current-wave","version":1,"name":"曲面圧力波","category":"衝撃波","view":"SIDE","duration":0.8,"description":"2026-11-29現行個別GLSLの共通関数から抽出。固定v1。","body":"return tone(rrWave(p,mix(-.7,.75,rrEase(q)),height*.5,beamWidth*.10,bend)*strength*gate(q,0.,1.),effectColor);","dependencies":["fire-common@1","current-magic-common@1"],"params":[{"id":"height","name":"高さ","type":"float","min":0.05,"max":1.5,"default":1.1,"step":0.01},{"id":"beamWidth","name":"幅","type":"float","min":0.005,"max":0.45,"default":0.12,"step":0.005},{"id":"bend","name":"曲率","type":"float","min":-0.35,"max":0.35,"default":0.13,"step":0.01},{"id":"strength","name":"発光強度","type":"float","min":0,"max":3,"default":1,"step":0.05},{"id":"effectColor","name":"色","type":"color","default":"#ffffff"}]},{"id":"current-fog","version":1,"name":"不規則な靄","category":"霧","view":"SIDE","duration":2,"description":"2026-11-29現行個別GLSLの共通関数から抽出。固定v1。","body":"return vec4(effectColor,sat(rrFog(p,vec2(0.),vec2(radius,height*.5),t,5.)*strength));","dependencies":["fire-common@1","current-magic-common@1"],"params":[{"id":"radius","name":"半径","type":"float","min":0.05,"max":1,"default":0.55,"step":0.01},{"id":"height","name":"高さ","type":"float","min":0.05,"max":1.5,"default":1.1,"step":0.01},{"id":"strength","name":"発光強度","type":"float","min":0,"max":3,"default":1,"step":0.05},{"id":"effectColor","name":"色","type":"color","default":"#ffffff"}]},{"id":"current-dome","version":1,"name":"半透明ドーム","category":"防御","view":"SIDE","duration":1.4,"description":"2026-11-29現行個別GLSLの共通関数から抽出。固定v1。","body":"return tone(rrDome(p,radius,height,beamWidth*.10)*strength,effectColor);","dependencies":["fire-common@1","current-magic-common@1"],"params":[{"id":"radius","name":"半径","type":"float","min":0.05,"max":1,"default":0.55,"step":0.01},{"id":"height","name":"高さ","type":"float","min":0.05,"max":1.5,"default":1.1,"step":0.01},{"id":"beamWidth","name":"幅","type":"float","min":0.005,"max":0.45,"default":0.12,"step":0.005},{"id":"strength","name":"発光強度","type":"float","min":0,"max":3,"default":1,"step":0.05},{"id":"effectColor","name":"色","type":"color","default":"#ffffff"}]},{"id":"current-crack","version":1,"name":"不規則な亀裂","category":"破壊","view":"SIDE","duration":0.7,"description":"2026-11-29現行個別GLSLの共通関数から抽出。固定v1。","body":"return tone(rrCrack(p,vec2(0.),rrEase(q),radius,7.)*strength*gate(q,0.,1.),effectColor);","dependencies":["fire-common@1","current-magic-common@1"],"params":[{"id":"radius","name":"半径","type":"float","min":0.05,"max":1,"default":0.55,"step":0.01},{"id":"strength","name":"発光強度","type":"float","min":0,"max":3,"default":1,"step":0.05},{"id":"effectColor","name":"色","type":"color","default":"#ffffff"}]},{"id":"current-beam","version":1,"name":"指向性熱線","category":"光線","view":"SIDE","duration":0.9,"description":"2026-11-29現行個別GLSLの共通関数から抽出。固定v1。","body":"return tone(rrBeam(p,mix(-.72,.85,rrEase(phase(q,0.,.3))),beamWidth,t)*strength*gate(q,0.,1.),effectColor);","dependencies":["fire-common@1","current-magic-common@1"],"params":[{"id":"beamWidth","name":"幅","type":"float","min":0.005,"max":0.45,"default":0.12,"step":0.005},{"id":"strength","name":"発光強度","type":"float","min":0,"max":3,"default":1,"step":0.05},{"id":"effectColor","name":"色","type":"color","default":"#ffffff"}]},{"id":"current-fragments","version":1,"name":"光片飛散","category":"破壊","view":"SIDE","duration":0.9,"description":"2026-11-29現行個別GLSLの共通関数から抽出。固定v1。","body":"return tone(rrFragments(p,vec2(0.),rrEase(q),radius,particleCount)*strength*gate(q,0.,1.),effectColor);","dependencies":["fire-common@1","current-magic-common@1"],"params":[{"id":"radius","name":"半径","type":"float","min":0.05,"max":1,"default":0.55,"step":0.01},{"id":"particleCount","name":"粒子数","type":"int","min":1,"max":30,"default":18,"step":1},{"id":"strength","name":"発光強度","type":"float","min":0,"max":3,"default":1,"step":0.05},{"id":"effectColor","name":"色","type":"color","default":"#ffffff"}]},{"id":"current-glyph","version":1,"name":"抽象光文字","category":"紋様","view":"SIDE","duration":1,"description":"2026-11-29現行個別GLSLの共通関数から抽出。固定v1。","body":"return tone(rrGlyph(p,vec2(0.),radius,t*6.2831853)*strength*gate(q,0.,1.),effectColor);","dependencies":["fire-common@1","current-magic-common@1"],"params":[{"id":"radius","name":"半径","type":"float","min":0.05,"max":1,"default":0.55,"step":0.01},{"id":"strength","name":"発光強度","type":"float","min":0,"max":3,"default":1,"step":0.05},{"id":"effectColor","name":"色","type":"color","default":"#ffffff"}]}]);
const healingBuiltins=deepFreeze([{"id":"heal-gather","version":1,"name":"生命光・収束","category":"回復・現行演出","view":"SIDE","duration":1,"description":"現行回復GLSLの描画寄与。元演出時刻を保持して分離。","dependencies":["fire-common@1","current-magic-common@1"],"params":[{"id":"radius","name":"半径","type":"float","min":0.02,"max":1,"default":0.55,"step":0.01},{"id":"particleCount","name":"粒子数","type":"int","min":1,"max":36,"default":24,"step":1},{"id":"strength","name":"強度","type":"float","min":0,"max":3,"default":1,"step":0.05},{"id":"buildEnd","name":"収束終了","type":"float","min":0.1,"max":0.8,"default":0.46,"step":0.01},{"id":"phaseStart","name":"元演出開始","type":"float","min":0,"max":1,"default":0,"step":0.005},{"id":"phaseEnd","name":"元演出終了","type":"float","min":0,"max":1,"default":1,"step":0.005},{"id":"effectColor","name":"色","type":"color","default":"#ffffff"}],"body":"float h=mix(phaseStart,phaseEnd,q);return tone(rrGather(p,vec2(0.,.04),rrEase(phase(h,.04,buildEnd)),radius,particleCount)*gate(h,.01,buildEnd+.12)*strength,effectColor);"},{"id":"heal-rise","version":1,"name":"生命光・上昇","category":"回復・現行演出","view":"SIDE","duration":1,"description":"現行回復GLSLの描画寄与。元演出時刻を保持して分離。","dependencies":["fire-common@1","current-magic-common@1"],"params":[{"id":"radius","name":"半径","type":"float","min":0.02,"max":1,"default":0.55,"step":0.01},{"id":"height","name":"高さ","type":"float","min":0.05,"max":1.5,"default":1.1,"step":0.01},{"id":"particleCount","name":"粒子数","type":"int","min":1,"max":36,"default":24,"step":1},{"id":"strength","name":"強度","type":"float","min":0,"max":3,"default":1,"step":0.05},{"id":"flowSpeed","name":"光粒速度","type":"float","min":0.1,"max":4,"default":1.4,"step":0.01},{"id":"phaseStart","name":"元演出開始","type":"float","min":0,"max":1,"default":0,"step":0.005},{"id":"phaseEnd","name":"元演出終了","type":"float","min":0,"max":1,"default":1,"step":0.005},{"id":"effectColor","name":"色","type":"color","default":"#ffffff"}],"body":"float h=mix(phaseStart,phaseEnd,q);return tone(rrRise(p,t*flowSpeed,radius,height,particleCount)*gate(h,phaseStart,phaseEnd)*strength,effectColor);"},{"id":"heal-star","version":1,"name":"生命光・白熱核","category":"回復・現行演出","view":"SIDE","duration":1,"description":"現行回復GLSLの描画寄与。元演出時刻を保持して分離。","dependencies":["fire-common@1","current-magic-common@1"],"params":[{"id":"radius","name":"半径","type":"float","min":0.02,"max":1,"default":0.55,"step":0.01},{"id":"strength","name":"強度","type":"float","min":0,"max":3,"default":1,"step":0.05},{"id":"phaseStart","name":"元演出開始","type":"float","min":0,"max":1,"default":0,"step":0.005},{"id":"phaseEnd","name":"元演出終了","type":"float","min":0,"max":1,"default":1,"step":0.005},{"id":"effectColor","name":"色","type":"color","default":"#ffffff"}],"body":"float h=mix(phaseStart,phaseEnd,q);return tone(rrStar(p,vec2(0.),radius)*gate(h,phaseStart,phaseEnd)*strength,effectColor);"},{"id":"heal-column","version":1,"name":"生命光・光柱","category":"回復・現行演出","view":"SIDE","duration":1,"description":"現行回復GLSLの描画寄与。元演出時刻を保持して分離。","dependencies":["fire-common@1","current-magic-common@1"],"params":[{"id":"height","name":"高さ","type":"float","min":0.05,"max":1.5,"default":1.1,"step":0.01},{"id":"beamWidth","name":"幅","type":"float","min":0.005,"max":0.5,"default":0.12,"step":0.005},{"id":"strength","name":"強度","type":"float","min":0,"max":3,"default":1,"step":0.05},{"id":"phaseStart","name":"元演出開始","type":"float","min":0,"max":1,"default":0,"step":0.005},{"id":"phaseEnd","name":"元演出終了","type":"float","min":0,"max":1,"default":1,"step":0.005},{"id":"effectColor","name":"色","type":"color","default":"#ffffff"}],"body":"float h=mix(phaseStart,phaseEnd,q);return tone(rrColumn(p,vec2(0.,-.56),height,beamWidth)*gate(h,phaseStart,phaseEnd)*strength,effectColor);"},{"id":"heal-area-floor","version":1,"name":"範囲治癒・地表光","category":"回復・現行演出","view":"SIDE","duration":1,"description":"現行回復GLSLの描画寄与。元演出時刻を保持して分離。","dependencies":["fire-common@1","current-magic-common@1"],"params":[{"id":"radius","name":"半径","type":"float","min":0.02,"max":1,"default":0.55,"step":0.01},{"id":"strength","name":"強度","type":"float","min":0,"max":3,"default":1,"step":0.05},{"id":"phaseStart","name":"元演出開始","type":"float","min":0,"max":1,"default":0,"step":0.005},{"id":"phaseEnd","name":"元演出終了","type":"float","min":0,"max":1,"default":1,"step":0.005},{"id":"effectColor","name":"色","type":"color","default":"#ffffff"}],"body":"float h=mix(phaseStart,phaseEnd,q);return tone(rrFloor(p,vec2(0.,-.55),radius*rrEase(phase(h,.08,.44)))*gate(h,.04,1.)*strength,effectColor);"},{"id":"heal-area-columns","version":1,"name":"範囲治癒・多点光柱","category":"回復・現行演出","view":"SIDE","duration":1,"description":"現行回復GLSLの描画寄与。元演出時刻を保持して分離。","dependencies":["fire-common@1","current-magic-common@1"],"params":[{"id":"radius","name":"半径","type":"float","min":0.02,"max":1,"default":0.55,"step":0.01},{"id":"strength","name":"強度","type":"float","min":0,"max":3,"default":1,"step":0.05},{"id":"columnCount","name":"光柱数","type":"int","min":1,"max":12,"default":5,"step":1},{"id":"phaseStart","name":"元演出開始","type":"float","min":0,"max":1,"default":0,"step":0.005},{"id":"phaseEnd","name":"元演出終了","type":"float","min":0,"max":1,"default":1,"step":0.005},{"id":"effectColor","name":"色","type":"color","default":"#ffffff"}],"body":"float h=mix(phaseStart,phaseEnd,q);float z=0.;for(int i=0;i<12;i++){if(i>=columnCount)break;float k=float(i),a=k*2.39996,r=radius*(.22+.60*hash(vec2(k,11.)));vec2 c=vec2(0.,-.55)+dir2(a)*vec2(1.,.34)*r;float b=.40+.025*mod(k,3.),g=rrEase(phase(h,b,b+.13));z+=rrColumn(p,c,1.18*g,.045+strength*.025)*gate(h,b,1.)*strength;}return tone(z,effectColor);"},{"id":"heal-cleanse","version":1,"name":"浄化・異常排出","category":"回復・現行演出","view":"SIDE","duration":1,"description":"現行回復GLSLの描画寄与。元演出時刻を保持して分離。","dependencies":["fire-common@1","current-magic-common@1"],"params":[{"id":"strength","name":"強度","type":"float","min":0,"max":3,"default":1,"step":0.05},{"id":"kind","name":"異常種別 0呪い 1毒 2麻痺","type":"int","min":0,"max":2,"default":0,"step":1},{"id":"phaseStart","name":"元演出開始","type":"float","min":0,"max":1,"default":0,"step":0.005},{"id":"phaseEnd","name":"元演出終了","type":"float","min":0,"max":1,"default":1,"step":0.005},{"id":"effectColor","name":"色","type":"color","default":"#ffffff"}],"body":"float h=mix(phaseStart,phaseEnd,q);float g=rrEase(phase(h,.30,.82)),e=gate(h,.02,.87),z=0.;for(int i=0;i<18;i++){float k=float(i),a=k*2.39996;vec2 c=dir2(a)*(.22+.45*g)*(.5+.5*hash(vec2(k,7.)));if(kind==1)z+=rrFog(p,c,vec2(.12,.18),t,k)*e*(1.-g);else if(kind==2)z+=rrCrack(p,c,.35,.09,k)*e*(1.-g)*.20;else z+=ball(p,c,.035)*e*(1.-g);}return tone(z*strength,effectColor);"},{"id":"heal-wash","version":1,"name":"浄化・洗浄波","category":"回復・現行演出","view":"SIDE","duration":1,"description":"現行回復GLSLの描画寄与。元演出時刻を保持して分離。","dependencies":["fire-common@1","current-magic-common@1"],"params":[{"id":"strength","name":"強度","type":"float","min":0,"max":3,"default":1,"step":0.05},{"id":"phaseStart","name":"元演出開始","type":"float","min":0,"max":1,"default":0,"step":0.005},{"id":"phaseEnd","name":"元演出終了","type":"float","min":0,"max":1,"default":1,"step":0.005},{"id":"effectColor","name":"色","type":"color","default":"#ffffff"}],"body":"float h=mix(phaseStart,phaseEnd,q);float g=rrEase(phase(h,.30,.82));return tone(rrColumn(p,vec2(0.,-.60+1.15*g),.25,.47)*gate(h,.30,1.)*strength,effectColor);"},{"id":"heal-soul","version":1,"name":"蘇生・降下魂光","category":"回復・現行演出","view":"SIDE","duration":1,"description":"現行回復GLSLの描画寄与。元演出時刻を保持して分離。","dependencies":["fire-common@1","current-magic-common@1"],"params":[{"id":"radius","name":"半径","type":"float","min":0.02,"max":1,"default":0.55,"step":0.01},{"id":"strength","name":"強度","type":"float","min":0,"max":3,"default":1,"step":0.05},{"id":"phaseStart","name":"元演出開始","type":"float","min":0,"max":1,"default":0,"step":0.005},{"id":"phaseEnd","name":"元演出終了","type":"float","min":0,"max":1,"default":1,"step":0.005},{"id":"effectColor","name":"色","type":"color","default":"#ffffff"}],"body":"float h=mix(phaseStart,phaseEnd,q);float g=rrEase(phase(h,.25,.59)),e=gate(h,.04,.77);vec2 c=vec2(0.,mix(.73,.02,g));return tone((rrStar(p,c,radius)*e*strength+rrGather(p,c,phase(h,.02,.24),.46,24)*gate(h,.02,.39)*.65+rrColumn(p,vec2(0.,.02),.70*(1.-g),radius*.65)*e*.7),effectColor);"},{"id":"heal-revive-floor","version":1,"name":"蘇生・接地光","category":"回復・現行演出","view":"SIDE","duration":1,"description":"現行回復GLSLの描画寄与。元演出時刻を保持して分離。","dependencies":["fire-common@1","current-magic-common@1"],"params":[{"id":"radius","name":"半径","type":"float","min":0.02,"max":1,"default":0.55,"step":0.01},{"id":"strength","name":"強度","type":"float","min":0,"max":3,"default":1,"step":0.05},{"id":"phaseStart","name":"元演出開始","type":"float","min":0,"max":1,"default":0,"step":0.005},{"id":"phaseEnd","name":"元演出終了","type":"float","min":0,"max":1,"default":1,"step":0.005},{"id":"effectColor","name":"色","type":"color","default":"#ffffff"}],"body":"float h=mix(phaseStart,phaseEnd,q);return tone(rrFloor(p,vec2(0.,-.55),radius)*gate(h,.59,1.)*strength,effectColor);"}]);
const healingRecipes=deepFreeze({"429":[{"id":"heal-gather","start":0.01,"end":0.5800000000000001,"params":{"radius":0.38,"particleCount":9,"strength":0.65,"buildEnd":0.46,"effectColor":"#75ffa8"},"y":0},{"id":"heal-rise","start":0.38,"end":1,"params":{"radius":0.2394,"height":1.16,"particleCount":9,"strength":0.65,"flowSpeed":1.4,"effectColor":"#75ffa8"},"y":0},{"id":"heal-star","start":0.46,"end":0.91,"params":{"radius":0.1444,"strength":0.65,"effectColor":"#75ffa8"},"y":0.04}],"430":[{"id":"heal-cleanse","start":0.02,"end":0.87,"params":{"kind":0,"strength":1,"effectColor":"#943bc2"},"y":0},{"id":"heal-rise","start":0.3,"end":1,"params":{"radius":0.5,"height":1.2,"particleCount":24,"strength":0.65,"flowSpeed":1.4,"effectColor":"#8cffc2"},"y":0},{"id":"heal-star","start":0.3,"end":1,"params":{"radius":0.25,"strength":0.65,"effectColor":"#8cffc2"},"y":0}],"431":[{"id":"heal-gather","start":0.01,"end":0.55,"params":{"radius":0.48,"particleCount":15,"strength":0.65,"buildEnd":0.43,"effectColor":"#75ffa8"},"y":0},{"id":"heal-rise","start":0.35,"end":1,"params":{"radius":0.3024,"height":1.16,"particleCount":15,"strength":0.85,"flowSpeed":1.4,"effectColor":"#75ffa8"},"y":0},{"id":"heal-star","start":0.43,"end":0.91,"params":{"radius":0.1824,"strength":0.85,"effectColor":"#75ffa8"},"y":0.04}],"432":[{"id":"heal-cleanse","start":0.02,"end":0.87,"params":{"kind":1,"strength":1,"effectColor":"#943bc2"},"y":0},{"id":"heal-rise","start":0.3,"end":1,"params":{"radius":0.5,"height":1.2,"particleCount":24,"strength":0.85,"flowSpeed":1.4,"effectColor":"#8cffc2"},"y":0},{"id":"heal-star","start":0.3,"end":1,"params":{"radius":0.25,"strength":0.85,"effectColor":"#8cffc2"},"y":0}],"433":[{"id":"heal-cleanse","start":0.02,"end":0.87,"params":{"kind":2,"strength":1,"effectColor":"#7da6ff"},"y":0},{"id":"heal-rise","start":0.3,"end":1,"params":{"radius":0.5,"height":1.2,"particleCount":24,"strength":0.85,"flowSpeed":1.4,"effectColor":"#8cffc2"},"y":0},{"id":"heal-star","start":0.3,"end":1,"params":{"radius":0.25,"strength":0.85,"effectColor":"#8cffc2"},"y":0}],"434":[{"id":"heal-gather","start":0.01,"end":0.5800000000000001,"params":{"radius":0.65,"particleCount":24,"strength":0.65,"buildEnd":0.46,"effectColor":"#75ffa8"},"y":0},{"id":"heal-rise","start":0.38,"end":1,"params":{"radius":0.40950000000000003,"height":1.16,"particleCount":24,"strength":1.15,"flowSpeed":1.4,"effectColor":"#75ffa8"},"y":0},{"id":"heal-star","start":0.46,"end":0.91,"params":{"radius":0.24700000000000003,"strength":1.15,"effectColor":"#75ffa8"},"y":0.04}],"435":[{"id":"heal-area-floor","start":0.04,"end":1,"params":{"radius":0.54,"strength":0.8,"effectColor":"#7affa3"},"y":0},{"id":"heal-area-columns","start":0.4,"end":1,"params":{"radius":0.54,"columnCount":3,"strength":0.8,"effectColor":"#7affa3"},"y":0},{"id":"heal-rise","start":0.4,"end":1,"params":{"radius":0.43200000000000005,"height":1.25,"particleCount":36,"strength":0.8,"flowSpeed":1.3,"effectColor":"#7affa3"},"y":0}],"436":[{"id":"heal-gather","start":0.01,"end":0.6,"params":{"radius":0.72,"particleCount":30,"strength":0.65,"buildEnd":0.48,"effectColor":"#75ffa8"},"y":0},{"id":"heal-rise","start":0.39999999999999997,"end":1,"params":{"radius":0.4536,"height":1.16,"particleCount":30,"strength":1.65,"flowSpeed":1.4,"effectColor":"#75ffa8"},"y":0},{"id":"heal-star","start":0.48,"end":0.91,"params":{"radius":0.2736,"strength":1.65,"effectColor":"#75ffa8"},"y":0.04},{"id":"heal-column","start":0.48,"end":0.91,"params":{"height":1.34,"beamWidth":0.2,"strength":0.9,"effectColor":"#75ffa8"},"y":0}],"437":[{"id":"heal-area-floor","start":0.04,"end":1,"params":{"radius":0.65,"strength":1.15,"effectColor":"#7affa3"},"y":0},{"id":"heal-area-columns","start":0.4,"end":1,"params":{"radius":0.65,"columnCount":5,"strength":1.15,"effectColor":"#7affa3"},"y":0},{"id":"heal-rise","start":0.4,"end":1,"params":{"radius":0.52,"height":1.25,"particleCount":36,"strength":1.15,"flowSpeed":1.3,"effectColor":"#7affa3"},"y":0}],"438":[{"id":"heal-cleanse","start":0.02,"end":0.87,"params":{"kind":0,"strength":1,"effectColor":"#943bc2"},"y":0},{"id":"heal-rise","start":0.3,"end":1,"params":{"radius":0.5,"height":1.2,"particleCount":24,"strength":1.7,"flowSpeed":1.4,"effectColor":"#8cffc2"},"y":0},{"id":"heal-star","start":0.3,"end":1,"params":{"radius":0.25,"strength":1.7,"effectColor":"#8cffc2"},"y":0}],"439":[{"id":"heal-cleanse","start":0.02,"end":0.87,"params":{"kind":1,"strength":1,"effectColor":"#943bc2"},"y":0},{"id":"heal-rise","start":0.3,"end":1,"params":{"radius":0.5,"height":1.2,"particleCount":24,"strength":1.5,"flowSpeed":1.4,"effectColor":"#8cffc2"},"y":0},{"id":"heal-star","start":0.3,"end":1,"params":{"radius":0.25,"strength":1.5,"effectColor":"#8cffc2"},"y":0},{"id":"heal-wash","start":0.3,"end":1,"params":{"strength":1.7,"effectColor":"#8cffc2"},"y":0}],"440":[{"id":"heal-soul","start":0.02,"end":0.77,"params":{"radius":0.14,"strength":1.15,"effectColor":"#ffe07a"},"y":0},{"id":"heal-revive-floor","start":0.59,"end":1,"params":{"radius":0.37800000000000006,"strength":1.15,"effectColor":"#a6ffb8"},"y":0},{"id":"heal-rise","start":0.58,"end":1,"params":{"radius":0.48,"height":1.22,"particleCount":30,"strength":1.15,"flowSpeed":1.2,"effectColor":"#a6ffb8"},"y":0},{"id":"heal-star","start":0.58,"end":0.91,"params":{"radius":0.196,"strength":1.15,"effectColor":"#a6ffb8"},"y":0.04}],"441":[{"id":"heal-gather","start":0.01,"end":0.6,"params":{"radius":0.78,"particleCount":36,"strength":0.65,"buildEnd":0.48,"effectColor":"#75ffa8"},"y":0},{"id":"heal-rise","start":0.39999999999999997,"end":1,"params":{"radius":0.4914,"height":1.16,"particleCount":36,"strength":2.1,"flowSpeed":1.4,"effectColor":"#75ffa8"},"y":0},{"id":"heal-star","start":0.48,"end":0.91,"params":{"radius":0.2964,"strength":2.1,"effectColor":"#75ffa8"},"y":0.04},{"id":"heal-column","start":0.48,"end":0.96,"params":{"height":1.38,"beamWidth":0.28,"strength":1.4,"effectColor":"#75ffa8"},"y":0}],"442":[{"id":"heal-area-floor","start":0.04,"end":1,"params":{"radius":0.72,"strength":1.5,"effectColor":"#7affa3"},"y":0},{"id":"heal-area-columns","start":0.4,"end":1,"params":{"radius":0.72,"columnCount":7,"strength":1.5,"effectColor":"#7affa3"},"y":0},{"id":"heal-rise","start":0.4,"end":1,"params":{"radius":0.576,"height":1.25,"particleCount":36,"strength":1.5,"flowSpeed":1.3,"effectColor":"#7affa3"},"y":0}],"443":[{"id":"heal-soul","start":0.02,"end":0.77,"params":{"radius":0.2,"strength":1.65,"effectColor":"#ffe07a"},"y":0},{"id":"heal-revive-floor","start":0.59,"end":1,"params":{"radius":0.54,"strength":1.65,"effectColor":"#a6ffb8"},"y":0},{"id":"heal-rise","start":0.58,"end":1,"params":{"radius":0.48,"height":1.22,"particleCount":30,"strength":1.65,"flowSpeed":1.2,"effectColor":"#a6ffb8"},"y":0},{"id":"heal-star","start":0.58,"end":0.91,"params":{"radius":0.27999999999999997,"strength":1.65,"effectColor":"#a6ffb8"},"y":0.04}],"444":[{"id":"heal-area-floor","start":0.04,"end":1,"params":{"radius":0.78,"strength":1.85,"effectColor":"#7affa3"},"y":0},{"id":"heal-area-columns","start":0.4,"end":1,"params":{"radius":0.78,"columnCount":9,"strength":1.85,"effectColor":"#7affa3"},"y":0},{"id":"heal-rise","start":0.4,"end":1,"params":{"radius":0.6240000000000001,"height":1.25,"particleCount":36,"strength":1.85,"flowSpeed":1.3,"effectColor":"#7affa3"},"y":0}],"445":[{"id":"heal-soul","start":0.02,"end":0.77,"params":{"radius":0.28,"strength":2.4,"effectColor":"#ffe07a"},"y":0},{"id":"heal-revive-floor","start":0.59,"end":1,"params":{"radius":0.7560000000000001,"strength":2.4,"effectColor":"#a6ffb8"},"y":0},{"id":"heal-rise","start":0.58,"end":1,"params":{"radius":0.48,"height":1.22,"particleCount":30,"strength":2.4,"flowSpeed":1.2,"effectColor":"#a6ffb8"},"y":0},{"id":"heal-star","start":0.58,"end":0.91,"params":{"radius":0.392,"strength":2.4,"effectColor":"#a6ffb8"},"y":0.04}],"446":[{"id":"heal-area-floor","start":0.04,"end":1,"params":{"radius":0.84,"strength":2.3,"effectColor":"#7affa3"},"y":0},{"id":"heal-area-columns","start":0.4,"end":1,"params":{"radius":0.84,"columnCount":12,"strength":2.3,"effectColor":"#7affa3"},"y":0},{"id":"heal-rise","start":0.4,"end":1,"params":{"radius":0.672,"height":1.25,"particleCount":36,"strength":2.3,"flowSpeed":1.3,"effectColor":"#7affa3"},"y":0}]});
function healingSample(record){const list=healingRecipes[record.row];if(record.attribute!=="回復"||!list)return null;const c=create(record.duration,"SIDE");c.name=record.name;c.loop=record.loop;for(const [i,d] of list.entries()){const p=instance(d.id,"heal-"+i,d.start*c.duration,d.end*c.duration);p.timeMode="scene";p.y=p.endY=d.y;p.params={...p.params,...d.params,phaseStart:d.start,phaseEnd:d.end};c.parts.push(p);}return validate(c);}
const soundBuiltins=deepFreeze([{"id":"sound-converge","version":1,"name":"音波・収束","category":"音・言霊","view":"SIDE","duration":1,"description":"現行音・言霊GLSLから抽出した編集用部品。","dependencies":["fire-common@1","current-magic-common@1"],"params":[{"id":"waveWidth","name":"波の太さ","min":0.003,"max":0.05,"default":0.008,"step":0.001,"type":"float"},{"id":"strength","name":"強度","min":0,"max":3,"default":1,"step":0.05,"type":"float"},{"id":"effectColor","name":"色","type":"color","default":"#ffffff"},{"id":"phaseStart","name":"原演出開始","min":0,"max":1,"default":0,"step":0.005,"type":"float"},{"id":"phaseEnd","name":"原演出終了","min":0,"max":1,"default":1,"step":0.005,"type":"float"},{"id":"formation","name":"発動形成","type":"bool","default":false}],"body":"float h=mix(phaseStart,phaseEnd,q);float f=formation?rrEase(phase(h,.32,.72)):1.;float z=0.;for(int i=0;i<6;i++){float k=float(i),g=phase(h,.05+k*.05,.66+k*.025);z+=ring(p,vec2(0.),vec2(.10+.65*(1.-g),.06+.42*(1.-g)),waveWidth)*gate(h,.05+k*.05,.82);}return tone(z*strength,effectColor);"},{"id":"sound-silence","version":1,"name":"音波・減衰","category":"音・言霊","view":"SIDE","duration":1,"description":"現行音・言霊GLSLから抽出した編集用部品。","dependencies":["fire-common@1","current-magic-common@1"],"params":[{"id":"waveWidth","name":"波の太さ","min":0.003,"max":0.05,"default":0.008,"step":0.001,"type":"float"},{"id":"strength","name":"強度","min":0,"max":3,"default":1,"step":0.05,"type":"float"},{"id":"effectColor","name":"色","type":"color","default":"#ffffff"},{"id":"phaseStart","name":"原演出開始","min":0,"max":1,"default":0,"step":0.005,"type":"float"},{"id":"phaseEnd","name":"原演出終了","min":0,"max":1,"default":1,"step":0.005,"type":"float"},{"id":"formation","name":"発動形成","type":"bool","default":false}],"body":"float h=mix(phaseStart,phaseEnd,q);float f=formation?rrEase(phase(h,.32,.72)):1.;float g=phase(h,.05,.75),z=0.;for(int i=0;i<5;i++){float k=float(i);z+=ring(p,vec2(0.),vec2(.16+k*.12,.10+k*.08),waveWidth)*gate(h,.02,.95)*(1.-g)*(.7+.3*sin(t*TAU+k));}return tone(z*strength,effectColor);"},{"id":"sound-resonance","version":1,"name":"音共鳴・振動環","category":"音・言霊","view":"SIDE","duration":1,"description":"現行音・言霊GLSLから抽出した編集用部品。","dependencies":["fire-common@1","current-magic-common@1"],"params":[{"id":"waveWidth","name":"波の太さ","min":0.003,"max":0.05,"default":0.008,"step":0.001,"type":"float"},{"id":"strength","name":"強度","min":0,"max":3,"default":1,"step":0.05,"type":"float"},{"id":"effectColor","name":"色","type":"color","default":"#ffffff"},{"id":"phaseStart","name":"原演出開始","min":0,"max":1,"default":0,"step":0.005,"type":"float"},{"id":"phaseEnd","name":"原演出終了","min":0,"max":1,"default":1,"step":0.005,"type":"float"},{"id":"formation","name":"発動形成","type":"bool","default":false}],"body":"float h=mix(phaseStart,phaseEnd,q);float f=formation?rrEase(phase(h,.32,.72)):1.;t=formation&&h>=1.?0.:fract(t);float z=0.;for(int i=0;i<4;i++){float k=float(i),a=.12+.08*sin(t*TAU*2.+k);z+=ring(p,vec2(.02*sin(t*TAU*3.),0.),vec2((.30+k*.13+a)*f,(.40+k*.11+a)*f),waveWidth)*f;}return tone(z*strength,effectColor);"},{"id":"sound-ultrasound","version":1,"name":"超音波・高周波面","category":"音・言霊","view":"SIDE","duration":1,"description":"現行音・言霊GLSLから抽出した編集用部品。","dependencies":["fire-common@1","current-magic-common@1"],"params":[{"id":"waveWidth","name":"波の太さ","min":0.003,"max":0.05,"default":0.008,"step":0.001,"type":"float"},{"id":"strength","name":"強度","min":0,"max":3,"default":1,"step":0.05,"type":"float"},{"id":"effectColor","name":"色","type":"color","default":"#ffffff"},{"id":"phaseStart","name":"原演出開始","min":0,"max":1,"default":0,"step":0.005,"type":"float"},{"id":"phaseEnd","name":"原演出終了","min":0,"max":1,"default":1,"step":0.005,"type":"float"},{"id":"formation","name":"発動形成","type":"bool","default":false}],"body":"float h=mix(phaseStart,phaseEnd,q);float f=formation?rrEase(phase(h,.32,.72)):1.;float g=rrEase(phase(h,.15,.42)),e=gate(h,.13,.96),z=0.;for(int i=0;i<14;i++){float k=float(i),x=-.72+1.48*fract(t*3.+k/14.);z+=rrWave(p,x,.14+.15*(x+.72),waveWidth,.04)*e*step(x,mix(-.72,.83,g));}return tone(z*strength,effectColor);"},{"id":"sound-pulse","version":1,"name":"指向性・連続音圧波","category":"音・言霊","view":"SIDE","duration":1,"description":"現行音・言霊GLSLから抽出した編集用部品。","dependencies":["fire-common@1","current-magic-common@1"],"params":[{"id":"waveCount","name":"波数","min":1,"max":14,"default":5,"step":1,"type":"int"},{"id":"height","name":"高さ","min":0.05,"max":1,"default":0.6,"step":0.01,"type":"float"},{"id":"waveWidth","name":"波の太さ","min":0.003,"max":0.05,"default":0.008,"step":0.001,"type":"float"},{"id":"strength","name":"強度","min":0,"max":3,"default":1,"step":0.05,"type":"float"},{"id":"effectColor","name":"色","type":"color","default":"#ffffff"},{"id":"phaseStart","name":"原演出開始","min":0,"max":1,"default":0,"step":0.005,"type":"float"},{"id":"phaseEnd","name":"原演出終了","min":0,"max":1,"default":1,"step":0.005,"type":"float"},{"id":"formation","name":"発動形成","type":"bool","default":false}],"body":"float h=mix(phaseStart,phaseEnd,q);float f=formation?rrEase(phase(h,.32,.72)):1.;float z=0.;for(int i=0;i<14;i++){if(i>=waveCount)break;float k=float(i),b=.28+.055*k,g=rrEase(phase(h,b,b+.42));z+=rrWave(p,mix(-.73,.79,g),height,waveWidth,.13+.05*g)*gate(h,b,b+.55);}return tone(z*strength,effectColor);"},{"id":"sound-charge","version":1,"name":"音圧・蓄積","category":"音・言霊","view":"SIDE","duration":1,"description":"現行音・言霊GLSLから抽出した編集用部品。","dependencies":["fire-common@1","current-magic-common@1"],"params":[{"id":"radius","name":"半径","min":0.02,"max":1,"default":0.55,"step":0.01,"type":"float"},{"id":"particleCount","name":"粒子数","min":1,"max":36,"default":18,"step":1,"type":"int"},{"id":"buildEnd","name":"収束終了","min":0.1,"max":0.7,"default":0.25,"step":0.01,"type":"float"},{"id":"strength","name":"強度","min":0,"max":3,"default":1,"step":0.05,"type":"float"},{"id":"effectColor","name":"色","type":"color","default":"#ffffff"},{"id":"phaseStart","name":"原演出開始","min":0,"max":1,"default":0,"step":0.005,"type":"float"},{"id":"phaseEnd","name":"原演出終了","min":0,"max":1,"default":1,"step":0.005,"type":"float"},{"id":"formation","name":"発動形成","type":"bool","default":false}],"body":"float h=mix(phaseStart,phaseEnd,q);float f=formation?rrEase(phase(h,.32,.72)):1.;return tone(rrGather(p,vec2(0.),phase(h,.02,buildEnd),radius,particleCount)*gate(h,.01,phaseEnd)*strength,effectColor);"},{"id":"sound-standing","version":1,"name":"定常波・節と腹","category":"音・言霊","view":"SIDE","duration":1,"description":"現行音・言霊GLSLから抽出した編集用部品。","dependencies":["fire-common@1","current-magic-common@1"],"params":[{"id":"height","name":"高さ","min":0.05,"max":1,"default":0.6,"step":0.01,"type":"float"},{"id":"waveWidth","name":"波の太さ","min":0.003,"max":0.05,"default":0.008,"step":0.001,"type":"float"},{"id":"strength","name":"強度","min":0,"max":3,"default":1,"step":0.05,"type":"float"},{"id":"effectColor","name":"色","type":"color","default":"#ffffff"},{"id":"phaseStart","name":"原演出開始","min":0,"max":1,"default":0,"step":0.005,"type":"float"},{"id":"phaseEnd","name":"原演出終了","min":0,"max":1,"default":1,"step":0.005,"type":"float"},{"id":"formation","name":"発動形成","type":"bool","default":false}],"body":"float h=mix(phaseStart,phaseEnd,q);float f=formation?rrEase(phase(h,.32,.72)):1.;t=formation&&h>=1.?0.:fract(t);float z=0.;for(int i=0;i<6;i++){float k=float(i),x=(k-2.5)*.25,m=.45+.55*sin(t*TAU*2.+k*3.14159);z+=rrWave(p,x,height,waveWidth,.12)*m*f;}return tone(z*strength,effectColor);"},{"id":"sound-lift","version":1,"name":"音浮揚・水平圧力面","category":"音・言霊","view":"SIDE","duration":1,"description":"現行音・言霊GLSLから抽出した編集用部品。","dependencies":["fire-common@1","current-magic-common@1"],"params":[{"id":"waveWidth","name":"波の太さ","min":0.003,"max":0.05,"default":0.008,"step":0.001,"type":"float"},{"id":"strength","name":"強度","min":0,"max":3,"default":1,"step":0.05,"type":"float"},{"id":"effectColor","name":"色","type":"color","default":"#ffffff"},{"id":"phaseStart","name":"原演出開始","min":0,"max":1,"default":0,"step":0.005,"type":"float"},{"id":"phaseEnd","name":"原演出終了","min":0,"max":1,"default":1,"step":0.005,"type":"float"},{"id":"formation","name":"発動形成","type":"bool","default":false}],"body":"float h=mix(phaseStart,phaseEnd,q);float f=formation?rrEase(phase(h,.32,.72)):1.;t=formation&&h>=1.?0.:fract(t);float z=0.;for(int i=0;i<4;i++){float k=float(i),y=-.55+k*.31;z+=ring(p,vec2(0.,y),vec2(.55*f,.19*f),waveWidth)*f*(.65+.35*sin(t*TAU+k));}return tone(z*strength,effectColor);"},{"id":"sound-lift-core","version":1,"name":"音浮揚・浮遊核","category":"音・言霊","view":"SIDE","duration":1,"description":"現行音・言霊GLSLから抽出した編集用部品。","dependencies":["fire-common@1","current-magic-common@1"],"params":[{"id":"radius","name":"半径","min":0.02,"max":1,"default":0.55,"step":0.01,"type":"float"},{"id":"strength","name":"強度","min":0,"max":3,"default":1,"step":0.05,"type":"float"},{"id":"effectColor","name":"色","type":"color","default":"#ffffff"},{"id":"phaseStart","name":"原演出開始","min":0,"max":1,"default":0,"step":0.005,"type":"float"},{"id":"phaseEnd","name":"原演出終了","min":0,"max":1,"default":1,"step":0.005,"type":"float"},{"id":"formation","name":"発動形成","type":"bool","default":false}],"body":"float h=mix(phaseStart,phaseEnd,q);float f=formation?rrEase(phase(h,.32,.72)):1.;t=formation&&h>=1.?0.:fract(t);return tone(ball(p,vec2(0.,.03+.09*sin(t*TAU)),radius)*f*strength,effectColor);"},{"id":"sound-cancel","version":1,"name":"音相殺・逆位相衝突","category":"音・言霊","view":"SIDE","duration":1,"description":"現行音・言霊GLSLから抽出した編集用部品。","dependencies":["fire-common@1","current-magic-common@1"],"params":[{"id":"height","name":"高さ","min":0.05,"max":1,"default":0.6,"step":0.01,"type":"float"},{"id":"waveWidth","name":"波の太さ","min":0.003,"max":0.05,"default":0.008,"step":0.001,"type":"float"},{"id":"strength","name":"強度","min":0,"max":3,"default":1,"step":0.05,"type":"float"},{"id":"effectColor","name":"色","type":"color","default":"#ffffff"},{"id":"phaseStart","name":"原演出開始","min":0,"max":1,"default":0,"step":0.005,"type":"float"},{"id":"phaseEnd","name":"原演出終了","min":0,"max":1,"default":1,"step":0.005,"type":"float"},{"id":"formation","name":"発動形成","type":"bool","default":false}],"body":"float h=mix(phaseStart,phaseEnd,q);float f=formation?rrEase(phase(h,.32,.72)):1.;float g=rrEase(phase(h,.10,.63)),z=0.;for(int i=0;i<5;i++){float k=float(i),x=max(0.,.78*(1.-g)-k*.07);z+=(rrWave(p,-x,height,waveWidth,.08)+rrWave(p,x,height,waveWidth,-.08))*gate(h,.05,.74);}return tone(z*strength,effectColor);"},{"id":"sound-discord","version":1,"name":"不和・交差振動","category":"音・言霊","view":"SIDE","duration":1,"description":"現行音・言霊GLSLから抽出した編集用部品。","dependencies":["fire-common@1","current-magic-common@1"],"params":[{"id":"height","name":"高さ","min":0.05,"max":1,"default":0.6,"step":0.01,"type":"float"},{"id":"waveWidth","name":"波の太さ","min":0.003,"max":0.05,"default":0.008,"step":0.001,"type":"float"},{"id":"strength","name":"強度","min":0,"max":3,"default":1,"step":0.05,"type":"float"},{"id":"effectColor","name":"色","type":"color","default":"#ffffff"},{"id":"phaseStart","name":"原演出開始","min":0,"max":1,"default":0,"step":0.005,"type":"float"},{"id":"phaseEnd","name":"原演出終了","min":0,"max":1,"default":1,"step":0.005,"type":"float"},{"id":"formation","name":"発動形成","type":"bool","default":false}],"body":"float h=mix(phaseStart,phaseEnd,q);float f=formation?rrEase(phase(h,.32,.72)):1.;t=formation&&h>=1.?0.:fract(t);float z=0.;for(int i=0;i<7;i++){float k=float(i),x=(k-3.)*.19+.09*sin(t*TAU*3.+k);z+=rrWave(p,x,height*f,waveWidth,.17*sin(t*TAU*2.+k))*f;}return tone(z*strength,effectColor);"},{"id":"sound-crack","version":1,"name":"音響・亀裂拡大","category":"音・言霊","view":"SIDE","duration":1,"description":"現行音・言霊GLSLから抽出した編集用部品。","dependencies":["fire-common@1","current-magic-common@1"],"params":[{"id":"radius","name":"半径","min":0.02,"max":1,"default":0.55,"step":0.01,"type":"float"},{"id":"growEnd","name":"拡大終了","min":0.1,"max":1,"default":0.8,"step":0.01,"type":"float"},{"id":"crackSeed","name":"亀裂乱数","min":0,"max":30,"default":7,"step":1,"type":"float"},{"id":"strength","name":"強度","min":0,"max":3,"default":1,"step":0.05,"type":"float"},{"id":"effectColor","name":"色","type":"color","default":"#ffffff"},{"id":"phaseStart","name":"原演出開始","min":0,"max":1,"default":0,"step":0.005,"type":"float"},{"id":"phaseEnd","name":"原演出終了","min":0,"max":1,"default":1,"step":0.005,"type":"float"},{"id":"formation","name":"発動形成","type":"bool","default":false}],"body":"float h=mix(phaseStart,phaseEnd,q);float f=formation?rrEase(phase(h,.32,.72)):1.;return tone(rrCrack(p,vec2(0.),phase(h,phaseStart,growEnd),radius,crackSeed)*gate(h,phaseStart,phaseEnd)*strength,effectColor);"},{"id":"sound-break","version":1,"name":"音響・破片飛散","category":"音・言霊","view":"SIDE","duration":1,"description":"現行音・言霊GLSLから抽出した編集用部品。","dependencies":["fire-common@1","current-magic-common@1"],"params":[{"id":"radius","name":"半径","min":0.02,"max":1,"default":0.55,"step":0.01,"type":"float"},{"id":"particleCount","name":"破片数","min":1,"max":30,"default":24,"step":1,"type":"int"},{"id":"strength","name":"強度","min":0,"max":3,"default":1,"step":0.05,"type":"float"},{"id":"effectColor","name":"色","type":"color","default":"#ffffff"},{"id":"phaseStart","name":"原演出開始","min":0,"max":1,"default":0,"step":0.005,"type":"float"},{"id":"phaseEnd","name":"原演出終了","min":0,"max":1,"default":1,"step":0.005,"type":"float"},{"id":"formation","name":"発動形成","type":"bool","default":false}],"body":"float h=mix(phaseStart,phaseEnd,q);float f=formation?rrEase(phase(h,.32,.72)):1.;return tone(rrFragments(p,vec2(0.),phase(h,phaseStart,.94),radius,particleCount)*gate(h,phaseStart,phaseEnd)*strength,effectColor);"},{"id":"sound-hymn","version":1,"name":"聖歌・地表旋律波","category":"音・言霊","view":"SIDE","duration":1,"description":"現行音・言霊GLSLから抽出した編集用部品。","dependencies":["fire-common@1","current-magic-common@1"],"params":[{"id":"radius","name":"半径","min":0.02,"max":1,"default":0.55,"step":0.01,"type":"float"},{"id":"waveWidth","name":"波の太さ","min":0.003,"max":0.05,"default":0.008,"step":0.001,"type":"float"},{"id":"strength","name":"強度","min":0,"max":3,"default":1,"step":0.05,"type":"float"},{"id":"effectColor","name":"色","type":"color","default":"#ffffff"},{"id":"phaseStart","name":"原演出開始","min":0,"max":1,"default":0,"step":0.005,"type":"float"},{"id":"phaseEnd","name":"原演出終了","min":0,"max":1,"default":1,"step":0.005,"type":"float"},{"id":"formation","name":"発動形成","type":"bool","default":false}],"body":"float h=mix(phaseStart,phaseEnd,q);float f=formation?rrEase(phase(h,.32,.72)):1.;float z=0.;for(int i=0;i<5;i++){float k=float(i),b=.40+k*.07,g=rrEase(phase(h,b,b+.32));z+=ring(p,vec2(0.,-.52),vec2(radius*g,radius*.34*g),waveWidth)*gate(h,b,1.);}return tone(z*strength,effectColor);"},{"id":"sound-words","version":1,"name":"言霊・文字状光","category":"音・言霊","view":"SIDE","duration":1,"description":"現行音・言霊GLSLから抽出した編集用部品。","dependencies":["fire-common@1","current-magic-common@1"],"params":[{"id":"radius","name":"半径","min":0.02,"max":1,"default":0.55,"step":0.01,"type":"float"},{"id":"strength","name":"強度","min":0,"max":3,"default":1,"step":0.05,"type":"float"},{"id":"effectColor","name":"色","type":"color","default":"#ffffff"},{"id":"phaseStart","name":"原演出開始","min":0,"max":1,"default":0,"step":0.005,"type":"float"},{"id":"phaseEnd","name":"原演出終了","min":0,"max":1,"default":1,"step":0.005,"type":"float"},{"id":"formation","name":"発動形成","type":"bool","default":false}],"body":"float h=mix(phaseStart,phaseEnd,q);float f=formation?rrEase(phase(h,.32,.72)):1.;float z=0.;for(int j=0;j<4;j++){float k=float(j),g=rrEase(phase(h,.42+k*.06,.73+k*.04));z+=rrGlyph(p,vec2(mix(-.58,.67,g),.15*sin(k*2.)),radius,k)*gate(h,.42+k*.06,.95);}return tone(z*strength,effectColor);"}]);
const soundRecipes=deepFreeze({"369":[{"id":"sound-converge","start":0.05,"end":0.82,"params":{"waveWidth":0.005,"effectColor":"#a6d9ff"},"x":0,"y":0}],"370":[{"id":"sound-silence","start":0.02,"end":0.95,"params":{"waveWidth":0.005,"effectColor":"#a8c9e0"},"x":0,"y":0}],"371":[{"id":"sound-resonance","start":0,"end":1,"params":{"effectColor":"#b3d1ff","waveWidth":0.005},"x":0,"y":0}],"372":[{"id":"sound-ultrasound","start":0.13,"end":0.96,"params":{"waveWidth":0.0035,"effectColor":"#ade0ff"},"x":0,"y":0}],"373":[{"id":"sound-charge","start":0.01,"end":0.32,"params":{"radius":0.3,"particleCount":18,"buildEnd":0.25,"strength":0.65,"effectColor":"#7aabff"},"x":-0.64,"y":0},{"id":"sound-pulse","start":0.28,"end":1,"params":{"waveCount":3,"waveWidth":0.011,"height":0.62,"strength":1.3900000000000001,"effectColor":"#7aabff"},"x":0,"y":0}],"374":[{"id":"sound-charge","start":0.01,"end":0.32,"params":{"radius":0.3,"particleCount":18,"buildEnd":0.25,"strength":0.65,"effectColor":"#d4c2ff"},"x":-0.64,"y":0},{"id":"sound-pulse","start":0.28,"end":1,"params":{"waveCount":5,"waveWidth":0.008,"height":0.56,"strength":1.3900000000000001,"effectColor":"#d4c2ff"},"x":0,"y":0}],"375":[{"id":"sound-charge","start":0.01,"end":0.32,"params":{"radius":0.3,"particleCount":18,"buildEnd":0.25,"strength":0.65,"effectColor":"#b5e3ff"},"x":-0.64,"y":0},{"id":"sound-pulse","start":0.28,"end":1,"params":{"waveCount":5,"waveWidth":0.014,"height":0.66,"strength":1.52,"effectColor":"#b5e3ff"},"x":0,"y":0},{"id":"heal-star","start":0.57,"end":0.88,"params":{"radius":0.22,"strength":1,"effectColor":"#b5e3ff"},"x":0.72,"y":0}],"376":[{"id":"sound-standing","start":0,"end":1,"params":{"effectColor":"#9ecfff","height":0.58,"waveWidth":0.008},"x":0,"y":0}],"377":[{"id":"sound-lift","start":0,"end":1,"params":{"effectColor":"#a6deff","waveWidth":0.007},"x":0,"y":0},{"id":"sound-lift-core","start":0,"end":1,"params":{"radius":0.07,"effectColor":"#a6deff"},"x":0,"y":0}],"378":[{"id":"sound-charge","start":0.01,"end":0.32,"params":{"radius":0.3,"particleCount":18,"buildEnd":0.25,"strength":0.65,"effectColor":"#d1b3ff"},"x":-0.64,"y":0},{"id":"sound-pulse","start":0.28,"end":1,"params":{"waveCount":4,"waveWidth":0.016,"height":0.7,"strength":1.52,"effectColor":"#d1b3ff"},"x":0,"y":0}],"379":[{"id":"sound-cancel","start":0.05,"end":0.74,"params":{"height":0.55,"waveWidth":0.008,"effectColor":"#b3d9ff"},"x":0,"y":0}],"380":[{"id":"sound-discord","start":0,"end":1,"params":{"effectColor":"#c982ff","height":0.58,"waveWidth":0.007},"x":0,"y":0}],"381":[{"id":"sound-charge","start":0.01,"end":0.32,"params":{"radius":0.3,"particleCount":18,"buildEnd":0.25,"strength":0.65,"effectColor":"#ccebff"},"x":-0.64,"y":0},{"id":"sound-pulse","start":0.28,"end":1,"params":{"waveCount":6,"waveWidth":0.019,"height":0.76,"strength":1.78,"effectColor":"#ccebff"},"x":0,"y":0},{"id":"sound-crack","start":0.54,"end":0.95,"params":{"radius":0.3,"growEnd":0.8,"crackSeed":7,"strength":0.7,"effectColor":"#ccebff"},"x":0.65,"y":0}],"382":[{"id":"sound-charge","start":0.01,"end":0.42,"params":{"radius":0.72,"particleCount":30,"buildEnd":0.34,"effectColor":"#b5dbff"},"x":0,"y":0},{"id":"sound-crack","start":0.38,"end":0.83,"params":{"radius":0.72,"growEnd":0.57,"crackSeed":11,"effectColor":"#b5dbff"},"x":0,"y":0},{"id":"sound-break","start":0.64,"end":1,"params":{"radius":0.8,"particleCount":24,"effectColor":"#b5dbff"},"x":0,"y":0}],"383":[{"id":"sound-charge","start":0.01,"end":0.45,"params":{"radius":0.72,"particleCount":30,"buildEnd":0.35,"effectColor":"#ffe08f"},"x":0,"y":0.15},{"id":"sound-hymn","start":0.4,"end":1,"params":{"radius":0.8,"waveWidth":0.009,"effectColor":"#ffe08f"},"x":0,"y":0},{"id":"heal-rise","start":0.4,"end":1,"params":{"radius":0.68,"height":1.3,"particleCount":36,"strength":1.5,"flowSpeed":1,"effectColor":"#ffe08f"},"x":0,"y":0}],"384":[{"id":"sound-charge","start":0.01,"end":0.32,"params":{"radius":0.3,"particleCount":18,"buildEnd":0.25,"strength":0.65,"effectColor":"#e8c7ff"},"x":-0.64,"y":0},{"id":"sound-pulse","start":0.28,"end":1,"params":{"waveCount":6,"waveWidth":0.018,"height":0.75,"strength":1.9100000000000001,"effectColor":"#e8c7ff"},"x":0,"y":0},{"id":"sound-words","start":0.42,"end":0.95,"params":{"radius":0.16,"effectColor":"#e8c7ff"},"x":0,"y":0}]});
function soundSample(record){const list=soundRecipes[record.row];if(!["音","言霊"].includes(record.attribute)||!list)return null;const c=create(record.duration,"SIDE");c.name=record.name;c.loop=record.loop;const activation=record.variant==="activation";const parts=list.map(d=>({...d}));if(activation)parts.push({id:"sound-charge",start:.01,end:.40,x:0,y:.02,params:{radius:.55,particleCount:20,buildEnd:.30,strength:record.lv>=4?1.4:.75,effectColor:record.color}});for(const [i,d] of parts.entries()){const p=instance(d.id,"sound-"+i,d.start*c.duration,d.end*c.duration);p.timeMode="scene";p.x=p.endX=d.x;p.y=p.endY=d.y;p.params={...p.params,...d.params,phaseStart:d.start,phaseEnd:d.end};if("formation" in p.params)p.params.formation=activation&&d.id!=="sound-charge";c.parts.push(p);}return validate(c);}
const lookup=new Map([...library,...additionalBuiltins,...extractedBuiltins,...representativeBuiltins,...iceBuiltins,...thunderBuiltins,...combatGachaBuiltins,...currentMagicBuiltins,...healingBuiltins,...soundBuiltins].map(d=>[d.id+"@"+d.version,d]));
function thunderSample(record){return thunderModule?.sample({create,instance,validate},record)||null}
function get(id,version=1){if(typeof id!=="string"||!Number.isInteger(version)||version<1)throw Error("部品ID・版が不正");const d=lookup.get(id+"@"+version);if(!d)throw Error("不明な部品・版: "+id+"@"+version);return d}
function number(v,min,max,label){if(typeof v!=="number"||!Number.isFinite(v)||v<min||v>max)throw Error(label+" は "+min+"〜"+max+" の数値で指定");return v}
function hex(v){if(typeof v!=="string"||!/^#[0-9a-f]{6}$/i.test(v))throw Error("色は #RRGGBB");return v.toLowerCase()}
function str(v,label,max=100){if(typeof v!=="string"||!v.trim()||v.length>max)throw Error(label+" が不正");return v}
function create(duration=2.8,view="TOP"){return {schema:SCHEMA,name:"新規エフェクト",duration,view,loop:false,seed:42,parts:[]}}
function instance(id,uid,start=0,end,version=1){const d=get(id,version);return {uid,partId:id,version,start,end:end??start+d.duration,x:0,y:0,endX:0,endY:0,arc:0,scale:1,rotation:0,opacity:1,speed:1,timeMode:"local",tint:"#ffffff",tintMix:0,enabled:true,params:Object.fromEntries(d.params.map(p=>[p.id,p.default]))}}
function validate(c){
 if(!c||c.schema!==SCHEMA)throw Error("構成バージョンが未対応");
 const duration=number(c.duration,.05,30,"全体時間"),view=c.view;
 if(!["TOP","SIDE"].includes(view))throw Error("視点が不正");
 if(typeof c.loop!=="boolean")throw Error("ループ設定が不正");
 if(!Array.isArray(c.parts)||c.parts.length>MAX_PARTS)throw Error("部品数は最大 "+MAX_PARTS);
 const seen=new Set();
 const parts=c.parts.map((p,i)=>{
  if(!p||typeof p!=="object")throw Error("部品 "+(i+1)+" が不正");
  const uid=str(p.uid,"部品インスタンスID");if(seen.has(uid))throw Error("重複ID: "+uid);seen.add(uid);
  if(!Number.isInteger(p.version)||p.version<1)throw Error("部品版を明示してください");const d=get(p.partId,p.version);if(d.view!=="BOTH"&&d.view!==view)throw Error(d.name+" は "+d.view+" 専用");
  const start=number(p.start,0,duration,"開始秒"),end=number(p.end,0,duration,"終了秒");if(end-start<.001)throw Error(d.name+" の終了は開始より後に指定");
  const n=(k,min,max)=>number(p[k],min,max,k);
  if(!["local","scene"].includes(p.timeMode))throw Error("時間モードが不正");
  if(typeof p.enabled!=="boolean")throw Error("表示設定が不正");
  if(!p.params||typeof p.params!=="object"||Array.isArray(p.params))throw Error("パラメータが不正");
  const params={};for(const k of Object.keys(p.params))if(!d.params.some(a=>a.id===k))throw Error("未定義パラメータ: "+k);
  for(const a of d.params)params[a.id]=parameterValue(a,p.params[a.id]);
  return {uid,partId:d.id,version:d.version,start,end,x:n("x",-2,2),y:n("y",-2,2),endX:n("endX",-2,2),endY:n("endY",-2,2),arc:n("arc",-2,2),scale:n("scale",.05,4),rotation:n("rotation",-360,360),opacity:n("opacity",0,1),speed:n("speed",.05,10),timeMode:p.timeMode,tint:hex(p.tint),tintMix:n("tintMix",0,1),enabled:p.enabled,params};
 });
 return {schema:SCHEMA,name:str(c.name,"構成名"),duration,view,loop:c.loop,seed:Math.round(number(c.seed,0,2147483647,"シード")),parts};
}
const f=n=>{if(!Number.isFinite(n))throw Error("GLSL数値が不正");let s=n.toFixed(8).replace(/0+$/,"");return s.endsWith(".")?s+"0":s};
const vec=(x,y)=>"vec2("+f(x)+","+f(y)+")";
function rgb(h){return "vec3("+[1,3,5].map(i=>f(parseInt(h.slice(i,i+2),16)/255)).join(",")+")"}

const MAX_DEPTH=4,MAX_EXPANDED=128;
function isComposite(d){return d.kind==="composite"}
function compositeGraph(parts,activeOnly=false){
 const ordered=[],seen=new Set(),stack=new Set();let count=0;
 function visit(p,depth){
  if(activeOnly&&!p.enabled)return;
  const d=get(p.partId,p.version),k=keyOf(d);
  if(stack.has(k))throw Error("複合部品の循環参照: "+k);
  if(depth>MAX_DEPTH)throw Error("複合部品の階層上限 "+MAX_DEPTH);
  if(++count>MAX_EXPANDED)throw Error("展開部品数の上限 "+MAX_EXPANDED);
  if(isComposite(d)){stack.add(k);for(const child of d.composition.parts)visit(child,depth+1);stack.delete(k)}
  if(!seen.has(k)){seen.add(k);ordered.push(d)}
 }
 for(const p of parts)visit(p,1);
 return ordered;
}
function compositeDefinition(raw,meta){
 const c=validate(raw.composition);
 if(c.view!==meta.view||c.duration!==meta.duration)throw Error("複合部品の視点・時間が構成と一致しません");
 if(!c.parts.some(p=>p.enabled))throw Error("有効な子部品がありません");
 if(!Array.isArray(raw.bindings)||raw.bindings.length>16)throw Error("公開パラメータは最大16項目");
 const names=new Set(["p","t","q","seconds","result"]),targets=new Set(),bindings=[],params=[];
 for(const b of raw.bindings){
  const child=c.parts.find(p=>p.uid===b?.uid),param=child&&get(child.partId,child.version).params.find(p=>p.id===b.paramId);
  if(!param)throw Error("公開パラメータの参照が不明");
  const key=JSON.stringify([child.uid,param.id]);if(targets.has(key))throw Error("公開パラメータの参照が重複");targets.add(key);
  if(typeof b.id!=="string"||!/^[a-zA-Z][a-zA-Z0-9_]{0,39}$/.test(b.id)||/^(local|center|pt|angle|a\d+)$/.test(b.id))throw Error("公開パラメータIDが不正");
  const def=normalizeParameter({...param,id:b.id,name:b.name,default:child.params[param.id]},names);
  bindings.push({id:def.id,name:def.name,uid:child.uid,paramId:param.id});params.push(def);
 }
 // A group is one more level above its stored children.
 compositeGraph(c.parts.map(p=>p)); 
 return deepFreeze({...meta,kind:"composite",composition:c,bindings,params,dependencies:[]});
}
function makeComposite(c,meta,bindings=[]){const x=validate(c);return normalizeDefinition({...meta,view:x.view,duration:x.duration,kind:"composite",composition:x,bindings})}
function compositeBody(d,symbol){
 const c=d.composition;
 const calls=c.parts.filter(p=>p.enabled).map((p,i)=>{
  const child=get(p.partId,p.version),start=f(p.start),end=f(p.end),duration=f(p.end-p.start),a=f(p.rotation*Math.PI/180);
  const time=p.timeMode==="scene"?"t*"+f(p.speed):"local*t/max(q,.000001)*"+f(p.speed);
  const args=child.params.map(k=>{const b=d.bindings.find(b=>b.uid===p.uid&&b.paramId===k.id);return b?", "+b.id:","+glslValue(k,p.params[k.id])}).join("");
  return "{if(seconds>="+start+"&&seconds<="+end+"){float local=clamp((seconds-"+start+")/"+duration+",0.,1.);vec2 center=mix("+vec(p.x,p.y)+","+vec(p.endX,p.endY)+",local)+vec2(0.,"+f(p.arc)+"*4.*local*(1.-local));vec2 pt=(p-center)/"+f(p.scale)+";float angle="+a+";pt=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*pt;vec4 a"+i+"="+symbol(child)+"(pt,"+time+",local"+args+");a"+i+".rgb=mix(a"+i+".rgb,a"+i+".rgb*"+rgb(p.tint)+","+f(p.tintMix)+");a"+i+".a=clamp(a"+i+".a*"+f(p.opacity)+",0.,1.);result=over(result,a"+i+");}}";
 }).join("\n");
 return "float seconds=q*"+f(c.duration)+";vec4 result=vec4(0.);"+(c.loop?"":"if(q<=0.||q>=1.)return result;")+"\n"+calls+"\nreturn result;";
}

function compile(input){
 const c=validate(input),active=c.parts.filter(p=>p.enabled),unique=(compositeGraph(c.parts),compositeGraph(active,true));
 const thunderFused=thunderModule?.fused(c);
 if(thunderFused){
  const source=shared+"\n"+thunderModule.sourceFor([thunderFused.dependency])+"\nvoid main(){vec2 p=(vUv-.5)*2.;p*=vec2(max(1.,uAspect),max(1.,1./uAspect));p/=max(.1,uSize);vec4 result="+thunderFused.expression+";gl_FragColor=result;}";
  if(source.length>MAX_SOURCE)throw Error("生成GLSLが "+MAX_SOURCE+" 文字を超えました。部品数を減らしてください");
  return {composition:c,source};
 }
 const symbol=d=>"part_"+d.id.replace(/-/g,"_")+"_v"+d.version;
 const code=unique.map(d=>"vec4 "+symbol(d)+"(vec2 p,float t,float q"+d.params.map(a=>","+glslType(a)+" "+a.id).join("")+"){\n"+(isComposite(d)?compositeBody(d,symbol):d.body)+"\n}").join("\n");
 const calls=active.map((p,i)=>{const d=get(p.partId,p.version),start=f(p.start),end=f(p.end),duration=f(p.end-p.start),a=f(p.rotation*Math.PI/180),time=p.timeMode==="scene"?"uTime*"+f(p.speed):"local*uTime/max(uProgress,.000001)*"+f(p.speed);
 return "{if(seconds>="+start+"&&seconds<="+end+"){float local=clamp((seconds-"+start+")/"+duration+",0.,1.);vec2 center=mix("+vec(p.x,p.y)+","+vec(p.endX,p.endY)+",local)+vec2(0.,"+f(p.arc)+"*4.*local*(1.-local));vec2 pt=(p-center)/"+f(p.scale)+";float angle="+a+";pt=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*pt;vec4 a"+i+"="+symbol(d)+"(pt,"+time+",local"+d.params.map(k=>","+glslValue(k,p.params[k.id])).join("")+");a"+i+".rgb=mix(a"+i+".rgb,a"+i+".rgb*"+rgb(p.tint)+","+f(p.tintMix)+");a"+i+".a=clamp(a"+i+".a*"+f(p.opacity)+",0.,1.);result=over(result,a"+i+");}}";
 }).join("\n");
 const source=shared+(unique.some(d=>d.dependencies.includes("current-magic-common@1"))?"\n"+currentMagicCommon:"")+(unique.some(d=>d.dependencies.includes("napalm-roll@1"))?napalm:"")+(unique.some(d=>d.dependencies.includes("electric-common@1"))?"\n"+electricCommon:"")+(unique.some(d=>d.dependencies.includes("ice-common@1"))?"\n"+iceCommon:"")+(unique.some(d=>d.dependencies.some(x=>thunderModule?.hasDependency(x)))?"\n"+thunderModule.sourceFor(unique.flatMap(d=>d.dependencies)):"")+"\n"+code+"\nvoid main(){vec2 p=(vUv-.5)*2.;p*=vec2(max(1.,uAspect),max(1.,1./uAspect));p/=max(.1,uSize);float seconds=uProgress*"+f(c.duration)+";vec4 result=vec4(0.);"+(c.loop?"":"if(uProgress<=0.||uProgress>=1.){gl_FragColor=result;return;}")+"\n"+calls+"\ngl_FragColor=result;}";
 if(source.length>MAX_SOURCE)throw Error("生成GLSLが "+MAX_SOURCE+" 文字を超えました。部品数を減らしてください");
 return {composition:c,source};
}
function sample(kind){let c=create(2.8,"TOP");c.name=kind==="inferno"?"煉獄（比較試作）":"炎収束（比較試作）";c.parts.push({...instance("fire-convergence","convergence",0,2.268),timeMode:"scene"});if(kind==="inferno")for(let i=0;i<3;i++){let start=(.28+i*.235)*2.8;c.parts.push({...instance("fire-ring","ring-"+i,start,Math.min(2.8,start+.728)),timeMode:"scene"})}c.parts.push({...instance("fire-burst","burst",2.1,2.8),timeMode:"scene"});return c}


const spellComparisons=deepFreeze([
 {row:252,name:"炎収束（フレイム・コンバージェンス）",duration:2.8,view:"TOP",note:"5方向の旋回収束→中央蓄積→爆発。炎環なし。"},
 {row:257,name:"煉獄（インフェルノ）",duration:2.8,view:"TOP",note:"炎収束と同じ収束、炎環3回→爆発。"},
 {row:245,name:"電漿球（プラズマ・キャノン）",duration:2.15,view:"SIDE",note:"左側で白青の電漿をチャージ→高速の単一砲弾（0.129秒）→右側で球状爆発・火花。"},
 {row:253,name:"燃焼火炎（バーニング・ナパーム）",duration:4.8,view:"SIDE",note:"煙を引く放物線火炎弾→白熱圧縮→閃光→巻き上がる爆炎・内部煤煙・地表残煙・残留燃焼。"}
]);
function spellSample(row){
 const info=spellComparisons.find(x=>x.row===row);if(!info)throw Error("比較対象がありません");
 const c=create(info.duration,info.view);c.name=info.name+"（部品比較試作）";
 function add(id,uid,start,end,version=1,x=0,y=0,endX=x,endY=y,params={}){
  const p=instance(id,uid,start,end,version);Object.assign(p,{x,y,endX,endY,timeMode:"scene"});Object.assign(p.params,params);c.parts.push(p);return p;
 }
 if(row===252||row===257){
  add("fire-convergence","convergence",0,2.268);
  if(row===257)for(let i=0;i<3;i++){const start=(.28+i*.235)*2.8;add("fire-ring","ring-"+i,start,Math.min(2.8,start+.728),2,0,0,0,0,{ringSeed:9+i})}
  add("fire-burst","burst",2.1,2.8);
 }else if(row===245){
  add("plasma-charge","charge",.015*2.15,.49*2.15,1,-.67);
  add("plasma-projectile","projectile",.49*2.15,.55*2.15,2,-.67,0,.72,0);
  add("plasma-burst","burst",.55*2.15,.94*2.15,1,.72);
  add("plasma-impact-sparks","sparks",.55*2.15,.94*2.15,1,.72);
 }else{
  add("fire-smoky-flight","flight",.10*3.5,.42*3.5,1,-.68,-.12);
  add("compression","compression",.39*3.5,.615*3.5,2,.13,-.47);
  add("impact-flash","flash",.595*3.5,.625*3.5,1,.13,-.47);
  for(const [id,version] of [["ground-smoke",2],["fire-roll-cloud",1],["fire-roll-soot",1],["fire-residual",1]])add(id,id,2.24,4.8,version,.13,0);
 }
 return validate(c);
}


const iceSamples=deepFreeze([
 {id:"magic-cs-274",row:274,name:"凍結",duration:1.9,view:"SIDE",loop:false},
 {id:"magic-cs-281",row:281,name:"広がる凍結",duration:2.5,view:"SIDE",loop:false},
 {id:"magic-cs-285",row:285,name:"巨大氷柱",duration:2.8,view:"SIDE",loop:false},
 {id:"magic-cs-288",row:288,name:"極夜（発動試作）",duration:3,view:"SIDE",loop:false},
 {id:"magic-cs-288-sustain",row:288,name:"極夜（持続試作）",duration:3,view:"SIDE",loop:true}
]);
function iceSample(id){
 const info=iceSamples.find(x=>x.id===id);if(!info)throw Error("氷の試作がありません");
 const c=create(info.duration,info.view);c.name=info.name+"（部品試作）";c.loop=info.loop;
 function add(id,start,end,params={},x=0,y=0){const p=instance(id,"ice-"+c.parts.length,start,end);Object.assign(p,{x,y,endX:x,endY:y,timeMode:"scene"});Object.assign(p.params,params);c.parts.push(p)}
 if(info.row===274){
  add("ice-cold-mist",0,1.9,{radius:.66,squash:1,strength:.85});
  add("ice-frost-coat",.25,1.9,{width:.38,height:1.35});
  add("ice-cracks",.55,1.9,{radius:.55,squash:1,strength:.85});
 }else if(info.row===281){
  add("ice-cold-mist",0,1.8,{radius:.45,squash:.34},0,-.32);
  add("ice-ground-freeze",.45,2.5,{radius:.78,squash:.34},0,-.32);
  add("ice-freeze-front",.45,2.10,{radius:.75,squash:.34},0,-.32);
  add("ice-cracks",.85,2.5,{radius:.73,squash:.34,strength:.8},0,-.32);
 }else if(info.row===285){
  const tower=instance("ice-tower-rise","ice-0",0,2.8,2);c.parts.push(tower);
 }else if(info.loop){
  add("ice-polar-dark-sustain",0,3,{radius:.80,strength:1});
  add("ice-frozen-sustain",0,3,{radius:.74,squash:.34,strength:.72},0,-.35);
  add("ice-wind-sustain",0,3,{radius:.78,strength:.95});
 }else{
  add("ice-polar-dark",0,3,{radius:.80,strength:1});
  add("ice-ground-freeze",.50,3,{radius:.74,squash:.34,strength:.72},0,-.35);
  add("ice-wind",.20,3,{radius:.78,strength:.95});
 }
 return validate(c)
}

const MAX_CUSTOM=128,MAX_BODY=12000;
const keyOf=d=>d.id+"@"+d.version;
const builtins=new Set([...library,...additionalBuiltins,...extractedBuiltins,...representativeBuiltins,...iceBuiltins,...thunderBuiltins,...combatGachaBuiltins,...currentMagicBuiltins,...healingBuiltins,...soundBuiltins].map(keyOf));
function definitions(){return [...lookup.values()]}
function customDefinitions(){return definitions().filter(d=>!builtins.has(keyOf(d)))}
function nextVersion(id){return Math.max(0,...definitions().filter(d=>d.id===id).map(d=>d.version))+1}
function glslType(p){return {float:"float",int:"int",bool:"bool",color:"vec3"}[p.type||"float"]}
function parameterValue(p,v){const type=p.type||"float";if(type==="bool"){if(typeof v!=="boolean")throw Error(p.name+" は真偽値");return v}if(type==="color")return hex(v);const n=number(v,p.min,p.max,p.name);if(type==="int"&&!Number.isInteger(n))throw Error(p.name+" は整数");return n}
function glslValue(p,v){const type=p.type||"float";return type==="bool"?(v?"true":"false"):type==="color"?rgb(v):type==="int"?String(v):f(v)}
function normalizeParameter(p,names=new Set(["p","t","q"])){
 if(!p||typeof p.id!=="string"||!/^[a-zA-Z][a-zA-Z0-9_]{0,39}$/.test(p.id)||names.has(p.id)||/^(gl_|u[A-Z]|part_)/.test(p.id))throw Error("パラメータIDが不正");names.add(p.id);
 const type=p.type??"float";if(!["float","int","bool","color"].includes(type))throw Error("パラメータ型が不正");
 const name=str(p.name,"パラメータ名"),meta={};if(p.type!==undefined)meta.type=type;if(p.unit!==undefined){if(typeof p.unit!=="string"||p.unit.length>20)throw Error("単位が不正");meta.unit=p.unit}
 if(type==="bool"||type==="color")return {id:p.id,name,...meta,default:parameterValue({type,name},p.default)};
 const min=number(p.min,-10000,10000,"最小値"),max=number(p.max,-10000,10000,"最大値");if(min>=max)throw Error("最小値と最大値が不正");
 const def=number(p.default,min,max,"初期値"),step=number(p.step,.000001,max-min,"刻み");
 if(type==="int"&&![min,max,def,step].every(Number.isInteger))throw Error("整数型の範囲・初期値・刻みは整数");
 return {id:p.id,name,...meta,min,max,default:def,step};
}
function normalizeDefinition(raw){
 if(!raw||typeof raw!=="object")throw Error("部品定義が不正");
 const id=raw.id;if(typeof id!=="string"||!/^[a-z][a-z0-9-]{0,59}$/.test(id))throw Error("部品IDは英小文字・数字・ハイフン（先頭英字、60文字以内）");
 const version=number(raw.version,1,9999,"版");if(!Number.isInteger(version))throw Error("版は整数");
 const name=str(raw.name,"部品名"),category=str(raw.category,"分類",40),view=raw.view;if(!["TOP","SIDE","BOTH"].includes(view))throw Error("部品視点が不正");
 const duration=number(raw.duration,.05,30,"部品時間"),description=typeof raw.description==="string"?raw.description.slice(0,1000):"";
 if(raw.kind==="composite")return compositeDefinition(raw,{id,version,name,category,view,duration,description});
 if(raw.kind!==undefined)throw Error("部品種類が不正");
 const body=str(raw.body,"GLSL関数本体",MAX_BODY);
 const clean=body.replace(/\/\*[\s\S]*?\*\//g,"").replace(/\/\/[^\n]*/g,"");
 if(/#|\b(?:uniform|varying|attribute|precision|discard|gl_FragColor|gl_FragData|main|part_\w+)\b/.test(clean)||/\/\*|\*\//.test(clean))throw Error("関数本体の外部宣言・プリプロセッサ・他部品直接参照は禁止");
 let depth=0;for(const ch of clean){if(ch==="{")depth++;else if(ch==="}"&&--depth<0)throw Error("GLSLの波括弧が不正")}if(depth!==0)throw Error("GLSLの波括弧が不正");if(!/\breturn\b/.test(clean))throw Error("vec4を返すreturnが必要");
 if(!Array.isArray(raw.dependencies)||!raw.dependencies.includes("fire-common@1")||raw.dependencies.some(d=>!["fire-common@1","napalm-roll@1","electric-common@1","ice-common@1","current-magic-common@1"].includes(d)&&!thunderModule?.hasDependency(d)))throw Error("共通依存が不正");
 const dependencies=["fire-common@1",...(raw.dependencies.includes("napalm-roll@1")?["napalm-roll@1"]:[]),...(raw.dependencies.includes("electric-common@1")?["electric-common@1"]:[]),...(raw.dependencies.includes("ice-common@1")?["ice-common@1"]:[]),...(raw.dependencies.includes("current-magic-common@1")?["current-magic-common@1"]:[]),...raw.dependencies.filter(d=>thunderModule?.hasDependency(d))];
 if(!Array.isArray(raw.params)||raw.params.length>16)throw Error("パラメータ数が不正");
 const names=new Set(["p","t","q"]);const params=raw.params.map(p=>normalizeParameter(p,names));
 return deepFreeze({id,version,name,category,view,duration,description,body,dependencies,params});
}
function prepareDefinitions(raw){
 if(!Array.isArray(raw)||raw.length>MAX_CUSTOM)throw Error("部品定義の件数が不正");
 const pending=new Map(),added=[],visiting=new Set(),done=new Set();
 for(const input of raw){if(!input||typeof input.id!=="string"||!Number.isInteger(input.version))throw Error("部品ID・版が不正");const k=keyOf(input);if(pending.has(k)){if(JSON.stringify(pending.get(k))!==JSON.stringify(input))throw Error("同じID・版が重複: "+k);continue}pending.set(k,input)}
 function stage(k){
  if(done.has(k))return;if(visiting.has(k))throw Error("複合部品の循環参照: "+k);
  const input=pending.get(k);if(!input){if(!lookup.has(k))throw Error("依存部品がありません: "+k);return}
  visiting.add(k);
  if(input.kind==="composite"){if(!Array.isArray(input.composition?.parts))throw Error("子部品が不正");for(const p of input.composition.parts)stage(p.partId+"@"+p.version)}
  const d=normalizeDefinition(input),old=lookup.get(k);
  if(old){if(JSON.stringify(old)!==JSON.stringify(d))throw Error("同じID・版の内容が異なります: "+k)}
  else{lookup.set(k,d);added.push(d)}
  if(isComposite(d))compositeGraph([{partId:d.id,version:d.version,enabled:true}]);
  visiting.delete(k);done.add(k);
 }
 try{for(const k of pending.keys())stage(k);if(customDefinitions().length>MAX_CUSTOM)throw Error("追加部品は最大 "+MAX_CUSTOM+" 版");return added}finally{for(const d of added)lookup.delete(keyOf(d))}
}
function withDefinitions(raw,fn){const added=prepareDefinitions(raw);for(const d of added)lookup.set(keyOf(d),d);try{return fn(added)}finally{for(const d of added)lookup.delete(keyOf(d))}}
function installDefinitions(raw){const added=prepareDefinitions(raw);for(const d of added)lookup.set(keyOf(d),d);return added}
function previewDefinition(raw,view="TOP",values={}){
 const d=normalizeDefinition(raw);return withDefinitions([d],()=>{const c=create(d.duration,d.view==="BOTH"?view:d.view);c.name=d.name;c.parts=[instance(d.id,"preview",0,d.duration,d.version)];c.parts[0].params={...c.parts[0].params,...values};if(isComposite(d))c.loop=d.composition.loop;else if(d.category==="氷・持続")c.loop=true;if(d.id==="fire-smoky-flight"){c.parts[0].x=c.parts[0].endX=-.4;c.parts[0].y=c.parts[0].endY=.175}else if(!isComposite(d)&&d.category==="飛翔"){c.parts[0].x=-.65;c.parts[0].endX=.65}return compile(c)});
}
function referencedDefinitions(c){return compositeGraph(validate(c).parts).filter(d=>!builtins.has(keyOf(d)))}


function versions(id){return definitions().filter(d=>d.id===id).sort((a,b)=>a.version-b.version)}
function origin(id,version){return builtins.has(keyOf(get(id,version)))?"builtin":"local"}
function migrateVersion(input,uid,targetVersion){
 const c=validate(input),i=c.parts.findIndex(p=>p.uid===uid);
 if(i<0)throw Error("対象部品がありません");
 const old=c.parts[i],from=get(old.partId,old.version),to=get(old.partId,targetVersion);
 if(to.view!=="BOTH"&&to.view!==c.view)throw Error("変更先の視点が構成と一致しません");
 const notes=[],params=Object.fromEntries(to.params.map(a=>{
  const prev=from.params.find(p=>p.id===a.id);
  if(prev&&(prev.type||"float")===(a.type||"float")){
   try{return [a.id,parameterValue(a,old.params[a.id])]}catch(e){notes.push(a.name+": 範囲外のため初期値 "+String(a.default))}
  }else notes.push(a.name+": "+(prev?"型変更":"新規")+" → 初期値 "+String(a.default));
  return [a.id,a.default];
 }));
 for(const p of from.params)if(!to.params.some(a=>a.id===p.id))notes.push(p.name+": 削除されます");
 c.parts[i]={...old,version:to.version,params};return {composition:validate(c),from,to,notes};
}
function findUsage(id,version,entries){
 get(id,version);if(!Array.isArray(entries))throw Error("構成一覧が不正");
 const matches=[];
 for(const e of entries){
  if(!e||!Array.isArray(e.composition?.parts))continue;
  let visited=0;
  function walk(p,index,root,path,start,end,enabled,depth){
   if(!p||depth>MAX_DEPTH||++visited>MAX_EXPANDED)return;
   if(p.partId===id&&p.version===version)matches.push({entryId:e.id,name:String(e.composition.name||"無名"),scope:e.scope,uid:root,index,start,end,enabled,...(path.length?{path:path.join(" / ")}:{})});
   const d=lookup.get(p.partId+"@"+p.version);
   if(!d||!isComposite(d))return;
   const span=end-start;
   for(const child of d.composition.parts){walk(child,index,root,[...path,d.name+" v"+d.version+" → "+child.partId+"@"+child.version],start+span*child.start/d.duration,start+span*child.end/d.duration,enabled&&child.enabled,depth+1)}
  }
  for(const [index,p] of e.composition.parts.entries())if(p)walk(p,index,p.uid,[],p.start,p.end,p.enabled,1);
 }
 return matches;
}


function timelineRange(start,end,duration,mode,delta,snap=0){
 number(duration,.05,30,"全体時間");number(start,0,duration,"開始秒");number(end,0,duration,"終了秒");
 if(end-start<.001||!["move","start","end"].includes(mode)||!Number.isFinite(delta)||!Number.isFinite(snap)||snap<0||snap>30)throw Error("時間操作が不正");
 if(delta===0)return {start,end};
 const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x)),grid=x=>snap>0?Math.round(x/snap)*snap:x;
 const rounded=x=>Math.round(x*1e6)/1e6;
 const len=end-start,minSpan=Math.min(len,.01);
 if(mode==="move"){
  const s=clamp(rounded(grid(start+delta)),0,duration-len);
  // Preserve the exact original duration, including imported sub-frame times.
  if(s===duration-len)return {start:duration-len,end:duration};
  return {start:s,end:s+len};
 }
 if(mode==="start")return {start:clamp(rounded(grid(start+delta)),0,end-minSpan),end};
 return {start,end:clamp(rounded(grid(end+delta)),start+minSpan,duration)};
}
function changeTiming(input,uid,start,end){
 const c=validate(input),p=c.parts.find(p=>p.uid===uid);if(!p)throw Error("対象部品がありません");
 p.start=start;p.end=end;return validate(c);
}

return {library,currentMagicBuiltins,healingBuiltins,healingSample,soundBuiltins,soundSample,get,create,instance,validate,compile,sample,spellSample,spellComparisons,iceSample,iceSamples,MAX_PARTS,MAX_SOURCE,SCHEMA,MAX_CUSTOM,MAX_DEPTH,MAX_EXPANDED,isComposite,makeComposite,compositeGraph,timelineRange,changeTiming,versions,origin,migrateVersion,findUsage,additionalBuiltins,extractedBuiltins,representativeBuiltins,iceBuiltins,thunderBuiltins,thunderSample,normalizeParameter,parameterValue,definitions,customDefinitions,nextVersion,normalizeDefinition,prepareDefinitions,withDefinitions,installDefinitions,previewDefinition,referencedDefinitions};
});
