/* Footballer: one skinned mesh per player, a sculpted head, painted face and a small procedural animator. */
const B={hips:0,spine:1,head:2,uaL:3,faL:4,uaR:5,faR:6,thL:7,shL:8,ftL:9,thR:10,shR:11,ftR:12};
const JOINT=[[0,.95,0],[0,1.1,0],[0,1.485,0],[.2,1.43,0],[.232,1.14,0],[-.2,1.43,0],[-.232,1.14,0],[.095,.92,0],[.1,.5,0],[.102,.09,-.01],[-.095,.92,0],[-.1,.5,0],[-.102,.09,-.01]];
const PARENT=[-1,0,1,1,3,1,5,0,7,8,0,10,11];
const HEAD_Y=1.645, D2R=Math.PI/180, sm=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)}, gs=(v,s)=>Math.exp(-(v*v)/(s*s));

class Geo{
  constructor(){this.p=[];this.uv=[];this.si=[];this.sw=[];this.ix=[];this.seams=[];this.n=0}
  vert(x,y,z,u,v,w){this.p.push(x,y,z);this.uv.push(u/1024,1-v/1024);const a=[0,0,0,0],b=[0,0,0,0];w.forEach((q,i)=>{a[i]=q[0];b[i]=q[1]});this.si.push(...a);this.sw.push(...b);return this.n++}
  /* rings run bottom to top: {c:[x,y,z], r:[a,b], w:[[bone,weight]..]} ; u=.25 faces +z */
  loft(rings,reg,seg=14,o={}){
    const st=this.n,m=seg+1,sq=o.sq||1,[rx,ry,rw,rh]=reg,H=rings.length-1;
    let len=[0];for(let i=1;i<=H;i++)len.push(len[i-1]+Math.hypot(...rings[i].c.map((v,k)=>v-rings[i-1].c[k]))+Math.abs(rings[i].r[0]-rings[i-1].r[0])*.5);
    rings.forEach((q,j)=>{for(let i=0;i<=seg;i++){const t=i/seg*Math.PI*2;let a=-Math.cos(t),b=Math.sin(t);a=Math.sign(a)*Math.abs(a)**sq;b=Math.sign(b)*Math.abs(b)**sq;
      const x=q.c[0]+a*q.r[0],y=q.c[1]+(o.flat?b*q.r[1]:0),z=q.c[2]+(o.flat?0:b*q.r[1]);
      this.vert(x,y,z,rx+rw*i/seg,ry+rh*(1-len[j]/len[H]),q.w)}});
    for(let j=0;j<H;j++)for(let i=0;i<seg;i++){const a=st+j*m+i,b=a+1,c=a+m,d=c+1;this.ix.push(a,b,c,b,d,c)}
    for(let j=0;j<=H;j++)this.seams.push([st+j*m,st+j*m+seg]);
  }
  build(){
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.uv,2));
    g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(this.si,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(this.sw,4));g.setIndex(this.ix);g.computeVertexNormals();
    const n=g.attributes.normal;for(const[a,b]of this.seams){const v=new THREE.Vector3(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z)}
    g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.9,0),1.9);return g}
}
/* lowest latitude with hair for each longitude (degrees, 0 = nose) */
function hairline(style,lon){const a=Math.abs(lon);const front=style==='mop'?20:style==='side'?34:style==='quiff'?40:style==='curly'||style==='bun'?37:39;
  if(a<38)return front-(style==='mop'?0:4*(a/38)**2);if(a<68)return lerp(front-4,14,(a-38)/30);if(a<84)return lerp(14,-9,(a-68)/16);if(a<104)return lerp(-9,14,sm(84,92,a))-sm(96,104,a)*20;
  return style==='long'?-85:lerp(-6,-33,sm(104,130,a))}
function hairH(style,lon,lat,dx,dy,dz){
  const t=sm(-3,13,lat-hairline(style,lon));if(t<=0)return-1;const top=sm(25,62,lat),nz=Math.sin(lon*.31+lat*.17)*Math.sin(lat*.29-lon*.11);let h;
  switch(style){
   case'crop':h=.011+.006*top+nz*.002;break;
   case'fade':h=.002+.026*sm(38,60,lat)+nz*.002;break;
   case'quiff':h=.006+.02*top+.03*gs(lat-52,20)*gs(lon,48)+nz*.003;break;
   case'curly':h=.018+.014*top+.008*Math.sin(lon*.42)*Math.sin(lat*.42+lon*.1);break;
   case'mop':h=.02+.012*top+.005*Math.sin(lon*.35+lat*.05);break;
   case'long':h=.018+.008*top+.012*sm(60,110,Math.abs(lon))+.003*Math.sin(lon*.5);break;
   case'bun':h=.009+.005*top;break;
   case'mohawk':h=.002+.045*gs(dx,.24)*sm(-20,40,lat)*(1+.18*Math.sin(lat*.5));break;
   case'side':h=.01+.018*top*(dx>.36?.45:1)-.012*gs(dx-.36,.07)*top+.008*gs(lat-45,18)*gs(lon+15,40);break;
   case'buzz':h=.004;break;
   case'topi':h=.008*(1-sm(28,40,lat));break;
   default:return-1}
  return h*t-.003*(1-t);
}
function beardH(style,lon,lat){if(style!=='full')return-1;const a=Math.abs(lon),edge=a<26?-19-6*gs(a,14):a<60?lerp(-22,-12,(a-26)/34):lerp(-12,0,sm(60,82,a));if(a>88)return-1;const t=sm(-1,9,edge-lat);const lip=gs(lon,17)*gs(lat+27,6.5);return t<=0?-1:.0085*t*(1-lip*1.2)}

function headPoint(lon,lat,add){
  const L=lon*D2R,A=lat*D2R,dx=Math.sin(L)*Math.cos(A),dy=Math.sin(A),dz=Math.cos(L)*Math.cos(A),front=Math.max(0,dz);
  let x=dx*.079,y=dy*(dy>0?.111:.122),z=dz*(dz>0?.097:.103);
  const low=sm(0,-.95,dy);x*=1-.2*low*(1-low*.2);if(dz<0)z*=1-.36*low;else z*=1-.05*low;
  z+=.012*gs(dy+.78,.22)*gs(dx,.33)*front;                                   // chin
  z+=.004*gs(dy-.27,.1)*gs(Math.abs(dx)-.3,.28)*front;                       // brow ridge
  z-=.0085*gs(dy-.07,.11)*gs(Math.abs(dx)-.36,.15)*front;                    // eye sockets
  z+=.0055*gs(dy+.17,.17)*gs(Math.abs(dx)-.52,.18)*front;                    // cheekbones
  z+=(.012+.014*sm(.12,-.24,dy))*gs(dx,.115)*sm(-.36,-.24,dy)*sm(.3,.02,dy)*front; // nose
  z+=.005*gs(dy+.27,.06)*gs(Math.abs(dx)-.12,.08)*front;                     // nostrils
  z+=.0065*gs(dy+.47,.09)*gs(dx,.24)*front;                                  // lips
  const k=add||0;return[x+dx*k,y+dy*k,z+dz*k]
}
const LON=[];for(let i=0;i<=52;i++){const s=i/26-1;LON.push(180*Math.sign(s)*(Math.abs(s)*.55+.45*Math.abs(s)**2.2))}
const LAT=[];for(let j=0;j<=34;j++)LAT.push(-90+j/34*180);
const uLon=l=>320+Math.sign(l)*(Math.abs(l)<=90?Math.abs(l)/90*230.4:230.4+(Math.abs(l)-90)/90*89.6), vLat=l=>640+(90-l)/180*384;
function shell(G,fn,reg){ // fn(lon,lat)-> offset or null ; reg null => face mapping
  const st=G.n,m=LON.length;LAT.forEach(lat=>LON.forEach(lon=>{const o=fn(lon,lat);const q=headPoint(lon,lat,o.h);if(o.d)q[1]-=o.d;
    G.vert(q[0],HEAD_Y+q[1],q[2],reg?reg[0]+reg[2]*(.5+.5*Math.sin(lon*.09+lat*.02)):uLon(lon),reg?reg[1]+reg[3]*(.5+.5*Math.sin(lat*.05)):vLat(lat),[[B.head,1]])}));
  for(let j=0;j<LAT.length-1;j++)for(let i=0;i<m-1;i++){const a=st+j*m+i;
    if(reg){const mid=fn((LON[i]+LON[i+1])/2,(LAT[j]+LAT[j+1])/2);if(mid.h<=-.9||[0,1,m,m+1].every(k=>false))continue}
    G.ix.push(a,a+1,a+m,a+1,a+m+1,a+m)}
  LAT.forEach((_,j)=>G.seams.push([st+j*m,st+j*m+m-1]));
}
const _geo={};
function bodyGeo(hair,beard,band,longS){
  const key=[hair,beard==='full',band,longS].join();if(_geo[key])return _geo[key];
  const G=new Geo(),R=(x,y,z,a,b,...w)=>({c:[x,y,z],r:[a,b],w}),pad=(r,k)=>[r[0]+k,r[1]+k,r[2]-2*k,r[3]-2*k],skin=pad(REG.skin,8);
  // torso
  G.loft([R(0,.85,0,.196,.15,[0,1]),R(0,.95,0,.186,.138,[0,1]),R(0,1.05,0,.172,.12,[0,.6],[1,.4]),R(0,1.15,.002,.17,.112,[0,.15],[1,.85]),R(0,1.26,.006,.19,.122,[1,1]),R(0,1.36,.004,.199,.122,[1,1]),R(0,1.42,0,.186,.108,[1,1]),R(0,1.455,-.004,.14,.09,[1,1]),R(0,1.485,-.008,.082,.074,[1,1])],REG.torso,28,{sq:.88});
  G.loft([R(0,1.468,-.006,.088,.079,[1,1]),R(0,1.488,-.006,.083,.076,[1,1]),R(0,1.505,-.007,.071,.066,[1,1]),R(0,1.495,-.007,.064,.06,[1,1])],pad(REG.collar,4),18);
  G.loft([R(0,1.44,-.008,.06,.058,[1,1]),R(0,1.51,-.006,.054,.056,[1,.5],[2,.5]),R(0,1.6,.0,.052,.058,[2,1])],skin,14);
  // shorts
  const plain=[470,520,20,40];
  G.loft([R(0,.79,0,.03,.03,[0,1]),R(0,.8,0,.12,.1,[0,1]),R(0,.86,0,.16,.112,[0,1]),R(0,.97,0,.152,.1,[0,1])],plain,20,{sq:.9});
  for(const s of[1,-1]){
    const T=s>0?B.thL:B.thR,K=s>0?B.shL:B.shR,F=s>0?B.ftL:B.ftR,U=s>0?B.uaL:B.uaR,A=s>0?B.faL:B.faR,half=[REG.shorts[0]+(s>0?256:0),REG.shorts[1],256,192];
    G.loft([R(s*.1,.6,0,.074,.083,[T,1]),R(s*.1,.615,0,.092,.1,[T,1]),R(s*.095,.74,0,.088,.103,[T,1]),R(s*.088,.84,0,.08,.104,[T,.6],[0,.4]),R(s*.075,.93,0,.07,.094,[0,1])],half,16);
    G.loft([R(s*.1,.4,-.002,.046,.05,[K,1]),R(s*.1,.45,.004,.047,.052,[K,.85],[T,.15]),R(s*.1,.5,.008,.05,.056,[K,.5],[T,.5]),R(s*.1,.55,.005,.052,.057,[K,.12],[T,.88]),R(s*.1,.64,0,.066,.07,[T,1]),R(s*.1,.72,0,.074,.08,[T,1])],skin,14);
    G.loft([R(s*.102,.06,-.012,.034,.042,[F,1]),R(s*.102,.12,-.012,.033,.04,[F,.4],[K,.6]),R(s*.102,.2,-.012,.041,.047,[K,1]),R(s*.101,.3,-.012,.054,.061,[K,1]),R(s*.1,.37,-.006,.055,.058,[K,1]),R(s*.1,.43,.002,.052,.055,[K,1]),R(s*.1,.447,.002,.053,.056,[K,1]),R(s*.1,.45,.002,.044,.048,[K,1])],REG.sock,14);
    const bt=pad(REG.boot,6);
    G.loft([R(s*.106,.034,.198,.006,.006,[F,1]),R(s*.106,.036,.192,.026,.022,[F,1]),R(s*.107,.038,.165,.043,.031,[F,1]),R(s*.106,.043,.11,.047,.038,[F,1]),R(s*.104,.056,.05,.043,.05,[F,1]),R(s*.102,.064,.0,.039,.06,[F,1]),R(s*.102,.06,-.045,.036,.056,[F,1]),R(s*.102,.055,-.066,.024,.045,[F,1]),R(s*.102,.055,-.072,.004,.01,[F,1])],bt,14,{flat:1});
    const sl=REG.sleeve;
    if(longS)G.loft([R(s*.249,.9,0,.03,.034,[A,1]),R(s*.247,1.0,0,.041,.043,[A,1]),R(s*.238,1.1,0,.045,.048,[A,.8],[U,.2]),R(s*.232,1.15,0,.047,.05,[A,.45],[U,.55]),R(s*.224,1.24,0,.054,.058,[U,1]),R(s*.21,1.36,0,.061,.066,[U,1]),R(s*.192,1.41,0,.055,.069,[U,.7],[1,.3]),R(s*.172,1.44,-.002,.043,.056,[U,.45],[1,.55]),R(s*.15,1.455,-.003,.01,.012,[1,1])],sl,16);
    else G.loft([R(s*.232,1.165,0,.048,.05,[U,1]),R(s*.231,1.172,0,.06,.064,[U,1]),R(s*.222,1.26,0,.06,.066,[U,1]),R(s*.21,1.36,0,.062,.068,[U,1]),R(s*.192,1.41,0,.056,.07,[U,.7],[1,.3]),R(s*.172,1.44,-.002,.044,.056,[U,.45],[1,.55]),R(s*.15,1.455,-.003,.01,.012,[1,1])],sl,16);
    G.loft([R(s*.248,.9,0,.025,.029,[A,1]),R(s*.247,1.0,0,.034,.037,[A,1]),R(s*.24,1.09,0,.038,.04,[A,.85],[U,.15]),R(s*.234,1.14,0,.037,.04,[A,.5],[U,.5]),R(s*.23,1.2,0,.042,.044,[U,1])],skin,12);
    const gl=longS?pad(REG.glove,8):skin,k=longS?1.35:1;
    G.loft([R(s*.246,.725,.012,.004,.006,[A,1]),R(s*.247,.735,.012,.012*k,.022*k,[A,1]),R(s*.249,.78,.008,.016*k,.036*k,[A,1]),R(s*.25,.83,.004,.018*k,.04*k,[A,1]),R(s*.249,.87,0,.021*k,.032*k,[A,1]),R(s*.248,.915,0,.024*k,.028*k,[A,1])],gl,10);
    G.loft([R(s*.24,.785,.05,.004,.004,[A,1]),R(s*.241,.79,.05,.01*k,.01*k,[A,1]),R(s*.245,.83,.04,.012*k,.013*k,[A,1]),R(s*.248,.87,.018,.012,.013,[A,1])],gl,8);
    G.loft([R(s*.082,HEAD_Y-.034,-.004,.003,.004,[2,1]),R(s*.084,HEAD_Y-.024,-.004,.009,.011,[2,1]),R(s*.084,HEAD_Y,-.007,.01,.017,[2,1]),R(s*.084,HEAD_Y+.016,-.01,.009,.017,[2,1]),R(s*.082,HEAD_Y+.026,-.01,.004,.008,[2,1])],skin,10);
  }
  shell(G,()=>({h:0}));
  const hr=pad(REG.hair,10);
  if(hair!=='bald')shell(G,(lon,lat)=>{const L=lon*D2R,A=lat*D2R,h=hairH(hair,lon,lat,Math.sin(L)*Math.cos(A),Math.sin(A),Math.cos(L)*Math.cos(A));const o={h:h<-.9?-1:h};if(o.h===-1)o.h=-.9;if(hair==='long'&&Math.abs(lon)>70)o.d=.085*sm(15,-55,lat)*sm(70,100,Math.abs(lon));return o.h<-.5?{h:-.012,skip:1}:o},hr);
  if(beard==='full')shell(G,(lon,lat)=>{const h=beardH(beard,lon,lat);return{h:h<-.5?-.012:h}},hr);
  const H=(y,z,a,b)=>R(0,HEAD_Y+y,z,a,b,[2,1]);
  if(hair==='bun')G.loft([H(.112,-.04,.012,.012),H(.118,-.042,.028,.028),H(.138,-.045,.037,.037),H(.158,-.046,.03,.03),H(.17,-.047,.004,.004)],hr,12);
  if(hair==='topi')G.loft([H(.052,-.004,.088,.106),H(.056,-.004,.092,.111),H(.09,-.006,.09,.109),H(.128,-.008,.084,.1),H(.142,.006,.07,.085),H(.146,.012,.004,.004)],REG.topi,26);
  if(band)G.loft([H(.048,-.003,.083,.1),H(.051,-.003,.09,.108),H(.066,-.004,.09,.108),H(.069,-.004,.08,.098)],REG.band,24);
  return _geo[key]=G.build();
}

/* Painted face. Local units are centimetres on the face, origin between the eyes. */
function drawHead(g,p,keeper,kit){
  const sk=SKIN[p.skin],dk=shade(sk,-.32),hc=HAIRC[p.hc],f=p.f,r=rng(p.name+'face'),[x0,y0,w,h]=REG.head;
  g.fillStyle=sk;g.fillRect(x0,y0,w,h);g.fillRect(...REG.skin);
  const sp=(x,y,rad,col,a,ry=1)=>{g.save();g.translate(x,y);g.scale(1,ry);const q=g.createRadialGradient(0,0,0,0,0,rad);q.addColorStop(0,rgba(col,a));q.addColorStop(1,rgba(col,0));g.fillStyle=q;g.fillRect(-rad,-rad,rad*2,rad*2);g.restore()};
  g.save();g.beginPath();g.rect(x0,y0,w,h);g.clip();g.translate(320,vLat(0));g.scale(16.6,11.6);
  sp(0,12,9,dk,.5,.5);[-1,1].forEach(s=>{sp(s*5.2,2.6,3.4,'#c4412f',.16);sp(s*8.5,3.5,5,dk,.32,1.5);sp(s*2.9,-.6,2.5,dk,.5,.75);sp(s*4.6,.9,1.6,shade(sk,.5),.18)});
  sp(0,-5,5,shade(sk,.5),.22);sp(0,1,1,shade(sk,.6),.4,2.4);sp(0,8.6,2.2,shade(sk,.4),.16);sp(0,6.7,1.5,dk,.4,.4);
  // painted stubble and beard
  const bz=(a,fn,n)=>{g.fillStyle=rgba(hc,a);for(let i=0;i<n;i++){const x=(r()-.5)*22,y=2+r()*12;if(fn(x,y))g.fillRect(x,y,.09,.2)}};
  const jaw=(x,y)=>y>lerp(5.6,1,clamp((Math.abs(x)-3)/8,0,1))&&!(Math.abs(x)<2.2&&y>4.2&&y<6.4),mou=(x,y)=>Math.abs(x)<2.9&&y>3.4+Math.abs(x)*.12&&y<4.55;
  const area=(a,path)=>{g.fillStyle=rgba(hc,a);g.beginPath();path();g.fill()};
  const mustache=a=>area(a,()=>{g.moveTo(0,3.55);g.quadraticCurveTo(1.6,3.2,3,4.9);g.quadraticCurveTo(1.4,4.4,0,4.45);g.quadraticCurveTo(-1.4,4.4,-3,4.9);g.quadraticCurveTo(-1.6,3.2,0,3.55)});
  if(p.beard==='stubble'){g.filter='none';bz(.55,(x,y)=>jaw(x,y)||mou(x,y),2600);sp(0,8.5,6,hc,.25,.7)}
  if(p.beard==='mous'){mustache(.92);bz(.8,mou,300)}
  if(p.beard==='goatee'){mustache(.75);area(.85,()=>{g.ellipse(0,8.2,2.1,1.9,0,0,7)});bz(.6,(x,y)=>Math.abs(x)<2.9&&y>6.5&&y<10.6,500)}
  if(p.beard==='chin'){g.strokeStyle=rgba(hc,.85);g.lineWidth=1.2;g.beginPath();g.moveTo(-12.6,1);g.quadraticCurveTo(-9.5,9.6,0,10);g.quadraticCurveTo(9.5,9.6,12.6,1);g.stroke();mustache(.6)}
  if(p.beard==='full'){mustache(.95);area(.9,()=>{g.moveTo(-13.5,0);g.quadraticCurveTo(-8,3,-3,5);g.quadraticCurveTo(-2.9,6.9,0,6.8);g.quadraticCurveTo(2.9,6.9,3,5);g.quadraticCurveTo(8,3,13.5,0);g.lineTo(14,17);g.lineTo(-14,17)})}
  // eyes
  const es=1.12+f.eye*.13,ti=f.eye*.1;
  [-1,1].forEach(s=>{g.save();g.translate(s*3.15,-.55);g.scale(s*es,es);g.rotate(-.05-ti);
    g.beginPath();g.moveTo(-1.65,.25);g.quadraticCurveTo(-.3,-1.15,1.75,-.15);g.quadraticCurveTo(.3,1.05,-1.65,.25);g.fillStyle='#f6f1ec';g.fill();g.save();g.clip();disc(g,.02,-.05,.83,'#2a160d');disc(g,.02,-.05,.66,['#4a2814','#5d3516','#35200f'][r()*3|0]);disc(g,.02,-.05,.36,'#080504');g.fillStyle='rgba(20,8,5,.3)';g.fillRect(-2,-1.4,4,.75);g.restore();disc(g,s*.28,-.33,.17,'#fff');
    g.strokeStyle='#150b08';g.lineWidth=.3;g.lineCap='round';g.beginPath();g.moveTo(-1.65,.2);g.quadraticCurveTo(-.3,-1.2,1.85,-.2);g.stroke();
    g.strokeStyle=rgba(dk,.75);g.lineWidth=.13;g.beginPath();g.moveTo(-1.4,-.55);g.quadraticCurveTo(0,-1.75,1.9,-.65);g.stroke();g.beginPath();g.moveTo(-1.4,.75);g.quadraticCurveTo(.2,1.6,1.5,.65);g.stroke();
    // brow
    const bw=.52+f.brow*.17;g.fillStyle=rgba(p.hair==='bald'||p.hc>3?'#2b1c14':hc,.93);g.beginPath();g.moveTo(-1.75,-1.75+f.brow*.2);g.quadraticCurveTo(.3,-2.65-bw*.8,2.4,-1.75);g.quadraticCurveTo(.3,-2.65+bw*.7,-1.6,-1.75+bw+f.brow*.2);g.fill();g.restore()});
  // nose and mouth
  const nw=1.25+f.nose*.22;g.strokeStyle=rgba(shade(dk,-.25),.6);g.lineWidth=.17;[-1,1].forEach(s=>{sp(s*nw*.62,2.95,.42,'#2a0f08',.8,.6);g.beginPath();g.moveTo(s*nw,2.1);g.quadraticCurveTo(s*(nw+.35),2.8,s*nw*.8,3.05);g.stroke();sp(s*1,.8,.9,dk,.32,2)});
  const mw=2.5+f.mouth*.35,lip=p.skin>3?'#7d3b34':'#b2574f';
  g.fillStyle=lip;g.beginPath();g.moveTo(-mw,5.15);g.quadraticCurveTo(-.8,4.5,0,4.75);g.quadraticCurveTo(.8,4.5,mw,5.15);g.quadraticCurveTo(0,6.55+f.mouth*.12,-mw,5.15);g.fill();
  g.strokeStyle='#4b1a17';g.lineWidth=.17;g.beginPath();g.moveTo(-mw-.1,5.05);g.quadraticCurveTo(0,5.45,mw+.1,5.05);g.stroke();sp(0,5.75,.9,'#ffffff',.2,.35);
  g.strokeStyle=rgba(dk,.25+f.age*.4);g.lineWidth=.14;[-1,1].forEach(s=>{g.beginPath();g.moveTo(s*1.9,2.7);g.quadraticCurveTo(s*3.1,3.6,s*3.2,5);g.stroke()});
  if(p.extra==='tika'){g.fillStyle='#c8102e';g.beginPath();g.ellipse(0,-3.7,.5,.95,0,0,7);g.fill();for(let i=0;i<26;i++){disc(g,(r()-.5)*1.6,-4.2+r()*1.9,.13,i%3?'#e02a3f':'#fff0e0')}}
  if(p.extra==='paint')[-1,1].forEach(s=>{[['#123a8f',0],['#ffffff',.55],['#d3122f',.95]].forEach(([c,o])=>{g.fillStyle=rgba(c,.92);g.fillRect(s*5.3-1.3,1.7+o,2.6,.6)})});
  g.restore();
  // painted hair under the hair mesh keeps the hairline soft
  if(p.hair!=='bald'){g.save();g.beginPath();g.rect(x0,y0,w,h);g.clip();const st=p.hair;
    for(let k=0;k<4;k++){g.beginPath();g.moveTo(0,y0);for(let l=-180;l<=180;l+=2)g.lineTo(uLon(l),vLat(hairline(st,l)-3+k*2.2+Math.sin(l*1.7+k)*1.1));g.lineTo(640,y0);g.closePath();g.fillStyle=rgba(hc,k?.5:.3);g.fill()}
    g.restore()}else{g.save();g.beginPath();g.moveTo(0,y0);for(let l=-180;l<=180;l+=3)g.lineTo(uLon(l),vLat(hairline('crop',l)+2));g.lineTo(640,y0);g.closePath();g.fillStyle=rgba('#15110f',.13);g.fill();g.restore()}
  // small patches
  let q=REG.hair;g.fillStyle=hc;g.fillRect(...q);for(let i=0;i<150;i++){g.fillStyle=rgba(i%2?shade(hc,.28):shade(hc,-.5),.35);g.fillRect(q[0]+r()*q[2],q[1]+r()*q[3]*.6,1.4,20+r()*30)}
  q=REG.boot;g.fillStyle=p.boots;g.fillRect(...q);g.fillStyle=lum(p.boots)>.5?'#12181d':'#ffffff';g.fillRect(q[0]+50,q[1]+20,8,30);g.fillRect(q[0]+64,q[1]+20,8,30);g.fillRect(q[0]+14,q[1]+30,24,5);
  q=REG.glove;g.fillStyle='#f4f4f0';g.fillRect(...q);g.fillStyle=kit?kit.c1:'#d3122f';g.fillRect(q[0],q[1]+20,q[2],22);
  dhaka(g,...REG.topi,['#f3e9dc','#c8102e','#123a8f','#f2a20b','#0c7a43'],6);
  q=REG.band;g.fillStyle=kit?kit.c3:'#fff';g.fillRect(...q);
}

const ENV={};
/* Shared surface detail for every player: woven cloth with folds, smoother skin, glossy boots (matches REG) */
function surface(){
  if(ENV.nrm)return ENV;const n=1024,H=new Float32Array(n*n),rc=mk(n,n),rg=rc.getContext('2d'),P=new Float32Array(65536),r=rng('cloth');for(let i=0;i<65536;i++)P[i]=r();
  const vn=(x,y)=>{const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,s=u*u*(3-2*u),t=v*v*(3-2*v),g=(i,j)=>P[((i&255)<<8)|(j&255)];return lerp(lerp(g(a,b),g(a+1,b),s),lerp(g(a,b+1),g(a+1,b+1),s),t)},rid=v=>1-Math.abs(v*2-1);
  const inn=(q,x,y)=>x>=q[0]&&x<q[0]+q[2]&&y>=q[1]&&y<q[1]+q[3];
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){let h=0;const w=((x+y)%4<2?.5:-.5)*.16+((x-y+4096)%4<2?.5:-.5)*.16;
    if(y<448){const low=y/448,side=Math.abs(((x+256)%512)/512-.5)*2;h=w+Math.pow(rid(vn(x*.021+y*.012,y*.0085)),3)*3.4*(.35+low)+Math.pow(rid(vn(x*.012-y*.02+40,y*.011)),4)*2.6*(1-side*.6)}
    else if(inn(REG.sleeve,x,y))h=w+Math.pow(rid(vn(x*.018,y*.045+x*.012+90)),3)*3;
    else if(inn(REG.shorts,x,y))h=w+Math.pow(rid(vn(x*.045,y*.012+30)),3)*4;
    else if(inn(REG.sock,x,y))h=(x%9<4?.7:0)+Math.pow(rid(vn(x*.02,y*.05)),4)*1.5;
    else if(inn(REG.head,x,y))h=vn(x*.45,y*.45)*.22;else if(inn(REG.hair,x,y))h=vn(x*.5,y*.03)*2.6;else if(inn(REG.topi,x,y)||inn(REG.collar,x,y))h=w*1.5;
    H[y*n+x]=h}
  const nc=mk(n,n),ng=nc.getContext('2d'),im=ng.createImageData(n,n),D=im.data;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const o=(y*n+x)*4,X=Math.min(n-1,x+1),Y=Math.min(n-1,y+1),dx=H[y*n+x]-H[y*n+X],dy=H[Y*n+x]-H[y*n+x],l=1/Math.hypot(dx,dy,1.6);D[o]=(dx*l*.5+.5)*255;D[o+1]=(dy*l*.5+.5)*255;D[o+2]=(1.6*l*.5+.5)*255;D[o+3]=255}ng.putImageData(im,0,0);
  const f=(q,v)=>{rg.fillStyle=`rgb(${v},${v},${v})`;rg.fillRect(...q)};f([0,0,n,n],215);f(REG.head,140);f(REG.skin,135);f(REG.hair,120);f(REG.boot,70);f(REG.glove,170);
  // a little sheen on forehead, nose and cheeks
  for(const[lx,ly,s]of[[0,24,34],[0,-6,16],[30,-4,20],[-30,-4,20]]){const X=uLon(lx),Y=vLat(ly),q=rg.createRadialGradient(X,Y,1,X,Y,s*1.6);q.addColorStop(0,'rgba(95,95,95,.8)');q.addColorStop(1,'rgba(95,95,95,0)');rg.fillStyle=q;rg.fillRect(X-60,Y-60,120,120)}
  ENV.nrm=new THREE.CanvasTexture(nc);ENV.rgh=new THREE.CanvasTexture(rc);ENV.nrm.anisotropy=4;return ENV}
class Footballer{
  constructor(o){ // {p, kit, id, keeper, size}
    this.group=new THREE.Group();this.mat=new THREE.MeshStandardMaterial({roughness:1,metalness:0,normalMap:surface().nrm,roughnessMap:ENV.rgh,normalScale:new THREE.Vector2(.9,.9),envMapIntensity:.55,skinning:true,side:THREE.DoubleSide,shadowSide:THREE.FrontSide});
    this.fl={value:0};this.mat.onBeforeCompile=s=>{s.uniforms.uT=FX.t;s.uniforms.uF=this.fl;s.vertexShader='uniform float uT,uF;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n {float ty=(1.-uv.y)*1024.,tx=uv.x*1024.;float m=ty<448.?smoothstep(170.,440.,ty):(ty<640.&&tx<768.?smoothstep(500.,636.,ty)*.8:0.);transformed+=normal*m*uF*(sin(uT*21.+position.y*34.+tx*.045)*.6+sin(uT*33.-position.y*19.+tx*.02)*.4);}')};this.mat.customProgramCacheKey=()=>'kit';
    this.set(o)}
  set(o){
    this.o=o;const p=o.p,tex=new THREE.CanvasTexture(drawAtlas(o.size||512,o.kit,p,o.id,o.keeper));tex.encoding=THREE.sRGBEncoding;tex.anisotropy=ENV.aniso||4;
    this.mat.map?.dispose();this.mat.map=tex;this.mat.needsUpdate=true;
    const g=bodyGeo(p.hair,p.beard,p.extra==='band',!!o.keeper);
    if(this.mesh)this.mesh.geometry=g;else{
      this.bones=JOINT.map(()=>new THREE.Bone());this.bones.forEach((b,i)=>{const q=JOINT[i],a=PARENT[i]<0?[0,0,0]:JOINT[PARENT[i]];b.position.set(q[0]-a[0],q[1]-a[1],q[2]-a[2]);if(PARENT[i]>=0)this.bones[PARENT[i]].add(b)});
      this.mesh=new THREE.SkinnedMesh(g,this.mat);this.mesh.add(this.bones[0]);this.mesh.updateMatrixWorld(true);this.mesh.bind(new THREE.Skeleton(this.bones));this.mesh.castShadow=true;this.group.add(this.mesh)}
    const h=1.2;this.bones[2].scale.set(h*(1+p.f.w*.06),h*(1+p.f.jaw*.035),h*(1+p.f.nose*.03));this.scale=1+p.f.tall*.045;this.group.scale.setScalar(this.scale);this.armband(!!o.captain,o.kit?.c1);
  }
  /* the captain's band, round the left sleeve */
  armband(on,shirt){if(!on){if(this.band)this.band.visible=false;return}const near=dist(shirt||'#c8102e','#ffd21f')<160,c=mk(128,32),g=c.getContext('2d');g.fillStyle=near?'#1b57b8':'#ffd21f';g.fillRect(0,0,128,32);g.fillStyle=near?'#fff':'#15181c';g.fillRect(0,0,128,3);g.fillRect(0,29,128,3);g.font='800 24px sans-serif';g.textAlign='center';g.textBaseline='middle';for(const x of[32,96])g.fillText('C',x,17);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;
    if(!this.band){this.band=new THREE.Mesh(new THREE.CylinderGeometry(.0735,.0735,.062,20,1,true),new THREE.MeshStandardMaterial({roughness:.75,side:THREE.DoubleSide}));this.band.position.set(.012,-.115,0);this.band.rotation.z=.1;this.bones[3].add(this.band)}
    this.band.visible=true;this.band.material.map?.dispose();this.band.material.map=t;this.band.material.needsUpdate=true}
  dispose(){if(this.band){this.band.geometry.dispose();this.band.material.map?.dispose();this.band.material.dispose()}this.mat.map?.dispose();this.mat.dispose();this.group.parent?.remove(this.group)}
  /* q: {x,y,z,dir,ph,sp,act,t,side} */
  pose(q){
    const act=q.act||'',now=FX.t.value;if(this.la!==undefined&&this.la!==act){this.from=this.bones.map(b=>[b.rotation.x,b.rotation.y,b.rotation.z]);this.fy=this.bones[0].position.y;this.f0=now;this.ft=['pass','shot','lob','punt','hurl','poke'].includes(act)?.06:act?.12:.2}this.la=act;
    const b=this.bones,A=clamp(q.sp/7.2,0,1.12),ph=q.ph,s=Math.cos(ph-.3),e=(i,x,y=0,z=0)=>b[i].rotation.set(x,y,z),t=q.t||0,side=q.side||1;
    this.fl.value=.002+.0125*A;this.group.position.set(q.x,q.y||0,q.z);this.group.rotation.y=q.dir;
    const idle=1-Math.min(1,A*4),br=Math.sin((q.bt??ph)*.5)*idle;
    /* a planted foot travels back exactly as fast as the body travels forward, so it stays put on the grass; then the leg swings through */
    const go=Math.min(1,q.sp/.9),X=Math.min(.6,.25+.045*q.sp),du=2*X/strideLen(q.sp),leg=o=>{let u=ph/(Math.PI*2)+o;u-=Math.floor(u);const w=(u-du)/(1-du),x=(u<du?1-2*u/du:-Math.cos(Math.PI*w))*X*go,k=.26*A+(u<du?0:1.5*A*Math.sin(Math.PI*Math.pow(w,.8)));const w2=u<du?0:Math.sin(Math.PI*Math.min(1,w*1.05));return[Math.asin(clamp(x/FEEL.LEG,-.95,.95))+.34*A*A*w2*w2,k+.3*A*A*w2*w2]},[hl,kl]=leg(0),[hr,kr]=leg(.5);
    b[0].position.set(0,.95-.045*A-.035*A*Math.cos(ph*2-du*Math.PI*2)-.012*idle,0);e(0,.1*A,s*.14*A,0);if(q.lean)b[0].rotation.z-=q.lean;e(1,.05+.14*A+br*.015,-s*.32*A,q.lean*.25||0);e(2,-.12*A,s*.16*A,0);
    e(7,-hl-.12*A-.05*idle,0,.05*idle);e(10,-hr-.12*A-.05*idle,0,-.05*idle);
    e(8,kl+.1*idle);e(11,kr+.1*idle);e(9,.25*A*s-.05*idle);e(12,-.25*A*s-.05*idle);
    e(3,s*.95*A+br*.03,0,.13+.1*A);e(5,-s*.95*A-br*.03,0,-.13-.1*A);e(4,-1.45*A-.16*idle);e(6,-1.45*A-.16*idle);
    /* weight: leaning into the first steps, sitting back to brake, eyes on the ball, low in front of an opponent, shoulder in when leaning on him */
    const low=c=>{if(c<=0)return;const a=Math.acos(clamp(1-c/.84,-1,1));b[0].position.y-=c;for(const i of[7,10]){b[i].rotation.x-=a;b[i+1].rotation.x+=2*a;b[i+2].rotation.x-=a}};
    const ac=q.ac||0,jk=q.jk||0,jo=q.jo||0,free=!q.act||['trap','pass'].includes(q.act);
    if(free){if(ac>0){b[0].rotation.x+=.13*ac;b[1].rotation.x+=.16*ac;b[2].rotation.x-=.18*ac}else if(ac<0){b[0].rotation.x+=.16*ac;b[1].rotation.x-=.1*ac;low(-.07*ac);b[3].rotation.z-=.35*ac;b[5].rotation.z+=.35*ac}
      if(jk>.02){low(.085*jk);b[1].rotation.x+=.16*jk;b[3].rotation.z+=.38*jk;b[5].rotation.z-=.38*jk;b[7].rotation.z+=.1*jk;b[10].rotation.z-=.1*jk}
      if(q.lean)low(Math.min(.06,Math.abs(q.lean)*.17));
      if(Math.abs(jo)>.03){b[0].rotation.z-=.15*jo;b[1].rotation.z-=.08*jo;const a=jo>0?3:5,k=Math.abs(jo);b[a].rotation.z=lerp(b[a].rotation.z,(jo>0?1:-1)*.85,k);b[a+1].rotation.x=lerp(b[a+1].rotation.x,-1.1,k)}
      if(q.hd)b[2].rotation.x+=.2}
    if(q.lk&&!['slide','fall','dive','bike','scissor','turn','namaste','fly','joy','sad'].includes(q.act)){b[1].rotation.y+=.22*q.lk;b[2].rotation.y+=.55*q.lk}
    const T=side>0?7:10,O=side>0?10:7,I=side>0?3:5,J=side>0?5:3,mix=(i,x,y,z,k)=>{const r=b[i].rotation;r.set(lerp(r.x,x,k),lerp(r.y,y,k),lerp(r.z,z,k))};
    if(q.act)switch(q.act){
     /* kicks begin at the touch itself, so the leg is already coming through */
     case'pass':{const w=sm(0,.26,t),d=1-sm(.45,1,t);mix(T,lerp(-.05,-.8,w),side*.75,side*.16,d);mix(T+1,lerp(.4,.12,w),0,0,d);mix(T+2,-.25,0,0,d);mix(O,.12,0,-side*.05,d*.8);mix(O+1,.3,0,0,d*.8);b[1].rotation.x=lerp(b[1].rotation.x,.2,d);b[1].rotation.y+=side*lerp(-.12,.28,w)*d;mix(J,lerp(.2,-.75,w),0,-side*.42,d);mix(I,lerp(-.2,.6,w),0,side*.5,d);break}
     case'shot':case'punt':{const P=q.act==='punt'?1:0,w=sm(0,.24,t),d=1-sm(.58,1,t),hop=Math.sin(clamp(t/.62,0,1)*Math.PI);b[0].position.y+=(.07+.05*P)*hop;b[0].rotation.y-=side*.38*w*d;mix(T,lerp(-.1,-1.6-.3*P,w),0,-side*.12*w,d);mix(T+1,lerp(1.05,.06,w)+.35*sm(.4,.7,t),0,0,d);mix(T+2,.55,0,0,d);mix(O,lerp(.1,.34,w),0,0,d);mix(O+1,lerp(.42,.22,w)+.35*hop,0,0,d);
       mix(1,lerp(-.12,.36-.45*P,w),side*lerp(-.2,.55,w),0,d);b[2].rotation.x=lerp(b[2].rotation.x,.12,d);mix(J,lerp(.3,-1.15,w),0,-side*(.65+.4*P),d);mix(I,lerp(-.4,.85,w),0,side*(.7+.35*P),d);mix(I+1,-.45,0,0,d);mix(J+1,-.6,0,0,d);break}
     case'lob':{const w=sm(0,.26,t),d=1-sm(.52,1,t);b[0].rotation.y-=side*.25*w*d;mix(T,lerp(-.1,-1.25,w),0,side*.05,d);mix(T+1,lerp(.8,.1,w),0,0,d);mix(T+2,-.1,0,0,d);mix(O,lerp(-.05,.1,w),0,0,d);mix(O+1,.28,0,0,d);mix(1,lerp(.05,-.26,w),side*lerp(-.15,.35,w),0,d);mix(J,lerp(.2,-.7,w),0,-side*1,d);mix(I,lerp(-.2,.5,w),0,side*1,d);break}
     case'hurl':{const w=sm(0,.4,t),d=1-sm(.6,1,t);mix(3,lerp(-2.9,-1.05,w),0,-.1,d);mix(5,lerp(-2.9,-1.05,w),0,.1,d);mix(4,lerp(-.9,-.12,w),0,0,d);mix(6,lerp(-.9,-.12,w),0,0,d);b[1].rotation.x=lerp(b[1].rotation.x,lerp(-.28,.42,w),d);mix(7,lerp(-.2,-.42,w),0,0,d);mix(8,.35,0,0,d);mix(10,.35,0,0,d);mix(11,.45,0,0,d);break}
     case'roll':{const k=sm(0,.12,t)*(1-sm(.65,1,t)),w=sm(.02,.4,t);b[0].position.y=lerp(b[0].position.y,.77,k);mix(7,-1.05,0,.06,k);mix(8,1.2,0,0,k);mix(9,-.15,0,0,k);mix(10,.35,0,0,k);mix(11,1.15,0,0,k);mix(1,.72,lerp(.3,-.3,w),0,k);b[2].rotation.x=lerp(b[2].rotation.x,-.45,k);mix(5,lerp(.9,-1.35,w),0,-.1,k);mix(6,-.1,0,0,k);mix(3,.35,0,.7,k);break}
     case'parry':{const k=Math.sin(clamp(t,0,1)*Math.PI);b[0].position.y+=.2*k;mix(3,-2.75,0,.28,k);mix(5,-2.75,0,-.28,k);mix(4,-.3,0,0,k);mix(6,-.3,0,0,k);b[1].rotation.x=lerp(b[1].rotation.x,-.16,k);mix(8,.6,0,0,k);mix(11,.75,0,0,k);break}
     case'poke':{const k=Math.sin(clamp(t*1.05,0,1)*Math.PI);b[0].position.y-=.15*k;mix(T,-1.02,side*.25,side*.08,k);mix(T+1,.1,0,0,k);mix(T+2,-.3,0,0,k);mix(O,.42,0,0,k);mix(O+1,.95,0,0,k);mix(1,.3,side*.4,0,k);mix(J,-.6,0,-side*.8,k);mix(I,.6,0,side*.85,k);break}
     case'stumble':{const k=Math.sin(clamp(t,0,1)*Math.PI);b[0].rotation.x+=.24*k;b[1].rotation.x+=.42*k;b[2].rotation.x-=.35*k;low(.08*k);mix(3,-.9,0,1.05,k);mix(5,.35,0,-1.1,k);mix(4,-.5,0,0,k);mix(6,-.5,0,0,k);break}
     case'trap':{const k=Math.sin(clamp(t,0,1)*Math.PI);mix(T,-.55,side*.55,side*.1,k);mix(T+1,.35,0,0,k);mix(T+2,-.3,0,0,k);mix(O+1,.35,0,0,k*.8);b[3].rotation.z+=.35*k;b[5].rotation.z-=.35*k;break}
     case'chest':{const k=Math.sin(clamp(t,0,1)*Math.PI);b[1].rotation.x=lerp(b[1].rotation.x,-.38,k);b[2].rotation.x=lerp(b[2].rotation.x,.42,k);mix(3,-.25,0,1.05,k);mix(5,-.25,0,-1.05,k);low(.05*k);break}
     case'kick':{const k=t<.3?t/.3:1,w=t<.3?0:sm(.3,.62,t),d=1-sm(.7,1,t);const th=side>0?7:10,sh=th+1,ot=side>0?10:7;b[th].rotation.x=lerp(b[th].rotation.x,k*.95-w*2.15,d);b[sh].rotation.x=lerp(b[sh].rotation.x,1.35*k*(1-w)+.08,d);b[th+2].rotation.x=.6*d;b[ot].rotation.x=lerp(b[ot].rotation.x,-.12,d);b[ot+1].rotation.x=lerp(b[ot+1].rotation.x,.28,d);
       b[1].rotation.x=lerp(b[1].rotation.x,-.16*k+.42*w,d);b[1].rotation.y=side*lerp(-.3,.45,w)*d;e(side>0?5:3,lerp(.6,-1,w)*d,0,side*-1.0*d);e(side>0?3:5,lerp(-.3,.7,w)*d,0,side*.55*d);break}
     case'volley':{const k=sm(0,.3,t),w=sm(.3,.55,t),d=1-sm(.7,1,t),th=side>0?7:10,ot=side>0?10:7;b[0].position.y+=.12*Math.sin(clamp(t/.7,0,1)*Math.PI);b[1].rotation.x=lerp(b[1].rotation.x,-.42*k+.2*w,d);b[th].rotation.x=lerp(b[th].rotation.x,.7*k*(1-w)-1.95*w,d);b[th+1].rotation.x=lerp(b[th+1].rotation.x,1.5*k*(1-w)+.1,d);b[ot].rotation.x=lerp(b[ot].rotation.x,.1,d);b[ot+1].rotation.x=lerp(b[ot+1].rotation.x,.35,d);e(3,-.3*d,0,1.15*d);e(5,-.3*d,0,-1.15*d);break}
     case'step':{const w=Math.sin(clamp(t,0,1)*Math.PI),th=side>0?7:10;b[th].rotation.x=lerp(b[th].rotation.x,-.75,w);b[th].rotation.z=side*.75*Math.sin(t*Math.PI*2)*w;b[th+1].rotation.x=lerp(b[th+1].rotation.x,.5,w);b[1].rotation.z=-side*.28*w;b[1].rotation.y=side*.35*w;b[0].position.y-=.05*w;break}
     case'turn':{const w=Math.sin(clamp(t,0,1)*Math.PI);e(3,-.2,0,.13+.75*w);e(5,-.2,0,-.13-.75*w);b[0].position.y-=.04*w;b[1].rotation.x=.18;break}
     case'push':{const w=Math.sin(clamp(t,0,1)*Math.PI),th=side>0?7:10;b[th].rotation.x=lerp(b[th].rotation.x,-.7,w);b[th+1].rotation.x=lerp(b[th+1].rotation.x,.35,w);b[1].rotation.x+=.14*w;break}
     case'rainbow':{const k=sm(0,.28,t)*(1-sm(.42,.8,t)),h=Math.sin(clamp(t/.8,0,1)*Math.PI),th=side>0?7:10;b[0].position.y+=.1*h;b[th].rotation.x=lerp(b[th].rotation.x,.6,k);b[th+1].rotation.x=lerp(b[th+1].rotation.x,1.95,k);b[1].rotation.x=lerp(b[1].rotation.x,.4,k);b[2].rotation.x=lerp(b[2].rotation.x,-.45,sm(.35,.6,t)*(1-sm(.8,1,t)));e(3,.5*h,0,.13+.7*h);e(5,.5*h,0,-.13-.7*h);break}
     case'bike':{const k=sm(0,.16,t)*(1-sm(.72,1,t)),up=Math.sin(clamp(t/.42,0,1)*Math.PI),w=sm(.02,.2,t),th=side>0?7:10,ot=side>0?10:7;b[0].position.y=lerp(b[0].position.y,.28,k)+1*up;b[0].rotation.x=lerp(b[0].rotation.x,-1.75,k);b[th].rotation.x=lerp(b[th].rotation.x,lerp(.3,-1.5,w),k);b[th+1].rotation.x=lerp(b[th+1].rotation.x,lerp(1.2,.08,w),k);b[ot].rotation.x=lerp(b[ot].rotation.x,-.35,k);b[ot+1].rotation.x=lerp(b[ot+1].rotation.x,1.2,k);b[2].rotation.x=.4*k;e(3,.5*k,0,.13+1*k);e(5,.5*k,0,-.13-1*k);break}
     case'scissor':{const k=sm(0,.14,t)*(1-sm(.62,1,t)),up=Math.sin(clamp(t/.45,0,1)*Math.PI),w=sm(.02,.22,t),th=side>0?7:10,ot=side>0?10:7;b[0].position.y=lerp(b[0].position.y,.32,k)+.55*up;b[0].rotation.x=lerp(b[0].rotation.x,-.35,k);b[0].rotation.z=-side*1.15*k;b[th].rotation.x=lerp(b[th].rotation.x,lerp(.5,-1.45,w),k);b[th+1].rotation.x=lerp(b[th+1].rotation.x,lerp(1.4,.08,w),k);b[ot].rotation.x=lerp(b[ot].rotation.x,.3,k);b[ot+1].rotation.x=lerp(b[ot+1].rotation.x,.9,k);e(3,-.3*k,0,.13+1.1*k);e(5,-.3*k,0,-.13-1.1*k);break}
     case'slide':{const k=sm(0,.18,t)*(1-sm(.8,1,t));b[0].position.y=lerp(b[0].position.y,.24,k);b[0].rotation.x=lerp(b[0].rotation.x,-1.12,k);b[0].rotation.z=.25*k;e(1,.42*k);b[2].rotation.x=.5*k;b[7].rotation.x=lerp(b[7].rotation.x,-.36,k);b[8].rotation.x=lerp(b[8].rotation.x,.12,k);b[10].rotation.x=lerp(b[10].rotation.x,-.55,k);b[10].rotation.z=-.3*k;b[11].rotation.x=lerp(b[11].rotation.x,2.6,k);e(3,.9*k,0,.9*k);e(5,.8*k,0,-1*k);break}
     case'fall':{const k=sm(0,.25,t)*(1-sm(.75,1,t));b[0].position.y=lerp(b[0].position.y,.2,k);b[0].rotation.x=1.35*k;b[0].rotation.y+=side*.9*sm(.1,.45,t)*(1-sm(.75,1,t));b[0].rotation.z=side*.7*Math.sin(clamp((t-.12)/.4,0,1)*Math.PI);b[1].rotation.x=-.2*k;b[2].rotation.x=-.5*k;e(3,-2.2*k,0,.5);e(5,-1.9*k,0,-.6);e(4,-.7);e(6,-.7);b[7].rotation.x=-.2;b[10].rotation.x=.25;b[8].rotation.x=.9*k;b[11].rotation.x=.3;break}
     case'dive':{const k=sm(0,.35,t)*(1-sm(.82,1,t)),l=Math.sin(clamp(t/.6,0,1)*Math.PI);b[0].position.y=lerp(lerp(.9,lerp(.42,.88,sm(.3,1.5,q.h||0)),sm(0,.22,t)),.22,sm(.35,.62,t)*(t>.82?1-sm(.82,1,t):1))+l*(.12+.42*sm(.3,1.9,q.h||0))*k;b[0].rotation.set(0,0,-side*1.42*k);e(1,0,0,-side*.12*k);e(3,-2.95*k,0,.18);e(5,-2.95*k,0,-.18);e(4,-.12);e(6,-.12);e(7,-.35*k,0,side>0?-.1:.35);e(10,-.35*k,0,side>0?-.35:.1);b[8].rotation.x=.75*k;b[11].rotation.x=.9*k;break}
     case'head':{const l=Math.sin(clamp(t,0,1)*Math.PI);b[0].position.y+=.42*l;b[1].rotation.x=lerp(-.35,.45,sm(.3,.55,t));b[2].rotation.x=lerp(-.3,.4,sm(.3,.55,t));e(3,-.6,0,.95);e(5,-.6,0,-.95);e(4,-.8);e(6,-.8);b[8].rotation.x=.9*l;b[11].rotation.x=1.1*l;break}
     case'throw':{const w=sm(.35,.6,t);e(3,lerp(-3.0,-1.5,w),0,-.12);e(5,lerp(-3.0,-1.5,w),0,.12);e(4,lerp(-.95,-.1,w));e(6,lerp(-.95,-.1,w));b[1].rotation.x=lerp(-.25,.3,w);break}
     /* the captain with the trophy, from the chest to above the head */
     case'raise':{const k=t;e(3,lerp(-.42,-2.95,k),0,lerp(-.12,.1,k));e(5,lerp(-.42,-2.95,k),0,lerp(.12,-.1,k));e(4,lerp(-.8,-.06,k));e(6,lerp(-.8,-.06,k));b[1].rotation.x=lerp(.1,-.12,k);b[2].rotation.x=lerp(.3,-.32,k);break}
     case'cheer':{const w=Math.sin(q.k||0),v=Math.cos((q.k||0)*.8);if(t<.5){e(3,-1.25+.18*w,0,.3);e(5,-1.25+.18*v,0,-.3);e(4,-.35);e(6,-.35);low(.12);b[1].rotation.x=.3;b[2].rotation.x=-.1}else{e(3,-2.75+.2*w,0,.38+.12*v);e(5,-2.75+.2*v,0,-.38-.12*w);e(4,-.25-.25*Math.abs(w));e(6,-.25-.25*Math.abs(v));b[2].rotation.x=-.2;b[2].rotation.y=.2*v}break}
     case'hold':e(3,-.75,0,-.2);e(5,-.75,0,.2);e(4,-1.0);e(6,-1.0);break;
     case'ready':b[0].position.y-=.12;b[1].rotation.x=.35;e(7,-.55,0,.16);e(10,-.55,0,-.16);b[8].rotation.x=.85;b[11].rotation.x=.85;b[9].rotation.x=-.35;b[12].rotation.x=-.35;e(3,-.5,0,.55);e(5,-.5,0,-.55);e(4,-.7);e(6,-.7);b[2].rotation.x=-.2;break;
     case'fly':e(3,s*.12,0,1.5);e(5,-s*.12,0,-1.5);e(4,-.05);e(6,-.05);b[2].rotation.x=-.25;break;
     case'joy':{const j=Math.abs(Math.sin(t*6));b[0].position.y+=.22*j;e(3,-2.7,0,.35);e(5,-2.7,0,-.35);e(4,-.5-.4*j);e(6,-.5-.4*j);b[2].rotation.x=-.25;break}
     case'namaste':e(3,-.5,-.12,.06);e(5,-.5,.12,-.06);e(4,-1.85,0,-.47);e(6,-1.85,0,.47);b[2].rotation.x=.2*(.5+.5*Math.sin((q.bt??ph)*.6));b[1].rotation.x=.08+.1*(.5+.5*Math.sin((q.bt??ph)*.6));break;
     case'hips':e(3,.32,0,.78);e(5,.32,0,-.78);e(4,-.35,0,-1.55);e(6,-.35,0,1.55);e(7,-.02,0,.1);e(10,-.02,0,-.1);e(2,-.03+br*.02,Math.sin((q.bt??ph)*.23)*.22);break;
     case'sad':e(1,.35);b[2].rotation.x=.45;e(3,-.35,0,.1);e(5,-.35,0,-.1);break;
    }
    if(this.from){const w=(now-this.f0)/(this.ft||.14);if(w>=1||w<0)this.from=null;else{const k=w*w*(3-2*w);b.forEach((o,i)=>{const f=this.from[i],r=o.rotation;r.set(lerp(f[0],r.x,k),lerp(f[1],r.y,k),lerp(f[2],r.z,k))});b[0].position.y=lerp(this.fy,b[0].position.y,k)}} // ease between running and any action
  }
}
