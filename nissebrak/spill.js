/* The minigames. Each build(root,P,io) returns: step(dt), draw(t,dt), chip(p), phone(p), pos(p), score(p) (higher is better),
   left (seconds, or null), done. io gives input and effects: hold(i), take(i) = new presses, human(i), pop(i,text), lvl, practice, stat(i,key,n) */
{
const {T,TAU,rnd,clamp,lerp,pick,COL,hex,sfx,M,mat,glow,add,sph,cyl,box,cone,rbox,group,weld,canvasTex,halo,blob,label,nisse,pose,star,crown,gift,spark,burst,PARTY,kick,hemi,sun,sc,outdoors,games}=NB;
const gauss=()=>(Math.random()+Math.random()+Math.random()-1.5)/1.5,place4=(n,a)=>({2:[a[1],a[2]],3:[a[0]*.85,0,a[3]*.85],4:a})[n];
const LV=[1.5,1,.6];// how clumsy the computer gnomes are

/* ---------- 1: do not wake the farm gnome ---------- */
games.vekk={name:'Ikke vekk nissen',rule:'Hold inne for å liste deg mot grøten. Slipp før fjøsnissen åpner øynene!',how:'Hold inne = list deg fram',tune:'snik',time:75,
build(root,P,io){outdoors(false);sc.background=new T.Color(0x2a1712);const Z0=8.5,Z1=-8,L=Z0-Z1,xs=place4(P.length,[-7.5,-2.5,2.5,7.5]);
// the room
const planks=canvasTex(512,512,(g,w)=>{for(let i=0;i<8;i++){g.fillStyle=['#8a5832','#7f4f2c','#94613a','#865430'][i%4];g.fillRect(i*64,0,64,w);g.fillStyle='#3a1f1080';g.fillRect(i*64,0,3,w);g.fillStyle='#4a291655';for(let k=0;k<14;k++)g.fillRect(i*64+rnd(6,56),rnd(w),rnd(1,3),rnd(20,120));g.fillStyle='#3a1f10';g.fillRect(i*64,(i*170)%w,64,4)}});planks.wrapS=planks.wrapT=T.RepeatWrapping;planks.repeat.set(3,3);
const fl=add(root,new T.PlaneGeometry(40,40),new T.MeshStandardMaterial({map:planks,roughness:.8}),0,0,-2,-Math.PI/2);fl.castShadow=false;
const logs=mat(0x7c4626,{emissive:0x5a2f18,emissiveIntensity:.3}),stat=group(root);for(let i=0;i<12;i++)add(stat,cyl(.6,.6,40,8),logs,0,.6+i*1.1,-17,0,0,Math.PI/2).castShadow=false;
for(const x of[-13.5,13.5]){add(stat,box(4.4,4,.3),M.wood,x,7.2,-16.3);add(stat,box(3.6,3.2,.34),glow(0x3b5fb8,.7),x,7.2,-16.25);add(stat,box(.2,3.2,.4),M.white,x,7.2,-16.2);add(stat,box(3.6,.2,.4),M.white,x,7.2,-16.2);add(stat,box(4.8,.3,.9),M.snow,x,5.3,-16.1)}
// fairy lights and hearts on the wall
for(let i=0;i<22;i++){const x=-15.7+i*1.5;add(stat,sph(.2,8),glow([0xff5a4e,0xffd45e,0x57e08a,0x64b4ff][i%4],1.7),x,11.2-Math.sin((i%5)/4*Math.PI)*.8,-16).castShadow=false}
add(stat,rbox(24,.7,4,.15),M.plank,0,3,-11.4);for(const x of[-10.5,10.5])add(stat,box(.8,2.8,3),M.wood,x,1.4,-11.4);
// fireplace
add(stat,box(5,6,3),M.brick,-16.5,3,-13.5);add(stat,box(3,3,.4),M.dark,-16.5,2,-11.95);const fire=[0,1,2].map(i=>add(root,cone(.7-i*.12,1.8-i*.3,7),glow(i?0xffc33e:0xff7a1a,2),-16.5+(i-1)*.7,1.6,-11.6)),fg=halo(root,-16.5,2.2,-11,14,0xff8a30,.55);
weld(stat);
const lanes=xs.map((x,k)=>{const c=hex(COL[P[k].i]),r=add(root,box(3,.06,L+2),mat(c,{emissive:c,emissiveIntensity:.18}),x,.03,(Z0+Z1)/2);for(let i=0;i<8;i++)add(root,box(3,.02,.22),M.white,x,.075,Z0-i*L/7.2).castShadow=false;const b=group(root,x,3.35,-10.4);add(b,cyl(.85,.5,.7),mat(c,{emissive:c,emissiveIntensity:.25}),0,.35,0);add(b,cyl(.74,.74,.1),mat(0xfff0cf),0,.7,0);add(b,box(.35,.1,.35),mat(0xffd23e),0,.8,0);weld(b);return b});
// the farm gnome himself
const N=nisse(root,0xa32a2a,0,1.2,-14.6,3.1,{beard:mat(0xc9ccd6),blob:false}),nu=N.userData;nu.eyes.visible=false;const lids=group(nu.head),eyes=group(nu.head);for(const k of[-1,1]){add(lids,box(.15,.03,.05),M.dark,k*.17,.09,.4);add(eyes,sph(.13,12),glow(0xffffff,.9),k*.17,.1,.36);add(eyes,sph(.065,8),M.dark,k*.17,.1,.47)}
const zs=[0,1,2].map(i=>label(root,'z',1.4+i*.5,'#bcd0ff')),hm=label(root,'Hm?',3,'#ffd45e'),bang=label(root,'!',5,'#ff5a4e');hm.position.set(4.6,10,-13);bang.position.set(4.4,10,-13);
const G=P.map((p,k)=>({p,i:p.i,x:xs[k],pr:0,v:0,back:null,safe:false,fin:0,sn:0,want:false,bt:rnd(.2,.8),g:nisse(root,hex(COL[p.i]),xs[k],0,Z0,1.15)}));G.forEach(q=>q.g.rotation.y=Math.PI);
let st='sov',tm=2.2,open=0,done=0,left=io.practice?null:75,sneeze=0,forced=false,wake=0,snore=0;
const set=(s,t)=>{st=s;tm=t;open=0;for(const q of G){q.safe=false;if(!io.human(q.i)){if(s==='sov')q.bt=rnd(.15,.7),q.go=true;else if(s==='rørt'){q.bt=Math.random()<.1*LV[io.lvl]?9:rnd(.12,.5)*LV[io.lvl];q.go=false}else{q.bt=Math.min(q.bt,rnd(.02,.4)*LV[io.lvl]);q.go=false}}}};
const move=q=>io.human(q.i)?io.hold(q.i):q.want;
return{get left(){return left},get done(){return done>1.4},cam:{dir:[0,.58,1],at:[0,2.4,-3],pts:[[-10,0,10],[10,0,10],[-10,0,-10],[10,0,-10],[0,11.2,-14]]},
step(dt){if(left!==null)left=Math.max(0,left-dt);sneeze-=dt;tm-=dt;
if(st==='sov'){snore-=dt;if(snore<0){snore=1.9;sfx('snore')}if(tm<0){forced=false;set('rørt',rnd(.6,.95));sfx('hm')}}
else if(st==='rørt'){if(tm<0){if(!forced&&Math.random()<.28){set('sov',rnd(.8,2.4))}else{set('våken',rnd(1.1,1.9));sfx('wake')}}}
else{open+=dt;if(tm<0)set('sov',rnd(1.5,4)*(left!==null&&left<30?.75:1))}
for(const q of G){const i=q.i;if(!io.human(i)){q.bt-=dt;if(q.bt<0)q.want=!!q.go}
if(q.fin){if((io.human(i)?io.take(i):Math.random()<dt*.12)&&q.sn<=0&&sneeze<=0&&st==='sov'){q.sn=7;sneeze=3;forced=true;set('rørt',.75);sfx('hm');io.pop(i,'Atsjo!');io.stat(i,'nys',1);burst(q.x,3,Z1,14,'#ffffff',5)}q.sn-=dt;continue}io.take(i);
if(q.back){q.back.t+=dt/.95;q.pr=lerp(q.back.a,q.back.b,Math.min(1,q.back.t));if(q.back.t>=1){q.back=null;sfx('thud');burst(q.x,.3,Z0-q.pr*L,12,'#e8d0b0',4)}q.v=0;continue}
if(move(q)&&!q.safe){q.v=Math.min(1.35,Math.max(.55,q.v+dt*.42))}else q.v=Math.max(0,q.v-dt*6);
if(st==='våken'&&open>.3&&q.v>.15&&!q.safe){q.safe=true;q.back={a:q.pr,b:q.pr*.45,t:0};q.v=0;sfx('caught');kick(.3);io.pop(i,'Tatt!');io.stat(i,'tatt',1);io.buzz(i);burst(q.x,1.5,Z0-q.pr*L,20,[COL[i],'#ffffff'],7);continue}
q.pr=Math.min(1,q.pr+q.v*dt/L);if(q.v>.3&&Math.random()<dt*4)sfx('step');
if(q.pr>=1&&!q.fin){if(io.practice){q.pr=0;continue}q.fin=1+G.filter(o=>o.fin).length;q.tf=75-left;sfx('perfect');io.pop(i,q.fin===1?'Først på grøten!':'Framme!');burst(q.x,3,Z1,50,PARTY,9)}}
if(!io.practice&&(left<=0||G.filter(q=>!q.fin).length<=(P.length>1?1:0))){if(!done)sfx('end');done+=dt}},
draw(t,dt){const w=st==='våken'?1:0;wake+=(w-wake)*Math.min(1,dt*14);const h=st==='sov'?.62+Math.sin(t*1.6)*.05:st==='rørt'?.28+Math.sin(t*22)*.05:-.05;nu.head.rotation.x+=(h-nu.head.rotation.x)*Math.min(1,dt*16);nu.head.rotation.y=w?Math.sin(t*2.6)*.45:st==='rørt'?Math.sin(t*9)*.12:0;nu.body.scale.y=1+Math.sin(t*1.6)*(w?0:.02);nu.hat.rotation.z=Math.sin(t*1.6)*.08;lids.visible=!w;eyes.visible=!!w;eyes.scale.setScalar(1+wake*.25);nu.arms.forEach((a,k)=>a.rotation.z=(k?1:-1)*(.35+wake*.9));
zs.forEach((z,i)=>{const u=(t*.38+i/3)%1;z.visible=st==='sov';z.position.set(2.8+u*3+Math.sin(u*7)*.4,8.2+u*3.6,-13);z.material.opacity=Math.sin(u*Math.PI)});hm.visible=st==='rørt';bang.visible=!!w;bang.scale.set(10,5+Math.sin(t*16)*.4,1);
hemi.color.setRGB(lerp(1,1,wake),lerp(.86,.5,wake),lerp(.72,.42,wake));fire.forEach((f,i)=>f.scale.set(1,1+Math.sin(t*(9+i*3)+i)*.2,1));fg.material.opacity=.5+Math.sin(t*11)*.06;
for(const q of G){const z=Z0-q.pr*L,b=q.back;q.g.position.set(q.x,b?Math.sin(Math.min(1,b.t)*Math.PI)*2.4:0,z);q.g.rotation.y=b?Math.PI+b.t*TAU*2:q.fin?0:Math.PI;pose(q.g,b?'fall':q.fin?'cheer':q.v>.1?'walk':'idle',t*(.6+q.v*.5),q.i)}lanes.forEach((l,k)=>l.scale.setScalar(G[k].fin?1.25:1))},
chip:p=>{const q=G.find(q=>q.p===p);return q.fin?q.fin+'. plass':Math.round(q.pr*100)+' %'},frac:p=>G.find(q=>q.p===p).pr,
phone:p=>{const q=G.find(q=>q.p===p);return q.fin?{m:'knapp',l:'Nys!',t:q.sn>0?'Vent litt …':'Vekk nissen for de andre!'}:{m:'knapp',l:'Hold for å liste deg',t:q.back?'Tatt på fersken!':'Slipp når nissen rører på seg'}},
pos:p=>{const q=G.find(q=>q.p===p);return[q.x,3.6+(q.back?1.5:0),Z0-q.pr*L]},score:p=>{const q=G.find(q=>q.p===p);return q.fin?100-q.fin:q.pr},
free(){hemi.color.set(0xb4c4ff);sc.background=null;outdoors(true)}}}};

/* ---------- 2: stack the presents ---------- */
games.stabel={name:'Pakkestabling',rule:'Trykk for å slippe pakken. Bygg tårnet rett, så når du stjernen først!',how:'Trykk = slipp pakken',tune:'mix',time:75,
build(root,P,io){const xs=place4(P.length,[-10.5,-3.5,3.5,10.5]),GOAL=16,H=1,HW=1.2,BASE=.75;
const geo=rbox(1,1,1,.05),boxes=new T.InstancedMesh(geo,new T.MeshStandardMaterial({roughness:.6}),160),rib=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({color:0xffffff,roughness:.6}),320);for(const o of[boxes,rib]){o.castShadow=o.receiveShadow=true;o.frustumCulled=false;root.add(o)}boxes.setColorAt(0,new T.Color(1,1,1));
const O=new T.Object3D(),O2=new T.Object3D(),mx=new T.Matrix4(),cc=new T.Color();let n=0;
const put=(x,y,z,rz,rx,c,w=2.4,d=2)=>{if(n>=160)return;O.position.set(x,y,z);O.rotation.set(rx,0,rz);O.scale.set(w,H*.97,d);O.updateMatrix();boxes.setMatrixAt(n,O.matrix);boxes.setColorAt(n,c);O2.position.set(0,0,0);O2.scale.set(.16,1.03,1.03);O2.updateMatrix();rib.setMatrixAt(n*2,mx.multiplyMatrices(O.matrix,O2.matrix));O2.scale.set(1.03,1.03,.18);O2.updateMatrix();rib.setMatrixAt(n*2+1,mx.multiplyMatrices(O.matrix,O2.matrix));n++};
const G=P.map((p,k)=>{const x=xs[k],c=hex(COL[p.i]),s=group(root,x,0,0);add(s,rbox(3.2,.35,2.5,.1),M.plank,0,.56,0);for(const z of[-.9,.9]){add(s,cyl(.09,.09,4,8),M.gold,0,.12,z,0,0,Math.PI/2);for(const q of[-1.1,1.1])add(s,box(.14,.4,.14),M.wood,q,.3,z)}weld(s);blob(root,x,.05,0,6.5);
const post=group(root,x-2.9,0,-1.6);add(post,cyl(.07,.09,GOAL*H+BASE+1.5,8),M.white,0,(GOAL*H+BASE+1.5)/2,0);for(let i=0;i<GOAL;i+=2)add(post,cyl(.1,.1,.5,8),mat(c),0,BASE+i*H+.5,0);weld(post);const st=star(root,.95);st.position.set(x-2.9,GOAL*H+BASE+1.6,-1.6);
const rope=add(root,cyl(.04,.04,1,5),M.dark,x,0,0);rope.castShadow=false;return{p,i:p.i,x,st,rope,l:[],loose:[],sw:rnd(TAU),drop:null,wait:.4,streak:0,fin:0,fell:0,lean:0,last:0,aim:0,cols:[new T.Color(c),new T.Color(c).lerp(new T.Color(1,1,1),.32),new T.Color(c).multiplyScalar(.62)],g:nisse(root,c,x+2.5,0,1.7,.95)}});
let left=io.practice?null:75,done=0,clock=0;const top=q=>q.l.length?q.l[q.l.length-1].x:0,yOf=k=>BASE+(k+.5)*H,W=q=>1.8+Math.min(q.l.length,14)*.05;
const newAim=q=>{q.aim=top(q)+gauss()*1.25*LV[io.lvl]-top(q)*.3;q.think=rnd(.3,1.5)*LV[io.lvl]**.5};G.forEach(newAim);
function loose(q,it,y,vx){q.loose.push({x:it.x,y,z:0,vx,vy:rnd(1,4),vz:rnd(-1,3.5),r:0,vr:-vx*.7,rx:0,c:it.c,t:0});if(q.loose.length>18)q.loose.shift()}
function land(q,x){const dx=x-top(q),c=q.cols[(q.l.length+q.fell)%3];
if(Math.abs(dx)>(q.l.length?HW-.05:1.55)){loose(q,{x,c},yOf(q.l.length),Math.sign(dx)*rnd(2,4));sfx('bad');io.pop(q.i,'Bom!');q.streak=0;q.fell++;return}
const good=Math.abs(dx)<.17;q.l.push({x:good?top(q):x,c});sfx(good?'good':'thud');q.last=clock;burst(q.x+x,yOf(q.l.length-1)-.4,1,good?16:7,good?'#ffd45e':'#ffffff',good?5:3);
if(good){q.streak++;io.stat(q.i,'perfekt',1);if(q.streak%3===0&&q.l.length<GOAL){q.l.push({x:top(q),c:new T.Color(0xffc62e)});sfx('perfect');io.pop(q.i,'Gratis pakke!')}else io.pop(q.i,'Perfekt!')}else q.streak=0;
// does every package still carry the weight above it?
let worst=0;for(let k=-1;k<q.l.length-1;k++){let s=0;for(let j=k+1;j<q.l.length;j++)s+=q.l[j].x;const off=s/(q.l.length-1-k)-(k<0?0:q.l[k].x),lim=k<0?1.5:HW;worst=Math.max(worst,Math.abs(off)/lim);
if(Math.abs(off)>lim){const d=Math.sign(off);q.l.splice(k+1).forEach((it,j)=>loose(q,it,yOf(k+1+j),d*(1.5+j*.7)));sfx('crash');kick(.45);io.pop(q.i,'Raaas!');io.stat(q.i,'ras',1);io.buzz(q.i);q.streak=0;q.wait=1.1;worst=0;break}}q.lean=Math.max(0,worst-.45)*.16;
if(q.l.length>=GOAL){if(io.practice){q.l=[];return}q.fin=1;q.tf=clock;sfx('win');io.pop(q.i,'Stjernen!');burst(q.x,GOAL*H+2,1,70,PARTY,10)}}
const sx=q=>Math.sin(q.sw)*2.15;
return{get left(){return left},get done(){return done>1.8},cam:{dir:[0,.1,1],at:[0,7.4,0],pts:[[-13.9,0,2],[14.4,0,2],[0,GOAL+3.4,0]]},
step(dt){clock+=dt;const over=!io.practice&&(left<=0||G.some(q=>q.fin));if(left!==null&&!over)left=Math.max(0,left-dt);if(over){if(!done)sfx('end');done+=dt}
for(const q of G){const hit=io.take(q.i);for(const o of q.loose){o.t+=dt;o.vy-=20*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;o.r+=o.vr*dt;if(o.y<.5){o.y=.5;o.vy*=-.3;o.vx*=.6;o.vz*=.6;o.vr*=.5}}q.loose=q.loose.filter(o=>o.t<2.4);
if(over)continue;if(q.drop){q.drop.v+=60*dt;q.drop.y-=q.drop.v*dt;const y=yOf(q.l.length);if(q.drop.y<=y){const x=q.drop.x;q.drop=null;q.wait=Math.max(q.wait,.22);land(q,x);newAim(q);/* the next one swings in from the edge, so hammering the button only misses */q.edge=-(q.edge||1);q.sw=q.edge*Math.PI/2}continue}
if(q.wait>0){q.wait-=dt;continue}const o=sx(q);q.sw+=W(q)*dt;let go=hit>0;if(!io.human(q.i)){q.think-=dt;const a=clamp(q.aim,-1.9,1.9);go=q.think<0&&(o-a)*(sx(q)-a)<=0}
if(go){q.drop={x:sx(q),y:yOf(q.l.length)+2.1,v:4};sfx('whoosh')}}},
draw(t){n=0;for(const q of G){const lean=Math.sin(t*2.3+q.i)*q.lean;q.l.forEach((it,k)=>{const a=lean*(k/6);put(q.x+it.x+a*k*.5,yOf(k),0,-a*.3,0,it.c)});for(const o of q.loose)put(q.x+o.x,o.y,o.z,o.r,o.r*.4,o.c);
const y=yOf(q.l.length)+2.1,show=!q.fin&&!done&&!q.drop&&q.wait<=0,x=sx(q),nc=q.cols[(q.l.length+q.fell)%3];if(show)put(q.x+x,y,0,Math.cos(q.sw)*.1,0,nc);if(q.drop)put(q.x+q.drop.x,q.drop.y,0,0,0,nc);q.rope.visible=show;if(show){q.rope.position.set(q.x+x,y+2.5,0);q.rope.scale.y=4}
q.st.rotation.y=t*1.5;q.st.scale.setScalar(q.fin?1.7+Math.sin(t*8)*.2:1);q.g.rotation.y=-.5;pose(q.g,q.fin?'cheer':q.loose.length?'sad':'idle',t,q.i)}
boxes.count=n;rib.count=n*2;boxes.instanceMatrix.needsUpdate=rib.instanceMatrix.needsUpdate=true;boxes.instanceColor.needsUpdate=true},
chip:p=>{const q=G.find(q=>q.p===p);return q.fin?'Stjernen!':q.l.length+' av '+GOAL},frac:p=>G.find(q=>q.p===p).l.length/GOAL,
phone:p=>{const q=G.find(q=>q.p===p);return{m:'knapp',l:'Slipp pakken',t:q.fin?'Du nådde stjernen!':q.lean>.03?'Det svaier! Bygg andre veien':q.l.length+' av '+GOAL+' pakker'}},
pos:p=>{const q=G.find(q=>q.p===p);return[q.x,yOf(q.l.length)+(q.l.length>11?-3:3.2),1.5]},score:p=>{const q=G.find(q=>q.p===p);return q.l.length+(q.fin?1:0)-q.last/1000},free(){}}}};

/* ---------- the final: last gnome on the chimney ---------- */
games.pipe={name:'Siste nisse på pipa',rule:'Pipene synker! Trykk fort når det kommer en gave eller stjerne. Ikke trykk på kull!',how:'Gave og stjerne = trykk. Kull = ikke trykk!',tune:'snik',time:0,final:true,
build(root,P,io){const xs=place4(P.length,[-10,-5,5,10]),top=Math.max(1,...P.map(p=>p.pts||0)),Y=1.25,MAX=7.4;
const bricks=canvasTex(256,1024,(g,w,h)=>{g.fillStyle='#c9b8ae';g.fillRect(0,0,w,h);for(let y=0;y<32;y++)for(let x=-1;x<4;x++){g.fillStyle=pick(['#a84c3a','#9c4435','#b35a45','#93402f']);g.fillRect(x*64+(y%2)*32+2,y*32+2,60,28)}});
const G=P.map((p,k)=>{const g=group(root,xs[k],0,0),c=hex(COL[p.i]);add(g,box(2.6,14,2.6),new T.MeshStandardMaterial({map:bricks,roughness:.85}),0,-7,0);const cap=group(g);add(cap,rbox(3.1,.5,3.1,.1),mat(c,{emissive:c,emissiveIntensity:.3}),0,-.25,0);add(cap,rbox(2.9,.28,2.9,.12),M.snow,0,.1,0);weld(cap);blob(root,xs[k],.06,0,6.5);
return{p,i:p.i,x:xs[k],g,h:3.4+3*(p.pts||0)/top,sh:0,lock:0,used:false,out:0,cd:0,v:0,n:nisse(root,c,xs[k],0,0,1.15,{blob:false}),cr:null}});
if(!io.practice&&P.some(p=>p.pts)){const m=Math.max(...G.map(q=>q.p.pts||0));for(const q of G)if((q.p.pts||0)===m){q.cr=crown(q.n.userData.head);q.cr.position.y=.42;q.cr.scale.setScalar(1.1)}}
const pipe=group(root,0,0,1);add(pipe,box(3,2.2,3),new T.MeshStandardMaterial({map:bricks,roughness:.85}),0,1.1,0);add(pipe,rbox(3.5,.5,3.5,.1),M.snow,0,2.3,0);blob(root,0,.06,1,7);
const it={gave:gift(root,0xd9304a,1.7),kull:group(root),stjerne:group(root)};for(let i=0;i<6;i++)add(it.kull,new T.IcosahedronGeometry(rnd(.7,1),0),M.coal,Math.cos(i*1.05)*.75,rnd(-.4,.5),Math.sin(i*1.05)*.75,i,i);weld(it.kull);star(it.stjerne,1.7);
const ring=halo(root,0,6,.2,9,0xffffff,.7),no=label(root,'KULL!',2.6,'#ff6a5a'),yes=label(root,'TRYKK!',2.6,'#ffd45e');let cur='',tm=1.6,age=0,after=0,first=0,clock=0,done=0,balls=[],lastK=0;
for(const k in it)it[k].visible=false;ring.visible=no.visible=yes.visible=false;const alive=()=>G.filter(q=>!q.out);
const next=()=>{cur='';age=0;after=.3;tm=rnd(.8,2.1)*Math.max(.62,1-clock/140)};
return{left:null,get done(){return done>2.4},cam:{dir:[0,.2,1],at:[0,5,0],pts:[[-12.4,0,3],[12.4,0,3],[0,12.6,0]]},
step(dt){clock+=dt;after-=dt;tm-=dt;age+=dt;const live=alive();if(!io.practice&&live.length<=1&&P.length>1||!live.length){if(!done){sfx('win');live[0]&&burst(live[0].x,live[0].h*Y+2,1,90,PARTY,11)}done+=dt;G.forEach(q=>io.take(q.i));return}
if(!cur&&tm<0){const r=Math.random();cur=lastK<2&&r<.3?'kull':r>.86?'stjerne':'gave';lastK=cur==='kull'?lastK+1:0;age=0;first=0;tm=Math.max(.95,1.35-clock/160);for(const q of G){q.used=false;const good=cur!=='kull';q.bt=good?(Math.random()<.07*LV[io.lvl]?9:rnd(.3,.62)*(.72+LV[io.lvl]*.28)):Math.random()<.11*LV[io.lvl]?rnd(.35,.7):9}sfx('pop')}
else if(cur&&tm<0)next();
const sink=io.practice?0:.1+clock*.0052;
for(const q of G){if(q.out){q.cd-=dt;const hit=io.human(q.i)?io.take(q.i):Math.random()<dt*.25;if(hit&&q.cd<=0&&live.length>1){q.cd=2.8;const o=[...live].sort((a,b)=>b.h-a.h)[0];balls.push({a:q,b:o,t:0,m:add(root,sph(.35,10),M.snow)});sfx('whoosh')}continue}
q.lock-=dt;q.h-=sink*dt;const hits=io.take(q.i),hit=io.human(q.i)?hits>0:cur&&!q.used&&age>q.bt;
if(hit&&q.lock<=0){if(!cur){if(after<0&&tm>.08){q.h-=.28;q.lock=.7;io.pop(q.i,'For tidlig!');sfx('bad')}}
else if(!q.used){q.used=true;if(cur==='kull'){q.h-=.95;q.lock=.6;io.pop(q.i,'Kull!');io.stat(q.i,'kull',1);io.buzz(q.i);sfx('bad');kick(.25);burst(q.x,q.h*Y+1,1,22,'#2b2933',6)}
else{const g=[.72,.6,.5,.42][first]*(cur==='stjerne'?1.7:1);first++;q.h=Math.min(MAX,q.h+g);sfx(first===1?'perfect':'good');io.pop(q.i,first===1?'Raskest!':'+');if(first===1)io.stat(q.i,'rask',1);burst(q.x,q.h*Y+.5,1,14,COL[q.i],5)}}}}
if(!io.practice)for(const q of G.filter(q=>!q.out&&q.h<=0).sort((a,b)=>a.h-b.h)){if(alive().length<=1)break;q.out=P.length-G.filter(o=>o.out).length;q.cd=1.5;q.v=7;sfx('fall');io.pop(q.i,'Ned i snøen!');io.buzz(q.i);kick(.5);burst(q.x,.6,1,50,'#ffffff',9)}
if(io.practice)for(const q of G)q.h=clamp(q.h,2,MAX);
for(const b of balls){b.t+=dt/.55;if(b.t>=1){root.remove(b.m);if(!b.b.out){b.b.h=Math.max(.02,b.b.h-.24);sfx('splat');io.pop(b.b.i,'Splæsj!');burst(b.b.x,b.b.h*Y+1.6,1,18,'#ffffff',5)}}}balls=balls.filter(b=>b.t<1)},
draw(t,dt){for(const q of G){q.sh+=(q.h-q.sh)*Math.min(1,dt*7);const y=Math.max(-.4,q.sh*Y);q.g.position.y=q.out?Math.max(-1.2,q.g.position.y-dt*3):y;if(q.out){const z=q.n.position.z;q.n.position.set(q.x,0,Math.min(4,z+dt*6));pose(q.n,q.cd>1.9?'cheer':'idle',t,q.i)}else{q.n.position.set(q.x,y+.22,0);pose(q.n,done?'cheer':q.h<1.2?'fall':'idle',t,q.i)}}
for(const k in it){const o=it[k],v=cur===k;o.visible=v;if(v){const u=Math.min(1,age/.16);o.position.set(0,lerp(2,6,u)+Math.sin(t*4)*.12,1);o.scale.setScalar((k==='gave'?1.7:1.35)*lerp(.3,1,u));o.rotation.y=k==='stjerne'?Math.sin(t*3)*.5:t*1.4}}
ring.visible=!!cur;ring.position.y=6;ring.material.color.set(cur==='kull'?0xff3a2a:cur==='stjerne'?0xffd23e:0xffffff);no.visible=cur==='kull';yes.visible=!!cur&&cur!=='kull';no.position.set(0,9.4,1);yes.position.set(0,9.4,1);
for(const b of balls){const y0=1.5,y1=b.b.h*Y+1.5;b.m.position.set(lerp(b.a.x,b.b.x,b.t),lerp(y0,y1,b.t)+Math.sin(b.t*Math.PI)*3,lerp(4,.5,b.t))}},
chip:p=>{const q=G.find(q=>q.p===p);return q.out?q.out+'. plass':Math.max(0,q.h).toFixed(1).replace('.',',')+' m'},frac:p=>{const q=G.find(q=>q.p===p);return q.out?0:q.h/MAX},
phone:p=>{const q=G.find(q=>q.p===p);return q.out?{m:'knapp',l:'Kast snøball',t:q.cd>0?'Lager snøball …':'Tref den som står høyest!'}:{m:'knapp',l:'Trykk!',t:'Gave: trykk. Kull: la være!'}},
pos:p=>{const q=G.find(q=>q.p===p);return[q.x,(q.out?0:Math.max(0,q.sh*Y))+3.9,q.out?4:0]},score:p=>{const q=G.find(q=>q.p===p);return q.out?-q.out:q.h},free(){}}}};
games.broyt={name:'Brøytekrigen',rule:'Brøyt mest mulig snø i din farge. Lukk en ring, så blir alt inni ditt!',how:'Venstre og høyre = sving',tune:'mix',frame:true};
}
