/* Look and light: eroded mountains, scattering sky, ray-marched clouds, water, and the final motion blur and grade.
   Costly parts are baked once (clouds, terrain shape) so a phone only pays for simple lookups while playing. */
const NOISE=`
 float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
 float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
 float vn3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
/* Single scattering: blue (Rayleigh) light builds up with path length, dust (Mie) glows around the sun */
const SCATTER=`
 uniform vec3 uSun,uSunCol,uTop,uLow;uniform float uNight;
 vec3 scatter(vec3 d,float path){
   vec3 bR=vec3(.16,.37,.92),bM=vec3(.11);float mu=dot(d,uSun),g=.76;
   float pR=.75*(1.+mu*mu),pM=1.5*(1.-g*g)/(2.+g*g)*(1.+mu*mu)/pow(max(1.+g*g-2.*g*mu,.02),1.5);
   vec3 ex=exp(-(bR+bM)*path),sunT=exp(-bR*(.18/(max(uSun.y,0.)+.12)));
   return (bR*pR+bM*min(pM,9.)*.55)/(bR+bM)*(1.-ex)*sunT*uSunCol;}
 vec3 sky(vec3 d){float h=max(d.y,0.),path=.42/(h+.13);vec3 c=scatter(d,path)*1.02;
   vec3 pal=mix(uLow,uTop,pow(clamp(h*1.35,0.,1.),.5));c=mix(c,pal,.42);return mix(c,pal,uNight);}
 vec3 haze(vec3 col,vec3 d,float dist){float t=dist*.00052;vec3 ex=exp(-vec3(.55,.8,1.25)*t);vec3 dd=normalize(vec3(d.x,max(d.y,.02),d.z));return col*ex+sky(dd)*(1.-ex);}
`;
const srgb=h=>new THREE.Color(h).convertSRGBToLinear();
const FX={
  t:{value:0},clouds:null,cache:{},
  sun(k){return new THREE.Vector3(...k.dir).normalize()},
  uni(k,night){return{uSun:{value:this.sun(k)},uSunCol:{value:srgb(k.sun).multiplyScalar(1.15)},uTop:{value:srgb(k.top)},uLow:{value:srgb(k.low)},uNight:{value:night?1:0}}},
  quad(frag,uniforms){const s=new THREE.Scene(),m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:frag,depthTest:false,depthWrite:false}));m.frustumCulled=false;s.add(m);return{s,m}},
  /* Volumetric clouds, marched through a slab of air into a wrap-around map, a strip at a time */
  bakeClouds(r3,id,k,night){
    const key=id;if(this.cache[key]){this.clouds=this.cache[key];return}
    const w=1536,h=384,rt=new THREE.WebGLRenderTarget(w,h,{depthBuffer:false,stencilBuffer:false});rt.texture.wrapS=THREE.RepeatWrapping;rt.texture.generateMipmaps=false;rt.texture.minFilter=THREE.LinearFilter;
    const cover={day:.5,dawn:.47,gold:.48,night:.54}[club(id).sky],seed=rng(id+'c')()*50;
    const q=this.quad(`precision highp float;varying vec2 vUv;uniform vec3 uS,uC,uA;uniform float uCov,uSeed;${NOISE}
     float dens(vec3 p){float y=(p.y-1.4)/1.5;if(y<0.||y>1.)return 0.;vec3 q=p*.62+uSeed;float b=vn3(q*.55)*.6+vn3(q*1.25)*.28+vn3(q*2.7)*.14;float shape=smoothstep(0.,.18,y)*smoothstep(1.,.35,y);float d=b-(uCov+.1*(1.-shape));if(d<=0.)return 0.;d-=(vn3(q*6.3)*.6+vn3(q*13.)*.4)*.085;return clamp(d*shape*7.,0.,1.);}
     void main(){float a=(vUv.x-.5)*6.28318,e=pow(vUv.y,1.6)*1.5;vec3 d=vec3(sin(a)*cos(e),sin(e),-cos(a)*cos(e));
      float t0=1.4/max(d.y,.035),t1=min(2.9/max(d.y,.035),t0+16.),st=(t1-t0)/36.;float T=1.;vec3 L=vec3(0);float t=t0+st*h2(gl_FragCoord.xy);float mu=dot(d,uS),ph=.55+.9*pow(max(mu,0.),6.);
      for(int i=0;i<36;i++){vec3 p=d*t;float n=dens(p);if(n>.01){float s=0.;for(int j=1;j<6;j++)s+=dens(p+uS*float(j)*.17)*.17;float beer=exp(-s*4.2),pw=1.-exp(-n*3.);float hh=clamp((p.y-1.4)/1.5,0.,1.);vec3 li=uC*(beer*ph*(.55+.45*pw)*1.35)+uA*(.42+.45*hh);float dt=exp(-n*st*3.4);L+=T*(1.-dt)*li;T*=dt;if(T<.02)break;}t+=st;}
      float fade=smoothstep(.03,.14,d.y);gl_FragColor=vec4(L*fade,(1.-T)*fade);}`,
     {uS:{value:this.sun(k)},uC:{value:srgb(k.sun).multiplyScalar(night?.16:1)},uA:{value:srgb(k.mid).multiplyScalar(night?.5:.8)},uCov:{value:cover},uSeed:{value:seed}});
    const cm=new THREE.OrthographicCamera(-1,1,1,-1,0,1);this.clouds=this.cache[key]=rt;let i=0;const N=16;clearTimeout(this.tm);
    const strip=()=>{const old=r3.getRenderTarget(),ac=r3.autoClear;r3.autoClear=false;rt.scissorTest=true;rt.scissor.set(i*w/N,0,w/N,h);rt.viewport.set(0,0,w,h);r3.setRenderTarget(rt);r3.render(q.s,cm);r3.setRenderTarget(old);r3.autoClear=ac;if(++i<N)setTimeout(strip,14);else q.m.material.dispose()};strip()},
  skyDome(k,night){
    const m=new THREE.ShaderMaterial({uniforms:{...this.uni(k,night),uCl:{value:this.clouds.texture},uT:this.t},side:THREE.BackSide,depthWrite:false,vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
     fragmentShader:`varying vec3 vD;uniform sampler2D uCl;uniform float uT;${SCATTER}
      void main(){vec3 d=normalize(vD);vec3 c=sky(d);float mu=dot(d,uSun);c+=uSunCol*(smoothstep(.9994,.9998,mu)*3.+pow(max(mu,0.),260.)*.5)*(1.-uNight*.4);
       float e=asin(clamp(d.y,0.,1.));vec2 uv=vec2(atan(d.x,-d.z)/6.28318+.5+uT*.00045,pow(e/1.5,.625));vec4 cl=texture2D(uCl,uv);c=c*(1.-cl.a)+cl.rgb;gl_FragColor=vec4(c,1.);
       #include <encodings_fragment>
      }`});return new THREE.Mesh(new THREE.SphereGeometry(900,40,24),m)},
  /* Mountains: noise whose slopes damp later octaves, the way water carves ridges and gullies */
  terrain(id,k,night){
    const R=rng(id+'hill'),P=new Float32Array(65536);for(let i=0;i<65536;i++)P[i]=R();
    const nd=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*f*(f*(f*6-15)+10),v=g*g*g*(g*(g*6-15)+10),du=30*f*f*(f*(f-2)+1),dv=30*g*g*(g*(g-2)+1),a=P[(i&255)<<8|j&255],b=P[(i+1&255)<<8|j&255],c=P[(i&255)<<8|j+1&255],e=P[(i+1&255)<<8|j+1&255];return[a+(b-a)*u+(c-a)*v+(a-b-c+e)*u*v,du*((b-a)+(a-b-c+e)*v),dv*((c-a)+(a-b-c+e)*u)]};
    const ero=(x,y,o,ridge)=>{let a=0,b=1,dx=0,dy=0;for(let i=0;i<o;i++){const n=nd(x,y);let v=n[0],sx=n[1],sy=n[2];if(ridge){const s=v>.5?-1:1;v=1-Math.abs(v*2-1);sx*=2*s;sy*=2*s}dx+=sx*.7;dy+=sy*.7;a+=b*v/(1+dx*dx+dy*dy);b*=.5;const X=x*1.6-y*1.2,Y=x*1.2+y*1.6;x=X;y=Y}return a};
    const flat=id==='madhesh'||id==='lumbini',W=Math.PI*2,peaks={gandaki:[[.2,235,.13,1],[W-.34,165,.17],[.62,160,.2]],koshi:[[.06,240,.2],[.36,195,.15],[W-.3,190,.16]],bagmati:[[W-.24,185,.17],[.34,170,.18]],madhesh:[[.2,130,.18]],lumbini:[[W-.2,140,.18],[.3,130,.17]],karnali:[[.12,195,.18],[W-.36,180,.18]],sudurpashchim:[[W-.17,205,.13],[W-.02,185,.11],[.45,165,.18]]}[id];
    const na=520,nr=74,pos=new Float32Array((na+1)*(nr+1)*3),ix=[];
    for(let j=0;j<=nr;j++){const q=j/nr,rad=235+q*560;for(let i=0;i<=na;i++){const a=i/na*W,sx=Math.sin(a),cz=-Math.cos(a),x=sx*rad,z=cz*rad;
      const hill=sm(260,350,rad)*(1-sm(430,560,rad)*.4),high=sm(400,590,rad)*(1-sm(690,800,rad)*.75);
      let h=hill*(flat?20:44)*ero(x*.0085+9,z*.0085,6)+high*(flat?62:104)*ero(x*.0062+3,z*.0062,7,1);
      for(const[pa,ph,pw,twin]of peaks){let d=Math.abs(((a-pa+W*1.5)%W)-W/2);const dr=(rad-600)/170;let e=Math.hypot(d/pw,dr);if(twin)e=Math.min(e,Math.hypot((d-.0)/pw,dr)+.0,Math.hypot((((a-pa-.075+W*1.5)%W)-W/2)/(pw*.75),dr)+.07);if(e<1){const c=Math.pow(1-e,1.15);h=Math.max(h,h*.35+ph*c*(.72+.42*ero(x*.011,z*.011,7,1)))}}
      const o=(j*(na+1)+i)*3;pos[o]=x;pos[o+1]=j?h-1:-6;pos[o+2]=z}}
    for(let j=0;j<nr;j++)for(let i=0;i<na;i++){const a=j*(na+1)+i,b=a+na+1;ix.push(a,a+1,b,a+1,b+1,b)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();const nn=g.attributes.normal;for(let i=0;i<nn.count;i++)if(nn.getY(i)<0)nn.setXYZ(i,-nn.getX(i),-nn.getY(i),-nn.getZ(i));for(let j=0;j<=nr;j++){const a=j*(na+1),b=a+na;nn.setXYZ(b,nn.getX(a),nn.getY(a),nn.getZ(a))}
    const m=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{...this.uni(k,night),uSnow:{value:flat?88:92},uHill:{value:srgb(k.hill)}},
     vertexShader:'varying vec3 vP,vN;void main(){vP=position;vN=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
     fragmentShader:`precision highp float;varying vec3 vP,vN;uniform float uSnow;uniform vec3 uHill;${NOISE}${SCATTER}
      float er(vec2 p){float a=0.,b=.5;for(int i=0;i<5;i++){float n=1.-abs(vn(p)*2.-1.);a+=b*n*n;b*=.52;p=mat2(1.6,1.2,-1.2,1.6)*p;}return a;}
      void main(){vec3 N=normalize(vN);vec2 q=vP.xz*.045+vec2(vP.y*.02,0.);float e=.35,h0=er(q),hx=er(q+vec2(.06,0.)),hz=er(q+vec2(0.,.06));float amt=smoothstep(15.,70.,vP.y)*1.5+.5;N=normalize(N-vec3(hx-h0,0.,hz-h0)*amt*2.6);
       float slope=1.-N.y,y=vP.y+(h0-.5)*26.;
       vec3 rock=mix(vec3(.105,.095,.09),vec3(.27,.24,.22),h0)*(.85+.3*vn(vec2(vP.y*.5,h0*4.)));vec3 wood=uHill*mix(.45,1.15,vn(vP.xz*.35)*.6+vn(vP.xz*1.3)*.4);
       vec3 c=mix(wood,rock,smoothstep(uSnow*.35,uSnow*.62,y+slope*18.));float s=smoothstep(uSnow*.78,uSnow*1.06,y)*smoothstep(.82,.42,slope);c=mix(c,vec3(.86,.9,.96),s);
       float l=max(dot(N,uSun),0.);vec3 li=uSunCol*l*1.25*(1.-uNight*.72)+mix(uLow,uTop,.45)*(.34+.22*N.y)*(1.+uNight*1.4);c*=li;c+=vec3(.05,.08,.13)*s*(1.-l)*(1.-uNight);
       vec3 v=vP-cameraPosition;float dist=length(v);c=haze(c,v/dist,dist*1.1);gl_FragColor=vec4(c,1.);
       #include <encodings_fragment>
      }`});return new THREE.Mesh(g,m)},
  /* Lake or river behind the ground: summed waves, sky reflection by angle, sun glitter */
  water(k,night,lake){
    const g=new THREE.CircleGeometry(1,64).rotateX(-Math.PI/2);const m=new THREE.ShaderMaterial({uniforms:{...this.uni(k,night),uT:this.t},vertexShader:'varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
     fragmentShader:`precision highp float;varying vec3 vP;uniform float uT;${NOISE}${SCATTER}
      vec2 wv(vec2 p,vec2 d,float f,float s,float a){return d*cos(dot(p,d)*f+uT*s)*a*f;}
      void main(){vec3 v=vP-cameraPosition;float dist=length(v);v/=dist;vec2 p=vP.xz+vn(vP.xz*.07+uT*.05)*4.;vec2 g=wv(p,vec2(.8,.6),.35,1.1,.10)+wv(p,vec2(-.5,.87),.62,1.5,.055)+wv(p,vec2(.2,-.98),1.1,2.1,.03)+wv(p,vec2(-.94,.34),2.1,2.9,.013);g+=(vec2(vn(p*1.7+uT*.7),vn(p*1.7-uT*.6+9.))-.5)*.16;g*=1./(1.+dist*.004);
       vec3 N=normalize(vec3(-g.x,1.,-g.y));float f=.03+.97*pow(1.-max(dot(N,-v),0.),5.);vec3 r=reflect(v,N);r.y=abs(r.y);vec3 c=mix(vec3(.012,.07,.085),vec3(.03,.16,.16),vn(p*.05))*(1.-uNight*.7);c=mix(c,sky(normalize(r)),clamp(f*1.1,0.,1.));c+=uSunCol*pow(max(dot(r,uSun),0.),180.)*2.2*(1.-uNight*.5);c=haze(c,v,dist*.7);gl_FragColor=vec4(c,1.);
       #include <encodings_fragment>
      }`});const w=new THREE.Mesh(g,m);w.scale.set(lake?210:330,1,lake?92:22);w.position.set(lake?25:0,.04,lake?-215:-150);w.rotation.y=lake?0:.08;return w},

  /* ---- final picture: camera motion blur and colour grade in one pass ---- */
  on:false,
  size(r3,w,h){if(!this.on)return;const pr=r3.getPixelRatio(),W=Math.round(w*pr),H=Math.round(h*pr);if(this.rt&&this.rt.width===W&&this.rt.height===H)return;this.rt?.dispose();const o={encoding:THREE.sRGBEncoding,stencilBuffer:true,generateMipmaps:false,minFilter:THREE.LinearFilter};this.rt=r3.capabilities.isWebGL2?new THREE.WebGLMultisampleRenderTarget(W,H,o):new THREE.WebGLRenderTarget(W,H,o);this.rt.texture.encoding=THREE.sRGBEncoding;if(this.rt.samples)this.rt.samples=Math.min(pr>=1.5?2:4,r3.capabilities.maxSamples||4)},
  GR:{day:{lift:[-.004,.0,.012],gain:[1.03,1.01,.97],sat:1.1,con:1.1},dawn:{lift:[.012,.0,.02],gain:[1.05,1,.97],sat:1.08,con:1.09},gold:{lift:[.01,.0,.018],gain:[1.06,1.0,.92],sat:1.1,con:1.1},night:{lift:[-.004,.004,.022],gain:[1.0,1.02,1.05],sat:1.06,con:1.13}},
  post(r3,scene,cam,sky,dt,cut){
    if(!this.on||!this.rt){r3.render(scene,cam);return}
    if(!this.pq){this.pq=this.quad(`precision highp float;varying vec2 vUv;uniform sampler2D tx;uniform mat4 uInv,uPrev;uniform vec3 uEye,uLift,uGain;uniform float uAmt,uSat,uCon,uT;
      vec2 vel(vec2 uv){vec4 a=uInv*vec4(uv*2.-1.,1.,1.);vec3 d=normalize(a.xyz/a.w-uEye);float t=d.y<-.02?min(uEye.y/-d.y,260.):260.;vec4 p=uPrev*vec4(uEye+d*t,1.);return uv-(p.xy/p.w*.5+.5);}
      void main(){vec2 v=vel(vUv)*uAmt;float l=length(v);v*=min(1.,.022/max(l,1e-5));vec3 c;if(l<.0007)c=texture2D(tx,vUv).rgb;else{c=vec3(0);for(int i=0;i<6;i++)c+=texture2D(tx,vUv+v*(float(i)/5.-.5)).rgb;c/=6.;}
       c=c*uGain+uLift*(1.-c);float g=dot(c,vec3(.3,.59,.11));c=mix(vec3(g),c,uSat);c=clamp(c,0.,1.2);c=mix(c,c*c*(3.-2.*min(c,1.)),(uCon-1.)*3.2);
       vec2 q=vUv-.5;c*=1.-dot(q,q)*.38;c+=(fract(sin(dot(gl_FragCoord.xy+uT,vec2(12.9898,78.233)))*43758.5453)-.5)*.012;gl_FragColor=vec4(c,1.);}`,
      {tx:{value:null},uInv:{value:new THREE.Matrix4()},uPrev:{value:new THREE.Matrix4()},uEye:{value:new THREE.Vector3()},uLift:{value:new THREE.Vector3()},uGain:{value:new THREE.Vector3()},uAmt:{value:0},uSat:{value:1},uCon:{value:1},uT:{value:0}});this.oc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);this.vp=new THREE.Matrix4()}
    const u=this.pq.m.material.uniforms,G=this.GR[sky]||this.GR.day;r3.setRenderTarget(this.rt);r3.clear();r3.render(scene,cam);r3.setRenderTarget(null);
    const vp=(this.vq??=new THREE.Matrix4()).multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);u.tx.value=this.rt.texture;u.uInv.value.copy(vp).invert();u.uPrev.value.copy(this.vp);u.uEye.value.setFromMatrixPosition(cam.matrixWorld);const jump=this.eye?this.eye.distanceTo(u.uEye.value):99;(this.eye??=new THREE.Vector3()).copy(u.uEye.value);
    u.uAmt.value=cut||this.calm||jump>2.5?0:clamp(.5*(1/60)/Math.max(dt,.008),.1,.7);u.uLift.value.set(...G.lift);u.uGain.value.set(...G.gain);u.uSat.value=G.sat;u.uCon.value=G.con;u.uT.value=(u.uT.value+1)%97;r3.render(this.pq.s,this.oc);this.vp.copy(vp)},
};
