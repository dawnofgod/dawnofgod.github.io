/* Jersey patterns, crests and the per-player texture atlas (1024 units square, drawn at any scale). */
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const lum=h=>{const n=parseInt(h.slice(1),16);return((n>>16)*.3+(n>>8&255)*.59+(n&255)*.11)/255};
const shade=(h,k)=>{const n=parseInt(h.slice(1),16),f=v=>Math.round(clamp(k<0?v*(1+k):v+(255-v)*k,0,255));return'#'+(1<<24|f(n>>16)<<16|f(n>>8&255)<<8|f(n&255)).toString(16).slice(1)};
const rgba=(h,a)=>{const n=parseInt(h.slice(1),16);return`rgba(${n>>16},${n>>8&255},${n&255},${a})`};
const dist=(a,b)=>{a=parseInt(a.slice(1),16);b=parseInt(b.slice(1),16);return Math.hypot((a>>16)-(b>>16),(a>>8&255)-(b>>8&255),(a&255)-(b&255))};
const poly=(g,pts,col)=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();if(col){g.fillStyle=col;g.fill()}};
const disc=(g,x,y,r,col)=>{g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=col;g.fill()};

/* Dhaka cloth: stepped diamonds and arrowheads in rows, as on a dhaka topi */
function dhaka(g,x,y,w,h,cols,u=8){
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.fillStyle=cols[0];g.fillRect(x,y,w,h);
  const P=9;
  for(let r=0;r*u*P<h+u;r++)for(let c=-1;c*u*P<w+u;c++){
    const ox=x+c*u*P+(r%2?u*P/2:0),oy=y+r*u*P,a=cols[1+(r+c+99)%(cols.length-1)],b=cols[1+(r+c+100)%(cols.length-1)];
    for(let i=0;i<4;i++){g.fillStyle=a;const k=i*u;g.fillRect(ox+k,oy+(3-i)*u,u*(8-2*i)-u+u*0,u);g.fillRect(ox+k,oy+(4+i)*u,u*(8-2*i)-u,u)}
    g.fillStyle=cols[0];g.fillRect(ox+3*u,oy+3*u,u,2*u);g.fillStyle=b;g.fillRect(ox+2*u,oy+3.5*u,u,u);g.fillRect(ox+4*u,oy+3.5*u,u,u);
  }
  g.restore();
}
/* w x h panel, repeated for front and back so each side has its own centre */
function pattern(g,k,x,y,w,h){
  const {pat,c1,c2,c3}=k,cx=x+w/2,L=(v)=>x+w*v,T=v=>y+h*v;
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.fillStyle=c1;g.fillRect(x,y,w,h);g.fillStyle=c2;
  switch(pat){
   case'stripes':for(let i=-4;i<=4;i++)if(i%2)g.fillRect(cx+(i-.5)*w/8,y,w/8,h);break;
   case'hoops':for(let i=0;i<4;i++)g.fillRect(x,T(.12+i*.25),w,h*.125);break;
   case'pin':for(let i=-8;i<=8;i++)g.fillRect(cx+i*w/16-1.5,y,3,h);break;
   case'halves':g.fillRect(cx,y,w/2,h);break;
   case'sash':poly(g,[[L(.1),y],[L(.38),y],[L(.95),T(1)],[L(.66),T(1)]],c2);poly(g,[[L(.39),y],[L(.42),y],[L(.99),T(1)],[L(.96),T(1)]],c3);break;
   case'chevron':[[0,.2,c2],[.22,.07,c3]].forEach(([o,t,c])=>poly(g,[[x,T(.18+o)],[cx,T(.5+o)],[L(1),T(.18+o)],[L(1),T(.18+o+t)],[cx,T(.5+o+t)],[x,T(.18+o+t)]],c));break;
   case'gradient':{const q=g.createLinearGradient(0,y,0,y+h);q.addColorStop(.15,c1);q.addColorStop(1,c2);g.fillStyle=q;g.fillRect(x,y,w,h);g.globalAlpha=.16;for(let i=0;i<14;i++)poly(g,[[x,T(i/9)],[L(1),T(i/9-.35)],[L(1),T(i/9-.31)],[x,T(i/9+.04)]],c3);g.globalAlpha=1;break}
   case'dhaka':dhaka(g,x,T(.0),w,h*.13,[c1,c2,c3],5);dhaka(g,L(.36),y,w*.28,h,[c1,c2,c3],5.7);g.fillStyle=c2;g.fillRect(L(.345),y,4,h);g.fillRect(L(.645),y,4,h);break;
   case'himal':{g.globalAlpha=.4;poly(g,[[x,T(.72)],[L(.14),T(.5)],[L(.25),T(.6)],[L(.42),T(.36)],[L(.6),T(.62)],[L(.78),T(.42)],[L(1),T(.68)],[L(1),T(1)],[x,T(1)]],c2);g.globalAlpha=1;
     poly(g,[[x,T(.86)],[L(.18),T(.7)],[L(.3),T(.78)],[L(.45),T(.55)],[L(.5),T(.6)],[L(.55),T(.52)],[L(.72),T(.8)],[L(.86),T(.68)],[L(1),T(.84)],[L(1),T(1)],[x,T(1)]],c2);
     poly(g,[[x,T(.98)],[L(.25),T(.86)],[L(.5),T(.95)],[L(.75),T(.85)],[L(1),T(.97)],[L(1),T(1)],[x,T(1)]],c3);break}
   case'pennant':poly(g,[[x,T(.02)],[L(.92),T(.46)],[L(.34),T(.46)],[L(.95),T(1)],[x,T(1)]],c3);poly(g,[[x,T(.06)],[L(.82),T(.44)],[L(.24),T(.44)],[L(.86),T(1)],[x,T(1)]],c2);break;
   case'mithila':g.strokeStyle=c2;g.lineWidth=4;for(let r=0;r<6;r++)for(let i=0;i<9;i++){const px=x+(i+(r%2?.5:0))*w/8,py=T(.08+r*.18);g.globalAlpha=.85;g.beginPath();g.ellipse(px,py,18,9,r%2?.5:-.5,0,7);g.stroke();disc(g,px+(r%2?9:9),py+(r%2?4:-4),2.6,c3);g.beginPath();g.moveTo(px-17,py+(r%2?-8:8));g.lineTo(px-28,py+(r%2?-19:2));g.lineTo(px-26,py+(r%2?0:18));g.closePath();g.stroke()}g.globalAlpha=1;break;
   case'lotus':g.globalAlpha=.55;for(let r=0;r<5;r++)for(let i=0;i<6;i++)lotus(g,x+(i+(r%2?.5:0))*w/5,T(.14+r*.21),24,c2,c3);g.globalAlpha=1;break;
   case'waves':for(let r=0;r<9;r++){g.beginPath();const y0=T(.32+r*.085),t=3+r*3;for(let i=0;i<=40;i++)g.lineTo(L(i/40),y0+Math.sin(i/40*Math.PI*4+r*.7)*13);for(let i=40;i>=0;i--)g.lineTo(L(i/40),y0+t+Math.sin(i/40*Math.PI*4+r*.7+.2)*13);g.fill()}break;
   case'prayer':{const cs=['#2272c9','#ffffff','#d3122f','#1d8a4a','#f6b60a'];[.06,.5].forEach((o,j)=>{g.strokeStyle=c3;g.lineWidth=2;g.beginPath();for(let i=0;i<=20;i++)g.lineTo(L(i/20),T(o)+Math.sin(i/20*Math.PI)*38);g.stroke();for(let i=0;i<10;i++){const px=L((i+.5)/10),py=T(o)+Math.sin((i+.5)/10*Math.PI)*38;g.fillStyle=cs[(i+j)%5];g.fillRect(px-w*.042,py,w*.084,46);g.fillStyle='rgba(0,0,0,.25)';for(let q=0;q<4;q++)g.fillRect(px-w*.026,py+10+q*8,w*.052,2)}});break}
   case'mandala':g.strokeStyle=c2;g.lineWidth=3;[34,62,92,126,164,206].forEach((r,j)=>{const n=8+j*4;g.beginPath();g.arc(cx,T(.52),r,0,7);g.stroke();for(let i=0;i<n;i++){const a=i/n*6.283;g.beginPath();g.ellipse(cx+Math.cos(a)*(r+13),T(.52)+Math.sin(a)*(r+13),13,6,a,0,7);j%2?g.stroke():g.fill()}});disc(g,cx,T(.52),14,c3);break;
  }
  g.restore();
}
function lotus(g,x,y,r,a,b){[-2,2,-1,1,0].forEach(i=>{g.save();g.translate(x,y+r*.5);g.rotate(i*.48);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-r*.42,-r*.7,0,-r*1.25);g.quadraticCurveTo(r*.42,-r*.7,0,0);g.fillStyle=i%2?a:b;if(i===0)g.fillStyle=a;g.fill();g.strokeStyle=b;g.lineWidth=r*.05;g.stroke();g.restore()})}

/* Club crests, drawn in a 100 x 120 box */
function drawCrest(g,id,x,y,s){
  const c=club(id),k=c.home,[a,b,d]=[k.c1,k.c2,k.c3];
  g.save();g.translate(x,y);g.scale(s/100,s/100);g.lineJoin='round';
  const shapes={
    koshi:()=>{g.moveTo(6,10);g.lineTo(94,10);g.lineTo(94,62);g.quadraticCurveTo(92,98,50,116);g.quadraticCurveTo(8,98,6,62)},
    madhesh:()=>g.arc(50,60,48,0,7),
    bagmati:()=>{g.moveTo(50,4);g.lineTo(94,18);g.lineTo(90,78);g.lineTo(50,116);g.lineTo(10,78);g.lineTo(6,18)},
    gandaki:()=>{g.moveTo(8,20);g.quadraticCurveTo(30,20,50,5);g.quadraticCurveTo(70,20,92,20);g.quadraticCurveTo(98,92,50,116);g.quadraticCurveTo(2,92,8,20)},
    lumbini:()=>{for(let i=0;i<8;i++){const t=i/8*6.283-1.571-.393,u=t+.785;g[i?'lineTo':'moveTo'](50+44*Math.cos(t),60+44*Math.sin(t));g.quadraticCurveTo(50+60*Math.cos(t+.393),60+60*Math.sin(t+.393),50+44*Math.cos(u),60+44*Math.sin(u))}},
    karnali:()=>{g.moveTo(50,3);g.lineTo(96,34);g.lineTo(82,104);g.lineTo(50,117);g.lineTo(18,104);g.lineTo(4,34)},
    sudurpashchim:()=>{g.moveTo(5,8);g.lineTo(95,8);g.lineTo(95,80);g.lineTo(50,116);g.lineTo(5,80)}};
  const path=()=>{g.beginPath();shapes[id]();g.closePath()};
  const edge=id==='karnali'?b:id==='madhesh'?b:'#ffffff';
  path();g.fillStyle=a;g.fill();g.save();path();g.clip();
  if(id==='koshi'){g.fillStyle='#bfe6f7';g.fillRect(0,0,100,66);disc(g,50,52,17,d);for(let i=0;i<9;i++){const t=Math.PI+i*Math.PI/8;poly(g,[[50+20*Math.cos(t-.07),52+20*Math.sin(t-.07)],[50+34*Math.cos(t),52+34*Math.sin(t)],[50+20*Math.cos(t+.07),52+20*Math.sin(t+.07)]],d)}
    poly(g,[[0,70],[26,44],[38,56],[56,34],[76,58],[86,50],[100,66],[100,80],[0,80]],'#fff');g.fillStyle=a;g.fillRect(0,68,100,60);g.strokeStyle=shade(a,.35);g.lineWidth=3;for(let i=0;i<4;i++){g.beginPath();g.ellipse(50,82+i*11,60,9,0,Math.PI,0);g.stroke()}
    [[-1],[1]].forEach(([m])=>{g.save();g.translate(50,100);g.rotate(m*.6);g.beginPath();g.ellipse(0,-13,6.5,14,0,0,7);g.fillStyle='#d9f29b';g.fill();g.restore()})}
  if(id==='madhesh'){g.strokeStyle=b;g.lineWidth=7;g.beginPath();g.arc(50,60,43,0,7);g.stroke();for(let i=0;i<20;i++){const t=i/20*6.283;disc(g,50+43*Math.cos(t),60+43*Math.sin(t),2,'#fff')}
    [[36,-1],[72,1]].forEach(([yy,m])=>{g.save();g.translate(50,yy+6);g.scale(m,1);g.beginPath();g.moveTo(-24,0);g.quadraticCurveTo(-4,-17,17,0);g.quadraticCurveTo(-4,17,-24,0);g.fillStyle=b;g.fill();poly(g,[[14,0],[29,-11],[29,11]],b);disc(g,-14,-2,3,'#fff');disc(g,-14,-2,1.4,d);g.strokeStyle='#ffe9a8';g.lineWidth=1.8;[-5,2,9].forEach(q=>{g.beginPath();g.arc(q-5,0,8,-.8,.8);g.stroke()});g.restore()})}
  if(id==='bagmati'){g.fillStyle=b;g.fillRect(0,70,100,50);poly(g,[[42,34],[58,34],[52,8],[48,8]],'#f6c22d');g.strokeStyle='#a8741a';g.lineWidth=1.4;for(let i=0;i<5;i++){g.beginPath();g.moveTo(43+i,31-i*4.6);g.lineTo(57-i,31-i*4.6);g.stroke()}
    g.fillStyle='#f6c22d';g.fillRect(30,34,40,24);[[40,1],[60,-1]].forEach(([ex])=>{g.beginPath();g.moveTo(ex-8,45);g.quadraticCurveTo(ex,37,ex+8,45);g.quadraticCurveTo(ex,49,ex-8,45);g.fillStyle='#fff';g.fill();disc(g,ex,44,2.8,'#123a8f');g.strokeStyle='#5b1010';g.lineWidth=1.8;g.beginPath();g.moveTo(ex-9,40);g.quadraticCurveTo(ex,33,ex+9,40);g.stroke()});g.strokeStyle='#5b1010';g.beginPath();g.arc(50,51,2.6,1.5,6);g.stroke();disc(g,50,38,1.7,'#d3122f');
    g.beginPath();g.ellipse(50,86,34,28,0,Math.PI,0);g.fillStyle='#fff';g.fill();g.fillRect(12,86,76,6);g.fillRect(6,94,88,7)}
  if(id==='gandaki'){const q=g.createLinearGradient(0,0,0,70);q.addColorStop(0,'#1769b0');q.addColorStop(1,'#a8dcf7');g.fillStyle=q;g.fillRect(0,0,100,80);poly(g,[[0,78],[20,58],[30,62],[47,24],[52,34],[58,22],[78,60],[88,54],[100,72],[100,80],[0,80]],'#7fa9cc');poly(g,[[47,24],[52,34],[58,22],[70,45],[62,52],[56,44],[50,58],[43,48],[36,52]],'#fff');
    g.fillStyle=d;g.fillRect(0,76,100,50);g.strokeStyle='#7fd0ff';g.lineWidth=2.4;[82,90].forEach((yy,i)=>{g.beginPath();g.moveTo(14+i*8,yy);g.lineTo(86-i*8,yy);g.stroke()});g.beginPath();g.moveTo(30,97);g.quadraticCurveTo(50,110,70,97);g.closePath();g.fillStyle='#f6c22d';g.fill();g.fillRect(49,86,2,11);poly(g,[[52,86],[64,95],[52,95]],'#fff')}
  if(id==='lumbini'){disc(g,50,60,40,'#fff');for(let i=0;i<24;i++){g.save();g.translate(50,60);g.rotate(i/24*6.283);g.fillStyle='#f6c22d';g.fillRect(-1,-39,2,16);g.restore()}lotus(g,50,60,29,'#ef6fa8',a);g.strokeStyle=a;g.lineWidth=2;g.beginPath();g.moveTo(24,80);g.quadraticCurveTo(50,88,76,80);g.stroke()}
  if(id==='karnali'){poly(g,[[0,52],[22,30],[34,40],[50,16],[68,42],[80,32],[100,54],[100,60],[0,60]],'#dff7f5');g.fillStyle=b;for(let r=0;r<4;r++){g.beginPath();for(let i=0;i<=20;i++)g.lineTo(i*5,70+r*13+Math.sin(i*.6+r)*4);for(let i=20;i>=0;i--)g.lineTo(i*5,76+r*13+Math.sin(i*.6+r)*4);g.fill()}
    poly(g,[[34,52],[40,38],[46,46],[54,46],[60,38],[66,52],[62,70],[50,80],[38,70]],'#fff');poly(g,[[43,58],[48,61],[44,62]],a);poly(g,[[57,58],[52,61],[56,62]],a);poly(g,[[46,72],[54,72],[50,77]],a)}
  if(id==='sudurpashchim'){disc(g,50,46,20,'#ffd75e');poly(g,[[0,72],[25,48],[50,66],[74,46],[100,70],[100,120],[0,120]],shade(b,-.1));g.strokeStyle='#fff';g.lineWidth=3;g.fillStyle='#fff';g.fillRect(20,38,5,48);g.fillRect(75,38,5,48);g.beginPath();g.moveTo(0,62);g.lineTo(22,40);g.quadraticCurveTo(50,86,78,40);g.lineTo(100,62);g.stroke();g.fillRect(0,80,100,4);g.lineWidth=1.3;for(let i=0;i<9;i++){const t=(i+1)/10,xx=22+56*t,yy=40+4*23*t*(1-t);g.beginPath();g.moveTo(xx,yy);g.lineTo(xx,80);g.stroke()}g.fillStyle='#f6b60a';g.fillRect(0,90,100,4)}
  g.restore();path();g.lineWidth=5;g.strokeStyle=edge;g.stroke();path();g.lineWidth=1.6;g.strokeStyle='rgba(0,0,0,.45)';g.stroke();g.restore();
}
const _crest={};
const crestURL=id=>_crest[id]??=(()=>{const c=mk(300,360);drawCrest(c.getContext('2d'),id,0,0,300);return c.toDataURL()})();
const numCol=k=>{const bg=k.pat==='halves'||k.pat==='stripes'||k.pat==='hoops'?null:k.c1;const o=[k.c3,'#ffffff','#12181d'];if(!bg)return dist(k.c3,k.c1)>150&&dist(k.c3,k.c2)>150?k.c3:lum(k.c1)+lum(k.c2)>1?'#12181d':'#ffffff';return o.sort((p,q)=>Math.min(dist(q,bg),180)-Math.min(dist(p,bg),180))[0]};

function label(g,t,x,y,size,col,out,maxW,font="'Khand'"){g.font=`700 ${size}px ${font},'Mukta',sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';if(out){g.lineWidth=size*.13;g.strokeStyle=out;g.strokeText(t,x,y,maxW)}g.fillStyle=col;g.fillText(t,x,y,maxW)}

/* Atlas regions, shared with body.js */
const REG={torso:[0,0,1024,448],sleeve:[0,448,256,192],shorts:[256,448,512,192],sock:[768,448,256,192],head:[0,640,640,384],skin:[660,650,100,100],hair:[780,650,110,110],boot:[910,650,100,100],collar:[660,770,100,60],glove:[780,780,100,100],topi:[660,900,350,110],band:[910,780,100,60]};
function drawAtlas(size,kit,p,id,keeper){
  const c=mk(size,size),g=c.getContext('2d'),n=numCol(kit),out=lum(n)>.5?rgba('#12181d',.55):rgba('#ffffff',.65);g.scale(size/1024,size/1024);
  pattern(g,kit,0,0,512,448);pattern(g,kit,512,0,512,448);
  // side panels, hem and cloth folds
  g.fillStyle=kit.c3;[[-9,18],[503,18],[1015,18]].forEach(([x,w])=>g.fillRect(x,120,w,328));g.fillRect(0,438,1024,10);
  for(let i=0;i<26;i++){const x=i*41,q=g.createLinearGradient(x,0,x+40,0);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(.5,`rgba(0,0,0,${.03+.05*(i*7%5)/5})`);q.addColorStop(1,'rgba(255,255,255,.03)');g.fillStyle=q;poly(g,[[x,448],[x+40,448],[x+28+(i%3)*9,200+(i*37%90)],[x+14,200+(i*37%90)]]);g.fill()}
  // front: crest, sponsor, number; back: name, number
  const lx=256;drawCrest(g,id,lx+62,112,50);poly(g,[[lx-88,122],[lx-52,122],[lx-70,140],[lx-50,140],[lx-88,166]],n);
  if(kit.sponsor){label(g,kit.sponsor,lx,226,54,n,out,250)}
  if(p){label(g,p.num,lx,302,62,n,out,120);const s=p.name.split(' ').pop().toUpperCase();label(g,s,768,112,42,n,out,230);label(g,p.num,768,236,190,n,out,240)}
  // sleeves
  let[x,y,w,h]=REG.sleeve;const sl=kit.pat==='halves'?kit.c2:kit.c1;g.fillStyle=sl;g.fillRect(x,y,w,h);
  if(kit.pat==='hoops'){g.fillStyle=kit.c2;g.fillRect(x,y+60,w,34);g.fillRect(x,y+126,w,30)}
  if(kit.pat==='dhaka')dhaka(g,x,y+118,w,50,[kit.c1,kit.c2,kit.c3],5);else{g.fillStyle=kit.c2;g.fillRect(x,y+150,w,14)}
  g.fillStyle=kit.c3;g.fillRect(x,y+168,w,24);
  // shorts
  [x,y,w,h]=REG.shorts;g.fillStyle=kit.shorts;g.fillRect(x,y,w,h);const tr=dist(kit.c1,kit.shorts)>90?kit.c1:kit.c2;g.fillStyle=tr;[0,.49,.735].forEach(q=>g.fillRect(x+w*q,y,q===.735?16:10,h));g.fillRect(x,y+h-9,w,9);
  for(let i=0;i<14;i++){g.fillStyle=`rgba(0,0,0,${.03+(i%3)*.025})`;g.fillRect(x+i*38+8,y,12,h)}
  if(p){label(g,p.num,x+w*.125,y+120,44,lum(kit.shorts)>.5?'#12181d':'#fff')}
  // socks
  [x,y,w,h]=REG.sock;g.fillStyle=kit.socks;g.fillRect(x,y,w,h);const sc=dist(kit.c2,kit.socks)>90?kit.c2:kit.c3;g.fillStyle=sc;g.fillRect(x,y+4,w,12);g.fillRect(x,y+24,w,12);
  g.fillStyle='rgba(0,0,0,.07)';for(let i=0;i<w;i+=9)g.fillRect(x+i,y,3,h);
  // collar
  [x,y,w,h]=REG.collar;g.fillStyle=kit.c3;g.fillRect(x,y,w,h);g.fillStyle=kit.c2;g.fillRect(x,y+h-14,w,8);
  if(p)drawHead(g,p,keeper,kit);
  return c;
}
/* Flat jersey picture for menus */
function jerseyThumb(kit,id,W=200){
  const c=mk(W,W),g=c.getContext('2d'),s=W/200;g.scale(s,s);
  const t=mk(512,448),tg=t.getContext('2d');pattern(tg,kit,0,0,512,448);
  const n=numCol(kit),out=lum(n)>.5?'rgba(18,24,29,.55)':'rgba(255,255,255,.65)';
  const sl=kit.pat==='halves'?kit.c2:kit.c1;
  poly(g,[[62,22],[14,52],[4,98],[38,106],[58,70]],kit.c1);poly(g,[[138,22],[186,52],[196,98],[162,106],[142,70]],sl);
  poly(g,[[5,90],[4,98],[38,106],[42,98]],kit.c3);poly(g,[[195,90],[196,98],[162,106],[158,98]],kit.c3);
  g.save();g.beginPath();g.moveTo(62,22);g.quadraticCurveTo(100,42,138,22);g.lineTo(150,50);g.quadraticCurveTo(144,110,150,190);g.quadraticCurveTo(100,198,50,190);g.quadraticCurveTo(56,110,50,50);g.closePath();g.clip();
  g.drawImage(t,46,10,108,190);const q=g.createLinearGradient(46,0,154,0);q.addColorStop(0,'rgba(0,0,0,.3)');q.addColorStop(.25,'rgba(0,0,0,0)');q.addColorStop(.75,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(0,0,0,.35)');g.fillStyle=q;g.fillRect(0,0,200,200);g.restore();
  g.strokeStyle=kit.c3;g.lineWidth=7;g.beginPath();g.moveTo(64,23);if(kit.collar==='v')g.lineTo(100,54);else g.quadraticCurveTo(100,46,100,42);g[kit.collar==='v'?'lineTo':'quadraticCurveTo'](...(kit.collar==='v'?[136,23]:[100,46,136,23]));g.stroke();
  drawCrest(g,id,112,58,18);if(kit.sponsor)label(g,kit.sponsor,100,108,24,n,out,84);
  return c;
}
