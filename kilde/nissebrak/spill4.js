/* The race: a closed track that crosses itself, seen whole on one screen. The stick points where you want to go */
{
const {T,TAU,rnd,clamp,pick,COL,hex,sfx,M,mat,glow,add,sph,cyl,box,cone,rbox,group,weld,canvasTex,halo,nisse,pose,tree,star,crown,gift,burst,spark,PARTY,kick,games}=NB;
const hyp=Math.hypot,O=new T.Object3D(),N=300,HW=2.25,CR=.92,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),mod=i=>(i%N+N)%N;
const LAPS=5,PRE=['1.','2.','3.','4.'],ITEM={ball:'Snøball!',skall:'Slipp skall!',turbo:'Turbo!',stjerne:'Stjerne!'};
// closed courses. Both have a crossing in the middle, where the traffic meets
const COURSES=[t=>[17.2*Math.sin(t),7.9*Math.sin(2*t)],t=>[17.4*Math.sin(t)+.7*Math.sin(3*t),7.4*Math.sin(2*t)*(1-.16*Math.cos(t))],t=>[17*Math.sin(t)-1.5*Math.sin(3*t),7.6*Math.sin(2*t)+.9*Math.sin(4*t)]];
function course(){const f=pick(COURSES),mx=pick([-1,1]),mz=pick([-1,1]),raw=[],n=3000;let L=0,p=null;const cum=[];for(let k=0;k<=n;k++){const[x,z]=f(k/n*TAU+.62);const q=[x*mx,z*mz];if(p)L+=hyp(q[0]-p[0],q[1]-p[1]);cum.push(L);raw.push(q);p=q}
const P=[];let k=0;for(let i=0;i<N;i++){const s=i/N*L;while(cum[k+1]<s)k++;const u=(s-cum[k])/(cum[k+1]-cum[k]||1);P.push({x:raw[k][0]+(raw[k+1][0]-raw[k][0])*u,z:raw[k][1]+(raw[k+1][1]-raw[k][1])*u})}
P.forEach((a,i)=>{const b=P[mod(i+1)],c=P[mod(i-1)],d=hyp(b.x-c.x,b.z-c.z);a.tx=(b.x-c.x)/d;a.tz=(b.z-c.z)/d;a.nx=-a.tz;a.nz=a.tx;a.a=Math.atan2(a.tx,a.tz)});return{P,L,ds:L/N}}
let next=null;
games.rally={name:'Nisserally',rule:'Først over målstreken etter fem runder! Kjør på gavene for å få noe å kaste, og se opp i krysset.',how:'Spak = kjør dit du vil. Knapp = bruk det du har',tune:'mix',time:80,stick:true,
build(root,PL,io){if(io.practice||!next)next=course();const C=next.P,ds=next.ds,far=(x,z,i,w=22)=>{let m=99;for(let k=0;k<N;k++){const d=Math.min(mod(k-i),mod(i-k));if(d>w)m=Math.min(m,hyp(C[k].x-x,C[k].z-z))}return m};
// the road: one ribbon with ice, striped kerbs and a dashed line
const road=(y,a,b,m)=>{const v=[],ix=[],n=[];for(let i=0;i<=N;i++){const c=C[i%N];v.push(c.x+c.nx*a,y,c.z+c.nz*a,c.x+c.nx*b,y,c.z+c.nz*b);n.push(0,1,0,0,1,0);if(i<N){const k=i*2;ix.push(k,k+2,k+1,k+1,k+2,k+3)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setIndex(ix);const o=new T.Mesh(g,m);o.receiveShadow=true;root.add(o);return o};
road(.03,HW+1.25,-HW-1.25,M.snow);road(.05,HW+.35,-HW-.35,mat(0x4a5880,{roughness:.6}));
const st=group(root),W1=mat(0xffffff),R1=mat(0xe0313f,{emissive:0xb01020,emissiveIntensity:.35}),dash=mat(0xc8d6f4);
let run=0;for(let i=0;i<N;i++){const c=C[i];for(const s of[-1,1]){const x=c.x+c.nx*s*(HW+.62),z=c.z+c.nz*s*(HW+.62);if(far(x,z,i)<HW+1||C.some(o=>hyp(o.x-x,o.z-z)<HW+.45))continue;add(st,box(.5,.34,ds*1.35),(i/4|0)%2?W1:R1,x,.17,z,0,c.a).castShadow=false}if(i%10<4&&far(c.x,c.z,i)>HW)add(st,box(.16,.02,ds),dash,c.x,.065,c.z,0,c.a).castShadow=false}
for(let r=0;r<2;r++)for(let k=0;k<8;k++)add(st,box(HW*2/8,.02,.55),(k+r)%2?M.white:M.dark,C[0].x+C[0].nx*(k-3.5)*HW/4+C[0].tx*(r-.5)*.55,.075,C[0].z+C[0].nz*(k-3.5)*HW/4+C[0].tz*(r-.5)*.55,0,C[0].a).castShadow=false;
for(const s of[-1,1]){const x=C[0].x+C[0].nx*s*(HW+1.3),z=C[0].z+C[0].nz*s*(HW+1.3);for(let k=0;k<6;k++)add(st,cyl(.16,.16,.42,10),k%2?W1:R1,x,.2+k*.42,z);add(st,sph(.32,12),M.gold,x,2.75,z)}
// things to look at, never where they hide the cars
const free=(x,z,r)=>C.every(c=>hyp(c.x-x,c.z-z)>HW+r);for(const[x,z]of[[-9.6,.2],[9.6,-.2]])if(free(x,z,1.5)){const g=group(st,x,0,z,.62);add(g,sph(1.1),M.snow,0,.9,0);add(g,sph(.75),M.snow,0,2.3,0);add(g,cone(.12,.7,8),M.nose,0,2.35,.95,Math.PI/2);for(const s of[-1,1])add(g,sph(.1,8),M.dark,s*.25,2.55,.66);add(g,cyl(.5,.5,.7),M.dark,0,3.2,0);add(g,cyl(.8,.8,.1),M.dark,0,2.88,0)}
weld(st);for(const[x,z,s]of[[0,-8.6,.55],[-20.8,-7.6,.5],[20.8,-7.6,.5]])if(free(x,z,1.7*s+.6))tree(root,x,z,s);
// ice, arrows for speed, and presents
const slick=[],boost=[],boxes=[],spots=[40,75,112,190,226,262].filter(i=>far(C[i].x,C[i].z,i)>HW*2.2);
spots.forEach((i,k)=>{const c=C[i];if(k%2===0)for(const l of[-1.25,0,1.25]){const g=gift(root,pick([0xffc62e,0x57c878,0xc95cf0]),.62);boxes.push({x:c.x+c.nx*l,z:c.z+c.nz*l,g,t:0})}else if(k%4===1){const l=pick([-1,1])*1.05,e=C[mod(i+8)],x=e.x+e.nx*l,z=e.z+e.nz*l;boost.push({x,z});for(let q=0;q<3;q++)for(const s of[-1,1]){const o=add(root,box(.95,.05,.24),glow(0xffc020,1),x+e.tx*(q-1)*.62+e.nx*s*.3,.09,z+e.tz*(q-1)*.62+e.nz*s*.3,0,e.a+s*.7);o.castShadow=false}}
else{const l=pick([-1,1])*1.1,x=c.x+c.nx*l,z=c.z+c.nz*l;slick.push({x,z});const o=add(root,cyl(1.15,1.15,.02,20),mat(0xc6f1ff,{roughness:.08,emissive:0x62b8e8,emissiveIntensity:.5}),x,.08,z);o.castShadow=false}});
const order=PL.map((p,k)=>k).sort(()=>Math.random()-.5);
const G=PL.map((p,k)=>{const slot=order[k],i=mod(-6-(slot>>1)*7-(slot&1)*3),c=C[i],l=slot&1?1:-1,col=hex(COL[p.i]),g=group(root,0,0,0,1.12),b=group(g),m=mat(col,{emissive:col,emissiveIntensity:.3,roughness:.4});
add(b,rbox(1.25,.42,2.1,.14),m,0,.5,0);add(b,rbox(.95,.34,.75,.12),m,0,.62,1.05);add(b,rbox(1.4,.18,.3,.06),M.white,0,.42,1.5);add(b,rbox(1.3,.62,.26,.1),m,0,.95,-.95);for(const s of[-1,1]){add(b,sph(.15,10),M.warm,s*.42,.62,1.5);add(b,cyl(.09,.09,.5,8),M.grey,s*.32,.45,-1.2,Math.PI/2)}weld(b);
const wh=[[-.72,.85],[.72,.85],[-.72,-.75],[.72,-.75]].map(([x,z])=>{const w=group(g,x,.34,z);add(w,cyl(.36,.36,.3,14),M.dark,0,0,0,0,0,Math.PI/2);add(w,cyl(.16,.16,.33,8),M.white,0,0,0,0,0,Math.PI/2);return weld(w)});
const n=nisse(g,col,0,.42,-.25,.78,{blob:false}),cr=crown(n.userData.head);cr.position.y=.42;cr.visible=false;const beam=halo(g,0,.4,3,5,0xffd890,.3),aura=halo(g,0,1,0,6,0xffe25a,.8);aura.visible=false;
const hand=group(g,0,2.75,-.25),its={ball:add(hand,sph(.34,12),M.snow),skall:shell(hand),turbo:bolt(hand),stjerne:group(hand)};star(its.stjerne,.55);for(const q in its)its[q].visible=false;
return{p,i:p.i,k,x:c.x+c.nx*l*1.05,z:c.z+c.nz*l*1.05,vx:0,vz:0,a:c.a,at:i,prog:i>N/2?i-N:i,item:'',spin:0,inv:0,turbo:0,star:0,slip:0,end:0,wrong:0,back:0,hit:0,lap:0,bump:0,g,b,wh,n,cr,aura,beam,its,off:rnd(-.9,.9),bt:rnd(1,3),stuck:0,sk:rnd(.985,1.015)}});
function shell(p){const g=group(p);for(let i=0;i<4;i++){const a=i*TAU/4;add(g,rbox(.24,.09,.6,.04),orange,Math.sin(a)*.27,.05,Math.cos(a)*.27,0,a)}return weld(g)}
function bolt(p){const g=group(p);add(g,box(.17,.5,.14),M.gold,.1,.22,0,0,0,-.45);add(g,box(.17,.5,.14),M.gold,-.1,-.2,0,0,0,-.45);add(g,box(.42,.13,.14),M.gold);return weld(g)}
const balls=[],skins=[];let left=io.practice?null:80,done=0,out=0,said=0,rank=[...G];
const place=q=>rank.indexOf(q),sortUp=()=>{rank.sort((a,b)=>(a.end||99)-(b.end||99)||b.prog-a.prog)};sortUp();
const locate=(o,w)=>{let b=o.at,m=1e9;for(let k=-w;k<=w;k++){const j=mod(o.at+k),d=(C[j].x-o.x)**2+(C[j].z-o.z)**2;if(d<m){m=d;b=j}}let d=b-o.at;if(d>N/2)d-=N;if(d<-N/2)d+=N;o.at=b;return d};
function whirl(q,by,big){if(q.star>0||q.inv>0||q.end)return false;q.spin=1.05;q.inv=2.3;q.turbo=0;q.vx*=.25;q.vz*=.25;q.hit++;io.buzz(q.i);io.pop(q.i,'Au!');kick(.2);burst(q.x,1,q.z,24,big||'#ffffff',6);sfx('splat');if(by&&by!==q){io.stat(by.i,'velt',1);sfx('good')}return true}
function draw3(q){const r=place(q)/Math.max(1,G.length-1),u=Math.random();return r>.9?(u<.34?'stjerne':u<.72?'turbo':'ball'):r<.1?(u<.6?'skall':u<.85?'ball':'turbo'):(u<.45?'ball':u<.7?'turbo':u<.93?'skall':'stjerne')}
function use(q){const k=q.item;q.item='';q.bt=rnd(.8,2.4);if(k==='turbo'){q.turbo=1.5;sfx('go')}else if(k==='stjerne'){q.star=4.5;q.spin=0;sfx('perfect')}
else if(k==='skall'){const o=shell(root);o.scale.setScalar(1.5);const c=Math.sin(q.a),s=Math.cos(q.a);o.position.set(q.x-c*2,.1,q.z-s*2);skins.push({x:o.position.x,z:o.position.z,q,t:0,o});if(skins.length>8)root.remove(skins.shift().o);sfx('pop')}
else{const c=C[q.at],l=clamp((q.x-c.x)*c.nx+(q.z-c.z)*c.nz,-1.7,1.7),o=add(root,sph(.42,12),M.snow,q.x,.5,q.z);balls.push({x:q.x,z:q.z,at:q.at,s:q.at+1.6/ds,l,q,t:0,o});sfx('whoosh')}}
return{get note(){return said?'Siste runde!':''},track:next,cars:G,balls,skins,get left(){return left},get done(){return done>1.8},cam:{dir:[0,1.22,1],at:[0,0,0],pts:[[-20.4,0,11.7],[20.4,0,11.7],[-20.4,1,-11.7],[20.4,1,-11.7]]},
step(dt){const fin=G.filter(q=>q.end).length;if(left!==null&&!done){left=Math.max(0,left-dt);if(left<=0||fin===G.length){done=.01;sfx('end')}}if(done)done+=dt;const t=left===null?0:80-left;out+=dt;
for(const b of boxes)if(b.t>0)b.t-=dt;
for(const q of G){const taps=io.take(q.i),c=C[q.at];q.inv-=dt;q.star-=dt;q.turbo-=dt;q.slip-=dt;q.bump-=dt;
let sx=0,sz=0,go=taps>0;const hum=io.human(q.i)&&!q.end;
if(hum){const s=io.stick(q.i);sx=s.x;sz=s.y}
else{const e=C[mod(q.at+Math.round(4.6/ds))];let l=q.off;for(const s of skins)if(hyp(s.x-q.x,s.z-q.z)<6&&Math.abs((s.x-e.x)*e.nx+(s.z-e.z)*e.nz-l)<1.1)l=l>0?-1.3:1.3;const dx=e.x+e.nx*l-q.x,dz=e.z+e.nz*l-q.z,d=hyp(dx,dz)||1;sx=dx/d;sz=dz/d;q.bt-=dt;if(q.bt<0){if(q.item){const ah=rank[place(q)-1],near=ah&&ah.prog-q.prog<14/ds;go=q.item!=='ball'||near||q.bt<-4}if(!q.item)q.bt=rnd(1,3)}if(Math.random()<dt*.35)q.off=rnd(-1.3,1.3)}
if(q.end&&!io.practice){sx*=.45;sz*=.45;go=false}
const m=Math.min(1,hyp(sx,sz));
if(q.spin>0){q.spin-=dt;q.vx*=1-dt*2.2;q.vz*=1-dt*2.2}else{const f0=q.vx*Math.sin(q.a)+q.vz*Math.cos(q.a);if(m>.15){const e=wrap(Math.atan2(sx,sz)-q.a);q.a=wrap(q.a+clamp(e,-1,1)*Math.min(1,dt*(q.slip>0?2.4:6.2))*1.15);const lead=(place(q)/Math.max(1,G.length-1)-.5)*.07,bot=hum?1:([.86,.93,.985][io.lvl]*q.sk+lead),top=(q.star>0?15.6:q.turbo>0?17:12.2)*bot*(hum?1+Math.max(0,lead):1)*m*(Math.abs(e)>1.2?.62:1),acc=q.turbo>0?34:19,s=Math.sin(q.a),k=Math.cos(q.a),v=f0<top?Math.min(top,f0+acc*dt):Math.max(top,f0-12*dt),grip=1-Math.exp(-dt*(q.slip>0?1.1:5.2)),side=[q.vx-f0*s,q.vz-f0*k];q.vx=v*s+side[0]*(1-grip);q.vz=v*k+side[1]*(1-grip)}else{q.vx*=1-Math.min(1,dt*2.4);q.vz*=1-Math.min(1,dt*2.4)}
if(go&&q.item&&!done)use(q);else if(go&&hum&&taps)sfx('hm')}
q.x+=q.vx*dt;q.z+=q.vz*dt;const w=locate(q,10),k=C[q.at];q.prog+=w;const l=(q.x-k.x)*k.nx+(q.z-k.z)*k.nz,mx=HW-CR+.45;if(Math.abs(l)>mx){const s=Math.sign(l),vn=q.vx*k.nx+q.vz*k.nz;q.x-=k.nx*(l-s*mx);q.z-=k.nz*(l-s*mx);if(vn*s>0){q.vx-=k.nx*vn*1.25;q.vz-=k.nz*vn*1.25;const loss=Math.max(.4,1-dt*2.4);q.vx*=loss;q.vz*=loss;if(vn*s>6&&q.bump<=0){q.bump=.4;burst(q.x+k.nx*s,.5,q.z+k.nz*s,8,'#ffffff',4);if(hum)sfx('thud')}}}
const along=q.vx*k.tx+q.vz*k.tz;q.wrong=along<-2?q.wrong+dt:0;
for(const b of boxes)if(b.t<=0&&hyp(b.x-q.x,b.z-q.z)<1.35){b.t=4;burst(b.x,1,b.z,14,PARTY,5);if(!q.item&&!q.end){q.item=draw3(q);q.bt=rnd(.8,2.6);if(hum)sfx('ready')}}
for(const b of boost)if(hyp(b.x-q.x,b.z-q.z)<1.25&&q.turbo<.5&&q.spin<=0){q.turbo=.85;if(hum)sfx('whoosh')}
for(const b of slick)if(hyp(b.x-q.x,b.z-q.z)<1.25)q.slip=.55;
if(q.star>0||q.turbo>0)if(Math.random()<.6)spark(q.x-Math.sin(q.a)*1.4,.5,q.z-Math.cos(q.a)*1.4,rnd(-1,1),rnd(1,3),rnd(-1,1),q.star>0?pick(PARTY):'#ffb03a',.5);
const lp=Math.floor(q.prog/N);if(!io.practice&&!q.end&&lp>q.lap){q.lap=lp;if(lp>=LAPS){q.end=t;io.pop(q.i,PRE[fin]||'I mål!');burst(q.x,2,q.z,50,PARTY,8);sfx(fin?'good':'win');left=Math.min(left,9)}else{io.pop(q.i,lp===LAPS-1?'Siste runde!':'Runde '+(lp+1));if(lp===LAPS-1&&!said){said=1;sfx('go')}}}}
for(let a=0;a<G.length;a++)for(let b=a+1;b<G.length;b++){const p=G[a],q=G[b],dx=q.x-p.x,dz=q.z-p.z,d=hyp(dx,dz)||.01;if(d>CR*2)continue;const nx=dx/d,nz=dz/d,o=(CR*2-d)/2;p.x-=nx*o;p.z-=nz*o;q.x+=nx*o;q.z+=nz*o;if(p.star>0&&q.star<=0){if(whirl(q,p,PARTY))continue}else if(q.star>0&&p.star<=0){if(whirl(p,q,PARTY))continue}
const r=(p.vx-q.vx)*nx+(p.vz-q.vz)*nz;if(r<=0)continue;const j=r*.85;p.vx-=nx*j;p.vz-=nz*j;q.vx+=nx*j;q.vz+=nz*j;if(r>4&&p.bump<=0){p.bump=q.bump=.35;burst((p.x+q.x)/2,.8,(p.z+q.z)/2,r>12?26:10,['#ffd45e','#ffffff'],r>12?8:5);sfx(r>12?'crash':'thud');if(r>12){kick(.35);io.buzz(p.i);io.buzz(q.i);io.stat(p.i,'krasj',1);io.stat(q.i,'krasj',1)}}}
for(const b of balls){b.t+=dt;b.s+=21*dt/ds;const i=Math.floor(b.s),u=b.s-i,e=C[mod(i)],f=C[mod(i+1)];b.x=e.x+(f.x-e.x)*u+e.nx*b.l;b.z=e.z+(f.z-e.z)*u+e.nz*b.l;const tg=G.find(q=>q!==b.q&&!q.end&&hyp(q.x-b.x,q.z-b.z)<4.5&&Math.min(mod(q.at-mod(i)),mod(mod(i)-q.at))<14);if(tg)b.l+=clamp((tg.x-e.x)*e.nx+(tg.z-e.z)*e.nz-b.l,-dt*5,dt*5);for(const q of G)if(q!==b.q&&hyp(q.x-b.x,q.z-b.z)<CR+.45&&b.t<9&&!q.end){if(q.star<=0)whirl(q,b.q);b.t=9}if(b.t>2.2&&b.t<9)b.t=9;if(b.t>=9)burst(b.x,.6,b.z,10,'#ffffff',4)}
for(let i=balls.length;i--;)if(balls[i].t>=9){root.remove(balls[i].o);balls[i].o.geometry.dispose();balls.splice(i,1)}
for(let i=skins.length;i--;){const s=skins[i];s.t+=dt;const q=G.find(q=>hyp(q.x-s.x,q.z-s.z)<CR+.35&&(q!==s.q||s.t>1.2)&&!q.end);if(q&&(q.star>0||whirl(q,s.q,'#ff9a30'))){root.remove(s.o);skins.splice(i,1)}}
sortUp()},
draw(t,dt){for(const q of G){q.g.position.set(q.x,q.spin>0?Math.sin(clamp(q.spin,0,1)*Math.PI)*.5:0,q.z);q.g.rotation.y=q.a+(q.spin>0?q.spin/1.05*TAU*2:0);const v=hyp(q.vx,q.vz);q.b.position.y=Math.sin(t*31+q.k)*.015*Math.min(1,v/6);q.wh.forEach((w,k)=>{w.rotation.x+=v*dt*2.6;if(k<2)w.rotation.y=clamp(wrap(Math.atan2(q.vx,q.vz)-q.a)*(v>1?-1:0),-.5,.5)});pose(q.n,q.end?'cheer':q.spin>0?'fall':'idle',t,q.i);q.n.userData.body.rotation.z=clamp(wrap(q.a-Math.atan2(q.vx,q.vz))*(v>2?.3:0),-.3,.3);
q.cr.visible=!io.practice&&rank[0]===q;q.aura.visible=q.star>0;q.g.visible=!(q.inv>0&&q.spin<=0&&Math.sin(t*30)<-.4);for(const k in q.its)q.its[k].visible=q.item===k;if(q.its.stjerne.visible)q.its.stjerne.rotation.y=t*3}
for(const b of boxes){b.g.visible=b.t<=0;b.g.position.set(b.x,.75+Math.sin(t*3+b.x)*.12,b.z);b.g.rotation.y=t*1.4}for(const b of balls){b.o.position.set(b.x,.5,b.z);b.o.rotation.x=t*14}},
chip:p=>{const q=G.find(q=>q.p===p);return io.practice?'':q.end?PRE[place(q)]+' i mål':PRE[place(q)]+'  '+clamp(q.lap+1,1,LAPS)+'/'+LAPS},frac:p=>clamp(G.find(q=>q.p===p).prog/N/LAPS,0,1),
phone:p=>{const q=G.find(q=>q.p===p);return{m:'spak',l:ITEM[q.item]||'Kjør på en gave',t:q.end?'I mål som nummer '+(place(q)+1)+'!':q.spin>0?'Au!':q.wrong>.7?'Snu! Du kjører feil vei':q.star>0?'Stjerne! Kjør på de andre!':q.lap===LAPS-1?'Siste runde! Du ligger på '+(place(q)+1)+'. plass':'Runde '+clamp(q.lap+1,1,LAPS)+' av '+LAPS+', '+(place(q)+1)+'. plass'}},
pos:p=>{const q=G.find(q=>q.p===p);return[q.x,q.item?4.1:3.4,q.z]},score:p=>{const q=G.find(q=>q.p===p);return q.end?1e4-q.end:q.prog},free(){}}}};
const orange=mat(0xff8a1e,{emissive:0xd05a00,emissiveIntensity:.5});Object.assign(M,{orange});
}
