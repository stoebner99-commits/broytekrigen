/* The roof is falling: every tile you step on disappears. Three rounds, one roof at a time, so that everybody is always on the same one */
{
const {T,TAU,rnd,clamp,pick,COL,hex,sfx,M,mat,group,add,cyl,box,weld,nisse,pose,crown,burst,PARTY,kick,games}=NB;
const hyp=Math.hypot,SP=1.85,RUN=5.3,JUMP=8,GR=23,TOP=4.4,ROUNDS=3,HOLD=.75,BACK=2.6;
games.tak={name:'Taket raser',rule:'Flisene du tråkker på, forsvinner! Løp og hopp. Sistemann på taket vinner runden. Tre runder, og et nytt tak hver gang.',how:'Spak = løp. Knapp = hopp',tune:'mix',stick:true,
build(root,PL,io){const n=PL.length,RAD=n===2?4:5,dum=new T.Object3D(),cc=new T.Color(),HOT=new T.Color(0xffc93e);
const TONE=[[0xe25563,0xf07f86],[0x4fae7c,0x7fcb9c],[0x5b9be6,0x8bbcf2]].map(l=>l.map(c=>new T.Color(c)));
const LV=TONE.map((_,l)=>{const y=TOP;const t=[],map=new Map();for(let a=-RAD;a<=RAD;a++)for(let b=-RAD;b<=RAD;b++)if(Math.abs(a+b)<=RAD){const o={k:t.length,a,b,l,x:SP*(a+b/2),z:SP*b*.866,s:0,t:0,c:TONE[l][((a-b)%3+3)%3?1:0]};t.push(o);map.set(a+','+b,o)}
const m=new T.MeshStandardMaterial({roughness:.6}),im=new T.InstancedMesh(new T.CylinderGeometry(SP*.555,SP*.5,.5,6),m,t.length);im.frustumCulled=false;im.castShadow=true;im.receiveShadow=true;im.setColorAt(0,HOT);root.add(im);return{y,t,map,im,m,crumb:0}});
// posts hold it up
const st=group(root),R=SP*(RAD+.9);for(let i=0;i<6;i++){const a=i/6*TAU;for(let k=0;k<6;k++)add(st,cyl(.2,.2,.95,8),k%2?M.white:M.red,Math.cos(a)*R,.45+k*.95,Math.sin(a)*R)}weld(st);
const tileAt=(L,x,z)=>{const b=z/(SP*.866),a=x/SP-b/2;let q=Math.round(a),r=Math.round(b);const s=Math.round(-a-b),dq=Math.abs(q-a),dr=Math.abs(r-b),ds=Math.abs(s+a+b);if(dq>dr&&dq>ds)q=-r-s;else if(dr>ds)r=-q-s;return L.map.get(q+','+r)};
const there=t=>t&&t.s<2,NB6=[[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,1]];
const free=(L,t)=>{let c=0;for(const[a,b]of NB6){const o=L.map.get((t.a+a)+','+(t.b+b));if(o&&!o.s)c++}return c},flood=(L,t)=>{const seen=new Set([t]),l=[t];while(l.length&&seen.size<24){const o=l.shift();for(const[a,b]of NB6){const e=L.map.get((o.a+a)+','+(o.b+b));if(e&&!e.s&&!seen.has(e)){seen.add(e);l.push(e)}}}return seen.size};
const G=PL.map((p,k)=>{const g=nisse(root,hex(COL[p.i]),0,0,0,1),cr=crown(g.userData.head);cr.position.y=.42;cr.visible=false;return{p,i:p.i,k,x:0,z:0,y:TOP,vx:0,vz:0,vy:0,air:0,a:0,out:0,down:false,cd:0,to:null,tj:0,pts:0,won:0,alive:0,g,cr}});
let cur=0,round=0,phase='kjor',pt=0,clock=0,done=0,outs=0,grace=0;
const put=(q,slot=q.k)=>{const L=LV[cur],a=(slot+.5)/n*TAU+.4,r=SP*(RAD-1.4),x=Math.cos(a)*r,z=Math.sin(a)*r,t=L.t.filter(t=>!t.s).sort((a,b)=>hyp(a.x-x,a.z-z)-hyp(b.x-x,b.z-z))[0]||{x,z};Object.assign(q,{x:t.x,z:t.z,y:TOP,vx:0,vz:0,vy:0,air:0,out:0,down:false,to:null,cd:0});q.a=Math.atan2(-q.x,-q.z)};
// the first roof is whole, the second has a hole in the middle, the third has gaps all over
const fresh=()=>{cur=round%3;clock=0;outs=0;phase='kjor';grace=io.practice?0:1;LV.forEach((L,l)=>{L.im.visible=l===cur;L.crumb=0});const L=LV[cur],o=G.map((_,i)=>i).sort(()=>Math.random()-.5);
for(const t of L.t){const d=Math.max(Math.abs(t.a),Math.abs(t.b),Math.abs(t.a+t.b));t.s=0;t.t=0;if(cur===1&&d<2||cur===2&&d<RAD-1&&((t.a-t.b)%3+3)%3===0&&(t.a+2*t.b+30)%2===0){t.s=2;t.t=9}t.gap=t.s===2}G.forEach((q,k)=>put(q,o[k]))};
fresh();const hitTile=(t,hold=HOLD)=>{if(!t||t.s)return false;t.s=1;t.t=hold;return true};
const score=q=>q.pts+q.won/10+q.alive/1e4;let win=null;const ups=()=>G.filter(q=>!q.down);
return{run:G,LV,get note(){return round&&!done&&phase==='kjor'?round===ROUNDS-1?'Siste tak!':'Tak '+(round+1):''},get left(){return null},get done(){return done>1.9},cam:{dir:[0,1.05,1],at:[0,2.5,0],pts:[[-R*.6,1.6,R*.86],[R*.6,1.6,R*.86],[-R-.4,TOP,0],[R+.4,TOP,0],[-R*.55,TOP+2.6,-R*.85],[R*.55,TOP+2.6,-R*.85],[-3,0,R+1.9],[3,0,R+1.9]]},
step(dt){clock+=dt;if(done)done+=dt;const L=LV[cur],live=ups();if(phase==='slutt'&&!done&&(pt-=dt)<=0){fresh();return}
for(const t of L.t){if(t.s===1&&(t.t-=dt)<=0){t.s=2;t.t=0;if(Math.random()<.5)sfx('tick')}else if(t.s===2){t.t+=dt;if(io.practice&&!t.gap&&t.t>BACK){t.s=0;t.t=0}}}
// nobody can hold out for ever: after a while the roof crumbles by itself
if(!io.practice&&phase==='kjor'&&clock>13){L.crumb+=(clock-13)*.5*dt;while(L.crumb>1){L.crumb--;const o=L.t.filter(t=>!t.s);if(!o.length)break;hitTile(pick(o),.8)}}
const fell=[];
for(const q of G){const taps=io.take(q.i),hum=io.human(q.i);q.cd-=dt;q.air-=dt;
if(q.out){if(!io.practice&&phase==='kjor'&&q.cd<=0&&(hum?taps>0:Math.random()<dt*.2)){const v=pick(live);if(v){const t=L.t.filter(t=>!t.s&&hyp(t.x-v.x,t.z-v.z)<4.4&&hyp(t.x-v.x,t.z-v.z)>1.4);if(t.length){hitTile(pick(t),.7);q.cd=3;io.pop(q.i,'Knas!');io.stat(q.i,'knus',1);sfx('thud')}}}continue}
const over=phase==='slutt';if(over&&!q.down)continue;const on=q.y===TOP;let x=0,z=0,j=taps>0;if(over||q.down){j=false}else if(hum){const s=io.stick(q.i);x=s.x;z=s.y}
else{j=false;const me=tileAt(L,q.x,q.z);if(on){if(q.to&&(q.to.s||!me))q.to=null;
// stay until the tile is about to go, then pick the way that leaves most roof to run on
if(!q.to&&(!me||!there(me)||(me.s?me.t:HOLD)<[.62,.5,.44][io.lvl])){let best=-99;const at=me||{a:0,b:0},cand=[];if(me)for(const[a,b]of NB6){const t=L.map.get((me.a+a)+','+(me.b+b));if(t&&!t.s)cand.push([t,0])}if(cand.length<2)for(const t of L.t){const d=hyp(t.x-q.x,t.z-q.z);if(!t.s&&d>SP*1.3&&d<4.1)cand.push([t,1])}
for(const[t,jump]of cand){let v=Math.min(24,flood(L,t))-free(L,t)*.8-jump*2+rnd([9,4,1.5][io.lvl]);for(const o of live)if(o!==q&&hyp(o.x-t.x,o.z-t.z)<1.8)v-=4;if(v>best){best=v;q.to=t;q.tj=jump}}if(q.to&&q.tj&&Math.random()>[.12,.05,.01][io.lvl])j=true}
if(q.to&&!q.tj&&!there(tileAt(L,(q.x+q.to.x)/2,(q.z+q.to.z)/2)))j=true}
if(q.to){const dx=q.to.x-q.x,dz=q.to.z-q.z,d=hyp(dx,dz)||1,f=Math.min(1,d*(on?2:1.2));if(d<.22&&on)q.to=null;else{x=dx/d*f;z=dz/d*f}}}
const m=hyp(x,z),k=m>.15?Math.min(1,m)/m:0,sp=RUN*(hum?1:[.88,.95,1][io.lvl]),a=Math.min(1,dt*(on?12:5));q.vx+=(x*k*sp-q.vx)*a;q.vz+=(z*k*sp-q.vz)*a;if(k)q.a=Math.atan2(x,z);
if(j&&on&&q.air<=0){q.vy=JUMP;q.y+=.02;q.air=.12;if(hum)sfx('whoosh')}
q.x+=q.vx*dt;q.z+=q.vz*dt;
const near=()=>{let t=tileAt(L,q.x,q.z);if(there(t))return t;let b=null,d=SP*.68;for(const o of L.t)if(o.s<2){const e=hyp(o.x-q.x,o.z-q.z);if(e<d){d=e;b=o}}return b};
if(q.y===TOP&&!q.down){const t=near();if(!t){q.y-=.01;q.vy=0}else if(clock>grace)hitTile(t)}
if(q.y!==TOP){const y0=q.y;q.vy-=GR*dt;q.y+=q.vy*dt;if(!q.down&&q.vy<=0&&y0>=TOP&&q.y<=TOP){const t=near();if(t){q.y=TOP;q.vy=0;hitTile(t)}}
if(!q.down&&q.y<TOP-1.1){if(phase==='kjor')fell.push(q);q.down=true;sfx('fall')}}
if(q.y<.02&&q.down){q.y=0;q.vx=q.vz=q.vy=0;burst(q.x,.5,q.z,46,'#ffffff',9);sfx('splat');io.buzz(q.i);kick(.2);if(io.practice)put(q);else{q.out=1;q.cd=1}}}
if(!io.practice&&phase==='kjor'){for(const q of fell){q.pts+=outs;q.alive+=clock;io.pop(q.i,'Ute!')}outs+=fell.length;const l=ups();if(l.length<=1){phase='slutt';pt=2.2;sfx('win');for(const q of l){q.pts+=n-1;q.won++;q.alive+=clock;q.vx=q.vz=0;q.y=TOP;io.pop(q.i,'Vant taket!');burst(q.x,q.y+2.5,q.z,60,PARTY,9)}round++;if(round>=ROUNDS){done=.01;win=[...G].sort((a,b)=>score(b)-score(a))[0]}}}
for(let a=0;a<n;a++)for(let b=a+1;b<n;b++){const p=G[a],q=G[b];if(p.down||q.down||Math.abs(p.y-q.y)>1.3)continue;const dx=q.x-p.x,dz=q.z-p.z,d=hyp(dx,dz)||.01;if(d<1.05){const o=(1.05-d)/2,v=1.6;p.x-=dx/d*o;p.z-=dz/d*o;q.x+=dx/d*o;q.z+=dz/d*o;p.vx-=dx/d*v;p.vz-=dz/d*v;q.vx+=dx/d*v;q.vz+=dz/d*v}}
},
draw(t,dt){const L=LV[cur];for(const o of L.t){let y=TOP-.25,s=1;if(o.s===1)y-=.07+Math.sin(t*60+o.k)*.03;else if(o.gap)s=0;else if(o.s===2){const u=o.t;s=io.practice&&u>BACK-.3?1-(BACK-u)/.3:Math.max(0,1-u*1.9);y-=io.practice&&u>BACK-.3?0:u*u*9}dum.position.set(o.x,y,o.z);dum.scale.setScalar(Math.max(.0001,s));dum.updateMatrix();L.im.setMatrixAt(o.k,dum.matrix);L.im.setColorAt(o.k,o.s?HOT:o.c)}L.im.instanceMatrix.needsUpdate=true;L.im.instanceColor.needsUpdate=true;
const mx=Math.max(...G.map(q=>q.pts)),lead=G.filter(q=>q.pts===mx&&mx>0);for(const q of G){q.g.position.set(q.x,q.y,q.z);let e=(q.out?0:q.a)-q.g.rotation.y;q.g.rotation.y+=Math.atan2(Math.sin(e),Math.cos(e))*Math.min(1,dt*12);if(q.out){const s=n>1?(q.k-(n-1)/2)*2.4:0;q.x+=(s-q.x)*Math.min(1,dt*3);q.z+=(R+1.2-q.z)*Math.min(1,dt*3)}const ok=phase==='slutt'&&!q.down;pose(q.g,ok||done&&q===win?'cheer':q.out?'idle':q.down||q.y<TOP-.15?'fall':q.y>TOP?'cheer':hyp(q.vx,q.vz)>.8?'walk':'idle',t*1.3,q.i);q.cr.visible=done?q===win:lead.length===1&&lead[0]===q}},
chip:p=>{const q=G.find(q=>q.p===p);return io.practice?'':q.pts+' poeng'+(q.down?', ute':'')},frac:p=>G.find(q=>q.p===p).pts/Math.max(1,(n-1)*ROUNDS),
phone:p=>{const q=G.find(q=>q.p===p);return q.down&&!io.practice?{m:'spak',l:q.cd>0?'Vent …':'Knus en flis!',t:phase==='slutt'?q.pts+' poeng. Nytt tak kommer!':'Du er ute av runden! Knus fliser under de andre'}:{m:'spak',l:'Hopp!',t:phase==='slutt'?'Du vant taket!':'Tak '+Math.min(ROUNDS,round+1)+' av '+ROUNDS+'. Ikke stå stille!'}},
pos:p=>{const q=G.find(q=>q.p===p);return[q.x,q.y+3.3,q.z]},score:p=>score(G.find(q=>q.p===p)),free(){}}}};
}
