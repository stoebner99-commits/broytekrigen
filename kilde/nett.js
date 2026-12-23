/* Connection for the open web edition: phones talk straight to the big screen (WebRTC). PeerJS' free service
   only introduces them to each other. Both sides keep retrying. Every message carries the sender's whole state
   and a number, so duplicates and lost messages do no harm. */
window.BroytNet=(()=>{
const CFG={peer:{},...window.BROYT_NET};
const PRE=CFG.pre||'broytekrigen-',KEY=CFG.key||'broytKode',ABC='ABCDEFGHJKLMNPRSTUVWXYZ',uid=()=>Math.random().toString(36).slice(2,12);
const newCode=()=>Array.from({length:4},()=>ABC[Math.random()*ABC.length|0]).join('');
const okMsg=d=>d&&typeof d==='object'&&!Array.isArray(d)&&JSON.stringify(d).length<2500;

// the same code every time on this computer, so a QR code stays valid between evenings
function myCode(){let c='';try{c=localStorage.getItem(KEY)||''}catch(e){}if(!/^[A-Z]{4}$/.test(c)){c=newCode();try{localStorage.setItem(KEY,c)}catch(e){}}return c}

function host(){return new Promise(ok=>{let code=myCode(),taken=0;const me=uid(),pads=new Map(),subs=[],conns=new Set();let mine={},n=Date.now(),done=false;
const snap=()=>[{peer:'host',presence:mine,sameTab:true,kind:'viewer'},...[...pads].filter(([,p])=>p.on).map(([id,p])=>({peer:id,presence:p.data,sameTab:false,kind:'viewer'}))];
const fire=()=>{const peers=snap();for(const f of subs)f({peers})};
const tellAll=()=>{const d={h:me,n:++n,d:mine};for(const c of conns)if(c.open)c.send(d);};
const hear=m=>{if(!okMsg(m)||typeof m.p!=='string')return;if(m.h!==me){if(!m.h)tellAll();return}
let p=pads.get(m.p);if(!p){if(pads.size>=20)for(const[k,q]of pads)if(!q.on)pads.delete(k);if(pads.size>=20)return;pads.set(m.p,p={on:false,n:0})}
p.seen=Date.now();if(m.bye){if(p.on){p.on=false;fire()}return}if(!(m.n>p.n)||!okMsg(m.d))return;p.n=m.n;const j=JSON.stringify(m.d);if(p.on&&p.j===j)return;p.j=j;p.data={...m.d,role:'pad',host:'host'};p.on=true;fire()};
const ready=()=>{if(done)return;done=true;
// a locked phone goes quiet without closing: let a computer gnome take over until it speaks again
setInterval(()=>{const now=Date.now();let ch=false;for(const p of pads.values())if(p.on&&now-p.seen>4000){p.on=false;ch=true}tellAll();if(ch)fire()},1000);
ok({code,peers:snap,onPeers:f=>{subs.push(f);fire()},onConnection(){},presence:async patch=>{mine={...mine};for(const k in patch)if(patch[k]===null)delete mine[k];else mine[k]=patch[k];tellAll()}})};
let peer;const direct=()=>{let old=false;const again=()=>{if(old)return;old=true;P.destroy();setTimeout(direct,done?3000:1200)},P=peer=new Peer(PRE+code,{...CFG.peer});
P.on('open',ready);P.on('connection',c=>{if(conns.size>=20)return c.close();c.on('open',()=>{conns.add(c);tellAll()});c.on('data',m=>hear(m));const x=()=>conns.delete(c);c.on('close',x);c.on('error',x)});
// losing the introduction service does not cut phones that are already connected
P.on('disconnected',()=>{setTimeout(()=>{if(!old&&!P.destroyed&&P.disconnected)try{P.reconnect()}catch(e){}},2000)});
P.on('error',e=>{// the code is in use, as when the game is open in another tab: try once more, then take a new one, so nobody waits for the QR code
if(e?.type==='unavailable-id'&&!done&&++taken>1){code=newCode();taken=0}if(!conns.size)again()})};
try{direct()}catch(e){}
addEventListener('pagehide',()=>{peer?.destroy()})})}

/* phone side: keeps trying until it has the screen, and again if it loses it */
function join(code,on){const me=uid();let mine=null,n=0,h='',hn=0,heard=0,peer,c=null,met=false,cSeen=0,dead=false,born=Date.now(),said='';
const say=s=>{if(s!==said){said=s;on.state(s)}};
const out=m=>{if(c?.open)c.send(m)};
const push=()=>out({p:me,h,n:++n,d:h?mine:undefined});
const hear=(m,rtc)=>{if(dead||!okMsg(m)||typeof m.h!=='string'||!okMsg(m.d))return;const now=Date.now();if(rtc)cSeen=now;if(h!==m.h){if(h&&now-heard<4000)return;h=m.h;hn=0;heard=now;hn=m.n;said='';on.data(m.d,me);push();return}heard=now;if(m.n<=hn)return;hn=m.n;said='';on.data(m.d,me)};
const direct=()=>{if(dead)return;let old=false;const again=ms=>{if(old)return;old=true;P.destroy();if(!dead)setTimeout(direct,ms)},P=peer=new Peer({...CFG.peer});
P.on('open',()=>{met=true;const C=P.connect(PRE+code,{reliable:true}),t=setTimeout(()=>{if(!C.open)again(500)},9000);C.on('open',()=>{clearTimeout(t);c=C;cSeen=Date.now();push()});C.on('data',m=>hear(m,true));C.on('close',()=>{clearTimeout(t);if(c===C)c=null;again(1500)})});
P.on('error',()=>{if(!c?.open)again(3000)})};
try{direct()}catch(e){}
const beat=setInterval(()=>{const now=Date.now();push();if(h&&now-heard>5000)say('borte');else if(!h&&now-born>9000)say(met?'ukjent':'nett');if(c&&now-cSeen>8000){c.close();c=null}},1000);
on.state('kobler');return{send(d){mine=d;push()},leave(){out({p:me,h,bye:1});dead=true;clearInterval(beat);setTimeout(()=>{peer?.destroy()},300)}}}
return{host,join}})();
