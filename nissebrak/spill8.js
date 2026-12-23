/* Red light: fetch presents from the big gnome while he looks away, freeze when he turns, and shove the others so that they get caught */
{
const {T,TAU,rnd,clamp,lerp,pick,COL,hex,sfx,M,mat,glow,group,add,cyl,box,rbox,sph,weld,canvasTex,halo,label,nisse,pose,gift,tree,crown,burst,PARTY,kick,hemi,games}=NB;
const hyp=Math.hypot,W=11.5,HOME=7.6,PILE=-6.6,RUN=6.2;
games.lys={name:'Rødt lys',rule:'Hent pakker når nissen ser bort, og ta dem hjem til sleden din. Frys når han snur seg! Beveger du deg, må du begynne på nytt.',how:'Spak = løp. Knapp = dytt noen, så blir de tatt. Bak snøhaugene ser han deg ikke',tune:'snik',time:75,stick:true,
build(root,PL,io){const n=PL.length,hx=[...Array(n)].map((_,k)=>(k-(n-1)/2)*(n===4?5.4:6.2));
const st=group(root);add(st,box(W*2+2,.06,18.6),mat(0xdfe8fb,{roughness:.95}),0,.02,.3).castShadow=false;
for(let i=0;i<13;i++)for(const s of[-1,1])if(i%2)add(st,cyl(.13,.13,1.2,8),i%4===1?M.red:M.white,s*(W+.8),.6,-8.6+i*1.45);
// his stage, and the two lamps that tell what he is about to do
add(st,cyl(3.1,3.5,1.1,26),M.wood,0,.55,-10.6);add(st,cyl(3.2,3.2,.2,26),M.snow,0,1.15,-10.6);
const lamps=[-1,1].map(s=>{add(st,cyl(.16,.2,5.4,8),M.dark,s*6.6,2.7,-9.6);add(st,rbox(1.5,3.3,.7,.15),M.dark,s*6.6,6,-9.6);const r=add(root,sph(.52,16),glow(0xff3a2a,.2),s*6.6,6.75,-9.25),g=add(root,sph(.52,16),glow(0x3ee07a,.2),s*6.6,5.3,-9.25);r.castShadow=g.castShadow=false;return{r,g,h:halo(root,s*6.6,6,-9,6,0x3ee07a,.6)}});
// heaps of snow to hide behind. The dark patch shows where he cannot see you
const cov=[[-6.2,-1.2],[6.2,-1.2],[0,2.6]].map(([x,z])=>{for(let i=0;i<5;i++)add(st,rbox(1.05,rnd(1.1,1.5),1,.25),M.snow,x-1.7+i*.85,.55,z);for(let i=0;i<3;i++)add(st,rbox(1,.7,.8,.2),M.snow,x-.9+i*.9,1.45,z);const p=add(root,new T.PlaneGeometry(4.4,2.2),new T.MeshBasicMaterial({color:0x4a66b8,transparent:true,opacity:.28,depthWrite:false}),x,.07,z+1.6,-Math.PI/2);p.castShadow=false;return{x,z}});weld(st);
const hidden=q=>cov.some(c=>Math.abs(q.x-c.x)<2.2&&q.z>c.z&&q.z<c.z+2.7);
const N=nisse(root,0xa32a2a,0,1.25,-10.6,3,{blob:false,big:true}),nu=N.userData;N.rotation.y=Math.PI;
const hm=label(root,'Hm?',2.6,'#ffd45e'),stop=label(root,'STOPP!',2.6,'#ff5a4e');hm.position.set(4.7,8.3,-10);stop.position.set(5.2,8.3,-10);
const beam=add(root,new T.PlaneGeometry(W*2+2,18.6),new T.MeshBasicMaterial({color:0xff2a1a,transparent:true,opacity:0,depthWrite:false}),0,.06,.3,-Math.PI/2);beam.castShadow=false;
const G=PL.map((p,k)=>{const c=hex(COL[p.i]),s=group(root,hx[k],0,HOME+.9);add(s,rbox(2.7,.25,1.7,.08),mat(c,{emissive:c,emissiveIntensity:.25}),0,.5,0);for(const z of[-.7,.7]){add(s,cyl(.07,.07,3.1,8),M.gold,0,.12,z,0,0,Math.PI/2);for(const x of[-1,1])add(s,box(.1,.35,.1),M.wood,x,.3,z)}weld(s);
const g=nisse(root,c,0,0,0,1.05),cr=crown(g.userData.head);cr.position.y=.42;cr.visible=false;return{p,i:p.i,k,hx:hx[k],x:hx[k],z:HOME-1.3,vx:0,vz:0,a:Math.PI,pts:0,last:0,has:null,back:null,cd:0,sh:0,slip:0,react:0,plan:null,side:pick([-1,1]),caught:0,sled:s,pile:[],g,cr}});
const KC=[0xd9304a,0x2f8f5b,0x2b6fe8,0x8a4bc4,0xe39a08],P=Array.from({length:Math.min(6,n+2)},(_,k)=>{const g=group(root);const a=gift(g,KC[k%5],.72),b=gift(g,0xffc62e,.9),h=halo(g,0,.3,0,3.6,0xffd45e,.55);return{g,a,b,h,x:0,z:0,big:false,own:null,wait:0,y:0}});
let made=0;const place=(o,first)=>{made++;o.big=made%5===0;o.own=null;o.wait=0;o.y=first?0:4;for(let t=0;t<20;t++){o.x=rnd(-8.5,8.5);o.z=PILE+rnd(-.8,.9);if(!P.some(q=>q!==o&&!q.own&&!q.wait&&hyp(q.x-o.x,q.z-o.z)<1.7))break}o.a.visible=!o.big;o.b.visible=o.h.visible=o.big};P.forEach(o=>place(o,true));
let left=io.practice?null:75,done=0,state='gronn',tm=2.6,turn=0,open=0,clock=0,alarm=0;
const lead=()=>{const s=[...G].sort((a,b)=>b.pts-a.pts);return s[0].pts>0&&s[0].pts>s[1].pts?s[0]:null};
const drop=(q,x=q.x,z=q.z)=>{const o=q.has;if(!o)return;q.has=null;o.own=null;o.x=clamp(x,-W+.5,W-.5);o.z=clamp(z,PILE-.6,HOME-2.6);o.y=.8};
const catchIt=q=>{q.caught++;io.stat(q.i,'frys',1);io.buzz(q.i);io.pop(q.i,'Tatt!');sfx('caught');kick(.22);burst(q.x,1.4,q.z,20,[COL[q.i],'#ffffff'],7);drop(q);q.back={x:q.x,z:q.z,t:0};q.vx=q.vz=0;q.plan=null};
return{run:G,get state(){return state},get left(){return left},get done(){return done>1.8},cam:{top:76,dir:[0,.88,1],at:[0,1,-1],pts:[[-W-1,0,HOME+2],[W+1,0,HOME+2],[-7.6,7.6,-9.6],[7.6,7.6,-9.6],[0,9.6,-10.6]]},
step(dt){clock+=dt;const over=left!==null&&left<=0;if(left!==null&&!over)left=Math.max(0,left-dt);if(over){if(!done)sfx('end');done+=dt}
if(!over){tm-=dt;open=state==='rod'?open+dt:0;
if(state==='gronn'&&tm<0){state='gul';tm=rnd(.55,.95);sfx('hm')}else if(state==='gul'&&tm<0){// sometimes he only pretends
if(clock>12&&Math.random()<.16){state='gronn';tm=rnd(.7,1.8)}else{state='rod';tm=rnd(1.3,2.4);alarm=1;sfx('wake');for(const q of G)q.react=rnd(.02,.3)*[1.6,1,.55][io.lvl]}}else if(state==='rod'&&tm<0){state='gronn';tm=rnd(1.5,3.6)*(left!==null&&left<25?.75:1);sfx('ready')}}
for(const o of P){o.y=Math.max(0,o.y-dt*7);if(o.wait>0&&(o.wait-=dt)<=0)place(o)}
for(const q of G){const taps=io.take(q.i),hum=io.human(q.i);q.cd-=dt;q.sh-=dt;q.slip-=dt;
if(q.back){const b=q.back;b.t+=dt/.9;const u=Math.min(1,b.t);q.x=lerp(b.x,q.hx,u);q.z=lerp(b.z,HOME-1.3,u);if(b.t>=1){q.back=null;sfx('thud');burst(q.x,.3,q.z,10,'#ffffff',4)}continue}
let x=0,z=0,push=taps>0;if(over)push=false;else if(hum){const s=io.stick(q.i);x=s.x;z=s.y}else{push=false;let go=state==='gronn'||hidden(q)&&state!=='gul';if(state!=='gronn'){q.react-=dt;if(state==='gul'&&q.brave===undefined)q.brave=Math.random()<[.34,.2,.12][io.lvl]?rnd(.4,1.1):rnd(.05,.35);if(state==='gul')go=(q.brave-=dt)>0;else if(q.react>0&&q.brave>-.2)go=true}else q.brave=undefined;
if(!q.plan||q.plan.own&&q.plan!==q.has||q.plan.wait){q.plan=q.has||P.filter(o=>!o.own&&!o.wait).sort((a,b)=>hyp(a.x-q.x,a.z-q.z)-(a.big?4:0)-hyp(b.x-q.x,b.z-q.z)+(b.big?4:0)+rnd(-2,2)*(2-io.lvl))[0]||null}
const t=q.has?{x:q.hx,z:HOME}:q.plan;if(t&&go){let dx=t.x-q.x,dz=t.z-q.z;const c=cov.find(c=>Math.abs(q.x-c.x)<2.9&&(q.z-c.z)*Math.sign(-dz||1)>0&&Math.abs(q.z-c.z)<2.2);if(c){dx=(q.x>c.x?1:-1)*3;dz*=.25}const d=hyp(dx,dz)||1;x=dx/d*[.86,.94,1][io.lvl];z=dz/d*[.86,.94,1][io.lvl]}
const v=G.find(o=>o!==q&&!o.back&&hyp(o.x-q.x,o.z-q.z)<1.9);if(v&&q.cd<=0&&Math.random()<dt*(state==='rod'?[1,2.2,4][io.lvl]:.5)){push=true;q.a=Math.atan2(v.x-q.x,v.z-q.z)}}
const m=hyp(x,z),k=m>.15?Math.min(1,m)/m:0,sp=RUN*(q.has?.86:1),a=Math.min(1,dt*(q.slip>0?2:k?9:13));q.vx+=(x*k*sp-q.vx)*a;q.vz+=(z*k*sp-q.vz)*a;if(k)q.a=Math.atan2(x,z);
if(push&&q.cd<=0){q.cd=1.6;q.sh=.3;sfx('whoosh');let v=null,b=2.3;for(const o of G){if(o===q||o.back)continue;const d=hyp(o.x-q.x,o.z-q.z),e=Math.atan2(o.x-q.x,o.z-q.z)-q.a;if(d<b&&(d<1.3||Math.cos(e)>.2)){b=d;v=o}}
if(v){const d=hyp(v.x-q.x,v.z-q.z)||1,X=(v.x-q.x)/d||Math.sin(q.a),Z=(v.z-q.z)/d||Math.cos(q.a);v.vx=X*8.5;v.vz=Z*8.5;v.slip=.4;v.by=q;v.byT=clock+.8;sfx('thud');io.pop(q.i,'Dytt!');io.buzz(v.i);burst((q.x+v.x)/2,1.2,(q.z+v.z)/2,14,'#ffffff',5)}}
q.x=clamp(q.x+q.vx*dt,-W,W);q.z=clamp(q.z+q.vz*dt,PILE-1.4,HOME-.3);
for(const c of cov){const dx=q.x-c.x,dz=q.z-c.z;if(Math.abs(dx)<2.55&&Math.abs(dz)<.95){if(2.55-Math.abs(dx)<.95-Math.abs(dz))q.x=c.x+Math.sign(dx||1)*2.55;else{q.z=c.z+Math.sign(dz||1)*.95}}}
if(state==='rod'&&open>.22&&!over&&!hidden(q)&&hyp(q.vx,q.vz)>1.1&&q.z<HOME-1.55){if(q.by&&q.byT>clock){io.pop(q.by.i,'Ha ha!');io.stat(q.by.i,'lur',1)}catchIt(q);continue}
if(!q.has&&!over){const o=P.find(o=>!o.own&&!o.wait&&o.y<1&&hyp(o.x-q.x,o.z-q.z)<1.25);if(o){o.own=q;q.has=o;sfx('pop')}}
if(q.has&&Math.abs(q.x-q.hx)<1.7&&q.z>HOME-1.5&&!over){const o=q.has;q.has=null;q.plan=null;o.own=null;o.wait=io.practice?.6:rnd(.6,1.6);o.g.visible=false;const v=o.big?2:1;if(!io.practice){q.pts+=v;q.last=clock;const g=gift(q.sled,o.big?0xffc62e:KC[q.pile.length%5],.5),j=q.pile.length;g.position.set(-.8+j%3*.8,.95+Math.floor(j/6)*.62,(Math.floor(j/3)%2?.35:-.35));q.pile.push(g)}sfx(v>1?'perfect':'good');io.pop(q.i,'+'+v);io.stat(q.i,'hent',v);burst(q.hx,1.6,HOME+.9,v>1?34:18,PARTY,6)}}
for(let a=0;a<n;a++)for(let b=a+1;b<n;b++){const p=G[a],q=G[b];if(p.back||q.back)continue;const dx=q.x-p.x,dz=q.z-p.z,d=hyp(dx,dz)||.01;if(d<1){const o=(1-d)/2;p.x-=dx/d*o;p.z-=dz/d*o;q.x+=dx/d*o;q.z+=dz/d*o}}},
draw(t,dt){alarm=Math.max(0,alarm-dt*2);const to=state==='rod'?1:state==='gul'?.16:0;turn+=(to-turn)*Math.min(1,dt*(state==='rod'?16:6));N.rotation.y=Math.PI*(1-turn)+(state==='rod'?Math.sin(t*2.6)*.16:0);nu.head.rotation.x=state==='rod'?.22:.1+Math.sin(t*1.7)*.05;nu.body.scale.y=1+Math.sin(t*1.8)*.02;nu.arms.forEach((a,k)=>a.rotation.z=(k?1:-1)*(.35+turn*.75));
hm.visible=state==='gul';stop.visible=state==='rod';stop.scale.set(5.2*(1+alarm*.3),2.6*(1+alarm*.3),1);beam.material.opacity=state==='rod'?.13:0;hemi.color.setRGB(lerp(.706,1,turn),lerp(.769,.62,turn),lerp(1,.6,turn));
for(const l of lamps){const r=state==='rod',y=state==='gul';l.r.material.color.set(r?0xff4a3a:y?0xffc23e:0x4a1512);l.r.material.emissiveIntensity=1;l.r.material.emissive?.set(r?0xff2a1a:y?0xffa81a:0x2a0806);l.g.material.color.set(!r&&!y?0x4af08a:0x123a22);l.g.material.emissive?.set(!r&&!y?0x2ad06a:0x06200f);l.h.material.color.set(r?0xff3a2a:y?0xffb63e:0x3ee07a);l.h.position.y=r||y?6.75:5.3}
for(const o of P){o.g.visible=!o.wait;const q=o.own;if(q){o.g.position.set(q.g.position.x,q.g.position.y+3.05,q.g.position.z);o.g.rotation.y=q.g.rotation.y}else{o.g.position.set(o.x,.5+o.y+(o.big?Math.sin(t*3)*.12:0),o.z);o.g.rotation.y=o.big?t*1.2:o.x}}
const f=lead();for(const q of G){const b=q.back,v=hyp(q.vx,q.vz);q.g.position.set(q.x,b?Math.sin(Math.min(1,b.t)*Math.PI)*4:0,q.z);let e=(b?0:done?0:q.a)-q.g.rotation.y;q.g.rotation.y+=Math.atan2(Math.sin(e),Math.cos(e))*Math.min(1,dt*14);q.g.rotation.x=b?b.t*TAU*2:0;pose(q.g,b?'fall':done?q===f?'cheer':'idle':q.has||q.sh>0?'cheer':v>.8?'walk':'idle',state==='rod'&&v<.8&&!done?0:t*1.3,q.i);q.cr.visible=q===f}},
chip:p=>io.practice?'':(q=>q.pts+' poeng')(G.find(q=>q.p===p)),frac:p=>G.find(q=>q.p===p).pts/Math.max(6,...G.map(q=>q.pts)),
phone:p=>{const q=G.find(q=>q.p===p);return{m:'spak',l:'Dytt!',t:q.back?'Tatt! Tilbake til sleden':state==='rod'?hidden(q)?'Trygg bak snøhaugen':'FRYS!':state==='gul'?'Pass på …':q.has?'Løp hjem til sleden din!':'Løp og hent en pakke!',...(state==='rod'&&!q.back&&!hidden(q)?{f:1}:{})}},
pos:p=>{const q=G.find(q=>q.p===p);return[q.g.position.x,q.g.position.y+(q.has?4.4:3.5),q.g.position.z]},score:p=>{const q=G.find(q=>q.p===p);return q.pts-q.last/1000},free(){hemi.color.set(0xb4c4ff)}}}};
}
