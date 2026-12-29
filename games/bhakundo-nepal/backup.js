/* Goal videos kept in the player's own private GitHub repository. Until a key is entered they wait inside the game (Replays shows both).
   The key never leaves this device except to api.github.com, and nothing here holds one. */
const Backup={
  REPO:'bhakundo-replays',DAYS:7,KEY:'bhakundo.backup',cfg:null,state:'',busy:null,
  get on(){return!!(this.cfg&&this.cfg.key)},
  load(){try{this.cfg=JSON.parse(localStorage[this.KEY]||'null')}catch(e){this.cfg=null}},
  keep(c){this.cfg=c;try{c?localStorage[this.KEY]=JSON.stringify(c):localStorage.removeItem(this.KEY)}catch(e){}},
  async api(path,method='GET',body,key=this.cfg?.key,accept='application/vnd.github+json'){
    let r;try{r=await fetch('https://api.github.com'+path,{method,cache:'no-store',referrerPolicy:'no-referrer',headers:{Authorization:'Bearer '+key,Accept:accept,...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined})}catch(e){throw Object.assign(new Error('offline'),{code:0})}
    if(!r.ok)throw Object.assign(new Error('GitHub '+r.status),{code:r.status});return accept.includes('raw')?r.blob():r.json()},
  /* ---- videos waiting to be sent stay in the browser until GitHub has them ---- */
  db(){return new Promise((ok,no)=>{const q=indexedDB.open('bhakundo-backup',1);q.onupgradeneeded=()=>q.result.createObjectStore('wait',{keyPath:'name'});q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)})},
  async store(mode,f){const d=await this.db();try{return await new Promise((ok,no)=>{const t=d.transaction('wait',mode),q=f(t.objectStore('wait'));t.oncomplete=()=>ok(q&&q.result);t.onerror=t.onabort=()=>no(t.error)})}finally{d.close()}},
  waiting(){return this.store('readonly',s=>s.getAll()).catch(()=>[])},
  time(path){const m=/_(\d{13})\.\w+$/.exec(path);return m?+m[1]:0},
  async add(f,who=''){const t=Date.now(),d=new Date(t),z=n=>String(n).padStart(2,'0'),w=who.normalize('NFKD').replace(/[^\w]+/g,'-').replace(/^-|-$/g,'').toLowerCase()||'goal';
    const name=`${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}_${z(d.getHours())}${z(d.getMinutes())}_${w}_${t}.${/mp4/.test(f.type)?'mp4':'webm'}`;
    const put=()=>this.store('readwrite',s=>s.put({name,t,data:f}));this.err='';
    for(;;){try{await put();break}catch(e){const W=(await this.waiting()).sort((a,b)=>a.t-b.t);if(!W.length||this.on){this.err='No space on this phone to keep the last video';return}await this.drop([W[0].name])}} // full and no GitHub yet: the oldest makes room
    this.quiet()},
  drop(L){return this.store('readwrite',s=>{for(const n of L)s.delete(n)}).catch(()=>{})},
  /* without GitHub the same seven days count for the videos kept in the game */
  async prune(){const old=Date.now()-this.DAYS*864e5,L=(await this.waiting()).filter(w=>w.t<old).map(w=>w.name);if(L.length)await this.drop(L)},
  /* in the background nothing is ever shown; a problem is only noted for the backup screen */
  err:'',quiet(){if(!this.on)this.prune();else this.sync().catch(e=>{this.err=this.why(e)})},
  why(e){return e.code===401?'The GitHub key has expired. Make a new one':e.code===403||e.code===404?'GitHub refused the key':e.code===0?'No internet. It will be sent later':'GitHub did not answer. It will be sent later'},
  /* one at a time; a video saved meanwhile is sent right after */
  sync(){const run=async()=>{for(let i=0;;i++){try{return await this.push()}catch(e){if(e.code!==409&&e.code!==422||i>2)throw e;await new Promise(r=>setTimeout(r,900*(i+1)))}}};return this.busy=(this.busy||Promise.resolve()).catch(()=>{}).then(run)},
  b64(f){return new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]);r.onerror=()=>no(r.error);r.readAsDataURL(f)})},
  /* encoding and sending a video is heavy, so a worker does it and the match keeps its frame rate */
  async blob(path,f){
    const src=`onmessage=async({data:{url,key,f}})=>{try{const b=new Uint8Array(await f.arrayBuffer()),P=['{"encoding":"base64","content":"'];for(let i=0;i<b.length;i+=30720)P.push(btoa(String.fromCharCode.apply(null,b.subarray(i,i+30720))));P.push('"}');let r;try{r=await fetch(url,{method:'POST',referrerPolicy:'no-referrer',headers:{Authorization:'Bearer '+key,Accept:'application/vnd.github+json','Content-Type':'application/json'},body:new Blob(P,{type:'application/json'})})}catch(e){return postMessage({code:0})}postMessage(r.ok?{sha:(await r.json()).sha}:{code:r.status})}catch(e){postMessage({code:-1})}}`;
    const u=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));let w;
    try{const a=await new Promise((ok,no)=>{w=new Worker(u);w.onmessage=e=>ok(e.data);w.onerror=e=>no(new Error('worker'));w.postMessage({url:'https://api.github.com'+path,key:this.cfg.key,f})});if(a.sha)return a.sha;throw Object.assign(new Error('upload'),{code:a.code})}
    catch(e){if(e.code!==undefined&&e.code!==-1)throw e;return(await this.api(path,'POST',{content:await this.b64(f),encoding:'base64'})).sha}
    finally{w?.terminate();URL.revokeObjectURL(u)}},
  async head(){const c=this.cfg,R=`/repos/${c.repo}`;try{return(await this.api(`${R}/git/ref/heads/${c.branch}`)).object.sha}catch(e){if(e.code!==404&&e.code!==409)throw e;
    return(await this.api(`${R}/contents/README.md`,'PUT',{message:'Start',content:btoa('# Bhakundo Nepal goal videos\n\nThe game keeps the last 7 days here and deletes older videos when it is opened.\n'),branch:c.branch})).commit.sha}},
  /* The branch always holds one single commit with this week's videos. A replaced commit leaves no history behind, so deleted videos do not pile up. */
  async push(){
    if(!this.on)return 0;const c=this.cfg,R=`/repos/${c.repo}`,old=Date.now()-this.DAYS*864e5,W=await this.waiting(),fresh=W.filter(w=>w.t>=old);
    // blobs first: slow part, does not touch the branch
    const up=[];for(const w of fresh){w.sha=await this.blob(`${R}/git/blobs`,w.data);up.push({path:'videos/'+w.name,mode:'100644',type:'blob',sha:w.sha,size:w.data.size})}
    const head=await this.head(),commit=await this.api(`${R}/git/commits/${head}`),tree=await this.api(`${R}/git/trees/${commit.tree.sha}?recursive=1`);if(tree.truncated)throw new Error('too many files');
    const files=tree.tree.filter(e=>e.type!=='tree'),gone=files.filter(e=>e.path.startsWith('videos/')&&this.time(e.path)&&this.time(e.path)<old),names=new Set(up.map(e=>e.path)),keep=files.filter(e=>!gone.includes(e)&&!names.has(e.path)).map(({path,mode,type,sha,size})=>({path,mode,type,sha,size}));
    if(up.length||gone.length){
      const all=[...keep,...up].map(({path,mode,type,sha})=>({path,mode,type,sha}));if(!all.length)all.push({path:'README.md',mode:'100644',type:'blob',content:'# Bhakundo Nepal goal videos\n'});
      const t=await this.api(`${R}/git/trees`,'POST',{tree:all}),n=await this.api(`${R}/git/commits`,'POST',{message:`${all.filter(e=>e.path.startsWith('videos/')).length} goal videos`,tree:t.sha,parents:[]});
      if(await this.head()!==head)throw Object.assign(new Error('changed'),{code:409}); // another phone was faster: read again
      await this.api(`${R}/git/refs/heads/${c.branch}`,'PATCH',{sha:n.sha,force:true})}
    if(W.length)await this.store('readwrite',s=>{for(const w of W)s.delete(w.name)});
    this.list=[...keep,...up].filter(e=>e.path.startsWith('videos/')).sort((a,b)=>this.time(b.path)-this.time(a.path));this.keep({...c,seen:Date.now()});this.err='';if($('#rpl'))screens.replays();return up.length},
  /* check the key before keeping it: right account, private repository, allowed to write */
  async connect(key){
    key=key.trim();if(!/^(github_pat_|ghp_)\w{20,}$/.test(key))throw new Error('This does not look like a GitHub key. It starts with github_pat_');
    if(key.startsWith('ghp_'))throw new Error('This key can open all your repositories. Make a fine-grained key for bhakundo-replays only');
    let me,r;try{me=await this.api('/user','GET',0,key)}catch(e){throw new Error(e.code===401?'GitHub does not accept this key. Copy it again':this.why(e))}
    try{r=await this.api(`/repos/${me.login}/${this.REPO}`,'GET',0,key)}catch(e){throw new Error(e.code===404||e.code===403?`This key cannot see ${this.REPO}. Make the repository, then choose it in the key`:this.why(e))}
    if(!r.private)throw new Error(`${this.REPO} is public. Make it private first`);
    const was=this.cfg;this.cfg={key,repo:r.full_name,branch:r.default_branch||'main'};
    try{const sha=(await this.api(`/repos/${r.full_name}/git/ref/heads/${this.cfg.branch}`).catch(e=>{if(e.code===404||e.code===409)return null;throw e}));if(sha)await this.api(`/repos/${r.full_name}/git/blobs`,'POST',{content:'ok',encoding:'utf-8'});else await this.head();await this.sync()}
    catch(e){this.cfg=was;throw new Error(e.code===403||e.code===404?'The key may only read. Set Contents to Read and write':this.why(e))}
    this.keep(this.cfg)},
  async video(e){const t=/mp4$/.test(e.path)?'video/mp4':'video/webm',b=await this.api(`/repos/${this.cfg.repo}/git/blobs/${e.sha}`,'GET',0,this.cfg.key,'application/vnd.github.raw+json');return new File([b],e.path.split('/').pop(),{type:t})},
};
/* every goal video that was saved: on GitHub, or still in the game. Nothing goes to the phone's downloads until Download is pressed */
screens.replays=async(msg='')=>{
  mood('far');if(hero)hero.group.visible=false;const B=Backup,run=screens.rp=(screens.rp||0)+1,here=()=>screens.rp===run&&$('#rpl'),note=m=>{const e=$('#rpm');if(e)e.textContent=m};
  const open=ui.querySelector('#rpl');if(!open)ui.innerHTML=top_('Replays')+'<div class="panel sheet rps"><p class="note" id="rpm" role="status"></p><div id="rpl"><p class="note">Loading</p></div></div>';
  act={back:()=>{screens.rp++;if(hero)hero.group.visible=true;screens.home()},gh:()=>screens.backup()};
  const W=(await B.waiting()).filter(w=>w.t>Date.now()-B.DAYS*864e5);if(!here())return;
  const L=[...W.map(w=>({n:w.name,t:w.t,f:w.data,mb:w.data.size})),...(B.on&&B.list||[]).filter(e=>!W.some(w=>'videos/'+w.name===e.path)).map(e=>({n:e.path.split('/').pop(),t:B.time(e.path),e,mb:e.size}))].sort((a,b)=>b.t-a.t);
  const file=async q=>q.f?new File([q.f],q.n,{type:q.f.type}):B.video(q.e),get=async(i,go)=>{if(screens.rpb)return;screens.rpb=1;note('Opening the video');try{const f=await file(L[+i]);note('');screens.rpb=0;if(screens.rp===run)go(f)}catch(e){screens.rpb=0;note(B.why(e))}};
  act.see=i=>get(i,f=>{screens.rp++;screens.replay(f,()=>screens.replays())});act.dl=i=>get(i,f=>{Saver.download(f);note('Downloaded to this phone')});
  const who=q=>q.n.split('_').slice(2,-1).join(' ').replace(/-/g,' ').replace(/\b\w/g,c=>c.toUpperCase()),day=t=>{const d=new Date(t);return`${d.toLocaleDateString(undefined,{day:'numeric',month:'short'})}, ${d.toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'})}`};
  $('#rpl').innerHTML=(B.on?'':`<div class="lockn"><span>GitHub is not set up yet. Videos stay inside the game on this phone and are not backed up.</span><button class="btn b" data-a="gh">Set up GitHub</button></div>`)+(L.length?L.map((q,i)=>`<div class="rpr"><button class="rpo" data-a="see:${i}"><b>${esc(who(q))}</b><span>${day(q.t)}${q.mb?`, ${(q.mb/1048576).toFixed(1)} MB`:''}, ${q.e?'on GitHub':B.on?'waiting to be sent':'not backed up'}</span></button><button class="btn sm" data-a="dl:${i}">Download</button></div>`).join(''):B.on&&!B.list?(B.err?'':'<p class="empty">Loading from GitHub</p>'):'<p class="empty">No goal videos yet. Press Save replay after a goal and it appears here.</p>')+'<p class="note">Videos are deleted after 7 days. Download the ones you want to keep.</p>';
  note(msg||(B.on?B.err:''));if(B.on&&!screens.rps&&(!B.list||W.length)){screens.rps=1;B.sync().then(()=>{screens.rps=0},e=>{screens.rps=0;B.err=B.why(e);if(here())note(B.err)})}};
screens.backup=msg=>{
  mood('far');if(hero)hero.group.visible=false;const B=Backup,err=m=>{const e=$('#bkm');if(e)e.textContent=m};
  act={back:()=>screens.replays(),list:()=>screens.replays(),go:async()=>{const i=$('#bkk'),b=ui.querySelector('[data-a="go"]');if(b.disabled)return;b.disabled=true;err('Checking the key');try{await B.connect(i.value);i.value='';screens.backup('Backup is on')}catch(e){err(e.message);b.disabled=false}},
    off:()=>{B.keep(null);B.list=null;B.err='';screens.backup('Key removed from this phone')},now:async()=>{err('Sending');try{await B.sync();screens.backup('Everything is up to date')}catch(e){err(B.why(e))}}};
  ui.innerHTML=top_('Goal video backup')+`<div class="panel sheet two">${B.on?`<div><h3>On</h3><p class="note">Every replay you save goes to your private GitHub repository <b>${esc(B.cfg.repo)}</b>. Videos older than 7 days are deleted when the game is opened.</p><div class="pick"><button data-a="now">Send now</button><button data-a="off">Remove key</button></div><p class="note" id="bkm" role="status">${esc(B.err)}</p></div><div><h3>Videos</h3><div class="pick"><button data-a="list">Open Replays</button></div></div>`
   :`<div><h3>GitHub key</h3><input type="password" id="bkk" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="github_pat_"><div class="pick"><button data-a="go">Turn on backup</button></div><p class="note" id="bkm" role="status"></p><p class="note">The key stays in this browser. Never send it to anyone.</p></div><div><h3>Before this</h3><p class="note">1. <a href="https://github.com/new?name=bhakundo-replays&visibility=private" target="_blank" rel="noopener">Make the private repository</a> named bhakundo-replays.</p><p class="note">2. <a href="https://github.com/settings/personal-access-tokens/new?name=Bhakundo+Nepal+replays&expires_in=366&contents=write" target="_blank" rel="noopener">Make the key</a>. Choose Only select repositories, then bhakundo-replays. Contents must say Read and write.</p><p class="note">3. Copy the key and paste it here.</p></div>`}</div>`;
  if(msg)err(msg)};
Backup.load();
addEventListener('online',()=>Backup.quiet());
/* when the game opens: send what is still waiting and clear out last week. ?backup at the end of the address opens the key screen */
{const open=/[?&]backup/.test(location.search),t=setInterval(()=>{if($('#boot')||!ui.firstElementChild)return;clearInterval(t);if(open){history.replaceState(null,'',location.pathname);screens.backup()}else Backup.quiet()},300)}
