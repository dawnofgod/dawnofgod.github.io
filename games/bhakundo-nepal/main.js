/* Renderer, cameras, touch input and the match loop */
const $=q=>document.querySelector(q),app=$('#app');
let W=800,H=390,rotated=false;
const game={mode:'menu',match:null,men:[],paused:false,time:0,cam:{x:0,y:12,z:40,lx:0,ly:0,lz:0,f:28}};

/* The game is always landscape. A phone held upright gets the whole stage turned on its side. */
function layout(){
  const w=innerWidth,h=innerHeight,touch=matchMedia('(pointer:coarse)').matches;rotated=h>w&&touch;let x=0,y=0;
  if(rotated){W=h;H=w}else if(h>w*.72){W=w;H=Math.round(w*.6);y=Math.round((h-H)/2)}else{W=w;H=h}
  app.style.width=W+'px';app.style.height=H+'px';app.style.transform=rotated?`translate(${w}px,0) rotate(90deg)`:`translate(${x}px,${y}px)`;app.style.fontSize=Math.max(9.5,Math.min(H/390,W/760)*16)+'px';game.oy=y;
  if(R3){R3.setSize(W,H,false);FX.size(R3,W,H);cam.aspect=W/H;cam.updateProjectionMatrix()}
}
const local=e=>rotated?[e.clientY,innerWidth-e.clientX]:[e.clientX,e.clientY-(game.oy||0)];

let R3,scene,cam,world,ballM,blobs,marker,aim,tgt,ghost,chev,cross,tier=2;
function initGL(){
  // five shadow samples instead of seventeen: same look at this distance, far less work for each pixel
  {const c=THREE.ShaderChunk,k='shadowmap_pars_fragment',t=c[k],i=t.indexOf('shadow = ('),j=t.indexOf(') * ( 1.0 / 17.0 );',i);if(i>0&&j>0)c[k]=t.slice(0,i)+'shadow = ( texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) + texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0*.4 ), shadowCoord.z ) + texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1*.4, dy0 ), shadowCoord.z ) + texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1*.4 ), shadowCoord.z ) + texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0*.4, dy1 ), shadowCoord.z ) ) * .2;'+t.slice(j+') * ( 1.0 / 17.0 );'.length)}
  R3=new THREE.WebGLRenderer({canvas:$('#gl'),antialias:false,alpha:true,powerPreference:'high-performance'});R3.outputEncoding=THREE.sRGBEncoding;R3.shadowMap.enabled=true;R3.shadowMap.type=THREE.PCFShadowMap;R3.setClearColor(0,0);
  ENV.r3=R3;ENV.aniso=Math.min(8,R3.capabilities.getMaxAnisotropy());scene=new THREE.Scene();cam=new THREE.PerspectiveCamera(28,2,.3,1800);world=new World(scene);ballM=makeBall();scene.add(ballM);ballM.visible=false;
  R3.domElement.addEventListener('webglcontextlost',()=>{if(game.mode==='match')pauseGame()});R3.domElement.addEventListener('webglcontextrestored',()=>{world.redraw();setRes(res);game.snap=true});
  const c=mk(64,64),g=c.getContext('2d'),q=g.createRadialGradient(32,32,2,32,32,32);q.addColorStop(0,'rgba(0,0,0,.5)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,64,64);
  blobs=new THREE.InstancedMesh(new THREE.PlaneGeometry(1.25,1.25).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}),24);blobs.frustumCulled=false;blobs.renderOrder=1;scene.add(blobs);
  const mg=new THREE.RingGeometry(.52,.66,28).rotateX(-Math.PI/2);marker=new THREE.Mesh(mg,new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.95,depthWrite:false}));marker.visible=false;scene.add(marker);
  ghost=new THREE.InstancedMesh(new THREE.SphereGeometry(.14,10,8),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.2,depthWrite:false}),5);ghost.frustumCulled=false;ghost.visible=false;scene.add(ghost); // ball motion blur
  // pass pointer: a tapering arrow on the grass and a ring where the ball will arrive
  {const c=mk(64,256),g=c.getContext('2d');for(let y=0;y<256;y+=32){const a=.35+.65*(1-y/256);poly(g,[[4,y+22],[32,y+2],[60,y+22],[60,y+32],[32,y+13],[4,y+32]],`rgba(255,255,255,${a})`)}const t=new THREE.CanvasTexture(c);t.wrapT=THREE.RepeatWrapping;aim=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(Math.PI/2).translate(0,0,.5),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,side:THREE.DoubleSide,opacity:.9}));aim.visible=false;aim.renderOrder=2;aim.frustumCulled=false;scene.add(aim);
   tgt=new THREE.Mesh(new THREE.RingGeometry(.62,.84,32).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#ffe14a',transparent:true,depthWrite:false,side:THREE.DoubleSide}));tgt.visible=false;tgt.renderOrder=2;scene.add(tgt)}
  // running direction, and the spot where a high ball or a shot will arrive
  {const flat=(pts,c)=>{const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(...p))),m=new THREE.Mesh(new THREE.ShapeGeometry(s).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.95,depthWrite:false,side:THREE.DoubleSide}));m.visible=false;m.renderOrder=2;scene.add(m);return m};
   chev=flat([[-.62,-.38],[0,.5],[.62,-.38],[.62,.02],[0,.9],[-.62,.02]],'#ffffff');const X=[[.18,0],[.75,.57],[.57,.75],[0,.18]],pts=[];for(let i=0;i<4;i++){const a=i*Math.PI/2,c=Math.cos(a),s=Math.sin(a);X.slice(0,3).forEach(([x,y])=>pts.push([x*c-y*s,x*s+y*c]))}cross=flat(pts,'#ffe14a')}
  res=S.quality==='auto'?Math.min(1,(S.res||1)*1.12):1;setTier(S.quality==='low'?0:S.quality==='auto'?S.tier??2:2);
}
/* tier 2: everything, 1: smaller shadows, 0: no shadows or picture effects. Sharpness (res) moves separately and costs no rebuild. */
let res=1,topRes=1;
function setRes(k){res=k;const d=window.devicePixelRatio||1,cap=Math.sqrt((tier===2?1.7e6:1.2e6)/Math.max(1,W*H||4e5));R3.setPixelRatio(Math.max(.6,Math.min(d,2,cap)*k));layout()}
function setTier(t){const re=(t>0)!==(tier>0)||!game.lit;tier=t;game.lit=1;FX.on=t>0;world.shadows(t>0,t===2?2048:1024);blobs.visible=t===0;if(re)scene.traverse(o=>{if(o.material)o.material.needsUpdate=true});setRes(res)}
/* Aim for a steady 60: after two thirds of a second below it, lower the sharpness a step; only when that is used up, drop effects, and then between plays */
const pace={n:0,sum:0,bad:0,want:null,log:[]};
function perf(ms){
  if(document.hidden)return;pace.log.push(ms);if(pace.log.length>600)pace.log.shift();if(ms>120){pace.n=pace.sum=0;return}if(S.quality!=='auto'||game.mode!=='match'||game.paused)return;
  pace.sum+=ms;if(++pace.n>=40){const a=pace.sum/pace.n;pace.n=pace.sum=0;pace.bad=a>18.8?pace.bad+1:0;if(pace.bad>=(a>26?1:2)){pace.bad=-1;if(res>.62){setRes(Math.max(.6,res*(a>26?.72:.85)));S.res=res;save()}else if(tier>0)pace.want=tier>1&&a<26?1:0}}
  if(pace.want!==null&&game.match&&(game.match.phase!=='play'||game.view==='intro')){const t=pace.want;pace.want=null;S.tier=t;save();setTier(t)}}

/* open the game with ?fps at the end of the address to see frame timing */
const Dbg=/[?&]fps/.test(location.search)&&(()=>{const e=document.createElement('div');e.style.cssText='position:fixed;left:50%;top:4px;transform:translateX(-50%);z-index:99;background:#000c;color:#fff;font:12px monospace;padding:4px 8px;pointer-events:none';document.body.append(e);setInterval(()=>{const a=pace.log.slice(-120).sort((x,y)=>x-y);if(!a.length)return;const m=a.reduce((x,y)=>x+y)/a.length;e.textContent=`${(1000/m).toFixed(0)} fps, frame ${m.toFixed(1)} ms, slowest 5% ${a[a.length*.95|0].toFixed(1)} ms, sharpness ${R3.domElement.width}x${R3.domElement.height}, effects ${tier}, redrawn ${world.lost||0}`},500)})();

/* ---- portraits: drawn by the same renderer, copied out ---- */
const _por={};let porScene,porCam,porMan;
function portrait(p,id,kit,keeper,size=200){
  const key=JSON.stringify([p,id,kit,keeper]);if(_por[key])return _por[key];
  if(!porScene){porScene=new THREE.Scene();porScene.add(new THREE.HemisphereLight('#ffffff','#8a5a5a',.72));const a=new THREE.DirectionalLight('#fff4e6',.85);a.position.set(2,3,4);const b=new THREE.DirectionalLight('#bcd0ff',.5);b.position.set(-3,2,-2);porScene.add(a,b);porCam=new THREE.PerspectiveCamera(11.5,1,.1,20)}
  if(porMan)porMan.set({p,id,kit,keeper,size:1024});else{porMan=new Footballer({p,id,kit,keeper,size:1024});porScene.add(porMan.group)}
  porMan.pose({x:0,z:0,dir:.32,ph:0,sp:0});porMan.group.updateMatrixWorld(true);const y=1.665*porMan.scale;porCam.position.set(0,y,3);porCam.lookAt(0,y-.015,0);
  const pr=R3.getPixelRatio(),s=H*.9,sh=R3.shadowMap.enabled;R3.shadowMap.enabled=false;R3.setViewport(0,0,s,s);R3.setScissor(0,0,s,s);R3.setScissorTest(true);R3.clear();R3.render(porScene,porCam);
  const c=mk(size,size),d=R3.domElement,cx=c.getContext('2d');cx.imageSmoothingQuality='high';cx.drawImage(d,0,d.height-Math.round(s*pr),Math.round(s*pr),Math.round(s*pr),0,0,size,size);
  R3.setScissorTest(false);R3.setViewport(0,0,W,H);R3.shadowMap.enabled=sh;const u=c.toDataURL();if(!R3.getContext().isContextLost())_por[key]=u;return u}

/* ---- the player who stands in the menus ---- */
let hero=null;const view={x:0,y:1,z:31.6,lx:0,ly:1.2,f:36,spin:.25,tx:0};
function showHero(o){if(!hero){hero=new Footballer(o);scene.add(hero.group)}else hero.set(o);hero.group.visible=true}
const VIEWS={home:{off:.215,d:4.3,y:1.0,ly:1.22,f:34,act:'hips'},clubs:{off:.2,d:5.6,y:1.0,ly:.72,f:34,act:'hips'},kit:{off:-.2,d:5.3,y:1.05,ly:1.02,f:32,act:''},face:{off:-.2,d:2.25,y:1.62,ly:1.6,f:22,act:''},far:{off:0,d:9,y:3,ly:5,f:40,act:'hips'}};
let curView='home',nam=0;
function menuCam(dt){
  const v=VIEWS[curView],k=1-Math.exp(-dt*7),C=game.cam;C.d=lerp(C.d??v.d,v.d,k);C.off=lerp(C.off??v.off,v.off,k);C.hy=lerp(C.hy??v.y,v.y,k);C.hl=lerp(C.hl??v.ly,v.ly,k);C.f=lerp(C.f,v.f,k);
  cam.fov=C.f;cam.setViewOffset(W,H,-C.off*W,0,W,H);const drift=Math.sin(game.time*.18)*.12;cam.position.set(drift,C.hy*(hero&&curView==='face'?hero.scale:1),28+C.d);cam.lookAt(0,C.hl*(hero&&curView==='face'?hero.scale:1),28);cam.updateProjectionMatrix();
  if(hero){nam=Math.max(0,nam-dt);hero.pose({x:0,z:28,dir:view.spin+(curView==='home'||curView==='clubs'?Math.sin(game.time*.5)*.12:0),ph:game.time*2,sp:0,act:nam>0?'namaste':v.act})}
  blobs.count=1;blobs.setMatrixAt(0,new THREE.Matrix4().makeTranslation(0,.02,28));blobs.instanceMatrix.needsUpdate=true;world.near.visible=false;world.update(dt,0,28)}

/* ---- match start ---- */
function pickKits(h,a){ // away side changes only when the shirts would be hard to tell apart; home changes as a last resort
  const gap=(p,q)=>Math.min(dist(p.c1,q.c1),(dist(p.c1,q.c1)+dist(p.shorts,q.shorts)+dist(p.c2,q.c2))/2),H=[kitOf(h,'home'),kitOf(h,'away')],A=[kitOf(a,'home'),kitOf(a,'away')];
  let best=null,bs=-1;for(const[i,j]of[[0,0],[0,1],[1,0],[1,1]]){const g=gap(H[i],A[j]);if(g>=170)return[H[i],A[j]];if(g>bs){bs=g;best=[H[i],A[j]]}}return best}
async function startMatch(o){ // {home,away,user,league}
  game.mode='load';const ks=o.kits||pickKits(o.home,o.away);game.kits=ks;screens.loading(o,ks);await tick();
  if(hero)hero.group.visible=false;clearMen();world.build(o.venue||o.home,ks[1].c1);await tick();
  const m=game.match=new(o.drill?Training:Match)({drill:o.drill,home:o.home,away:o.away,user:o.user,level:o.level??S.level,half:o.half??S.len*30,ko:!!o.cup,ev:onEvent});const saved=o.saved;if(saved)Kept.unpack(m,saved);game.o=saved?{home:o.home,away:o.away,user:o.user,league:o.league,cup:o.cup,stage:o.stage,venue:o.venue}:o;game.over=false;game.gkKits=o.gk||[0,1].map(t=>S.kits[m.ids[t]]?.gk||(t?KEEPER_KIT2:KEEPER_KIT));
  const size=(window.devicePixelRatio||1)>1&&tier>0?768:512;
  if(!o.drill){const y=ks.some(k=>dist(k.c1,'#ffd21f')<150),c=y?'#15181c':'#ffd21f',f=game.refF=new Footballer({p:{...m.all[5].d,name:' ',num:'',hair:'crop',extra:'none'},kit:{pat:'plain',c1:c,c2:c,c3:'#15181c',shorts:'#15181c',socks:'#15181c',collar:'crew',sponsor:''},id:o.home,size:512});scene.add(f.group)}
  for(let i=0;i<22;i++){const p=m.all[i],t=p.t,gk=p.role==='GK',id=m.ids[t];const kit=gk?game.gkKits[t]:ks[t];const f=new Footballer({p:p.d,kit,id,keeper:gk,size,captain:p.i===capOf(id)});f.kit=kit;scene.add(f.group);game.men.push(f);if(i%2){screens.progress((i+1)/22);await tick()}}
  if(game.refF)game.men.push(game.refF);game.refF=null;
  // draw everything once behind the loading card, so nothing has to be prepared during play
  ballM.visible=ghost.visible=true;for(const o of[aim,tgt,marker,chev,cross])o.visible=true;for(const p of m.all)if(p.hx>-.25&&p.role!=='GK'){portrait(p.d,m.ids[p.t],ks[p.t],false,256);await tick()}
  drawPoses(linePose(m),[0,.15,0]);cam.clearViewOffset();cam.position.set(0,12,40);cam.lookAt(0,1,0);cam.updateProjectionMatrix();FX.post(R3,scene,cam,'day',.016);await tick();game.was=null;game.lb=null;game.mode='match';game.paused=false;game.acc=0;game.view=o.drill||saved?'play':'intro';game.vt=0;game.rep=null;game.snap=true;game.cutIn=0;$('#hud').className=o.drill?'train':saved?'':'intro';$('#ui').innerHTML='';$('#hud').hidden=false;
  [0,1].forEach(t=>{$('#c'+t).src=crestURL(m.ids[t]);$('#n'+t).textContent=club(m.ids[t]).code});hud(true);wipe();if(o.drill){Snd.whistle(1);drillBar()}else if(saved){Kept.show();return}else showLineup();
  if(!S.seen&&o.drill){S.seen=1;save();game.paused=true;screens.howto(()=>{game.paused=false})}
}
const tick=()=>new Promise(r=>setTimeout(r,16));
/* ---- before kick-off: line-up, team numbers and the anthem ---- */
const teamNums=id=>{const s=squad(id),av=(k,L)=>Math.round(L.reduce((a,i)=>a+s[i][k],0)/L.length);return{Overall:teamRating(id),Attack:av('sho',[8,9,10]),Midfield:av('pas',[5,6,7]),Defence:av('def',[1,2,3,4])}};
function showLineup(){const m=game.match,[a,b]=m.ids.map(teamNums),T=t=>`<div class="t">${t?'':`<img alt="" src="${crestURL(m.ids[t])}">`}<b>${club(m.ids[t]).name}</b>${t?`<img alt="" src="${crestURL(m.ids[t])}">`:''}<span>${formOf(m.ids[t])}, captain: ${esc(m.teams[t][capOf(m.ids[t])].d.name)}</span></div>`;
  $('#lineup').innerHTML=`<small>${S.sound?'राष्ट्रिय गान, ':''}${Cup.title(game.o)?Cup.title(game.o)+', ':''}${club(game.o.venue||m.ids[0]).ground}</small><button class="btn" id="skipin">Skip</button><div class="lu">${T(0)}<div class="cmp">${Object.keys(a).map(k=>`<div><b class="${a[k]>=b[k]?'w':''}">${a[k]}</b><span>${k}</span><b class="${b[k]>=a[k]?'w':''}">${b[k]}</b></div>`).join('')}</div>${T(1)}</div>`;$('#lineup').className='on';$('#skipin').onclick=endIntro;Snd.anthem()}
function endIntro(){if(game.view!=='intro')return;$('#lineup').className='';$('#lineup').innerHTML='';$('#hud').className='';Snd.anthemOff();game.view='play';game.snap=true;wipe();hud(true);const go=()=>{Snd.whistle(1);{const v=club(game.o.venue||game.match.ids[0]);say(v.ground,v.seat)}};if(!S.seen){S.seen=1;save();game.paused=true;screens.howto(()=>{game.paused=false;go()})}else go()}
const linePose=m=>m.all.map((p,i)=>({x:p.t?1.1+p.i*.82:-1.1-p.i*.82,z:4,y:0,dir:0,ph:game.time*1.5+i,sp:0,act:'',t:0,off:p.off})).concat({x:0,z:4.6,y:0,dir:0,ph:game.time*1.5,sp:0,act:'',t:0,off:!!m.o.drill});
function drillBar(){const T=game.match?.tr;if(!T)return;$('#drillbar').firstChild.textContent=DRILLS[T.kind].n;$('#drillbar').lastChild.textContent=T.kind==='pass'?`${T.n} in a row, best ${T.best}`:T.kind==='shoot'?`${T.n} goals from ${T.tries}`:`${T.n} won from ${T.tries}`}
function clearMen(){for(const f of game.men)f.dispose();game.men=[]}
function endMatch(){game.mode='menu';game.match=null;clearMen();ballM.visible=ghost.visible=false;marker.visible=aim.visible=tgt.visible=chev.visible=cross.visible=false;$('#hud').hidden=true;$('#goal').className='';$('#reptools').className='';$('#hud').className='';$('#lineup').className='';Snd.anthemOff();if(Saver.live)Saver.stop();resetPad();Snd.quiet();if(hero)hero.group.visible=true}
function wipe(){const f=$('#fade');f.className='';void f.offsetWidth;f.className='go'}

/* ---- match events: words, sounds, cuts ---- */
const LINES={shot:['प्रहार!','Shot'],save:['गजबको बचाउ!','What a save'],post:['पोलमा लाग्यो!','Off the woodwork'],corner:['कर्नर किक','Corner'],throw:['थ्रो इन','Throw-in'],goalkick:['गोल किक','Goal kick'],free:['फ्री किक','Free kick'],penalty:['पेनाल्टी!','Penalty']};
let sayT=0;function say(a,b){const s=$('#say');s.firstChild.textContent=a;s.lastChild.textContent=b||'';s.className='on';sayT=2.1}
function onEvent(n,d){
  if(n==='drill'){if(game.match)drillBar();game.snap=true;return}if(n==='good'){Snd.roar();say('क्या बात!','Well done');return}if(n==='miss'){return}
  const m=game.match;if(!m&&n!=='kickoff')return;if(n==='trick'){if(d.p.t===m.user&&!game.rep){skName(TRICKS[d.n]);buzz(10)}return}
  if(n==='kick')Snd.kick(d);else if(n==='touch')Snd.kick(5);else if(n==='tackle'){Snd.kick(14);if(d.t===m.user)buzz(12)}else if(n==='post'){Snd.post();say(...LINES.post);buzz(30)}else if(n==='net'){world.hitNet(d.s,d.y,d.z,d.v)}
  else if(n==='save'){say(LINES.save[0],d.d.name)}else if(n==='shot'){say(LINES.shot[0],d.d.name)}
  else if(n==='foul'){Snd.whistle(1);say(d.red?'रातो कार्ड!':d.card?'पहेँलो कार्ड':'फाउल!',(d.red?'Red card: ':d.card?'Yellow card: ':'Foul by ')+d.p.d.name);if(d.red){const f=game.men[m.all.indexOf(d.p)];setTimeout(()=>f.group&&(f.group.visible=false),900)}game.said=1}
  else if(LINES[n]){if(n==='free'||n==='penalty'){if(n==='penalty')setTimeout(()=>{if(!m.so)say(...LINES.penalty)},900)}else{Snd.whistle(1);say(...LINES[n])}}
  else if(n==='set'){wipe();game.snap=true}
  else if(n==='goal'){Snd.whistle(1);Snd.roar();buzz(120);game.view='goal';game.vt=0;const c=game.kits[d.t],g=$('#goal');g.style.setProperty('--c',c.c1);g.style.setProperty('--t',lum(c.c1)>.55?'#20060b':'#fff');const p=d.p,f=game.men[m.all.indexOf(p)];$('#gface').src=portrait(p.d,m.ids[p.t],f.kit,p.role==='GK',256);g.firstElementChild.innerHTML=`<strong>गोल!</strong><span>${esc(p.d.name)}${d.og?' (own goal)':''}<br>${d.a?'Assist: '+esc(d.a.d.name)+'<br>':''}${d.m}' ${esc(club(m.ids[d.t]).name)}</span>`;g.className='on';$('#hud').className='cut';hud(true)}
  else if(n==='offside'){Snd.whistle(1);say('अफसाइड','Offside: '+d.d.name);game.said=1}
  else if(n==='added'){say('थप समय',`${d} added minute${d>1?'s':''}`)}
  else if(n==='pens'){Snd.whistle(2);say('पेनाल्टी सुटआउट!','Level after 90 minutes: penalties')}
  else if(n==='pen'){if(d.ok)Snd.roar();buzz(d.ok?60:20);const u=m.user;say(d.ok?'गोल!':'गुम्यो!',`Penalties ${m.so.s.join(' - ')}`)}
  else if(n==='half'){Snd.whistle(2);game.paused=true;setTimeout(()=>screens.half(),700)}
  else if(n==='full'){Snd.whistle(3);game.paused=true;setTimeout(()=>screens.fulltime(),1100)}
}
function buzz(n){try{navigator.vibrate&&S.sound&&navigator.vibrate(n)}catch(e){}}

/* ---- match loop ---- */
function drawPoses(ps,b){const M=new THREE.Matrix4();ps.forEach((q,i)=>{const f=game.men[i];if(!f)return;if(q.off){f.group.visible=false;return}f.group.visible=true;f.pose(q);M.makeTranslation(q.x,.02,q.z);blobs.setMatrixAt(i,M)});
  const o=game.lb||b,jx=b[0]-o[0],jy=b[1]-o[1],jz=b[2]-o[2],sp=game.dt?hyp(jx,jy,jz)/game.dt:0,on=sp>13&&hyp(jx,jz)<2;for(let i=0;i<5;i++){const k=on?(1-.13*i)*clamp((sp-13)/6,0,1):0,q=(i+1)*.011/(game.dt||1);M.makeScale(k,k,k);if(k)M.setPosition(b[0]-jx*q,Math.max(.14,b[1]-jy*q),b[2]-jz*q);ghost.setMatrixAt(i,M)}ghost.instanceMatrix.needsUpdate=true;const dx=jx,dz=jz,l=hyp(dx,dz);ballM.position.set(...b);if(l>.0005&&l<3)ballM.rotateOnWorldAxis(new THREE.Vector3(dz/l,0,-dx/l),l/.15);game.lb=b;M.makeScale(.35,1,.35);M.setPosition(b[0],.02,b[2]);blobs.setMatrixAt(23,M);blobs.count=24;blobs.instanceMatrix.needsUpdate=true}
function aimCam(px,py,pz,lx,ly,lz,f,k){const C=game.cam;if(k>=1||C.px===undefined)Object.assign(C,{px,py,pz,lx,ly,lz,f});else{C.px=lerp(C.px,px,k);C.py=lerp(C.py,py,k);C.pz=lerp(C.pz,pz,k);C.lx=lerp(C.lx,lx,k);C.ly=lerp(C.ly,ly,k);C.lz=lerp(C.lz,lz,k);C.f=lerp(C.f,f,k)}cam.clearViewOffset();cam.fov=C.f;cam.position.set(C.px,C.py,C.pz);cam.lookAt(C.lx,C.ly,C.lz);cam.updateProjectionMatrix()}
function matchFrame(dt){
  const m=game.match,b=m.b;game.vt+=dt;game.dt=dt;
  const inp=m.in;readKeys();const pen=game.view==='pen'?m.dir[m.user]||1:0;inp.x=pen?-pad.y*pen:pad.x;inp.z=pen?pad.x*pen:pad.y;inp.m=pad.m;inp.sprint=pad.m>.93;inp.B=held.B?1:0;inp.C=held.C?1:0;inp.H=skHold()?1:0;if(inp.H&&!sk.said&&!game.rep){const o=b.own;if(o&&o===m.ctl||o&&o.t!==m.user){sk.said=1;skName(o===m.ctl?'Close control':'Second press',1)}}if(skT>0&&!inp.H&&(skT-=dt)<=0)$('#skn').className='';
  if(!game.paused&&game.view!=='intro'&&!game.rep){game.acc+=Math.min(dt,FEEL.MAX_DT);while(game.acc>=DT){game.was={m,ps:m.cast(),b:[b.x,b.y,b.z]};m.step();game.acc-=DT;if(game.paused)break}}
  if(m.phase==='goal'&&!game.rep){if(m.pt>.75&&!game.clip)game.clip=m.rec.slice(-330);if(m.pt>4.6)startReplay()}
  const now=blend(m,game.paused?1:clamp(game.acc/DT,0,1));game.now=now;let k=1-Math.exp(-dt*FEEL.CAM_SMOOTH);if(game.snap){k=1;game.snap=false;game.ct=null}
  if(game.rep){if(!game.paused)replayFrame(dt)}else{
    drawPoses(game.view==='intro'?linePose(m):now.ps,now.b);
    if(game.view==='intro'){const v=game.vt;if(v<4.2){const t=v/4.2,e=t*t*(3-2*t);aimCam(lerp(52,16,e),lerp(44,8,e),lerp(66,30,e),lerp(8,-2,e),lerp(20,3,e),lerp(-130,0,e),lerp(46,34,e),1)}else{const t=clamp((v-4.2)/14,0,1),x=lerp(-9.6,9.6,t);if(!game.cutIn){game.cutIn=1;wipe()}aimCam(x-.9,1.72,8.1,x+.1,1.32,4,36,1)}if(v>18.6)endIntro()}
    else if(m.phase==='goal'){const s=m.scorer,q=Math.min(1,m.pt/1);if(m.pt<.5)playCam(k);else{const a=.5+m.pt*.12;aimCam(s.x-Math.sin(a)*7*Math.sign(s.x),1.9,s.z+7.5,s.x,1.25,s.z,30,m.pt<.55?1:1-Math.exp(-dt*5.5))}}
    else if(m.restart?.kind==='penalty'&&m.phase==='set'&&m.user>=0){const mine=m.taker.t===m.user,d=m.dir[m.taker.t];game.view=mine?'pen':'dive';game.penEnd=game.time+1.5;game.pd=d;
      if(mine&&$('#hud').className==='dive')$('#hud').className='';
      if(!mine){const h=$('#hud'),q=$('#penpick');if(h.className!=='dive'){h.className='dive';q.className='';q.querySelectorAll('button').forEach(b=>b.className='')}if(!m.penPick&&Math.abs(pad.x)>.5)pickDive(Math.sign(pad.x))}penCam(mine,d)}
    else if((game.view==='pen'||game.view==='dive')&&game.time<game.penEnd&&m.phase==='play'){penCam(game.view==='pen',game.pd)}
    else{if(game.view==='pen'||game.view==='dive'){if(game.view==='dive')$('#hud').className='';game.view='play';game.ct=null;k=1}else if(game.view==='goal'){game.view='play'}playCam(k)}
  }
  world.near.visible=game.cam.pz<HZ+6;world.ex=clamp(m.excite,0,1.6);Snd.crowd(clamp(m.excite,0,1.4));world.update(dt,clamp(game.cam.lx,-HX,HX),clamp(game.cam.lz,-HZ,HZ));
  const c=m.ctl,show=c&&!game.rep&&m.phase!=='goal'&&game.view!=='intro'&&!game.rep;marker.visible=!!show;if(show){const at=now.ps[m.all.indexOf(c)];marker.position.set(at.x,.03,at.z);const v=new THREE.Vector3(at.x,2.25,at.z).project(cam),t=$('#tag');t.hidden=game.view==='pen'||game.view==='dive';t.style.transform=`translate(${(v.x*.5+.5)*W}px,${(.5-v.y*.5)*H}px) translateY(-100%)`;if(game.tagP!==c){game.tagP=c;t.children[0].textContent=c.d.num+' '+c.d.name.split(' ').pop()}t.children[1].firstChild.style.transform=`scaleX(${c.stam.toFixed(3)})`;const h=held.A&&(m.b.own===c||!m.b.own)?clamp((performance.now()-held.A)/750,0,1):0;t.children[2].style.visibility=h?'visible':'hidden';t.children[2].firstChild.style.transform=`scaleX(${h})`}else $('#tag').hidden=true;
  marks(show,now);
  showPointer(show);
  if(!game.paused&&!game.rep&&game.time-Kept.last>5)Kept.save();hud();if(sayT>0&&(sayT-=dt)<=0)$('#say').className='';
}
/* the arrow in front of your player, the pale marker over the next one, and the landing cross */
function marks(show,now){const m=game.match,c=m.ctl,set=game.view==='pen'||game.view==='dive';chev.visible=!!show&&!set&&m.phase==='play'&&(m.b.own!==c);
  if(chev.visible){const at=now.ps[m.all.indexOf(c)],i=m.in,a=i.m>.2?Math.atan2(i.x,i.z):at.dir;if(game.chA===undefined||game.chP!==c)game.chA=a;game.chP=c;game.chA+=angDiff(a,game.chA)*(1-Math.exp(-14*game.dt));chev.position.set(at.x+Math.sin(game.chA)*1.25,.035,at.z+Math.cos(game.chA)*1.25);chev.rotation.y=game.chA}
  const l=!game.rep&&m.phase==='play'&&!set?m.landing():null;cross.visible=!!l;if(l){cross.position.set(l.x,.04,l.z);cross.scale.setScalar(1.05+.1*Math.sin(game.time*10))}
  const n=show&&!set&&m.phase==='play'&&m.nextUp(),e=$('#next');e.hidden=!n;if(n){const at=now.ps[m.all.indexOf(n)],v=new THREE.Vector3(at.x,2.25,at.z).project(cam);e.className=m.in.H||m.in.B||m.help>0?'on':'';e.style.transform=`translate(${(v.x*.5+.5)*W}px,${(.5-v.y*.5)*H}px)`}}
function showPointer(on){game.fr=(game.fr||0)+1;const m=game.match,h=k=>held[k]?(performance.now()-held[k])/1000:0,g=on?m.pointer({A:h('A'),B:h('B'),C:h('C')}):null;aim.visible=tgt.visible=!!g;if(!g)return;
  if(g.q&&!g.through&&!g.lob&&!g.space&&!g.shot){const a=game.now.ps[m.all.indexOf(g.q)];g.x=a.x;g.z=a.z}
  const P=game.pt&&game.pt.m===m&&game.pt.f===game.fr-1?game.pt:(game.pt={x:g.x,z:g.z,m});P.f=game.fr;P.x=damp(P.x,g.x,20,game.dt);P.z=damp(P.z,g.z,20,game.dt);g.x=P.x;g.z=P.z;const b={x:game.now.b[0],z:game.now.b[2]},dx=g.x-b.x,dz=g.z-b.z,l=hyp(dx,dz);aim.position.set(b.x+dx/l*.7,.05,b.z+dz/l*.7);aim.rotation.y=Math.atan2(dx,dz);aim.scale.set(1.15,1,Math.max(.1,l-1.5));aim.material.map.repeat.y=Math.max(1,(l-1.5)/7);aim.material.map.offset.y=-game.time*1.1%1;const col=g.shot?'#ff5a4a':g.lob?'#6fd3ff':g.through?'#9dff7a':'#ffe14a';aim.material.color.set(col);tgt.material.color.set(col);
  if(g.shot){tgt.position.set(g.x-Math.sign(g.x)*.15,.06,g.z)}else tgt.position.set(g.x,.06,g.z);tgt.scale.setScalar(1+.08*Math.sin(game.time*9))}
/* between two match steps: draw the point in time the screen is really at */
function mixPose(q,w,t){return{...w,x:lerp(q.x,w.x,t),z:lerp(q.z,w.z,t),dir:q.dir+angDiff(w.dir,q.dir)*t,ph:lerp(q.ph,w.ph,t),sp:lerp(q.sp,w.sp,t),lean:lerp(q.lean||0,w.lean||0,t),ac:lerp(q.ac||0,w.ac||0,t),lk:lerp(q.lk||0,w.lk||0,t),jk:lerp(q.jk||0,w.jk||0,t),jo:lerp(q.jo||0,w.jo||0,t),t:w.act===q.act?lerp(q.t,w.t,t):w.t}}
function blend(m,t){const b=[m.b.x,m.b.y,m.b.z],w=game.was,ps=m.cast();if(!w||w.m!==m)return{ps,b};return{ps:ps.map((p,i)=>w.ps[i]&&hyp(p.x-w.ps[i].x,p.z-w.ps[i].z)<1?mixPose(w.ps[i],p,t):p),b:hyp(b[0]-w.b[0],b[2]-w.b[2])<1.5?b.map((v,i)=>lerp(w.b[i],v,t)):b}}
function penCam(mine,d){if(mine)aimCam(d*(HX-11)-d*8,3,d*2.6,d*HX,1.2,-d*.5,34,1);else aimCam(d*(HX+5.6),2.9,0,d*(HX-11),.75,0,44,1)}
/* seen from behind the goal, screen right is -d on the z axis */
function pickDive(s){const m=game.match;if(!m||m.penPick)return;m.pickSide(-s*game.pd);const q=$('#penpick');q.className='done';q.querySelector(`[data-s="${s}"]`).className='on';Snd.click()}
/* stay on the player who has the ball, or on the ball while it travels */
function playCam(k){
  const m=game.match,v=m.b,b=game.now.b,o=v.own,dt=game.dt,at=o?game.now.ps[m.all.indexOf(o)]:{x:b[0],z:b[2]},w=FEEL.CAM_SPRING,c=FEEL.CAM_DAMP,vx=o?o.vx:v.vx,vz=o?o.vz:v.vz,
    lag=2*c/w,sp=hyp(vx,vz)||1,full=(FEEL.CAM_LEAD+lag)*sp,q=Math.min(full,FEEL.CAM_LEAD_MAX+lag*Math.min(sp,14))/sp, // a spring trails by lag seconds, so the target is moved ahead by that much and then by the real lead
    X=clamp(at.x+vx*q,-45,45),Z=clamp(at.z+vz*q,-27,20),S=game.ct&&k<1?game.ct:(game.ct={x:X,z:Z,vx:0,vz:0,zm:game.ct?.zm||0});
  for(let i=0,h=dt/2;i<2;i++){S.vx+=(w*w*(X-S.x)-2*c*w*S.vx)*h;S.vz+=(w*w*(Z-S.z)-2*c*w*S.vz)*h;S.x+=S.vx*h;S.z+=S.vz*h}
  // step back for anything that needs the wide view: a long ball in the air, a goal kick, a fast break
  const ld=!o&&m.landing(),long=ld&&!m.shot?clamp((hyp(ld.x-v.x,ld.z-v.z)+(S.zm>.3?8:0)-10)/18,0,1):0,brk=o&&o.sp>7&&o.vx*m.dir[o.t]>5?.6:0,gk=m.restart?.kind==='goalkick'||o&&o.hands?1:0;S.zm=damp(S.zm,Math.max(long,brk,gk),FEEL.CAM_ZOOM_V,dt);
  const f=(W/H<1.6?1.12:1)*(1+FEEL.CAM_ZOOM*S.zm);aimCam(S.x,FEEL.CAM_UP*f,S.z+FEEL.CAM_BACK*f,S.x,0,S.z+FEEL.CAM_AIM*f,FEEL.CAM_FOV,1)}
const checkGL=()=>{if(!world.whole())world.redraw()};
function startReplay(){const m=game.match;checkGL();if(!game.clip){finishGoal();return}game.rep={f:0,s:Math.sign(game.clip[game.clip.length-1].b[0])||1,cut:0};wipe();$('#goal').className='';$('#reptools').className='on';$('#saver').hidden=!Saver.ok();$('#saver').textContent='Save replay';$('#skip').textContent='Skip';say('रिप्ले','Replay')}
function replayFrame(dt){const r=game.rep,c=game.clip,n=c.length;r.f+=dt*60*(r.cut?.42:.62);const lim=r.cut?n:n;if(r.f>=lim-1){if(Saver.live){doneSaving();r.f=n-1.01}else if(!r.cut){r.cut=1;r.f=Math.max(0,n-150)}else{finishGoal();return}}
  const i=Math.min(n-2,r.f|0),t=r.f-i,A=c[i],B=c[i+1];const ps=A.p.map((q,j)=>mixPose(q,B.p[j],t));const b=A.b.map((v,j)=>lerp(v,B.b[j],t));drawPoses(ps,b);
  if(r.cut)aimCam(r.s*(HX+6.5),2.6,-6.2,b[0],b[1]*.6+.5,b[2],36,r.last===r.cut?1-Math.exp(-dt*7.5):1);else aimCam(b[0]-r.s*9,3.6,b[2]+13,b[0]+r.s*2,1,b[2],34,r.last===r.cut?1-Math.exp(-dt*6.3):1);r.last=r.cut}
/* the video holds one angle: the one on screen when the button is pressed, from the start of that angle. It is saved by itself at the end */
function saveReplay(){const r=game.rep;if(Saver.live||game.saving)return;$('#saver').textContent='Recording';$('#skip').textContent='Finish';r.f=r.cut?Math.max(0,game.clip.length-150):0;r.last=undefined;try{Saver.start()}catch(e){$('#saver').textContent='Cannot save here';$('#skip').textContent='Skip'}}
/* while recording, this button never throws the video away: it jumps to the goal if that is not on film yet, then saves */
function skipReplay(){const r=game.rep;if(game.saving)return;if(!Saver.live){finishGoal();return}let g=game.clip.findIndex(q=>Math.abs(q.b[0])>HX);if(g<0)g=game.clip.length-40;if(r.f<g+12)r.f=Math.max(r.f,g-25);else doneSaving()}
async function doneSaving(){if(game.saving)return;game.saving=true;let f=null;try{f=await Saver.stop()}catch(e){f=null}game.saving=false;if(!game.match)return;if(f)game.video=f;const who=game.match.goals.at(-1)?.p.d.name;finishGoal();if(f)Backup.add(f,who);else say('भिडियो सेभ भएन','The video could not be saved')}
function finishGoal(){if(Saver.live)Saver.stop();game.paused=false;game.rep=null;game.clip=null;$('#reptools').className='';$('#goal').className='';$('#hud').className='';game.match.rec=[];game.match.afterGoal();game.view='play';game.snap=true;wipe();hud(true)}

let hudKey='';const rc=$('#radar').getContext('2d');
function hud(force){const m=game.match;if(!m)return;const mn=m.minute(),own=m.b.own,att=own&&own.t===m.user||!own&&m.rcv&&m.rcv.p.t===m.user||m.phase==='set'&&m.taker?.t===m.user,air=!own&&m.phase==='play'&&m.rcv?.p===m.ctl&&m.b.y>1.1,box=(!own||own===m.ctl)&&m.phase==='play'&&!!m.ctl&&m.ownBox(m.ctl),rush=m.phase==='play'&&m.alone(),key=[mn,m.score,att,air,box,rush,m.phase==='set',m.phase,m.restart?.kind,m.so?.k].join();
  if(key!==hudKey||force){hudKey=key;$('#sc').textContent=m.so?`${m.score[0]} (${m.so.s[0]}) - (${m.so.s[1]}) ${m.score[1]}`:m.score.join(' - ');$('#clk').textContent=mn+(m.so?'':"'");$('#bB').lastChild.textContent=att?'Pass':'Press';$('#bA').lastChild.textContent=box?'Clear':air?'Volley':att?'Shoot':'Tackle';$('#bC').lastChild.textContent=att?(m.phase==='set'&&m.restart?.kind!=='throw'&&m.restart?.kind!=='kickoff'?'Cross':'Through'):rush?'Keeper':'Slide';
    const mine=m.phase==='set'&&m.taker?.t===m.user&&m.restart;$('#hint').textContent=!mine?'':{kickoff:'Press B to kick off',throw:'Aim, then press B to throw',corner:'Swipe on the right to curve it in, or press C',goalkick:'Press B to pass or C to go long',free:'Swipe on the right to curve it, or hold A to shoot',penalty:'Swipe on the right to shoot, or aim and hold A'}[mine.kind]}
  if(!force&&(game.rt=(game.rt||0)+1)%4)return;if(!game.rbg){const c=game.rbg=mk(300,194),g=c.getContext('2d');g.fillStyle='rgba(18,60,28,.72)';g.fillRect(2,2,296,190);g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=2.5;g.strokeRect(2,2,296,190);g.beginPath();g.moveTo(150,2);g.lineTo(150,192);g.moveTo(172,97);g.arc(150,97,22,0,7);g.stroke();for(const x of[2,250])g.strokeRect(x,44,48,106);}const g=rc;g.clearRect(0,0,300,194);g.drawImage(game.rbg,0,0);
  const X=x=>150+x/HX*146,Z=z=>97+z/HZ*93;m.all.forEach(p=>{if(p.off)return;const k=game.kits[p.t];disc(g,X(p.x),Z(p.z),p===m.ctl?9:7,p===m.ctl?'#fff':'rgba(0,0,0,.55)');disc(g,X(p.x),Z(p.z),5.6,lum(k.c1)<.2?k.c2:k.c1)});disc(g,X(m.b.x),Z(m.b.z),5,'#fff')}

/* ---- input ---- */
/* right side of the screen: tap, swipe or hold */
const TRICKS={knock:'Knock ahead',rainbow:'Rainbow',roulette:'Roulette',stepover:'Stepover',bike:'Bicycle kick!',scissor:'Scissor volley!'},HOLD_MS=180,SWIPE_MS=170,SWIPE_LEN=.09;
const sk={id:null,t:0,done:false,said:0,log:[],x:0,y:0};let skT=0;
// finger times come from the event itself, so a slow frame never turns a swipe into a hold
const skHold=()=>sk.id!==null&&!sk.done&&!sk.path&&performance.now()-sk.t>HOLD_MS;
const skDown=(id,t)=>Object.assign(sk,{id,t,done:false,said:0,log:[]});
/* one tap waits a moment for a second one: two taps are a skill, one knocks the ball ahead. Without the ball a tap changes player at once */
const skUp=(ok,t)=>{const tap=ok&&!sk.done&&t-sk.t<=HOLD_MS;sk.id=null;if(!tap||game.mode!=='match')return;const o=game.match.b.own;
  if(o&&o.t!==game.match.user){if(!game.paused&&!game.rep&&game.view==='play'&&game.match.swap())Snd.click();return}
  if(sk.two){sk.two=false;skill_('double')}else{sk.last=t;clearTimeout(sk.wait);sk.wait=setTimeout(()=>{sk.wait=0;skill_('tap')},FEEL.DOUBLE_TAP*1000)}};
/* free kicks, corners and penalties are taken with one drawn stroke: direction, speed and the bend of the line all count */
const setTaker=()=>{const m=game.match;return game.mode==='match'&&!game.paused&&!game.rep&&m.phase==='set'&&m.taker?.t===m.user&&['free','corner','penalty'].includes(m.restart?.kind)};
function stroke(){const L=sk.path||[],n=L.length;if(n<3)return false;let a=0;const t1=L[n-1][2];while(a<n-3&&t1-L[a][2]>650)a++;const A=L[a],B=L[n-1],cx=B[0]-A[0],cy=B[1]-A[1],l=hyp(cx,cy);if(l<H*.12)return false;
  let bow=0;for(let i=a;i<n;i++){const s=((L[i][0]-A[0])*cy-(L[i][1]-A[1])*cx)/l;if(Math.abs(s)>Math.abs(bow))bow=s}
  const m=game.match,pen=game.view==='pen'?m.dir[m.user]:0,x=pen?-cy*pen:cx,z=pen?cx*pen:cy*2,fast=l/H/Math.max(.05,(t1-A[2])/1000)/FEEL.SWIPE_FAST,curve=Math.abs(bow)<l*.05?0:clamp(bow/l*3.2,-1,1);return m.swipeKick(x,z,clamp(fast,.15,1),curve)}
function trail(on){const e=$('#trail');if(!on){e.setAttribute('class','');return}const g=$('#skz');e.setAttribute('class','on');e.firstElementChild.setAttribute('points',(sk.path||[]).map(p=>`${p[0]-(W-g.offsetWidth)},${p[1]-(H-g.offsetHeight)}`).join(' '))}
const skill_=(k,x,y)=>{if(game.mode==='match'&&!game.paused&&!game.rep&&game.view==='play')game.match.gesture(k,x,y)};
function skName(t,stay){const e=$('#skn'),g=$('#skz'),l=W-g.offsetWidth,o=H-g.offsetHeight,x=sk.x||W*.62,y=sk.y||H*.4;e.textContent=t;e.className='on';skT=stay?.2:.9;const w=e.offsetWidth;e.style.transform=`translate(${clamp(x-l-w/2,4,g.offsetWidth-w-8)}px,${Math.max(2,y-o-H*.17)}px)`}
const pad={x:0,y:0,m:0,id:null,cx:0,cy:0},held={},keys={};
function resetPad(){pad.x=pad.y=pad.m=0;pad.id=null;const b=$('#base');b.style.cssText='';b.className='';$('#knob').style.transform='';for(const k of'ABC'){delete held[k];$('#b'+k).classList.remove('dn')}sk.id=null;sk.path=null;clearTimeout(sk.wait);sk.wait=0;trail(false);$('#skr').className=''}
function bindInput(){
  const z=$('#pad'),base=$('#base'),knob=$('#knob');
  z.addEventListener('pointerdown',e=>{if(pad.id!==null)return;pad.id=e.pointerId;try{z.setPointerCapture(e.pointerId)}catch(_){}const[x,y]=local(e),r=base.offsetWidth/2;pad.cx=clamp(x,r*.8,W*.42);pad.cy=clamp(y,r*1.6,H-r*.8);base.style.cssText=`left:${pad.cx-r}px;top:${pad.cy-r}px;bottom:auto`;Snd.init();move(e)});
  const move=e=>{if(e.pointerId!==pad.id)return;const[x,y]=local(e),r=base.offsetWidth*.42;let dx=x-pad.cx,dy=y-pad.cy;const l=hyp(dx,dy);if(l>r){dx*=r/l;dy*=r/l}pad.m=Math.min(1,l/r);if(pad.m<=FEEL.STICK_DEAD){pad.x=pad.y=pad.m=0}else{pad.x=dx/Math.min(l,r);pad.y=dy/Math.min(l,r)}base.className=pad.m>.93?'run':'';knob.style.transform=`translate(${dx}px,${dy}px)`};
  z.addEventListener('pointermove',move);const up=e=>{if(e.pointerId!==pad.id)return;pad.id=null;pad.x=pad.y=pad.m=0;base.style.cssText='';base.className='';knob.style.transform=''};z.addEventListener('pointerup',up);z.addEventListener('pointercancel',up);
  for(const k of'ABC'){const b=$('#b'+k);b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){}press(k);Snd.init()});b.addEventListener('pointerup',()=>lift(k));b.addEventListener('pointercancel',()=>lift(k))}
  const g=$('#skz'),ring=$('#skr'),put=(x,y)=>{sk.x=x;sk.y=y;ring.style.transform=`translate(${x-(W-g.offsetWidth)}px,${y-(H-g.offsetHeight)}px)`};
  g.addEventListener('pointerdown',e=>{if(sk.id!==null||game.mode!=='match'||game.paused)return;e.preventDefault();try{g.setPointerCapture(e.pointerId)}catch(_){}skDown(e.pointerId,e.timeStamp);const[x,y]=local(e);put(x,y);sk.log=[[x,y,sk.t]];sk.two=!!sk.wait&&sk.t-sk.last<FEEL.DOUBLE_TAP*1000;clearTimeout(sk.wait);sk.wait=0;sk.path=setTaker()?[[x,y,sk.t]]:null;ring.className='on';Snd.init()});
  g.addEventListener('pointermove',e=>{if(e.pointerId!==sk.id)return;const[x,y]=local(e),t=e.timeStamp;put(x,y);if(sk.path){const L=sk.path,q=L[L.length-1];if(hyp(x-q[0],y-q[1])>3)L.push([x,y,t]);trail(true);return}if(sk.done)return;sk.log.push([x,y,t]);while(t-sk.log[0][2]>SWIPE_MS)sk.log.shift();const dx=x-sk.log[0][0],dy=y-sk.log[0][1];if(hyp(dx,dy)<H*SWIPE_LEN)return; // quick enough and long enough: a swipe
    sk.done=true;const l=hyp(dx,dy);skill_(Math.abs(dy)>Math.abs(dx)?(dy<0?'up':'down'):'side',dx/l,dy/l)});
  const off=e=>{if(e.pointerId!==sk.id)return;ring.className='';if(sk.path){const ok=e.type==='pointerup'&&setTaker();sk.id=null;trail(false);if(ok&&stroke())buzz(12);sk.path=null;return}skUp(e.type==='pointerup',e.timeStamp)};g.addEventListener('pointerup',off);g.addEventListener('pointercancel',off);
  const mv={KeyI:'up',KeyU:'down',KeyO:'side',KeyP:'double'};addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'||e.repeat||game.mode!=='match'||game.paused)return;if(mv[e.code])skill_(mv[e.code]);if(e.code==='KeyH'&&sk.id===null)skDown('key',e.timeStamp)});addEventListener('keyup',e=>{if(e.code==='KeyH'&&sk.id==='key')skUp(true,e.timeStamp)});
  const map={KeyJ:'A',KeyK:'B',KeyL:'C',KeyX:'B',KeyC:'C',Space:'A'};
  addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;keys[e.code]=1;if(game.mode==='match'){if(map[e.code]&&!e.repeat)press(map[e.code]);if(e.code==='Escape')pauseGame();if(/Arrow|Space/.test(e.code))e.preventDefault()}});addEventListener('keyup',e=>{delete keys[e.code];if(map[e.code])lift(map[e.code])});
  addEventListener('blur',()=>{for(const k in keys)delete keys[k];resetPad()});$('#pause').addEventListener('click',pauseGame);document.querySelectorAll('#penpick button').forEach(b=>b.addEventListener('click',()=>pickDive(+b.dataset.s)));$('#skip').addEventListener('click',()=>{if(game.rep)skipReplay()});$('#saver').addEventListener('click',()=>{if(game.rep)saveReplay()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){if(game.mode==='match')pauseGame();Snd.ctx?.suspend()}else{Snd.ctx?.resume();checkGL()}});addEventListener('contextmenu',e=>{if(e.target.tagName!=='INPUT')e.preventDefault()});document.addEventListener('gesturestart',e=>e.preventDefault());
}
const press=k=>{if(held[k]||game.paused)return;held[k]=performance.now();$('#b'+k).classList.add('dn');if(game.mode==='match'&&!game.rep)game.match.down(k)};
const lift=k=>{if(!held[k])return;const t=(performance.now()-held[k])/1000;delete held[k];$('#b'+k).classList.remove('dn');if(game.mode==='match'&&!game.paused&&!game.rep&&game.view!=='intro')game.match.release(k,t)};
function readKeys(){if(pad.id!==null)return;const x=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0),y=(keys.ArrowDown||keys.KeyS?1:0)-(keys.ArrowUp||keys.KeyW?1:0),l=hyp(x,y);pad.x=l?x/l:0;pad.y=l?y/l:0;pad.m=l?(keys.ShiftLeft||keys.ShiftRight?1:.9):0}
function pauseGame(){if(game.mode!=='match'||game.paused)return;game.paused=true;Kept.save();resetPad();Snd.quiet();screens.pause()}

/* one animation frame: input, players, ball, camera, picture, always in that order */
let last=null;
function frame(t){requestAnimationFrame(frame);if(last===null){last=t;return}const ms=t-last;last=t;let dt=Math.min(ms/1000,FEEL.MAX_DT);for(const f of[60,120,90])if(Math.abs(dt-1/f)<.0012){dt=1/f;break} // remove timer noise
  game.time+=dt;Snd.theme(S.sound&&S.music&&!document.hidden&&!Snd.an&&!Film.on&&(game.mode==='menu'||game.mode==='match'&&game.paused));if(game.mode==='load'||Film.on)return;FX.calm=game.mode==='match'&&!game.rep&&game.view==='play';
  if(world.g&&game.time-(game.glAt||0)>4&&!(game.mode==='match'&&!game.paused&&!game.rep&&game.match?.phase==='play')){game.glAt=game.time;checkGL()}
  if(game.mode==='match'&&game.match)matchFrame(dt);else if(game.mode==='lift')Lift.frame(dt);else if(world.g)menuCam(dt);FX.t.value=game.time;FX.post(R3,scene,cam,world.sky?club(world.key.split('#')[0]).sky:'day',dt);if(game.mode==='lift')Lift.after();Saver.frame();perf(ms)}
