/* Nissebråk: lobby, phones, the evening's games, points and prize giving */
{
const {T,rnd,clamp,pick,COL,hex,sfx,audio,setTune,playMusic,group,nisse,pose,tree,crown,M,add,rbox,label,halo,blob,weld,burst,PARTY,aim,project,gfx,quality,measure,render,trash,outdoors,sc,hemi,sun,nextSong,games}=NB;
const $=i=>document.getElementById(i),DEF=['Fjøsnissen','Grøtnissen','Blånissen','Gullnissen'],touchy=matchMedia('(pointer:coarse)').matches;
const KEYS=[['KeyA','KeyD','A','D'],['ArrowLeft','ArrowRight','←','→'],['KeyV','KeyN','V','N'],['KeyI','KeyP','I','P']],MODE={key:'Tastatur',bot:'Datanisse',off:'Ikke med'};
const PTS=[4,3,2,1],EVENING=['rally','bil','sumo','sno','vekk','stabel','broyt','tyv','lop','tak','lys'];
// games with a stick: left, right, up, down, button
const KEYS5=[['KeyA','KeyD','KeyW','KeyS','KeyE'],['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Period'],['KeyF','KeyH','KeyT','KeyG','KeyY'],['KeyJ','KeyL','KeyI','KeyK','KeyO']],HINT5=['WASD og E','piltaster og punktum','TFGH og Y','IJKL og O'];
const PENALTY=['tar oppvasken i kveld','henter mer pepperkaker til alle','må synge første verset av en julesang','serverer kakao til vinneren','må ha nisselue på resten av kvelden','må rose alle de andre høyt og tydelig','rydder bort alt gavepapiret'];
let cfg={names:[...DEF],modes:['key','bot','bot','bot'],lvl:1,len:'3',mute:false,pynt:[0,0,0,0],tale:true};
try{const c=JSON.parse(localStorage.getItem('nissebrak'));if(c&&Array.isArray(c.names)&&c.names.length===4&&Array.isArray(c.modes)&&c.modes.length===4&&c.modes.every(m=>MODE[m]))cfg={...cfg,...c}}catch(e){}
if(!Array.isArray(cfg.pynt)||cfg.pynt.length!==4)cfg.pynt=[0,0,0,0];
const save=()=>{try{localStorage.setItem('nissebrak',JSON.stringify(cfg))}catch(e){}};
const clean=t=>String(t??'').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2060-\u2069]/g,'').trim().slice(0,28);
// two names on one seat ("Per og Kari") make a team that shares the controller and takes turns
const crew=t=>{const a=String(t).split(/\s+og\s+|\s*[&+]\s*/i).map(x=>x.trim().slice(0,12)).filter(Boolean);return a.length>1?a.slice(0,2):null},turnOf=t=>{const a=crew(t);return a?a[S.turn%2]:t};
// now and then a round gets a twist. Which ones a game can take is listed here, double points fit all
const TW={fart:['Full fart!','Alt går mye fortere.'],mork:['Mørkt!','Strømmen er gått.'],snudd:['Omvendt styring!','Venstre er høyre, og opp er ned.'],dobbel:['Dobbel poengsum!','Dette spillet teller dobbelt.']},FITS={bil:['fart','mork','snudd','dobbel'],sumo:['fart','mork','snudd','dobbel'],rally:['fart','mork','snudd','dobbel'],sno:['fart','mork','snudd','dobbel'],stabel:['fart','mork','dobbel'],vekk:['mork','dobbel'],tyv:['fart','dobbel'],broyt:['dobbel'],lop:['fart','mork','snudd','dobbel'],tak:['fart','mork','snudd','dobbel'],lys:['snudd','dobbel']};
// one round in every block of three, never the very first
const plan=n=>{const l=[];for(let a=0;a<n;a+=3){const o=[0,1,2].map(k=>k+a).filter(k=>k&&k<n);if(o.length)l.push(pick(o))}return l};
const S={st:'lobby',P:[],round:0,rounds:3,played:[],g:null,key:'',stat:[],t:0,ready:new Set(),lock:0,turn:0,tw:'',twist:[]};

/* ---------- who plays, and with what ---------- */
const pads=[null,null,null,null],gone=[null,null,null,null],chosen=[false,false,false,false],vb=[0,0,0,0],inp=[0,1,2,3].map(()=>({hold:false,hits:0}));
const anyPad=()=>pads.some(Boolean),kind=i=>pads[i]?'pad':cfg.modes[i]==='key'&&!chosen[i]&&(anyPad()||touchy)?'bot':cfg.modes[i];
const human=i=>/pad|key/.test(kind(i)),nameOf=i=>pads[i]?.name||clean(cfg.names[i])||DEF[i],running=()=>S.st!=='lobby';
const down=new Set(),io={stick:i=>{const d=pads[i],k=KEYS5[i],n=c=>down.has(k[c])?1:0,f=S.tw==='snudd'?-1:1;if(d)return{x:d.x*f,y:d.y*f};const x=n(1)-n(0),y=n(3)-n(2),m=(Math.hypot(x,y)||1)*f;return{x:x/m,y:y/m}},hold:i=>pads[i]?pads[i].a:down.has(KEYS[i][0])||down.has(KEYS[i][1]),take:i=>{const n=inp[i].hits;inp[i].hits=0;return n},human,buzz:i=>{vb[i]++},get lvl(){return cfg.lvl},practice:false,
stat:(i,k,n)=>{if(!io.practice)(S.stat[i]||={})[k]=(S.stat[i][k]||0)+n},pop:(i,t)=>pop(i,t)};

const LOOKS=NB.LOOKS,lookAt=i=>clamp((pads[i]?pads[i].p:cfg.pynt[i])|0,0,LOOKS.length-1);NB.setLook(lookAt);

/* ---------- the caller: a Norwegian voice, if the browser has one ---------- */
let voice=null;const findVoice=()=>{try{const l=speechSynthesis.getVoices().filter(v=>/^(nb|no)/i.test(v.lang));voice=l.find(v=>/natural|google/i.test(v.name))||l[0]||null}catch(e){}$('tale').hidden=!voice};
const say=t=>{if(!voice||!cfg.tale||cfg.mute||document.hidden)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.voice=voice;u.lang=voice.lang;u.rate=1.05;u.pitch=1.1;speechSynthesis.speak(u)}catch(e){}},hush=()=>{try{speechSynthesis.cancel()}catch(e){}};
const taleUI=()=>$('tale').textContent=cfg.tale?'Stemme på':'Stemme av';$('tale').onclick=()=>{cfg.tale=!cfg.tale;save();taleUI();cfg.tale?say('Hei! Er alle klare?'):hush()};taleUI();try{findVoice();speechSynthesis.addEventListener('voiceschanged',findVoice)}catch(e){$('tale').hidden=true}

/* ---------- champions of the holiday: evenings won by each name, kept on this computer ---------- */
const table=()=>{try{const t=JSON.parse(localStorage.getItem('nbSerie'));return Array.isArray(t)?t.filter(r=>typeof r?.n==='string'&&r.w>0).slice(0,30):[]}catch(e){return[]}};
const wonEvening=n=>{const t=table(),r=t.find(r=>r.n.toLowerCase()===n.toLowerCase());r?r.w++:t.push({n,w:1});t.sort((a,b)=>b.w-a.w);try{localStorage.setItem('nbSerie',JSON.stringify(t))}catch(e){}};
const tableText=()=>{const t=table();return t.length?'Julens mestertavle: '+t.slice(0,5).map(r=>`${r.n} ${r.w}`).join(', '):''};
let sure=0;const tableUI=()=>{const t=tableText();$('serie').hidden=!t;$('serie').children[0].textContent=t;$('serie').children[1].textContent='Nullstill';sure=0};

/* ---------- cheers from the phones, floating up from the gnome on the big screen ---------- */
const CHEER=['😂','👏','😱','😡','🎄'];let floats=[];
function cheer(i,k){const q=stage?.G?.find(q=>q.i===i),t=CHEER[k];if(!q||!t||menuOn||!/^(lobby|score|pick|pall)$/.test(S.st)||floats.length>24)return;const e=document.createElement('div');e.className='cheer';e.textContent=t;$('fx').append(e);floats.push({e,q,at:performance.now(),x:rnd(-1,1)});sfx('pop')}
const drift=()=>{floats=floats.filter(o=>{o.t=(performance.now()-o.at)/1800;const p=o.q.g.position,[x,y]=project(p.x+o.x*(.4+o.t),p.y+3.4+o.t*1.6,p.z);o.e.style.transform=`translate(${x.toFixed(1)}px,${Math.max(50,y).toFixed(1)}px) translate(-50%,-50%) scale(${Math.min(1,o.t*7).toFixed(2)})`;o.e.style.opacity=Math.min(1,(1-o.t)*3);if(o.t<1)return true;o.e.remove();return false})};

/* ---------- screens ---------- */
let room=null,hosting=false;const scanUI=id=>{const on=/^(lobby|pause|score)$/.test(id);$('scan').hidden=!room||!on;$('noscan').hidden=!!room||!hosting||id!=='lobby'};const SCR=['lobby','menu','card','score','pick','pall','pause'];
const show=id=>{for(const s of SCR)$(s).hidden=s!==id;scanUI(id);$('hud').hidden=!/^(card|count|play|over|pause)$/.test(S.st)||S.key==='broyt'};
let shoutT=0;const shout=(t,d=1.2)=>{$('shout').textContent=t;$('shout').classList.toggle('long',t.length>8);shoutT=d};
let pops=[];function pop(i,t){pops=pops.filter(o=>o.i!==i||(o.e.remove(),false));const e=document.createElement('div');e.className='pop';e.textContent=t;$('tags').append(e);pops.push({e,i,t:1.2})}
function hudInit(){$('tags').textContent='';pops=[];$('chips').textContent='';S.tag=S.P.map(p=>{const e=document.createElement('div');e.className='tag';e.style.background=COL[p.i];e.textContent=p.name;$('tags').append(e);const c=document.createElement('div');c.className='chip';c.style.setProperty('--c',COL[p.i]);c.innerHTML='<i></i><b></b><span></span>';c.children[1].textContent=p.name;$('chips').append(c);return{e,c}})}
const place=(e,p,dy=0)=>{const[x,y]=project(...p);e.style.transform=`translate(${clamp(x,60,innerWidth-60).toFixed(1)}px,${(y+dy).toFixed(1)}px) translate(-50%,-100%)`};
function hud(dt){if(!S.g?.chip)return;const nt=S.g.note||'';if(nt!==S.note){S.note=nt;if(nt&&S.st==='play')shout(nt,1.4)}const l=S.g.left;$('time').hidden=l===null;if(l!==null){$('time').textContent=Math.ceil(l);$('time').classList.toggle('hot',l<10)}
/* names that would cover each other are lifted, lowest on the screen first */const put=[];S.P.map((p,k)=>{const at=S.g.pos(p),o=S.tag[k];o.e.hidden=!at;return at&&{o,at,y:project(...at)[1],x:project(...at)[0]}}).filter(Boolean).sort((a,b)=>b.y-a.y).forEach(q=>{const o=q.o;o.w||=o.e.offsetWidth;o.h||=o.e.offsetHeight;let y=q.y;for(const r of put)if(Math.abs(r.x-q.x)<(r.o.w+o.w)/2+4&&y>r.top-o.h-2&&y<r.top+o.h)y=r.top-o.h-2;q.top=y;put.push(q);o.up=(o.up||0)+(y-q.y-(o.up||0))*Math.min(1,dt*10);place(o.e,q.at,o.up)});
S.P.forEach((p,k)=>{const{c}=S.tag[k];const t=S.g.chip(p);if(c.children[2].textContent!==t)c.children[2].textContent=t;c.children[0].style.transform=`scaleX(${clamp(S.g.frac(p),0,1).toFixed(3)})`});
pops=pops.filter(o=>{o.t-=dt;const p=S.P.find(p=>p.i===o.i);const at=p&&S.g.pos(p);if(at)place(o.e,at,-26-(1.2-o.t)*34+(S.tag[S.P.indexOf(p)]?.up||0));o.e.style.opacity=at?Math.min(1,o.t*3):0;if(o.t<=0)o.e.remove();return o.t>0})}

/* ---------- the stage outside the games: lobby, points and prizes ---------- */
let stage=null,root=null;
// each game is played by one from each team, but the points belong to both
const names=on=>{for(const p of S.P){p.team=pads[p.i]?.name||p.team||p.name;p.name=on?turnOf(p.team):p.team}};
const light=()=>{const d=S.tw==='mork'&&/^(card|count|play|pause)$/.test(S.st);hemi.intensity=d?.2:1.25;sun.intensity=d?.1:1.7};
function clear(){for(const o of floats)o.e.remove();floats=[];S.g?.free?.();S.g=null;if(root){trash(root);root=null}stage=null}
const fresh=()=>{clear();root=group(sc);return root};
function hall(order){fresh();outdoors(true);tree(root,0,-7.5,1.05);const n=order.length,G=order.map((o,k)=>{const h=o.rank===undefined?0:[2.7,2,1.4,.85][o.rank],x=(k-(n-1)/2)*3.5;if(h){const b=group(root,x,0,0);add(b,rbox(3,h,2.6,.12),new T.MeshStandardMaterial({color:hex(COL[o.i]),emissive:hex(COL[o.i]),emissiveIntensity:.25,roughness:.7}),0,h/2,0);add(b,rbox(3.1,.2,2.7,.08),M.snow,0,h,0);const l=label(b,String(o.rank+1),h<1?.8:1.1);l.position.set(0,h*.5,1.5);l.material.depthTest=true}const g=nisse(root,hex(COL[o.i]),x,h+(h?.08:0),0,1.35);if(o.crown){const c=crown(g.userData.head);c.position.y=.42}return{...o,g,h}});
stage={G,draw(t){for(const q of G){const on=S.st==='lobby'?kind(q.i)!=='off':true;q.g.visible=on;pose(q.g,S.st==='lobby'?(pads[q.i]?'cheer':'idle'):q.rank===0?'cheer':q.rank===n-1&&n>1?'sad':'idle',t,q.i);if(q.rank===0&&S.st==='pall'&&Math.random()<.12)burst(q.g.position.x+rnd(-5,5),rnd(4,8),rnd(-3,2),8,PARTY,4)}}};
const w=(n-1)*1.75+1.8,top=order[0]?.rank===undefined?3.7:6.6;aim({dir:[0,.16,1],at:[0,S.st==='lobby'?-1.2:.4,0],pts:[[-w,0,1],[w,0,1],[0,top,0]],top:S.st==='lobby'?()=>innerHeight*.17:20,bottom:()=>S.st==='lobby'?$('dock').offsetHeight+innerHeight*.05:innerHeight*.5})}
function lobby(){S.st='lobby';S.tw='';light();S.P=[];io.practice=false;closeFrame();show('lobby');hall([0,1,2,3].map(i=>({i})));setTune('mix');slots();tell();menuOn=false;hush();tableUI();const k=kept();$('again').hidden=!k;if(k)$('again').textContent=`Fortsett kvelden (${k.round} av ${k.rounds} spilt)`}

/* ---------- the evening ---------- */
// remembered after every game, so a reload or a wrong click does not cost anyone their points
const keep=()=>{if(!S.single&&S.round)try{localStorage.setItem('nbKveld',JSON.stringify({at:Date.now(),P:S.P.map(p=>({i:p.i,name:p.team||p.name,pts:p.pts})),twist:S.twist,turn:S.turn,stat:S.stat,played:S.played,round:S.round,rounds:S.rounds,who:[0,1,2,3].map(i=>pads[i]?{id:pads[i].id,name:pads[i].name}:gone[i])}))}catch(e){}},forget=()=>{try{localStorage.removeItem('nbKveld')}catch(e){}};
const kept=()=>{try{const k=JSON.parse(localStorage.getItem('nbKveld'));return k&&Date.now()-k.at<4*36e5&&Array.isArray(k.P)&&k.P.length>1&&k.P.every(p=>p.i>=0&&p.i<4&&p.pts>=0)&&Array.isArray(k.who)&&k.round>0?k:null}catch(e){return null}};
{const k=kept();if(k)k.who.forEach((w,i)=>gone[i]=w&&typeof w==='object'?w:null)}
function resume(){const k=kept();if(!k)return;audio();awake();S.single='';S.P=k.P.map(p=>({i:p.i,name:pads[p.i]?.name||clean(p.name),pts:p.pts}));S.stat=k.stat||[];S.played=k.played.filter(g=>games[g]);S.round=k.round;S.rounds=k.rounds;S.twist=Array.isArray(k.twist)?k.twist:plan(k.rounds);S.turn=+k.turn||0;S.st='score';S.lock=0;onward()}
let lock=null;const awake=()=>{try{navigator.wakeLock?.request('screen').then(l=>lock=l,()=>{})}catch(e){}};document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S.st!=='lobby')awake()});
// every game with a picture. A click plays that one alone, and the way back leads here again
let menuOn=false,fromMenu=false;
const MENU={rally:'Billøp med krysset som smeller',lop:'Løp, hopp og fall',tak:'Flisene forsvinner under deg',lys:'Hent pakker, og frys når han snur seg',bil:'Dytt de andre i vannet',sumo:'Bump dem ut på snøballer',sno:'Kast og dukk',broyt:'Brøyt mest snø i din farge',tyv:'Stjel pakker, og avslør tyvene',vekk:'List deg til grøten',stabel:'Bygg tårnet rett',pipe:'Finalen: trykk fort, unngå kullet'};
function menu(){if(S.st!=='lobby')lobby();menuOn=true;fromMenu=true;$('gmsg').textContent='Klikk på et spill for å prøve det.';if(!$('mgrid').querySelector('button'))for(const k in MENU){const b=document.createElement('button');b.type='button';b.dataset.k=k;b.innerHTML='<img alt="" width="480" height="270"><span><b></b><i></i></span>';b.firstChild.src=`bilder/${k}.jpg`;b.children[1].firstChild.textContent=games[k].name;b.children[1].children[1].textContent=MENU[k];b.onclick=()=>start(k);$('mgrid').append(b)}joinCard();show('menu')}
function joinCard(){if(room&&$('mgrid').children.length&&!$('mjoin')){const d=document.createElement('div');d.id='mjoin';const q=$('qr').cloneNode(true);q.id='mqr';d.append(q,'Skann og bli med!');$('mgrid').append(d)}}
// leaving a single game started from the menu goes back to the menu
const leave=()=>{const m=fromMenu&&S.single;lobby();if(m)menu()};
function start(key){const len=games[key]?key:cfg.len,msg=t=>{const e=$(menuOn?'gmsg':'msg');e.hidden=false;e.textContent=t};if(!menuOn&&S.st==='lobby')fromMenu=false;audio();const l=[0,1,2,3].filter(i=>kind(i)!=='off');if(l.length<2){msg(menuOn?'Dere må være minst to nisser. Gå tilbake og trykk på en som ikke er med.':'Dere må være minst to nisser. Trykk på en som ikke er med.');return}$('msg').hidden=true;menuOn=false;awake();if(!games[len])forget();document.activeElement?.blur();
S.P=l.map(i=>({i,name:nameOf(i),pts:0}));S.stat=[];S.played=[];S.round=0;S.single=games[len]?len:'';S.rounds=S.single?1:+len;S.twist=S.single?[]:plan(S.rounds);openGame(S.single||pick(EVENING))}
// who has met which game, by phone, so that new guests always get time to try
let known={};try{const k=JSON.parse(localStorage.getItem('nbSett'));if(k&&typeof k==='object'&&!Array.isArray(k))known=k}catch(e){}
const ids=()=>pads.filter(Boolean).map(d=>d.id),met=k=>Array.isArray(known[k])&&ids().every(i=>known[k].includes(i));
function openGame(key){S.key=key;S.st='card';S.cardAt=performance.now()+900;keep();S.turn++;names(true);const g=games[key],duo=S.P.some(p=>p.name!==p.team),tw=S.twist.includes(S.round)&&!g.final&&!S.single;S.tw=tw?pick(FITS[key]):'';light();S.ready.clear();S.soon=duo?12:8;S.auto=anyPad()?met(key)?S.soon:35:1e9;fresh();io.practice=true;for(const q of inp)q.hits=0;hudInit();
if(g.frame)hall(S.P.map(p=>({i:p.i})));else{S.g=g.build(root,S.P,io);aim({...S.g.cam,top:S.g.cam.ptop||70,bottom:()=>innerHeight*.33})}
$('ck').textContent=g.final?'Finale':S.single?'Ett spill':`Spill ${S.round+1} av ${S.rounds}`;$('ctw').hidden=!S.tw;if(S.tw)$('ctw').textContent='Overraskelse: '+TW[S.tw].join(' ');$('cduo').hidden=!duo;if(duo)$('cduo').textContent='Lagene bytter på: nå er det '+S.P.filter(p=>p.name!==p.team).map(p=>p.name).join(' og ')+' sin tur.';$('cn').textContent=g.name;$('cr').textContent=g.rule;$('ch').textContent=g.how;const kb=g.stick?S.P.filter(p=>kind(p.i)==='key'):[];if(kb.length)$('ch').textContent+='. Tastatur: '+kb.map(p=>(kb.length>1?p.name+' ':'')+HINT5[p.i]).join(', ');$('cp').textContent=g.frame?'':S.key==='tyv'?'Prøv nå! Etterpå forsvinner navnene.':'Prøv nå, dette teller ikke!';if(g.tune==='mix')nextSong();else setTune(g.tune);$('ck').textContent+=NB.song()?' · ♪ '+NB.song():'';show('card');readyUI();sfx('ready');tell();say(g.name+'!'+(S.tw?' '+TW[S.tw][0]:''))}
function readyUI(){const h=S.P.filter(p=>pads[p.i]);$('cready').textContent='';for(const p of h){const e=document.createElement('span');e.style.background=COL[p.i];e.textContent=(S.ready.has(p.i)?'✓ ':'')+p.name;e.classList.toggle('no',!S.ready.has(p.i));$('cready').append(e)}const n=h.filter(p=>!S.ready.has(p.i)).length;if(S.st==='card'&&h.length){if(!n)begin();else if(n===1&&h.length>2)S.auto=Math.min(S.auto,S.soon)}}
function begin(){if(S.st!=='card')return;const g=games[S.key];if(!met(S.key)){known[S.key]=[...new Set([...(known[S.key]||[]),...ids()])].slice(-12);try{localStorage.setItem('nbSett',JSON.stringify(known))}catch(e){}}document.activeElement?.blur();audio();io.practice=false;if(g.frame){S.st='play';show('');openFrame();tell();return}
fresh();S.g=g.build(root,S.P,io);aim({...S.g.cam});hudInit();S.st='count';S.count=3.4;S.last=4;show('');tell()}
function finish(scores){if(S.st==='score'||S.st==='pall')return;const g=games[S.key],r=S.P.map((p,k)=>({p,s:scores[k]})).sort((a,b)=>b.s-a.s);r.forEach(o=>o.rank=r.filter(q=>q.s>o.s).length);closeFrame();names(false);const x=S.tw==='dobbel'?2:1;S.tw='';light();
if(S.single||g.final)return prizes(r);
for(const o of r){o.add=PTS[o.rank]*x;o.p.pts+=o.add}S.round++;S.played.push(S.key);keep();S.st='score';S.lock=performance.now()+1500;S.auto=anyPad()?6:1e9;
hall(r.map(o=>({i:o.p.i,rank:o.rank})));$('st').textContent=`${r.filter(o=>o.rank===0).map(o=>o.p.name).join(' og ')} vant ${g.name}!${x>1?' Dobbel poengsum!':''}`;$('srows').textContent='';const tot=[...S.P].sort((a,b)=>b.pts-a.pts),mx=(S.rounds+S.twist.length)*4;
for(const p of tot){const o=r.find(o=>o.p===p),d=document.createElement('div');d.className='res';d.style.setProperty('--c',COL[p.i]);d.innerHTML='<span></span><i><u></u></i><em></em><b></b>';d.children[0].textContent=p.name;d.children[2].textContent='+'+o.add;d.children[3].textContent=p.pts;const u=d.querySelector('u');u.style.width=(p.pts-o.add)/mx*100+'%';setTimeout(()=>u.style.width=p.pts/mx*100+'%',500);$('srows').append(d)}
$('sn').textContent=S.sn=S.round>=S.rounds?'Til finalen':'Videre';setTune('mix');sfx('win');show('score');tell();say($('st').textContent)}
function onward(){if(S.st!=='score'||performance.now()<S.lock)return;if(S.round>=S.rounds)return openGame('pipe');
let o=EVENING.filter(k=>!S.played.includes(k));if(!o.length)o=EVENING.filter(k=>k!==S.played.at(-1));
while(o.length>3)o.splice(Math.random()*o.length|0,1);
// the one who is last chooses the next game
const lo=Math.min(...S.P.map(p=>p.pts)),l=S.P.filter(p=>p.pts===lo),q=pick(l.filter(p=>human(p.i)).length?l.filter(p=>human(p.i)):l);S.st='pick';S.pick={i:q.i,o,id:Math.random().toString(36).slice(2,8)};S.auto=human(q.i)?anyPad()?8:20:1.5;
$('pt').textContent=`${q.name} ligger sist og velger neste spill!`;$('po').textContent='';for(const k of o){const b=document.createElement('button');b.type='button';b.className='go';b.textContent=games[k].name;b.onclick=()=>choose(k);$('po').append(b)}show('pick');sfx('ready');tell();say(`${q.name} velger neste spill`)}
function choose(k){if(S.st==='pick'&&S.pick.o.includes(k))openGame(k)}
function prizes(r){if(!S.single)forget();S.st='pall';S.lock=performance.now()+2500;hall(r.map(o=>({i:o.p.i,rank:o.rank,crown:o.rank===0})));S.rank=r;const w=r.filter(o=>o.rank===0).map(o=>o.p.name),g=games[S.key];
$('wt').textContent=S.single?`${w.join(' og ')} vant ${g.name}!`:`${w.join(' og ')} vant Nissebråk!`;$('wa').textContent='';const li=t=>{const l=document.createElement('li');l.textContent=t;$('wa').append(l)};
const aw=[],best=(k,f)=>{const q=S.P.map(p=>({p,n:S.stat[p.i]?.[k]||0})).sort((a,b)=>b.n-a.n)[0];if(q.n>0)aw.push(f(q.p.name,q.n))},ga=n=>n===1?'gang':'ganger';
if(S.played.includes('vekk')||S.key==='vekk'){const q=S.P.filter(p=>!S.stat[p.i]?.tatt);if(q.length&&q.length<S.P.length)aw.push('Årets listefot: '+q.map(p=>p.name).join(' og ')+', aldri tatt');else best('tatt',(n,k)=>`Årets klossmajor: ${n}, tatt ${k} ${ga(k)}`)}
best('hent',(n,k)=>`Årets pakkebud: ${n}, hentet ${k}`);best('lur',(n,k)=>`Årets luring: ${n}, fikk andre tatt ${k} ${ga(k)}`);best('knus',(n,k)=>`Årets takknuser: ${n}, knuste ${k} ${k===1?'flis':'fliser'} for de andre`);best('fall',(n,k)=>`Årets luftakrobat: ${n}, falt ${k} ${ga(k)} i Nisseløypa`);best('ring',(n,k)=>`Årets ringmester: ${n}, ${k} ${k===1?'ring':'ringer'} i Brøytekrigen`);best('velt',(n,k)=>`Årets råkjører: ${n}, veltet andre ${k} ${ga(k)}`);best('dytt',(n,k)=>`Årets dytter: ${n}, dyttet ut ${k}`);best('krasj',(n,k)=>`Årets bulk: ${n}, ${k} ${k===1?'krasj':'krasjer'}`);best('ras',(n,k)=>`Årets rasmester: ${n}, ${k} ras`);best('perfekt',(n,k)=>`Årets pakkemester: ${n}, ${k} perfekte`);best('rask',(n,k)=>`Kjappest i finalen: ${n}, raskest ${k} ${ga(k)}`);best('kull',n=>`Fikk mest kull: ${n}`);best('treff',(n,k)=>`Årets snøballkaster: ${n}, ${k} treff`);best('avsl',(n,k)=>`Årets detektiv: ${n}, avslørte ${k}`);best('pakke',(n,k)=>`Årets langfinger: ${n}, tok ${k} ${k===1?'pakke':'pakker'}`);best('feil',(n,k)=>`Tok feil nisse: ${n}, ${k} ${ga(k)}`);
while(aw.length>4)aw.splice(Math.random()*aw.length|0,1);aw.forEach(li);
const h=r.filter(o=>human(o.p.i)),z=h.length>1?h.at(-1):null;$('wp').hidden=!z||S.single;if(z)$('wp').textContent=`${z.p.name} ${pick(PENALTY)}.`;$('wm').hidden=!S.single;if(!S.single&&human(r[0].p.i))for(const n of w)wonEvening(n);$('ws').textContent=S.single?'':tableText();$('ws').hidden=!$('ws').textContent;setTune('deilig');sfx('win');show('pall');tell();say($('wt').textContent+(z&&!S.single?' '+$('wp').textContent:''))}

/* ---------- Brøytekrigen runs unchanged in its own frame ---------- */
let frame=null,frameT=0;
function openFrame(){NB.outdoors(true);window.NB_FEST={names:[0,1,2,3].map(i=>S.P.find(p=>p.i===i)?.name||turnOf(nameOf(i))),modes:[0,1,2,3].map(i=>!S.P.some(p=>p.i===i)?2:human(i)?0:1),pad:i=>pads[i]?{peer:pads[i].peer,id:pads[i].id,name:turnOf(nameOf(i)),get s(){return pads[i]?.s||0}}:null,bot:i=>!human(i),ac:NB.ctx(),mute:cfg.mute,lvl:cfg.lvl,
done:(s,ring)=>{S.P.forEach(p=>{(S.stat[p.i]||={}).ring=ring[p.i]||0});finish(S.P.map(p=>s[p.i]??-1))},quit:()=>{closeFrame();leave()}};
frame=document.createElement('iframe');frame.src='broyt.html?v=4294a2e3';frame.title='Brøytekrigen';frame.allow='fullscreen';frame.onload=()=>frame?.contentWindow.focus();$('frame').append(frame);$('frame').hidden=false;frameT=0;setTune(null)}
function closeFrame(){if(frame){frame.remove();frame=null}$('frame').hidden=true;window.NB_FEST=null}
const inner=()=>{try{return frame?.contentWindow?.brøyt||null}catch(e){return null}};
const FXT={ice:'Frosset!',stun:'Au!',dizzy:'Omvendt styring!',ring:'Ring! Alt inni er ditt',big:'Kjempeplog!',fast:'Reinsdyrfart!'};

/* ---------- pause ---------- */
function pause(){if(S.st==='play'&&frame){inner()?.pause?.();return}if(/^(play|count|card)$/.test(S.st)){S.was=S.st;S.st='pause';show('pause');$('resume').focus()}else if(S.st==='pause'){S.st=S.was;show(S.was==='card'?'card':'');document.activeElement?.blur()}tell()}
// one game alone can be played again at once, a whole evening starts from the lobby
const again=()=>{if(S.single&&[0,1,2,3].filter(i=>kind(i)!=='off').length>1)start(S.single);else leave()};
const next=()=>{if(performance.now()<S.lock)return;if(S.st==='lobby'){if(menuOn)lobby();start()}else if(S.st==='card')begin();else if(S.st==='score')onward();else if(S.st==='pall')again();else if(S.st==='pause')pause()};

/* ---------- phones ---------- */
let sent='',sentT=0;const newest={},seen={};
const code=()=>room.code;
async function host(){hosting=true;scanUI(S.st);const late=setTimeout(()=>{$('noscan').innerHTML='<b>Får ikke kontakt</b>Mobilene kan ikke koble til på dette nettet. Bruk en privat PC på vanlig wifi. Jeg prøver videre, og QR-koden kommer her.'},9000);room=await BroytNet.host();clearTimeout(late);
const u=new URL('mobil.html#'+code(),location.href).href,q=qrcode(0,'M');q.addData(u);q.make();const n=q.getModuleCount();let d='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))d+=`M${x} ${y}h1v1h-1z`;$('qr').setAttribute('viewBox',`-3 -3 ${n+6} ${n+6}`);$('qr').firstElementChild.setAttribute('d',d);scanUI(menuOn?'menu':S.st);$('phmsg').textContent=`Uten kamera: ${u.split('#')[0].replace(/^https?:\/\//,'')}, kode ${code()}`;joinCard();room.onPeers(c=>peers(c.peers));tell()}
function peers(all){const cand=all.filter(p=>p.presence.role==='pad'),idOf=p=>String(p.presence.id||p.peer).slice(0,40);let ch=false;for(const p of cand)newest[idOf(p)]=Math.max(newest[idOf(p)]||0,+p.presence.t||0);const live=cand.filter(p=>(+p.presence.t||0)>=newest[idOf(p)]);
for(let i=0;i<4;i++){const d=pads[i];if(d&&!live.some(p=>p.peer===d.peer)){pads[i]=null;gone[i]={id:d.id,name:d.name};ch=true}}
for(const p of live){const id=idOf(p),v=p.presence;let i=pads.findIndex(d=>d?.peer===p.peer);if(i<0){const ok=k=>!pads[k]&&!chosen[k]&&(!running()||S.P.some(q=>q.i===k));i=[0,1,2,3].find(k=>ok(k)&&gone[k]?.id===id)??[0,1,2,3].find(k=>ok(k)&&gone[k]&&clean(v.name)&&gone[k].name===clean(v.name))??[0,1,2,3].find(k=>ok(k)&&!gone[k])??[0,1,2,3].find(ok)??-1;if(i<0)continue;pads[i]={peer:p.peer,id,a:false,s:0,x:0,y:0,c:+v.c||0,k:+v.k||0,e:+v.e||0,p:+v.p||0,v:''};gone[i]=null;inp[i].hits=0;ch=true;sfx('join')}
const d=pads[i],n=clean(v.name)||DEF[i];if(d.name!==n){d.name=n;ch=true;const q=S.P.find(q=>q.i===i);if(q){q.team=n;q.name=/^(card|count|play|pause)$/.test(S.st)?turnOf(n):n;const j=S.P.indexOf(q);if(S.tag?.[j]){S.tag[j].e.textContent=q.name;S.tag[j].w=0;S.tag[j].c.children[1].textContent=q.name}}}
d.a=v.a===1;d.x=clamp(+v.x||0,-1,1);d.y=clamp(+v.y||0,-1,1);d.s=clamp(Math.sign(+v.s||0),-1,1);const c=+v.c||0;if(c>d.c){inp[i].hits+=Math.min(3,c-d.c);d.c=c}
const e=+v.e||0;if(e>d.e){d.e=e;cheer(i,+v.ek|0)}const pn=clamp(+v.p|0,0,LOOKS.length-1);if(d.p!==pn){d.p=pn;if(S.st==='lobby')relook()}
const k=+v.k||0;if(k>d.k){d.k=k;if(S.st==='card'){if(performance.now()<S.cardAt)continue;S.ready.add(i);sfx('ready');readyUI()}else if(S.st==='play'&&!frame);else if(frame)inner()?.S.state==='pause'&&inner().pause();else next();ch=true}
if(typeof v.v==='string'&&v.v!==d.v){d.v=v.v;const[a,b]=v.v.split(':');if(S.st==='pick'&&S.pick.i===i&&a===S.pick.id)choose(S.pick.o[+b]);}}
if(ch){if(S.st==='lobby')slots();if(S.st==='card')readyUI();tell()}}
// what every phone should show right now
const HEI={r:CHEER.join(' ')};
function phone(i){const p=S.P.find(p=>p.i===i),st=S.st;if(st==='lobby')return{m:'vent',t:'Du er med!',k:'Start spillet',p:LOOKS[lookAt(i)],pn:LOOKS.length,...HEI};if(!p)return{m:'vent',t:'Bli med i neste runde'};
if(st==='card'){const r=S.ready.has(i),g=games[S.key],b=g.frame?{m:'styr'}:S.g.phone(p);return{...b,t:b.m==='styr'?(r?'Venter på de andre':'Venstre og høyre svinger. Trykk Klar!'):b.m==='vent'?(r?'Venter på de andre':'Les reglene på TV-en og trykk Klar'):r?'Venter på de andre. Øv i mens!':'Prøv! Trykk Klar når du skjønner det',...(p.name!==p.team||S.tw?{t:(p.name!==p.team?p.name+' spiller nå! ':'')+(S.tw?TW[S.tw][0]+' ':'')+(r?'Venter på de andre':'Trykk Klar')}:{}),k:r||performance.now()<S.cardAt?'':'Klar!'}}
if(frame){const s=inner()?.S,q=s?.P.find(q=>q.i===i);return{m:'styr',t:!q?'Gjør deg klar!':s.state==='pause'?'Pause':s.state==='count'?'Gjør deg klar!':FXT[['ice','stun','dizzy','ring','big','fast'].find(k=>q[k]>0)]||'Kjør!',k:s?.state==='pause'?'Fortsett':''}}
if(st==='count')return{...S.g.phone(p),t:p.name!==p.team?p.name+', gjør deg klar!':'Gjør deg klar!'};if(st==='play'||st==='over')return S.g.phone(p);if(st==='pause')return{m:'vent',t:'Pause',k:'Fortsett'};
if(st==='score'){const r=1+S.P.filter(q=>q.pts>p.pts).length;return{m:'vent',t:`Du har ${p.pts} poeng og ligger på ${r}. plass`,k:S.round>=S.rounds?'Til finalen':'Videre',...HEI}}
if(st==='pick')return S.pick.i===i?{m:'velg',t:'Du velger neste spill!',o:S.pick.o.map(k=>games[k].name),id:S.pick.id}:{m:'vent',t:nameOf(S.pick.i)+' velger neste spill',...HEI};
if(st==='pall'){const o=S.rank.find(o=>o.p===p);return{m:'vent',t:o.rank===0?'Du vant!':`Du ble nummer ${o.rank+1}`,k:'Spill igjen',...HEI}}return{m:'vent',t:''}}
function tell(){if(!room)return;const m={role:'host',seats:pads.map(d=>d?.peer||''),me:[0,1,2,3].map(i=>pads[i]?phone(i):0),vb},j=JSON.stringify(m);if(j===sent)return;sent=j;room.presence(JSON.parse(j))}

/* ---------- lobby controls ---------- */
// dressing up in the lobby shows at once
const relook=()=>{hall([0,1,2,3].map(i=>({i})));floats.forEach(o=>o.e.remove());floats=[]};
$('serie').children[1].onclick=e=>{if(performance.now()>sure){sure=performance.now()+3000;e.target.textContent='Sikker?';setTimeout(()=>e.target.textContent='Nullstill',3000);return}try{localStorage.removeItem('nbSerie')}catch(x){}tableUI()};
function slots(){if(document.activeElement?.closest?.('#slots')&&document.activeElement.tagName==='INPUT'&&$('slots').children.length){for(let i=0;i<4;i++)slotUI(i);return}$('slots').innerHTML=[0,1,2,3].map(i=>`<div class="slot" id="slot${i}" style="--c:${COL[i]}"><input id="name${i}" maxlength="28" autocomplete="off" aria-label="Navn på nisse ${i+1}"><button type="button" id="mode${i}"></button><div class="foot"><div class="keys" id="keys${i}"></div><button type="button" class="pynt" id="pynt${i}" aria-label="Bytt pynt på nisse ${i+1}"></button></div></div>`).join('');
for(let i=0;i<4;i++){$('name'+i).oninput=e=>{cfg.names[i]=e.target.value;save()};$('pynt'+i).onclick=()=>{cfg.pynt[i]=(cfg.pynt[i]+1)%LOOKS.length;save();relook();slotUI(i)};$('mode'+i).onclick=()=>{const k=kind(i),n={key:'bot',bot:'off',off:'key'}[k]||'bot';cfg.modes[i]=n;chosen[i]=n==='key';save();slotUI(i);countUI()};slotUI(i)}countUI()}
// how many play: the computer fills up to that number, and the rest of the places stay empty
const countUI=()=>{$('ant').value=String(Math.max(2,[0,1,2,3].filter(i=>kind(i)!=='off').length))};
$('ant').onchange=e=>{const l=[0,1,2,3],n=+e.target.value;for(const i of[...l].reverse())if(l.filter(k=>kind(k)!=='off').length>n&&kind(i)==='bot')cfg.modes[i]='off';for(const i of[...l].reverse())if(l.filter(k=>kind(k)!=='off').length>n&&kind(i)==='key')cfg.modes[i]='off';for(const i of l)if(l.filter(k=>kind(k)!=='off').length<n&&kind(i)==='off')cfg.modes[i]='bot',chosen[i]=false;save();slots()};
function slotUI(i){const k=kind(i),n=$('name'+i),b=$('mode'+i);b.disabled=n.disabled=k==='pad';if(document.activeElement!==n)n.value=k==='pad'?nameOf(i):cfg.names[i];b.textContent=k==='pad'?'Mobil':MODE[k];$('slot'+i).classList.toggle('off',k==='off');$('pynt'+i).textContent=LOOKS[lookAt(i)];$('pynt'+i).hidden=k==='pad'||k==='off';$('keys'+i).innerHTML=k==='pad'?'Styrer fra mobilen':k==='key'?`<kbd>${KEYS[i][2]}</kbd><kbd>${KEYS[i][3]}</kbd>`:k==='bot'?'Styres av maskinen':'Trykk for å bli med'}
const muteUI=()=>{NB.setMute(cfg.mute);for(const e of document.querySelectorAll('.mute'))e.textContent=cfg.mute?'Lyd av':'Lyd på'};for(const e of document.querySelectorAll('.mute'))e.onclick=()=>{audio();cfg.mute=!cfg.mute;save();muteUI();e.blur()};
for(const k of['lvl','len']){$(k).value=cfg[k];if(!$(k).value){$(k).selectedIndex=0;cfg[k]=$(k).value}$(k).onchange=e=>{cfg[k]=k==='lvl'?+e.target.value:e.target.value;save()}}
$('sun').value=gfx.sun;$('sun').onchange=e=>{gfx.sun=+e.target.value;quality()};$('gfx').value=gfx.mode;$('gfx').onchange=e=>{gfx.mode=e.target.value;if(gfx.mode==='auto')gfx.lvl=0;quality()};
$('start').onclick=()=>start();$('games').onclick=menu;$('mback').onclick=lobby;$('wm').onclick=()=>{if(performance.now()>S.lock)menu()};$('again').onclick=resume;$('cgo').onclick=begin;$('sn').onclick=onward;$('wn').onclick=()=>{if(performance.now()>S.lock)again()};$('resume').onclick=$('pbtn').onclick=pause;for(const e of document.querySelectorAll('.home'))e.onclick=leave;
const fsEl=()=>document.fullscreenElement||document.webkitFullscreenElement,fsOk=document.fullscreenEnabled||document.webkitFullscreenEnabled;$('full').hidden=!fsOk;
async function full(){try{if(fsEl())await(document.exitFullscreen||document.webkitExitFullscreen).call(document);else{const e=document.documentElement;await(e.requestFullscreen||e.webkitRequestFullscreen).call(e)}}catch(e){$('msg').hidden=false;$('msg').textContent='Nettleseren tillot ikke fullskjerm. Prøv F11.'}}
$('full').onclick=()=>{full();$('full').blur()};document.addEventListener('fullscreenchange',()=>$('full').textContent=fsEl()?'Avslutt fullskjerm':'Fullskjerm');
const stickNow=()=>!!games[S.key]?.stick,seatOf=c=>stickNow()?KEYS5.findIndex(k=>k.includes(c)):KEYS.findIndex(k=>k[0]===c||k[1]===c);
addEventListener('keydown',e=>{if(/INPUT|SELECT/.test(e.target.tagName)){if(e.key==='Enter'&&S.st==='lobby'&&!e.repeat)start();return}if(e.code==='Escape'){if(menuOn)lobby();else pause();return}if(e.code==='KeyF'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&fsOk&&S.st==='lobby'){full();return}
const i=seatOf(e.code);if(i>=0&&running()){e.preventDefault();if(!e.repeat){if(!pads[i]&&cfg.modes[i]==='key'&&!anyPad())chosen[i]=true;if(!pads[i]&&(!stickNow()||KEYS5[i][4]===e.code))inp[i].hits++;down.add(e.code)}return}
if((e.code==='Space'||e.code==='Enter')&&!e.repeat&&e.target.tagName!=='BUTTON'&&!menuOn){e.preventDefault();if(S.st!=='pick')next()}});
addEventListener('keyup',e=>down.delete(e.code));addEventListener('blur',()=>down.clear());document.addEventListener('visibilitychange',()=>{if(document.hidden&&(S.st==='play'||S.st==='count')&&!frame)pause()});

/* ---------- loop ---------- */
let prev=0,acc=0;
function loop(now){requestAnimationFrame(loop);const raw=(now-prev)/1000;prev=now;const dt=clamp(raw,0,.05);S.t+=dt;if(now-sentT>90){sentT=now;tell();$('sound').hidden=cfg.mute||!anyPad()||NB.ctx()?.state==='running'}
if(frame&&inner()?.S.state!==undefined){frameT+=dt;return}playMusic(S.st==='play'&&S.key==='pipe'?Math.min(2.1,1.15+(S.pt||0)*.013):S.g?.left!=null&&S.g.left<12&&S.st==='play'?1.3:1);measure(raw);
if(S.auto<1e8&&/^(card|score|pick)$/.test(S.st)){S.auto-=dt;if(S.st==='card')$('ct').textContent=S.auto<15?`Starter om ${Math.ceil(S.auto)}`:'';else if(S.st==='score')$('sn').textContent=`${S.sn} (${Math.max(1,Math.ceil(S.auto))})`;if(S.auto<=0){S.auto=1e9;if(S.st==='card')begin();else if(S.st==='score')onward();else choose(pick(S.pick.o))}}else if(S.st==='card')$('ct').textContent='';
if(S.st==='count'){const a=Math.ceil(S.count-.4);S.count-=dt;const b=Math.ceil(S.count-.4);if(a!==S.last&&a>0){S.last=a;shout(String(a),.9);sfx('tick')}if(b<=0){S.st='play';S.pt=0;for(const q of inp)q.hits=0;shout('Kjør!',.8);sfx('go')}}
if(S.st==='play'||S.st==='card'&&S.g){S.pt=(S.pt||0)+dt;acc=Math.min(acc+dt*(S.tw==='fart'?1.6:1),.16);while(acc>=1/60&&S.g){S.g.step(1/60);acc-=1/60}}
if(S.st!=='pause')S.g?.draw(S.t,dt);stage?.draw(S.t);if(S.g)hud(dt);if(floats.length)drift();if(shoutT>0&&(shoutT-=dt)<=0)$('shout').textContent='';render(S.st==='pause'?0:dt,S.t);if(S.st==='play'&&S.g?.done)finish(S.P.map(p=>S.g.score(p)))}
addEventListener('pointerdown',audio);addEventListener('keydown',audio);
muteUI();lobby();NB.S=S;NB.shell={start,menu,begin,onward,choose,lobby,openGame,pads,kind,cfg,io,finish,get frame(){return frame},inner};
if(!touchy||innerWidth>900)host();else{$('phmsg').innerHTML='Åpne denne siden på en PC. <a href="mobil.html">Bruk mobilen som kontroller</a>'}
requestAnimationFrame(t=>{prev=t;loop(t)});
// a browser may show a stored old edition for a while. Look once for a newer one, and load it
try{const v=document.querySelector('script[src*="nb.js"]').src.split('v=')[1];if(v)fetch(location.pathname,{cache:'reload'}).then(r=>r.text()).then(t=>{const w=t.match(/nb\.js\?v=(\w+)/)?.[1];if(w&&w!==v&&S.st==='lobby'&&sessionStorage.getItem('nbNy')!==w){sessionStorage.setItem('nbNy',w);location.reload()}}).catch(()=>{})}catch(e){}
}
