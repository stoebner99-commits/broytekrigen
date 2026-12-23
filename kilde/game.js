{
const $=id=>document.getElementById(id);
if(!window.THREE){$('msg').hidden=false;$('msg').textContent='Fikk ikke lastet 3D-motoren. Sjekk nettet og last siden på nytt.';throw new Error('three missing')}
const T=THREE,TAU=Math.PI*2,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const W=60,H=36,CELL=10,GW=W*CELL,GH=H*CELL,ROUND=60;
const CAB=[[-W/2+5,-H/2-8],[W/2-7,-H/2-9],[W/2+10,-4],[-W/2-11,2]];
const COL=['#e0312f','#159447','#2b6fe8','#e39a08'];
const PAT=['','repeating-linear-gradient(135deg,#fff3 0 5px,#fff0 5px 14px),','radial-gradient(#fff4 25%,#fff0 28%) 0 0/12px 12px,','repeating-linear-gradient(90deg,#fff3 0 5px,#fff0 5px 14px),'];
const DEF=['Fjøsnissen','Grøtnissen','Blånissen','Gullnissen'];
const KEYS=[['KeyA','KeyD','A','D'],['ArrowLeft','ArrowRight','←','→'],['KeyV','KeyN','V','N'],['KeyI','KeyP','I','P']];
const touchy=matchMedia('(pointer:coarse)').matches;
const MODE=['Spiller','Datanisse','Ikke med'];

/* ---------- settings ---------- */
// set when the game runs as one round inside Nissebråk, which then supplies players and phones
const FEST=(()=>{try{return parent!==window&&parent.NB_FEST||null}catch(e){return null}})();
let cfg={names:[...DEF],modes:[0,1,1,1],lvl:1,rounds:3,mute:false,team:false};
const okCfg=c=>c&&Array.isArray(c.names)&&c.names.length===4&&Array.isArray(c.modes)&&c.modes.length===4;
try{const c=JSON.parse(localStorage.getItem('broyt'));if(okCfg(c))cfg={...cfg,...c}}catch(e){}
if(FEST)cfg={...cfg,names:FEST.names,modes:FEST.modes,lvl:FEST.lvl,mute:FEST.mute,rounds:1,team:false};
const save=()=>{if(FEST)return;try{localStorage.setItem('broyt',JSON.stringify(cfg))}catch(e){}};
window.claude?.hot?.snapshot(()=>({cfg}));

/* ---------- sound ---------- */
let ac,master,music,noiseBuf;
function audio(){if(ac){ac.resume?.();return}try{ac=FEST?.ac||new (window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=cfg.mute?0:.5;master.connect(ac.destination);music=ac.createGain();music.gain.value=.38;music.connect(master);noiseBuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch(e){ac=null}}
function tone(f,t,len,type='sine',vol=.3,to,out=master){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(out);o.start(t);o.stop(t+len+.02)}
function hiss(t,len,vol,freq,type='highpass',out=master){const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noiseBuf;f.type=type;f.frequency.value=freq;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);s.connect(f).connect(g).connect(out);s.start(t,Math.random()*.4,len+.02)}
const sfx=(n)=>{if(!ac||S.state==='menu')return;const t=ac.currentTime;({
 gift(){[659,784,1047,1319].forEach((f,i)=>tone(f,t+i*.06,.25,'triangle',.3))},
 bump(){tone(170,t,.18,'square',.16,60);hiss(t,.15,.25,900,'lowpass')},
 bomb(){tone(200,t,.55,'sine',.7,35);hiss(t,.6,.5,1200,'lowpass')},
 ice(){[2093,1760,2637,3136].forEach((f,i)=>tone(f,t+i*.05,.4,'sine',.18))},
 dizzy(){tone(500,t,.6,'sawtooth',.14,120)},
 moose(){tone(150,t,.9,'sawtooth',.35,95);tone(153,t,.9,'square',.12,92)},
 ring(){[523,659,784,1047,1319,1568].forEach((f,i)=>tone(f,t+i*.045,.3,'triangle',.26))},
 tick(){tone(880,t,.12,'square',.14)},go(){tone(1320,t,.5,'square',.16)},
 end(){[784,988,1175,1568].forEach((f,i)=>tone(f,t+i*.12,.6,'triangle',.35))},
 bells(){for(let i=0;i<14;i++){hiss(t+i*.13,.1,.3,7000);tone(2500+(i%2)*300,t+i*.13,.12,'sine',.12)}}
})[n]()};
// Jingle Bells (J. Pierpont, 1857): [semitones from C5, eighths]
const E_=4,D_=2,C_=0,F_=5,G_=7,A1=[[E_,2],[E_,2],[E_,4],[E_,2],[E_,2],[E_,4],[E_,2],[G_,2],[C_,3],[D_,1],[E_,8],[F_,2],[F_,2],[F_,3],[F_,1],[F_,2],[E_,2],[E_,2],[E_,1],[E_,1]];
const TUNE=[...A1,[E_,2],[D_,2],[D_,2],[E_,2],[D_,4],[G_,4],...A1,[G_,2],[G_,2],[F_,2],[D_,2],[C_,8]];
const BASS=[0,0,0,0,5,0,2,7,0,0,0,0,5,0,7,0];
let mel=[];{let p=0;for(const[n,l]of TUNE){mel[p]=n;p+=l}}
let step=0,nextT=0;
function playMusic(){if(!ac||cfg.mute||S.state==='pause'||document.hidden)return;const now=ac.currentTime;if(nextT<now)nextT=now+.05;const hot=S.state==='play'&&S.t<10,e=S.state==='menu'||S.state==='end'?.17:hot?.105:.14;
 while(nextT<now+.15){const s=step%128,n=mel[s];if(n!==undefined){const f=523.25*2**(n/12);tone(f,nextT,.5,'triangle',.5,0,music);tone(f*2,nextT,.7,'sine',.22,0,music);tone(f*3.01,nextT,.2,'sine',.08,0,music)}
 if(s%2===0)hiss(nextT,.05,s%4?.12:.28,8000,'highpass',music);if(s%4===0){const b=130.8*2**(BASS[s>>3]/12);tone(s%8?b*1.5:b,nextT,.3,'triangle',.5,0,music)}
 step++;nextT+=e}}

/* ---------- scene ---------- */
const R=new T.WebGLRenderer({canvas:$('cv'),antialias:true,powerPreference:'high-performance'});
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.18;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(38,1,.5,600);sc.fog=new T.Fog(0x35437c,75,210);
const hemi=new T.HemisphereLight(0xa9bbff,0x7a6aa8,1.2);sc.add(hemi);
const sun=new T.DirectionalLight(0xaebfff,1.15);sun.position.set(-26,30,14);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-42,right:42,top:33,bottom:-33,near:1,far:110});sun.shadow.bias=-.0006;sun.shadow.normalBias=.04;sc.add(sun);
const mat=(c,o)=>new T.MeshStandardMaterial({color:c,roughness:.75,...o}),glow=(c,k=1.6)=>new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:k});
{const k='shadowmap_pars_fragment',c=T.ShaderChunk[k],a=c.indexOf('#if defined( SHADOWMAP_TYPE_PCF )'),b=c.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )');if(a>0&&b>a)T.ShaderChunk[k]=c.slice(0,a)+`#if defined( SHADOWMAP_TYPE_PCF )
vec2 ts=vec2(1.)/shadowMapSize;shadow=(texture2DCompare(shadowMap,shadowCoord.xy+vec2(-.25,.75)*ts,shadowCoord.z)+texture2DCompare(shadowMap,shadowCoord.xy+vec2(.75,.25)*ts,shadowCoord.z)+texture2DCompare(shadowMap,shadowCoord.xy+vec2(.25,-.75)*ts,shadowCoord.z)+texture2DCompare(shadowMap,shadowCoord.xy+vec2(-.75,-.25)*ts,shadowCoord.z))*.25;
`+c.slice(b)}
const M={snow:mat(0xf2f6ff,{roughness:.9}),wood:mat(0x6b3f26),dark:mat(0x23222c),skin:mat(0xf3b893),white:mat(0xffffff),metal:mat(0xb9c4d2,{metalness:.5,roughness:.35}),pine:mat(0x25785a,{emissive:0x1d5a44,emissiveIntensity:.25}),red:mat(0x9e2430),warm:glow(0xffb648,2.6),carrot:mat(0xf07a1c),brown:mat(0x5b3a26),antler:mat(0xd6b88c)};
const add=(p,g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;p.add(o);return o};
const sph=(r,w=16)=>new T.SphereGeometry(r,w,w*.7|0),cyl=(a,b,h,n=14)=>new T.CylinderGeometry(a,b,h,n),box=(x,y,z)=>new T.BoxGeometry(x,y,z);
function rbox(w,h,d,r=.12){const s=new T.Shape(),x=w/2-r,y=h/2-r;s.moveTo(-x,-y);s.lineTo(x,-y);s.lineTo(x,y);s.lineTo(-x,y);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:d-2*r,bevelThickness:r,bevelSize:r,bevelSegments:3});g.translate(0,0,-(d-2*r)/2);return g}

// sky with northern lights
const sky=new T.Mesh(new T.SphereGeometry(300,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{t:{value:0}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 d;uniform float t;
float h(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5);}
void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(vec3(.62,.36,.5),vec3(.16,.2,.46),smoothstep(0.,.18,y));c=mix(c,vec3(.02,.045,.16),smoothstep(.1,.6,y));
float a=atan(v.x,-v.z),w=.2+.05*sin(a*4.+t*.25)+.03*sin(a*9.-t*.4),b=smoothstep(w,w+.02,y)*exp(-(y-w)*11.)*(.55+.45*sin(a*34.+sin(a*6.+t)*3.));c+=vec3(.15,.95,.6)*b*.75+vec3(.6,.2,.8)*b*y*1.2;
vec2 g=floor(vec2(a*70.,v.y*110.));c+=step(.993,h(g))*smoothstep(.2,.45,y)*.8;gl_FragColor=vec4(c,1.);}`}));sc.add(sky);

// the yard: a height-mapped snow field that players carve colour into
const own=new Uint8Array(GW*GH),px=new Uint8Array(GW*GH*4),terr=new T.DataTexture(px,GW,GH);terr.magFilter=terr.minFilter=T.LinearFilter;
const rgb=COL.map(c=>{const n=parseInt(c.slice(1),16);return[n>>16,n>>8&255,n&255]});
const count=[0,0,0,0];
// lamp posts just outside the fence, and what the snow shader needs to know each frame
const LAMPS=[[-W/2-1.3,-H/2-1.3],[W/2+1.3,-H/2-1.3],[-W/2-1.3,H/2+1.3],[W/2+1.3,H/2+1.3],[-W/6,-H/2-1.5],[W/6,-H/2-1.5]];
const snowU={uT:{value:0},uP:{value:[0,1,2,3].map(()=>new T.Vector4())}};
function clearYard(){own.fill(0);count.fill(0);for(let i=0;i<px.length;i+=4){px[i]=px[i+1]=px[i+2]=238;px[i+3]=0}terr.needsUpdate=true}
let yard;
{const g=new T.PlaneGeometry(W,H,W*5,H*5);g.rotateX(-Math.PI/2);const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.85});
// Snow: ploughed-up banks along every track, soft drifts, glitter, and light that is painted straight
// into the surface (lamp posts, tree, fairy lights, headlights), so it costs no extra light sources.
// What never changes (lamp light, drifts) is worked out once into a small texture, not for every pixel.
const BW=W*8,BH=H*8,bd=new Uint8Array(BW*BH*4);{const fr=x=>x-Math.floor(x),hs=(x,y)=>fr(Math.sin(x*127.1+y*311.7)*43758.5453),mx=(a,b,t)=>a+(b-a)*t,vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u*=u*(3-2*u);v*=v*(3-2*v);return mx(mx(hs(i,j),hs(i+1,j),u),mx(hs(i,j+1),hs(i+1,j+1),u),v)};
for(let j=0,k=0;j<BH;j++)for(let i=0;i<BW;i++,k+=4){const x=(i+.5)/8,y=(j+.5)/8,cx=x-W/2,cz=H/2-y;let l=.75*Math.exp(-(cx*cx+cz*cz)*.028)+.2*Math.exp(-Math.min(W/2-Math.abs(cx),H/2-Math.abs(cz))*.9);for(const p of LAMPS)l+=.62*Math.exp(-((cx-p[0])**2+(cz-p[1])**2)*.022);
bd[k]=clamp(l*127,0,255);bd[k+1]=(vn(x*.35,y*.35)*.6+vn(x*1.3,y*1.3)*.4)*255;bd[k+2]=(vn(x*.8+.4,y*.8)-vn(x*.8-.4,y*.8)+1)*127.5;bd[k+3]=(vn(x*.8,y*.8+.4)-vn(x*.8,y*.8-.4)+1)*127.5}}
const base=new T.DataTexture(bd,BW,BH);base.magFilter=base.minFilter=T.LinearFilter;base.needsUpdate=true;
m.onBeforeCompile=s=>{s.uniforms.tB={value:base};s.uniforms.tT={value:terr};s.uniforms.uT=snowU.uT;s.uniforms.uP=snowU.uP;
const HEAD=`uniform sampler2D tT;varying vec2 vT;const vec2 SZ=vec2(${W}.,${H}.);
vec4 around(vec2 u){vec2 o=.22/SZ;return vec4(texture2D(tT,u+vec2(o.x,0.)).a,texture2D(tT,u-vec2(o.x,0.)).a,texture2D(tT,u+vec2(0.,o.y)).a,texture2D(tT,u-vec2(0.,o.y)).a);}
`;
s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+HEAD).replace('#include <begin_vertex>','#include <begin_vertex>\nvT=uv;{vec4 q=around(uv);float a=dot(q,vec4(.25));transformed.y+=(1.-a)*.4+a*(1.-a)*1.15+.03*sin(position.x*1.3)*cos(position.z*1.7);}');
s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+HEAD+`uniform float uT;uniform vec4 uP[4];uniform sampler2D tB;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
`)
.replace('#include <color_fragment>',`vec4 tc=texture2D(tT,vT),nb=around(vT),bk=texture2D(tB,vT);vec2 wp=vT*SZ,wc=vec2(wp.x-SZ.x*.5,SZ.y*.5-wp.y);float av=dot(nb,vec4(.25)),gr=hs(floor(wp*14.)),dr=bk.g,on=smoothstep(.25,.75,tc.a);
vec3 pc=pow(tc.rgb,vec3(2.2))*(.9+.16*gr);float pt=0.;if(tc.b>tc.r&&tc.b>tc.g)pt=step(length(fract(wp*.8)-.5),.2);else if(tc.g>tc.r)pt=step(.62,fract((wp.x+wp.y)*.7));else if(tc.g>.4)pt=step(.62,fract(wp.y*.9+abs(fract(wp.x*.45)-.5)*1.4));pc=max(mix(vec3(dot(pc,vec3(.3,.5,.2))),pc,1.3),0.);pc=mix(pc,vec3(1.),pt*.13);
vec3 sn=mix(vec3(.70,.78,.98),vec3(.95,.97,1.),dr)*(.96+.05*gr);sn=mix(sn,vec3(1.),smoothstep(.05,.45,av)*.5);diffuseColor.rgb=mix(sn,pc,on);`)
.replace('#include <normal_fragment_maps>',`float sl=-.4+1.15*(1.-2.*av);vec2 gd=vec2(nb.x-nb.y,nb.z-nb.w)*sl*1.6+(bk.ba*2.-1.)*.35*(1.-on);normal=normalize(mat3(viewMatrix)*normalize(vec3(-gd.x,1.,gd.y)));`)
.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
{float lit=bk.r*2.;
float hd=0.;for(int i=0;i<4;i++){vec2 q=wc-uP[i].xy,f=uP[i].zw;float z=dot(q,f)-1.6,x=abs(dot(q,vec2(-f.y,f.x)));hd+=dot(f,f)*smoothstep(0.,1.2,z)*exp(-z*.3)*smoothstep(1.,.15,x/(1.+z*.42));}
vec3 warm=vec3(1.,.62,.28)*lit+vec3(1.,.88,.6)*hd*.55;totalEmissiveRadiance+=diffuseColor.rgb*warm*.72+pc*on*.5;

#ifndef LETT
vec2 gc=floor(wp*5.),gp=fract(wp*5.)-.5;float g1=hs(gc+7.3),tw=.5+.5*sin(uT*(1.+g1*2.)+g1*90.+dot(cameraPosition.xz,vec2(.7,.9)));totalEmissiveRadiance+=(1.-on*.8)*step(.9,g1)*smoothstep(.24,.0,length(gp+.5*(vec2(hs(gc),hs(gc+3.1))-.5)))*tw*tw*tw*vec3(.95,1.05,1.3)*(1.1+lit);
#endif
}`)};
yard=new T.Mesh(g,m);yard.receiveShadow=true;yard.userData.keep=true;sc.add(yard)}
clearYard();
// surroundings
for(const[x,z,w,d]of[[0,-H/2-60,300,120],[0,H/2+60,300,120],[-W/2-60,0,120,H],[W/2+60,0,120,H]]){const o=add(sc,box(w,2,d),M.snow,x,-.62,z);o.castShadow=false}
const spots=[];
for(let i=0;i<900&&spots.length<150;i++){const x=rnd(-85,85),z=rnd(-80,45),o=Math.max(Math.abs(x)-W/2,Math.abs(z)-H/2);if(o<3.2||(z>H/2&&Math.abs(x)<W/2+6)||spots.some(s=>Math.hypot(s[0]-x,s[1]-z)<3)||CAB.some(c=>Math.hypot(c[0]-x,c[1]-z)<7.5))continue;spots.push([x,z,rnd(.8,1.7)])}
{const o=new T.Object3D(),inst=(g,m,f)=>{const I=new T.InstancedMesh(g,m,spots.length);spots.forEach((s,i)=>{f(o,s);o.updateMatrix();I.setMatrixAt(i,o.matrix)});I.castShadow=I.receiveShadow=true;sc.add(I)};
for(let k=0;k<4;k++){inst(new T.ConeGeometry(1.7-k*.36,1.9,9),M.pine,(o,s)=>{o.position.set(s[0],(1.6+k*1.05)*s[2],s[1]);o.scale.setScalar(s[2]);o.rotation.y=s[0]+k});inst(new T.ConeGeometry(1.35-k*.3,1.15,9),M.snow,(o,s)=>{o.position.set(s[0],(2.04+k*1.05)*s[2],s[1]);o.scale.setScalar(s[2]);o.rotation.y=s[0]+k})}}
for(let i=0;i<16;i++){const a=i/16*Math.PI+Math.PI,h=rnd(16,38);const m=add(sc,new T.ConeGeometry(rnd(26,42),h,7),mat(0x7d8cc4),Math.cos(a)*150,h/2-3,Math.sin(a)*130-10,0,rnd(3));m.castShadow=false}
function cabin(x,z,ry,c,s=1){const g=new T.Group();g.position.set(x,.3,z);g.rotation.y=ry;g.scale.setScalar(s);sc.add(g);const m=mat(c,{emissive:c,emissiveIntensity:.3});for(let i=0;i<7;i++){add(g,cyl(.29,.29,8.4,10),m,0,.3+i*.52,2.9,0,0,Math.PI/2);for(const X of[-3.8,3.8])add(g,cyl(.29,.29,6.4,10),m,X,.5+i*.52,0,Math.PI/2)}add(g,box(7.6,3.6,5.6),m,0,1.8,0);
const sh=new T.Shape([new T.Vector2(-3.1,0),new T.Vector2(3.1,0),new T.Vector2(0,2.7)]),ga=new T.ExtrudeGeometry(sh,{depth:7.6,bevelEnabled:false});ga.translate(0,0,-3.8);add(g,ga,m,0,3.7,0,0,Math.PI/2);
for(const k of[-1,1]){add(g,rbox(9.2,.5,4.8,.2),M.snow,0,5.25,k*1.85,k*.72)}add(g,box(.9,2.4,.9),mat(0x77605c),2.2,6.6,-.8);add(g,rbox(1.1,.35,1.1,.1),M.snow,2.2,7.85,-.8);
add(g,box(1.4,2.5,.2),M.dark,0,1.4,3.12);for(const X of[-2.4,2.4]){add(g,box(1.5,1.4,.12),M.white,X,2,3.18);add(g,box(1.2,1.1,.16),M.warm,X,2,3.2);add(g,box(.09,1.1,.2),M.white,X,2,3.21);add(g,box(1.2,.09,.2),M.white,X,2,3.21)}
add(g,new T.TorusGeometry(.42,.13,8,20),M.pine,0,2,3.3);const L=new T.PointLight(0xffa040,60,16);L.position.set(0,2.2,5.5);g.add(L);return g}
cabin(...CAB[0],.25,0x8c2f2c,1.15);cabin(...CAB[1],-.2,0x7a4a2c,1.25);cabin(...CAB[2],-1.35,0x8c2f2c);cabin(...CAB[3],1.3,0x4e5b52);
const many=(g,m,l)=>{const I=new T.InstancedMesh(g,m,l.length),o=new T.Matrix4();l.forEach((p,i)=>I.setMatrixAt(i,o.makeTranslation(p[0],p[1],p[2])));I.receiveShadow=true;I.castShadow=m!==M.snow&&!bulbs.includes(m);sc.add(I)};
const bulbs=[0xff5a4e,0xffd45e,0x57e08a,0x64b4ff].map(c=>glow(c,1.9));
// fence with fairy lights
{const pts=[];for(let x=-W/2;x<=W/2;x+=3)pts.push([x,-H/2-.5],[x,H/2+.5]);for(let z=-H/2+1.5;z<H/2;z+=3)pts.push([-W/2-.5,z],[W/2+.5,z]);many(cyl(.17,.2,1.5,8),M.wood,pts.map(p=>[p[0],.8,p[1]]));many(sph(.24,8),M.snow,pts.map(p=>[p[0],1.58,p[1]]));
for(const y of[.75,1.2]){for(const z of[-H/2-.5,H/2+.5])add(sc,cyl(.08,.08,W+1,6),M.wood,0,y,z,0,0,Math.PI/2);for(const x of[-W/2-.5,W/2+.5])add(sc,cyl(.08,.08,H+1,6),M.wood,x,y,0,Math.PI/2)}}
{let k=0;const L=[[],[],[],[]],put=(x,z,u)=>L[k++%4].push([x,1.42-.3*Math.sin(Math.PI*(u%3)/3),z]);for(let u=.5;u<W;u+=.75){put(-W/2+u,-H/2-.5,u);put(-W/2+u,H/2+.5,u)}for(let u=.5;u<H;u+=.75){put(-W/2-.5,-H/2+u,u);put(W/2+.5,-H/2+u,u)}L.forEach((l,i)=>many(sph(.13,8),bulbs[i],l))}
// lamp posts, halos, moon and chimney smoke
many(cyl(.1,.14,4.2,8),M.dark,LAMPS.map(p=>[p[0],2.1,p[1]]));many(box(.62,.75,.62),M.warm,LAMPS.map(p=>[p[0],4.45,p[1]]));many(new T.ConeGeometry(.62,.45,4),M.snow,LAMPS.map(p=>[p[0],5.05,p[1]]));
const soft=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'#ffff');q.addColorStop(.25,'#fff7');q.addColorStop(.6,'#fff2');q.addColorStop(1,'#fff0');g.fillStyle=q;g.fillRect(0,0,128,128);return new T.CanvasTexture(c)})();
const halo=(x,y,z,size,c,o,add_=true)=>{const h=new T.Sprite(new T.SpriteMaterial({map:soft,color:c,opacity:o,transparent:true,depthWrite:false,fog:false,blending:add_?T.AdditiveBlending:T.NormalBlending}));h.position.set(x,y,z);h.scale.setScalar(size);sc.add(h);return h};
for(const p of LAMPS)halo(p[0],4.5,p[1],6.5,0xffa545,.6);halo(0,8.8,0,7,0xffc850,.55);
add(sc,new T.SphereGeometry(9,24,16),new T.MeshBasicMaterial({color:0xfff3d8,fog:false}),95,88,-215).castShadow=false;halo(95,88,-214,75,0xbfcaff,.5);
const smoke=[];CAB.forEach(([x,z],k)=>{for(let i=0;i<4;i++)smoke.push({h:halo(x,9,z,2,0xaab4dc,0,false),x:x+1.6,z:z-.8,u:i/4+k*.1})});
// obstacles
const OBS=[{x:0,z:0,r:2.1},{x:-17,z:-7.5,r:1.05},{x:17,z:7.5,r:1.05},{x:18,z:-8,r:1.05},{x:-18,z:8,r:1.05}];
const star=new T.Group();
{const g=new T.Group();sc.add(g);add(g,cyl(.4,.5,1.4),M.wood,0,.7,0);for(let k=0;k<5;k++){add(g,new T.ConeGeometry(2.5-k*.42,2.2,14),M.pine,0,2+k*1.25,0,0,k);add(g,new T.ConeGeometry(1.75-k*.33,1.05,14),M.snow,0,2.62+k*1.25,0,0,k);for(let i=0;i<11-k*2;i++){const a=i/(11-k*2)*TAU+k,q=2.42-k*.42;add(g,sph(.19,10),bulbs[(i+k)%4],Math.cos(a)*q,1.05+k*1.25,Math.sin(a)*q).castShadow=false}}
const s=new T.Shape();for(let i=0;i<10;i++){const a=i/10*TAU+Math.PI/2,q=i%2?.38:.9;s[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}const sg=new T.ExtrudeGeometry(s,{depth:.2,bevelSize:.06,bevelThickness:.06});sg.translate(0,0,-.1);add(star,sg,glow(0xffd23e,1.6));star.position.y=9;g.add(star);const L=new T.PointLight(0xffc868,60,15);L.position.y=6.5;g.add(L)}
OBS.slice(1).forEach((o,i)=>{const g=new T.Group();g.position.set(o.x,0,o.z);g.rotation.y=rnd(-.5,.5);sc.add(g);add(g,sph(1),M.snow,0,.8,0);add(g,sph(.72),M.snow,0,2,0);add(g,sph(.5),M.snow,0,2.95,0);add(g,new T.ConeGeometry(.1,.6,8),M.carrot,0,2.95,.7,Math.PI/2);for(const k of[-1,1]){add(g,sph(.07,8),M.dark,k*.18,3.1,.44);add(g,cyl(.05,.05,1.3,5),M.wood,k*1.05,2.2,0,0,0,k*-1.05)}add(g,new T.TorusGeometry(.5,.14,8,18),bulbs[i],0,2.58,0,Math.PI/2);add(g,cyl(.55,.55,.08),M.dark,0,3.36,0);add(g,cyl(.36,.36,.55),M.dark,0,3.65,0)});

// draw everything that never moves on its own in as few pieces as possible: one mesh per material
function weld(root,stop=[]){root.updateMatrixWorld(true);const inv=new T.Matrix4().copy(root.matrixWorld).invert(),by=new Map();
(function walk(o){for(const c of o.children){if(stop.includes(c)||c.userData.keep)continue;walk(c);if(c.isMesh&&!c.isInstancedMesh&&c.visible&&!c.material.isShaderMaterial&&!c.material.transparent){const k=c.material.uuid+c.castShadow;by.has(k)?by.get(k).push(c):by.set(k,[c])}}})(root);
for(const l of by.values()){if(l.length<2)continue;const gs=l.map(o=>{const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();return g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld))}),out=new T.BufferGeometry();
for(const n of['position','normal']){const a=new Float32Array(gs.reduce((t,g)=>t+g.attributes[n].array.length,0));let at=0;for(const g of gs){a.set(g.attributes[n].array,at);at+=g.attributes[n].array.length}out.setAttribute(n,new T.BufferAttribute(a,3))}
const o=new T.Mesh(out,l[0].material);o.castShadow=l[0].castShadow;o.receiveShadow=true;for(const x of l)x.parent.remove(x);root.add(o)}return root}
weld(sc,[star]);
/* ---------- models ---------- */
function gnome(p,c,x,y,z,s=1){const g=new T.Group();g.position.set(x,y,z);g.scale.setScalar(s);p.add(g);const m=mat(c,{emissive:c,emissiveIntensity:.35});add(g,cyl(.28,.52,.95),m,0,.45,0);add(g,sph(.37),M.skin,.03,1.1,0);const b=add(g,sph(.36),M.white,.17,.86,0);b.scale.set(.75,1.15,.95);add(g,sph(.11,8),mat(0xe98a74),.42,1.12,0);for(const k of[-1,1]){add(g,sph(.05,8),M.dark,.35,1.24,k*.14);const a=add(g,cyl(.11,.13,.6,8),m,.28,.6,k*.42,0,0,1.1);add(g,sph(.13,8),M.dark,.55,.72,k*.42)}
add(g,new T.TorusGeometry(.34,.1,8,18),M.white,0,1.34,0,Math.PI/2);const h=new T.Group();h.position.y=1.34;g.add(h);add(h,cyl(.2,.35,.5),m,0,.25,0);add(h,cyl(.09,.2,.45),m,-.1,.66,0,0,0,.45);add(h,sph(.13,10),M.white,-.24,.9,0);g.userData.hat=h;return g}
const iceM=new T.MeshStandardMaterial({color:0x9fe0ff,transparent:true,opacity:.55,roughness:.1,metalness:.1});
function plow(c){const g=new T.Group(),m=mat(c,{roughness:.4,emissive:c,emissiveIntensity:.35}),body=new T.Group();g.add(body);add(body,rbox(1.9,.6,1.15),m,-.05,.72,0);add(body,rbox(.8,.45,1),m,.62,1.08,0);add(body,box(.05,.28,.7),M.metal,1.04,1.02,0);add(body,cyl(.07,.07,.7,8),M.dark,.6,1.55,.35);
body.userData.gn=gnome(body,c,-.35,.95,0,1.05);const wh=[];for(const[x,r]of[[-.6,.52],[.62,.38]])for(const k of[-1,1]){const w=new T.Group();w.position.set(x,r,k*.68);g.add(w);add(w,cyl(r,r,.3,16),M.dark,0,0,0,Math.PI/2);add(w,cyl(r*.5,r*.5,.32,6),M.white,0,0,0,Math.PI/2);wh.push(w)}
for(const k of[-1,1]){add(body,sph(.12,8),M.warm,1.02,1.2,k*.34)}
const bl=new T.Group();bl.position.set(1.5,.5,0);g.add(bl);const bg=new T.CylinderGeometry(.62,.62,2.4,14,1,true,-2.4,1.7),mm=M.metal.clone();mm.side=T.DoubleSide;add(bl,bg,mm,.35,.12,0,Math.PI/2);for(let i=-2;i<=2;i++)add(bl,box(.06,.16,.3),i%2?M.white:M.red,-.2,.5,i*.48);add(g,box(.7,.12,.12),M.dark,1.05,.45,0);
const ice=add(g,rbox(3,2.9,2.4,.25),iceM,.1,1.5,0);ice.visible=false;ice.castShadow=false;
const st=new T.Group();st.position.y=3.5;g.add(st);for(let i=0;i<4;i++)add(st,sph(.16,8),bulbs[1],Math.cos(i*TAU/4)*.8,0,Math.sin(i*TAU/4)*.8);st.visible=false;
const crown=new T.Group();crown.position.y=3.75;g.add(crown);const gm=glow(0xffc628,.6);add(crown,cyl(.42,.36,.28,10),gm);for(let i=0;i<5;i++)add(crown,new T.ConeGeometry(.12,.35,4),gm,Math.cos(i*TAU/5)*.36,.3,Math.sin(i*TAU/5)*.36);crown.visible=false;
const hat=body.userData.gn.userData.hat;weld(body,[hat]);[hat,bl,st,crown,...wh].forEach(o=>weld(o));sc.add(g);return{g,body,wh,bl,ice,st,crown}}
function quad(p,c,x,z,s,nose){const g=new T.Group();g.position.set(x,0,z);g.scale.setScalar(s);p.add(g);const m=mat(c),b=add(g,sph(.8),m,0,1.75,0);b.scale.set(1.35,.8,.75);const legs=[];for(const X of[-.65,.65])for(const k of[-1,1]){const l=new T.Group();l.position.set(X,1.5,k*.32);g.add(l);add(l,cyl(.13,.1,1.4,8),m,0,-.7,0);legs.push(l)}
add(g,cyl(.26,.4,1.1,10),m,1.05,2.25,0,0,0,-.75);const h=add(g,sph(.42),m,1.65,2.65,0);h.scale.set(1.45,.85,.8);add(g,sph(nose?.17:.12,8),nose?glow(0xff2a20,2):M.dark,2.25,2.66,0);for(const k of[-1,1]){add(g,sph(.06,8),M.dark,1.8,2.85,k*.29);add(g,cyl(.05,.06,.9,6),M.antler,1.35,3.2,k*.45,k*.8);const a=add(g,sph(.5,10),M.antler,1.35,3.6,k*.95);a.scale.set(1,.55,.18);for(let i=-1;i<=1;i++)add(g,cyl(.02,.06,.5,5),M.antler,1.35+i*.32,3.9,k*1,0,0,-i*.4)}g.userData.legs=legs;return g}
const moose=quad(sc,0x5b3a26,0,0,1.35);weld(moose,moose.userData.legs);moose.visible=false;
const sleigh=new T.Group();sc.add(sleigh);sleigh.visible=false;
{for(let i=0;i<3;i++)quad(sleigh,0x93623d,4+i*3.6,0,.75,i===2);add(sleigh,rbox(3,.9,1.7,.2),M.red,-.4,1.1,0);add(sleigh,rbox(.4,1.3,1.7,.15),M.red,-1.8,1.7,0);for(const k of[-1,1])add(sleigh,cyl(.07,.07,3.8,6),glow(0xffc628,.4),-.2,.4,k*.7,0,0,Math.PI/2);gnome(sleigh,0xd21f2b,.1,1.3,0,1.5);add(sleigh,sph(.8),mat(0x7d5330),-1.1,2,0);add(sleigh,cyl(.03,.03,12,4),M.dark,6,1.4,0,0,0,Math.PI/2);weld(sleigh)}
// one colour and one symbol per gift; the same drawing is used in the yard and on the help page
const GIFT={big:['#ff7a1a',c=>{c.lineWidth=11;c.beginPath();c.moveTo(34,64);c.lineTo(94,64);c.stroke();for(const k of[-1,1]){c.beginPath();c.moveTo(64+k*46,64);c.lineTo(64+k*22,42);c.lineTo(64+k*22,86);c.fill()}}],
fast:['#e0b000',c=>{c.beginPath();for(const[x,y]of[[74,18],[34,70],[60,70],[50,110],[94,54],[67,54]])c.lineTo(x,y);c.fill()}],
bomb:['#3b2a4a',c=>{c.beginPath();c.arc(58,74,28,0,TAU);c.fill();c.lineWidth=8;c.beginPath();c.moveTo(76,52);c.quadraticCurveTo(84,34,98,38);c.stroke();c.fillStyle='#ff7a1a';c.beginPath();c.arc(100,37,9,0,TAU);c.fill()}],
ice:['#1f9fe0',c=>{c.lineWidth=8;for(let i=0;i<6;i++){c.save();c.translate(64,64);c.rotate(i*TAU/6);c.beginPath();c.moveTo(0,0);c.lineTo(0,-44);c.moveTo(-13,-40);c.lineTo(0,-26);c.lineTo(13,-40);c.stroke();c.restore()}}],
dizzy:['#a63df0',c=>{c.lineWidth=11;for(const k of[0,1]){c.save();c.translate(64,64);c.rotate(k*Math.PI);c.beginPath();c.arc(0,0,31,-2.7,-.55);c.stroke();c.beginPath();c.moveTo(45,-1);c.lineTo(12,-14);c.lineTo(40,-36);c.fill();c.restore()}}]};
const giftIcon=k=>{const e=document.createElement('canvas');e.width=e.height=128;const c=e.getContext('2d'),[col,f]=GIFT[k];c.fillStyle='#fff';c.beginPath();c.arc(64,64,62,0,TAU);c.fill();c.lineWidth=9;c.strokeStyle=col;c.beginPath();c.arc(64,64,57,0,TAU);c.stroke();c.fillStyle=c.strokeStyle=col;c.lineCap=c.lineJoin='round';f(c);return e};
const giftKit={};for(const k in GIFT){const t=new T.CanvasTexture(giftIcon(k));t.colorSpace=T.SRGBColorSpace;giftKit[k]=[mat(GIFT[k][0]),new T.SpriteMaterial({map:t,fog:false,depthTest:false})]}
function giftMesh(k){const g=new T.Group(),a=giftKit[k][0],b=M.snow,ic=new T.Sprite(giftKit[k][1]);ic.position.y=2.5;ic.scale.setScalar(2.1);ic.renderOrder=5;g.add(ic);add(g,box(1.1,1,1.1),a,0,.5,0);add(g,box(1.14,1.03,.24),b,0,.5,0);add(g,box(.24,1.03,1.14),b,0,.5,0);for(const k of[-1,1])add(g,new T.TorusGeometry(.22,.07,8,14),b,k*.2,1.2,0,0,0,k*.5);weld(g);sc.add(g);return g}

/* ---------- particles ---------- */
const PN=900,pp=new Float32Array(PN*3),pc=new Float32Array(PN*3),pv=new Float32Array(PN*4);let pi=0;pp.fill(-99);
const pgeo=new T.BufferGeometry();pgeo.setAttribute('position',new T.BufferAttribute(pp,3));pgeo.setAttribute('color',new T.BufferAttribute(pc,3));
const dot=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,2,32,32,31);q.addColorStop(0,'#fff');q.addColorStop(.5,'#fffd');q.addColorStop(1,'#fff0');g.fillStyle=q;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
const pts=new T.Points(pgeo,new T.PointsMaterial({size:.5,map:dot,vertexColors:true,transparent:true,depthWrite:false}));pts.frustumCulled=false;sc.add(pts);
const tc=new T.Color();
function spark(x,y,z,vx,vy,vz,c,life=.7){const i=pi=(pi+1)%PN;pp.set([x,y,z],i*3);tc.set(c);pc.set([tc.r,tc.g,tc.b],i*3);pv.set([vx,vy,vz,life],i*4)}
const burst=(x,y,z,n,c,s=7)=>{for(let i=0;i<n;i++){const a=rnd(TAU),q=rnd(s);spark(x,y,z,Math.cos(a)*q,rnd(2,s*1.2),Math.sin(a)*q,Array.isArray(c)?c[i%c.length]:c,rnd(.5,1.3))}};
const FN=calm?0:700,fp=new Float32Array(FN*3);for(let i=0;i<FN;i++)fp.set([rnd(-45,45),rnd(0,32),rnd(-35,30)],i*3);
const fgeo=new T.BufferGeometry();fgeo.setAttribute('position',new T.BufferAttribute(fp,3));const flakes=new T.Points(fgeo,new T.PointsMaterial({size:.26,map:dot,color:0xffffff,transparent:true,opacity:.85,depthWrite:false}));flakes.frustumCulled=false;sc.add(flakes);

const pads=[null,null,null,null],gone=[null,null,null,null],chosen=[false,false,false,false],usedKeys=[false,false,false,false];
const modes=()=>cfg.modes.map((m,i)=>pads[i]?0:pads.some(Boolean)&&m===0&&!chosen[i]&&!usedKeys[i]?1:m);
const nameOf=i=>pads[i]?.name||cfg.names[i].trim()||DEF[i];
/* ---------- teams ---------- */
// warm colours against cold ones, so the snow itself shows who is ahead
const TEAM=[{name:'Ildlaget',is:[0,3],bg:'linear-gradient(90deg,#e0302e,#e8920c)',c:'#ff8a3c'},{name:'Islaget',is:[1,2],bg:'linear-gradient(90deg,#169447,#2a6de8)',c:'#7fd8ff'}];
const teamOf=i=>i===0||i===3?0:1,mates=(i,j)=>i===j||(cfg.team&&teamOf(i)===teamOf(j));
const foes=p=>S.P.filter(q=>!mates(p.i,q.i));
// what is being scored: single players, or two teams
const units=()=>cfg.team?TEAM.map((t,k)=>({name:t.name,bg:t.bg,ps:S.P.filter(p=>teamOf(p.i)===k)})).filter(u=>u.ps.length):S.P.map(p=>({name:p.name,bg:PAT[p.i]+COL[p.i],ps:[p]}));
const sum=(u,f)=>u.ps.reduce((a,p)=>a+f(p),0);
/* ---------- game state ---------- */
const S={state:'menu',t:ROUND,round:0,P:[],gifts:[],giftT:1,mooseT:0,sleighT:0,shake:0,count:0,clock:0,champ:null};
const models=COL.map(plow);
const START=[[-1,-1,.6],[1,1,.6+Math.PI],[1,-1,Math.PI-.6],[-1,1,-.6]].map(([x,z,a])=>[x*(W/2-5),z*(H/2-4),a]);
function setup(modes,keep){clearYard();S.gifts.forEach(g=>sc.remove(g.m));S.gifts=[];S.giftT=1;moose.visible=sleigh.visible=false;S.moose=null;S.sleigh=null;S.did={};
const o4=[0,1,2,3];for(let i=3;i>0;i--){const j=rnd(i+1)|0;[o4[i],o4[j]]=[o4[j],o4[i]]}S.P=[0,1,2,3].filter(i=>modes[i]!==2).map(i=>{const o=keep?.find(p=>p.i===i);return{i,name:nameOf(i),bot:modes[i]===1,x:START[o4[i]][0],z:START[o4[i]][1],a:START[o4[i]][2],v:0,steer:0,big:0,fast:0,ice:0,dizzy:0,stun:0,safe:0,slow:0,think:0,tx:0,tz:0,reach:3.2,ring:0,fill:null,loop:null,chk:.1+i*.03,wins:o?.wins||0,stat:o?.stat||{crash:0,gift:0,moose:0,paint:0,ring:0}}});
models.forEach((m,i)=>m.g.visible=S.P.some(p=>p.i===i));tags()}
function paint(x,z,r,id){const cx=(x+W/2)*CELL,cy=(H/2-z)*CELL,q=r*CELL,x0=Math.max(0,cx-q|0),x1=Math.min(GW-1,cx+q|0),y0=Math.max(0,cy-q|0),y1=Math.min(GH-1,cy+q|0),c=rgb[id];
for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){if((i-cx)**2+(j-cy)**2>q*q)continue;const k=j*GW+i,o=own[k];if(o===id+1)continue;if(o)count[o-1]--;count[id]++;own[k]=id+1;px[k*4]=c[0];px[k*4+1]=c[1];px[k*4+2]=c[2];px[k*4+3]=255}terr.needsUpdate=true}
/* Rings: when a player's own colour (or the team's, in team play) closes around an area, everything inside becomes theirs.
   Flood the yard from its edge through every cell that is NOT theirs; what the flood cannot reach is
   enclosed. A single rival track across the ring lets the flood in, so a broken ring gives nothing.
   Runs on every second cell, and only areas next to the plough count, so a ring is won when it is closed. */
const RW=GW/2,RH=GH/2,wall=new Uint8Array(5),seenR=new Uint8Array(RW*RH),stackR=new Int32Array(RW*RH);
const walls=p=>{for(let o=1;o<5;o++)wall[o]=mates(p.i,o-1)?1:0};
function flood(n,out){while(n){const k=stackR[--n],x=k%RW,y=k/RW|0;if(out)out.push(k);for(const q of[x?k-1:-1,x<RW-1?k+1:-1,y?k-RW:-1,y<RH-1?k+RW:-1])if(q>=0&&!seenR[q]&&!wall[own[(q/RW|0)*2*GW+q%RW*2]]){seenR[q]=1;stackR[n++]=q}}}
function ring(p){walls(p);seenR.fill(0);let n=0;const seed=(x,y)=>{const k=y*RW+x;if(!seenR[k]&&!wall[own[y*2*GW+x*2]]){seenR[k]=1;stackR[n++]=k}};
for(let x=0;x<RW;x++){seed(x,0);seed(x,RH-1)}for(let y=0;y<RH;y++){seed(0,y);seed(RW-1,y)}flood(n);
const C=CELL/2,cx=(p.x+W/2)*C,cy=(H/2-p.z)*C,R=p.reach*C,cells=[];p.reach=3.2;
for(let y=Math.max(0,cy-R|0);y<=Math.min(RH-1,cy+R);y++)for(let x=Math.max(0,cx-R|0);x<=Math.min(RW-1,cx+R);x++)if((x-cx)**2+(y-cy)**2<R*R){n=0;seed(x,y);if(n)flood(n,cells)}
if(!cells.length)return;const d=k=>(k%RW-cx)**2+((k/RW|0)-cy)**2;cells.sort((a,b)=>d(a)-d(b));p.fill={cells,n:0};
const pc=cells.length/(RW*RH)*100;if(pc<.7)return;p.stat.ring=Math.max(p.stat.ring||0,pc);p.ring=1.6;pop(p,S.t<10?'Ring!':`Ring! +${Math.round(pc)||1} %`);sfx('ring');
for(let i=0;i<40;i++){const k=cells[rnd(cells.length)|0];spark((k%RW)/C-W/2,.4,H/2-(k/RW|0)/C,rnd(-2,2),rnd(3,7),rnd(-2,2),i%3?COL[p.i]:'#ffffff',.8)}}
function pour(p,all){walls(p);const f=p.fill,c=rgb[p.i],id=p.i+1,to=all?f.cells.length:Math.min(f.cells.length,f.n+Math.max(60,f.cells.length/24|0));
for(;f.n<to;f.n++){const k=f.cells[f.n],x=k%RW*2,y=(k/RW|0)*2;for(let j=Math.max(0,y-1);j<=Math.min(GH-1,y+2);j++)for(let i=Math.max(0,x-1);i<=Math.min(GW-1,x+2);i++){const q=j*GW+i,o=own[q];if(wall[o])continue;if(o)count[o-1]--;count[p.i]++;own[q]=id;px[q*4]=c[0];px[q*4+1]=c[1];px[q*4+2]=c[2];px[q*4+3]=255}}
terr.needsUpdate=true;if(f.n>=f.cells.length)p.fill=null}
const at=(x,z)=>own[clamp((H/2-z)*CELL|0,0,GH-1)*GW+clamp((x+W/2)*CELL|0,0,GW-1)];
const wrap=a=>{while(a>Math.PI)a-=TAU;while(a<-Math.PI)a+=TAU;return a};
const share=p=>count[p.i]/(GW*GH)*100;
const POW={
 big:['Kjempeplog!',p=>{p.big=4}],fast:['Reinsdyrfart!',p=>{p.fast=5}],
 bomb:['Snøbombe!',p=>{paint(p.x,p.z,5,p.i);p.reach=7;burst(p.x,.6,p.z,90,[COL[p.i],'#ffffff'],13);S.shake=.6;sfx('bomb')}],
 ice:['Frys de andre!',p=>{for(const q of foes(p))if(q.safe<=0){q.ice=2.4;pop(q,'Frosset!');burst(q.x,1,q.z,16,'#bfeaff',5)}sfx('ice')}],
 dizzy:['Snur de andre!',p=>{for(const q of foes(p)){q.dizzy=4.5;pop(q,'Omvendt!')}sfx('dizzy')}]};
function dropGift(x,z,y=16){const k=Object.keys(POW)[rnd(5)|0];S.gifts.push({x,z,y,vy:0,m:giftMesh(k),k})}
function freeSpot(){for(let i=0;i<30;i++){const x=rnd(-1,1)*(W/2-3),z=rnd(-1,1)*(H/2-3);if(OBS.every(o=>Math.hypot(o.x-x,o.z-z)>o.r+1.6))return[x,z]}return[8,8]}
function knock(p,x,z){if(p.safe>0)return false;p.stun=1.15;p.safe=2.4;const a=Math.atan2(p.z-z,p.x-x);p.kx=Math.cos(a)*13;p.kz=Math.sin(a)*13;burst(p.x,1,p.z,26,['#ffffff',COL[p.i]],8);S.shake=Math.max(S.shake,.35);return true}
function planLoop(p){const r=rnd(3.2,6.5),k=Math.random()<.5?1:-1,cx=p.x-Math.sin(p.a)*r*k,cz=p.z+Math.cos(p.a)*r*k,a0=Math.atan2(p.z-cz,p.x-cx),l=[];if(Math.abs(cx)+r>W/2-1.7||Math.abs(cz)+r>H/2-1.7)return;for(let i=1;i<=11;i++){const a=a0+k*i*TAU/10,x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r;if(OBS.some(o=>Math.hypot(o.x-x,o.z-z)<o.r+2.2))return;l.push([x,z])}p.loop=l;p.loopT=9}
function brain(p,dt){p.think-=dt;const lv=[.55,.8,1][cfg.lvl];
if(p.loop){p.loopT-=dt;if(p.loopT<0||p.dizzy>0||p.stun>0||p.slow>0||!p.loop.length)p.loop=null,p.think=0;else{[p.tx,p.tz]=p.loop[0];if(Math.hypot(p.tx-p.x,p.tz-p.z)<1.5)p.loop.shift()}}
else if((p.think<=0||Math.hypot(p.tx-p.x,p.tz-p.z)<2)&&Math.random()<[.08,.2,.4][cfg.lvl])planLoop(p);
if(!p.loop&&(p.think<=0||Math.hypot(p.tx-p.x,p.tz-p.z)<2)){p.think=rnd(.7,1.6)/lv;let best=-1e9;const n=[4,9,18][cfg.lvl];for(let i=0;i<n;i++){const x=rnd(-1,1)*(W/2-1.5),z=rnd(-1,1)*(H/2-1.5),d=Math.hypot(x-p.x,z-p.z);let s=-d*.12-Math.abs(wrap(Math.atan2(z-p.z,x-p.x)-p.a))*.7;for(let k=1;k<=5;k++){const o=at(p.x+(x-p.x)*k/5,p.z+(z-p.z)*k/5);s+=o&&mates(p.i,o-1)?-.6:o?1.25:1}if(d<4)s-=3;if(s>best){best=s;p.tx=x;p.tz=z}}for(const g of S.gifts)if(g.y<3&&Math.hypot(g.x-p.x,g.z-p.z)<13*lv&&Math.random()<lv*.85){p.tx=g.x;p.tz=g.z}}
let w=wrap(Math.atan2(p.tz-p.z,p.tx-p.x)-p.a);for(const o of OBS){const dx=o.x-p.x,dz=o.z-p.z,d=Math.hypot(dx,dz);if(d<o.r+4){const q=wrap(Math.atan2(dz,dx)-p.a);if(Math.abs(q)<.75)w=q>0?-1:1}}return clamp(w*2.6,-1,1)}
const down=new Set();let touch=0;
function drive(p,dt){for(const k of['ring','big','fast','ice','dizzy','stun','safe','slow'])if(p[k]>0)p[k]-=dt;
if(p.stun>0){p.x+=p.kx*dt;p.z+=p.kz*dt;p.kx*=1-3*dt;p.kz*=1-3*dt;p.spin=(p.spin||0)+13*dt;p.v=0}else if(p.ice>0){p.v=0;p.spin=0}else{p.spin=0;
let s=p.bot?brain(p,dt):pads[p.i]?pads[p.i].s:(down.has(KEYS[p.i][1])?1:0)-(down.has(KEYS[p.i][0])?1:0);if(!p.bot&&p===S.P.find(q=>!q.bot&&!pads[q.i])&&touch)s=touch;if(p.dizzy>0)s=p.bot?s*.2+Math.sin(S.clock*4+p.i)*.8:-s;p.steer+=(s-p.steer)*Math.min(1,dt*14);
const top=(p.fast>0?14.5:9.2)*(p.bot?[.82,.94,1][cfg.lvl]:1)*(p.slow>0?.55:1);p.v+=(top-p.v)*Math.min(1,dt*4);p.a=wrap(p.a+p.steer*(p.fast>0?3.9:3.5)*dt);p.x+=Math.cos(p.a)*p.v*dt;p.z+=Math.sin(p.a)*p.v*dt;
const r=p.big>0?1.85:1.25;paint(p.x+Math.cos(p.a)*.7,p.z+Math.sin(p.a)*.7,r,p.i);
if(Math.random()<.75)for(const k of[-1,1])spark(p.x+Math.cos(p.a)*1.6-Math.sin(p.a)*k*r,.4,p.z+Math.sin(p.a)*1.6+Math.cos(p.a)*k*r,-Math.sin(p.a)*k*rnd(2,5)+Math.cos(p.a)*3,rnd(2,4.5),Math.cos(p.a)*k*rnd(2,5)+Math.sin(p.a)*3,Math.random()<.6?'#ffffff':COL[p.i],.55)}
const mx=W/2-1.1,mz=H/2-1.1;let hit=0;if(Math.abs(p.x)>mx){p.x=Math.sign(p.x)*mx;if(Math.cos(p.a)*p.x>0){p.a=Math.PI-p.a;hit=1}}if(Math.abs(p.z)>mz){p.z=Math.sign(p.z)*mz;if(Math.sin(p.a)*p.z>0){p.a=-p.a;hit=1}}
for(const o of OBS){const dx=p.x-o.x,dz=p.z-o.z,d=Math.hypot(dx,dz)||.01,m=o.r+.95;if(d<m){const nx=dx/d,nz=dz/d;p.x=o.x+nx*m;p.z=o.z+nz*m;const c=Math.cos(p.a),s=Math.sin(p.a),n=c*nx+s*nz;if(n<0){p.a=Math.atan2(s-2*n*nz,c-2*n*nx);hit=1}}}
if(hit&&p.stun<=0){p.a=wrap(p.a);p.slow=.3;p.think=0;if(!p.bot)sfx('bump')}}
function sim(dt){S.clock+=dt;const live=S.state==='play'||S.state==='menu';if(!live)return;
if(S.state==='play'){const b=Math.ceil(S.t);S.t-=dt;const n=Math.ceil(S.t);if(n!==b&&n<=5&&n>0)sfx('tick');
if(S.t<42&&!S.did.moose){S.did.moose=1;runMoose()}if(S.t<27&&!S.did.sl){S.did.sl=1;S.sleigh={x:-W/2-20};sfx('bells');shout('Julenissen kommer!',2.2,1)}if(S.t<14&&!S.did.m2){S.did.m2=1;runMoose()}
if(S.t<=0){finish();return}}
S.odd=!S.odd;for(let k=0,n=S.P.length;k<n;k++)drive(S.P[S.odd?k:n-1-k],dt);
for(const p of S.P){if(p.fill)pour(p);else if((p.chk-=dt)<=0){p.chk=.12;ring(p)}}
for(let i=0;i<S.P.length;i++)for(let j=i+1;j<S.P.length;j++){const a=S.P[i],b=S.P[j],dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz)||.01,m=1.9+(a.big>0?.5:0)+(b.big>0?.5:0);if(d<m){const nx=dx/d,nz=dz/d,o=(m-d)/2;a.x-=nx*o;a.z-=nz*o;b.x+=nx*o;b.z+=nz*o;const A=(a.big>0?2:0)+(a.fast>0?1:0)-(a.ice>0?3:0),B=(b.big>0?2:0)+(b.fast>0?1:0)-(b.ice>0?3:0);let h=0;const ok=mates(a.i,b.i);if(A>B&&!ok)h=knock(b,a.x,a.z);else if(B>A&&!ok)h=knock(a,b.x,b.z);else if(a.stun<=0&&b.stun<=0){a.a=Math.atan2(-nz,-nx)+rnd(-.5,.5);b.a=Math.atan2(nz,nx)+rnd(-.5,.5);a.slow=b.slow=.35;h=1;burst((a.x+b.x)/2,.8,(a.z+b.z)/2,14,'#ffffff',5)}if(h){a.stat.crash++;b.stat.crash++;sfx('bump')}}}
S.giftT-=dt;if(S.giftT<=0&&S.gifts.length<7){S.giftT=rnd(1.5,2.8);dropGift(...freeSpot())}
S.gifts=S.gifts.filter(g=>{if(g.y>.1){g.vy+=30*dt;g.y=Math.max(.1,g.y-Math.min(g.vy,15)*dt)}g.m.position.set(g.x,g.y+(g.y<=.1?.18+Math.sin(S.clock*4+g.x)*.14:0),g.z);g.m.rotation.y=S.clock*1.4+g.x;if(g.y<1.5)for(const p of S.P)if(p.stun<=0&&p.ice<=0&&Math.hypot(p.x-g.x,p.z-g.z)<(p.big>0?2.8:2)){p.stat.gift++;const[t,f]=POW[g.k];burst(g.x,1,g.z,22,['#ffd45e','#ffffff',COL[p.i]],7);sfx('gift');f(p);pop(p,t);sc.remove(g.m);return false}return true});
if(S.moose){const m=S.moose;if((m.q.x-m.x)*m.vx>0)m.vz+=clamp((m.q.z-m.z)*1.5-m.vz,-9,9)*dt*2;m.x+=m.vx*dt;m.z+=m.vz*dt;if(Math.random()<.5)spark(m.x,.3,m.z,rnd(-2,2),rnd(1,3),rnd(-2,2),'#ffffff',.6);for(const p of S.P)if(Math.hypot(p.x-m.x,p.z-m.z)<2.3&&knock(p,m.x,m.z)){p.stat.moose++;sfx('bump');pop(p,'Elget!')}if(Math.abs(m.x)>W/2+18)S.moose=null}
if(S.sleigh){const s=S.sleigh,o=s.x;s.x+=20*dt;for(const x of[-23,-15,-7,6,14,23])if(o<x&&s.x>=x)dropGift(x,rnd(-1,1)*(H/2-5),9);if(s.x>W/2+38)S.sleigh=null}}
function runMoose(){const k=Math.random()<.5?1:-1,q=S.P[rnd(S.P.length)|0],z=clamp(q.z+rnd(-7,7),3-H/2,H/2-3);S.moose={x:-(W/2+10)*k,z,vx:13.5*k,vz:0,q};sfx('moose');shout('Elgen er løs!',1.6,1)}

/* ---------- UI ---------- */
const tagEl=[];let pops=[];
function tags(){$('tags').textContent='';tagEl.length=0;pops=[];for(const p of S.P){const e=document.createElement('div');e.className='tag';if(cfg.team)e.style.outline='3px solid '+TEAM[teamOf(p.i)].c;e.style.background=COL[p.i];e.textContent=p.name;$('tags').append(e);tagEl.push(e)}
$('bar').innerHTML=units().map((u,k)=>`<div style="background:${u.bg}${cfg.team&&k?';margin-left:auto':''}"></div>`).join('')}
function pop(p,t){if(S.state!=='play')return;pops=pops.filter(o=>o.p!==p||(o.e.remove(),false));const e=document.createElement('div');e.className='pop';e.textContent=t;$('tags').append(e);pops.push({e,p,t:1.5})}
let shoutT=0;function shout(t,d,sm){$('shout').textContent=t;$('shout').className='big'+(sm?' sm':'');shoutT=d}
const v3=new T.Vector3();function place(e,x,y,z,dy=0){v3.set(x,y,z).project(cam);e.style.transform=`translate(${((v3.x+1)/2*innerWidth).toFixed(1)}px,${((1-v3.y)/2*innerHeight+dy).toFixed(1)}px) translate(-50%,-100%)`}
function hud(dt){const n=Math.max(0,Math.ceil(S.t)),secret=S.state==='play'&&S.t<10,tm=$('time');tm.textContent=n;tm.classList.toggle('hot',secret);
const U=units();[...$('bar').children].forEach((e,k)=>{const s=sum(U[k],share);e.style.width=secret?100/U.length+'%':s+'%';e.textContent=secret?'?':cfg.team&&s>=22?`${U[k].name} ${Math.round(s)} %`:s>=5?Math.round(s)+(innerWidth<500?'':' %'):''});
S.P.forEach((p,k)=>place(tagEl[k],p.x,3.4,p.z));pops=pops.filter(o=>{o.t-=dt;place(o.e,o.p.x,4.2,o.p.z,-(1.5-o.t)*38);o.e.style.opacity=Math.min(1,o.t*2);if(o.t<=0)o.e.remove();return o.t>0});if(shoutT>0&&(shoutT-=dt)<=0)$('shout').textContent=''}
function slots(){$('slots').innerHTML=[0,1,2,3].map(i=>`<div class="slot" style="--c:${COL[i]}${cfg.team?';order:'+teamOf(i):''}"><input id="name${i}" maxlength="12" autocomplete="off" aria-label="Navn på nisse ${i+1}"><button type="button" id="mode${i}"></button><div class="keys" id="keys${i}"></div>${cfg.team?`<b class="tm">${TEAM[teamOf(i)].name}</b>`:''}</div>`).join('');
for(let i=0;i<4;i++){const n=$('name'+i);n.value=cfg.names[i];n.oninput=()=>{cfg.names[i]=n.value;save()};$('mode'+i).onclick=()=>{cfg.modes[i]=(cfg.modes[i]+1)%3;chosen[i]=cfg.modes[i]===0;save();slotUI(i);setup(modes().map(m=>m===2?2:1))};slotUI(i)}}
function slotUI(i){const m=modes()[i],pd=pads[i],b=$('mode'+i),n=$('name'+i);b.disabled=n.disabled=!!pd;n.value=pd?nameOf(i):cfg.names[i];b.textContent=pd?'Mobil':MODE[m];$('mode'+i).closest('.slot').classList.toggle('off',m===2);$('keys'+i).innerHTML=pd?'Styrer fra mobilen':m===0&&touchy?(i===modes().indexOf(0)?'Trykk venstre eller høyre side':'Trenger tastatur'):m===0?`<kbd>${KEYS[i][2]}</kbd><kbd>${KEYS[i][3]}</kbd> svinger`:m===1?'Styres av maskinen':'Trykk for å bli med'}
const show=id=>{for(const s of['menu','end','pause','phones','pad','help'])$(s).hidden=s!==id;$('hud').hidden=/menu|end|pad/.test(S.state)};
function menu(){S.state='menu';S.champ=null;setup(modes().map(m=>m===2?2:1));shoutT=0;$('shout').textContent='';show('menu')}
function begin(){audio();if(cfg.team&&TEAM.some(t=>t.is.every(i=>modes()[i]===2))){show('menu');$('msg').hidden=false;$('msg').textContent='Hvert lag må ha minst én nisse.';return}if(modes().filter(m=>m!==2).length<2){$('msg').hidden=false;$('msg').textContent='Dere må være minst to nisser. Trykk på en som ikke er med.';return}$('msg').hidden=true;document.activeElement?.blur();S.round=1;setup(modes());count3()}
function count3(){S.state='count';S.t=ROUND;S.count=3.6;S.last=4;S.champ=null;show('')}
function finish(){for(const p of S.P)if(p.fill)pour(p,true);S.state='end';sfx('end');const U=units(),pt=p=>p.stat.paint,r=[...U].sort((a,b)=>sum(b,share)-sum(a,share)),w=r[0];w.ps.forEach(p=>p.wins++);S.P.forEach(p=>p.stat.paint+=share(p));const last=S.round>=cfg.rounds,tot=[...U].sort((a,b)=>b.ps[0].wins-a.ps[0].wins||sum(b,pt)-sum(a,pt)),c=last?tot[0]:w;S.won=c.ps;S.champ=[...c.ps].sort((a,b)=>last?pt(b)-pt(a):share(b)-share(a))[0];S.last=last;
if(FEST){show('');$('hud').hidden=true;const by=f=>[0,1,2,3].map(i=>{const p=S.P.find(p=>p.i===i);return p?f(p):null});setTimeout(()=>FEST.done(by(share),by(p=>p.stat.ring||0)),3000);return}
$('eh').textContent=last?`${c.name} vant Brøytekrigen!`:`Runde ${S.round} til ${w.name}!`;$('rows').textContent='';$('esub').hidden=!cfg.team&&(!last||cfg.rounds<2);$('esub').textContent='Flest rundeseire vinner. Prosenten er snittet av alle rundene, og avgjør ved likt.';if(cfg.team){const who=U.map(u=>u.name+': '+u.ps.map(p=>p.name).join(' og ')).join('. ')+'.';$('esub').textContent=last&&cfg.rounds>1?who+' '+$('esub').textContent:who}
const list=last?tot:r,val=u=>last?sum(u,pt)/S.round:sum(u,share),top=Math.max(...U.map(val));for(const p of list){const wins=p.ps[0].wins;const d=document.createElement('div');d.className='res';d.style.setProperty('--c',cfg.team?p.bg:COL[p.ps[0].i]);d.innerHTML='<span></span><i></i><b></b>';d.children[0].textContent=p.name;const s=val(p);d.children[2].textContent=s.toFixed(1).replace('.',',')+' %';if(wins){const e=document.createElement('span');e.className='st';e.textContent=' '+'★'.repeat(wins);e.setAttribute('aria-label',wins+' seire');d.children[0].append(e)}$('rows').append(d);setTimeout(()=>d.children[1].style.width=s/top*100+'%',60)}
$('awards').textContent='';if(last){const best=(k,t)=>{const q=[...S.P].sort((a,b)=>b.stat[k]-a.stat[k])[0];if(q.stat[k]>0){const l=document.createElement('li');l.textContent=t(q.name,q.stat[k]);$('awards').append(l)}};best('ring',(n,k)=>`Årets ringmester: ${n}, største ring ${k<1.5?1:Math.round(k)} % av tunet`);best('gift',(n,k)=>`Årets gavegris: ${n}, ${k} ${k===1?'gave':'gaver'}`);best('crash',(n,k)=>`Årets bulk: ${n}, ${k} ${k===1?'krasj':'krasjer'}`);best('moose',(n,k)=>`Elgens favoritt: ${n}, truffet ${k} ${k===1?'gang':'ganger'}`)}
$('next').textContent=last?'Spill igjen':'Neste runde';show('end');S.lock=performance.now()+900}
function next(){if(performance.now()<S.lock)return;if(S.last===true)return begin();S.round++;setup(modes(),S.P);count3()}
function pause(){if(S.state==='play'||S.state==='count'){S.was=S.state;S.state='pause';down.clear();$('pause').hidden=false;$('resume').focus()}else if(S.state==='pause'){S.state=S.was;$('pause').hidden=true;document.activeElement?.blur()}}
const muteUI=()=>{for(const i of['mute','mute2'])$(i).textContent=cfg.mute?'Lyd av':'Lyd på';if(master)master.gain.value=cfg.mute?0:.5};
for(const i of['mute','mute2'])$(i).onclick=()=>{audio();cfg.mute=!cfg.mute;save();muteUI();$(i).blur()};
$('start').onclick=begin;$('next').onclick=next;$('home').onclick=$('quit').onclick=menu;$('pbtn').onclick=$('resume').onclick=pause;
$('lvl').onchange=e=>{cfg.lvl=+e.target.value;save()};$('team').onchange=e=>{cfg.team=e.target.value==='1';save();slots();seatUI();$('msg').hidden=true;setup(modes().map(m=>m===2?2:1));hostSent=''};$('rounds').onchange=e=>{cfg.rounds=+e.target.value;save()};
const codes=new Set(KEYS.flatMap(k=>k.slice(0,2)));
addEventListener('keydown',e=>{if(S.state==='pad')return;if(/INPUT|SELECT/.test(e.target.tagName)){if(e.key==='Enter'&&S.state==='menu'&&!e.repeat)begin();return}if(e.code==='Escape'){if(!$('help').hidden)show('menu');else pause();return}if(e.code==='KeyF'&&fsOk&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&S.state!=='play'&&S.state!=='count'){full();return}if(!$('help').hidden)return;if(S.state==='play'||S.state==='count'){if(codes.has(e.code)){down.add(e.code);const k=KEYS.findIndex(a=>a.includes(e.code));if(!pads[k])usedKeys[k]=true;e.preventDefault()}if(e.code==='Space')e.preventDefault()}else if((e.code==='Space'||e.code==='Enter')&&!e.repeat&&e.target.tagName!=='BUTTON'){e.preventDefault();if(S.state==='menu')begin();else if(S.state==='end')next()}});
addEventListener('keyup',e=>down.delete(e.code));addEventListener('blur',()=>{down.clear();if(S.state==='play'&&!pads.some(Boolean))pause()});document.addEventListener('visibilitychange',()=>{if(document.hidden&&S.state==='play')pause()});
$('cv').addEventListener('pointerdown',e=>{touch=e.clientX<innerWidth/2?-1:1});$('cv').addEventListener('pointermove',e=>{if(touch)touch=e.clientX<innerWidth/2?-1:1});for(const n of['pointerup','pointercancel'])addEventListener(n,()=>touch=0);

/* ---------- phones as controllers ----------
   One page is the big screen (role "host"), the others are pads. Everything travels as
   presence, i.e. absolute state per page: pads send {s: -1|0|1}, the host sends seats and status. */
let room=null,role='',hostT=0,hostSent='',roomErr=false;
const swaps={};let moveN=0;
const code=String(rnd(10,99)|0),seen={},newest={};
const NET=window.BroytNet;
const roomReady=()=>roomReady.p||=(async()=>{if(NET)return NET.host();try{return await window.claude?.use?.('room')||null}catch(e){return null}})();
const me=()=>room?.peers().find(p=>p.sameTab);
const clean=t=>String(t??'').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2060-\u2069]/g,'').trim().slice(0,12);
const NOROOM='Får ikke koblet til. Åpne spillet på claude.ai og logg inn, og prøv igjen.';
function joinInfo(){if(!NET)return;const u=new URL('mobil.html#'+room.code,location.href).href,q=qrcode(0,'M');q.addData(u);q.make();const n=q.getModuleCount();let d='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))d+=`M${x} ${y}h1v1h-1z`;for(const e of[$('qr'),$('qrm')]){e.setAttribute('viewBox',`-4 -4 ${n+8} ${n+8}`);e.firstElementChild.setAttribute('d',d)}$('qr').style.visibility='';$('scan').hidden=false;$('phaddr').hidden=false;$('phaddr').textContent=`Uten kamera: åpne ${u.split('#')[0].replace(/^https?:\/\//,'')} og skriv ${room.code}`}
async function openPhones(){audio();show('phones');startHost()}
let hosting=false;
async function startHost(){seatUI();if(role==='host'||hosting)return;hosting=true;try{await host_()}finally{hosting=false}}
async function host_(){$('phmsg').textContent='Kobler til …';const late=setTimeout(()=>{$('phmsg').textContent='Får ikke kontakt ennå, men prøver videre. På en jobb-PC er koblingen ofte sperret. Bruk en privat PC eller et nettbrett.'},12000);room=await roomReady();clearTimeout(late);if(!room){$('phmsg').textContent=NOROOM;return}role='host';joinInfo();const fail=()=>{roomErr=true;pads.fill(null);seatUI()};room.onPeers(c=>hostPeers(c.peers),fail);hostSent='';tell(1e12);seatUI()}
function hostPeers(all){const mine=me()?.peer;if(!mine)return;let changed=false;const cand=all.filter(p=>p.kind==='viewer'&&p.presence.role==='pad'&&p.presence.host===mine),idOf=p=>String(p.presence.id||p.peer).slice(0,40);
// a reloaded phone may be listed twice for a while: only its newest page counts
for(const p of cand)newest[idOf(p)]=Math.max(newest[idOf(p)]||0,+p.presence.t||0);const live=cand.filter(p=>(+p.presence.t||0)>=newest[idOf(p)]);
for(let i=0;i<4;i++){const d=pads[i];if(d&&!live.some(p=>p.peer===d.peer)){pads[i]=null;gone[i]=d.id;changed=true;const q=S.P.find(p=>p.i===i);if(q&&S.state!=='menu')q.bot=true}}
for(const p of live){const id=idOf(p);let i=pads.findIndex(d=>d?.peer===p.peer);
if(i<0){const running=S.state!=='menu',ok=k=>!pads[k]&&!chosen[k]&&(!running||S.P.some(q=>q.i===k&&(q.bot||cfg.modes[k]===0&&!usedKeys[k])));i=[0,1,2,3].find(k=>ok(k)&&gone[k]===id)??[0,1,2,3].find(k=>ok(k)&&!gone[k])??[0,1,2,3].find(ok)??-1;if(i<0)continue;pads[i]={peer:p.peer,id,s:0,moved:0};gone[i]=null;seen[p.peer]=+p.presence.go||0;swaps[p.peer]=+p.presence.sw||0;changed=true;const q=S.P.find(q=>q.i===i);if(q&&running)q.bot=false}
const d=pads[i],n=clean(p.presence.name)||DEF[i];if(d.name!==n){d.name=n;changed=true;const q=S.P.findIndex(q=>q.i===i);if(q>=0&&S.state!=='menu'){S.P[q].name=n;tagEl[q].textContent=n}}d.s=clamp(Math.sign(+p.presence.s||0),-1,1);
const sw=+p.presence.sw||0;if(sw>(swaps[p.peer]||0)){swaps[p.peer]=sw;if(cfg.team&&S.state==='menu'){swapTeam(i);changed=true}}
const go=+p.presence.go||0;if(go>(seen[p.peer]||0)){seen[p.peer]=go;if(S.state==='menu')begin();else if(S.state==='end')next();else if(S.state==='pause')pause()}}
if(changed){for(let i=0;i<4;i++)slotUI(i);seatUI();hostSent='';tell(1e12)}}
// move a phone to the other team: to a free place there, otherwise change places with someone
function swapTeam(i){const o=TEAM[1-teamOf(i)].is,free=o.find(k=>!pads[k]&&!chosen[k]&&modes()[k]===1),j=free??o.filter(k=>pads[k]).sort((a,b)=>pads[a].moved-pads[b].moved||a-b)[0];if(j===undefined)return;[pads[i],pads[j]]=[pads[j],pads[i]];for(const k of[i,j])if(pads[k]){pads[k].moved=++moveN;}}
function seatUI(){$('seats').textContent='';pads.forEach((d,i)=>{if(!d)return;const e=document.createElement('span');e.style.background=COL[i];e.textContent=(d.name||DEF[i])+(cfg.team?' · '+TEAM[teamOf(i)].name:'');$('seats').append(e)});const n=pads.filter(Boolean).length;if(roomErr)$('phmsg').textContent=NOROOM;else if(role==='host')$('phmsg').textContent=(NET?'':`Skjerm ${code}. `)+(n?`${n} av 4 er koblet til.`:'Venter på mobiler …')}
// tell the pads what is going on, only when something changed
function tell(now){if(role!=='host'||!room||roomErr||(now<1e12&&now-hostT<120))return;if(now<1e12)hostT=now;const fx=[0,1,2,3].map(i=>{const p=S.P.find(q=>q.i===i);return!p?'':S.state==='end'?(S.won?.includes(p)?'win':''):p.ice>0?'ice':p.stun>0?'stun':p.dizzy>0?'dizzy':p.ring>0?'ring':p.big>0?'big':p.fast>0?'fast':''}),m={role:'host',team:cfg.team,code,ok:performance.now()>=(S.lock||0),st:S.state,last:!!S.last,seats:pads.map(d=>d?.peer||''),fx},j=JSON.stringify(m);if(j===hostSent)return;hostSent=j;room.presence(m).catch(()=>{hostSent=''})}
const pad={host:'',go:0,sw:0,joined:false,l:0,r:0,s:0,fx:'',id:''};
try{pad.id=sessionStorage.getItem('broytPad')||'';if(!pad.id){pad.id=Math.random().toString(36).slice(2,12);sessionStorage.setItem('broytPad',pad.id)}}catch(e){pad.id=Math.random().toString(36).slice(2,12)}
function startPad(){if(role==='host')return;S.state='pad';$('cv').hidden=true;show('pad');role='pad';try{$('padnick').value=localStorage.getItem('broytNick')||''}catch(e){}padUI();roomReady().then(rm=>{room=rm;pad.none=!rm;if(rm&&!pad.on){pad.on=true;rm.onPeers(padUI,()=>{pad.none=true;padUI()});rm.onConnection(padUI)}padUI()})}
function padSend(){if(!room||!pad.joined)return;room.presence({role:'pad',id:pad.id,t:pad.t,name:pad.name,host:pad.host,s:pad.s,go:pad.go,sw:pad.sw}).catch(()=>{})}
function padUI(){if(role!=='pad')return;const hosts=room?room.peers().filter(p=>p.presence.role==='host'):[];$('padform').hidden=pad.joined;$('padmsg').hidden=!pad.joined&&!pad.none;let msg='',seat=-1,h=null;
if(pad.none)msg=NOROOM;else if(pad.joined){h=hosts.find(p=>p.peer===pad.host);if(!h){pad.host='';if(hosts.length===1){pad.host=hosts[0].peer;padSend();h=hosts[0]}}
if(!room)msg='Kobler til …';else if(!hosts.length)msg='Trykk «Mobiler som kontroller» på storskjermen.';else if(!h)msg='Velg skjerm';else{const P=h.presence,mine=me()?.peer;seat=Array.isArray(P.seats)?P.seats.indexOf(mine):-1;const fx=seat<0?'':P.fx?.[seat]||'';
msg=seat<0?'Venter på ledig nisse …':P.st==='menu'?(P.team===true?'Du er på '+TEAM[teamOf(seat)].name+'!':'Du er med!'):P.st==='count'?'Gjør deg klar!':P.st==='pause'?'Pause':P.st==='end'?(fx==='win'?(P.team===true?'Dere vant!':'Du vant!'):'Bedre lykke neste gang'):({ice:'Frosset!',stun:'Au!',dizzy:'Omvendt styring!',ring:'Ring! Alt inni er ditt',big:'Kjempeplog!',fast:'Reinsdyrfart!'})[fx]||'Kjør!';
if(fx!==pad.fx){pad.fx=fx;if(fx)try{navigator.vibrate?.(fx==='win'?[80,60,80,60,200]:fx==='stun'?160:60)}catch(e){}}
$('padgo').textContent=P.st==='menu'?'Start spillet':P.st==='pause'?'Fortsett':P.last?'Spill igjen':'Neste runde';$('padswap').hidden=seat<0||P.st!=='menu'||P.team!==true;$('padgo').hidden=seat<0||!/menu|end|pause/.test(P.st)||(P.st==='end'&&!P.ok)}}
if(seat<0)$('padgo').hidden=$('padswap').hidden=true;$('padmsg').textContent=msg;$('padkeys').hidden=seat<0;$('pad').style.setProperty('--pc',seat<0?'#4a1024':COL[seat]);$('padname').textContent=pad.joined?pad.name||'Brøytekrigen':'Brøytekrigen';
const pick=pad.joined&&!h&&hosts.length>1;$('padhosts').hidden=!pick;if(pick){$('padhosts').textContent='';for(const p of hosts){const b=document.createElement('button');b.type='button';b.textContent='Skjerm '+clean(p.presence.code);b.onclick=()=>{pad.host=p.peer;padSend();padUI()};$('padhosts').append(b)}}}
function padSteer(){const s=pad.r-pad.l;$('padL').classList.toggle('on',!!pad.l);$('padR').classList.toggle('on',!!pad.r);if(s!==pad.s){pad.s=s;padSend()}}
for(const[id,k]of[['padL','l'],['padR','r']]){const b=$(id);b.onpointerdown=e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(x){}pad[k]=1;padSteer()};for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,()=>{pad[k]=0;padSteer()});b.oncontextmenu=e=>e.preventDefault()}
const padKey=(e,v)=>{if(S.state!=='pad'||!pad.joined)return;const k=/^(ArrowLeft|KeyA)$/.test(e.code)?'l':/^(ArrowRight|KeyD)$/.test(e.code)?'r':'';if(k){pad[k]=v;padSteer();e.preventDefault()}};addEventListener('keydown',e=>padKey(e,1));addEventListener('keyup',e=>padKey(e,0));
const letGo=()=>{if(S.state==='pad'){pad.l=pad.r=0;padSteer()}};addEventListener('blur',letGo);document.addEventListener('visibilitychange',letGo);
$('padform').onsubmit=e=>{e.preventDefault();pad.name=clean($('padnick').value);try{localStorage.setItem('broytNick',pad.name)}catch(x){}pad.t=Date.now();pad.joined=true;document.activeElement?.blur();try{navigator.wakeLock?.request('screen').catch(()=>{})}catch(x){}padUI();padSend()};
$('padgo').onclick=()=>{pad.go++;padSend()};
$('padswap').onclick=()=>{pad.sw++;padSend()};
$('padquit').onclick=()=>{if(room)room.presence({role:null,host:null,s:0}).catch(()=>{});pad.joined=false;pad.host='';role='';$('cv').hidden=false;menu()};
$('helpbtn').onclick=()=>{show('help');$('helpback').focus({preventScroll:true});document.querySelector('#help .dock').scrollTop=0};for(const e of document.querySelectorAll('#help dt'))e.prepend(giftIcon(e.dataset.g));$('helpback').onclick=()=>show('menu');
const fsEl=()=>document.fullscreenElement||document.webkitFullscreenElement,fsOk=document.fullscreenEnabled||document.webkitFullscreenEnabled;let fsMine=false;
async function full(){fsMine=true;try{if(fsEl())await(document.exitFullscreen||document.webkitExitFullscreen).call(document);else{const e=document.documentElement;await(e.requestFullscreen||e.webkitRequestFullscreen).call(e)}}catch(e){fsMine=false;const t='Nettleseren tillot ikke fullskjerm. Prøv F11.';if(S.state==='menu'){$('msg').hidden=false;$('msg').textContent=t}else shout(t,2.5,1)}}
function fsUI(){const on=!!fsEl();$('full').textContent=$('full2').textContent=on?'Avslutt fullskjerm':'Fullskjerm';if(!on&&!fsMine&&S.state==='play')pause();fsMine=false}
for(const i of['full','full2']){$(i).hidden=!fsOk;$(i).onclick=()=>{full();$(i).blur()}}for(const n of['fullscreenchange','webkitfullscreenchange'])document.addEventListener(n,fsUI);
$('phbtn').onclick=NET?openPhones:()=>show('phones');$('phback').onclick=()=>show('menu');$('phgo').onclick=begin;$('bepad').onclick=()=>{if(NET)location.href='mobil.html';else startPad()};if(NET){$('phsteps').innerHTML='<li>Skann koden med mobilkameraet.</li><li>Skriv navnet ditt og trykk «Bli med».</li>';$('phfree').hidden=false;$('qr').style.visibility='hidden'}
// inside Claude phones would need an account, so this edition only points to the open one
else{$('qr').style.display=$('phsteps').style.display=$('phgo').style.display='none';$('phones').querySelector('.dock').style.display='block';$('phweb').hidden=false}$('bepad').hidden=!touchy||!NET;

/* ---------- camera and render ---------- */
const cPos=new T.Vector3(0,20,40),cAt=new T.Vector3(),wPos=new T.Vector3(),wAt=new T.Vector3(),fitP=new T.Vector3(),fitA=new T.Vector3(0,0,.5);
function size(){R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();const tall=cam.aspect<1,dir=(tall?new T.Vector3(.4,.92,0):new T.Vector3(0,.86,.55)).normalize(),topY=1-220/innerHeight;let done=false,d=24;
for(;d<170&&!done;d++)for(let q=-6;q<=6&&!done;q++){fitA.set(tall?q:0,0,tall?0:q);cam.position.copy(dir).multiplyScalar(d).add(fitA);cam.lookAt(fitA);cam.updateMatrixWorld();done=[[-1,-1],[1,-1],[-1,1],[1,1]].every(([a,b])=>{v3.set(a*(W/2+.8),1,b*(H/2+.8)).project(cam);return Math.abs(v3.x)<.985&&v3.y<topY&&v3.y>-.96});if(done)fitP.copy(cam.position)}
if(!done)fitP.copy(cam.position);sc.fog.near=Math.max(75,d+30);sc.fog.far=sc.fog.near+140}
addEventListener('resize',()=>{pixels();size()});
/* graphics levels: 0 fine, 1 medium, 2 light, 3 lightest. "auto" steps down when the picture is slow and remembers it */
const lights=[];sc.traverse(o=>{if(o.isPointLight)lights.push(o)});
const blobs=[];{const m=new T.MeshBasicMaterial({map:soft,color:0x1a2350,transparent:true,opacity:.6,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4});const blob=(p,x,z,d)=>{const b=new T.Mesh(new T.PlaneGeometry(d,d),m);b.rotation.x=-Math.PI/2;b.position.set(x,.46,z);b.renderOrder=1;p.add(b);blobs.push(b)};OBS.forEach(o=>blob(sc,o.x+.5,o.z-.2,o.r*4));for(const q of models)blob(q.g,0,0,4.6);blob(moose,0,0,5)}
// painted pools of window light in front of the cabins, for the levels without real lamps
const pools=[];{const m=new T.MeshBasicMaterial({map:soft,color:0xff7a20,transparent:true,opacity:.42,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-4});for(const L of lights){const w=L.getWorldPosition(new T.Vector3());if(w.y>5)continue;const b=new T.Mesh(new T.PlaneGeometry(17,17),m);b.rotation.x=-Math.PI/2;b.position.set(w.x,.46,w.z);sc.add(b);pools.push(b)}}
const fineYard=yard.geometry;let lightYard,gfx={mode:'auto',lvl:-1,sun:0},pr=1;
try{const[a,b,c]=(localStorage.getItem('broytGfx2')||'').split(':');if(/^[0-2]$/.test(c))gfx.sun=+c;if(/^(auto|[012])$/.test(a))gfx.mode=a;if(/^[0-3]$/.test(b))gfx.lvl=+b}catch(e){}
if(gfx.lvl<0){let n='';try{const g=R.getContext(),x=g.getExtension('WEBGL_debug_renderer_info');n=String(g.getParameter(x?x.UNMASKED_RENDERER_WEBGL:g.RENDERER))}catch(e){}gfx.lvl=/swiftshader|llvmpipe|basic render/i.test(n)?3:/intel(?!.*arc)|mali|adreno|powervr/i.test(n)?1:0}
const level=()=>gfx.mode==='auto'?gfx.lvl:+gfx.mode;
function pixels(){pr=Math.min(devicePixelRatio||1,2,Math.sqrt([3.7e6,2.1e6,1.6e6,.95e6][level()]/(innerWidth*innerHeight)));R.setPixelRatio(pr)}
function quality(){const l=level(),low=l>1;try{localStorage.setItem('broytGfx2',gfx.mode+':'+gfx.lvl+':'+gfx.sun)}catch(e){}
hemi.intensity=l?1.25:.95;R.toneMappingExposure=[1.22,1.55,1.95][gfx.sun];sun.castShadow=!low;R.shadowMap.type=l?T.PCFShadowMap:T.PCFSoftShadowMap;const q=l?1024:2048;if(sun.shadow.mapSize.x!==q){sun.shadow.mapSize.set(q,q);sun.shadow.map?.dispose();sun.shadow.map=null}
for(const L of lights)L.visible=!l;for(const b of blobs)b.visible=low;for(const b of pools)b.visible=l>0;if(low&&!lightYard){lightYard=new T.PlaneGeometry(W,H,W*2,H*2);lightYard.rotateX(-Math.PI/2)}yard.geometry=low?lightYard:fineYard;
if(l)yard.material.defines.LETT='';else delete yard.material.defines.LETT;sc.traverse(o=>{if(o.material)o.material.needsUpdate=true});pixels();size();frames=slow=total=0;skip=12}
let frames=0,slow=0,total=0,skip=30,bads=0;const calmAt=performance.now()+3000;
function measure(raw){if(gfx.mode!=='auto'||raw>.5||document.hidden||performance.now()<calmAt)return;if(skip>0){skip--;return}frames++;total+=raw;if(raw>.021)slow++;if(total<1.5||frames<12)return;const bad=slow>frames*.45,step=total/frames>.036?2:1;frames=slow=total=0;bads=bad?bads+1:0;if(bads>1&&gfx.lvl<3){bads=0;gfx.lvl=Math.min(gfx.lvl<2?2:3,gfx.lvl+step);quality()}}
$('sun').value=gfx.sun;$('sun').onchange=e=>{gfx.sun=+e.target.value;quality()};$('gfx').value=gfx.mode;$('gfx').onchange=e=>{gfx.mode=e.target.value;if(gfx.mode==='auto')gfx.lvl=0;quality()};
quality();
function view(dt){const t=S.clock;if(S.state==='menu'){const a=calm?0:Math.sin(t*.07)*.3;wPos.set(Math.sin(a)*46,13,Math.cos(a)*41);wAt.set(0,innerHeight<innerWidth?-1.5:1,0)}
else if(S.state==='end'&&S.champ){const p=S.champ,a=t*(calm?0:.35);wPos.set(p.x+Math.cos(a)*14,7,p.z+Math.sin(a)*14);wAt.set(p.x,-1.6,p.z)}else{wPos.copy(fitP);wAt.copy(fitA)}
const k=1-Math.exp(-dt*(S.state==='play'?5:2.6));cPos.lerp(wPos,k);cAt.lerp(wAt,k);cam.position.copy(cPos);if(S.shake>0){S.shake-=dt;if(!calm){cam.position.x+=rnd(-1,1)*S.shake*.6;cam.position.y+=rnd(-1,1)*S.shake*.6}}cam.lookAt(cAt)}
function draw(dt){const t=S.clock;let lead=null;if(!cfg.team&&S.state==='play'&&S.t>=10)for(const p of S.P)if(share(p)>3&&(!lead||share(p)>share(lead)))lead=p;
for(const p of S.P){const m=models[p.i],party=S.state==='end'&&S.won?.includes(p);m.g.position.set(p.x,party?Math.abs(Math.sin(t*6))*.7:0,p.z);m.g.rotation.y=-(p.a+(p.spin||0));const s=p.big>0?1.35:1;m.g.scale.setScalar(m.g.scale.x+(s-m.g.scale.x)*Math.min(1,dt*9));m.bl.scale.z+=((p.big>0?1.45:1)-m.bl.scale.z)*Math.min(1,dt*9);m.body.rotation.x=p.steer*.13;m.body.position.y=p.v>1?Math.sin(t*34+p.i)*.025:0;m.body.userData.gn.userData.hat.rotation.z=.12+Math.sin(t*9+p.i)*.12;for(const w of m.wh)w.rotation.z-=p.v*dt*2;m.ice.visible=p.ice>0;m.st.visible=p.stun>0||p.dizzy>0;m.st.rotation.y=t*7;m.crown.visible=p===lead||party;m.crown.rotation.y=t*2;
if(p.fast>0&&S.state!=='pause')spark(p.x,.8,p.z,rnd(-1,1),rnd(1,2),rnd(-1,1),'#ffd45e',.6);if(party&&Math.random()<.35)burst(p.x+rnd(-5,5),rnd(3,6),p.z+rnd(-5,5),6,['#ffd45e','#ff5a4e','#57e08a','#64b4ff'],4)}
moose.visible=!!S.moose;if(S.moose){moose.position.set(S.moose.x,Math.abs(Math.sin(t*11))*.35,S.moose.z);moose.rotation.y=-Math.atan2(S.moose.vz,S.moose.vx);moose.userData.legs.forEach((l,i)=>l.rotation.z=Math.sin(t*22+(i%3?Math.PI:0))*.75)}
sleigh.visible=!!S.sleigh;if(S.sleigh){sleigh.position.set(S.sleigh.x,8.5+Math.sin(t*3)*.6,-3);sleigh.rotation.z=Math.sin(t*3)*.06;spark(S.sleigh.x-3,9,-3+rnd(-1,1),-3,rnd(-1,1),rnd(-1,1),'#ffd45e',1.1)}
star.rotation.y=t*.8;bulbs.forEach((b,i)=>b.emissiveIntensity=calm?1.6:1.3+Math.sin(t*3+i*1.6)*.7);sky.material.uniforms.t.value=t;snowU.uT.value=calm?1:t;for(let i=0;i<4;i++){const p=S.P.find(p=>p.i===i),v=snowU.uP.value[i];if(!p||p.ice>0)v.set(0,0,0,0);else{const a=p.a+(p.spin||0);v.set(p.x,p.z,Math.cos(a),Math.sin(a))}}
for(const q of smoke){if(!calm)q.u=(q.u+dt*.11)%1;q.h.position.set(q.x+q.u*3,8.6+q.u*7,q.z);q.h.scale.setScalar(1.6+q.u*4.5);q.h.material.opacity=Math.sin(q.u*Math.PI)*.38}
for(let i=0;i<PN;i++){const l=pv[i*4+3];if(l<=0)continue;pv[i*4+3]=l-dt;if(l-dt<=0){pp[i*3+1]=-99;continue}pv[i*4+1]-=11*dt;for(let k=0;k<3;k++)pp[i*3+k]+=pv[i*4+k]*dt;if(pp[i*3+1]<.05){pp[i*3+1]=.05;pv[i*4+1]=0}}pgeo.attributes.position.needsUpdate=pgeo.attributes.color.needsUpdate=true;
for(let i=0;i<FN;i++){fp[i*3+1]-=dt*(2+i%5*.4);fp[i*3]+=Math.sin(t+i)*dt*.7;if(fp[i*3+1]<0)fp[i*3+1]=32}fgeo.attributes.position.needsUpdate=true;view(dt);if(S.state!=='menu'&&S.state!=='end')hud(dt);R.render(sc,cam)}
let prev=0,acc=0;
function loop(now){requestAnimationFrame(loop);const raw=(now-prev)/1000;prev=now;if(S.state==='pad')return;const dt=clamp(raw,0,.05);tell(now);playMusic();if(FEST&&parent.NB_FEST)for(const p of S.P){pads[p.i]=FEST.pad(p.i);p.bot=FEST.bot(p.i)}
measure(raw);
if(S.state==='pause'){R.render(sc,cam);return}
if(S.state==='count'){const b=Math.ceil(S.count-.6);S.count-=dt;const n=Math.ceil(S.count-.6);if(b!==S.last&&b>0){S.last=b;shout(String(b),.9);sfx('tick')}if(n<=0){S.state='play';S.last=false;shout('Kjør!',.8);sfx('go')}}
acc=Math.min(acc+dt,.1);while(acc>=1/60){sim(1/60);acc-=1/60}draw(dt)}
function boot(d){if(FEST){for(let i=0;i<4;i++){pads[i]=FEST.pad(i);chosen[i]=!pads[i]&&cfg.modes[i]===0}window.brøyt.pause=pause;$('quit').textContent='Avslutt spillet';$('quit').onclick=FEST.quit;$('full2').hidden=true;slots();muteUI();begin();requestAnimationFrame(t=>{prev=t;loop(t)});return}
if(okCfg(d?.cfg))cfg={...cfg,...d.cfg};$('lvl').value=cfg.lvl;$('rounds').value=cfg.rounds;$('team').value=cfg.team?'1':'0';slots();muteUI();menu();// the code is on the start screen from the first moment; phones themselves never host
if(NET){if(!touchy)startHost()}else if(location.hash==='#mobil')startPad();
// a phone opened while a big screen is waiting goes straight to the controller
else if(touchy)roomReady().then(rm=>{if(!rm)return;room=rm;rm.onPeers(c=>{if(role||S.state!=='menu'||$('menu').hidden)return;if(c.peers.some(p=>!p.sameTab&&p.presence.role==='host'))startPad()},()=>{})});requestAnimationFrame(t=>{prev=t;loop(t)})}
window.brøyt={S,sim,cfg,count};
const hot=window.claude?.hot;hot?.ready?hot.ready(boot):boot(hot?.data);
}
