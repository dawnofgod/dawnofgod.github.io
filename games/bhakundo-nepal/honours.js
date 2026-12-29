/* ---- cups that were won, the lift, the picture taken of it, and every player's goals and assists ---- */
S.cups=Object.assign({won:{},run:{}},S.cups);S.stats=S.stats||{};
/* pictures are too big for the normal save, so they have their own store on the device */
const Album={
  db(){return this.q??=new Promise((ok,no)=>{const q=indexedDB.open('bhakundo-album',1);q.onupgradeneeded=()=>q.result.createObjectStore('shot');q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)}).catch(e=>{this.q=null;throw e})},
  async put(id,b){const d=await this.db();return new Promise((ok,no)=>{const t=d.transaction('shot','readwrite');t.objectStore('shot').put(b,id);t.oncomplete=()=>ok(true);t.onerror=t.onabort=()=>no(t.error)})},
  async get(id){try{const d=await this.db();return await new Promise((ok,no)=>{const q=d.transaction('shot').objectStore('shot').get(id);q.onsuccess=()=>ok(q.result||null);q.onerror=()=>no(q.error)})}catch(e){return null}}};
const Cup={
  won:id=>S.cups.won[id],stage:id=>S.cups.run[id]||0,name:s=>s?'Final':'Semi-final',
  need:4,
  /* district cups open with the first league title; a province cup opens after four district cups of that province */
  shut(id){const c=CUPS[id];if(this.won(id)||id==='league')return'';if(!this.won('league'))return'Win the Province League to open the cups';if(c.big){const n=this.count(c.pr).d;if(n<this.need)return`Win ${this.need} district cups in ${c.place} to open this (${n} so far)`}return''},
  count(pr){const L=CUP_LIST.filter(c=>c.pr===pr);return{n:L.length,w:L.filter(c=>this.won(c.id)).length,d:L.filter(c=>!c.big&&this.won(c.id)).length}},
  total:()=>Object.keys(S.cups.won).length,
  /* the host province waits in the final; the semi-final opponent is fixed for each cup */
  opp(id,s){const c=CUPS[id],me=S.club,r=rng(id+'opp'),L=CLUBS.map(q=>q.id).filter(q=>q!==me&&q!==c.pr),a=L[r()*L.length|0],b=L.filter(q=>q!==a)[r()*(L.length-1)|0];return s?(c.pr!==me?c.pr:b):a},
  play(id){const k=Kept.get('cup');if(k&&k.cup===id){Kept.play(k);return}const s=this.stage(id),o=this.opp(id,s),host=CUPS[id].pr,away=s&&o===host;startMatch({home:away?o:S.club,away:away?S.club:o,user:away?1:0,cup:id,stage:s,venue:host})},
  title:o=>o.cup?`${CUPS[o.cup].n}, ${Cup.name(o.stage).toLowerCase()}`:o.league?'Province League':'',
  award(id,info){const w=S.cups.won[id];if(w){w.n++;save();return false}S.cups.won[id]={n:1,...info};save();return true},
  info(m){const u=m.user;return{at:Date.now(),club:m.ids[u],opp:m.ids[1-u],score:[m.score[u],m.score[1-u]],pens:m.pens?[m.pens[u],m.pens[1-u]]:undefined,sc:m.goals.filter(g=>g.t===u).map(g=>[g.og?'Own goal':g.p.d.name,g.m,g.a?g.a.d.name:''])}},
};
/* goals, assists and matches for each shirt of a club */
function countMatch(m){const id=m.ids[m.user],T=S.stats[id]=S.stats[id]||[];for(let i=0;i<11;i++)(T[i]=T[i]||{m:0,g:0,a:0}).m++;const ix=p=>m.teams[m.user].indexOf(p);for(const g of m.goals){if(g.t!==m.user)continue;if(!g.og&&ix(g.p)>=0)T[ix(g.p)].g++;if(g.a&&ix(g.a)>=0)T[ix(g.a)].a++}}
{const L=S.league;if(L&&L.round>=7&&!S.cups.won.league){setTimeout(()=>{const T=table();if(T[0].id===L.me){Cup.award('league',{at:0,club:L.me,pts:T[0].pts});if(game.mode==='menu'&&document.querySelector('.hub'))screens.home()}})}}

/* ---- the lift ---- */
const Lift={
  on:null,
  async start(id,done){
    const c=CUPS[id],w=Cup.won(id),me=w?.club||S.club,kit=kitOf(me,'home');game.mode='load';act={};ui.innerHTML=`<div class="full one" style="--c:${kit.c1};--t:${lum(kit.c1)>.55?'#20060b':'#fff'}"><div class="side"><img alt="" src="${trophyPic(id,300)}"><h2>${c.n}</h2></div></div>`;await tick();
    if(hero)hero.group.visible=false;clearMen();const at=id==='league'?me:c.pr;world.build(at,kit.c1);await tick();checkGL();
    const L=this.on={id,done,t:0,shot:0,g:new THREE.Group(),at,me,w};const s=squad(me),cp=capOf(me),order=[cp,...[9,7,5,10,1,8,4,6,2,3,0].filter(i=>i!==cp)],size=tier>0?768:512;
    for(let k=0;k<11;k++){const i=order[k],gk=i===0,f=new Footballer({p:s[i],kit:gk?(S.kits[me]?.gk||KEEPER_KIT):kit,id:me,keeper:gk,size,captain:!k});scene.add(f.group);game.men.push(f);if(k%3===2)await tick()}
    const mat=(q,o={})=>new THREE.MeshStandardMaterial({color:new THREE.Color(q).convertSRGBToLinear(),roughness:.6,...o}),add=(g,m,x,y,z)=>{const q=new THREE.Mesh(g,m);q.position.set(x,y,z);q.receiveShadow=true;q.castShadow=true;L.g.add(q);return q};
    add(new THREE.BoxGeometry(10.4,.3,5),mat('#10352c'),0,.15,9.6);add(new THREE.BoxGeometry(7.6,.3,2.2),mat('#f4efe2'),0,.45,8.6);
    // the board behind the team
    const cv=mk(1536,512),g=cv.getContext('2d'),gr=g.createLinearGradient(0,0,0,512);gr.addColorStop(0,'#0f3b31');gr.addColorStop(1,'#07211b');g.fillStyle=gr;g.fillRect(0,0,1536,512);dhaka(g,0,0,1536,56,['#fff6ea','#c8102e','#0f3a99','#f2a20b','#0c7a43'],14);dhaka(g,0,456,1536,56,['#fff6ea','#c8102e','#0f3a99','#f2a20b','#0c7a43'],14);g.textAlign='center';g.fillStyle='#ffc531';const fit=(t,x,y,px)=>{do{g.font=`700 ${px}px Khand, sans-serif`;px-=4}while(g.measureText(t).width>590);g.fillText(t,x,y)};fit(c.np,350,215,130);g.fillStyle='#fff';fit(c.n,1186,212,120);
    const tx=new THREE.CanvasTexture(cv);tx.encoding=THREE.sRGBEncoding;tx.anisotropy=4;add(new THREE.BoxGeometry(10.4,3.47,.2),[mat('#0b2a22'),mat('#0b2a22'),mat('#0b2a22'),mat('#0b2a22'),new THREE.MeshBasicMaterial({map:tx}),mat('#0b2a22')],0,3.1,6.7);for(const x of[-4.9,4.9])add(new THREE.CylinderGeometry(.08,.08,4.8,10),mat('#d8dde0',{metalness:.6}),x,2.4,6.6);
    L.cup=trophyMesh(id);L.k=.78/L.cup.userData.h*(c.big?1.2:1);L.cup.scale.setScalar(L.k);L.g.add(L.cup);
    const n=tier>0?340:180,F=L.f=new THREE.InstancedMesh(new THREE.PlaneGeometry(.085,.13),new THREE.MeshBasicMaterial({side:THREE.DoubleSide}),n),cols=[kit.c1,kit.c2,kit.c3,'#ffc531','#ffffff','#d3172e','#1b57b8'];F.frustumCulled=false;L.bits=[];for(let i=0;i<n;i++){F.setColorAt(i,new THREE.Color(cols[i%7]).convertSRGBToLinear());L.bits.push({x:(Math.random()-.5)*11,y:-9,z:6.9+Math.random()*7,a:Math.random()*6,s:.9+Math.random()*1.1,w:2+Math.random()*4})}L.g.add(F);scene.add(L.g);
    ballM.visible=ghost.visible=false;await tick();this.frame(0);FX.post(R3,scene,cam,'day',.016);await tick();ui.innerHTML=`<div class="lift"><i id="flash"></i><div class="lt"><b>${esc(c.np)}</b><span>${esc(c.n)} champions</span></div><button class="btn b" data-a="ok">Continue</button></div>`;act={ok:()=>this.stop()};game.mode='lift';game.paused=false;wipe();for(let i=0;i<14;i++)Snd.ctx&&S.sound&&Snd.madal(i%2?2:1,i*.17,.3+i*.05,Snd.out)},
  frame(dt){
    const L=this.on;if(!L)return;L.t+=dt;const t=L.t,up=clamp((t-2.35)/.45,0,1),u=up*up*(3-2*up),now=game.time;
    const spots=[[0,8.75,.6],[-.95,8.5,.6],[.95,8.5,.6],[-1.9,8.35,.6],[1.9,8.35,.6],[-2.85,8.45,.6],[2.85,8.45,.6],[-2.35,9.95,.3],[2.35,9.95,.3],[-3.5,9.8,.3],[3.5,9.8,.3]];
    game.men.forEach((f,i)=>{const[x,z,y]=spots[i],dir=Math.atan2(-x*.25,6),hop=i&&up>=1?Math.abs(Math.sin(now*(5+i*.23)+i*1.7))*.2:0;f.pose({x,z,y:y+hop,dir:dir+(i?-x*.08:0),ph:now*2+i,sp:0,act:i===0?'raise':'cheer',t:i===0?u:(up>=1?1:0)+(Math.sin(now*(up<1?16:7)+i)+1)*.001,side:1,k:i+now*(up<1?14:6)})});
    const cap=game.men[0];cap.group.updateMatrixWorld(true);const a=cap.bones[4].localToWorld(new THREE.Vector3(0,-.27,.02)),b=cap.bones[6].localToWorld(new THREE.Vector3(0,-.27,.02));L.cup.position.copy(a).add(b).multiplyScalar(.5);L.cup.position.y-=.07+.05*(1-u);L.cup.position.z+=lerp(.06,0,u);L.cup.rotation.y=Math.sin(now*.7)*.35;
    if(up>0&&!L.boom){L.boom=1;Snd.roar();buzz(140);world.ex=1.6;for(const q of L.bits){q.y=2.5+Math.random()*7;q.v=2+Math.random()*2}}
    if(L.boom){const M=new THREE.Matrix4(),E=new THREE.Euler(),Q=new THREE.Quaternion(),P=new THREE.Vector3(),Z=new THREE.Vector3(1,1,1);L.bits.forEach((q,i)=>{q.y-=q.s*dt;q.a+=q.w*dt;if(q.y<.02){if(t<9){q.y=6.5+Math.random()*2.5}else q.y=.02}L.f.setMatrixAt(i,M.compose(P.set(q.x+Math.sin(q.a*.7)*.3,q.y,q.z),Q.setFromEuler(E.set(q.a,q.a*.6,0)),Z))});L.f.instanceMatrix.needsUpdate=true;L.f.visible=true}else L.f.visible=false;
    // from close on the trophy, back to the whole team
    const o=t<2.35?0:clamp((t-2.35)/1.5,0,1),e=o*o*(3-2*o),sw=t>5.6?Math.sin((t-5.6)*.28)*2.6:0;aimCam(lerp(.9-.25*t,sw,e),lerp(2.1,1.75,e),lerp(12.7,17.4,e),lerp(0,sw*.05,e),lerp(1.95+.85*u,2.25,e),8.6,lerp(26,29,e),1);
    for(const q of[marker,aim,tgt,chev,cross])q.visible=false;blobs.visible=false;world.near.visible=false;world.ex=lerp(world.ex||.2,up?1.3:.5,.02);Snd.crowd(up?1.2:.5);world.update(dt,0,8)},
  /* right after the picture is drawn: keep one, once, when everyone is up */
  after(){const L=this.on;if(!L||L.shot||L.t<4.6)return;L.shot=1;const c=CUPS[L.id],w=Cup.won(L.id),d=R3.domElement,k=mk(960,540),g=k.getContext('2d'),r=Math.min(d.width/960,d.height/540),sw=960*r,sh=540*r;g.imageSmoothingQuality='high';g.drawImage(d,(d.width-sw)/2,(d.height-sh)*.4,sw,sh,0,0,960,540);
    const q=g.createLinearGradient(0,380,0,540);q.addColorStop(0,'rgba(4,20,16,0)');q.addColorStop(1,'rgba(4,20,16,.92)');g.fillStyle=q;g.fillRect(0,380,960,160);drawCrest(g,L.me,28,438,72);g.textAlign='left';g.fillStyle='#ffc531';g.font='700 40px Khand, sans-serif';g.fillText(c.n+' champions',118,488);g.fillStyle='#fff';g.font='400 21px Mukta, sans-serif';g.fillText([club(L.me).name,w?.score?`${w.score.join(' - ')}${w.pens?` (${w.pens.join(' - ')} on penalties)`:''} against ${club(w.opp).name}`:'',w?.at?new Date(w.at).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}):''].filter(Boolean).join(', '),118,518);
    const f=$('#flash');if(f)f.className='on';k.toBlob(async b=>{if(!b)return;try{if(!w?.pic||!await Album.get(L.id)){await Album.put(L.id,b);if(w){w.pic=1;save()}}}catch(e){}},'image/jpeg',.84)},
  stop(){const L=this.on;if(!L)return;this.on=null;freeMesh(L.cup);L.g.traverse(o=>{if(o.isMesh){o.geometry.dispose();[].concat(o.material).forEach(m=>{m.map?.dispose();m.dispose()})}});scene.remove(L.g);clearMen();blobs.visible=tier===0;world.near.visible=true;Snd.quiet();game.mode='menu';if(hero)hero.group.visible=true;L.done();}
};
const dateOf=t=>t?new Date(t).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}):'';
Object.assign(screens,{
  /* all cups, province by province; the first tab holds what has been won */
  cups(tab='won',from='home'){
    mood('far');if(hero)hero.group.visible=false;const run=this.cupRun=(this.cupRun||0)+1,shown=tab==='won'?CUP_LIST.filter(c=>Cup.won(c.id)).sort((a,b)=>(b.big||0)-(a.big||0)||a.i-b.i):CUP_LIST.filter(c=>c.pr===tab).sort((a,b)=>(b.big||0)-(a.big||0));
    act={back:()=>{if(from==='rec')screens.records();else{if(hero)hero.group.visible=true;screens.home()}},tab:v=>screens.cups(v,from),cup:v=>screens.cup(v,()=>screens.cups(tab,from)),lg:()=>screens.league()};
    ui.innerHTML=top_('Trophies',`<b class="cnt">${Cup.total()} of ${CUP_LIST.length}</b>`)+`<div class="panel sheet cupz"><div class="chips"><button class="${tab==='won'?'on':''}" data-a="tab:won">Won</button>${CLUBS.map(c=>{const n=Cup.count(c.id);return`<button class="${tab===c.id?'on':''}" data-a="tab:${c.id}">${c.name} ${n.w}/${n.n}</button>`}).join('')}</div>
     ${tab!=='won'&&!Cup.won('league')?'<div class="lockn"><span>Win the Province League once and all 77 district cups open.</span><button class="btn b" data-a="lg">Province League</button></div>':''}
     ${shown.length?`<div class="tgrid">${shown.map(c=>{const w=Cup.won(c.id);return`<button class="tcard${w?' w':''}${c.big?' big':''}" data-a="cup:${c.id}"><img alt="" data-t="${c.id}"><b>${c.place}</b><span>${w?'Won':Cup.shut(c.id)?'Locked':Cup.stage(c.id)?'Final next':c.big?'Province cup':'Not won yet'}</span></button>`}).join('')}</div>`:'<p class="empty">No trophies yet. The first one is the Province League. After that every district of Nepal has its own cup.</p>'}</div>`;
    const L=[...ui.querySelectorAll('[data-t]')];(async()=>{for(const e of L){if(run!==this.cupRun||!e.isConnected)return;e.src=trophyPic(e.dataset.t);await tick()}})()},
  cup(id,back){
    const c=CUPS[id],w=Cup.won(id),lock=Cup.shut(id),s=Cup.stage(id),lg=id==='league',k=Kept.get('cup'),mid=k&&k.cup===id;this.cupRun=(this.cupRun||0)+1;mood('far');if(hero)hero.group.visible=false;
    act={back:()=>back?back():screens.cups(c.pr||'won'),go:()=>lg?screens.league():Cup.play(id),again:()=>Lift.start(id,()=>screens.cup(id,back)),big:()=>{const e=$('#shot');if(e)e.classList.toggle('max')},lv:v=>{S.level=+v;save();screens.cup(id,back)},len:v=>{S.len=+v;save();screens.cup(id,back)}};
    const row=n=>{const o=Cup.opp(id,n),done=n<s;return`<div class="leg${n===s?' on':''}"><img alt="" src="${crestURL(o)}"><div><b>${Cup.name(n)}</b><span>${done?'Won':'against '+club(o).name}</span></div></div>`};
    ui.innerHTML=top_(c.n,lock?'':`<button class="btn b" data-a="go">${lg?'Open the league':mid?'Continue match':(w&&!s?'Play again':'Play '+Cup.name(s).toLowerCase())}</button>`)+`<div class="panel sheet cupd"><div class="tbig${w?' w':''}"><img alt="" src="${trophyPic(id,420)}"><b>${c.np}</b><span>${esc(c.why)}</span></div><div>
     ${w?`<button class="shotb" data-a="big" aria-label="Winning picture"><img id="shot" alt="Winning picture"></button><h3>${w.at?'Won on '+dateOf(w.at):'Won'}</h3><div class="facts"><div><span>Club</span><b>${club(w.club).name}</b></div>${w.score?`<div><span>${lg?'Last match':'Final'}</span><b>${w.score.join(' - ')}${w.pens?` (${w.pens.join(' - ')} on penalties)`:''} against ${club(w.opp).name}</b></div>`:''}${w.pts?`<div><span>Points</span><b>${w.pts}</b></div>`:''}<div><span>Times won</span><b>${w.n}</b></div>${w.sc?.length?`<div><span>Goals</span><b>${w.sc.map(q=>`${esc(q[0])} ${q[1]}'${q[2]?` (assist ${esc(q[2])})`:''}`).join('<br>')}</b></div>`:''}</div><button class="btn" data-a="again">See the trophy lift</button>`:''}
     ${lock?`<div class="lockn"><span>${lock}</span></div>`:lg?(w?'':'<p>Finish top of the table after seven rounds.</p>'):`${w?'<h3>Play it again</h3>':'<h3>Two matches to win it</h3>'}<div class="legs">${row(0)}${row(1)}</div><p class="note">If the scores are level after 90 minutes, the match goes to penalties. Lose and the cup starts again from the semi-final.</p>${optRows()}`}</div></div>`;
    if(w)Album.get(id).then(b=>{const e=$('#shot');if(!e)return;if(b){e.src=URL.createObjectURL(b);e.onload=()=>URL.revokeObjectURL(e.src);e.parentNode.classList.add('on')}else e.parentNode.remove()})},
  records(id=S.club){
    mood('far');if(hero)hero.group.visible=false;const run=this.cupRun=(this.cupRun||0)+1,s=squad(id),T=S.stats[id]||[],R=s.map((p,i)=>({p,i,m:0,g:0,a:0,...T[i]})).sort((x,y)=>y.g-x.g||y.a-x.a||x.i-y.i),r=S.record,sum=k=>R.reduce((a,q)=>a+q[k],0),ids=CLUBS.filter(c=>c.id===S.club||S.stats[c.id]);
    act={back:()=>{if(hero)hero.group.visible=true;screens.home()},id:v=>screens.records(v),tro:()=>screens.cups('won','rec')};
    ui.innerHTML=top_('Records',`<div class="pick seg"><button class="on">Players</button><button data-a="tro">Trophies (${Cup.total()})</button></div>`)+`<div class="panel sheet recs">${ids.length>1?`<div class="chips">${ids.map(c=>`<button class="${c.id===id?'on':''}" data-a="id:${c.id}">${c.name}</button>`).join('')}</div>`:''}<div class="sums"><div><b>${r.w}</b>Won</div><div><b>${r.d}</b>Drawn</div><div><b>${r.l}</b>Lost</div><div><b>${sum('g')}</b>Goals</div><div><b>${sum('a')}</b>Assists</div></div>
     <table class="ptab"><thead><tr><th></th><th>Player</th><th>Matches</th><th>Goals</th><th>Assists</th></tr></thead><tbody>${R.map((q,k)=>`<tr class="${k===0&&q.g?'me':''}"><td>${q.p.num}</td><td><img alt="" data-p="${q.i}">${esc(q.p.name)}</td><td>${q.m}</td><td><b>${q.g}</b></td><td><b>${q.a}</b></td></tr>`).join('')}</tbody></table></div>`;
    (async()=>{for(const e of[...ui.querySelectorAll('[data-p]')]){if(run!==this.cupRun||!e.isConnected)return;const i=+e.dataset.p;e.src=portrait(s[i],id,i?kitOf(id,'home'):kitOf(id,'gk'),!i,96);await tick()}})()},
});
