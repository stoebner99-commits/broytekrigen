/* Two more minigames, both steered with a stick: io.stick(i) gives {x,y}, y grows towards the viewer */
{
const {T,TAU,rnd,clamp,pick,COL,hex,sfx,M,blobM,mat,glow,add,sph,cyl,box,cone,rbox,group,weld,canvasTex,halo,label,nisse,pose,tree,crown,gift,burst,PARTY,kick,hemi,sc,outdoors,games}=NB;
const LV=[1.5,1,.6],hyp=Math.hypot,O=new T.Object3D();
// keep a round body outside round obstacles and inside the field
const fence=(q,W,D,obs,r)=>{for(const o of obs){if(o.off)continue;const dx=q.x-o.x,dz=q.z-o.z,d=hyp(dx,dz)||.01,m=o.r+r;if(d<m){q.x=o.x+dx/d*m;q.z=o.z+dz/d*m}}q.x=clamp(q.x,-W,W);q.z=clamp(q.z,-D,D)};
const near=(l,q,r,ok=()=>true)=>{let b=null,m=r;for(const o of l){const d=hyp(o.x-q.x,o.z-q.z);if(o!==q&&d<m&&ok(o)){m=d;b=o}}return b};

/* ---------- 4: snowball fight ---------- */
games.sno={name:'Snøballkrig',rule:'Treff de andre med snøball! Den som leder har krone og gir to poeng.',how:'Spak = gå. Knapp = kast dit du ser',tune:'mix',time:60,stick:true,
build(root,P,io){const W=12.4,D=6.8,HP=4,start=[[-10.5,-4.5],[10.5,-4.5],[-10.5,4.5],[10.5,4.5]];
// the field: trampled snow with a low wall around
const st=group(root),ice=mat(0xbfdcff,{roughness:.35,emissive:0x5a86c8,emissiveIntensity:.25});add(st,box(W*2+2.4,.06,D*2+2.4),mat(0xc3d2f4,{roughness:.95}),0,.02,0).castShadow=false;
for(const s of[-1,1]){for(let i=0;i<14;i++)add(st,rbox(1.9,.85,1,.2),M.snow,-13+i*2,.4,s*(D+1.5));for(let i=0;i<8;i++)add(st,rbox(1,.85,1.8,.2),M.snow,s*(W+1.5),.4,-D+i*1.95)}
for(const x of[-13.9,13.9])for(const z of[-8.3,8.3]){add(st,cyl(.12,.16,3.6,8),M.wood,x,1.8,z);add(st,sph(.42,10),M.warm,x,3.8,z);halo(root,x,3.8,z,5,0xffa84a,.5)}weld(st);
const obs=[[-5.4,-2.9],[5.4,-2.9],[-5.4,2.9],[5.4,2.9],[0,0]].map(([x,z])=>{const g=group(root,x,0,z);for(let k=0;k<3;k++){const n=7-k*2,r=1.05-k*.3;for(let i=0;i<n;i++){const a=i/n*TAU+k*.5;add(g,rbox(.95,.62,.75,.12),(i+k)%3?M.snow:ice,Math.cos(a)*r,.32+k*.58,Math.sin(a)*r,0,-a+Math.PI/2)}}add(g,cyl(.95,1.15,1.2,10),M.snow,0,.6,0);weld(g);return{x,z,r:1.45,hp:HP,t:0,g,off:false,sq:0}});
const G=P.map((p,k)=>{const[x,z]=start[P.length===2?[0,3][k]:k],c=hex(COL[p.i]),g=nisse(root,c,x,0,z,1.1),ice=group(root);add(ice,sph(.95,14),M.snow,0,.7,0);add(ice,sph(.62,14),M.snow,0,1.75,0);const nose=add(ice,cone(.12,.6,8),mat(0xff8a2a),0,1.78,.8,Math.PI/2);nose.castShadow=false;for(const s of[-1,1])add(ice,sph(.08,8),M.dark,s*.2,1.95,.56);const h=add(ice,cone(.5,1,12),mat(c,{emissive:c,emissiveIntensity:.3}),0,2.65,0);h.rotation.z=.15;weld(ice);ice.visible=false;
const ball=add(g,sph(.24,10),M.snow,.62,1.05,.35),cr=crown(g.userData.head);cr.position.y=.42;cr.visible=false;return{p,i:p.i,x,z,a:x<0?Math.PI/2:-Math.PI/2,sh:0,ammo:3,re:0,stun:0,inv:0,pts:0,hit:0,kx:0,kz:0,v:0,cd:0,thr:0,big:false,g,ice,ball,cr,bt:rnd(.6,1.6),side:pick([-1,1])}});
const BN=48,balls=new T.InstancedMesh(new T.SphereGeometry(1,12,9),M.snow,BN);balls.castShadow=true;balls.frustumCulled=false;root.add(balls);let fly=[];
const gold=group(root);add(gold,sph(.8,16),mat(0xffe08a,{emissive:0xffb020,emissiveIntensity:.55}));halo(gold,0,0,0,5,0xffc84a,.6);gold.visible=false;let gt=6,gp=null;
let left=io.practice?null:60,done=0;const lead=()=>{const s=[...G].sort((a,b)=>b.pts-a.pts);return s[0].pts>=3&&s[0].pts>(s[1]?.pts||0)?s[0]:null};let first=null;
function toss(q,assist){let a=q.a;if(assist){let m=.24;for(const o of G){if(o===q||o.inv>0)continue;const d=hyp(o.x-q.x,o.z-q.z);if(d>15)continue;let e=Math.atan2(o.x-q.x,o.z-q.z)-q.a;e=Math.atan2(Math.sin(e),Math.cos(e));if(Math.abs(e)<m){m=Math.abs(e);a=q.a+e}}}
q.ammo--;q.cd=.28;q.thr=.25;const r=q.big?.85:.27,v=q.big?13:17;fly.push({q,x:q.x+Math.sin(a)*.8,z:q.z+Math.cos(a)*.8,vx:Math.sin(a)*v,vz:Math.cos(a)*v,r,big:q.big,t:0,got:new Set()});if(fly.length>BN)fly.shift();if(q.big){q.big=false;kick(.15)}sfx('whoosh')}
return{get note(){return left!==null&&left<15&&left>0?'Snøstorm!':''},get left(){return left},get done(){return done>1.6},cam:{dir:[0,1.05,1],at:[0,0,0],pts:[[-14.4,0,8.6],[14.4,0,8.6],[-14.4,1,-8.6],[14.4,1,-8.6]]},
step(dt){const over=left!==null&&left<=0;if(left!==null&&!over)left=Math.max(0,left-dt);if(over){if(!done)sfx('end');done+=dt}const storm=left!==null&&left<15;
for(const o of obs){o.sq=Math.max(0,o.sq-dt*4);if(o.off&&(o.t-=dt)<0&&!G.some(q=>hyp(q.x-o.x,q.z-o.z)<2.4)){o.off=false;o.hp=HP}}
gt-=dt;if(gt<0&&!gp&&!over){gp={x:rnd(-9,9),z:rnd(-5,5)};if(obs.some(o=>hyp(o.x-gp.x,o.z-gp.z)<2.4))gp=null;else sfx('pop')}
first=lead();
for(const q of G){const hits=io.take(q.i);q.inv-=dt;q.cd-=dt;q.thr-=dt;q.x+=q.kx*dt;q.z+=q.kz*dt;q.kx*=1-Math.min(1,dt*6);q.kz*=1-Math.min(1,dt*6);
if(q.ammo<3&&(q.re+=dt*(storm?2.6:1))>.95){q.ammo++;q.re=0}if(q.stun>0){q.stun-=dt;q.v=0;fence(q,W,D,obs,.6);if(q.stun<=0)burst(q.x,1.2,q.z,16,'#ffffff',5);continue}
let x=0,z=0,go=hits>0;if(over)go=false;else if(io.human(q.i)){const s=io.stick(q.i);x=s.x;z=s.y}else{q.bt-=dt;const t=near(G,q,40,o=>o.stun<=0);if(t){const dx=t.x-q.x,dz=t.z-q.z,d=hyp(dx,dz)||1,k=d>7.5?1:d<4?-.8:.1;x=dx/d*k-dz/d*q.side*.75;z=dz/d*k+dx/d*q.side*.75;if(gp&&!q.big&&hyp(gp.x-q.x,gp.z-q.z)<8){x=gp.x-q.x;z=gp.z-q.z}
if(q.bt<0&&q.ammo>0&&d<11.5){q.bt=rnd(.9,2.4)*LV[io.lvl];/* whoever stands still is easy to hit */q.a=Math.atan2(dx,dz)+(Math.random()-.5)*.8*LV[io.lvl]*(t.still>1.2?.25:1);q.hold=.2;go=true;if(Math.random()<.35)q.side*=-1}}if(Math.abs(q.x)>W-.2||Math.abs(q.z)>D-.2){if(!q.turn){q.side*=-1;q.turn=true}}else q.turn=false}
const m=hyp(x,z);q.v=0;q.still=m>.2?0:(q.still||0)+dt;if(m>.2){const n=Math.min(1,m);q.v=n;q.x+=x/m*n*6.6*dt;q.z+=z/m*n*6.6*dt;if((q.hold=(q.hold||0)-dt)<=0)q.a=Math.atan2(x,z)}fence(q,W,D,obs,.6);
if(go&&q.cd<=0){if(q.ammo>0||q.big){if(q.big)q.ammo++;toss(q,io.human(q.i))}else if(io.human(q.i)){io.pop(q.i,'Tom!');q.cd=.3}}
if(gp&&hyp(gp.x-q.x,gp.z-q.z)<1.5){q.big=true;gp=null;gt=rnd(8,12);sfx('perfect');io.pop(q.i,'Kjempeball!')}}
for(const b of fly){b.t+=dt;b.x+=b.vx*dt;b.z+=b.vz*dt;const o=obs.find(o=>!o.off&&!b.got.has(o)&&hyp(o.x-b.x,o.z-b.z)<o.r+b.r*.5);if(o){b.got.add(o);o.hp-=b.big?HP:1;o.sq=1;burst(b.x,1,b.z,12,'#ffffff',4);sfx('splat');if(o.hp<=0){o.off=true;o.t=8;burst(o.x,1,o.z,34,['#ffffff','#bfdcff'],7);sfx('crash')}if(!b.big)b.t=9}
for(const q of G){if(b.t>5||q===b.q||q.inv>0||b.got.has(q)||hyp(q.x-b.x,q.z-b.z)>.62+b.r||over)continue;b.got.add(q);const n=q===first?2:1;b.q.pts+=n;q.hit++;q.stun=.95;q.inv=2.1;q.kx=b.vx*.45;q.kz=b.vz*.45;io.pop(b.q.i,'+'+n);io.stat(b.q.i,'treff',1);io.buzz(q.i);sfx('splat');sfx('good');kick(b.big?.4:.18);burst(q.x,1.4,q.z,b.big?46:26,'#ffffff',b.big?9:6);if(!b.big)b.t=9}
if(b.t<5&&(b.t>1.05||Math.abs(b.x)>W+1.2||Math.abs(b.z)>D+1.2)){burst(b.x,.4,b.z,6,'#ffffff',3);b.t=9}}fly=fly.filter(b=>b.t<5)},
draw(t,dt){for(const q of G){const f=q.stun>0;q.g.visible=!f;q.ice.visible=f;q.g.position.set(q.x,0,q.z);let e=q.a-q.sh;q.sh+=Math.atan2(Math.sin(e),Math.cos(e))*Math.min(1,dt*16);q.g.rotation.y=q.sh;pose(q.g,done?(q===G.reduce((a,b)=>b.pts>a.pts?b:a)?'cheer':'idle'):q.v>.1?'walk':'idle',t*1.25,q.i);if(q.thr>0)q.g.userData.arms[1].rotation.x=-2.6+q.thr*7;q.ball.visible=q.ammo>0||q.big;q.ball.scale.setScalar(q.big?2.6:1);q.cr.visible=q===first;if(!f&&q.inv>0)q.g.visible=Math.sin(t*30)>-.4;if(f){q.ice.position.set(q.x+Math.sin(t*40)*.05,0,q.z);q.ice.scale.setScalar(1.05)}}
fly.forEach((b,k)=>{O.position.set(b.x,1.15+Math.sin(Math.min(1,b.t)*Math.PI)*.5,b.z);O.rotation.set(t*9,0,0);O.scale.setScalar(b.r);O.updateMatrix();balls.setMatrixAt(k,O.matrix)});balls.count=fly.length;balls.instanceMatrix.needsUpdate=true;
for(const o of obs){o.g.visible=!o.off;const k=.55+.45*o.hp/HP;o.g.scale.set(1+o.sq*.08,k*(1-o.sq*.12),1+o.sq*.08)}gold.visible=!!gp;if(gp)gold.position.set(gp.x,1+Math.sin(t*4)*.2,gp.z)},
chip:p=>{const q=G.find(q=>q.p===p);return q.pts+'  '+'●'.repeat(q.ammo)+'○'.repeat(3-Math.min(3,q.ammo))},frac:p=>{const m=Math.max(6,...G.map(q=>q.pts));return G.find(q=>q.p===p).pts/m},
phone:p=>{const q=G.find(q=>q.p===p);return{m:'spak',l:q.big?'Kjempe-ball!':'Kast',t:q.stun>0?'Truffet!':q===first?'Du leder! Pass deg!':left!==null&&left<15?'Snøstorm! Kast alt du har!':q.ammo?q.ammo+(q.ammo===1?' snøball':' snøballer')+' klare':'Lager snøballer …'}},
pos:p=>{const q=G.find(q=>q.p===p);return[q.x,q===first?4.1:3.5,q.z]},score:p=>{const q=G.find(q=>q.p===p);return q.pts-q.hit/100},free(){}}}};

/* ---------- 5: the thief in the living room ---------- */
// one gnome as a single mesh with colours in the corners, so a whole crowd costs one draw
function crowdGeo(){const w=new T.Group(),g=nisse(w,0x8b93a8,0,0,0,1,{blob:false}),red=mat(0xb8262f),P=[],N=[],C=[];g.userData.hat.traverse(o=>{if(o.isMesh&&o.material.color.getHex()===0x8b93a8)o.material=red});w.updateMatrixWorld(true);g.traverse(o=>{if(!o.isMesh)return;const q=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrixWorld),c=o.material.color;P.push(...q.attributes.position.array);N.push(...q.attributes.normal.array);for(let i=0;i<q.attributes.position.count;i++)C.push(c.r,c.g,c.b)});
const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(P,3));b.setAttribute('normal',new T.Float32BufferAttribute(N,3));b.setAttribute('color',new T.Float32BufferAttribute(C,3));return b}
games.tyv={name:'Tyven i stua',rule:'Alle nissene ser like ut, men noen er spillere! Ta pakker uten å bli lagt merke til. Så du hvem som tok en? Gå bort og avslør!',how:'Pakke = 1 poeng. Avslørt tyv = 2 poeng. Feil nisse = 1 minus. Spak = gå, knapp = ta eller avslør',tune:'snik',time:75,stick:true,
build(root,P,io){outdoors(false);sc.background=new T.Color(0x2a1712);hemi.color.setRGB(1,.9,.8);const W=12.6,D=7,SP=2.9,CROWD=14,SHOW=io.practice?0:4,TAKE=1.75,SEE=1.7;
// the living room, seen from above
const pt=canvasTex(512,512,(g,w)=>{for(let i=0;i<8;i++){g.fillStyle=['#a06a40','#946038','#ab7549','#9a663c'][i%4];g.fillRect(0,i*64,w,64);g.fillStyle='#3a1f1066';g.fillRect(0,i*64,w,3);g.fillStyle='#4a291640';for(let k=0;k<14;k++)g.fillRect(rnd(w),i*64+rnd(6,56),rnd(20,120),rnd(1,3));g.fillStyle='#3a1f1066';g.fillRect((i*170)%w,i*64,4,64)}});pt.wrapS=pt.wrapT=T.RepeatWrapping;pt.repeat.set(3,2);
add(root,new T.PlaneGeometry(W*2+3,D*2+3.6),new T.MeshStandardMaterial({map:pt,roughness:.8}),0,0,-.3,-Math.PI/2).castShadow=false;
const st=group(root),log=mat(0x7c4626,{emissive:0x5a2f18,emissiveIntensity:.3}),sofa=mat(0x3d6b63,{emissive:0x234a44,emissiveIntensity:.3}),rug=(x,z,r,c)=>{add(st,cyl(r,r,.05,36),mat(c),x,.03,z).castShadow=false;add(st,cyl(r*.82,r*.82,.05,36),mat(0xf0dcc0),x,.05,z).castShadow=false;add(st,cyl(r*.66,r*.66,.05,36),mat(c),x,.07,z).castShadow=false};
for(let i=0;i<5;i++)add(st,cyl(.55,.55,W*2+4,8),log,0,.5+i,-D-2,0,0,Math.PI/2);for(const s of[-1,1])add(st,box(.6,1.4,D*2+4),log,s*(W+1.6),.7,-.3);add(st,box(W*2+3.8,.5,.5),log,0,.25,D+1.6);
rug(-6.6,1.6,2.7,0xa8323a);rug(6.6,1.6,2.7,0x2f5a8c);
const obs=[{x:0,z:-4.4,r:2},{x:0,z:3.1,r:1.5},{x:-10.9,z:-5.6,r:1.6},{x:10.9,z:-5.6,r:1.6}];const tr=tree(root,0,-4.8,.72);
add(st,cyl(1.5,1.5,.18,24),M.plank,0,1.1,3.1);add(st,cyl(.2,.5,1.1,10),M.wood,0,.55,3.1);for(let i=0;i<5;i++)add(st,cyl(.2,.2,.08,10),mat(0xc98a45),Math.cos(i*1.26)*.75,1.24,3.1+Math.sin(i*1.26)*.75);add(st,cyl(.13,.13,.6,10),M.white,0,1.5,3.1);add(st,sph(.13,8),M.warm,0,1.92,3.1);
for(const s of[-1,1]){add(st,rbox(3,1,2.4,.25),sofa,s*10.9,.6,-6);add(st,rbox(3,1.5,.7,.25),sofa,s*10.9,1.4,-7);for(const k of[-1,1])add(st,rbox(.5,1.3,2.4,.2),sofa,s*10.9+k*1.4,.85,-6)}weld(st);
const spots=[[-11,1],[-7.5,-4.6],[-7,5.6],[-3.6,-1.4],[-3.2,5.8],[3.6,-1.4],[3.2,5.8],[7,5.6],[7.5,-4.6],[11,1],[-6.6,1.6],[6.6,1.6]],gifts=[0,1,2,3,4].map(k=>{const g=group(root);gift(g,[0xd9304a,0x2f8f5b,0x2b6fe8,0xe39a08,0x8a4bc4][k],.85);halo(g,0,.4,0,3.4,0xffd45e,.4);return{g,s:-1,t:k*.3,x:0,z:0}});
const free=()=>pick(spots.map((_,i)=>i).filter(i=>!gifts.some(g=>g.s===i)));
const place=()=>{for(let k=0;k<30;k++){const q={x:rnd(-W,W),z:rnd(-D,D)};if(!obs.some(o=>hyp(o.x-q.x,o.z-q.z)<o.r+.8))return q}return{x:-5,z:0}};
const A=Array.from({length:CROWD+P.length},()=>({...place(),a:rnd(TAU),sh:0,mv:0,ph:rnd(9),wait:rnd(2),to:null,g:null,o:null}));
const goal=a=>{a.g=null;if(Math.random()<.5){a.g=pick(gifts);if(a.g.s>=0){const u=rnd(TAU);a.to={x:a.g.x+Math.cos(u)*1.25,z:a.g.z+Math.sin(u)*1.25}}else a.g=null}if(!a.g)a.to=place();a.to.x=clamp(a.to.x,-W,W);a.to.z=clamp(a.to.z,-D,D);a.stuck=0};
const walk=(a,x,z,dt)=>{const m=hyp(x,z);if(m<.25){a.mv=0;return}a.mv=1;a.a=Math.atan2(x,z);a.x+=x/m*SP*dt;a.z+=z/m*SP*dt};
const stroll=(a,dt)=>{if(a.wait>0){a.wait-=dt;a.mv=0;return a.wait<=0}if(!a.to)goal(a);const x=a.to.x-a.x,z=a.to.z-a.z;a.stuck+=dt;if(hyp(x,z)<.3||a.stuck>9||Math.random()<dt*.07){a.wait=rnd(.4,3.2);a.to=null;a.mv=0;return false}walk(a,x,z,dt);return false};
const G=P.map((p,k)=>{const g=nisse(root,hex(COL[p.i]),0,0,0,1);g.visible=false;return{p,i:p.i,A:A[k],pts:0,rev:SHOW,frz:0,swap:false,cd:0,hop:0,msg:'Se hvor du er på TV-en!',mt:SHOW,g,hunt:null,ht:0,last:0}});G.forEach(q=>q.A.o=q);
const geo=crowdGeo(),im=new T.InstancedMesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.75,emissive:0x302428,emissiveIntensity:.5}),A.length),sh=new T.InstancedMesh(new T.PlaneGeometry(2.5,2.5).rotateX(-Math.PI/2),blobM,A.length);im.castShadow=true;im.frustumCulled=sh.frustumCulled=false;sh.renderOrder=1;root.add(im,sh);
const cry=label(root,'Tyv!',2,'#ffd45e');cry.visible=false;let ct=0;
let left=io.practice?null:75,done=0,clock=0;const say=(q,m,t=2.5)=>{q.msg=m;q.mt=t};
const act=q=>{const g=near(gifts,q.A,TAKE,g=>g.s>=0),o=near(A,q.A,SEE,a=>!(a.o&&(a.o.rev>0||a.o.frz>0)));return g?{g}:o?{o}:null};
function use(q,f){if(q.cd>0||q.frz>0||clock<SHOW)return;const w=f||act(q);/* a little jump tells you which one you are. The others in the room jump too, now and then */if(!w){q.A.hop=.45;q.cd=.6;return}q.cd=.5;
if(w.g){const g=w.g;g.s=-1;g.t=rnd(1.5,4);q.pts++;q.last=clock;sfx('good');burst(g.x,.8,g.z,22,PARTY,5);cry.position.set(g.x,3.6,g.z);ct=1.6;say(q,'Du tok en pakke! Gå rolig vekk');io.stat(q.i,'pakke',1);for(const b of G)if(b!==q&&!io.human(b.i)&&Math.random()<[.05,.1,.17][io.lvl]){b.hunt=Math.random()<.75?q.A:near(A,q.A,4)||q.A;b.ht=6}return}
const v=w.o.o;if(v){const n=Math.min(2,v.pts);v.pts-=n;q.pts+=2;q.last=clock;v.rev=v.frz=1.8;v.swap=true;q.rev=1.4;q.swap=true;io.stat(q.i,'avsl',1);io.buzz(v.i);sfx('wake');kick(.3);burst(v.A.x,1.6,v.A.z,36,[COL[v.i],'#ffffff'],7);io.pop(v.i,'Avslørt!');io.pop(q.i,'+2');say(v,'Avslørt! Du blir en ny nisse …',4);say(q,'Du avslørte '+v.p.name+'! Du får en ny nisse …',4)}
else{q.rev=q.frz=2.2;const m=q.pts>0;if(m)q.pts--;sfx('bad');io.pop(q.i,m?'Feil nisse! −1':'Feil nisse!');io.buzz(q.i);io.stat(q.i,'feil',1);say(q,'Feil nisse! Nå så alle deg',3)}}
return{get note(){return io.practice||done?'':clock<SHOW?'Se hvor du er!':clock<SHOW+5?'Nå er alle like!':''},crowd:A,get left(){return left},get done(){return done>3.4},cam:{dir:[0,1.25,1],at:[0,0,0],pts:[[-14,0,8.6],[14,0,8.6],[-14,2,-8.6],[14,2,-8.6]]},
step(dt){clock+=dt;const over=left!==null&&left<=0;if(left!==null&&!over&&clock>SHOW)left=Math.max(0,left-dt);ct-=dt;for(const a of A){a.hop=(a.hop||0)-dt;if(!a.o&&Math.random()<dt*.05)a.hop=.45}if(over){if(!done){sfx('end');G.forEach(q=>{q.rev=99;q.swap=false})}done+=dt;G.forEach(q=>{io.take(q.i);q.A.mv=0});A.forEach(a=>a.mv=0);return}
for(const g of gifts)if(g.s<0&&(g.t-=dt)<0){g.s=free();[g.x,g.z]=spots[g.s];g.pop=0}
for(const a of A)if(!a.o)stroll(a,dt);
for(const q of G){const n=io.take(q.i),a=q.A;q.cd-=dt;q.mt-=dt;if(q.rev>0){q.rev-=dt;if(q.rev<=0&&q.swap){q.swap=false;q.frz=0;a.o=null;a.wait=rnd(.3,1.5);a.to=null;q.A=pick(A.filter(o=>!o.o&&hyp(o.x-a.x,o.z-a.z)>4))||pick(A.filter(o=>!o.o));q.A.o=q;say(q,'Du er en ny nisse! Trykk, så hopper den',5);continue}}
if(q.frz>0){q.frz-=dt;a.mv=0;continue}
if(io.human(q.i)){const s=io.stick(q.i);walk(a,s.x,s.y,dt);if(n)use(q);continue}
if(q.hunt&&(q.ht-=dt)>0&&!(q.hunt.o&&q.hunt.o.rev>0)){const x=q.hunt.x-a.x,z=q.hunt.z-a.z;if(hyp(x,z)<1.4){use(q,{o:q.hunt});q.hunt=null}else walk(a,x,z,dt);continue}q.hunt=null;
const at=a.g;if(stroll(a,dt)&&at&&at.s>=0&&hyp(at.x-a.x,at.z-a.z)<TAKE&&Math.random()<.85)use(q,{g:at})}
// nobody walks through furniture or stands inside someone else
for(const a of A){for(const b of A)if(a!==b){const x=a.x-b.x,z=a.z-b.z,d=hyp(x,z);if(d<.95&&d>.001&&a.mv){a.x+=x/d*(.95-d)*.3;a.z+=z/d*(.95-d)*.3}}fence(a,W,D,obs,.45)}},
draw(t,dt){A.forEach((a,k)=>{let e=a.a-a.sh;a.sh+=Math.atan2(Math.sin(e),Math.cos(e))*Math.min(1,dt*12);a.ph+=dt*(a.mv?9:1.6);const show=a.o&&a.o.rev>0;O.position.set(a.x,(a.mv?Math.abs(Math.sin(a.ph))*.13:0)+(a.hop>0?Math.sin(a.hop/.45*Math.PI)*.9:0),a.z);O.rotation.set(0,a.sh,Math.sin(a.ph)*(a.mv?.09:.02),'YXZ');O.scale.setScalar(show?.0001:1);O.updateMatrix();im.setMatrixAt(k,O.matrix);O.position.y=.09;O.rotation.set(0,0,0);O.updateMatrix();sh.setMatrixAt(k,O.matrix);if(show){const g=a.o.g;g.position.set(a.x,0,a.z);g.rotation.y=done?0:a.sh;pose(g,done?'cheer':a.o.frz>0?'fall':'idle',t,a.o.i)}});
cry.visible=ct>0;for(const q of G)q.g.visible=q.rev>0;im.instanceMatrix.needsUpdate=sh.instanceMatrix.needsUpdate=true;for(const g of gifts){g.g.visible=g.s>=0;if(g.s>=0){g.pop=Math.min(1,(g.pop||0)+dt*4);g.g.position.set(g.x,.55,g.z);g.g.scale.setScalar(g.pop*(1+Math.sin(t*3+g.x)*.04));g.g.rotation.y=g.x}}},
chip:p=>{const q=G.find(q=>q.p===p);return q.pts+(q.pts===1?' poeng':' poeng')},frac:p=>{const m=Math.max(8,...G.map(q=>q.pts));return G.find(q=>q.p===p).pts/m},
phone:p=>{const q=G.find(q=>q.p===p),w=q.frz>0?null:act(q);return{m:'spak',l:w?.g?'Ta pakken':w?.o?'Avslør!':'Hopp',t:q.mt>0?q.msg:w?.g?'Ta pakken! Pass på at ingen ser deg':w?.o?'Er dette en tyv? Feil koster 1 poeng':'Usikker på hvem du er? Trykk, så hopper du'}},
pos:p=>{const q=G.find(q=>q.p===p);return io.practice||q.rev>0?[q.A.x,3.1,q.A.z]:null},score:p=>{const q=G.find(q=>q.p===p);return q.pts-q.last/1000},
free(){hemi.color.set(0xb4c4ff);sc.background=null;outdoors(true)}}}};
}
