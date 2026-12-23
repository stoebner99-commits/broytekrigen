/* Two games played on the phones: draw and guess, and the Christmas bluff. The big screen shows them on a board over a small stage */
{
const {T,rnd,pick,COL,hex,sfx,M,mat,add,cyl,box,rbox,group,weld,nisse,pose,tree,burst,PARTY,games}=NB;
const shuffle=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a},norm=t=>t.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
// a guess that shares a telling word with the truth is no lie ("kylling" for "kylling fra KFC")
const DULL=/^(gammel|gamle|rundt|nemlig|feire|spilte|mister|mistet|under|over|etter|noen|eller)$/,close=(t,a)=>{const w=s=>s.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(x=>(x.length>3||x==='kfc'||x==='h0h')&&!DULL.test(x)),A=w(a);return norm(t)===norm(a)||w(t).some(x=>A.some(y=>x===y||x.length>4&&y.length>4&&(x.startsWith(y)||y.startsWith(x))))};
const el=(p,tag,cls,t)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(t!==undefined)e.textContent=t;p?.append(e);return e},B=()=>document.getElementById('board');
const name=(p,q,extra='')=>{const e=el(p,'span','who',q.p.name+extra);e.style.background=COL[q.i];return e};
// what has been asked already is remembered, so a new evening brings new things
const fresh=(key,n,all)=>{let u=[];try{u=JSON.parse(localStorage.getItem(key))||[]}catch(e){}let l=shuffle([...all.keys()].filter(i=>!u.includes(i)));if(l.length<n){u=[];l=l.concat(shuffle([...all.keys()].filter(i=>!l.includes(i))))}l=l.slice(0,n);try{localStorage.setItem(key,JSON.stringify(u.concat(l)))}catch(e){}return l.map(i=>all[i])};
function stage(root,P,easel){const n=P.length;tree(root,0,-9,1.1);return P.map((p,k)=>{const x=(k-(n-1)/2)*4.4,c=hex(COL[p.i]),m=mat(c,{emissive:c,emissiveIntensity:.25}),s=group(root,x,0,1.1);if(easel){for(const q of[-1,1])add(s,cyl(.07,.07,2.6,6),M.wood,q*.6,1.2,.1,-.12,0,q*.12);add(s,rbox(1.9,1.5,.12,.04),M.plank,0,1.45,.12,-.12);add(s,box(1.5,.12,.1),m,0,1.45,.24,-.12);s.position.x+=1.35;s.scale.setScalar(.85)}else{add(s,rbox(2.3,1.3,.9,.12),m,0,.65,0);add(s,rbox(2.5,.2,1.1,.08),M.snow,0,1.35,0)}weld(s);
return{p,i:p.i,k,x,pts:0,joy:0,g:nisse(root,c,x,0,0,1.35)}})}
const cam=n=>({dir:[0,.12,1],at:[0,1,0],pts:[[-n*2.3,0,2],[n*2.3,0,2],[0,4.4,0]],top:()=>innerHeight*.66,bottom:6,ptop:()=>innerHeight*.4});
const animate=(G,t,dt,busy)=>{for(const q of G){q.joy-=dt;pose(q.g,q.joy>0?'cheer':busy(q)?'walk':'idle',t*(q.joy>0?1:.5),q.i)}};
const give=(q,n,io)=>{if(!n)return;q.pts+=n;q.joy=2.5;io.pop(q.i,'+'+n)};
// o has live getters, so it must be filled up and not copied
const common=(G,o)=>{const d={frac:p=>{const m=Math.max(6,...G.map(q=>q.pts));return G.find(q=>q.p===p).pts/m},pos:p=>[G.find(q=>q.p===p).x,4.1,0],score:p=>G.find(q=>q.p===p).pts,free(){const b=B();b.textContent='';b.hidden=true;b.className=''}};for(const k in d)if(!(k in o))o[k]=d[k];return o};

/* ---------- 6: draw and guess ---------- */
const WORDS=[['Snømann','Julenisse','Engel','Pepperkakemann','Nøtteknekker'],['Reinsdyr','Elg','Hest','Geit','Gris'],['Juletre','Julestjerne','Julekrans','Julekule','Adventsstake'],['Slede','Ski','Skøyter','Rumpeakebrett','Snøscooter'],['Ribbe','Kransekake','Lutefisk','Risgrøt','Julepølse'],['Pepperkakehus','Stall','Kirke','Iglo','Hytte'],['Votter','Julestrømpe','Nisselue','Skjerf','Julegenser'],['Julegave','Julekort','Julekalender','Godteskål','Sekk'],['Nissen i pipa','Snøballkrig','Gang rundt juletreet','Nissen sover','Snøstorm'],['Katten velter treet','Bestefar snorker','Noen åpner gave','Noen baker','Noen synger'],['Pingvin','Isbjørn','Rev','Ugle','Sel'],['Fyrverkeri','Stearinlys','Bål','Nordlys','Lyslenke']];
games.tegn={name:'Tegn og gjett',rule:'Alle tegner hvert sitt ord på mobilen. Så gjetter dere på hverandres tegninger, og raske svar gir mest!',how:'Tegn med fingeren',tune:'pynt',phones:true,
build(root,P,io){const G=stage(root,P,true),b=B();b.hidden=false;b.className=io.practice?'papers':'';const sess=Math.random().toString(36).slice(2,6);
let ph='tegn',tm=45,round=0,rounds=1,end=0,cur=null,queue=[],cv=null,age=0,seen=0,said=0,done=0;
for(const q of G){q.log='';q.id=sess+q.i;q.v=-1}
if(io.practice)for(const q of G.filter(q=>io.human(q.i))){const d=el(b,'figure');q.cv=el(d,'canvas');q.cv.width=q.cv.height=260;name(d,q);INK.paint(q.cv,'')}
const sets=io.practice?[]:fresh('nbOrd',8,WORDS);
const head=(h,t)=>{b.textContent='';el(b,'h2','',h);if(t)el(b,'p','',t)};
function begin(){ph='tegn';tm=45;end=0;for(const q of G){q.log='';q.ok=false;q.id=sess+round+q.i;const s=sets[(round*4+q.k)%sets.length],w=shuffle(s);q.word=w[0];q.opts=shuffle(w.slice(0,4));q.drew=io.human(q.i)}if(!round)rounds=G.filter(q=>q.drew).length<3?2:1;b.className='';head('Alle tegner!','Ordet ditt står på mobilen. Ikke vis det til noen.')}
function guess(){cur=queue.shift();if(!cur){round++;if(round<rounds&&G.some(q=>io.human(q.i)))return begin();ph='slutt';done=.01;return}
ph='gjett';tm=16;age=seen=0;end=0;for(const q of G){q.a=null;q.bt=rnd(4,12)}b.textContent='';b.className='duo';cv=el(b,'canvas');cv.width=cv.height=640;const r=cur.side=el(b,'div');el(r,'h2','','Hva er dette?');const by=el(r,'p','','Tegnet av ');name(by,cur);const o=el(r,'div','opts');cur.opts.forEach(w=>el(o,'span','',w));sfx('pop')}
function answer(){ph='fasit';tm=5.2;INK.paint(cv,cur.log);const R=G.filter(q=>q.a&&cur.opts[q.a.x]===cur.word).sort((a,b)=>a.a.t-b.a.t),r=cur.side;r.textContent='';el(r,'p','','Det var');el(r,'h2','gull',cur.word);const l=el(r,'div','rows');R.forEach((q,k)=>{const n=[3,2,1][k]||1;name(l,q,' +'+n);give(q,n,io);io.stat(q.i,'gjett',1)});if(R.length){give(cur,R.length,io);io.stat(cur.i,'tegnet',R.length);name(l,cur,' +'+R.length+' for tegningen');sfx('win')}else{el(l,'p','','Ingen gjettet riktig!');sfx('bad')}}
if(!io.practice)begin();
return common(G,{get left(){return io.practice||ph==='fasit'||done?null:Math.max(0,tm)},get done(){return done>.4},pos:p=>io.practice?null:[G.find(q=>q.p===p).x,4.1,0],cam:cam(P.length),
step(dt){for(const q of G)io.take(q.i);if(io.practice)return;if(done){done+=dt;return}tm-=dt;age+=dt;
if(ph==='tegn'){const D=G.filter(q=>q.drew&&io.human(q.i));if((tm<0||D.every(q=>q.ok))&&!end){end=1.2;tm=Math.min(tm,0)}if(end&&(end-=dt)<=0){queue=shuffle(G.filter(q=>INK.parse(q.log).length));guess()}else if(!end&&tm<5.9&&Math.ceil(tm)!==said){said=Math.ceil(tm);sfx('tick')}}
else if(ph==='gjett'){const O=G.filter(q=>q!==cur);for(const q of O)if(!q.a&&!io.human(q.i)&&(q.bt-=dt)<0){const y=cur.opts.indexOf(cur.word);q.a={x:Math.random()<[.3,.5,.7][io.lvl]?y:pick([0,1,2,3].filter(i=>i!==y)),t:age}}if(!end&&(tm<0||O.every(q=>q.a))){end=.8;tm=Math.max(0,tm)}if(end&&(end-=dt)<=0)answer()}
else if(tm<0)guess()},
draw(t,dt){animate(G,t,dt,q=>ph==='tegn'&&!io.practice&&q.drew&&!q.ok);if(io.practice){for(const q of G)if(q.cv&&q.v!==q.log.length){q.v=q.log.length;INK.paint(q.cv,q.log)}}else if(ph==='gjett'&&cv&&seen<1){seen=Math.min(1,.05+age/5);INK.paint(cv,cur.log,seen)}},
ink(i,id,at,s){const q=G.find(q=>q.i===i);if(!q||id!==q.id||!(ph==='tegn')||at>q.log.length||at%4||at+s.length<=q.log.length||at+s.length>16000)return;q.log=q.log.slice(0,at)+s},
ok(i){const q=G.find(q=>q.i===i);if(q&&ph==='tegn'&&q.log&&!q.ok){q.ok=true;sfx('ready')}},
answer(i,id,x){const q=G.find(q=>q.i===i);if(q&&ph==='gjett'&&q!==cur&&!q.a&&id===cur.id&&cur.opts[x]){q.a={x,t:age};sfx('ready')}},
chip:p=>{const q=G.find(q=>q.p===p);return io.practice?'':q.pts+' poeng'+(ph==='tegn'&&q.ok||ph==='gjett'&&q.a?' ✓':'')},
phone:p=>{const q=G.find(q=>q.p===p);if(io.practice)return{m:'tegn',id:q.id,n:q.log.length};if(ph==='tegn')return q.ok||end||!q.drew?{m:'vent',t:q.ok?'Fint! Venter på de andre':'Tiden er ute!'}:{m:'tegn',t:'Tegn: '+q.word,id:q.id,n:q.log.length,k:'Ferdig'};
if(ph==='gjett')return q===cur?{m:'vent',t:'De andre gjetter på tegningen din!'}:q.a?{m:'vent',t:'Svaret er sendt!'}:{m:'velg',t:'Hva har '+cur.p.name+' tegnet?',o:cur.opts,id:cur.id};return{m:'vent',t:'Du har '+q.pts+' poeng'}}})}};

/* ---------- 7: the Christmas bluff. a = the truth, d = lies for the computer and for those who are stuck ---------- */
const FACTS=[
['I Japan er det vanlig å spise ____ i jula.','kylling fra KFC',['sushi formet som juletrær','grillet blekksprut','risgrøt med tang','pizza med ananas','sjokoladefisk']],
['I Caracas i Venezuela drar mange til julemessen på ____.','rulleskøyter',['esel','hoppestylter','moped','sparkesykkel','kamel']],
['I Gävle i Sverige bygger de hvert år en kjempestor ____ som ofte blir satt fyr på.','bukk av halm',['snømann av papir','elg av tre','nisse av strikketøy','kanelbolle','sokk']],
['I Catalonia i Spania slår barna på en ____ til den «bæsjer» gaver.','trestokk',['tromme','madrass','gresskarmann','trillebår','stor potet']],
['I Ukraina er det gammel tradisjon å pynte juletreet med ____.','spindelvev',['sokker','løk','fiskebein','skjeer','agurker']],
['I desember 1965 ble Jingle Bells spilt fra ____.','verdensrommet',['en ubåt','toppen av Mount Everest','Sydpolen','et fengsel','en luftballong']],
['I Wales er det en gammel juleskikk å gå fra dør til dør med ____ på en stang.','en hesteskalle',['en ost','et bilde av kongen','en levende høne','en våt sokk','en lykt av is']],
['På Island spiser julekatten folk som ikke har fått ____ til jul.','nye klær',['ny tannbørste','fisk til middag','klippet håret','vasket gulvet','julekort']],
['En av de islandske julenissene er kjent for å ____ om natten.','smelle med dører',['kile folk på tærne','spise opp såpen','gjemme fjernkontrollen','snorke i badekaret','bytte om på skoene']],
['I Oaxaca i Mexico konkurrerer folk før jul i å skjære figurer av ____.','reddiker',['ost','såpe','bananer','poteter','is']],
['Julenissen i Canada har postnummeret ____.','H0H 0H0',['XMA 5XX','N0R DP0L','R3D N05E','2412','S4N TA1']],
['I den norske utgaven av Tre nøtter til Askepott er alle stemmene lest av ____.','én mann',['en skoleklasse','to søstre','kongen','et kor fra Bergen','en værmelder']],
['Noen av de første kunstige juletrærne ble laget i Tyskland av ____.','gåsefjær',['gamle paraplyer','brødskorper','hestehår','grønne sokker','flaskebunner']],
['Rudolf med den røde nesen ble funnet på i 1939 av en som jobbet for ____.','en varehuskjede',['en dyrehage','en neselege','en lyspærefabrikk','et sirkus','politiet']],
['På 1640-tallet forbød de som styrte i England ____.','å feire jul',['å eie juletre','røde luer','å synge innendørs','snøballkasting','å gi bort sokker']],
['Julen 1914 tok soldater på hver sin side pause i krigen, og noen av dem ____.','spilte fotball',['bakte pepperkaker','bygde en snøborg','gikk på ski','holdt danseshow','byttet hester']],
['I Finland er det vanlig å ____ på julaften.','gå i badstue',['bade i kakao','sove i snøen','spise middag baklengs','kle ut hunden','klippe håret']],
['På Filippinene begynner radioen å spille julesanger i ____.','september',['mai','januar','juli','november','april']],
['Hvis reinsdyrene til nissen har gevir på julaften, er de trolig ikke voksne hanner. De har nemlig ____ før jul.','mistet geviret',['gått i hi','reist til Sverige','blitt hvite','sluttet å fly','fått ferie']],
['På Grønland lager man retten kiviak ved å fylle ____ med små sjøfugler.','et selskinn',['en støvel','en hvaltann','en tønne med brus','et isfjell','en ryggsekk']],
['I Italia kommer ____ med gaver natt til 6. januar.','en gammel heks',['en snill ulv','tre katter','en pizzabaker','en syngende fisk','paven på ski']],
['I Nederland legger barna gjerne ____ i skoen til hesten til Sinterklaas.','en gulrot',['en sokk','en ost','sukkertøy til tennene','et kart','en tulipan']],
['Da Glade jul ble framført første gang i 1818, ble sangen spilt på ____.','gitar',['sag','trekkspill','kubjeller','tomme flasker','sekkepipe']],
['Det første juletreet med elektriske lys, i 1882, kunne også ____.','snurre rundt',['spille musikk','snø på seg selv','si god jul','lukte appelsin','gå ned trappen']],
['I Sverige samles flere millioner foran TV-en på julaften for å se ____.','Donald Duck',['kongen pakke opp gaver','en peis som brenner','reprise av Melodi Grand Prix','elgjakt','noen koke skinke']],
['På øya Christmas Island vandrer millioner av ____ over veiene mot havet hvert år.','røde krabber',['pingviner','nisser i badebukse','skilpadder','hvite kaniner','grønne maur']]].map(([q,a,d])=>({q,a,d}));
games.bloff={name:'Julebløffen',rule:'Finn på en løgn som høres sann ut. Etterpå skal alle finne det riktige svaret. Lur de andre!',how:'2 poeng for sannheten, 1 for hver du lurer',tune:'snik',phones:true,
build(root,P,io){const G=stage(root,P),b=B(),sess=Math.random().toString(36).slice(2,6),N=3,F=io.practice?[]:fresh('nbFakta',N,FACTS);let ph='skriv',tm=0,r=-1,end=0,O=[],show=[],done=0,said=0,f=null;
const ask=t=>{b.textContent='';b.className='';b.hidden=false;el(b,'p','',`Spørsmål ${r+1} av ${N}`);const h=el(b,'h2','ask');f.q.split('____').forEach((s,i)=>{if(i)el(h,'u','',t||'          ');h.append(s)})};
function next(){r++;f=F[r];if(!f){done=.01;return}ph='skriv';tm=55;end=0;const d=shuffle(f.d);for(const q of G){q.w='';q.err=0;q.a=null;q.ex=d[q.k];q.bt=rnd(4,14)}f.rest=d;ask();el(b,'p','tips','Skriv en løgn på mobilen som passer der streken er.')}
function vote(){ph='velg';tm=32;end=0;O=[{t:f.a,by:[],yes:true}];for(const q of G)if(q.w){const o=O.find(o=>norm(o.t)===norm(q.w));o?o.by.push(q):O.push({t:q.w,by:[q]})}for(const t of f.rest)if(O.length<Math.max(4,Math.min(5,P.length+1))&&!O.some(o=>norm(o.t)===norm(t)))O.push({t,by:[]});O=shuffle(O);for(const q of G){q.list=O.filter(o=>!o.by.includes(q));q.a=null;q.bt=rnd(4,13)}ask();const l=el(b,'div','svar');for(const o of O){o.e=el(l,'div');el(o.e,'b','',o.t.toUpperCase());o.x=el(o.e,'span')}sfx('pop')}
function reveal(){ph='fasit';for(const o of O)o.v=G.filter(q=>q.a===o);show=[...O.filter(o=>!o.yes&&o.v.length),O.find(o=>o.yes)];tm=1.2;sfx('drum')}
function one(){const o=show.shift();if(!o)return next();o.e.classList.add(o.yes?'ja':'nei');tm=o.yes?5:3.4;const n=o.v.length;if(o.yes){el(o.x,'i','','Sant!');for(const q of o.v){name(o.x,q,' +2');give(q,2,io);io.stat(q.i,'sann',1)}for(const q of O)if(!q.yes&&!q.v.length)q.e.classList.add('nei');sfx(n?'win':'bad')}else{el(o.x,'i','','Løgn'+(o.by.length?' fra ':' fra datamaskinen'));for(const q of o.by){name(o.x,q,' +'+n);give(q,n,io);io.stat(q.i,'lurt',n)}el(o.x,'i','','lurte');for(const q of o.v)name(o.x,q);sfx('caught')}}
if(!io.practice)next();
return common(G,{get left(){return io.practice||ph==='fasit'||done?null:Math.max(0,tm)},get done(){return done>.4},cam:cam(P.length),
step(dt){for(const q of G)io.take(q.i);if(io.practice)return;if(done){done+=dt;return}tm-=dt;if(ph==='fasit'){if(tm<0)one();return}
for(const q of G)if(!io.human(q.i)&&(q.bt-=dt)<0){if(ph==='skriv'){if(!q.w)q.w=q.ex}else if(!q.a)q.a=Math.random()<[.25,.4,.55][io.lvl]?q.list.find(o=>o.yes):pick(q.list.filter(o=>!o.yes))}
if(!end&&(tm<0||G.every(q=>ph==='skriv'?q.w:q.a)))end=.8;if(end&&(end-=dt)<=0)ph==='skriv'?vote():reveal();else if(!end&&tm<5.9&&Math.ceil(tm)!==said){said=Math.ceil(tm);sfx('tick')}},
draw(t,dt){animate(G,t,dt,q=>!io.practice&&ph!=='fasit'&&!(ph==='skriv'?q.w:q.a))},
write(i,id,t){const q=G.find(q=>q.i===i);if(!q||ph!=='skriv'||q.w||id!==sess+r+'s'+q.err)return;t=t.replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2060-\u2069]/g,' ').replace(/\s+/g,' ').trim().slice(0,32);const n=norm(t);if(!n)return;if(close(t,f.a)){q.err++;return}q.w=t;sfx('ready')},
answer(i,id,x){const q=G.find(q=>q.i===i);if(q&&ph==='velg'&&!q.a&&id===sess+r+'v'&&q.list[x]){q.a=q.list[x];sfx('ready')}},
chip:p=>{const q=G.find(q=>q.p===p);return io.practice?'':q.pts+' poeng'+(ph==='skriv'&&q.w||ph==='velg'&&q.a?' ✓':'')},
phone:p=>{const q=G.find(q=>q.p===p);if(io.practice)return{m:'vent'};if(!done&&ph==='skriv')return q.w?{m:'vent',t:'Sendt! Venter på de andre'}:{m:'skriv',t:q.err?'Oi, det er for nær sannheten! Finn på noe annet.':f.q.replace('____','_____'),id:sess+r+'s'+q.err,ex:q.ex};
if(!done&&ph==='velg')return q.a?{m:'vent',t:'Svaret er sendt!'}:{m:'velg',t:'Hva er sant?',o:q.list.map(o=>o.t.toUpperCase()),id:sess+r+'v'};return{m:'vent',t:'Du har '+q.pts+' poeng'}}})}};
}
