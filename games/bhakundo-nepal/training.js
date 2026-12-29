/* Training: three short drills on a quiet pitch, no clock and no opponent score */
const DRILLS={shoot:{n:'Shooting',d:'You against the keeper. Aim with the stick, hold A for power.',on:[[8,9,10],[0]]},pass:{n:'Passing',d:'Keep the ball away from two chasers. The ring shows who gets the pass.',on:[[4,5,6,7,8,9],[6,7]]},defend:{n:'Defending',d:'Win the ball back. A tackles, B calls a team-mate to press, C slides.',on:[[0,2,3,6],[7,8,9]]},skills:{n:'Skills',d:'Beat the defender. Double-tap, swipe or hold on the empty right side of the screen.',on:[[9],[3]]}};
class Training extends Match{
  constructor(o){super(o);this.tr={kind:o.drill,n:0,tries:0,best:0};const on=DRILLS[o.drill].on;this.all.forEach(p=>p.off=!on[p.t].includes(p.i));this.drill()}
  drill(){
    const k=this.tr.kind,u=this.teams[0],v=this.teams[1];this.dir=[1,-1];this.restart=null;this.taker=null;this.rcv=null;this.buf=null;this.shot=null;this.ended=false;this.b.last=null;this.phase='play';this.pt=0;let own;
    const at=(p,x,z)=>this.place(p,x,z,p.t?-Math.PI/2:Math.PI/2);
    if(k==='shoot'){const x=rnd(24,33),z=rnd(-13,13);at(u[9],x,z);at(u[8],x+rnd(-3,3),z-13);at(u[10],x+rnd(-3,3),z+13);at(v[0],HX-1,0);own=u[9]}
    if(k==='pass'){[[4,-14,16],[5,-10,-3],[6,-2,-15],[7,2,8],[8,12,-9],[9,14,7]].forEach(([i,x,z])=>at(u[i],x,z));at(v[6],4,-3);at(v[7],-1,0);own=u[5]}
    if(k==='defend'){at(u[0],-HX+1,0);at(u[2],-34,-6);at(u[3],-34,6);at(u[6],-24,0);at(v[9],-8,0);at(v[7],-12,14);at(v[8],-11,-14);own=v[9]}
    if(k==='skills'){const z=rnd(-10,10);at(u[9],-12,z);at(v[3],2,z+rnd(-1,1));own=u[9]}
    this.ballAt(own.x+Math.sin(own.dir)*.5,own.z);this.b.own=own;this.b.last=own;own.think=.6;this.ctl=k==='defend'?u[6]:own;this.path=null;this.lines();this.rec=[];this.ev('drill',this.tr)}
  finish(good){if(this.ended)return;this.ended=true;const T=this.tr;T.tries++;if(T.kind!=='pass'){if(good)T.n++}this.ev('drill',T);this.ev(good?'good':'miss',T);this.phase='dead';this.restart={kind:'drill',t:0};this.pt=0}
  arrange(){this.drill()}
  setpiece(){this.finish(false)}
  foul(p,v){this.act(v,'fall',1.2);this.finish(false)}
  goal(t){this.scorer=this.nearest(0,this.b.x,this.b.z);this.excite=1.5;this.ev('net',{s:Math.sign(this.b.x),y:this.b.y,z:this.b.z,v:20});const T=this.tr;this.finish(t===0&&T.kind==='shoot')}
  take(p){const prev=this.b.last;super.take(p);const T=this.tr;if(this.ended)return;
    if(T.kind==='pass'){if(p.t===0){if(prev&&prev!==p&&prev.t===0){T.n++;T.best=Math.max(T.best,T.n);this.ev('drill',T)}}else{this.finish(false);T.n=0}}
    else if(T.kind==='defend'&&p.t===0)this.finish(true);
    else if(T.kind==='skills'&&p.t===1)this.finish(false);
    else if(T.kind==='shoot'&&p.t===1)this.finish(false)}
  step(){this.clock=0;if(this.tr.kind==='skills'&&!this.ended&&this.b.own===this.P(0,9)&&this.P(0,9).x>this.P(1,3).x+2.2&&this.P(0,9).x>-2)this.finish(true);if(this.phase==='dead'){if(Math.abs(this.b.x)>HX)this.netBox(this.b)}super.step();this.clock=0}
  snap(){}
}
/* Turns a replay into a video file: picture plus score line, with match sound */
const Saver={
  type(){if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream)return'';return['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4','video/webm;codecs=vp8,opus','video/webm'].find(t=>MediaRecorder.isTypeSupported(t))||''},
  ok(){return!/claude/.test(location.hostname)&&!!this.type()},
  start(){const m=game.match,g0=m.goals[m.goals.length-1],h=720,w=Math.round(Math.min(W/H,1.9)*h/2)*2,c=this.c=mk(w,h);this.g=c.getContext('2d');this.imgs=[0,1].map(t=>{const i=new Image();i.src=crestURL(m.ids[t]);return i});this.txt=[m.score.join(' - '),m.ids.map(i=>club(i).code),`${g0.p.d.name} ${g0.m}'`];
    const st=c.captureStream(30);try{if(Snd.ctx){this.ad=Snd.ctx.createMediaStreamDestination();Snd.out.connect(this.ad);this.ad.stream.getAudioTracks().forEach(t=>st.addTrack(t))}}catch(e){}
    this.parts=[];const type=this.type();this.rec=new MediaRecorder(st,{mimeType:type,videoBitsPerSecond:6e6});this.rec.ondataavailable=e=>e.data.size&&this.parts.push(e.data);this.rec.start(500);this.live=true},
  frame(){if(!this.live)return;const g=this.g,{width:w,height:h}=this.c,s=R3.domElement,k=Math.min(s.width/w,s.height/h),sw=w*k,sh=h*k;g.drawImage(s,(s.width-sw)/2,(s.height-sh)/2,sw,sh,0,0,w,h);
    g.fillStyle='#0f231e';g.fillRect(32,32,392,64);g.fillStyle='#ffb81c';g.fillRect(176,32,104,64);this.imgs.forEach((im,i)=>im.complete&&g.drawImage(im,i?372:44,42,37,44));label(g,this.txt[1][0],128,67,34,'#fff');label(g,this.txt[1][1],326,67,34,'#fff');label(g,this.txt[0],228,67,38,'#1f1602');
    g.fillStyle='rgba(16,22,30,.8)';g.fillRect(32,104,392,46);label(g,this.txt[2],228,129,28,'#fff',null,370);label(g,'BHAKUNDO NEPAL',w-130,h-34,28,'#ffffff','rgba(0,0,0,.45)')},
  stop(){return new Promise(r=>{if(!this.live)return r(null);this.live=false;this.rec.onstop=()=>{try{this.ad&&Snd.out.disconnect(this.ad)}catch(e){}const t=this.rec.mimeType||this.type(),mp=/mp4/.test(t);r(new File(this.parts,`bhakundo-goal-${Date.now()}.${mp?'mp4':'webm'}`,{type:mp?'video/mp4':'video/webm'}))};this.rec.stop()})},
  async give(f){if(navigator.canShare&&navigator.canShare({files:[f]})&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({files:[f],title:'Bhakundo Nepal'});return true}catch(e){if(e.name==='AbortError')return false}}
    return this.download(f)},
  download(f){const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);return true},
};
