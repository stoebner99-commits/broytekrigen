/* Two games about shoving each other off: bumper cars on a breaking ice floe, and sumo on growing snowballs */
{
const {T,TAU,rnd,clamp,pick,COL,hex,sfx,M,mat,glow,add,sph,cyl,box,rbox,group,weld,canvasTex,halo,nisse,pose,tree,crown,burst,spark,PARTY,kick,games}=NB;
const hyp=Math.hypot,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
Object.assign(M,{ice1:mat(0xd9f1ff,{roughness:.25,emissive:0x5f9fd0,emissiveIntensity:.22}),ice2:mat(0xc3e4fa,{roughness:.25,emissive:0x5f9fd0,emissiveIntensity:.22}),crack:mat(0xff9d8a,{roughness:.4,emissive:0xe03020,emissiveIntensity:.55})});
const nearest=(l,q,ok)=>{let b=null,m=99;for(const o of l){const d=hyp(o.x-q.x,o.z-q.z);if(o!==q&&d<m&&ok(o)){m=d;b=o}}return b};

/* ---------- bumper cars ---------- */
games.bil={name:'Radiobiler',rule:'Dytt de andre i vannet! Isen sprekker, og siste bil på flaket vinner runden. Tre runder.',how:'Spak = kjør. Knapp = turbo',tune:'mix',stick:true,
build(root,PL,io){const n=PL.length,TOP=.95,RINGS=[[4.2,7,8],[7,9.8,12]],R0=4.2,CR=1;
const water=new T.Mesh(new T.CircleGeometry(13.6,48),mat(0x1f5f9e,{roughness:.12,emissive:0x0d3f78,emissiveIntensity:.5}));water.rotation.x=-Math.PI/2;water.position.y=.06;water.receiveShadow=true;root.add(water);
const rim=group(root);for(let i=0;i<34;i++){const a=i/34*TAU;add(rim,sph(rnd(.9,1.3),9),M.snow,Math.cos(a)*13.9,.05,Math.sin(a)*13.9)}weld(rim);for(const x of[-17.5,17.5])tree(root,x,-8,.6);
const mid=add(root,cyl(R0-.04,R0-.3,.9,28),M.ice1,0,.5,0),secs=[];
RINGS.forEach(([a,b,k],r)=>{for(let i=0;i<k;i++){const s=new T.Shape(),t0=i/k*TAU+.05/a,t1=(i+1)/k*TAU-.05/a;s.absarc(0,0,b,t0,t1,false);s.absarc(0,0,a+.06,t1,t0,true);const g=new T.ExtrudeGeometry(s,{depth:.9,bevelEnabled:false,curveSegments:8});g.rotateX(-Math.PI/2);const m=(i+r)%2?M.ice1:M.ice2;secs.push({r,i,k,a,b,m,o:add(root,g,m,0,.05,0),t:0,gone:false,y:0})}});
let core=1,clock=0,nextT=0,round=0,phase='kjor',pt=1.1,done=0,downs=0;const ROUNDS=3;
const under=(x,z,e=0)=>{const d=hyp(x,z);if(d<R0*core+e)return true;const a=(Math.atan2(-z,x)+TAU)%TAU;for(const s of secs)if(!s.gone&&d>=s.a-e-.1&&d<=s.b+e&&(a/TAU*s.k|0)===s.i)return true;return false};
const G=PL.map((p,k)=>{const c=hex(COL[p.i]),g=group(root,0,0,0,1.1),b=group(g),m=mat(c,{emissive:c,emissiveIntensity:.3,roughness:.35});
add(b,cyl(.78,.9,.5,20),m,0,.45,0).scale.z=1.2;const ring=add(b,new T.TorusGeometry(.92,.17,10,26),M.dark,0,.32,0,Math.PI/2);ring.scale.y=1.2;add(b,rbox(1.05,.6,.22,.1),m,0,.95,-.75);for(const s of[-1,1])add(b,sph(.14,10),M.warm,s*.4,.55,1);add(b,cyl(.035,.035,2.6,6),M.grey,0,1.9,-.95);weld(b);const bulb=add(g,sph(.13,8),glow(0xffe27a,2),0,3.2,-.95);bulb.castShadow=false;
const f=nisse(g,c,0,.4,-.12,.78,{blob:false}),cr=crown(f.userData.head);cr.position.y=.42;cr.visible=false;return{p,i:p.i,k,x:0,z:0,y:TOP,vx:0,vz:0,vy:0,a:0,out:0,cd:0,tb:0,by:null,byT:0,bump:0,pts:0,falls:0,won:0,ice:4,bt:rnd(.5,1.5),side:pick([-1,1]),g,f,cr,bulb}});
function spawn(q,k){const a=(k+.5)/n*TAU+.4;q.x=Math.cos(a)*6;q.z=Math.sin(a)*6;q.a=Math.atan2(-q.x,-q.z);q.y=TOP;q.vx=q.vz=q.vy=q.out=q.tb=0;q.cd=.6;q.by=null;q.ice=4}
function fresh(){core=1;clock=0;nextT=4.5;downs=0;phase='kjor';pt=round||io.practice?1.3:0;for(const s of secs){s.gone=false;s.t=s.y=0;s.o.visible=true;s.o.material=s.m;s.o.position.set(0,.05,0);s.o.rotation.set(0,0,0)}const o=G.map((_,i)=>i).sort(()=>Math.random()-.5);G.forEach((q,k)=>spawn(q,o[k]))}
fresh();
const alive=()=>G.filter(q=>!q.out);
function breakOne(){const l=secs.filter(s=>!s.gone&&!s.t),o=l.filter(s=>s.r===1),s=pick(o.length>2||o.length&&Math.random()<.8?o:l);if(!s)return false;s.t=1.5;s.o.material=M.crack;sfx('thud');return true}
return{get note(){return round&&round<ROUNDS&&phase==='kjor'?round===ROUNDS-1?'Siste runde!':'Runde '+(round+1):''},cars:G,get left(){return null},get done(){return done>1.6},cam:{dir:[0,1.15,1],at:[0,0,0],pts:[[-14.6,0,12.6],[14.6,0,12.6],[-14.6,1,-12.4],[14.6,1,-12.4]]},
step(dt){if(done)done+=dt;if(pt>0)pt-=dt;const go=pt<=0&&phase==='kjor'&&!done;
if(go&&!io.practice){clock+=dt;if(clock>nextT){nextT=clock+(clock<14?1.25:.8);breakOne()}if(secs.every(s=>s.gone))core=Math.max(.16,core-dt*.1)}
for(const s of secs){if(s.t>0&&(s.t-=dt)<=0){s.gone=true;sfx('crash');const a=(s.i+.5)/s.k*TAU,r=(s.a+s.b)/2;burst(Math.cos(a)*r,.6,-Math.sin(a)*r,22,['#ffffff','#9fdcff'],6)}if(s.gone&&s.y>-2.2)s.y-=dt*2.4}
for(const q of G){const taps=io.take(q.i);q.cd-=dt;q.tb-=dt;q.byT-=dt;q.bump-=dt;
if(q.out){q.vy-=20*dt;q.y=Math.max(-3,q.y+q.vy*dt);q.x+=q.vx*dt*.4;q.z+=q.vz*dt*.4;q.out+=dt;if(io.practice){if(q.out>1.3)spawn(q,q.k)}
// those who are out may crack the ice for the others
else if(go){q.ice-=dt;if(q.ice<=0&&(io.human(q.i)?taps>0:Math.random()<dt*.15)&&breakOne()){q.ice=5;io.pop(q.i,'Knas!')}}continue}
let x=0,z=0,boost=taps>0;const hum=io.human(q.i);if(go||io.practice){if(hum){const s=io.stick(q.i);x=s.x;z=s.y}else{// one who just stands there is the easiest to push
const easy=G.filter(o=>o!==q&&!o.out&&hyp(o.vx,o.vz)<1.2&&hyp(o.x-q.x,o.z-q.z)<8),t=easy.length?nearest(easy,q,()=>true):nearest(G,q,o=>!o.out),r=hyp(q.x,q.z);boost=false;q.bt-=dt;if(t){const dx=t.x-q.x,dz=t.z-q.z,d=hyp(dx,dz)||1;x=dx/d+(d<2.6?-dz/d*q.side*.5:0);z=dz/d+(d<2.6?dx/d*q.side*.5:0);if(q.bt<0&&d<5.5&&Math.abs(wrap(Math.atan2(dx,dz)-q.a))<.35){q.bt=rnd(1.2,3)*[1.7,1,.7][io.lvl];boost=under(q.x+dx*1.15,q.z+dz*1.15)}if(q.bt<-2)q.side*=-1,q.bt=1}
const look=[.75,.6,.5][2-io.lvl]*(io.lvl?1:.75);if(!under(q.x+q.vx*look,q.z+q.vz*look)||!under(q.x+x*1.8,q.z+z*1.8)||secs.some(s=>s.t>0&&r>s.a-1&&r<s.b+1&&((Math.atan2(-q.z,q.x)+TAU)%TAU/TAU*s.k|0)===s.i)){x=-q.x/(r||1);z=-q.z/(r||1);boost=false}}}
const m=Math.min(1,hyp(x,z)),s0=Math.sin(q.a),c0=Math.cos(q.a);
if(m>.15){q.a=wrap(q.a+clamp(wrap(Math.atan2(x,z)-q.a),-1,1)*Math.min(1,dt*7.5));const f=q.vx*s0+q.vz*c0,top=9.2*m*(hum?1:[.84,.93,1][io.lvl]);if(f<top){q.vx+=Math.sin(q.a)*17*dt;q.vz+=Math.cos(q.a)*17*dt}}
const s=Math.sin(q.a),c=Math.cos(q.a),f=q.vx*s+q.vz*c,sx=q.vx-f*s,sz=q.vz-f*c,g=Math.exp(-dt*(q.bump>0?.7:2.6)),h=Math.exp(-dt*(m>.15?.35:1.3));q.vx=f*s*h+sx*g;q.vz=f*c*h+sz*g;
if(boost&&q.cd<=0&&(go||io.practice)){q.cd=2.2;q.tb=.45;q.vx+=s*8.5;q.vz+=c*8.5;if(hum)sfx('whoosh')}
q.x+=q.vx*dt;q.z+=q.vz*dt;if(q.tb>0&&Math.random()<.7)spark(q.x-s*1.2,TOP+.4,q.z-c*1.2,rnd(-1,1),rnd(1,3),rnd(-1,1),'#ffb03a',.4);
if(!under(q.x,q.z,.15)&&phase==='kjor'&&!done){q.out=.01;q.vy=1.5;q.falls++;burst(q.x,.5,q.z,34,['#9fdcff','#ffffff'],8);sfx('splat');io.buzz(q.i);io.pop(q.i,'Plask!');kick(.15);if(q.by&&q.byT>0){io.pop(q.by.i,'Dytt!');io.stat(q.by.i,'dytt',1);sfx('good')}if(!io.practice){q.pts+=downs;downs++}}}
for(let a=0;a<n;a++)for(let b=a+1;b<n;b++){const p=G[a],q=G[b];if(p.out||q.out)continue;const dx=q.x-p.x,dz=q.z-p.z,d=hyp(dx,dz)||.01;if(d>CR*2.1)continue;const nx=dx/d,nz=dz/d,o=(CR*2.1-d)/2;p.x-=nx*o;p.z-=nz*o;q.x+=nx*o;q.z+=nz*o;const pf=p.vx*nx+p.vz*nz,qf=-(q.vx*nx+q.vz*nz);if(pf+qf<=.2)continue;
// the one driving hardest gives the push, the other one takes it
const A=Math.max(0,pf),B=Math.max(0,qf),jq=A*(B<.6?1.55:1.2)+1.6-B*.35,jp=B*(A<.6?1.55:1.2)+1.6-A*.35;p.vx+=nx*(-pf-jp*.95);p.vz+=nz*(-pf-jp*.95);q.vx+=nx*(qf+jq*.95);q.vz+=nz*(qf+jq*.95);if(A>=B){q.by=p;q.byT=2.6}if(B>=A){p.by=q;p.byT=2.6}const h=A+B;if(h>4){p.bump=q.bump=.45;burst((p.x+q.x)/2,1.4,(p.z+q.z)/2,h>11?26:12,['#ffd45e','#ffffff'],h>11?8:5);sfx(h>11?'crash':'thud');if(h>11){kick(.3);io.buzz((A>B?q:p).i)}}}
if(!io.practice&&phase==='kjor'&&!done){const l=alive();if(l.length<=1){phase='slutt';pt=2.4;for(const q of l){q.pts+=n-1;q.won++;q.vx*=.2;q.vz*=.2;io.pop(q.i,'Vant runden!');burst(q.x,3,q.z,40,PARTY,8)}sfx('win');round++;if(round>=ROUNDS)done=.01}}
else if(phase==='slutt'&&pt<=0&&!done)fresh()},
draw(t,dt){const mx=Math.max(...G.map(q=>q.pts)),lead=G.filter(q=>q.pts===mx&&mx>0);mid.scale.set(core,1,core);for(const s of secs){s.o.visible=s.y>-2;s.o.position.y=.05+s.y;if(s.t>0){s.o.position.x=Math.sin(t*50+s.i)*.05;s.o.position.z=Math.cos(t*43+s.i)*.05}}
for(const q of G){q.g.visible=q.y>-2.5;q.g.position.set(q.x,q.y,q.z);q.g.rotation.set(q.out?Math.min(.7,q.out*1.5):0,q.a,0);q.bulb.scale.setScalar(q.cd<=0?1.5+Math.sin(t*9)*.25:.6);q.cr.visible=lead.length===1&&lead[0]===q;pose(q.f,q.out?'fall':phase==='slutt'?'cheer':q.bump>0?'fall':'idle',t,q.i)}},
chip:p=>{const q=G.find(q=>q.p===p);return io.practice?'':q.pts+' poeng'+(q.out?', ute':'')},frac:p=>G.find(q=>q.p===p).pts/Math.max(1,(n-1)*ROUNDS),
phone:p=>{const q=G.find(q=>q.p===p),out=q.out&&!io.practice;return{m:'spak',l:out?q.ice<=0?'Knus isen!':'Vent …':q.cd>0?'Lader …':'Turbo!',t:out?'Plask! Trykk for å knuse isen under de andre':phase==='slutt'?q.pts+' poeng etter runde '+round:'Runde '+Math.min(ROUNDS,round+1)+' av '+ROUNDS+'. Hold deg på isen!'}},
pos:p=>{const q=G.find(q=>q.p===p);return q.y<-1?null:[q.x,q.y+3.6,q.z]},score:p=>{const q=G.find(q=>q.p===p);return q.pts+q.won/10-q.falls/100},free(){}}}};

/* ---------- sumo on snowballs ---------- */
games.sumo={name:'Nissesumo',rule:'Rull så ballen vokser, og dytt de andre ut av ringen! Den som leder har krone og gir to poeng.',how:'Spak = rull. Knapp = støt, men da blir ballen mindre',tune:'mix',time:60,stick:true,
build(root,PL,io){const n=PL.length,RR=8.8,H=1.3,MIN=.75,MAX=1.75;let R=RR;
const ring=group(root);add(ring,cyl(1,1.04,H,48),M.snow,0,H/2,0);const lip=new T.Group();ring.add(lip);const W=mat(0xffffff),RD=mat(0xe0313f,{emissive:0xb01020,emissiveIntensity:.35});for(let i=0;i<40;i++){const a=i/40*TAU;add(lip,box(.03,.18,.16),i%2?W:RD,Math.cos(a)*.985,H+.03,Math.sin(a)*.985,0,-a)}weld(lip);
const tx=canvasTex(512,512,g=>{g.fillStyle='#e9f1ff';g.fillRect(0,0,512,512);g.strokeStyle='#e0313f';g.lineWidth=10;for(const r of[60,170]){g.beginPath();g.arc(256,256,r,0,TAU);g.stroke()}g.fillStyle='#2460cc22';for(let i=0;i<120;i++){g.beginPath();g.arc(rnd(512),rnd(512),rnd(4,20),0,TAU);g.fill()}});
const face=add(ring,new T.CircleGeometry(.96,48),new T.MeshStandardMaterial({map:tx,roughness:.9}),0,H+.012,0,-Math.PI/2);face.castShadow=false;
for(let i=0;i<8;i++){const a=i/8*TAU+.2;if(Math.sin(a)>.5)continue;add(root,cyl(.12,.16,3,8),M.wood,Math.cos(a)*12.6,1.5,Math.sin(a)*11.2);add(root,sph(.36,10),M.warm,Math.cos(a)*12.6,3.1,Math.sin(a)*11.2);halo(root,Math.cos(a)*12.6,3.1,Math.sin(a)*11.2,4.5,0xffa84a,.45)}
const wrapT=c=>canvasTex(256,128,g=>{g.fillStyle='#f6faff';g.fillRect(0,0,256,128);g.fillStyle=c;for(let i=0;i<4;i++)g.fillRect(i*64+20,0,18,128);g.fillStyle='#b9cdf0';for(let i=0;i<40;i++){g.beginPath();g.arc(rnd(256),rnd(128),rnd(2,6),0,TAU);g.fill()}});
const G=PL.map((p,k)=>{const c=hex(COL[p.i]),b=add(root,sph(1,22),new T.MeshStandardMaterial({map:wrapT(COL[p.i]),roughness:.85})),f=nisse(root,c,0,0,0,1,{blob:false}),cr=crown(f.userData.head);cr.position.y=.42;cr.visible=false;return{p,i:p.i,k,x:0,z:0,y:0,vx:0,vz:0,vy:0,r:.95,a:0,out:0,inv:0,cd:0,hit:0,by:null,byT:0,pts:0,falls:0,bt:rnd(.8,2),side:pick([-1,1]),b,f,cr}});
function spawn(q,start){let x,z,best=-1;if(start){const a=(q.k+.5)/n*TAU+.5;x=Math.cos(a)*5.6;z=Math.sin(a)*5.6}else for(let i=0;i<14;i++){const a=rnd(TAU),r=rnd(R*.55),X=Math.cos(a)*r,Z=Math.sin(a)*r,d=Math.min(9,...G.filter(o=>o!==q&&!o.out).map(o=>hyp(o.x-X,o.z-Z)));if(d>best){best=d;x=X;z=Z}}Object.assign(q,{x,z,r:.95,y:start?0:3.2,vx:0,vz:0,vy:0,out:0,inv:start?0:1.5,by:null,byT:0,cd:.3,a:Math.atan2(-x,-z)})}
for(const q of G)spawn(q,true);let left=io.practice?null:60,done=0,said=0;const ax=new T.Vector3(),dq=new T.Quaternion();
const lead=()=>{const s=[...G].sort((a,b)=>b.pts-a.pts);return s[0].pts>1&&s[0].pts>s[1].pts?s[0]:null};
return{get note(){return said?'Ringen krymper!':''},balls:G,get left(){return left},get done(){return done>1.6},cam:{dir:[0,1,1],at:[0,.5,0],pts:[[-12.6,0,9.6],[12.6,0,9.6],[-12.6,3,-9.6],[12.6,3,-9.6]]},
step(dt){const over=left!==null&&left<=0;if(left!==null&&!over)left=Math.max(0,left-dt);if(over){if(!done)sfx('end');done+=dt}if(left!==null&&left<25&&!over){R=Math.max(5.6,R-dt*.16);if(!said){said=1;sfx('go');kick(.25)}}
const first=lead();for(const q of G){const taps=io.take(q.i),hum=io.human(q.i);q.cd-=dt;q.inv-=dt;q.byT-=dt;q.hit-=dt;
if(q.out){q.out+=dt;q.vy-=22*dt;q.y=Math.max(-H-q.r*2-1,q.y+q.vy*dt);q.x+=q.vx*dt;q.z+=q.vz*dt;if(q.out>1.5&&!over)spawn(q);continue}
if(q.y>0){q.vy-=24*dt;q.y=Math.max(0,q.y+q.vy*dt);if(q.y===0){q.vy=0;burst(q.x,H,q.z,12,'#ffffff',4)}}
let x=0,z=0,push=taps>0;if(over)push=false;else if(hum){const s=io.stick(q.i);x=s.x;z=s.y}else{push=false;q.bt-=dt;const t=nearest(G,q,o=>!o.out&&o.inv<=0),d0=hyp(q.x,q.z)||.01;if(t){const td=hyp(t.x,t.z)||.01,wx=t.x-t.x/td*(q.r+t.r)*.8,wz=t.z-t.z/td*(q.r+t.r)*.8,dx=wx-q.x,dz=wz-q.z,d=hyp(dx,dz)||1,ex=t.x-q.x,ez=t.z-q.z,e=hyp(ex,ez)||1,small=q.r<t.r*.8&&e>3;
if(small){x=-q.z/d0*q.side-q.x/R*.6;z=q.x/d0*q.side-q.z/R*.6}else if(d<1.1||d0<td-.4&&e<q.r+t.r+1.6){x=ex/e;z=ez/e;if(q.bt<0&&e<q.r+t.r+1.8&&q.r>MIN+.12){q.bt=rnd(1,2.6)*[1.7,1,.65][io.lvl];push=true}}else{x=dx/d;z=dz/d}}else{x=-q.z/d0*q.side;z=q.x/d0*q.side}
if(q.bt<-3){q.side*=-1;q.bt=1}const lk=[.4,.52,.62][io.lvl];if(hyp(q.x+q.vx*lk,q.z+q.vz*lk)>R-.4){x=-q.x/d0;z=-q.z/d0;if(d0>R*.8&&q.vx*q.x+q.vz*q.z>0&&q.cd<=0&&io.lvl&&q.r>1&&Math.random()<dt*4)push=true}}
const m=hyp(x,z);if(m>.15){const k=Math.min(1,m)/m,acc=15.5/Math.pow(q.r,.75)*(hum?1:[.82,.93,1][io.lvl]);q.vx+=x*k*acc*dt;q.vz+=z*k*acc*dt;q.a=Math.atan2(x,z)}const dr=Math.exp(-dt*(q.hit>0?.5:m>.15?1.55:2.1));q.vx*=dr;q.vz*=dr;
if(push&&q.cd<=0){if(q.r>MIN+.05){q.cd=.95;q.r=Math.max(MIN,q.r-.15);q.vx+=Math.sin(q.a)*8;q.vz+=Math.cos(q.a)*8;burst(q.x-Math.sin(q.a)*q.r,H+.4,q.z-Math.cos(q.a)*q.r,14,'#ffffff',5);if(hum)sfx('whoosh')}else if(hum){io.pop(q.i,'Rull først!');q.cd=.4}}
const v=hyp(q.vx,q.vz);q.x+=q.vx*dt;q.z+=q.vz*dt;if(q.y===0)q.r=Math.min(MAX,q.r+v*dt*.021);
if(v>.02){ax.set(q.vz/v,0,-q.vx/v);q.b.quaternion.premultiply(dq.setFromAxisAngle(ax,v*dt/q.r))}
if(hyp(q.x,q.z)>R+.1&&q.y<.5){if(over){q.vx*=.2;q.vz*=.2;continue}q.out=.01;q.vy=2.5;q.falls++;sfx('fall');io.buzz(q.i);kick(.15);const w=q.by;if(w&&q.byT>0&&!io.practice){const k=q===first?2:1;w.pts+=k;io.pop(w.i,'+'+k);io.stat(w.i,'dytt',1);sfx('good')}else if(!w||q.byT<=0)io.pop(q.i,'Oi!')}}
for(let a=0;a<n;a++)for(let b=a+1;b<n;b++){const p=G[a],q=G[b];if(p.out||q.out||p.inv>0||q.inv>0||p.y>1||q.y>1)continue;const dx=q.x-p.x,dz=q.z-p.z,d=hyp(dx,dz)||.01,mn=p.r+q.r;if(d>mn)continue;const nx=dx/d,nz=dz/d,mp=p.r**2.2,mq=q.r**2.2,o=mn-d,sp=mq/(mp+mq);p.x-=nx*o*sp;p.z-=nz*o*sp;q.x+=nx*o*(1-sp);q.z+=nz*o*(1-sp);const pf=p.vx*nx+p.vz*nz,qf=q.vx*nx+q.vz*nz,c=pf-qf;if(c<=0)continue;const j=c*2.15+1.4;p.vx-=nx*j*sp;p.vz-=nz*j*sp;q.vx+=nx*j*(1-sp);q.vz+=nz*j*(1-sp);
q.by=p;p.by=q;p.byT=q.byT=3;if(c>3){p.hit=Math.min(.5,c*.05*sp*2);q.hit=Math.min(.5,c*.05*(1-sp)*2);burst(p.x+nx*p.r,H+.9,p.z+nz*p.r,c>9?30:12,'#ffffff',c>9?8:5);sfx(c>9?'splat':'thud');if(c>9){kick(.25);io.buzz(p.i);io.buzz(q.i);p.r=Math.max(MIN,p.r-.1*sp*2);q.r=Math.max(MIN,q.r-.1*(1-sp)*2)}}}},
draw(t,dt){ring.scale.set(R,1,R);const f=lead();for(const q of G){const y=H+q.y;q.b.position.set(q.x,y+q.r,q.z);q.b.scale.setScalar(q.r);q.f.position.set(q.x,y+q.r*2-.06,q.z);let e=wrap(q.a-q.f.rotation.y);q.f.rotation.y+=e*Math.min(1,dt*10);const v=hyp(q.vx,q.vz),on=!(q.inv>0&&Math.sin(t*30)<-.4)&&q.y>-H-q.r*2-.9;q.b.visible=q.f.visible=on;pose(q.f,done?q===f?'cheer':'idle':q.out||q.hit>.15?'fall':v>.6?'walk':'idle',t*(1+v*.08),q.i);q.cr.visible=q===f}},
chip:p=>io.practice?'':G.find(q=>q.p===p).pts+' poeng',frac:p=>G.find(q=>q.p===p).pts/Math.max(5,...G.map(q=>q.pts)),
phone:p=>{const q=G.find(q=>q.p===p);return{m:'spak',l:'Støt!',t:q.out?'Ut av ringen! Straks tilbake':q===lead()?'Du leder! Alle vil ta deg':left!==null&&left<25?'Ringen krymper! Hold deg inne':q.r<.95?'Rull rundt, så vokser ballen':q.r>1.4?'Kjempeball! Dytt dem ut!':'Dytt de andre ut av ringen'}},
pos:p=>{const q=G.find(q=>q.p===p);return q.out>.7?null:[q.x,H+q.y+q.r*2+2.5,q.z]},score:p=>{const q=G.find(q=>q.p===p);return q.pts-q.falls/100},free(){}}}};
}
