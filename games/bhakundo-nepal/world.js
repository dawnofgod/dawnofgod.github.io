/* Stadium, crowd, mountains and landmarks */
const HX=50,HZ=32,GW=3.66,GH=2.44;
const SKIES={
 day:{top:'#2f7fd0',mid:'#8cc8ee',low:'#e2f1f7',sun:'#fff6e2',si:1.0,amb:'#dbeaff',gnd:'#73834e',ai:.72,dir:[-28,52,34],hill:'#3e6b4a',snow:'#ffffff',rock:'#6f86a3',fog:'#cfe4ef',grass:1},
 dawn:{top:'#3b6fb5',mid:'#f2b8a0',low:'#ffe3c2',sun:'#ffe0b8',si:1.02,amb:'#e6d8f0',gnd:'#6f7a4e',ai:.68,dir:[-54,32,-9],hill:'#46604f',snow:'#ffe6d8',rock:'#8a84a8',fog:'#f3d6c4',grass:.97},
 gold:{top:'#3a5ea6',mid:'#f59e63',low:'#ffd98c',sun:'#ffd596',si:1.08,amb:'#f3dcd0',gnd:'#77703f',ai:.62,dir:[55,30,-7],hill:'#54583c',snow:'#ffd2a6',rock:'#96708a',fog:'#f7c596',grass:.95},
 night:{top:'#050c22',mid:'#122a55',low:'#2c4f82',sun:'#f2f7ff',si:1.02,amb:'#b9cdf5',gnd:'#38452f',ai:.6,dir:[-20,60,30],hill:'#0e1d2c',snow:'#9fb8e0',rock:'#2b4166',fog:'#1a315a',grass:.9},
};
/* Turf: soft mowing bands, uneven growth, and worn ground at the goalmouths, centre spot and touchline */
function turfNormal(cv){const n=cv.width,a=cv.getContext('2d').getImageData(0,0,n,n).data,c=mk(n,n),g=c.getContext('2d'),im=g.createImageData(n,n),h=(x,y)=>a[(((y+n)%n)*n+(x+n)%n)*4+1]/255;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const dx=h(x-1,y)-h(x+1,y),dy=h(x,y+1)-h(x,y-1),l=1/Math.hypot(dx,dy,.7),o=(y*n+x)*4;im.data[o]=(dx*l*.5+.5)*255;im.data[o+1]=(dy*l*.5+.5)*255;im.data[o+2]=(.7*l*.5+.5)*255;im.data[o+3]=255}g.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t}
/* The whole pitch surface (mowing bands, colour drift, worn patches) is worked out once into a picture, then only looked up while playing */
const TURF={w:HX*2+16,h:HZ*2+12,rt:null};
function bakeTurf(){
  if(TURF.rt||!ENV.r3)return TURF.rt;const r3=ENV.r3,big=r3.capabilities.maxTextureSize>=4096,rt=new THREE.WebGLRenderTarget(2048,big?1344:1024,{depthBuffer:false,stencilBuffer:false,minFilter:r3.capabilities.isWebGL2?THREE.LinearMipmapLinearFilter:THREE.LinearFilter,generateMipmaps:r3.capabilities.isWebGL2});rt.texture.anisotropy=ENV.aniso||4;
  const q=FX.quad(`precision highp float;varying vec2 vUv;
  float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
  void main(){vec2 vW=(vUv-.5)*vec2(${TURF.w.toFixed(1)},${TURF.h.toFixed(1)});
   float wob=(vn(vW*.6)-.5)*.35;float band=smoothstep(-.12,.12,sin((vW.x+wob)*3.14159/5.));float n=vn(vW*.11)*.55+vn(vW*.45)*.3+vn(vW*2.1)*.15;
   vec2 g=vec2(abs(vW.x)-47.5,vW.y);float wear=exp(-(g.x*g.x/7.+g.y*g.y/13.))+.8*exp(-(pow(abs(vW.x)-39.,2.)/1.2+vW.y*vW.y/1.2))+.55*exp(-dot(vW,vW)/5.)+.35*exp(-pow(abs(abs(vW.y)-33.2),2.)/.8)*step(abs(vW.x),44.);
   wear*=smoothstep(.25,.75,vn(vW*1.3)*.6+vn(vW*4.5)*.4+wear*.25);
   gl_FragColor=vec4(mix(.8,1.12,band)*(.8+.42*n)*.7,smoothstep(.52,.75,vn(vW*.2+7.))*.45,clamp(wear,0.,.72),.75+.25*vn(vW*7.));}`,{});
  q.m.material.blending=THREE.NoBlending;const old=r3.getRenderTarget();r3.setRenderTarget(rt);r3.render(q.s,new THREE.OrthographicCamera(-1,1,1,-1,0,1));r3.setRenderTarget(old);q.m.material.dispose();
  // a copy in normal memory: the phone can empty its graphics memory at any time, and then this one is simply sent again
  const w=rt.width,h=rt.height;let px=new Uint8Array(w*h*4),W=w,H=h;try{r3.readRenderTargetPixels(rt,0,0,w,h,px)}catch(e){}rt.dispose();const at=(x,y)=>px[((h*y|0)*w+(w*x|0))*4+3];if(![[.5,.5],[.1,.1],[.9,.2],[.2,.9],[.8,.8]].every(([x,y])=>at(x,y)>150)){W=512;H=336;px=turfByHand(W,H)}
  const t=new THREE.DataTexture(px,W,H,THREE.RGBAFormat);t.magFilter=THREE.LinearFilter;t.minFilter=r3.capabilities.isWebGL2?THREE.LinearMipmapLinearFilter:THREE.LinearFilter;t.generateMipmaps=r3.capabilities.isWebGL2;t.anisotropy=ENV.aniso||4;t.needsUpdate=true;return TURF.rt={texture:t}}
/* the same picture worked out without the graphics chip, smaller, for a phone where that fails */
function turfByHand(w,h){const f=v=>v-Math.floor(v),h2=(x,y)=>{let a=f(x*123.34),b=f(y*456.21);const d=a*(a+45.32)+b*(b+45.32);a+=d;b+=d;return f(a*b)},vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return lerp(lerp(h2(i,j),h2(i+1,j),a),lerp(h2(i,j+1),h2(i+1,j+1),a),b)},ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},P=new Uint8Array(w*h*4);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=((i+.5)/w-.5)*TURF.w,y=((j+.5)/h-.5)*TURF.h,band=ss(-.12,.12,Math.sin((x+(vn(x*.6,y*.6)-.5)*.35)*Math.PI/5)),n=vn(x*.11,y*.11)*.55+vn(x*.45,y*.45)*.3+vn(x*2.1,y*2.1)*.15,g=Math.abs(x)-47.5;let e=Math.exp(-(g*g/7+y*y/13))+.8*Math.exp(-((Math.abs(x)-39)**2/1.2+y*y/1.2))+.55*Math.exp(-(x*x+y*y)/5)+(Math.abs(x)<44?.35*Math.exp(-((Math.abs(y)-33.2)**2)/.8):0);e*=ss(.25,.75,vn(x*1.3,y*1.3)*.6+vn(x*4.5,y*4.5)*.4+e*.25);
    const o=(j*w+i)*4;P[o]=255*Math.min(1,lerp(.8,1.12,band)*(.8+.42*n)*.7);P[o+1]=255*ss(.52,.75,vn(x*.2+7,y*.2+7))*.45;P[o+2]=255*clamp(e,0,.72);P[o+3]=255*(.75+.25*vn(x*7,y*7))}return P}
function grassShader(s){s.uniforms.uTurf={value:TURF.rt.texture};
  s.vertexShader='varying vec2 vW;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\n vW=position.xz/vec2(${TURF.w.toFixed(1)},${TURF.h.toFixed(1)})+.5;`);
  s.fragmentShader='varying vec2 vW;uniform sampler2D uTurf;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec4 tf=texture2D(uTurf,vW);diffuseColor.rgb*=tf.r*1.42857;diffuseColor.rgb*=mix(vec3(1.),vec3(1.22,1.02,.7),tf.g);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.29,.215,.115)*(tf.a*2.-.75),tf.b);`)}
function bake(list){const P=[],N=[],C=[];const col=new THREE.Color();for(const[g0,o,c]of list){const g=g0.index?g0.toNonIndexed():g0.clone(),m=new THREE.Matrix4();const s=o.s||[1,1,1],r=o.r||[0,0,0];m.compose(new THREE.Vector3(...o.p),new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),new THREE.Vector3(...s));g.applyMatrix4(m);P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);col.set(c).convertSRGBToLinear();for(let i=0;i<g.attributes.position.count;i++)C.push(col.r,col.g,col.b)}
  const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(P,3));b.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));b.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return b}
const tex=(c,rep)=>{const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=ENV.aniso||4;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping}return t};
const box=new THREE.BoxGeometry(1,1,1),cyl=new THREE.CylinderGeometry(1,1,1,18),cone=new THREE.ConeGeometry(1,1,18),pyr=new THREE.ConeGeometry(.7071,1,4,1),dome=new THREE.SphereGeometry(1,24,12,0,Math.PI*2,0,Math.PI/2),ball=new THREE.SphereGeometry(1,14,10);

function nepalFlag(){const c=mk(200,244),g=c.getContext('2d');const pts=[[8,8],[190,122],[84,122],[190,236],[8,236]];poly(g,pts,'#dc143c');g.lineJoin='miter';g.strokeStyle='#003893';g.lineWidth=13;g.stroke();
  g.fillStyle='#fff';g.beginPath();g.arc(62,76,24,.15,Math.PI-.15);g.arc(62,66,24,Math.PI-.4,.4,true);g.fill();const star=(x,y,a,b,n)=>{g.beginPath();for(let i=0;i<n*2;i++){const t=i/n*Math.PI,r=i%2?b:a;g.lineTo(x+r*Math.sin(t),y-r*Math.cos(t))}g.fill()};star(62,80,14,8,8);star(66,182,29,17,12);return c}

function landmark(kind){
  const L=[],W='#f4efe4',G='#e9b430',BR='#8a3b22',DK='#5b2718';
  const roof=(y,w,h,c=BR)=>{L.push([pyr,{p:[0,y+h/2,0],s:[w,h,w],r:[0,Math.PI/4,0]},c]);L.push([box,{p:[0,y-.1,0],s:[w*.99,.35,w*.99]},DK])};
  if(kind==='stupa'){[[34,2.4],[29,2.4],[24,2.4]].forEach(([w,h],i)=>L.push([box,{p:[0,1.2+i*2.4,0],s:[w,h,w]},i%2?'#efe6d2':W]));L.push([dome,{p:[0,7,0],s:[11,9.5,11]},'#fbf8f0']);L.push([box,{p:[0,18.2,0],s:[5.2,4.4,5.2]},G]);
    for(const[rx,rz,ry]of[[0,2.65,0],[2.65,0,Math.PI/2],[-2.65,0,-Math.PI/2]]){const at=(x,y)=>ry?[rx,y,ry>0?-x:x]:[x,y,rz];[-1,1].forEach(s=>{L.push([ball,{p:at(s*1.15,18.7),s:ry?[.12,.42,.85]:[.85,.42,.12]},'#ffffff']);L.push([ball,{p:at(s*1.15,18.7).map((v,i)=>i===(ry?0:2)?v+Math.sign(v)*.08:v),s:[.36,.38,.36].map((v,i)=>i===(ry?0:2)?.1:v)},'#123a8f']);L.push([box,{p:at(s*1.15,19.6),s:ry?[.15,.22,2]:[2,.22,.15]},'#5b1010'])});L.push([box,{p:at(0,17.7),s:[.3,.9,.3]},'#5b1010'])}
    for(let i=0;i<11;i++)L.push([cyl,{p:[0,20.9+i*.72,0],s:[2.4-i*.19,.6,2.4-i*.19]},i%2?'#c98a1c':G]);L.push([cyl,{p:[0,29.2,0],s:[1.5,.4,1.5]},G]);L.push([cone,{p:[0,30.6,0],s:[.5,2.6,.5]},G])}
  if(kind==='pagoda'){L.push([box,{p:[0,1.5,0],s:[20,3,20]},'#a8674a']);L.push([box,{p:[0,3.6,0],s:[16,1.4,16]},'#b87556']);[[10,5,17,4.2],[7.4,4,13,3.6],[4.8,3.4,9,4.4]].reduce((y,[w,h,rw,rh])=>{L.push([box,{p:[0,y+h/2,0],s:[w,h,w]},'#a14a2d']);for(let i=-2;i<=2;i++)L.push([box,{p:[i*w*.2,y+h*.45,w/2+.05],s:[w*.1,h*.6,.2]},i%2?'#e9b430':'#3c1a10']);roof(y+h,rw,rh);return y+h+rh*.42},4.3);L.push([cone,{p:[0,25.5,0],s:[.7,4,.7]},G])}
  if(kind==='palace'){L.push([box,{p:[0,5,0],s:[46,10,12]},'#fbf3e2']);L.push([box,{p:[0,11,0],s:[20,5,13]},'#fffaf0']);for(let i=-10;i<=10;i++){L.push([box,{p:[i*2.1,3.4,6.1],s:[1.1,3.4,.3]},i%2?'#d9772c':'#7c2c4a']);L.push([cyl,{p:[i*2.1,5.1,6.05],s:[.55,.3,.55],r:[Math.PI/2,0,0]},i%2?'#d9772c':'#7c2c4a']);L.push([box,{p:[i*2.1,7.6,6.1],s:[.9,1.5,.3]},'#3c6f8f'])}
    [[-22,0],[-11,0],[11,0],[22,0],[0,1]].forEach(([x,big])=>{const k=big?1.7:1;const y=big?13.5:Math.abs(x)>15?10:11;L.push([cyl,{p:[x,y+1.5*k,2],s:[2*k,3*k,2*k]},'#fbf3e2']);L.push([dome,{p:[x,y+3*k,2],s:[2.5*k,2.9*k,2.5*k]},big?'#e9b430':'#e58a3c']);L.push([cone,{p:[x,y+6.6*k,2],s:[.3*k,1.8*k,.3*k]},G])})}
  if(kind==='peace'){[[26,2],[21,2]].forEach(([w,h],i)=>L.push([cyl,{p:[0,1+i*2,0],s:[w/2,h,w/2]},W]));L.push([dome,{p:[0,4,0],s:[8.5,11,8.5]},'#ffffff']);L.push([box,{p:[0,8.5,8],s:[3.4,5,1.4]},G]);L.push([ball,{p:[0,8.4,8.7],s:[.9,1.5,.5]},'#fff3c9']);L.push([box,{p:[0,16,0],s:[3,2.4,3]},W]);for(let i=0;i<7;i++)L.push([cyl,{p:[0,17.6+i,0],s:[1.8-i*.2,.5,1.8-i*.2]},G]);L.push([cone,{p:[0,26,0],s:[.35,3.4,.35]},G]);[-20,20].forEach(x=>{L.push([cyl,{p:[x,6,3],s:[.9,12,.9]},'#d8c6a4']);L.push([box,{p:[x,12.6,3],s:[2.6,1.4,2.6]},'#c9b48c'])})}
  if(kind==='shikhara'){const s=(x,z,k)=>{L.push([box,{p:[x,1.4*k,z],s:[9*k,2.8*k,9*k]},'#8f8573']);for(let i=0;i<11;i++){const w=6.4*Math.cos(i/11*1.25)*k;L.push([box,{p:[x,(3.6+i*1.5)*k,z],s:[w,1.35*k,w]},i%2?'#b1a58c':'#9c9079'])}L.push([ball,{p:[x,20.6*k,z],s:[1.6*k,1*k,1.6*k]},'#c9bc9f']);L.push([cone,{p:[x,22.6*k,z],s:[.5*k,2.6*k,.5*k]},G]);L.push([box,{p:[x,4.4*k,z+3.3*k],s:[1.7*k,3.2*k,.4*k]},'#33291f'])};s(0,0,1.15);s(-15,3,.72);s(15,3,.72)}
  if(kind==='tower'){L.push([box,{p:[0,1.5,0],s:[13,3,13]},'#c9b79a']);L.push([box,{p:[0,11,0],s:[5.6,17,5.6]},'#b4492f']);for(let i=0;i<4;i++)L.push([box,{p:[0,5+i*4,0],s:[6,.5,6]},W]);L.push([box,{p:[0,22,0],s:[6.6,5.4,6.6]},W]);L.push([cyl,{p:[0,22,3.35],s:[2.1,.3,2.1],r:[Math.PI/2,0,0]},'#12181d']);L.push([cyl,{p:[0,22,3.45],s:[1.85,.3,1.85],r:[Math.PI/2,0,0]},'#ffffff']);L.push([box,{p:[0,22.6,3.7],s:[.22,1.3,.1]},'#12181d']);L.push([box,{p:[.45,22,3.7],s:[1,.22,.1]},'#12181d']);roof(24.8,9,4);
    for(let r=0;r<5;r++)for(let i=0;i<9;i++)if(Math.abs(i-4)>1)L.push([ball,{p:[(i-4)*6.5,.6+r*1.3,-r*4+4],s:[4,1.5,2]},r%2?'#3f8a3c':'#4f9e46'])}
  if(kind==='bridge'){[-24,24].forEach(x=>{[-1.6,1.6].forEach(z=>L.push([box,{p:[x,10,z],s:[1,20,1]},'#cfd6da']));[6,12,19].forEach(y=>L.push([box,{p:[x,y,0],s:[1,.8,4]},'#cfd6da']))});L.push([box,{p:[0,6.6,0],s:[86,.5,3]},'#7a4a2a']);const cy=x=>{const a=Math.abs(x);return a<=24?8+11.6*(x/24)**2:19.6-(a-24)/19*12.6};for(let i=0;i<43;i++){const x=-43+i*2,x2=x+2,y=cy(x),y2=cy(x2),l=Math.hypot(2,y2-y);[-1.5,1.5].forEach(z=>{L.push([box,{p:[x+1,(y+y2)/2,z],s:[l,.3,.3],r:[0,0,Math.atan2(y2-y,2)]},'#e8edf0']);L.push([box,{p:[x,(y+6.6)/2,z],s:[.12,Math.max(.1,y-6.6),.12]},'#aeb8be'])})}}
  return bake(L);
}

const _sky={};
function skyLight(k){if(_sky[k.top])return _sky[k.top];if(!ENV.r3)return null;const c=mk(8,128),g=c.getContext('2d'),q=g.createLinearGradient(0,0,0,128);q.addColorStop(0,k.top);q.addColorStop(.42,k.mid);q.addColorStop(.5,k.low);q.addColorStop(.52,'#5d7a45');q.addColorStop(1,'#3a5a2c');g.fillStyle=q;g.fillRect(0,0,8,128);
  const s=new THREE.Scene(),t=tex(c),m=new THREE.Mesh(new THREE.SphereGeometry(50,24,16),new THREE.MeshBasicMaterial({map:t,side:THREE.BackSide}));s.add(m);const l=new THREE.Mesh(new THREE.SphereGeometry(5,12,8),new THREE.MeshBasicMaterial({color:'#ffffff'}));l.position.set(...k.dir).normalize().multiplyScalar(40);s.add(l);
  const p=new THREE.PMREMGenerator(ENV.r3),e=p.fromScene(s,.03).texture;p.dispose();return _sky[k.top]=e}
class World{
  /* Phones drop pictures that live only on the graphics chip (after switching apps, or when memory runs short). The sky light and the clouds are such pictures. A small white mark is kept there too: when it is gone, so are they */
  whole(){const r=ENV.r3;if(!r||r.getContext().isContextLost())return true;if(!this.mark){const m=this.mark=new THREE.WebGLRenderTarget(4,4,{depthBuffer:false}),c=new THREE.Color(),a=r.getClearAlpha();r.getClearColor(c);r.setRenderTarget(m);r.setClearColor('#ffffff',1);r.clear();r.setRenderTarget(null);r.setClearColor(c,a);return true}const p=new Uint8Array(4);r.readRenderTargetPixels(this.mark,1,1,1,1,p);return p[3]>200}
  redraw(){this.lost=(this.lost||0)+1;this.mark=null;this.whole();TURF.rt?.texture.dispose();for(const k in _sky)delete _sky[k];FX.cache={};FX.rt=null;const a=this.args;if(!a)return;this.key=null;this.build(...a);this.scene.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>m.needsUpdate=true)})}
  constructor(scene){this.scene=scene;this.g=null;this.time=0;this.ex=.2;
    this.sun=new THREE.DirectionalLight('#fff',1);this.sun.castShadow=true;const c=this.sun.shadow.camera;c.left=-44;c.right=44;c.top=36;c.bottom=-36;c.near=10;c.far=170;this.sun.shadow.bias=-.0012;this.sun.shadow.normalBias=.02;
    this.hemi=new THREE.HemisphereLight('#fff','#777',.7);this.rim=new THREE.DirectionalLight('#cfe2ff',.3);this.rim.position.set(10,30,-40);scene.add(this.sun,this.sun.target,this.hemi,this.rim)}
  shadows(on,size=1024){this.sun.castShadow=on;if(this.sun.shadow.mapSize.x!==size){this.sun.shadow.mapSize.set(size,size);this.sun.shadow.map?.dispose();this.sun.shadow.map=null}}
  dispose(){if(!this.g)return;this.g.traverse(o=>{if(o.geometry&&!o.userData.keep)o.geometry.dispose();if(o.material){o.material.map?.dispose();o.material.dispose()}});this.scene.remove(this.g);this.g=null}
  build(id,fan2='#ffffff'){
    if(this.key===id+fan2)return;this.dispose();this.key=id+fan2;this.args=[id,fan2];
    const c=club(id),k=SKIES[c.sky],G=this.g=new THREE.Group(),kit=kitOf(id,'home'),R=rng(id);this.sky=k;this.scene.add(G);
    this.sun.color.set(k.sun);this.sun.intensity=k.si;this.hemi.color.set(k.amb);this.hemi.groundColor.set(k.gnd);this.hemi.intensity=k.ai;
    this.uni={t:{value:0},ex:{value:.2}};
    const add=(g,m,o={})=>{const q=new THREE.Mesh(g,m);Object.assign(q,o);G.add(q);return q};
    const night=c.sky==='night';if(ENV.r3){FX.bakeClouds(ENV.r3,id,k,night);G.add(FX.skyDome(k,night),FX.terrain(id,k,night),FX.water(k,night,id==='gandaki'||id==='karnali'))}
    this.scene.fog=new THREE.Fog(k.fog,90,1500);
    if(c.sky==='night'){const p=[];for(let i=0;i<420;i++){const a=R()*6.28,e=.1+R()*1.2;p.push(800*Math.cos(a)*Math.cos(e),800*Math.sin(e),800*Math.sin(a)*Math.cos(e))}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G.add(new THREE.Points(g,new THREE.PointsMaterial({color:'#dfe9ff',size:2,sizeAttenuation:false})))}
    this.scene.environment=skyLight(k);
    // pitch: mown bands with a fine grain, lines as crisp geometry
    {const cv=mk(256,256),g=cv.getContext('2d');g.fillStyle='#b9bdb0';g.fillRect(0,0,256,256);for(let i=0;i<9000;i++){const v=120+R()*135|0;g.strokeStyle=`rgba(${v+(R()*24|0)},${v},${v*.72|0},.5)`;g.lineWidth=.8+R()*.8;const x=R()*256,y=R()*256,t=(R()-.5)*5,h=3+R()*6;for(const ox of[0,x>240?-256:0]){g.beginPath();g.moveTo(x+ox,y);g.lineTo(x+ox+t,y-h);g.stroke()}}
      const P=[],U=[],C=[],a=new THREE.Color(),n=20,w=(HX*2+16)/n;for(let i=0;i<n;i++){const x0=-HX-8+i*w,x1=x0+w,z0=-HZ-6,z1=HZ+6;a.set('#5b9a41').multiplyScalar(k.grass).convertSRGBToLinear();[[x0,z1],[x1,z1],[x1,z0],[x0,z1],[x1,z0],[x0,z0]].forEach(([x,z])=>{P.push(x,0,z);U.push(x/5,z/5);C.push(a.r,a.g,a.b)})}
      const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));q.setAttribute('color',new THREE.Float32BufferAttribute(C,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((_,i)=>i%3===1?1:0),3));
      if(ENV.r3)bakeTurf();add(q,new THREE.MeshLambertMaterial({map:tex(cv,1),vertexColors:true,onBeforeCompile:grassShader}),{receiveShadow:true});
      add(new THREE.PlaneGeometry(900,900).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({color:c.sky==='night'?'#1b2c1c':'#5f7d43'})).position.y=-.12;
      const track=new THREE.PlaneGeometry(HX*2+34,HZ*2+26).rotateX(-Math.PI/2);add(track,new THREE.MeshLambertMaterial({color:'#8d4630'}),{receiveShadow:true}).position.y=-.05}
    {const Lp=[];const seg=(x0,z0,x1,z1,t=.06)=>{const dx=x1-x0,dz=z1-z0,l=Math.hypot(dx,dz)||1,nx=-dz/l*t,nz=dx/l*t;Lp.push(x0+nx,.015,z0+nz,x1+nx,.015,z1+nz,x1-nx,.015,z1-nz,x0+nx,.015,z0+nz,x1-nx,.015,z1-nz,x0-nx,.015,z0-nz)};
      const rect=(a,b,c,d)=>{seg(a,b,c,b);seg(c,b,c,d);seg(c,d,a,d);seg(a,d,a,b)},arc=(x,z,r,a,b,n=40)=>{for(let i=0;i<n;i++){const t=lerp(a,b,i/n),u=lerp(a,b,(i+1)/n);seg(x+r*Math.cos(t),z+r*Math.sin(t),x+r*Math.cos(u),z+r*Math.sin(u))}};
      rect(-HX,-HZ,HX,HZ);seg(0,-HZ,0,HZ);arc(0,0,9.15,0,6.2832,64);arc(0,0,.16,0,6.2832,10);
      for(const s of[-1,1]){rect(s*HX,-20.15,s*(HX-16.5),20.15);rect(s*HX,-9.16,s*(HX-5.5),9.16);arc(s*(HX-11),0,.14,0,6.2832,10);const a=Math.acos(5.5/9.15);arc(s*(HX-11),0,9.15,s>0?Math.PI-a:-a,s>0?Math.PI+a:a,24);for(const t of[-1,1])arc(s*HX,t*HZ,1,s>0?(t>0?Math.PI:Math.PI/2):(t>0?-Math.PI/2:0),s>0?(t>0?Math.PI*1.5:Math.PI):(t>0?0:Math.PI/2),10)}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(Lp,3));add(g,new THREE.MeshBasicMaterial({color:c.sky==='night'?'#cfdccf':'#f1f6ec',side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}))}
    this.goals(G);this.stands(G,add,kit,fan2,c,k,R);
    // landmark behind the far stand
    const lm=add(landmark(c.land),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,metalness:0,envMapIntensity:.7,onBeforeCompile:s=>{s.vertexShader='varying vec3 vL;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vL=position;');s.fragmentShader='varying vec3 vL;'+NOISE+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n float gold=step(.55,vColor.r)*step(vColor.b,.08)*step(.2,vColor.g);float gr=vn3(vL*1.3)*.5+vn3(vL*5.)*.3+vn3(vL*15.)*.2;float drip=vn(vec2((vL.x+vL.z)*2.2,vL.y*.22));diffuseColor.rgb*=mix((.7+.45*gr)*(.82+.28*drip),1.,gold);').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor,.3,gold);').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n metalnessFactor=gold*.75;')}}));lm.position.set(-6,0,-84);lm.scale.setScalar(1.35);
  }
  goals(G){
    const L=[];for(const s of[-1,1]){for(const z of[-GW,GW])L.push([cyl,{p:[s*(HX+.06),GH/2,z],s:[.06,GH,.06]},'#fff']);L.push([cyl,{p:[s*(HX+.06),GH,0],s:[.06,GW*2+.12,.06],r:[Math.PI/2,0,0]},'#fff']);for(const z of[-GW,GW]){L.push([cyl,{p:[s*(HX+2.1),.9,z],s:[.03,1.8,.03]},'#cfd6da'])}}
    const m=new THREE.Mesh(bake(L),new THREE.MeshLambertMaterial({vertexColors:true,emissive:'#444'}));m.castShadow=true;G.add(m);
    const cv=mk(64,64),g=cv.getContext('2d');g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=3;g.strokeRect(0,0,64,64);const nt=tex(cv,1);this.nets=[];
    for(const s of[-1,1]){const P=[],U=[],ix=[];const sheet=(f,nu,nv,ru,rv)=>{const b=P.length/3;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){P.push(...f(i/nu,j/nv));U.push(i/nu*ru,j/nv*rv)}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=b+j*(nu+1)+i;ix.push(a,a+1,a+nu+1,a+1,a+nu+2,a+nu+1)}};
      const X=q=>s*(HX+.1+q);sheet((u,v)=>[X(2.1),v*1.8,lerp(-GW,GW,u)],24,8,40,10);sheet((u,v)=>[X(2.1*(1-v)),1.8+(GH-1.8)*v,lerp(-GW,GW,u)],24,4,40,12);for(const z of[-GW,GW])sheet((u,v)=>[X(2.1*u),v*lerp(GH,1.8,u),z],6,8,11,12);
      const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));q.setIndex(ix);const M=new THREE.Mesh(q,new THREE.MeshBasicMaterial({map:nt,transparent:true,opacity:.62,side:THREE.DoubleSide,depthWrite:false}));G.add(M);this.nets.push({s,mesh:M,base:P.slice(),a:0,y:1,z:0,t:0})}
  }
  hitNet(s,y,z,p){const n=this.nets.find(n=>n.s===s);if(n){n.a=clamp(p*.05,.25,1.1);n.y=y;n.z=z;n.t=0}}
  stands(G,add,kit,fan2,c,k,R){
    // crowd sheet: four rows of people
    const cv=mk(1024,320),g=cv.getContext('2d'),cl=[kit.c1,kit.c1,kit.c2,kit.c1,'#ffffff','#d3122f','#123a8f','#f2a20b','#3a4149',fan2];
    for(let r=0;r<4;r++)for(let i=0;i<30;i++){const x=(i+.5)*1024/30+(R()-.5)*8,y=r*80,s=SKIN[1+R()*5|0],q=cl[R()*cl.length|0],up=R()<.3;g.fillStyle=q;g.beginPath();g.moveTo(x-15,y+80);g.lineTo(x-14,y+42);g.quadraticCurveTo(x,y+30,x+14,y+42);g.lineTo(x+15,y+80);g.fill();if(up){g.strokeStyle=s;g.lineWidth=5;g.beginPath();g.moveTo(x-13,y+44);g.lineTo(x-17,y+12);g.moveTo(x+13,y+44);g.lineTo(x+17,y+12);g.stroke()}
      disc(g,x,y+25,9.5,s);g.fillStyle=HAIRC[R()*3|0];g.beginPath();g.arc(x,y+23,10,Math.PI,0);g.fill();if(R()<.16){dhaka(g,x-9,y+8,18,9,['#f3e9dc','#c8102e','#123a8f'],1.6)}g.fillStyle='rgba(0,0,0,.18)';g.fillRect(x+7,y+42,7,38)}
    const ct=tex(cv,1),mat=new THREE.MeshLambertMaterial({map:ct,alphaTest:.5,side:THREE.DoubleSide}),U=this.uni;
    mat.onBeforeCompile=s=>{s.uniforms.uT=U.t;s.uniforms.uE=U.ex;s.vertexShader='attribute float ph;uniform float uT,uE;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n float j=max(0.,sin(uT*(5.+fract(ph*7.)*3.)+ph*40.));transformed.y+=j*uE*.42;')};
    const near=new THREE.Group();this.near=near;G.add(near);
    const make=(parent,len,rows,place,rise=.58,dep=.92)=>{const P=[],Uv=[],Ph=[],N=[],L=[];
      for(let r=0;r<rows;r++){const y=1.15+r*rise,z=-r*dep;L.push([box,{p:[0,(y)/2,z-.1],s:[len,y,dep]},r%2?'#8d949b':'#7b8289']);const n=Math.round(len/2.3);for(let i=0;i<n;i++){if(R()<.025)continue;const x0=-len/2+i*len/n,x1=x0+len/n,u0=(R()*30|0)/30,u1=u0+4/30,v=R()*4|0,ph=R();[[x0,0],[x1,0],[x1,1],[x0,0],[x1,1],[x0,1]].forEach(([x,t])=>{P.push(x,y+t*1.32,z);Uv.push(x===x0?u0:u1,1-(v+1-t)/4+(t?-.004:.004));Ph.push(ph);N.push(0,.75,.66)})}}
      const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(Uv,2));q.setAttribute('ph',new THREE.Float32BufferAttribute(Ph,1));
      const H=1.15+rows*rise,D=rows*dep;L.push([box,{p:[0,.6,.62],s:[len,1.2,.12]},kit.c1]);
      const grp=new THREE.Group();grp.add(new THREE.Mesh(q,mat),new THREE.Mesh(bake(L),new THREE.MeshLambertMaterial({vertexColors:true})));grp.position.set(...place.p);grp.rotation.y=place.r;parent.add(grp);return{grp,H,D}};
    const far=make(G,112,15,{p:[0,0,-HZ-9],r:0});make(G,58,12,{p:[-HX-14,0,0],r:Math.PI/2});make(G,58,12,{p:[HX+14,0,0],r:-Math.PI/2});make(near,112,15,{p:[0,0,HZ+9],r:Math.PI});
    // roofs with a pagoda-like upturned edge
    const roofs=(parent,z,s)=>{const L=[];const y=far.H+4.6;L.push([box,{p:[0,y,z],s:[92,.4,11],r:[s*.1,0,0]},kit.c1]);L.push([box,{p:[0,y+(s>0?-.55:-.55)+.0,z+s*5.6],s:[92,.8,.35]},kit.c3]);for(let i=-4;i<=4;i++)L.push([cyl,{p:[i*11,y/2+1,z-s*4.4],s:[.22,y+2,.22]},'#e6e9eb']);const m=new THREE.Mesh(bake(L),new THREE.MeshLambertMaterial({vertexColors:true}));parent.add(m)};
    roofs(G,-HZ-9-far.D+1.4,1);roofs(near,HZ+9+far.D-1.4,-1);
    // advertising boards
    const ads=[['BHAKUNDO NEPAL','#d3122f','#fff'],['ताजा मोमो','#ffffff','#d3122f'],[c.name.toUpperCase()+' '+c.np,kit.c1,lum(kit.c1)>.55?'#12181d':'#fff'],['हिमाली चिया','#0c5a37','#ffe45c'],['नमस्ते','#123a8f','#fff'],['ढाका टोपी पसल','#f6b60a','#5b1010']];
    const av=mk(2048,64),ag=av.getContext('2d');ads.forEach(([t,b,f],i)=>{const w=2048/ads.length;ag.fillStyle=b;ag.fillRect(i*w,0,w,64);label(ag,t,i*w+w/2,36,44,f,null,w-40);if(i%2)dhaka(ag,i*w,0,14,64,['#f3e9dc','#c8102e','#123a8f','#f2a20b'],2)});const at=tex(av,1);
    for(const[len,x,z,r]of[[100,0,-HZ-4.4,0],[44,-HX-7,0,Math.PI/2],[44,HX+7,0,-Math.PI/2]]){const q=new THREE.PlaneGeometry(len,1);const uv=q.attributes.uv;for(let i=0;i<4;i++)uv.setX(i,uv.getX(i)*len/44);const m=add(q,new THREE.MeshBasicMaterial({map:at,color:c.sky==='night'?'#ffffff':'#e8e8e8',side:THREE.DoubleSide}));m.position.set(x,.5,z);m.rotation.y=r}
    // prayer flags strung over both ends and the far side
    {const P=[],C=[],cs=['#2272c9','#f7f7f2','#d3122f','#1d8a4a','#f6b60a'].map(h=>new THREE.Color(h).convertSRGBToLinear());const line=(a,b,sag,n)=>{for(let i=0;i<n;i++){const t0=i/n,t1=(i+.8)/n,p=t=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)-sag*4*t*(1-t),lerp(a[2],b[2],t)],q=p(t0),w=p(t1),h=.85,cc=cs[i%5];[[q,0],[w,0],[w,h],[q,0],[w,h],[q,h]].forEach(([v,d])=>{P.push(v[0],v[1]-d,v[2]);C.push(cc.r,cc.g,cc.b)})}};
      const T=[[-HX-9,19,-HZ-10],[HX+9,19,-HZ-10]];line(T[0],[0,16.6,-HZ-13],3.4,54);line([0,16.6,-HZ-13],T[1],3.4,54);line(T[0],[-HX-15,13,20],4,60);line(T[1],[HX+15,13,20],4,60);
      const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));q.setAttribute('color',new THREE.Float32BufferAttribute(C,3));const m=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,color:c.sky==='night'?'#b9c4dd':'#ffffff'});m.onBeforeCompile=s=>{s.uniforms.uT=U.t;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.z+=sin(uT*3.+position.x*.9)*.22;')};G.add(new THREE.Mesh(q,m))}
    // big national flags in the crowd
    {const ft=tex(nepalFlag()),q=new THREE.PlaneGeometry(2.5,3.05,8,1).translate(1.25,1.5,0),m=new THREE.MeshLambertMaterial({map:ft,alphaTest:.4,side:THREE.DoubleSide});m.onBeforeCompile=s=>{s.uniforms.uT=U.t;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.z+=sin(uT*4.-position.x*2.6+instanceMatrix[3][0])*.24*position.x/2.;transformed.xy+=vec2(sin(uT*2.+instanceMatrix[3][0])*.3*position.y/2.);')};
      const I=new THREE.InstancedMesh(q,m,15),M=new THREE.Matrix4();for(let i=0;i<15;i++){const r=3+(R()*8|0);M.makeTranslation(-50+i*7+R()*3,2.6+r*.58,-HZ-9-r*.92+.2);I.setMatrixAt(i,M)}I.frustumCulled=false;G.add(I)}
    // floodlights
    {const L=[],E=[];for(const x of[-1,1])for(const z of[-1,1]){if(z>0)continue;const p=[x*(HX+9),0,z*(HZ+10)];L.push([cyl,{p:[p[0],13,p[2]],s:[.4,26,.4]},'#c9d0d5']);E.push([box,{p:[p[0],27,p[2]],s:[6,3.6,.6],r:[z*-.25,x*z*.6,0]},'#ffffff'])}G.add(new THREE.Mesh(bake(L),new THREE.MeshLambertMaterial({vertexColors:true})));G.add(new THREE.Mesh(bake(E),new THREE.MeshBasicMaterial({color:c.sky==='night'?'#ffffff':'#e9eef2'})));
      if(c.sky==='night'){const gv=mk(128,128),q=gv.getContext('2d'),gr=q.createRadialGradient(64,64,4,64,64,64);gr.addColorStop(0,'rgba(255,255,255,.95)');gr.addColorStop(.25,'rgba(210,228,255,.4)');gr.addColorStop(1,'rgba(180,210,255,0)');q.fillStyle=gr;q.fillRect(0,0,128,128);const gt=tex(gv);for(const x of[-1,1]){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:gt,blending:THREE.AdditiveBlending,depthWrite:false}));s.position.set(x*(HX+9),27,-HZ-9);s.scale.setScalar(26);G.add(s)}}}
    // corner flags and benches
    {const L=[];for(const x of[-1,1])for(const z of[-1,1]){L.push([cyl,{p:[x*HX,.75,z*HZ],s:[.025,1.5,.025]},'#fff']);L.push([box,{p:[x*HX-x*.22,1.32,z*HZ],s:[.42,.3,.03]},kit.c1])}G.add(new THREE.Mesh(bake(L),new THREE.MeshLambertMaterial({vertexColors:true})))}
  }
  update(dt,fx,fz){
    if(!this.g)return;this.time+=dt;this.uni.t.value=this.time;this.uni.ex.value+=(this.ex-this.uni.ex.value)*Math.min(1,dt*2);
    const d=this.sky.dir,l=95/Math.hypot(...d);if(this.sd!==d){this.sd=d;const D=new THREE.Vector3(...d).normalize();this.sr=new THREE.Vector3(0,1,0).cross(D).normalize();this.su=D.clone().cross(this.sr)}
    // move the shadow box in whole shadow pixels, along its own axes, so shadow edges do not crawl
    const n=this.sun.shadow.mapSize.x,A=this.sr,B=this.su,a=fx*A.x+fz*A.z,b=fx*B.x+fz*B.z,da=Math.round(a/(68/n))*(68/n)-a,db=Math.round(b/(60/n))*(60/n)-b,x=fx+A.x*da+B.x*db,y=A.y*da+B.y*db,z=fz+A.z*da+B.z*db;this.sun.target.position.set(x,y,z);this.sun.position.set(x+d[0]*l,y+d[1]*l,z+d[2]*l);
    for(const n of this.nets)if(n.a>.01){n.t+=dt;const w=n.a*Math.exp(-n.t*2.6)*Math.cos(n.t*9),p=n.mesh.geometry.attributes.position;for(let i=0;i<p.count;i++){const y=n.base[i*3+1],z=n.base[i*3+2],k=Math.exp(-((y-n.y)**2+(z-n.z)**2)/1.6);p.setX(i,n.base[i*3]+n.s*w*k*(Math.abs(n.base[i*3])>HX+.4?1:0))}p.needsUpdate=true;if(n.t>2)n.a=0}
  }
}
/* the 32 panels of a real football: whichever face plane a direction meets first */
const PANELS=(()=>{const f=(1+Math.sqrt(5))/2,V=[],n=q=>{const l=Math.hypot(...q);return q.map(x=>x/l)};for(const a of[-1,1])for(const b of[-f,f])V.push([0,a,b],[a,b,0],[b,0,a]);const P=V.map((q,i)=>[...n(q),1/2.32744,i%2]);
  const E=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])<2.1;for(let a=0;a<12;a++)for(let b=a+1;b<12;b++)for(let c=b+1;c<12;c++)if(E(V[a],V[b])&&E(V[b],V[c])&&E(V[a],V[c]))P.push([...n([0,1,2].map(k=>V[a][k]+V[b][k]+V[c][k])),1/2.26728,2]);return P})();
function panelAt(x,y,z){let m=0,s=0,w=2;for(const p of PANELS){const k=(x*p[0]+y*p[1]+z*p[2])*p[3];if(k>m){s=m;m=k;w=p[4]}else if(k>s)s=k}const e=clamp((m-s)/.009,0,1),c=w===0?[26,30,34]:w===1?[196,20,48]:[250,250,246],q=w===2?.62+.38*e:1;return[c[0]*q,c[1]*q,c[2]*q,e]}
function makeBall(){
  const c=mk(768,384),g=c.getContext('2d'),im=g.getImageData(0,0,768,384);
  for(let y=0;y<384;y++)for(let x=0;x<768;x++){const t=(y+.5)/384*Math.PI,p=x/768*6.2832,o=(y*768+x)*4,q=panelAt(Math.sin(t)*Math.cos(p),Math.cos(t),Math.sin(t)*Math.sin(p));im.data[o]=q[0];im.data[o+1]=q[1];im.data[o+2]=q[2];im.data[o+3]=255}
  g.putImageData(im,0,0);const m=new THREE.Mesh(new THREE.SphereGeometry(.15,28,20),new THREE.MeshStandardMaterial({map:tex(c),roughness:.45}));m.castShadow=true;return m;
}
