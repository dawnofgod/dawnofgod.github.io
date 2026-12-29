/* An unfinished match is kept on this device: one place for a single match, one for the league. It is written while playing, when the page is hidden and when leaving. */
const Kept={
  KEY:'bhakundo.match',last:0,
  read(){try{return JSON.parse(localStorage[this.KEY]||'{}')||{}}catch(e){return{}}},
  write(a){try{Object.keys(a).length?localStorage[this.KEY]=JSON.stringify(a):localStorage.removeItem(this.KEY)}catch(e){}},
  /* players are stored once in a list; everywhere else they are a number, so the links between them survive */
  pack(m){
    const id=new Map(m.all.map((p,i)=>[p,i])),val=(v,d)=>{if(v===null||typeof v==='string'||typeof v==='boolean')return v;if(typeof v==='number')return Number.isFinite(v)?Math.round(v*1e5)/1e5:{$n:String(v)};if(typeof v!=='object')return undefined;if(id.has(v))return{$p:id.get(v)};if(d>7)throw new Error('deep');if(Array.isArray(v))return v.map(q=>val(q,d+1)??null);return obj(v,d+1)},
      obj=(o,d,skip=[])=>{const r={};for(const k of Object.keys(o))if(!skip.includes(k)){const v=val(o[k],d);if(v!==undefined)r[k]=v}return r};
    return{m:obj(m,0,['o','ev','lv','teams','all','rec','in','buf','late','pend','used','path']),p:m.all.map(p=>obj(p,0))}},
  unpack(m,s){
    const val=v=>{if(v===null||typeof v!=='object')return v;if(Array.isArray(v))return v.map(val);if('$p'in v)return m.all[v.$p];if('$n'in v)return Number(v.$n);const r={};for(const k in v)r[k]=val(v[k]);return r};
    if(s.p.length!==m.all.length)throw new Error('players');m.all.forEach((p,i)=>{for(const k in p)delete p[k];for(const k in s.p[i])p[k]=val(s.p[i][k])});for(const k in s.m)m[k]=val(s.m[k]);m.rec=[];m.path=null;m.buf=m.late=m.pend=null;m.used={};
    if(!m.all.every(p=>isFinite(p.x+p.z+p.dir))||!isFinite(m.b.x+m.b.z)||!m.phase)throw new Error('numbers');return m},
  /* an unfinished match goes with the player to a new club: same score, clock and places on the pitch, the new club's players and shirts */
  follow(){const a=this.read();let ch=0;for(const k in a){const q=a[k],was=[q.home,q.away][q.user],b=S.club;if(was===b)continue;ch=1;try{const old=[q.home,q.away];[q.home,q.away]=old.map(i=>i===was?b:i===b?was:i);[0,1].forEach(t=>{const id=[q.home,q.away][t];if(id===old[t])return;q.state.p.forEach((p,i)=>{if((i/11|0)===t)p.d=JSON.parse(JSON.stringify(squad(id)[i%11]))})});q.state.m.ids=[q.home,q.away];q.kits=pickKits(q.home,q.away);q.gk=undefined}catch(e){delete a[k]}}if(ch)this.write(a)},
  slot:o=>o.league?'league':o.cup?'cup':'single',
  save(){const m=game.match,o=game.o;if(!m||m.tr||game.mode!=='match'||game.view==='intro'||game.over)return;this.last=game.time;
    try{const a=this.read();a[this.slot(o)]={at:Date.now(),home:m.ids[0],away:m.ids[1],user:o.user,league:!!o.league,cup:o.cup,stage:o.stage,venue:o.venue,round:o.league?S.league.round:undefined,level:m.o.level,half:m.o.half,kits:game.kits,gk:game.gkKits,score:m.score,min:m.minute(),ht:m.phase==='over'&&m.half===1,state:this.pack(m)};this.write(a)}catch(e){}},
  drop(o){const a=this.read();delete a[this.slot(o)];this.write(a)},
  /* a league match only fits the round it belongs to */
  get(kind){const q=this.read()[kind];if(!q||!q.state)return null;if(kind==='league'){const L=S.league;if(!L||L.round!==q.round||!L.fix[L.round]?.some(f=>f[0]===q.home&&f[1]===q.away)||L.me!==(q.user?q.away:q.home)){this.drop({league:true});return null}}if(kind==='cup'&&(!CUPS[q.cup]||Cup.stage(q.cup)!==(q.stage||0))){this.drop({cup:q.cup||1});return null}return q},
  newest(){return[this.get('single'),this.get('league'),this.get('cup')].filter(Boolean).sort((a,b)=>b.at-a.at)[0]||null},
  text:q=>`${club(q.home).code} ${q.score.join(' - ')} ${club(q.away).code}, ${q.ht?'half time':q.min==='Pens'?'penalties':q.min+"'"}`,
  play(q){if(q)startMatch({home:q.home,away:q.away,user:q.user,league:q.league||undefined,cup:q.cup,stage:q.stage,venue:q.venue,kits:q.kits,gk:q.gk,level:q.level,half:q.half,saved:q.state}).catch(()=>{this.drop(q);endMatch();screens.home()})},
  /* back on the pitch exactly as it was left, waiting for the player */
  show(){const m=game.match;resetPad();if(m.phase==='goal')m.afterGoal();if(m.phase==='over'){game.paused=true;m.half===1?screens.half():screens.fulltime()}else{game.paused=true;screens.pause()}hud(true)},
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)Kept.save()});addEventListener('pagehide',()=>Kept.save());
