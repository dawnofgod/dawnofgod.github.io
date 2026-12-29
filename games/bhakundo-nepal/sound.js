/* Every sound is synthesised: crowd, whistle, madal drum and a bansuri-style flute */
const Snd={
  ctx:null,
  init(){if(this.ctx){if(this.ctx.state==='suspended')this.ctx.resume();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;try{const c=this.ctx=new A(),m=this.out=c.createGain();m.gain.value=.8;const cp=c.createDynamicsCompressor();m.connect(cp);cp.connect(c.destination);
    const n=this.noise=c.createBuffer(1,c.sampleRate*3,c.sampleRate),d=n.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=l*.97+(Math.random()*2-1)*.18;d[i]=l+(Math.random()*2-1)*.12}
    const s=c.createBufferSource();s.buffer=n;s.loop=true;const f=this.cf=c.createBiquadFilter();f.type='bandpass';f.frequency.value=620;f.Q.value=.5;const g=this.cg=c.createGain();g.gain.value=0;s.connect(f);f.connect(g);g.connect(m);s.start();
    this.mus=c.createGain();this.mus.gain.value=.34;this.mus.connect(m);this.apply()}catch(e){this.ctx=null}},
  /* Sayaun Thunga Phulka, opening phrase: recording by the U.S. Navy Band, public domain */
  async anthem(){if(!this.ctx||!S.sound)return;try{this.ab??=await fetch('anthem.mp3').then(r=>r.arrayBuffer()).then(b=>new Promise((y,n)=>this.ctx.decodeAudioData(b,y,n)));if(game.view!=='intro')return;const s=this.an=this.ctx.createBufferSource(),g=this.ag=this.ctx.createGain();s.buffer=this.ab;g.gain.value=.95;s.connect(g);g.connect(this.out);s.start()}catch(e){}},
  anthemOff(){if(this.an){const t=this.ctx.currentTime;this.ag.gain.setTargetAtTime(0,t,.12);try{this.an.stop(t+.6)}catch(e){}this.an=null}},
  apply(){if(this.out)this.out.gain.value=S.sound?.8:0},
  crowd(v){if(this.cg){const t=this.ctx.currentTime;this.cg.gain.setTargetAtTime(.1+v*.5,t,.25);this.cf.frequency.setTargetAtTime(560+v*420,t,.3)}},
  quiet(){if(this.cg)this.cg.gain.setTargetAtTime(.03,this.ctx.currentTime,.3)},
  tone(f0,f1,d,v,type='sine',dest,at=0){const c=this.ctx;if(!c)return;const t=c.currentTime+at,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(dest||this.out);o.start(t);o.stop(t+d+.02)},
  hiss(d,v,f=1800,at=0,dest){const c=this.ctx;if(!c)return;const t=c.currentTime+at,s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain();s.buffer=this.noise;b.type='bandpass';b.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(b);b.connect(g);g.connect(dest||this.out);s.start(t,Math.random()*2);s.stop(t+d)},
  kick(v){this.tone(150,52,.12,clamp(v/40,.12,.7));this.hiss(.05,clamp(v/30,.15,.8),1500)},
  post(){this.tone(920,880,.5,.35,'triangle');this.tone(1480,1450,.3,.2,'sine')},
  click(){this.tone(420,250,.05,.18,'triangle')},
  whistle(n=1){const c=this.ctx;if(!c)return;for(let i=0;i<n;i++){const t=c.currentTime+i*.42,d=i===n-1&&n>1?.75:.3,o=c.createOscillator(),l=c.createOscillator(),lg=c.createGain(),g=c.createGain();o.type='square';o.frequency.value=2350;l.frequency.value=34;lg.gain.value=160;l.connect(lg);lg.connect(o.frequency);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.07,t+.02);g.gain.setValueAtTime(.07,t+d-.05);g.gain.linearRampToValueAtTime(0,t+d);o.connect(g);g.connect(this.out);o.start(t);l.start(t);o.stop(t+d);l.stop(t+d)}},
  roar(){this.hiss(3.2,1.5,760);this.hiss(2.6,1.1,1250);for(let i=0;i<16;i++)this.madal(i%4===0?0:i%2?2:1,i*.17,.9,this.out)},
  madal(k,at,v=.6,dest){dest=dest||this.mus;if(k===0)this.tone(118,74,.34,v,'sine',dest,at);else if(k===1)this.tone(330,262,.13,v*.6,'triangle',dest,at);else this.hiss(.05,v*.5,2600,at,dest)},
  flute(f,at,d,v=.16){const c=this.ctx;if(!c)return;const t=c.currentTime+at,o=c.createOscillator(),o2=c.createOscillator(),g=c.createGain(),l=c.createOscillator(),lg=c.createGain();o.type='sine';o2.type='triangle';o.frequency.setValueAtTime(f*.97,t);o.frequency.exponentialRampToValueAtTime(f,t+.06);o2.frequency.value=f*2;l.frequency.value=5.2;lg.gain.value=f*.007;l.connect(lg);lg.connect(o.frequency);const g2=c.createGain();g2.gain.value=.12;o.connect(g);o2.connect(g2);g2.connect(g);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.05);g.gain.setValueAtTime(v*.85,t+d*.7);g.gain.linearRampToValueAtTime(0,t+d);g.connect(this.mus);for(const q of[o,o2,l]){q.start(t);q.stop(t+d+.05)}},
  /* original tune in a hill-song pentatonic, 6/8 */
  play(on){clearInterval(this.tm);this.tm=0;if(!on||!this.ctx||!S.music||!S.sound)return;const n=[0,293.7,329.6,370,440,493.9,587.3,659.3],T=[[3,2],[4,1],[5,3],[4,2],[3,1],[2,3],[1,2],[2,1],[3,2],[4,1],[3,6],[0,3],[5,2],[6,1],[5,3],[4,2],[5,1],[3,3],[2,2],[3,1],[2,2],[1,1],[1,6],[0,3]],e=.19;let i=0,next=this.ctx.currentTime+.1,beat=0;
    const run=()=>{if(!this.ctx||this.ctx.state!=='running')return;const now=this.ctx.currentTime;if(next<now)next=now+.05;while(next<now+.5){const[k,l]=T[i++%T.length];if(k)this.flute(n[k],next-now,l*e*.95);for(let j=0;j<l;j++,beat++)this.madal([0,2,1,0,1,2][beat%6],next-now+j*e,.5);next+=l*e}};this.tm=setInterval(run,150);run()},
};
