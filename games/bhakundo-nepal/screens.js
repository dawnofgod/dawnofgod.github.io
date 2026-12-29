/* Menus: home, clubs, kit room, squad, league, match sheets */
const ui=$('#ui');let act={};
const ARROW='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="square"><path d="M15 4 7 12l8 8"/></svg>';
ui.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;Snd.init();Snd.click();const[n,...v]=b.dataset.a.split(':');act[n]?.(...v)});
const top_=(t,extra='')=>`<div class="top"><button class="back" data-a="back" aria-label="Back">${ARROW}</button><h2>${t}</h2><span class="sp"></span>${extra}</div>`;
const heroP=id=>{const s=squad(id);return s[9]};
const mood=(v,id=S.club)=>{curView=v;world.build(id)};
const keepScroll=fn=>{const p=ui.querySelector('.panel'),y=p?.scrollTop||0;fn();const q=ui.querySelector('.panel');if(q)q.scrollTop=y};
const TROPHY='<svg class="tro" viewBox="0 0 80 90"><path d="M20 16H7c0 18 8 26 19 27M60 16h13c0 18-8 26-19 27" fill="none" stroke="#d98a10" stroke-width="5"/><path d="M18 8h44c0 28-5 44-22 48C23 52 18 36 18 8z" fill="#ffc02e"/><path d="M40 8h22c0 28-5 44-22 48z" fill="#f09a14"/><path d="M35 54h10v14H35z" fill="#d98a10"/><path d="M24 68h32v12H24z" fill="#c8102e"/><path d="m40 17 3.6 8 8.6.8-6.500 5.800 2 8.600L40 35.600l-7.700 4.600 2-8.600-6.500-5.800 8.600-.8z" fill="#fff6d8"/></svg>';
const PITCH='<svg class="pit" viewBox="0 0 120 80" preserveAspectRatio="xMaxYMid meet"><path d="M46 0h80v80H18z" fill="#3f8f3c"/><path d="M74 0h20L80 80H56z" fill="#4b9e47"/><path d="M121 14H88L80 66h41M120 30h-14l-3 20h17" fill="none" stroke="#fff" stroke-width="2.500"/><path d="M52 58Q70 22 108 38" fill="none" stroke="#ffc02e" stroke-width="3" stroke-dasharray="6 5"/><circle cx="51" cy="60" r="6" fill="#fff"/></svg>';
const LENS=[2,4,6,10];

const screens={
 home(){
  act={train:()=>screens.train(),play:()=>screens.setup(),league:()=>screens.league(),kit:()=>screens.kit(),squad:()=>screens.squad(),clubs:()=>screens.clubs(),set:()=>screens.settings(),how:()=>screens.howto(),full:goFull,wave:()=>{nam=3}};
  const c=club(S.club),p=heroP(S.club);mood('home');view.spin=.22;showHero({p,id:S.club,kit:kitOf(S.club,'home'),size:1024});
  const r=S.record,opp=S.opp&&S.opp!==S.club?S.opp:CLUBS.find(q=>q.id!==S.club).id,L=S.league;ui.innerHTML=`<div class="hub"><div class="brand"><h1>भकुण्डो नेपाल</h1></div>
   <button class="go main" data-a="play"><img class="m1" alt="" src="${crestURL(S.club)}"><i>VS</i><img class="m2" alt="" src="${crestURL(opp)}"><b>Play match</b><span>${c.name} against ${club(opp).name}</span></button>
   <button class="go" data-a="league">${TROPHY}<b>Province League</b><span>${L?L.round>=7?'Season finished':'Round '+(L.round+1)+' of 7':'Start a season'}</span></button>
   <button class="go" data-a="squad"><img class="por" alt="" id="hpor"><b>Squad</b><span>Faces and formation</span></button>
   <button class="go" data-a="kit"><img class="jer" alt="" src="${jerseyThumb({...kitOf(S.club,'home'),sponsor:''},S.club,200).toDataURL()}"><b>Kit room</b><span>Design your jersey</span></button>
   <button class="go" data-a="train">${PITCH}<b>Training</b><span>Shoot, pass, defend</span></button></div>
   <button class="who" data-a="clubs" aria-label="Your club"><img alt="" src="${crestURL(S.club)}"><div style="text-align:left"><b>${c.name} ${c.np}</b><span>${r.w} won, ${r.d} drawn, ${r.l} lost</span><u>Change</u></div></button>
   <div class="star"><b>${esc(p.name)}</b>Number ${p.num}, rated ${rating(p)}</div>
   <div class="corner"><button class="btn sm" data-a="how">Controls</button><button class="btn sm" data-a="set">Settings</button><button class="btn sm" data-a="full">Full screen</button></div>`;
  setTimeout(()=>{const im=$('#hpor'),q=squad(S.club)[7];if(im)im.src=portrait(q,S.club,kitOf(S.club,'home'),false)},60);
 },
 clubs(){
  let id=S.club;act={back:()=>screens.home(),pick:v=>{id=v;draw()},use:()=>{if(S.club!==id){S.club=id;save()}screens.home()}};
  const draw=()=>{const c=club(id),s=squad(id),av=(k,f)=>{const q=s.filter(f);return Math.round(q.reduce((a,p)=>a+p[k],0)/q.length)};mood('clubs',id);showHero({p:heroP(id),id,kit:kitOf(id,'home'),size:1024});nam=1.6;
   const M=(n,v)=>`<div class="meter"><span>${n}</span><i style="--v:${v}%"></i><b>${v}</b></div>`;
   ui.innerHTML=top_('Choose your province',`<button class="btn sm" data-a="use">Play as ${c.name}</button>`)+`<div class="clubinfo"><h2>${c.name} ${c.np}</h2><p>${c.nick}</p>${M('Attack',av('sho',p=>/ST|W/.test(p.role||'')||p.num>=9))}${M('Midfield',av('pas',p=>[6,8,10].includes(p.num)))}${M('Defence',av('def',p=>p.num>=2&&p.num<=5))}<dl style="margin-top:.6em"><dt>Capital</dt><dd>${c.seat}</dd><dt>Ground</dt><dd>${c.ground}</dd></dl></div>
    <div class="crests">${CLUBS.map(q=>`<button class="tile ${q.id===id?'on':''}" data-a="pick:${q.id}"><img alt="" src="${crestURL(q.id)}">${q.name}</button>`).join('')}</div>`};draw();
 },
 kit(){
  const id=S.club;let which='home',slot='c1';view.spin=.3;mood('kit');
  const get=()=>JSON.parse(JSON.stringify(kitOf(id,which))),put=k=>{(S.kits[id]??={})[which]=k;save();draw()};
  const turn=n=>{view.spin+=n};
  act={back:()=>screens.home(),tab:w=>{which=w;draw()},pat:p=>{const k=get();k.pat=p;put(k)},slot:s=>{slot=s;draw()},col:c=>{const k=get();k[slot]=c;put(k)},sp:i=>{const k=get();k.sponsor=SPONSORS[+i];put(k)},
   rand:()=>{const k=get(),q=()=>SWATCHES[Math.random()*SWATCHES.length|0];k.pat=PATTERNS[1+Math.random()*(PATTERNS.length-1)|0][0];k.c1=q();do k.c2=q();while(dist(k.c1,k.c2)<140);do k.c3=q();while(dist(k.c1,k.c3)<120||k.c3===k.c2);k.shorts=Math.random()<.5?k.c1:k.c2;k.socks=Math.random()<.5?k.c1:k.c2;put(k)},
   reset:()=>{if(S.kits[id])delete S.kits[id][which];save();draw()},flip:()=>turn(Math.PI)};
  const draw=()=>keepScroll(()=>{const k=kitOf(id,which),gk=which==='gk';showHero({p:gk?squad(id)[0]:heroP(id),id,kit:k,keeper:gk,size:1024});
   const slots=[['c1','Body'],['c2','Pattern'],['c3','Trim'],['shorts','Shorts'],['socks','Socks']];
   ui.innerHTML=top_('Kit room',`<span>${club(id).name}</span>`)+`<div class="turn" id="turn"></div><div class="kitact"><button class="btn sm" data-a="flip">Turn around</button><button class="btn sm b" data-a="rand">Surprise me</button><button class="btn sm" data-a="reset">Original</button></div>
   <div class="panel kitside"><div class="tabs">${[['home','Home'],['away','Away'],['gk','Keeper']].map(([a,b])=>`<button class="${a===which?'on':''}" data-a="tab:${a}">${b}</button>`).join('')}</div>
   <h3>Colours</h3><div class="slots">${slots.map(([a,b])=>`<button class="${a===slot?'on':''}" data-a="slot:${a}"><i style="background:${k[a]}"></i>${b}</button>`).join('')}</div>
   <div class="sw">${SWATCHES.map(c=>`<button aria-label="${c}" class="${k[slot]===c?'on':''}" style="background:${c}" data-a="col:${c}"></button>`).join('')}<label title="Any colour">+<input type="color" id="anycol" value="${k[slot]}" aria-label="Any colour"></label></div>
   <h3>Pattern</h3><div class="pats">${PATTERNS.map(([a,b])=>`<button class="${a===k.pat?'on':''}" data-a="pat:${a}"><img alt="" data-p="${a}">${b}</button>`).join('')}</div>
   <h3>Shirt sponsor</h3><div class="chips">${SPONSORS.map((s,i)=>`<button class="${s===(k.sponsor||'')?'on':''}" data-a="sp:${i}">${s||'None'}</button>`).join('')}</div><h3>Or type your own</h3><input type="text" id="spon" maxlength="14" value="${esc(k.sponsor||'')}" placeholder="Sponsor name"><p class="note">Every change is saved on this device and worn in your next match.</p></div>`;
   ui.querySelectorAll('[data-p]').forEach(im=>im.src=jerseyThumb({...k,pat:im.dataset.p,sponsor:''},id,110).toDataURL());
   $('#anycol').addEventListener('change',e=>{const q=get();q[slot]=e.target.value;put(q)});$('#spon').addEventListener('change',e=>{const q=get();q.sponsor=e.target.value.trim();put(q)});
   const t=$('#turn');let lx=null;t.addEventListener('pointerdown',e=>{lx=local(e)[0];t.setPointerCapture(e.pointerId)});t.addEventListener('pointermove',e=>{if(lx===null)return;const x=local(e)[0];view.spin+=(x-lx)/W*7;lx=x});t.addEventListener('pointerup',()=>lx=null);t.addEventListener('pointercancel',()=>lx=null)});draw();
 },
 squad(){
  const id=S.club,s=squad(id),R=FORMS[formOf(id)];mood('far');if(hero)hero.group.visible=false;
  act={back:()=>{if(hero)hero.group.visible=true;screens.home()},ed:i=>screens.face(+i),form:f=>{S.forms[id]=f;save();screens.squad()}};
  ui.innerHTML=top_('Squad',`<div class="tabs">${Object.keys(FORMS).map(f=>`<button class="${f===formOf(id)?'on':''}" style="padding:0 .7em" data-a="form:${f}">${f}</button>`).join('')}</div>`)+`<div class="panel squad">${s.map((p,i)=>`<button class="card" data-a="ed:${i}"><img alt="" id="po${i}"><em>${rating(p)}</em><b>${esc(p.name)}</b><span>${p.num}, ${R[i][0]}</span></button>`).join('')}</div>`;
  let i=0;const next=()=>{const im=$('#po'+i);if(!im||i>=s.length)return;im.src=portrait(s[i],id,kitOf(id,i?'home':'gk'),!i);i++;setTimeout(next,8)};next();
 },
 face(i){
  const id=S.club;S.squads[id]??=JSON.parse(JSON.stringify(squad(id)));const p=S.squads[id][i];view.spin=.25;mood('face');
  const set=()=>{save();draw()};act={back:()=>screens.squad(),k:(k,v)=>{p[k]=/skin|hc/.test(k)?+v:v;set()},b:c=>{p.boots=c;set()},shape:()=>{for(const k in p.f)p.f[k]=k==='age'?Math.random():Math.random()*2-1;set()},all:()=>{const r=a=>a[Math.random()*a.length|0];p.hair=r(HAIR)[0];p.hc=Math.random()<.75?0:Math.random()*8|0;p.beard=r(BEARD)[0];p.extra=Math.random()<.5?'none':r(EXTRA)[0];p.skin=Math.random()*7|0;act.shape()},reset:()=>{S.squads[id][i]=baseSquad(id)[i];save();screens.face(i)}};
  const draw=()=>keepScroll(()=>{showHero({p,id,kit:kitOf(id,i?'home':'gk'),keeper:!i,size:2048});const ch=(k,L)=>`<div class="chips">${L.map(([a,b])=>`<button class="${p[k]===a?'on':''}" data-a="k:${k}:${a}">${b}</button>`).join('')}</div>`,sw=(k,L)=>`<div class="chips skins">${L.map((c,j)=>`<button aria-label="${c}" class="${p[k]===j?'on':''}" style="background:${c}" data-a="k:${k}:${j}"></button>`).join('')}</div>`;
   ui.innerHTML=top_('Player face',`<span>${esc(p.name)}</span>`)+`<div class="turn" id="turn"></div><div class="kitact"><button class="btn sm b" data-a="shape">New face shape</button><button class="btn sm" data-a="all">Surprise me</button><button class="btn sm" data-a="reset">Original</button></div>
   <div class="panel kitside"><h3>Name</h3><input type="text" id="nm" maxlength="22" value="${esc(p.name)}"><h3>Shirt number</h3><input type="number" id="nb" min="1" max="99" value="${p.num}"><h3>Hair</h3>${ch('hair',HAIR)}<h3>Hair colour</h3>${sw('hc',HAIRC)}<h3>Skin</h3>${sw('skin',SKIN)}<h3>Beard</h3>${ch('beard',BEARD)}<h3>Extras</h3>${ch('extra',EXTRA.slice(0,4))}<h3>Boots</h3><div class="chips skins">${['#ffffff','#d6ff2e','#ff3d6e','#12181d','#27c4ff','#ff8a00'].map(c=>`<button aria-label="${c}" class="${p.boots===c?'on':''}" style="background:${c}" data-a="b:${c}"></button>`).join('')}</div></div>`;
   $('#nm').addEventListener('change',e=>{p.name=e.target.value.trim()||p.name;set()});$('#nb').addEventListener('change',e=>{p.num=clamp(+e.target.value|0,1,99);set()});
   const t=$('#turn');let lx=null;t.addEventListener('pointerdown',e=>{lx=local(e)[0];t.setPointerCapture(e.pointerId)});t.addEventListener('pointermove',e=>{if(lx===null)return;const x=local(e)[0];view.spin+=(x-lx)/W*7;lx=x});t.addEventListener('pointerup',()=>lx=null)});draw();
 },
 train(){mood('far');if(hero)hero.group.visible=false;act={back:()=>{hero.group.visible=true;screens.home()},go:k=>{const o=CLUBS.filter(c=>c.id!==S.club)[Math.random()*6|0].id;startMatch({home:S.club,away:o,user:0,drill:k})}};
  const dot=(x,y,c)=>`<circle cx="${x}" cy="${y}" r="5" fill="${c}"/>`,ar=(a,b,c,d)=>`<path d="M${a} ${b}L${c} ${d}" stroke="#ffe14a" stroke-width="3" stroke-dasharray="6 5"/>`,ln='<path d="M150 14h36v62h-36M172 32h14v26h-14" fill="none" stroke="#fff" stroke-width="2"/>',pic={shoot:ln+ar(80,50,182,38)+dot(74,51,'#fff')+dot(178,46,'#ffb000'),pass:ar(40,64,90,24)+ar(90,24,150,60)+dot(36,67,'#fff')+dot(90,22,'#fff')+dot(154,62,'#fff')+dot(92,58,'#e0364c')+dot(66,38,'#e0364c'),defend:ln+ar(60,45,96,45)+dot(54,45,'#e0364c')+dot(104,45,'#fff')+dot(124,26,'#fff')+dot(124,64,'#fff')};
  ui.innerHTML=top_('Training')+`<div class="panel sheet drills">${Object.entries(DRILLS).map(([k,d])=>`<button data-a="go:${k}"><svg viewBox="0 0 200 90" preserveAspectRatio="xMidYMid slice">${pic[k]}</svg><b>${d.n}</b><span>${d.d}</span></button>`).join('')}</div>`},
 replay(f){const u=URL.createObjectURL(f),end=()=>{URL.revokeObjectURL(u);ui.innerHTML='';finishGoal()};act={sv:async()=>{if(await Saver.give(f)){const b=ui.querySelector('[data-a="sv"]');if(b)b.textContent='Save again'}},ok:end};ui.innerHTML=`<div class="modal"><div class="box" style="width:min(30em,94%)"><h2>Your goal is ready</h2><video src="${u}" muted autoplay loop playsinline style="width:100%;border-radius:.6em;margin-top:.7em;max-height:12em;background:#000"></video><div class="row"><button class="btn b" data-a="sv">Save video</button><button class="btn" data-a="ok">Back to match</button></div></div></div>`},
 setup(){
  const me=S.club;let opp=S.opp&&S.opp!==me?S.opp:CLUBS.find(c=>c.id!==me).id,home=true;mood('far');if(hero)hero.group.visible=false;
  act={back:()=>{hero.group.visible=true;screens.home()},opp:v=>{opp=v;S.opp=v;draw()},side:v=>{home=v==='h';draw()},lv:v=>{S.level=+v;draw()},len:v=>{S.len=+v;draw()},go:()=>{save();startMatch({home:home?me:opp,away:home?opp:me,user:home?0:1})}};
  const draw=()=>keepScroll(()=>{const h=home?me:opp,a=home?opp:me,k=pickKits(h,a);ui.innerHTML=top_('Play match',`<button class="btn b" data-a="go">Kick off</button>`)+`<div class="panel sheet two"><div><div class="vs"><div><img alt="" src="${crestURL(h)}"><b>${club(h).name}</b><img class="j" alt="" src="${jerseyThumb(k[0],h,220).toDataURL()}"></div><span>vs</span><div><img alt="" src="${crestURL(a)}"><b>${club(a).name}</b><img class="j" alt="" src="${jerseyThumb(k[1],a,220).toDataURL()}"></div></div><p class="note" style="text-align:center">${club(h).ground}, ${club(h).seat}</p></div>
   <div><h3>Opponent</h3><div class="pick">${CLUBS.filter(c=>c.id!==me).map(c=>`<button aria-label="${c.name}" class="${c.id===opp?'on':''}" data-a="opp:${c.id}"><img alt="" src="${crestURL(c.id)}"></button>`).join('')}</div>
   <h3>Where</h3><div class="pick"><button class="${home?'on':''}" data-a="side:h">At home</button><button class="${home?'':'on'}" data-a="side:a">Away</button></div>${optRows()}</div></div>`});draw();
 },
 league(){
  mood('far');if(hero)hero.group.visible=false;const L=S.league;act={back:()=>{hero.group.visible=true;screens.home()},new:()=>{newLeague();screens.league()},go:()=>{const f=myFix();startMatch({home:f[0],away:f[1],user:f[0]===S.league.me?0:1,league:true})},rest:()=>{simRound();screens.league()},lv:v=>{S.level=+v;save();screens.league()},len:v=>{S.len=+v;save();screens.league()}};
  if(!L){ui.innerHTML=top_('Province League')+`<div class="panel sheet two"><div><h3>All seven provinces, one title</h3><p>You play every other province once, over seven rounds with one week off. Three points for a win, one for a draw.</p><p>You will play as ${club(S.club).name}.</p><button class="btn b" data-a="new">Start the season</button></div><div>${optRows()}</div></div>`;return}
  const T=table(),done=L.round>=7,f=done?null:myFix(),last=L.res.filter(r=>r.r===L.round-1);
  ui.innerHTML=top_('Province League',done?'<button class="btn b" data-a="new">New season</button>':f?'<button class="btn b" data-a="go">Play round '+(L.round+1)+'</button>':'<button class="btn b" data-a="rest">Play the round without you</button>')+`<div class="panel sheet two"><div><table><thead><tr><th></th><th>Club</th><th>P</th><th>W</th><th>D</th><th>L</th><th>GD</th><th>Pts</th></tr></thead><tbody>${T.map((t,i)=>`<tr class="${t.id===L.me?'me':''}"><td>${i+1}</td><td><img alt="" src="${crestURL(t.id)}">${club(t.id).name}</td><td>${t.p}</td><td>${t.w}</td><td>${t.d}</td><td>${t.l}</td><td>${t.gf-t.ga}</td><td>${t.pts}</td></tr>`).join('')}</tbody></table></div>
   <div>${done?`<h3>${T[0].id===L.me?'बधाई छ! You are champions of Nepal':club(T[0].id).name+' win the title'}</h3><img alt="" style="height:9em" src="${crestURL(T[0].id)}">`:f?`<h3>Round ${L.round+1} of 7</h3><div class="vs">${f.map(q=>`<div><img alt="" src="${crestURL(q)}"><b>${club(q).name}</b></div>`).join('<span>vs</span>')}</div><p class="note" style="text-align:center">${club(f[0]).ground}, ${club(f[0]).seat}</p>`:`<h3>Round ${L.round+1} of 7</h3><p>${club(L.me).name} have this week off.</p>`}
   ${last.length?`<h3>Last round</h3>${last.map(r=>`<div class="fix"><span>${club(r.h).name}</span><b>${r.s[0]} - ${r.s[1]}</b><span>${club(r.a).name}</span></div>`).join('')}`:''}${done?'':optRows()}</div></div>`;
 },
 settings(){
  act={back:()=>screens.home(),snd:()=>{S.sound=!S.sound;Snd.apply();Snd.play(S.music);save();screens.settings()},mus:()=>{S.music=!S.music;Snd.play(S.music);save();screens.settings()},q:v=>{S.quality=v;save();setTier(v==='low'?0:2);screens.settings()},lv:v=>{S.level=+v;save();screens.settings()},len:v=>{S.len=+v;save();screens.settings()}};mood('far');if(hero)hero.group.visible=false;act.back=()=>{hero.group.visible=true;screens.home()};
  const o=(a,on,t)=>`<button class="${on?'on':''}" data-a="${a}">${t}</button>`;
  ui.innerHTML=top_('Settings')+`<div class="panel sheet two"><div><h3>Sound effects and crowd</h3><div class="pick">${o('snd',S.sound,S.sound?'On':'Off')}</div><h3>Menu music</h3><div class="pick">${o('mus',S.music,S.music?'On':'Off')}</div><h3>Graphics</h3><div class="pick">${[['auto','Automatic'],['high','Best looking'],['low','Smoothest']].map(([a,b])=>o('q:'+a,S.quality===a,b)).join('')}</div></div><div>${optRows()}<p class="note">All players and sponsors are fictional. Anthem recorded by the U.S. Navy Band (public domain). Progress is saved on this device only.</p></div></div>`;
 },
 loading(o,ks){const s=(id,k)=>`<div class="side" style="--c:${k.c1};--t:${lum(k.c1)>.55?'#20060b':'#fff'}"><img alt="" src="${crestURL(id)}"><h2>${club(id).name}</h2><span>${club(id).np}</span></div>`;ui.innerHTML=`<div class="full">${s(o.home,ks[0])}${s(o.away,ks[1])}<div class="mid"><b class="k" style="font-size:1.3em">${club(o.home).ground}, ${club(o.home).seat}</b><div class="bar"><i id="lb"></i></div></div></div>`},
 progress(v){const b=$('#lb');if(b)b.style.width=v*100+'%'},
 howto(done){const old=ui.innerHTML,oa=act;act={ok:()=>{act=oa;if(done){ui.innerHTML='';done()}else screens.home()}};
  ui.innerHTML=(done?'':old)+`<div class="modal"><div class="box"><div class="strip"></div><h2>Controls</h2><div class="how"><b>&#9679;</b><span>Left thumb moves your player. Push all the way out to sprint.</span><b>A</b><span>Shoot. Hold longer for more power, aim with the stick. Without the ball, slide tackle.</span><b>B</b><span>Tap to pass where the yellow pointer shows, hold for a through ball. Without the ball, hold to press and win it back.</span><b>C</b><span>Cross or lofted ball. Without the ball, switch player.</span></div><p class="note">On a keyboard: arrow keys or WASD, Shift to sprint, J, K and L for A, B and C.</p><div class="row"><button class="btn b" data-a="ok">Got it</button></div></div></div>`},
 pause(){act={res:()=>{ui.innerHTML='';game.paused=false},how:()=>screens.howto(()=>screens.pause()),quit:()=>{const lg=game.o.league;endMatch();lg?screens.league():screens.home();Snd.play(true)}};const m=game.match;if(m.tr){act.dr=k=>startMatch({...game.o,drill:k});act.quit=()=>{endMatch();screens.train();Snd.play(true)}}ui.innerHTML=`<div class="modal"><div class="box"><div class="strip"></div><h2>Paused</h2>${m.tr?`<h3 style="text-align:center;margin:1em 0 .5em">Change drill</h3><div class="pick" style="justify-content:center">${Object.entries(DRILLS).map(([k,d])=>`<button class="${k===m.tr.kind?'on':''}" data-a="dr:${k}">${d.n}</button>`).join('')}</div>`:sheet(m)}<div class="row"><button class="btn b" data-a="res">Resume</button><button class="btn" data-a="how">Controls</button><button class="btn r" data-a="quit">${game.match.tr?'End training':'Leave match'}</button></div></div></div>`},
 half(){if(!game.match)return;act={go:()=>{ui.innerHTML='';game.match.rec=[];game.match.second();game.snap=true;game.paused=false;wipe();hud(true);Snd.whistle(1)}};resetPad();ui.innerHTML=`<div class="modal"><div class="box"><div class="strip"></div><h2>Half time</h2>${sheet(game.match)}<div class="row"><button class="btn b" data-a="go">Second half</button></div></div></div>`},
 fulltime(){const m=game.match;if(!m)return;resetPad();const u=m.user,a=m.score[u],b=m.score[1-u],o=game.o;S.record[a>b?'w':a<b?'l':'d']++;S.record.gf+=a;if(o.league)simRound(m.score.slice());save();
  act={ok:()=>{endMatch();o.league?screens.league():screens.home();Snd.play(true)},again:()=>startMatch(o)};
  ui.innerHTML=`<div class="modal"><div class="box"><div class="strip"></div><h2>${a>b?'जित! You win':a<b?'Full time, a defeat':'Full time, honours even'}</h2>${sheet(m)}<div class="row"><button class="btn b" data-a="ok">${o.league?'See the table':'Continue'}</button>${o.league?'':'<button class="btn" data-a="again">Play again</button>'}</div></div></div>`},
};
const optRows=()=>`<h3>Difficulty</h3><div class="pick">${LEVELS.map((l,i)=>`<button class="${S.level===i?'on':''}" data-a="lv:${i}">${l.n}</button>`).join('')}</div><h3>Match length</h3><div class="pick">${LENS.map(l=>`<button class="${S.len===l?'on':''}" data-a="len:${l}">${l} min</button>`).join('')}</div>`;
function sheet(m){const p=m.st[0].poss/((m.st[0].poss+m.st[1].poss)||1)*100|0,G=t=>m.goals.filter(g=>g.t===t).map(g=>`${esc(g.p.d.name)}${g.og?' (og)':''} ${g.m}'`).join('<br>');return`<div class="big"><img alt="" src="${crestURL(m.ids[0])}"><b>${m.score.join(' - ')}</b><img alt="" src="${crestURL(m.ids[1])}"></div><div class="scorers"><div>${G(0)}</div><div>${G(1)}</div></div><div class="stats">${[['Shots','shots'],['On target','on'],['Corners','corners'],['Fouls','fouls']].map(([n,k])=>`<div><b>${m.st[0][k]}</b><span>${n}</span><b>${m.st[1][k]}</b></div>`).join('')}<div><b>${p}%</b><span>Possession</span><b>${100-p}%</b></div></div>`}

/* league: circle method over seven rounds, one club rests each round */
function newLeague(){const ids=CLUBS.map(c=>c.id).sort(()=>Math.random()-.5);ids.push(null);const F=[];for(let r=0;r<7;r++){const R=[];for(let i=0;i<4;i++){const a=ids[i],b=ids[7-i];if(a&&b)R.push((r+i)%2?[a,b]:[b,a])}F.push(R);ids.splice(1,0,ids.pop())}S.league={me:S.club,round:0,fix:F,res:[]};save()}
const myFix=()=>S.league.fix[S.league.round]?.find(f=>f.includes(S.league.me));
function simRound(score){const L=S.league,g=(a,b)=>{let l=Math.exp(-Math.max(.35,1.35+(a-b)*.07)),k=0,p=1;do{k++;p*=Math.random()}while(p>l);return k-1};for(const[h,a]of L.fix[L.round]){const mine=h===L.me||a===L.me;if(mine&&!score)continue;const A=teamRating(h),B=teamRating(a);L.res.push({r:L.round,h,a,s:mine?score:[g(A+2,B),g(B,A+2)]})}L.round++;save()}
function table(){const T={};CLUBS.forEach(c=>T[c.id]={id:c.id,p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0});for(const{h,a,s}of S.league.res)[[h,s[0],s[1]],[a,s[1],s[0]]].forEach(([i,f,g])=>{const t=T[i];t.p++;t.gf+=f;t.ga+=g;if(f>g){t.w++;t.pts+=3}else if(f<g)t.l++;else{t.d++;t.pts++}});return Object.values(T).sort((x,y)=>y.pts-x.pts||(y.gf-y.ga)-(x.gf-x.ga)||y.gf-x.gf)}
function goFull(){const d=document.documentElement;(d.requestFullscreen?d.requestFullscreen():Promise.reject()).then(()=>screen.orientation?.lock?.('landscape')).catch(()=>{})}

/* ---- boot ---- */
(async()=>{
  layout();addEventListener('resize',layout);const bar=v=>$('#bootbar').style.width=v+'%';
  if(!window.THREE){$('#bootmsg').textContent='The 3D engine did not load. Check your connection and reload.';return}
  await Promise.race([Promise.all([document.fonts.load('700 20px Khand','अAक'),document.fonts.load('400 16px Mukta','अA')]),new Promise(r=>setTimeout(r,3500))]).catch(()=>{});bar(30);await tick();
  const dc=mk(144,36);dhaka(dc.getContext('2d'),0,0,144,36,['#fff6ea','#c8102e','#0f3a99','#f2a20b','#0c7a43'],4);document.documentElement.style.setProperty('--dhaka',`url(${dc.toDataURL()})`);
  try{initGL()}catch(e){$('#bootmsg').textContent='This browser cannot show 3D graphics. Try Chrome or Safari.';return}
  bar(55);await tick();bindInput();world.build(S.club);bar(85);await tick();screens.home();R3.compile(scene,cam);bar(100);requestAnimationFrame(frame);
  setTimeout(()=>{const b=$('#boot');b.style.opacity=0;setTimeout(()=>b.remove(),400)},150);
  addEventListener('pointerdown',()=>{Snd.init();if(game.mode==='menu'&&!Snd.tm)Snd.play(true)},{once:true});
})();
