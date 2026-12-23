/* Nissebråk: sound, scene and models shared by all minigames */
window.NB=(()=>{
const T=THREE,TAU=Math.PI*2,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t;
const pick=a=>a[Math.random()*a.length|0],calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const COL=['#e0312f','#159447','#2b6fe8','#e39a08'],hex=c=>parseInt(c.slice(1),16);

/* ---------- sound ---------- */
let ac,master,music,noiseBuf,mute=false;
function audio(){if(ac){ac.resume?.();return}try{ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=mute?0:.5;master.connect(ac.destination);music=ac.createGain();music.gain.value=.36;music.connect(master);noiseBuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch(e){ac=null}}
function setMute(m){mute=m;if(master)master.gain.value=m?0:.5}
function tone(f,t,len,type='sine',vol=.3,to,out=master){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(out);o.start(t);o.stop(t+len+.02)}
function hiss(t,len,vol,freq,type='highpass',out=master){const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noiseBuf;f.type=type;f.frequency.value=freq;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);s.connect(f).connect(g).connect(out);s.start(t,Math.random()*.4,len+.02)}
const run=(l,t,d,len,ty,v)=>l.forEach((f,i)=>tone(f,t+i*d,len,ty,v));
const FX={
 tick:t=>tone(880,t,.12,'square',.14),go:t=>tone(1320,t,.5,'square',.16),
 join:t=>run([523,784],t,.09,.25,'triangle',.3),ready:t=>tone(988,t,.18,'triangle',.3),
 good:t=>run([659,988],t,.06,.22,'triangle',.3),perfect:t=>run([784,1047,1568],t,.05,.3,'triangle',.3),
 bad:t=>{tone(190,t,.3,'sawtooth',.2,90)},thud:t=>{tone(150,t,.16,'sine',.5,55);hiss(t,.08,.2,900,'lowpass')},
 crash:t=>{for(let i=0;i<6;i++){tone(rnd(90,190),t+i*.07,.16,'square',.14,50);hiss(t+i*.07,.12,.3,1400,'lowpass')}},
 snore:t=>{hiss(t,.9,.1,380,'lowpass');tone(72,t,.9,'sawtooth',.05,58)},hm:t=>{tone(150,t,.16,'sawtooth',.2,190);tone(190,t+.16,.22,'sawtooth',.2,240)},
 wake:t=>{tone(294,t,.5,'sawtooth',.26,392);tone(440,t,.5,'square',.14,587);hiss(t,.25,.3,2500)},
 step:t=>hiss(t,.05,.07,1500,'lowpass'),caught:t=>tone(700,t,.7,'triangle',.4,110),
 whoosh:t=>hiss(t,.3,.2,900,'bandpass'),pop:t=>tone(420,t,.12,'sine',.4,900),splat:t=>{hiss(t,.18,.4,1800,'lowpass');tone(220,t,.14,'sine',.3,80)},
 fall:t=>{tone(900,t,.9,'triangle',.35,120);hiss(t+.85,.4,.5,1000,'lowpass')},
 win:t=>run([523,659,784,1047,784,1047,1319],t,.11,.5,'triangle',.34),end:t=>run([784,988,1175,1568],t,.12,.6,'triangle',.35),
 drum:t=>{for(let i=0;i<22;i++)hiss(t+i*.07,.06,.06+i*.012,500,'lowpass')}};
// without a click on this computer the browser keeps sound off. Then queue nothing, or it would all play at once later
const sfx=n=>{if(ac?.state==='running'&&!mute)FX[n]?.(ac.currentTime)};
/* tunes, all out of copyright: Jingle Bells (Pierpont 1857), Deck the Halls (trad.), In the Hall of the Mountain King (Grieg 1875).
   [semitones from the root, eighths] */
const JB=[[4,2],[4,2],[4,4],[4,2],[4,2],[4,4],[4,2],[7,2],[0,3],[2,1],[4,8],[5,2],[5,2],[5,3],[5,1],[5,2],[4,2],[4,2],[4,1],[4,1]],DH=[[7,3],[5,1],[4,2],[2,2],[0,2],[2,2],[4,2],[0,2],[2,1],[4,1],[5,1],[2,1],[4,3],[2,1],[0,2],[-1,2],[0,4]];
const MK=[[0,1],[2,1],[3,1],[5,1],[7,1],[3,1],[7,2],[6,1],[2,1],[6,2],[5,1],[1,1],[5,2],[0,1],[2,1],[3,1],[5,1],[7,1],[3,1],[7,1],[12,1],[10,1],[7,1],[3,1],[7,1],[10,4]];
const TUNES={jul:{root:523.25,bass:[0,0,0,0,5,0,2,7,0,0,0,0,5,0,7,0],n:[...JB,[4,2],[2,2],[2,2],[4,2],[2,4],[7,4],...JB,[7,2],[7,2],[5,2],[2,2],[0,8]]},
 pynt:{root:587.33,bass:[0,0,7,0,0,0,7,0,7,0,0,7,0,0,5,0],n:[...DH,...DH,[2,3],[4,1],[5,2],[2,2],[4,3],[5,1],[7,2],[2,2],[4,1],[6,1],[7,2],[9,1],[11,1],[12,2],[11,2],[9,2],[7,4],[7,3],[5,1],[4,2],[2,2],[0,2],[2,2],[4,2],[0,2],[9,1],[9,1],[9,1],[9,1],[7,3],[5,1],[4,2],[2,2],[0,4]]},
 snik:{root:246.94,soft:true,bass:[0,0,0,0,0,0,0,0],n:[...MK,...MK]}};
for(const k in TUNES)Object.assign(TUNES[k],{e:k==='snik'?.2:.15,beat:4,cl:8,up:0,h:k==='snik'?0:2});
/* Old songs, all melodies out of copyright. Written as notes with a length after the dash (no length = 1), r = rest.
   e = seconds per unit, beat and cl = units per beat and per chord, up = units before the first bar, h = units between the bells */
const SONGS={
 laaven:{e:.19,beat:2,cl:4,up:1,h:2,ch:'D D D D A A D D D D D D A A D D G C G E A D G G G C G E A D G G',n:'A3 D4 C#4 D4 E4 F#4 E4 F#4 G4 B4-2 A4-2 A4-3 F#4 A4-2 G4-2 G4-3 E4 G4-2 F#4-2 F#4-2 r A3 D4 C#4 D4 E4 F#4 E4 F#4 G4 B4-2 A4-2 A4-3 F#4 A4-2 G4-2 G4 C#4 C#4 C#4 D4-2 F#4-2 D4-2 D4-2 B4 A4 G4 F#4 A4 G4 F#4 E4 D4-4 B3-2 D4 D4 C4-4 A3-2 E4 E4 D4-4 B3-2 D4-2 B4 A4 G4 F#4 A4 G4 F#4 E4 D4-4 B3-2 D4 D4 E4-2 A4-2 G4 F#4 E4 F#4 G4-2 r-5'},
 busk:{e:.13,beat:4,cl:8,up:0,h:2,ch:'G G D G G G D G',n:'D5-2 D5 E5 D5-2 D5 E5 D5-2 D5 C5 B4-4 C5-2 C5 B4 A4-4 D5-2 D5 C5 B4-4 D5-2 D5 E5 D5-2 D5 E5 D5-2 D5 C5 B4-4 C5-2 A4-2 D5-2 F#4-2 A4-4 G4-4'},
 igjen:{e:.125,beat:4,cl:12,up:0,h:2,ch:'A A A A D A E A',n:'A4-2 A4 G#4 A4-2 E4-2 C#4-2 E4-2 A4-2 A4 G#4 A4-2 E4-2 C#4-2 E4-2 A4-3 G#4 A4-2 B4-2 C#5-2 D5-2 E5-4 E5-8 D5-2 D5 D5 F#5-2 D5-2 D5-2 D5-2 C#5-2 C#5 C#5 E5-2 C#5-2 C#5-2 C#5-2 B4-3 B4 D5-2 B4-2 A4-2 G#4-2 B4-4 A4-8'},
 ojul:{e:.125,beat:4,cl:8,up:2,h:4,ch:'C C F C C C G C C C F C C C G C G C G C G C C C G G G C G C',n:(a=>`${a} ${a} C5-2 B4-2 B4 C5 D5-2 B4-2 G4-4 C5-4 B4-2 C5-2 D5-2 B4-2 G4-4 C5-4 B4-4 A4-4 G4-4 F4-4 E4-4 D4-4 C4-4 E4-4 D4-2 E4-2 F4-2 A4-2 G4-4 F4-2 B3-2 D4-8 C4-4 E4-4 D4-4 D4-4 C4-6`)('C4-2 G4-4 G4-2 G4-2 E4-4 C4-2 C4-2 A4-4 A4-2 A4-2 G4-6 G4-2 C5-4 G4-2 F4-2 E4-4 G4-2 E4-2 D4-8 C4-6')},
 gronne:{e:.12,beat:6,cl:6,up:2,h:2,ch:'D# D# A# D# D# D# A# A# D# D# F F F A# F A# G# G# A# D# G# A# D# D#',n:'A#4-2 G4-4 D#4-2 G4-3 F4 D#4-2 F4-4 C5-2 A#4-4 A#4-2 G4-4 D#4-2 G4-3 F4 D#4-2 F4-4 C5-2 C5-2 A#4-2 G#4-2 G4-4 A#4-2 D#5-2 D5-2 A#4-2 C5-4 A4-2 F4-4 A#4-2 C5-4 D5-2 C5-2 A#4-2 A#4-2 C5-2 F5-2 D5-2 C5-2 A#4-2 A#4-2 D#5-4 D5-2 C5-3 A#4 G#4-2 D5-4 C5-2 A#4-3 G#4 G4-2 C5-6 D5-6 D#5-10'},
 glad:{e:.13,beat:6,cl:6,up:2,h:2,ch:'G G D D D D G G G G D A G D G G',n:'D4-2 G4-4 G4-2 B4-3 A4 G4-2 F#4-4 G4-2 A4-4 D4-2 A4-4 B4-2 C5-3 B4 A4-2 B4-10 D4-2 G4-4 G4-2 B4-3 A4 G4-2 F#4-4 E4-2 C5-4 A4-2 G4-4 G4-2 F#4-3 E4 F#4-2 G4-10'},
 lys:{e:.25,beat:2,cl:4,up:0,h:0,ch:'G G G C C A D D G G G C D D G G',n:'D4-2 B4-2 B4-2 A4-2 A4-2 G4-2 E4-2 D4-2 r D4 E4-2 E4-2 A4-2 F#4-2 D4-6 D4-2 D5-2 D5-2 C5-2 C5-2 B4-2 G4-2 E4-2 r E4 F#4-2 F#4-2 A4-2 A4-2 G4-6'},
 barn:{e:.22,beat:2,cl:4,up:2,h:2,ch:'G G G G G D G G G D D C C G G G C D G G',n:'D4-2 G4-2 D4-2 G4-2 A4-2 B4 C5 B4 A4 G4-4 D5-4 C5-4 B4-6 C5-2 B4-2 A4-2 G4-2 F#4-2 A4-2 G4-2 E4-6 D4-2 G4-2 A4-2 B4-6 B4-2 G4-4 F#4-4 G4-6'},
 glade:{e:.17,beat:6,cl:6,up:0,h:0,ch:'C C C C G G C C F F C C F F C C G G C C C G C C',n:'G4-3 A4 G4-2 E4-6 G4-3 A4 G4-2 E4-6 D5-4 D5-2 B4-6 C5-4 C5-2 G4-6 A4-4 A4-2 C5-3 B4 A4-2 G4-3 A4 G4-2 E4-6 A4-4 A4-2 C5-3 B4 A4-2 G4-3 A4 G4-2 E4-6 D5-4 D5-2 F5-3 D5 B4-2 C5-6 E5-6 C5-2 G4-2 E4-2 G4-3 F4 D4-2 C4-12'},
 deilig:{e:.29,beat:2,cl:4,up:0,h:0,ch:'E E B E E E B E E A E A B E B B E E E A B B B E E E E B E E',n:'E4-4 E4-2 E4-2 F#4-2 D#4-2 E4-4 G#4-3 G#4 G#4-2 G#4-2 A4-2 F#4-2 G#4-4 B4-4 E5-2 C#5-2 B4-4 A4-2 G#4-2 A4-4 G#4-4 F#4-8 B4-4 C#5-2 B4-2 B4-2 G#4-2 A4-4 A4-4 B4-2 A4-2 A4-2 F#4-2 G#4-2 G#4-2 G#4-2 G#4-2 B4-3 A4 G#4-4 F#4-4 E4-8'}};
const PC='C C# D D# E F F# G G# A A# B'.split(' '),TITLE={laaven:'På låven sitter nissen',busk:'Så går vi rundt om en enebærbusk',igjen:'Nå er det jul igjen',ojul:'O jul med din glede',gronne:'Du grønne, glitrende tre',glad:'Jeg er så glad hver julekveld',lys:'Nå tennes tusen julelys',barn:'Et barn er født i Betlehem',glade:'Glade jul',deilig:'Deilig er jorden',jul:'Jingle Bells',pynt:'Deck the Halls'};
for(const k in SONGS){const u=TUNES[k]=SONGS[k];u.root=261.63;u.n=u.n.split(' ').map(w=>{const[t,l]=w.split('-');return[t==='r'?null:PC.indexOf(t.slice(0,-1))+12*(t.slice(-1)-4),+l||1]});u.bass=u.ch.split(' ').map(c=>{const p=PC.indexOf(c);return p>7?p-12:p});u.low=true}
for(const k in TUNES){const u=TUNES[k];u.at=[];let p=0;for(const[n,l]of u.n){if(n!==null)u.at[p]=[n,l];p+=l}u.len=p}
/* 'mix' goes through the lively songs in a new order every time, short ones twice. Everything else repeats */
let tune=null,step=0,nextT=0,mix=null,rep=0;
const LIVELY=['jul','pynt','laaven','busk','igjen','ojul','gronne','glad','barn','lys'];let queue=[];
const nextSong=()=>{if(!queue.length){queue=LIVELY.map(k=>[Math.random(),k]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]);if(queue[0]===mix)queue.push(queue.shift())}mix=queue.shift();tune=TUNES[mix];step=nextT=0;rep=tune.len*tune.e<15?2:1};
const setTune=n=>{if(n==='mix'){if(!mix)nextSong();return}mix=null;if(TUNES[n]!==tune){tune=TUNES[n]||null;step=0;nextT=0}};
function playMusic(speed=1){if(ac?.state!=='running'||mute||!tune||document.hidden)return;const now=ac.currentTime;if(nextT<now)nextT=now+.05;
 while(nextT<now+.15){const u=tune,e=u.e/speed,s=step%u.len,n=u.at[s],soft=u.soft;if(n!==undefined){const f=u.root*2**(n[0]/12)*(u.low?2:1),l=Math.max(.45,Math.min(1.6,n[1]*e*1.3));if(soft){tone(f,nextT,.16,'triangle',.7,0,music);tone(f*2,nextT,.1,'square',.06,0,music)}else{tone(f,nextT,l,'triangle',.5,0,music);tone(f*2,nextT,l*1.3,'sine',.2,0,music);tone(f*3.01,nextT,.2,'sine',.08,0,music)}}
 {const q=(s-u.up+u.len)%u.len;if(u.h&&q%u.h===0)hiss(nextT,.05,q%u.beat?.12:.28,8000,'highpass',music);if(q%u.beat===0){const b=u.root/(soft||u.low?2:4)*2**((u.bass[Math.floor(q/u.cl)%u.bass.length])/12);tone(q%u.cl?b*1.5:b,nextT,.26,'triangle',.45,0,music)}}
 step++;nextT+=e;if(mix&&step>=u.len*rep){nextT+=e*2;nextSongKeep()}}}
const nextSongKeep=()=>{const t=nextT;nextSong();nextT=t};

/* ---------- renderer ---------- */
const cv=document.getElementById('cv'),R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
R.shadowMap.enabled=true;R.toneMapping=T.ACESFilmicToneMapping;
{const k='shadowmap_pars_fragment',c=T.ShaderChunk[k],a=c.indexOf('#if defined( SHADOWMAP_TYPE_PCF )'),b=c.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )');if(a>0&&b>a)T.ShaderChunk[k]=c.slice(0,a)+`#if defined( SHADOWMAP_TYPE_PCF )
vec2 ts=vec2(1.)/shadowMapSize;shadow=(texture2DCompare(shadowMap,shadowCoord.xy+vec2(-.25,.75)*ts,shadowCoord.z)+texture2DCompare(shadowMap,shadowCoord.xy+vec2(.75,.25)*ts,shadowCoord.z)+texture2DCompare(shadowMap,shadowCoord.xy+vec2(.25,-.75)*ts,shadowCoord.z)+texture2DCompare(shadowMap,shadowCoord.xy+vec2(-.75,-.25)*ts,shadowCoord.z))*.25;
`+c.slice(b)}
const sc=new T.Scene(),cam=new T.PerspectiveCamera(42,1,.5,700);sc.fog=new T.Fog(0x35437c,45,190);
const hemi=new T.HemisphereLight(0xb4c4ff,0x8a76a8,1.25),sun=new T.DirectionalLight(0xffe6c8,1.7);sc.add(hemi,sun,sun.target);sun.position.set(-16,26,18);
Object.assign(sun.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:1,far:90});sun.shadow.bias=-.0006;sun.shadow.normalBias=.04;

const mat=(c,o)=>new T.MeshStandardMaterial({color:c,roughness:.75,...o}),glow=(c,k=1.6)=>new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:k});
const M={snow:mat(0xf4f8ff,{roughness:.9}),wood:mat(0x7a4a2c),plank:mat(0x9a6238),dark:mat(0x23222c),skin:mat(0xf3b893),nose:mat(0xe98a74),white:mat(0xffffff),pine:mat(0x25785a,{emissive:0x1d5a44,emissiveIntensity:.25}),warm:glow(0xffb648,2.4),gold:mat(0xffc62e,{metalness:.35,roughness:.35,emissive:0xffa800,emissiveIntensity:.3}),grey:mat(0x8b8f9c),brick:mat(0x9c4a3a),coal:mat(0x17161c,{roughness:.5}),red:mat(0xb3202c)};
const add=(p,g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;p.add(o);return o};
const sph=(r,w=16)=>new T.SphereGeometry(r,w,w*.7|0),cyl=(a,b,h,n=14)=>new T.CylinderGeometry(a,b,h,n),box=(x,y,z)=>new T.BoxGeometry(x,y,z),cone=(r,h,n=14)=>new T.ConeGeometry(r,h,n);
function rbox(w,h,d,r=.12){const s=new T.Shape(),x=w/2-r,y=h/2-r;s.moveTo(-x,-y);s.lineTo(x,-y);s.lineTo(x,y);s.lineTo(-x,y);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:d-2*r,bevelThickness:r,bevelSize:r,bevelSegments:2});g.translate(0,0,-(d-2*r)/2);return g}
const group=(p,x=0,y=0,z=0,s=1)=>{const g=new T.Group();g.position.set(x,y,z);g.scale.setScalar(s);p.add(g);return g};
// draw what never moves on its own in one piece per material
function weld(root,stop=[]){root.updateMatrixWorld(true);const inv=new T.Matrix4().copy(root.matrixWorld).invert(),by=new Map();
(function walk(o){for(const c of o.children){if(stop.includes(c))continue;walk(c);if(c.isMesh&&!c.isInstancedMesh&&!c.material.transparent&&!c.material.map){const k=c.material.uuid+c.castShadow;by.has(k)?by.get(k).push(c):by.set(k,[c])}}})(root);
for(const l of by.values()){if(l.length<2)continue;const gs=l.map(o=>{const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();return g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld))}),out=new T.BufferGeometry();
for(const n of['position','normal']){const a=new Float32Array(gs.reduce((t,g)=>t+g.attributes[n].array.length,0));let at=0;for(const g of gs){a.set(g.attributes[n].array,at);at+=g.attributes[n].array.length}out.setAttribute(n,new T.BufferAttribute(a,3))}
const o=new T.Mesh(out,l[0].material);o.castShadow=l[0].castShadow;o.receiveShadow=true;for(const x of l)x.parent.remove(x);root.add(o)}return root}
const canvasTex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
const soft=canvasTex(128,128,g=>{const q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'#ffff');q.addColorStop(.25,'#fff7');q.addColorStop(.6,'#fff2');q.addColorStop(1,'#fff0');g.fillStyle=q;g.fillRect(0,0,128,128)});
const halo=(p,x,y,z,size,c,o=.6)=>{const h=new T.Sprite(new T.SpriteMaterial({map:soft,color:c,opacity:o,transparent:true,depthWrite:false,fog:false,blending:T.AdditiveBlending}));h.position.set(x,y,z);h.scale.setScalar(size);p.add(h);return h};
// a flat dark spot under figures, always on, so everyone stands on the ground also without real shadows
const blobM=new T.MeshBasicMaterial({map:soft,color:0x1a2350,transparent:true,opacity:.55,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4});
const blob=(p,x,y,z,d)=>{const b=new T.Mesh(new T.PlaneGeometry(d,d),blobM);b.rotation.x=-Math.PI/2;b.position.set(x,y,z);b.renderOrder=1;p.add(b);return b};
const label=(p,t,size,c='#fff')=>{const x=canvasTex(256,128,g=>{g.font='92px "Titan One","Arial Black",sans-serif';g.textAlign='center';g.textBaseline='middle';const w=g.measureText(t).width;if(w>226)g.font=(92*226/w|0)+'px "Titan One","Arial Black",sans-serif';g.lineWidth=14;g.lineJoin='round';g.strokeStyle='#2a0a18';g.strokeText(t,128,66);g.fillStyle=c;g.fillText(t,128,66)}),s=new T.Sprite(new T.SpriteMaterial({map:x,fog:false,depthTest:false}));s.scale.set(size*2,size,1);s.renderOrder=9;p.add(s);return s};

const sky=new T.Mesh(new T.SphereGeometry(320,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{t:{value:0}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 d;uniform float t;
float h(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5);}
void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(vec3(.55,.36,.56),vec3(.17,.23,.52),smoothstep(0.,.16,y));c=mix(c,vec3(.03,.06,.2),smoothstep(.1,.6,y));
float a=atan(v.x,-v.z),w=.13+.05*sin(a*4.+t*.25)+.03*sin(a*9.-t*.4),b=smoothstep(w,w+.02,y)*exp(-(y-w)*9.)*(.55+.45*sin(a*34.+sin(a*6.+t)*3.));c+=vec3(.15,.95,.6)*b*.8+vec3(.6,.2,.8)*b*y*1.4;
vec2 q=vec2(a*45.,v.y*70.),g=floor(q);c+=step(.94,h(g))*smoothstep(.13,.04,length(fract(q)-.5))*smoothstep(.12,.35,y);gl_FragColor=vec4(c,1.);}`}));sc.add(sky);

/* ---------- backdrop: a snowy clearing between the spruces ---------- */
const village=group(sc);
{const tex=canvasTex(1024,1024,(g,w)=>{g.fillStyle='#dfe8ff';g.fillRect(0,0,w,w);for(let i=0;i<900;i++){const x=rnd(w),y=rnd(w),r=rnd(20,90),q=g.createRadialGradient(x,y,0,x,y,r),c=Math.random()<.5?'255,255,255':'176,194,240';q.addColorStop(0,`rgba(${c},.20)`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}
const q=g.createRadialGradient(w/2,w/2,0,w/2,w/2,190);q.addColorStop(0,'rgba(255,196,120,.55)');q.addColorStop(1,'rgba(255,190,110,0)');g.fillStyle=q;g.fillRect(0,0,w,w);g.fillStyle='#fff';for(let i=0;i<1500;i++)g.fillRect(rnd(w),rnd(w),1.6,1.6)});
const g=new T.PlaneGeometry(240,240,48,48);g.rotateX(-Math.PI/2);const a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),z=a.getZ(i),d=Math.max(0,Math.hypot(x,z)-26);a.setY(i,Math.min(d*.09,5)*(1+.5*Math.sin(x*.13)*Math.cos(z*.11))-.02)}g.computeVertexNormals();
const o=new T.Mesh(g,new T.MeshStandardMaterial({map:tex,roughness:.95}));o.receiveShadow=true;village.add(o);
const spots=[];for(let i=0;i<1200&&spots.length<120;i++){const x=rnd(-90,90),z=rnd(-95,26),d=Math.hypot(x,z);if(d<25||(z>4&&Math.abs(x)<34)||spots.some(s=>Math.hypot(s[0]-x,s[1]-z)<3.4))continue;spots.push([x,z,rnd(1.1,2.3),Math.min((d-26)*.08,4.4)])}
const q=new T.Object3D(),inst=(g,m,f)=>{const I=new T.InstancedMesh(g,m,spots.length);spots.forEach((s,i)=>{f(q,s);q.updateMatrix();I.setMatrixAt(i,q.matrix)});I.receiveShadow=true;village.add(I)};
for(let k=0;k<4;k++){inst(cone(1.7-k*.36,1.9,9),M.pine,(o,s)=>{o.position.set(s[0],s[3]+(1.3+k*1.05)*s[2],s[1]);o.scale.setScalar(s[2]);o.rotation.y=s[0]+k});inst(cone(1.35-k*.3,1.15,9),M.snow,(o,s)=>{o.position.set(s[0],s[3]+(1.74+k*1.05)*s[2],s[1]);o.scale.setScalar(s[2]);o.rotation.y=s[0]+k})}
for(let i=0;i<14;i++){const a=i/14*Math.PI+Math.PI,h=rnd(24,50);add(village,cone(rnd(28,44),h,7),mat(0x8d9cd4),Math.cos(a)*165,h/2-4,Math.sin(a)*140-10,0,rnd(3)).castShadow=false}
add(village,sph(9,24),new T.MeshBasicMaterial({color:0xfff3d8,fog:false}),92,86,-215).castShadow=false;halo(village,92,86,-214,75,0xbfcaff,.5);
const cabin=(x,z,ry,c)=>{const g=group(village,x,.3,z,1.15);g.rotation.y=ry;const m=mat(c,{emissive:c,emissiveIntensity:.3});add(g,box(8,3.8,6),m,0,1.9,0);for(let i=0;i<6;i++)add(g,cyl(.3,.3,8.6,8),m,0,.4+i*.6,3,0,0,Math.PI/2);const ga=new T.ExtrudeGeometry(new T.Shape([new T.Vector2(-3.1,0),new T.Vector2(3.1,0),new T.Vector2(0,2.7)]),{depth:7.6,bevelEnabled:false});ga.translate(0,0,-3.8);add(g,ga,m,0,3.7,0,0,Math.PI/2);for(const k of[-1,1])add(g,rbox(9.2,.55,4.9,.2),M.snow,0,5.25,k*1.85,k*.72);add(g,box(.9,2.4,.9),M.brick,2.2,6.6,-.8);add(g,box(1.4,2.5,.2),M.dark,0,1.4,3.2);for(const X of[-2.4,2.4]){add(g,box(1.5,1.4,.12),M.white,X,2,3.28);add(g,box(1.2,1.1,.16),M.warm,X,2,3.31)}weld(g);const w=new T.Mesh(new T.PlaneGeometry(17,17),new T.MeshBasicMaterial({map:soft,color:0xff8a30,transparent:true,opacity:.5,depthWrite:false,blending:T.AdditiveBlending}));w.rotation.x=-Math.PI/2;w.position.set(0,.1,6);g.add(w)};
cabin(-21,-20,.55,0x9c302c);cabin(22,-21,-.55,0x8a5630);cabin(-1,-33,0,0x4e6b5a)}

/* ---------- models ---------- */
// what each player has dressed up in. The game around asks for it by colour
let lookOf=()=>0;const NB_LOOK=c=>{const i=COL.findIndex(k=>hex(k)===c);return i<0?0:lookOf(i)|0},LOOKS=['Uten pynt','Reinsdyr','Solbriller','Øreklokker','Skjerf','Gulrotnese','Vinger','Bart'];
function dress(k,head,b){const horn=M.plank,red=M.red;
if(k===1){for(const s of[-1,1]){add(head,cyl(.045,.06,.62,6),horn,s*.42,.62,0,0,0,-s*.55);add(head,cyl(.035,.045,.32,6),horn,s*.62,.72,0,0,0,-s*1.35);add(head,cyl(.035,.045,.3,6),horn,s*.5,.98,0,0,0,s*.25)}add(head,sph(.2,12),glow(0xff3a2a,1),0,-.02,.45)}
else if(k===2){for(const s of[-1,1])add(head,rbox(.3,.2,.07,.03),M.coal,s*.18,.11,.42);add(head,box(.12,.05,.05),M.coal,0,.14,.44);for(const s of[-1,1])add(head,box(.05,.05,.4),M.coal,s*.36,.13,.24)}
else if(k===3){for(const s of[-1,1]){const e=add(head,cyl(.2,.2,.14,14),M.gold,s*.46,.02,0,0,0,Math.PI/2);e.castShadow=false}add(head,new T.TorusGeometry(.47,.045,8,18,Math.PI),M.dark,0,.05,0)}
else if(k===4){add(b,new T.TorusGeometry(.4,.13,8,18),red,0,1.13,0,Math.PI/2);for(let i=0;i<4;i++)add(b,box(.24,.16,.1),i%2?M.white:red,.24,.98-i*.16,.42+i*.03)}
else if(k===5)add(head,cone(.12,.72,10),mat(0xff8a2a,{emissive:0xff6a00,emissiveIntensity:.25}),0,-.02,.74,Math.PI/2);
else if(k===6)for(const s of[-1,1])for(let i=0;i<3;i++){const w=add(b,sph(.3-i*.05,10),M.white,s*(.52+i*.24),1.02+i*.2,-.34);w.scale.set(1.25,.62,.25);w.rotation.z=s*.6}
else if(k===7)for(const s of[-1,1]){add(head,sph(.16,10),M.coal,s*.15,-.17,.46).scale.set(1.25,.6,.6);add(head,cone(.07,.32,8),M.coal,s*.4,-.12,.44,0,0,-s*1.2)}}
// a gnome facing the camera (+z). parts: hat, arms, feet
function nisse(p,c,x=0,y=0,z=0,s=1,o={}){const g=group(p,x,y,z,s),m=mat(c,{emissive:c,emissiveIntensity:.28}),b=group(g),beard=o.beard||M.white;
add(b,cyl(.34,.6,1.05),m,0,.72,0);add(b,cyl(.55,.6,.12),M.dark,0,.42,0);const head=group(b,0,1.42,0);add(head,sph(.42),M.skin,0,0,0);
const be=add(head,sph(.4),beard,0,-.3,.16);be.scale.set(1,1.25,.75);add(head,sph(.14,10),M.nose,0,-.02,.43);const eyes=group(head);for(const k of[-1,1]){add(eyes,sph(o.big?.085:.06,8),M.dark,k*.16,.1,.37);add(head,sph(.12,8),beard,k*.17,-.12,.38)}
add(head,new T.TorusGeometry(.38,.12,8,18),beard,0,.22,0,Math.PI/2);const hat=group(head,0,.25,0);add(hat,cyl(.23,.4,.55),m,0,.27,0);add(hat,cyl(.1,.23,.5),m,.08,.74,0,0,0,-.3);add(hat,sph(.15,10),M.white,.2,1.02,0);
const arms=[-1,1].map(k=>{const a=group(b,k*.42,1.02,0);add(a,cyl(.12,.15,.62,8),m,0,-.27,0);add(a,sph(.15,8),M.dark,0,-.6,0);a.rotation.z=k*.35;return weld(a)}),feet=[-1,1].map(k=>add(g,rbox(.3,.24,.5,.08),M.dark,k*.24,.12,.08));
const look=o.big?0:NB_LOOK(c);if(look)dress(look,head,b);
weld(eyes);weld(hat);weld(head,[hat,eyes]);weld(b,[head,...arms]);if(o.blob!==false)blob(g,0,.04,0,2.6);g.userData={hat,arms,feet,head,eyes,body:b};return g}
function pose(g,k,t,i=0){const u=g.userData;u.hat.rotation.z=Math.sin(t*2.2+i)*.09;const w={idle:0,walk:1,cheer:2,fall:3,sad:4}[k]||0;
u.body.position.y=w===1?Math.abs(Math.sin(t*9))*.07:w===2?Math.abs(Math.sin(t*6+i))*.3:Math.sin(t*2+i)*.015;u.head.rotation.x=w===4?.45:0;u.head.rotation.z=w===2?Math.sin(t*6+i)*.12:0;
u.arms.forEach((a,k)=>{const s=k?1:-1;a.rotation.z=w===2?s*(2.6+Math.sin(t*12+k)*.25):w===3?s*(1.9+Math.sin(t*25+k)*.6):w===1?s*1.1:s*.35;a.rotation.x=w===1?Math.sin(t*9+k*Math.PI)*.35-.5:0});
u.feet.forEach((f,k)=>{const q=Math.sin(t*9+k*Math.PI);f.position.z=.08+(w===1?q*.22:0);f.position.y=.12+(w===1?Math.max(0,Math.cos(t*9+k*Math.PI))*.16:0)})}
// a Christmas tree with lights
const bulbs=[0xff5a4e,0xffd45e,0x57e08a,0x64b4ff].map(c=>glow(c,1.7));
function tree(p,x,z,s=1){const g=group(p,x,0,z,s);add(g,cyl(.4,.5,1.4),M.wood,0,.7,0);for(let k=0;k<5;k++){add(g,cone(2.5-k*.42,2.2),M.pine,0,2+k*1.25,0,0,k);add(g,cone(1.75-k*.33,1.05),M.snow,0,2.62+k*1.25,0,0,k);for(let i=0;i<11-k*2;i++){const a=i/(11-k*2)*TAU+k,q=2.42-k*.42;add(g,sph(.19,10),bulbs[(i+k)%4],Math.cos(a)*q,1.05+k*1.25,Math.sin(a)*q).castShadow=false}}const st=star(g,.9);st.position.y=8.8;weld(g,[st]);halo(g,0,8.8,0,7,0xffc850,.55);blob(g,0,.05,0,9);return g}
function star(p,r){const s=new T.Shape();for(let i=0;i<10;i++){const a=i/10*TAU+Math.PI/2,q=r*(i%2?.45:1);s[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}const g=new T.ExtrudeGeometry(s,{depth:r*.25,bevelSize:r*.06,bevelThickness:r*.06,bevelSegments:1});g.translate(0,0,-r*.12);return add(p,g,glow(0xffd23e,1.2))}
function crown(p){const g=group(p),m=glow(0xffc628,.7);add(g,cyl(.42,.36,.26,10),m);for(let i=0;i<5;i++)add(g,cone(.12,.34,4),m,Math.cos(i*TAU/5)*.36,.28,Math.sin(i*TAU/5)*.36);return weld(g)}
function gift(p,c,s=1){const g=group(p,0,0,0,s),m=mat(c,{emissive:c,emissiveIntensity:.3});add(g,rbox(1.5,1.2,1.5,.08),m);add(g,box(1.54,1.24,.3),M.white);add(g,box(.3,1.24,1.54),M.white);for(const k of[-1,1])add(g,new T.TorusGeometry(.26,.09,8,14),M.white,k*.24,.8,0,0,0,k*.5);return weld(g)}

/* ---------- particles ---------- */
const PN=700,pp=new Float32Array(PN*3),pc=new Float32Array(PN*3),pv=new Float32Array(PN*4);let pi=0;pp.fill(-99);
const pgeo=new T.BufferGeometry();pgeo.setAttribute('position',new T.BufferAttribute(pp,3));pgeo.setAttribute('color',new T.BufferAttribute(pc,3));
const pts=new T.Points(pgeo,new T.PointsMaterial({size:.5,map:soft,vertexColors:true,transparent:true,depthWrite:false,alphaTest:.02}));pts.frustumCulled=false;sc.add(pts);const tc=new T.Color();
function spark(x,y,z,vx,vy,vz,c,life=.7){const i=pi=(pi+1)%PN;pp.set([x,y,z],i*3);tc.set(c);pc.set([tc.r,tc.g,tc.b],i*3);pv.set([vx,vy,vz,life],i*4)}
const burst=(x,y,z,n,c,s=7)=>{for(let i=0;i<n;i++){const a=rnd(TAU),q=rnd(s);spark(x,y,z,Math.cos(a)*q,rnd(2,s*1.2),Math.sin(a)*q,Array.isArray(c)?c[i%c.length]:c,rnd(.5,1.3))}};
const PARTY=['#ffd45e','#ff5a4e','#57e08a','#64b4ff','#ffffff'];
const FN=calm?0:420,fp=new Float32Array(FN*3);for(let i=0;i<FN;i++)fp.set([rnd(-32,32),rnd(0,28),rnd(-28,20)],i*3);
const fgeo=new T.BufferGeometry();fgeo.setAttribute('position',new T.BufferAttribute(fp,3));const flakes=new T.Points(fgeo,new T.PointsMaterial({size:.24,map:soft,color:0xffffff,transparent:true,opacity:.95,depthWrite:false}));flakes.frustumCulled=false;sc.add(flakes);

/* ---------- camera ---------- */
const v3=new T.Vector3(),cPos=new T.Vector3(0,9,26),cAt=new T.Vector3(0,3,0),wPos=cPos.clone(),wAt=cAt.clone();let shot=null,shake=0;
// move back along a direction until every listed point is inside the picture; lo and hi keep room for text
function aim(s,jump){shot=s;const c=cam.position.clone(),q=cam.quaternion.clone(),d=new T.Vector3(...s.dir).normalize(),at=new T.Vector3(...s.at),px=v=>typeof v==='function'?v():v,hi=1-px(s.top??140)/innerHeight*2,lo=-1+px(s.bottom??30)/innerHeight*2;
const y0=at.y;find:for(let r=6;r<140;r+=.75)for(let y=0;y<=14;y+=.5)for(const k of y?[-1,1]:[1]){at.y=y0+y*k;cam.position.copy(d).multiplyScalar(r).add(at);cam.lookAt(at);cam.updateMatrixWorld();if(s.pts.every(p=>{v3.set(...p).project(cam);return v3.z<1&&Math.abs(v3.x)<.95&&v3.y<hi&&v3.y>lo}))break find}
wPos.copy(cam.position);wAt.copy(at);cam.position.copy(c);cam.quaternion.copy(q);if(jump){cPos.copy(wPos);cAt.copy(wAt)}}
const kick=k=>{shake=Math.max(shake,k)};
const project=(x,y,z)=>{v3.set(x,y,z).project(cam);return[(v3.x+1)/2*innerWidth,(1-v3.y)/2*innerHeight]};

/* ---------- graphics level, shared with Brøytekrigen ---------- */
const gfx={mode:'auto',lvl:-1,sun:0};try{const[a,b,c]=(localStorage.getItem('broytGfx2')||'').split(':');if(/^[0-2]$/.test(c))gfx.sun=+c;if(/^(auto|[012])$/.test(a))gfx.mode=a;if(/^[0-3]$/.test(b))gfx.lvl=+b}catch(e){}
if(gfx.lvl<0){let n='';try{const g=R.getContext(),x=g.getExtension('WEBGL_debug_renderer_info');n=String(g.getParameter(x?x.UNMASKED_RENDERER_WEBGL:g.RENDERER))}catch(e){}gfx.lvl=/swiftshader|llvmpipe|basic render/i.test(n)?3:/intel(?!.*arc)|mali|adreno|powervr/i.test(n)?1:0}
let frames=0,slow=0,total=0,skip=30,bads=0;const calmAt=performance.now()+3000;
function size(){const l=gfx.mode==='auto'?gfx.lvl:+gfx.mode;R.setPixelRatio(Math.min(devicePixelRatio||1,2,Math.sqrt([3.7e6,2.1e6,1.6e6,.95e6][l]/(innerWidth*innerHeight))));R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();if(shot)aim(shot)}
function quality(){const l=gfx.mode==='auto'?gfx.lvl:+gfx.mode;try{localStorage.setItem('broytGfx2',gfx.mode+':'+gfx.lvl+':'+gfx.sun)}catch(e){}
R.toneMappingExposure=[1.12,1.42,1.8][gfx.sun];sun.castShadow=l<2;R.shadowMap.type=l?T.PCFShadowMap:T.PCFSoftShadowMap;const q=l?1024:2048;if(sun.shadow.mapSize.x!==q){sun.shadow.mapSize.set(q,q);sun.shadow.map?.dispose();sun.shadow.map=null}sc.traverse(o=>{if(o.material)o.material.needsUpdate=true});size();frames=slow=total=0;skip=12}
function measure(raw){if(gfx.mode!=='auto'||raw>.5||document.hidden||performance.now()<calmAt)return;if(skip>0){skip--;return}frames++;total+=raw;if(raw>.021)slow++;if(total<1.5||frames<12)return;const bad=slow>frames*.45,st=total/frames>.036?2:1;frames=slow=total=0;bads=bad?bads+1:0;if(bads>1&&gfx.lvl<3){bads=0;gfx.lvl=Math.min(gfx.lvl<2?2:3,gfx.lvl+st);quality()}}
addEventListener('resize',size);quality();

function render(dt,t){sky.material.uniforms.t.value=calm?0:t;bulbs.forEach((b,i)=>b.emissiveIntensity=calm?1.6:1.3+Math.sin(t*3+i*1.6)*.7);
for(let i=0;i<PN;i++){const l=pv[i*4+3];if(l<=0)continue;pv[i*4+3]=l-dt;if(l-dt<=0){pp[i*3+1]=-99;continue}pv[i*4+1]-=11*dt;for(let k=0;k<3;k++)pp[i*3+k]+=pv[i*4+k]*dt;if(pp[i*3+1]<.05){pp[i*3+1]=.05;pv[i*4+1]=0}}pgeo.attributes.position.needsUpdate=pgeo.attributes.color.needsUpdate=true;
if(flakes.visible){for(let i=0;i<FN;i++){fp[i*3+1]-=dt*(1.6+i%5*.35);fp[i*3]+=Math.sin(t+i)*dt*.6;if(fp[i*3+1]<0)fp[i*3+1]=28}fgeo.attributes.position.needsUpdate=true}
const k=1-Math.exp(-dt*3.2);cPos.lerp(wPos,k);cAt.lerp(wAt,k);cam.position.copy(cPos);if(shake>0){shake-=dt;if(!calm){cam.position.x+=rnd(-1,1)*shake*.5;cam.position.y+=rnd(-1,1)*shake*.5}}cam.lookAt(cAt);R.render(sc,cam)}
function trash(g){sc.remove(g);const keep=new Set(Object.values(M).concat(bulbs,blobM));g.traverse(o=>{o.geometry?.dispose?.();if(o.isInstancedMesh)o.dispose();if(o.material&&!keep.has(o.material)){if(o.material.map&&o.material.map!==soft)o.material.map.dispose();o.material.dispose()}})}
const outdoors=(v,town=v)=>{village.visible=town;sky.visible=flakes.visible=v};
return{LOOKS,setLook:f=>{lookOf=f},T,TAU,rnd,clamp,lerp,pick,calm,COL,hex,audio,setMute,sfx,setTune,nextSong,playMusic,TUNES,song:()=>TITLE[mix]||'',ctx:()=>ac,R,sc,cam,sun,hemi,M,blobM,mat,glow,add,sph,cyl,box,cone,rbox,group,weld,canvasTex,halo,blob,label,nisse,pose,tree,star,crown,gift,spark,burst,PARTY,aim,kick,project,gfx,quality,measure,render,trash,outdoors,games:{}}})();
