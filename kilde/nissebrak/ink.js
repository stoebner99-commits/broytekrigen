/* A drawing as text, used by phone and big screen. Everything is 4 characters:
   a point (x and y from 0 to 1000 in base 36), "!c3_" new line in colour 3, "!u__" undo, "!x__" clear */
window.INK={COL:['#22202b','#d3222f','#168a48','#2560d8','#f0a400','#7a4a2c'],
pt:(x,y)=>[x,y].map(v=>Math.round(Math.min(1,Math.max(0,v))*1000).toString(36).padStart(2,'0')).join(''),
parse(log){let L=[];for(let i=0;i+4<=log.length;i+=4){const t=log.substr(i,4);if(t[0]==='!'){if(t[1]==='c')L.push({c:+t[2]||0,p:[]});else if(t[1]==='u')L.pop();else L=[]}else if(L.length)L.at(-1).p.push([parseInt(t.slice(0,2),36)/1000,parseInt(t.slice(2),36)/1000])}return L.filter(l=>l.p.length)},
paint(cv,log,part=1){const g=cv.getContext('2d'),w=cv.width,L=INK.parse(log);g.fillStyle='#fffdf6';g.fillRect(0,0,w,w);g.lineCap=g.lineJoin='round';g.lineWidth=w*.016;let n=Math.ceil(L.reduce((a,l)=>a+l.p.length,0)*part);
for(const l of L){if(n<=0)break;const p=l.p.slice(0,n);n-=p.length;g.strokeStyle=INK.COL[l.c]||INK.COL[0];g.beginPath();g.moveTo(p[0][0]*w,p[0][1]*w);if(p.length===1)g.lineTo(p[0][0]*w+.1,p[0][1]*w);for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i];g.quadraticCurveTo(a[0]*w,a[1]*w,(a[0]+b[0])/2*w,(a[1]+b[1])/2*w)}const z=p.at(-1);g.lineTo(z[0]*w,z[1]*w);g.stroke()}}};
