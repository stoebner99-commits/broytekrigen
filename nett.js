/* Connection for the open web edition: phones talk straight to the big screen over WebRTC.
   PeerJS' free public service only introduces the two to each other. The object returned has the
   same shape as the room the game already uses: peers(), onPeers(), presence(). */
window.BroytNet=(()=>{
const PRE='broytekrigen-',ABC='ABCDEFGHJKLMNPRSTUVWXYZ',opt=()=>({...window.BROYT_PEER});
const newCode=()=>Array.from({length:4},()=>ABC[Math.random()*ABC.length|0]).join('');
const small=d=>d&&typeof d==='object'&&!Array.isArray(d)&&JSON.stringify(d).length<2000;
// the same code every time on this computer, so a QR code stays valid between evenings
const saved=()=>{try{const c=localStorage.getItem('broytKode');if(/^[A-Z]{4}$/.test(c))return c}catch(e){}return''};
function host(tries=7){return new Promise((ok,no)=>{const code=(tries>2&&saved())||newCode(),peer=new Peer(PRE+code,opt()),pads=new Map(),subs=[];let mine={},up=false;
const snap=()=>[{peer:peer.id,presence:mine,sameTab:true,kind:'viewer'},...[...pads].filter(([,p])=>p.on).map(([id,p])=>({peer:id,presence:p.data,sameTab:false,kind:'viewer'}))];
const fire=()=>{const peers=snap();for(const f of subs)f({peers})};
const timer=setTimeout(()=>{if(!up){peer.destroy();no(new Error('timeout'))}},15000);
peer.on('open',()=>{if(up)return;up=true;clearTimeout(timer);try{localStorage.setItem('broytKode',code)}catch(e){}
// a locked phone goes quiet without closing: let a computer gnome take over until it speaks again
setInterval(()=>{const now=Date.now();let ch=false;for(const p of pads.values()){if(p.on&&now-p.seen>4000){p.on=false;ch=true}if(p.c.open)p.c.send({hi:1})}if(ch)fire()},1000);
ok({code,peers:snap,onPeers:f=>{subs.push(f);fire()},onConnection(){},presence:async patch=>{mine={...mine};for(const k in patch)if(patch[k]===null)delete mine[k];else mine[k]=patch[k];for(const p of pads.values())if(p.c.open)p.c.send(mine)}})});
peer.on('connection',c=>{if(pads.size>=12)return c.close();
c.on('open',()=>c.send(mine));
c.on('data',d=>{if(!small(d))return;const p=pads.get(c.peer)||{on:false};p.c=c;p.seen=Date.now();const was=p.on;if(!d.hi){p.data={...d,role:'pad',host:peer.id};p.on=true}else if(p.data)p.on=true;pads.set(c.peer,p);if(!d.hi||was!==p.on)fire()});
const bye=()=>{if(pads.get(c.peer)?.c===c){pads.delete(c.peer);fire()}};c.on('close',bye);c.on('error',bye)});
// losing the introduction service does not cut phones that are already connected
peer.on('disconnected',()=>{if(up)setTimeout(()=>{if(!peer.destroyed&&peer.disconnected)peer.reconnect()},1500)});
peer.on('error',e=>{if(up)return;clearTimeout(timer);peer.destroy();if(e.type==='unavailable-id'&&tries)setTimeout(()=>host(tries-1).then(ok,no),saved()?1500:0);else no(e)});
addEventListener('pagehide',()=>peer.destroy())})}
/* phone side: keeps trying until it has the screen again */
function join(code,on){let peer,c,mine=null,heard=0,dead=false,wait=0;
const again=ms=>{clearTimeout(wait);if(!dead)wait=setTimeout(start,ms)};
const start=()=>{if(dead)return;peer?.destroy();on.state('kobler');heard=Date.now();const P=peer=new Peer(opt());
P.on('open',()=>{const C=c=P.connect(PRE+code,{reliable:true});C.on('open',()=>{heard=Date.now();if(mine)C.send(mine)});
C.on('data',d=>{if(C!==c||!d||typeof d!=='object')return;heard=Date.now();if(!d.hi)on.data(d,P.id)});C.on('close',()=>{if(C===c)on.state('borte'),again(1200)})});
P.on('error',e=>{if(P!==peer)return;on.state(e.type==='peer-unavailable'?'ukjent':'borte');again(2500)})};
const beat=setInterval(()=>{if(c?.open)c.send({hi:1});if(Date.now()-heard>7000)start()},1000);
start();return{send(d){mine=d;if(c?.open)c.send(d)},leave(){dead=true;clearTimeout(wait);clearInterval(beat);peer?.destroy()}}}
return{host,join}})();
