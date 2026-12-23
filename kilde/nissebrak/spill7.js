/* The roof is falling: every tile you step on disappears. Three roofs above each other, and the last one standing wins */
{
const {T,TAU,rnd,clamp,pick,COL,hex,sfx,M,mat,group,add,cyl,box,weld,nisse,pose,crown,burst,PARTY,kick,games}=NB;
const hyp=Math.hypot,SP=1.85,RUN=5.3,JUMP=8,GR=23,Y=[8.8,5,1.2],HOLD=.75,BACK=2.6;
games.tak={name:'Taket raser',rule:'Flisene du tråkker på, forsvinner! Løp og hopp. Du faller ned til taket under, og sistemann som er igjen, vinner.',how:'Spak = løp. Knapp = hopp',tune:'mix',stick:true,
build(root,PL,io){const n=PL.length,RAD=n===2?4:5,dum=new T.Object3D(),cc=new T.Color(),HOT=new T.Color(0xffc93e);
const TONE=[[0xe25563,0xf07f86],[0x4fae7c,0x7fcb9c],[0x5b9be6,0x8bbcf2]].map(l=>l.map(c=>new T.Color(c)));
const LV=Y.map((y,l)=>{const t=[],map=new Map();for(let a=-RAD;a<=RAD;a++)for(let b=-RAD;b<=RAD;b++)if(Math.abs(a+b)<=RAD){const o={k:t.length,a,b,l,x:SP*(a+b/2),z:SP*b*.866,s:0,t:0,c:TONE[l][((a-b)%3+3)%3?1:0]};t.push(o);map.set(a+','+b,o)}
const m=new T.MeshStandardMaterial({roughness:.6,transparent:true}),im=new T.InstancedMesh(new T.CylinderGeometry(SP*.555,SP*.5,.5,6),m,t.length);im.frustumCulled=false;im.castShadow=l>0;im.receiveShadow=true;im.setColorAt(0,HOT);root.add(im);return{y,t,map,im,m,op:1,crumb:0}});
// four posts hold it all up
const st=group(root),R=SP*(RAD+.9);for(let i=0;i<6;i++){const a=i/6*TAU;for(let k=0;k<11;k++)add(st,cyl(.2,.2,.95,8),k%2?M.white:M.red,Math.cos(a)*R,.45+k*.95,Math.sin(a)*R)}weld(st);
const tileAt=(L,x,z)=>{const b=z/(SP*.866),a=x/SP-b/2;let q=Math.round(a),r=Math.round(b);const s=Math.round(-a-b),dq=Math.abs(q-a),dr=Math.abs(r-b),ds=Math.abs(s+a+b);if(dq>dr&&dq>ds)q=-r-s;else if(dr>ds)r=-q-s;return L.map.get(q+','+r)};
const there=t=>t&&t.s<2,NB6=[[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,1]];
const free=(L,t)=>{let c=0;for(const[a,b]of NB6){const o=L.map.get((t.a+a)+','+(t.b+b));if(o&&!o.s)c++}return c},flood=(L,t)=>{const seen=new Set([t]),l=[t];while(l.length&&seen.size<24){const o=l.shift();for(const[a,b]of NB6){const e=L.map.get((o.a+a)+','+(o.b+b));if(e&&!e.s&&!seen.has(e)){seen.add(e);l.push(e)}}}return seen.size};
const G=PL.map((p,k)=>{const g=nisse(root,hex(COL[p.i]),0,0,0,1),cr=crown(g.userData.head);cr.position.y=.42;cr.visible=false;return{p,i:p.i,k,x:0,z:0,y:Y[0],l:0,vx:0,vz:0,vy:0,air:0,a:0,out:0,cd:0,to:null,tj:0,low:0,g,cr}});
const put=q=>{const a=(q.k+.5)/n*TAU+.4,r=SP*(RAD-1.4);Object.assign(q,{x:Math.cos(a)*r,z:Math.sin(a)*r,y:Y[0],l:0,vx:0,vz:0,vy:0,air:0,out:0});q.a=Math.atan2(-q.x,-q.z)};G.forEach(put);
let clock=0,done=0,outs=0,said='',grace=io.practice?0:.6;
const hitTile=(t,hold=HOLD)=>{if(!t||t.s)return false;t.s=1;t.t=hold;return true};
// two who fall from the same tile: the one who stayed longest on the roofs above wins
let win=null;const score=q=>(q.out||999)+q.low/1e4;
return{run:G,LV,get note(){return said},get left(){return null},get done(){return done>1.9},cam:{dir:[0,1.05,1],at:[0,3.5,0],pts:[[-R*.72,.6,R*.86],[R*.72,.6,R*.86],[-R-.4,Y[0]-1,0],[R+.4,Y[0]-1,0],[-R*.55,Y[0]+1.6,-R*.85],[R*.55,Y[0]+1.6,-R*.85]]},
step(dt){clock+=dt;if(done)done+=dt;const live=G.filter(q=>!q.out);
LV.forEach((L,l)=>{for(const t of L.t){if(t.s===1&&(t.t-=dt)<=0){t.s=2;t.t=0;if(Math.random()<.5)sfx('tick')}else if(t.s===2){t.t+=dt;if(io.practice&&t.t>BACK){t.s=0;t.t=0}}}
// when somebody has fallen through, the roof above goes too, so nobody hides up there. Late in the game everything comes down
if(!io.practice&&!done){const below=live.some(q=>q.l>l),here=live.some(q=>q.l===l),v=(below?here?2.6:40:0)+(here&&clock>40?(clock-40)*.45:0);L.crumb+=v*dt;while(L.crumb>1){L.crumb--;const o=L.t.filter(t=>!t.s);if(!o.length)break;hitTile(pick(o),here?.8:.15)}}});
for(const q of G){const taps=io.take(q.i),hum=io.human(q.i);q.cd-=dt;q.air-=dt;
if(q.out){if(!io.practice&&!done&&q.cd<=0&&(hum?taps>0:Math.random()<dt*.2)){const v=pick(live.filter(o=>o.l<3));if(v){const L=LV[v.l],t=L.t.filter(t=>!t.s&&hyp(t.x-v.x,t.z-v.z)<4.4&&hyp(t.x-v.x,t.z-v.z)>1.4);if(t.length){hitTile(pick(t),.7);q.cd=3;io.pop(q.i,'Knas!');io.stat(q.i,'knus',1);sfx('thud')}}}continue}
if(done&&q===win)continue;const L=LV[q.l],on=q.y===L?.y;let x=0,z=0,j=taps>0;if(done){j=false}else if(hum){const s=io.stick(q.i);x=s.x;z=s.y}
else if(L){j=false;const me=tileAt(L,q.x,q.z);if(on){if(q.to&&(q.to.l!==q.l||q.to.s||!me))q.to=null;
// stay until the tile is about to go, then pick the way that leaves most roof to run on
if(!q.to&&(!me||!there(me)||(me.s?me.t:HOLD)<[.62,.5,.44][io.lvl])){let best=-99;const at=me||{a:0,b:0},cand=[];if(me)for(const[a,b]of NB6){const t=L.map.get((me.a+a)+','+(me.b+b));if(t&&!t.s)cand.push([t,0])}if(cand.length<2)for(const t of L.t){const d=hyp(t.x-q.x,t.z-q.z);if(!t.s&&d>SP*1.3&&d<4.1)cand.push([t,1])}
for(const[t,jump]of cand){let v=Math.min(24,flood(L,t))-free(L,t)*.8-jump*2+rnd([9,4,1.5][io.lvl]);for(const o of live)if(o!==q&&o.l===q.l&&hyp(o.x-t.x,o.z-t.z)<1.8)v-=4;if(v>best){best=v;q.to=t;q.tj=jump}}if(q.to&&q.tj&&Math.random()>[.12,.05,.01][io.lvl])j=true}
if(q.to&&!q.tj&&!there(tileAt(L,(q.x+q.to.x)/2,(q.z+q.to.z)/2)))j=true}
if(q.to){const dx=q.to.x-q.x,dz=q.to.z-q.z,d=hyp(dx,dz)||1,f=Math.min(1,d*(on?2:1.2));if(d<.22&&on)q.to=null;else{x=dx/d*f;z=dz/d*f}}}
const m=hyp(x,z),k=m>.15?Math.min(1,m)/m:0,sp=RUN*(hum?1:[.88,.95,1][io.lvl]),a=Math.min(1,dt*(on?12:5));q.vx+=(x*k*sp-q.vx)*a;q.vz+=(z*k*sp-q.vz)*a;if(k)q.a=Math.atan2(x,z);
if(j&&on&&q.air<=0){q.vy=JUMP;q.y+=.02;q.air=.12;if(hum)sfx('whoosh')}
q.x+=q.vx*dt;q.z+=q.vz*dt;
if(L){const near=()=>{let t=tileAt(L,q.x,q.z);if(there(t))return t;let b=null,d=SP*.68;for(const o of L.t)if(o.s<2){const e=hyp(o.x-q.x,o.z-q.z);if(e<d){d=e;b=o}}return b};
if(q.y===L.y){const t=near();if(!t){q.y-=.01;q.vy=0}else if(clock>grace)hitTile(t)}
if(q.y!==L.y){const y0=q.y;q.vy-=GR*dt;q.y+=q.vy*dt;if(q.vy<=0&&y0>=L.y&&q.y<=L.y){const t=near();if(t){q.y=L.y;q.vy=0;hitTile(t)}}
if(q.y<L.y-1.1){q.l++;if(q.l===2)q.low=clock;if(io.practice&&q.l>1){put(q);continue}io.pop(q.i,q.l<3?'Ned!':'Ute!');sfx('fall');if(q.l<3)io.buzz(q.i)}}}
else{q.vy-=GR*dt;q.y+=q.vy*dt}
if(q.l>2&&q.y<-.2){q.y=0;q.vx=q.vz=0;burst(q.x,.5,q.z,46,'#ffffff',9);sfx('splat');io.buzz(q.i);kick(.3);if(io.practice)put(q);else if(!done){q.out=clock;outs++;q.cd=1.5}else q.out=clock}}
for(let a=0;a<n;a++)for(let b=a+1;b<n;b++){const p=G[a],q=G[b];if(p.out||q.out||Math.abs(p.y-q.y)>1.3)continue;const dx=q.x-p.x,dz=q.z-p.z,d=hyp(dx,dz)||.01;if(d<1.05){const o=(1.05-d)/2,v=1.6;p.x-=dx/d*o;p.z-=dz/d*o;q.x+=dx/d*o;q.z+=dz/d*o;p.vx-=dx/d*v;p.vz-=dz/d*v;q.vx+=dx/d*v;q.vz+=dz/d*v}}
if(!io.practice&&!done){const l=G.filter(q=>!q.out);said=l.length===2&&n>2?'To igjen!':'';if(l.length<=1){done=.01;sfx('win');win=[...G].sort((a,b)=>score(b)-score(a))[0];if(win.l>2)win.y=0;{const q=win;io.pop(q.i,'Vant!');burst(q.x,q.y+2.5,q.z,70,PARTY,10)}}}},
draw(t,dt){const low=Math.max(...G.map(q=>q.out?0:q.l));LV.forEach((L,l)=>{const want=low>l?.34:1;L.op+=(want-L.op)*Math.min(1,dt*5);L.m.opacity=L.op;L.im.castShadow=low<=l;for(const o of L.t){let y=L.y-.25,s=1;if(o.s===1)y-=.07+Math.sin(t*60+o.k)*.03;else if(o.s===2){const u=o.t;s=io.practice&&u>BACK-.3?1-(BACK-u)/.3:Math.max(0,1-u*1.9);y-=io.practice&&u>BACK-.3?0:u*u*9}dum.position.set(o.x,y,o.z);dum.scale.setScalar(Math.max(.0001,s));dum.updateMatrix();L.im.setMatrixAt(o.k,dum.matrix);L.im.setColorAt(o.k,o.s?HOT:o.c)}L.im.instanceMatrix.needsUpdate=true;L.im.instanceColor.needsUpdate=true});
const l=G.filter(q=>!q.out);for(const q of G){q.g.position.set(q.x,q.y,q.z);let e=(q.out?0:q.a)-q.g.rotation.y;q.g.rotation.y+=Math.atan2(Math.sin(e),Math.cos(e))*Math.min(1,dt*12);if(q.out){const s=n>1?(q.k-(n-1)/2)*2.4:0;q.x+=(s-q.x)*Math.min(1,dt*3);q.z+=(R+1.2-q.z)*Math.min(1,dt*3)}const fall=q.l>2||q.y<LV[q.l].y-.15;pose(q.g,q.out&&q!==win?'idle':q===win?'cheer':fall?'fall':q.y>LV[q.l].y?'cheer':hyp(q.vx,q.vz)>.8?'walk':'idle',t*1.3,q.i);q.cr.visible=q===win}},
chip:p=>{const q=G.find(q=>q.p===p);return io.practice?'':q.out?1+G.filter(o=>score(o)>score(q)).length+'. plass':['Øverst','Midten','Nederst'][Math.min(2,q.l)]},frac:p=>{const q=G.find(q=>q.p===p);return q.out?0:1-Math.min(2,q.l)*.3},
phone:p=>{const q=G.find(q=>q.p===p);return q.out&&!io.practice?{m:'spak',l:q.cd>0?'Vent …':'Knus en flis!',t:'Du er ute! Knus fliser under de andre'}:{m:'spak',l:'Hopp!',t:['Ikke stå stille!','Du falt ett tak ned. Løp!','Siste tak! Faller du nå, er du ute'][Math.min(2,q.l)]}},
pos:p=>{const q=G.find(q=>q.p===p);return[q.x,q.y+3.3,q.z]},score:p=>score(G.find(q=>q.p===p)),free(){}}}};
}
