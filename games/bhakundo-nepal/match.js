/* Match simulation: 60 steps a second, 11 v 11 */
/* ---- GAME FEEL: every value to tune is here ----
   Written in real metres and seconds for a 105 m field; UNIT converts them to this pitch (2*HX long), so they still fit if the pitch size changes. */
const FEEL={
  // ---- controls ----
  STICK_DEAD:.10,       // centre of the stick that does nothing
  INPUT_BUFFER:.30,     // a button pressed this long before the ball arrives, or before a move ends, is kept and played at the touch
  AIR_BUFFER:.9,        // the same for a ball in the air, where the wait is longer
  HOLD:.24,             // B or C held longer than this counts as a hold
  HOLD_FULL:.7,         // B held this long gives the firmest pass
  DOUBLE_TAP:.26,       // two taps on the right side within this time are a skill
  FIRM_PRESS:.16, TAP_WAIT:.2, // B: a press this long passes at once; after a quicker tap, wait this long for a second one
  TAP_BURST:.6, BURST:1.12, BURST_DRIBBLE:.97, // quick B taps: sprint each tap buys, its speed, speed kept on the ball
  // ---- running, m/s and m/s2 ----
  JOG:4.9, RUN:6.4, SPRINT:8.4,
  DRIBBLE:.85,          // speed kept while on the ball
  PACE_SPREAD:.0025,    // extra speed for each pace point above 78
  ACCEL:14, ACCEL_FADE:.72, // push from standing, and how much of it is gone at full speed
  DECEL:15, BRAKE:19,   // easing off, and planting the feet for a sharp turn
  TURN_JOG:10.5, TURN_SPRINT:3.1, // how fast the running direction can bend, radians a second, slow and at full sprint
  CUT_FROM:.7, CUT_SLOW:.9, // turns sharper than this (radians) cost speed, up to this share for a full about-turn
  TURN:9,               // how fast the body turns to face the run
  LEAN:.8, LEAN_MAX:.34, // banking into turns
  STAMINA_DRAIN:.075, STAMINA_BACK:.035, TIRED:.88, // each second of sprint and of jogging, sprint speed left when empty
  // ---- body contact ----
  BODY:.74, SHOVE:.55, SHOULDER:5.5, SHIELD:.4, // width, bounce between two players, push for a loose ball, share of tackles that still work from behind
  // ---- ball ----
  BALL_FRICTION:12,     // grass drag, m/s lost each second
  GRAVITY:11.5, BOUNCE:.56, BOUNCE_GRIP:.88, BOUNCE_MIN:1.1, // height kept in a bounce, speed kept, slowest bounce
  AIR_DRAG:.0106,       // slows a fast ball in the air, per metre
  MAGNUS:.055, SPIN_FADE:.35, // sideways bend for each unit of spin, spin lost each second
  // dribbling: the ball rolls on its own and is tapped ahead
  FOOT:.46, POCKET_MIN:.12, POCKET_MAX:1.25, POCKET_BURST:1.35, POCKET_CLOSE:.05, // m: at the foot, extra distance of a tap jogging and sprinting, more in a burst
  PULL:95, PULL_MAX:70, CONTROL:1.9, LOSE:3.2, // soft pull to the feet, its limit, radius where it works, distance at which the ball is lost
  FIRST_TOUCH:2.6, TRAP_TIME:.28, // m/s of the first touch toward the stick, and how long the turn is easier after it
  // ---- passing ----
  PASS_ARRIVAL_V:4, FIRM_ARRIVAL_V:9, // ball speed when it reaches the target: tap, long hold
  MIN_PASS_V:11, MAX_PASS_V:30,
  PASS_CONE:75,         // a team-mate this many degrees off your stick can still get the pass
  PASS_ASSIST:.35,      // share of the choice made by distance, space and runs; the rest is your stick
  PASS_HOMING:1.8,      // how strongly a pass bends to the receiver's feet, radians per second
  // ---- shooting, m/s. Measured full-power kicks by good players are about 25 to 32 m/s; the hardest carry about half a pitch
  SHOT_MIN:14, SHOT_MAX:27, // quick tap and full bar, for a shooter rated 80
  SHOT_SKILL:.12,       // extra m/s at full bar for each shooting point above 80
  SHOT_RANGE:36,        // A aims at goal from this close (m); further out it is a long ball
  SHOT_ASSIST:.35, POST:.8, // pull toward the near or far post, and where that is (1 is the post itself)
  LONG_KICK:24.5,       // full-bar long ball
  HEADER_V:13, VOLLEY_V:21, AIR_REACH:1.15,
  SWIPE_SPIN:10, SWIPE_FAST:2.6, // set pieces: spin of the roundest swipe, swipe speed (screen heights a second) for full power
  PEN_SAVE:.85,         // penalty save chance when the side is right (wrong side: never)
  // ---- defending ----
  STEAL_REACH:3.4, STEAL_CHANCE:.88, // standing tackle
  PRESS_TAP:1.4,        // seconds a team-mate presses after a tap on B
  RUSH_RANGE:36, SMOTHER:9, // keeper: how far from goal he can be called out, chance a second to take the ball at the feet
  SWITCH_WAIT:.8, SWITCH_GAIN:.35, // automatic switch: rest between two, seconds the new player must be quicker
  // ---- skills ----
  SKILL_WAIT:2.6, SKILL_NEAR:2.5, SKILL_CHANCE:.72, // automatic ones
  TRICK_NEAR:3.4, TRICK_CHANCE:.8, TRICK_WAIT:.8, TRICK_BURST:.55, // yours: reach on a defender, chance to beat him, rest between moves, sprint out of the move
  TRICK_REPEAT:.3,      // chance lost when moves are repeated within 3 s
  KNOCK_MIN:11, KNOCK_MAX:17.5, KNOCK_RUN:1.2, // tap: speed of the ball standing and sprinting, seconds of sprint after it
  RAINBOW_UP:6.8, RAINBOW_ON:2.7, // rise, and how much faster than the player it travels
  CLOSE:.66, CLOSE_TURN:14, CLOSE_SAFE:.6, // hold: speed kept, turning, share of tackles shielded
  SKILL_SHOT_V:24,
  // ---- receiving ----
  LOOK_AHEAD:.35,       // seconds of ball travel the receiver runs to
  STICK_SHARE:.7,       // your stick against the pull to the ball
  ASSIST_RADIUS:45,     // help ends when the ball is this far away, m
  PASS_AND_GO:[1,2],    // seconds the passer keeps moving into space
  // ---- camera ----
  CAM_UP:13.6, CAM_BACK:38, CAM_AIM:3.5, CAM_FOV:28, // units: height, distance to the ball, aim this far in front of it, lens
  CAM_LEAD:.35, CAM_LEAD_MAX:9, // seconds ahead of the ball's movement, and the most that can be
  CAM_SPRING:5.5, CAM_DAMP:1, // stiffness, and damping (1 stops without swinging)
  CAM_ZOOM:.2, CAM_ZOOM_V:1.7, // extra distance for long balls, goal kicks and fast breaks, and how fast it comes
  CAM_SMOOTH:7,         // cuts between play and other views
  // ---- team shape, shares of the half pitch ----
  LINES:[.58,.46], FOLLOW:[.8,.64], SHIFT:[.14,-.14], // [with the ball, without]: depth of the formation, how far it slides with the ball, push up or drop
  RUN_ON:.34, RUN_OFTEN:.9, // forward runs: how far beyond the shape, how many each second
  AI_FIRM:.6,            // how hard computer players hit longer passes
  AI_THROUGH:.75, AI_FORWARD:.8, // how often computer players play it behind the defence, how much they look forward
  // ---- support, runs and the defensive line ----
  SUPPORT:[9,14], SUPPORT_EACH:.35, // m from the ball carrier for the three nearest team-mates, seconds between new choices of spot
  OVERLAP:.8, OVERLAP_AHEAD:11, // how often a full-back runs outside a winger on the ball, how far past him
  STRETCH:.75,          // how close forwards stay to the last defender
  OUTLET:.05,           // strikers wait no deeper than this when defending (0 is halfway)
  ONSIDE:.45,           // m that runners stay behind the last defender until the pass is played
  EARLY:.2,             // share of runs that start a moment too soon and can be caught offside
  LINE_GAP:7, LINE_UP:4.5, LINE_DROP:4, // m: back line behind the ball, step up together to play offside, drop when the ball carrier is free
  TRACK:19, TRACK_ON:.85, // m from goal where every attacker is picked up, how tightly
  // ---- goalkeeper ----
  GK_OUT:.32, GK_MAX:4.8, GK_FAR:1.8, // comes out by this share of the ball's distance to goal, at most this far (m); stays this close for a shooter 27 m away, who could lob him
  GK_RUSH:21, GK_SMOTHER:3, // goes out alone against a lone attacker from this far (m), chance a second to take the ball at his feet
  GK_CATCH:20,          // m/s: slower shots close to him are caught, harder ones are pushed wide
  GK_WAIT:[.45,1.0],    // seconds before he rolls or kicks it out
  // ---- rules ----
  OFFSIDE_SLACK:.25,    // m of benefit for the attacker
  FOUL_BEHIND:.85, FOUL_STAND:.22, // slide from behind, failed standing tackle from behind
  RED_LAST:.6, YELLOW_BEHIND:.5, YELLOW_FRONT:.14, // red for bringing down a man through on goal, yellow from behind and from the front
  // ---- legs: metres covered in one full stride = STRIDE + STRIDE_GROW * speed
  STRIDE:1.2, STRIDE_GROW:.36, LEG:.84,
  MAX_DT:.05            // longest frame that is simulated
};
const UNIT=2*HX/105;
const damp=(a,b,rate,dt)=>a+(b-a)*(1-Math.exp(-rate*dt));
/* pass speed that arrives at PASS_ARRIVAL_V after l units of grass, and the time it takes */
const passSpeed=(l,arrive=FEEL.PASS_ARRIVAL_V)=>clamp(Math.sqrt((arrive*UNIT)**2+2*FEEL.BALL_FRICTION*UNIT*l),FEEL.MIN_PASS_V*UNIT,FEEL.MAX_PASS_V*UNIT);
const passTime=(l,arrive)=>{const v=passSpeed(l,arrive),a=FEEL.BALL_FRICTION*UNIT;return(v-Math.sqrt(Math.max(0,v*v-2*a*l)))/a};
const PASS_REACH=((FEEL.MAX_PASS_V**2-FEEL.PASS_ARRIVAL_V**2)/(2*FEEL.BALL_FRICTION))*UNIT;
const strideLen=v=>FEEL.STRIDE*UNIT+FEEL.STRIDE_GROW*v;
/* The match always advances in equal 1/60 s steps; the screen blends between them, so speed is the same on every phone. */
const DT=1/60,G9=FEEL.GRAVITY;
const angDiff=(a,b)=>{let d=(a-b)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d};
const hyp=Math.hypot, rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const LEVELS=[{n:'Easy',sp:.84,think:.7,err:2.3,press:.4,gk:-.16,help:3},{n:'Normal',sp:.92,think:.45,err:1.55,press:.7,gk:-.04,help:2.2},{n:'Hard',sp:1.0,think:.24,err:.8,press:1,gk:.04,help:1.5},{n:'Legend',sp:1.04,think:.16,err:.55,press:1.2,gk:.08,help:1}];

class Match{
  /* o:{home,away,user:0|1|-1,level,half:seconds,ev(name,data)} */
  constructor(o){
    this.o=o;this.ev=o.ev||(()=>{});this.lv=LEVELS[o.level??1];this.user=o.user;this.ids=[o.home,o.away];this.t=0;this.half=1;this.clock=0;this.score=[0,0];this.goals=[];
    this.st=[0,1].map(()=>({shots:0,on:0,poss:0,pass:0,fouls:0,corners:0}));this.dir=[1,-1];this.cards=[];this.lost=0;this.added=0;this.back=[0,0];this.ofl=[1,1];
    this.teams=this.ids.map((id,t)=>squad(id).map((d,i)=>({t,i,d,role:FORMS[formOf(id)][i][0],hx:FORMS[formOf(id)][i][1],hz:FORMS[formOf(id)][i][2],x:0,z:0,y:0,vx:0,vz:0,dir:0,ph:rnd(6),sp:0,act:'',at:0,ad:1,side:rnd()<.78?-1:1,cool:0,stun:0,stam:1,think:rnd(.3),run:0,y1:0,off:false,tx:0,tz:0,spd:FEEL.RUN*UNIT*(1+(d.pac-78)*FEEL.PACE_SPREAD),state:'',trap:0,pg:0,pgz:0,wob:rnd(6)})));
    this.all=[...this.teams[0],...this.teams[1]];
    this.b={x:0,y:.15,z:0,vx:0,vy:0,vz:0,own:null,last:null,spin:0,kick:0,rx:0,rz:0};
    this.in={x:0,z:0,m:0,sprint:false,A:0,B:0,C:0,H:0};this.buf=null;this.ctl=null;this.rcv=null;this.pow=0;this.rec=[];this.excite=.2;
    this.kickoff(0);
  }
  /* the pass being received; ball and player always carry the same information */
  get rcv(){return this._rcv||null}
  set rcv(v){if(this._rcv)this._rcv.p.state='';this._rcv=v;if(v)v.p.state='RECEIVE_BALL';this.b.intendedReceiver=v?v.p:null}
  P(t,i){return this.teams[t][i]}
  live(t){return this.teams[t].filter(p=>!p.off)}
  act(p,a,d){p.act=a;p.at=0;p.ad=d}
  goalX(t){return this.dir[t]*HX}
  /* ---- restarts ---- */
  place(p,x,z,d){p.x=clamp(x,-HX-1.5,HX+1.5);p.z=clamp(z,-HZ-1.5,HZ+1.5);p.vx=p.vz=0;p.sp=0;if(d!==undefined)p.dir=d;p.act='';p.stun=0;p.cool=0;p.y=0}
  ballAt(x,z){Object.assign(this.b,{x,y:.15,z,vx:0,vy:0,vz:0,own:null,spin:0});this.b.kick++}
  kickoff(t){
    this.restart={kind:'kickoff',t};this.ballAt(0,0);
    for(const p of this.all)if(!p.off){const d=this.dir[p.t];this.place(p,(p.role==='GK'?-.96:Math.min(p.hx*.62-.2,-.03))*HX*d*(p.role==='GK'?1:.95),p.hz*HZ*d*.85,d>0?Math.PI/2:-Math.PI/2)}
    const f=this.live(t).filter(p=>p.hx>.2).concat(this.live(t).slice(-2)),d=this.dir[t],a=f[0],c=f.find(q=>q!==a);
    this.place(a,-.55*d,0,d>0?Math.PI/2:-Math.PI/2);this.place(c,-2.5*d,-6*d,0);for(const p of this.live(1-t))if(hyp(p.x,p.z)<9.5)p.x=-10*this.dir[p.t];
    this.taker=a;this.b.own=a;this.phase='set';this.pt=0;this.setCtl();this.ev('kickoff',t);
  }
  setpiece(kind,t,x,z){
    this.restart={kind,t,x,z};this.phase='dead';this.pt=0;this.b.own=null;this.buf=null;
    if(kind==='corner')this.st[t].corners++;this.ofs=null;this.lost+=.5;if(!(kind==='free'||kind==='penalty'))this.rush=false;this.ev(kind,t);
  }
  arrange(){
    const {kind,t,x,z}=this.restart,d=this.dir[t],gx=d*HX;let bx=x,bz=z;
    if(kind==='throw')bz=Math.sign(z)*(HZ-.05);if(kind==='corner'){bx=d*(HX-.35);bz=Math.sign(z)*(HZ-.35)}if(kind==='goalkick'){bx=-d*(HX-5.5*UNIT);bz=Math.sign(z||1)*4}if(kind==='penalty'){bx=d*(HX-11*UNIT);bz=0}
    this.ballAt(bx,bz);const L=this.live(t),O=this.live(1-t);let tk;
    if(kind==='goalkick')tk=L.find(p=>p.role==='GK')||L[0];
    else if(kind==='penalty'){const q=L.filter(p=>p.role!=='GK').sort((a,b)=>b.d.sho-a.d.sho);tk=q[this.so?this.so.k[t]%q.length:0]}
    else tk=L.filter(p=>p.role!=='GK').sort((a,b)=>hyp(a.x-bx,a.z-bz)-hyp(b.x-bx,b.z-bz))[0];
    // everyone jumps to a sensible shape behind a quick cut
    for(const p of this.all)if(!p.off&&p!==tk){this.shape(p,t);this.place(p,p.tx,p.tz)}
    if(kind==='corner'){const s=Math.sign(bz);const spots=[[6,-1],[8.5,3],[5,5],[11,-4],[14,1],[19,-6]];const at=L.filter(p=>p!==tk&&p.role!=='GK').sort((a,b)=>b.hx-a.hx),df=O.filter(p=>p.role!=='GK').sort((a,b)=>a.hx-b.hx);at.slice(0,6).forEach((p,i)=>this.place(p,d*(HX-spots[i][0]),-s*spots[i][1]));df.slice(0,7).forEach((p,i)=>{const q=spots[i]||[3,-3];this.place(p,d*(HX-q[0]+1.6),-s*q[1]+(i%2?1.2:-1))})}
    if(kind==='penalty'){let i=0;for(const p of this.all)if(!p.off&&p!==tk&&p.role!=='GK'){this.place(p,d*(HX-19-(i%3)*1.4),((i++)-9.5)*2);}const k=O.find(p=>p.role==='GK');if(k)this.place(k,d*(HX-.3),0)}
    if(kind==='free'){const dx=gx-bx,dz=-bz,l=hyp(dx,dz);if(l<32){const n=l<25?4:3,w=O.filter(p=>p.role!=='GK').sort((a,b)=>hyp(a.x-bx,a.z-bz)-hyp(b.x-bx,b.z-bz)).slice(0,n);w.forEach((p,i)=>this.place(p,bx+dx/l*9.2-dz/l*(i-(n-1)/2)*.75,bz+dz/l*9.2+dx/l*(i-(n-1)/2)*.75))}}
    for(const p of O)if(p.role!=='GK'){const q=hyp(p.x-bx,p.z-bz);if(kind==='goalkick'){if(p.x*-d>HX-17*UNIT&&Math.abs(p.z)<21*UNIT)p.x=-d*(HX-18*UNIT)}else if(q<8.5&&kind!=='penalty'){const k=9/(q||1);p.x=clamp(bx+(p.x-bx)*k,-HX+1,HX-1);p.z=clamp(bz+(p.z-bz)*k,-HZ+1,HZ-1)}}
    const face=kind==='throw'?(bz>0?Math.PI:0):Math.atan2(gx-bx,-bz);
    this.place(tk,bx-Math.sin(face)*(kind==='throw'?.35:.6),bz-Math.cos(face)*(kind==='throw'?.35:.6),face);
    for(const p of this.all)if(p!==tk)p.dir=Math.atan2(bx-p.x,bz-p.z);
    this.taker=tk;this.b.own=tk;this.penPick=0;this.penT=0;if(kind==='throw')this.act(tk,'throw',9);this.phase='set';this.pt=0;this.setCtl();this.ev('set',this.restart);
  }
  setCtl(){if(this.user<0){this.ctl=null;return}this.ctl=this.taker&&this.taker.t===this.user?this.taker:this.nearest(this.user,this.b.x,this.b.z)}
  nearest(t,x,z,ex){let m=1e9,r=null;for(const p of this.teams[t]){if(p.off||p.role==='GK'||p===ex||p.stun>.3)continue;const d=hyp(p.x-x,p.z-z);if(d<m){m=d;r=p}}return r||this.live(t)[0]}
  /* ---- team shape ---- */
  shape(p,att){
    const d=this.dir[p.t],b=this.b,bx=b.x*d/HX,mine=att===p.t;
    if(p.role==='GK'){const gx=-d*HX,dx=b.x-gx,l=hyp(dx,b.z)||1,near=att!==p.t&&l<30*UNIT&&Math.abs(b.z)<l*.95,o=near?Math.min(clamp(l*FEEL.GK_OUT,1,FEEL.GK_MAX*UNIT),lerp(FEEL.GK_MAX,FEEL.GK_FAR,sm(15,27,l/UNIT))*UNIT):clamp(l*.13,.7,4.2)+Math.max(0,l-55)*.3;p.tx=gx+dx/l*o;p.tz=clamp(b.z/l*o,-4.2,4.2);return}
    const wide=Math.abs(p.hz)>.55;const k=mine?0:1;let x=p.hx*FEEL.LINES[k]+bx*FEEL.FOLLOW[k]+FEEL.SHIFT[k];
    if(mine&&wide&&p.hx<0)x+=.16*sm(-.2,.5,bx);if(p.run>0)x+=FEEL.RUN_ON;
    x=clamp(x,-.88,.86);let z=p.hz*(mine?.93:.62)*HZ*d+b.z*(mine?.12:.33);
    if(mine&&bx>.4&&p.hx>.15)z=lerp(z,p.hz*HZ*d*.45,sm(.4,.85,bx)*(wide?.45:.2));
    if(!mine&&p.hx<.2)x=Math.min(x,Math.max(bx-.07,-.86));               // get back goal-side of the ball
    if(!mine&&p.hx>.36)x=Math.max(x,FEEL.OUTLET);  // strikers stay up for the counter
    if(!mine&&p.hx<-.3)x=this.back[p.t]; // the back line moves as one
    // hold the line of the last defender unless the ball is already past it
    if(mine&&p.hx>.3&&this.phase==='play')x=lerp(x,this.ofl[p.t]-2.2*UNIT/HX,FEEL.STRETCH*(p.hx>.36?1:.65)); // forwards play on the shoulder of the last defender
    if(mine)x=Math.min(x,this.ofl[p.t]-FEEL.ONSIDE*UNIT/HX);
    p.tx=x*HX*d;p.tz=clamp(z+Math.sin(this.t*.5+p.wob)*1.5,-HZ+1.5,HZ-1.5)
  }
  lines(){this.line=[0,1].map(t=>{const d=this.dir[1-t];const xs=this.live(t).filter(p=>p.role!=='GK').map(p=>p.x*d/HX).sort((a,b)=>b-a);return xs[0]??.8});
    // offside line for each attacking team: second-last opponent (keeper included), the ball or halfway, whichever is furthest forward
    this.ofl=[0,1].map(t=>{const d=this.dir[t];let a=-9,c=-9;for(const q of this.teams[1-t]){if(q.off)continue;const x=q.x*d/HX;if(x>a){c=a;a=x}else if(x>c)c=x}return Math.max(c,this.b.x*d/HX,0)});
    for(const t of[0,1])this.backLine(t)}
  isOff(q){return !this.o.drill&&q.x*this.dir[q.t]>this.ofl[q.t]*HX+FEEL.OFFSIDE_SLACK*UNIT}
  /* where the back four stands, as one line. It steps up when the ball goes backward or the carrier is under pressure facing away, and drops when he is free and coming */
  backLine(t){const b=this.b,d=this.dir[t],bx=b.x*d/HX,o=b.own,M=UNIT/HX;let x=-.62*FEEL.LINES[1]+bx*FEEL.FOLLOW[1]+FEEL.SHIFT[1];
    if(o&&o.t!==t){const pr=this.press(o),toward=-o.vx*d;if(toward<-1.5||pr<2.2&&Math.sin(o.dir)*-d<.2)x+=FEEL.LINE_UP*M;else if(pr>4&&toward>3&&bx<.3)x-=FEEL.LINE_DROP*M}else if(!o&&b.vx*d>6)x+=FEEL.LINE_UP*M*.7;
    x=clamp(Math.min(x,bx-FEEL.LINE_GAP*M*sm(-.95,-.45,bx)),-.84,.1);this.back[t]=this.phase==='play'&&this.back[t]?damp(this.back[t],x,2.6,DT):x}
  /* the three nearest team-mates offer a pass: open spots around the ball, spread so they make triangles, never beyond the offside line */
  support(){const o=this.b.own;if(!o||o.role==='GK'||this.phase!=='play'){this.supT=0;return}if(this.supO!==o){this.supO=o;this.supT=0}if((this.supT=(this.supT||0)-DT)>0)return;this.supT=FEEL.SUPPORT_EACH;
    const t=o.t,d=this.dir[t],O=this.live(1-t),lim=this.ofl[t]*HX-FEEL.ONSIDE*UNIT,used=[],[r0,r1]=FEEL.SUPPORT;for(const p of this.teams[t])p.spw=p.sup;for(const p of this.teams[t])p.sup=undefined;
    const L=this.live(t).filter(p=>p!==o&&p.role!=='GK'&&!(p.ovl>0)&&!(p.run>0)&&!(p.hx>.36&&hyp(p.x-o.x,p.z-o.z)>10)&&!(p.hx<-.3&&Math.abs(p.hz)<.5&&o.x*d>-10)).map(p=>[hyp(p.x-o.x,p.z-o.z)-(p.spw!==undefined?3:0),p]).sort((a,b)=>a[0]-b[0]).slice(0,3);
    L.forEach(([,p],i)=>{let best=null,bs=-1e9;for(let k=0;k<12;k++){const a=k/12*Math.PI*2,R=(k%2?r1:r0)*UNIT,q={x:clamp(o.x+Math.cos(a)*R,-HX+4,HX-4),z:clamp(o.z+Math.sin(a)*R,-HZ+2.5,HZ-2.5)};if(q.x*d>lim)q.x=lim*d;if(hyp(q.x-o.x,q.z-o.z)<5)continue;
      let sp=9;for(const e of O)sp=Math.min(sp,hyp(e.x-q.x,e.z-q.z));let s=sp*.6-this.block(o,q)*6+(q.x-o.x)*d*.12-hyp(q.x-p.x,q.z-p.z)*.3;for(const u of used){const g=hyp(u.x-q.x,u.z-q.z);if(g<9)s-=(9-g)*.9}if(p.spx!==undefined&&hyp(p.spx-q.x,p.spz-q.z)<3.5)s+=1.6;if(s>bs){bs=s;best=q}}
      if(best){p.sup=i;p.spx=best.x;p.spz=best.z;used.push(best)}});
    // a full-back goes outside the winger who has the ball
    if(Math.abs(o.z)>HZ*.38&&o.x*d>-HX*.3&&o.x*d<HX*.72&&rnd()<FEEL.OVERLAP*FEEL.SUPPORT_EACH){const f=L.concat(this.live(t).map(p=>[0,p])).map(q=>q[1]).find(p=>p!==o&&p.hx<0&&Math.abs(p.hz)>.55&&p.role!=='GK'&&p.z*o.z>0&&hyp(p.x-o.x,p.z-o.z)<24&&p.x*d<o.x*d+3);if(f&&!(f.ovl>0)){f.ovl=3.2;f.sup=undefined;this.ovN=(this.ovN||0)+1}}}
  /* near our goal every attacker gets his own man, goal-side */
  marks(t){if((this.mkT??=[0,0])[t]>this.t)return;this.mkT[t]=this.t+.25;const d=this.dir[t],A=this.live(1-t).filter(q=>q!==this.b.own&&q.role!=='GK'&&q.x*d<-(HX-FEEL.TRACK*UNIT)),D=this.live(t).filter(p=>p.role!=='GK'&&p!==this.ctl&&p.hx<.35);for(const p of D)p.mk=null;
    A.sort((a,b)=>hyp(a.x+d*HX,a.z)-hyp(b.x+d*HX,b.z));for(const q of A){let m=null,ms=15;for(const p of D){if(p.mk||p.rk===0)continue;const s=hyp(p.x-q.x,p.z-q.z)+(p.hx>-.3?4:0)-(p.mo===q?3:0);if(s<ms){ms=s;m=p}}if(m){m.mk=q;m.mo=q}}}
  /* ---- movement ---- */
  top(p,sprint){const S=FEEL.SPRINT/FEEL.RUN;if(p.burst>0){const f=lerp(FEEL.TIRED,1,sm(0,.45,p.stam));return p.spd*S*FEEL.BURST*f}return p.spd*(sprint?Math.max(1,S*lerp(FEEL.TIRED,1,sm(0,.45,p.stam))):1)} // tired legs fade, they do not switch off
  go(p,tx,tz,k=1,sprint=false,stop=.35){
    const dx=tx-p.x,dz=tz-p.z,l=hyp(dx,dz);let v=0;if(p.rest?l>stop+1.1:l>stop){p.rest=false;v=Math.min(this.top(p,sprint)*k,(l-stop)*2.6+.25)}else p.rest=true;this.steer(p,l>.01?dx/l:0,l>.01?dz/l:0,v,sprint)}
  steer(p,ux,uz,v,sprint){
    const cl=this.close(p);if(cl)v*=FEEL.CLOSE/FEEL.DRIBBLE;
    if(this.b.own===p)v*=p.burst>0&&!cl?FEEL.BURST_DRIBBLE:lerp(FEEL.DRIBBLE*(p.trap>0?.9:1),1.04,clamp((hyp(this.b.x-p.x,this.b.z-p.z)/UNIT-1.5)/1,0,1)); // he opens his stride after a long touch
    const U=UNIT,l=hyp(ux,uz),top=FEEL.SPRINT*U,own=this.b.own===p,want=v*Math.min(1,l),run=sprint||p.burst>0;let sp=hyp(p.vx,p.vz),turned=0;
    if(want<.05||l<.01){const n=Math.max(0,sp-FEEL.DECEL*U*DT);if(sp>0){p.vx*=n/sp;p.vz*=n/sp}}
    else{ // speed and direction are separate: speed builds up and bleeds off, direction bends no faster than the legs allow at that speed
      const to=Math.atan2(ux,uz);let cur=sp>.35?Math.atan2(p.vx,p.vz):to;const df=angDiff(to,cur),k=clamp(sp/top,0,1),
        rate=lerp(FEEL.TURN_JOG,FEEL.TURN_SPRINT,k*Math.sqrt(k))*(cl?1.5:own&&p.trap>0?1.8:1),sharp=clamp((Math.abs(df)-FEEL.CUT_FROM)/(Math.PI-FEEL.CUT_FROM),0,1),goal=want*(1-FEEL.CUT_SLOW*Math.sqrt(sharp)*(cl?.5:1));
      turned=clamp(df,-rate*DT,rate*DT);cur+=turned;
      sp=goal>sp?Math.min(goal,sp+FEEL.ACCEL*U*(1-FEEL.ACCEL_FADE*Math.pow(k,1.3))*DT):Math.max(goal,sp-(sharp>0?FEEL.BRAKE:FEEL.DECEL)*U*DT);p.vx=Math.sin(cur)*sp;p.vz=Math.cos(cur)*sp}
    p.lean=damp(p.lean||0,clamp(turned/DT*sp/(9.8*U)*FEEL.LEAN,-FEEL.LEAN_MAX,FEEL.LEAN_MAX),9,DT);
    p.stam=clamp(p.stam+(run&&sp>3?-FEEL.STAMINA_DRAIN:FEEL.STAMINA_BACK)*DT,0,1)}
  face(p,a,r=FEEL.TURN){p.dir+=angDiff(a,p.dir)*(1-Math.exp(-r*DT))}
  move(p){
    { // what the body shows: pushing off or braking, eyes on the ball, crouched in front of an opponent
      const b=this.b,o=b.own,v=hyp(p.vx,p.vz),f=(v-(p.pv??v))/(DT*FEEL.ACCEL*UNIT);p.pv=v;p.ac=damp(p.ac||0,clamp(f,-1,1),7,DT);const l=hyp(b.x-p.x,b.z-p.z);
      p.lk=damp(p.lk||0,l<45&&l>.9?clamp(angDiff(Math.atan2(b.x-p.x,b.z-p.z),p.dir),-1.25,1.25)*(Math.abs(angDiff(Math.atan2(b.x-p.x,b.z-p.z),p.dir))>2.4?.3:1):0,6,DT);
      p.jk=damp(p.jk||0,o&&o.t!==p.t&&!o.hands&&l<5.5&&p.role!=='GK'&&p.t>=0?1-sm(4,7,v):0,7,DT);p.jo=damp(p.jo||0,p.jT>0?p.js:0,9,DT);p.jT=Math.max(0,(p.jT||0)-DT)}
    if(p.act==='slide'){const f=p.at/p.ad;const v=lerp(9.2,.5,sm(.15,.85,f));p.vx=Math.sin(p.dir)*v;p.vz=Math.cos(p.dir)*v}
    if(p.act==='dive'){const f=p.at/p.ad;const v=f<.55?p.dv:p.dv*.1;p.vx=0;p.vz=v}
    if(p.act==='fall'||p.act==='bike'){p.vx*=.94;p.vz*=.94}
    p.x+=p.vx*DT;p.z+=p.vz*DT;p.x=clamp(p.x,-HX-3,HX+3);p.z=clamp(p.z,-HZ-3,HZ+3);
    p.sp=hyp(p.vx,p.vz);if(p.act)p.lean=damp(p.lean||0,0,10,DT);if((p.sp>.6||p.aimT>0)&&!['slide','dive','fall','bike'].includes(p.act)){if(p.aimT>0)this.face(p,p.aim,15);else{p.look=this.b.own!==p&&this.phase==='play'&&p.sp<(p.look?3:1.5);p.look?this.face(p,Math.atan2(this.b.x-p.x,this.b.z-p.z),5):this.face(p,Math.atan2(p.vx,p.vz),this.close(p)?FEEL.CLOSE_TURN:FEEL.TURN)}}p.aimT=Math.max(0,(p.aimT||0)-DT);
    p.ph+=(p.vx*Math.sin(p.dir)+p.vz*Math.cos(p.dir)<-.3*p.sp?-1:1)*p.sp*Math.PI*2/strideLen(p.sp)*DT; // legs turn only as far as the body really moved
    if(p.act){p.at+=DT;if(p.at>=p.ad)p.act=''}
    p.cool=Math.max(0,p.cool-DT);p.stun=Math.max(0,p.stun-DT);p.run=Math.max(0,p.run-DT);p.trap=Math.max(0,p.trap-DT);p.burst=Math.max(0,(p.burst||0)-DT);p.tkW=Math.max(0,(p.tkW||0)-DT);p.bwait=Math.max(0,(p.bwait||0)-DT);p.lunge=Math.max(0,(p.lunge||0)-DT);if(p.sk>0){p.sk-=DT;if(this.b.own===p){p.vx+=p.skx*24*DT;p.vz+=p.skz*24*DT}}p.pg=Math.max(0,p.pg-DT)
  }
  strength(p){return .62+p.d.def*.003+(p.d.f?.tall||0)*.09+Math.min(p.sp,9)*.025}
  /* bodies are solid. Two opponents after the same ball lean on each other: the stronger, faster one keeps his line and the other is moved off it */
  separate(){const A=this.all,b=this.b;for(let i=0;i<A.length;i++){const p=A[i];if(p.off)continue;for(let j=i+1;j<A.length;j++){const q=A[j];if(q.off)continue;const dx=q.x-p.x,dz=q.z-p.z;if(Math.abs(dx)>1.1||Math.abs(dz)>1.1)continue;const l=hyp(dx,dz)||.01,nx=dx/l,nz=dz/l,D=FEEL.BODY*UNIT;
    const fixP=this.taker===p&&this.phase==='set',fixQ=this.taker===q&&this.phase==='set',sp=this.strength(p),sq=this.strength(q),wp=sq/(sp+sq),wq=1-wp;
    if(l<D){const k=(D-l)*.5;if(!fixP){p.x-=nx*k*wp*1.6;p.z-=nz*k*wp*1.6}if(!fixQ){q.x+=nx*k*wq*1.6;q.z+=nz*k*wq*1.6}
      const vn=(p.vx-q.vx)*nx+(p.vz-q.vz)*nz;if(vn>0&&p.act!=='slide'&&q.act!=='slide'&&!p.stun&&!q.stun){const J=vn*(1+FEEL.SHOVE*.3);if(!fixP){p.vx-=nx*J*wp;p.vz-=nz*J*wp}if(!fixQ){q.vx+=nx*J*wq;q.vz+=nz*J*wq}}}
    if(p.t!==q.t&&l<1.05&&this.phase==='play'&&!p.stun&&!q.stun&&p.role!=='GK'&&q.role!=='GK'&&hyp(b.x-(p.x+q.x)/2,b.z-(p.z+q.z)/2)<3){const sd=dx*Math.cos(p.dir)-dz*Math.sin(p.dir),se=-dx*Math.cos(q.dir)+dz*Math.sin(q.dir);p.js=Math.sign(sd);q.js=Math.sign(se);p.jT=q.jT=.15;const F=FEEL.SHOULDER*UNIT*DT,own=b.own,a=own===p?.45:1,c=own===q?.45:1;p.vx-=nx*F*wp*2*a;p.vz-=nz*F*wp*2*a;q.vx+=nx*F*wq*2*c;q.vz+=nz*F*wq*2*c}}}}
  /* ---- ball ---- */
  /* positions are taken at the very step the ball is kicked. No offside from a throw-in, goal kick or corner */
  flag(p){this.ofs=null;if(this.o.drill||this.phase!=='play'&&this.phase!=='set')return;if(['throw','goalkick','corner','kickoff'].includes(this.restart?.kind))return;this.lines();const L=this.live(p.t).filter(q=>q!==p&&q.role!=='GK'&&this.isOff(q));if(L.length)this.ofs={t:p.t,L,at:L.map(q=>[q.x,q.z])}}
  /* a flagged player who plays the ball is offside; an opponent who controls it ends the danger */
  offside(p){const o=this.ofs;if(!o||this.phase!=='play')return false;if(p.t!==o.t){this.ofs=null;return false}const i=o.L.indexOf(p);if(i<0)return false;this.ofs=null;this.st[p.t].offs=(this.st[p.t].offs||0)+1;this.ev('offside',p);this.setpiece('free',1-p.t,clamp(o.at[i][0],-HX+2,HX-2),clamp(o.at[i][1],-HZ+1,HZ-1));this.restart.off=true;return true}
  kick(p,vx,vy,vz,spin=0){const b=this.b;if(this.restart?.kind==='throw')this.act(p,'hurl',.55);this.flag(p);if(b.y>.9&&this.restart?.kind!=='throw')b.y=Math.min(b.y,1.9);b.own=null;b.vx=vx;b.vy=vy;b.vz=vz;b.spin=spin;b.last=p;b.kick++;p.cool=.32;this.shot=null;if(this.phase==='set')this.phase='play';this.restart=null;this.taker=null;this.ev('kick',hyp(vx,vy,vz))}
  stepBall(b,dt){ // pure physics, also used for prediction
    const ox=b.vx,oz=b.vz,grass=b.y<=.2;if(grass){const v=hyp(ox,oz),f=v>0?Math.max(0,v-FEEL.BALL_FRICTION*UNIT*dt)/v:0;b.vx*=f;b.vz*=f}else{const k=Math.max(0,1-FEEL.AIR_DRAG/UNIT*hyp(ox,oz)*dt);b.vx*=k;b.vz*=k}
    if(b.spin&&b.y>.2){const c=b.spin*FEEL.MAGNUS*dt,x=b.vx;b.vx-=b.vz*c;b.vz+=x*c;b.spin*=1-FEEL.SPIN_FADE*dt} // bends sideways, more the faster it flies
    b.vy-=G9*dt;b.x+=(ox+b.vx)*.5*dt;b.y+=b.vy*dt;b.z+=(oz+b.vz)*.5*dt;if(b.y<.15){b.y=.15;const up=Math.abs(b.vy)>FEEL.BOUNCE_MIN;b.vy=up?-b.vy*FEEL.BOUNCE:0;if(up){b.vx*=FEEL.BOUNCE_GRIP;b.vz*=FEEL.BOUNCE_GRIP;b.spin*=.5}}}
  /* On the ball: it still rolls by itself. Each time it slows down to the foot it is tapped ahead again, a little when jogging, a lot when sprinting.
     A soft pull keeps it on the running line and brings it round in a turn. */
  dribble(o){
    const b=this.b,U=UNIT,cl=this.close(o),sp=o.sp,moving=sp>1,ux=moving?o.vx/sp:Math.sin(o.dir),uz=moving?o.vz/sp:Math.cos(o.dir),rx=b.x-o.x,rz=b.z-o.z,f=rx*ux+rz*uz,s=rx*uz-rz*ux,far=hyp(rx,rz),
      k=clamp(sp/(FEEL.SPRINT*U),0,1.1),gap=(cl?FEEL.POCKET_CLOSE:lerp(FEEL.POCKET_MIN,FEEL.POCKET_MAX,k*k)*(o.burst>0?FEEL.POCKET_BURST:1))*U,foot=FEEL.FOOT*U,fr=FEEL.BALL_FRICTION*U;
    if(b.y<=.2){const v=hyp(b.vx,b.vz),n=v>0?Math.max(0,v-fr*DT)/v:0;b.vx*=n;b.vz*=n}
    const calm=cl||sp<1.2||o.trap>0||this.buf&&o===this.ctl,behind=f<foot*.7,wide=Math.abs(s)>.3*U,M=FEEL.PULL*(calm?1.4:1),C=2*Math.sqrt(M),vf=(b.vx-o.vx)*ux+(b.vz-o.vz)*uz,vs=(b.vx-o.vx)*uz-(b.vz-o.vz)*ux;
    if(far<FEEL.CONTROL*U||calm){let as=-s*M-vs*C,af=calm||behind||wide&&f>foot?((calm?foot+gap*.4:foot)-f)*M-vf*C:0;const a=hyp(as,af),m=FEEL.PULL_MAX*U*(calm?1.6:1);if(a>m){as*=m/a;af*=m/a}b.vx+=(ux*af+uz*as)*DT;b.vz+=(uz*af-ux*as)*DT}
    o.tcd=Math.max(0,(o.tcd||0)-DT);
    if(!calm&&f<foot+.05&&f>0&&Math.abs(s)<.4*U&&o.tcd<=0&&vf<.6){const v=sp+Math.sqrt(2*fr*gap),q=(b.vx*uz-b.vz*ux);b.vx=ux*v+uz*q;b.vz=uz*v-ux*q;o.tcd=.15;o.tap=(o.tap||0)+1}
    b.x+=b.vx*DT;b.z+=b.vz*DT;b.y=damp(b.y,.15,9,DT);b.vy=0;b.spin=0;
    if(far>FEEL.LOSE*U){b.own=null;b.last=o;b.kick++;o.cool=.1;if(o.t===this.user)this.rcv={p:o,t:1.6,space:true,knock:true}}}
  predict(){const q={...this.b};this.path=[];for(let i=0;i<16;i++){for(let j=0;j<4;j++)this.stepBall(q,1/25);this.path.push([q.x,q.y,q.z,(i+1)*.16])}}
  meet(p,h=1.9){ // first point of the ball's path this player can reach, found between the samples so it never jumps
    if(!this.path)this.predict();const v=this.top(p,true)*.97,P=this.path;let q0=[this.b.x,this.b.y,this.b.z,0],s0=hyp(q0[0]-p.x,q0[2]-p.z)/v;for(const q of P){const s=hyp(q[0]-p.x,q[2]-p.z)/v-q[3];if(q[1]<h&&s<=0){const f=s0>0?s0/(s0-s):q0[1]>h?clamp((q0[1]-h)/(q0[1]-q[1]),0,1):0;return[lerp(q0[0],q[0],f),q[1],lerp(q0[2],q[2],f),q[3]]}q0=q;s0=s}return P[15]}
  /* Where a receiver should run. A pass that comes at him: step back toward the ball. Anything wide, high or into space: the first point he can reach. */
  intercept(p){const q=this.aimAt(p),r=this.rcv;if(!r)return q;if(r.ix===undefined){r.ix=q.x;r.iz=q.z}r.ix=damp(r.ix,q.x,12,DT);r.iz=damp(r.iz,q.z,12,DT);return{x:r.ix,z:r.iz,hard:q.hard}}
  aimAt(p){
    const b=this.b,r=this.rcv,v=hyp(b.vx,b.vz),dx=p.x-b.x,dz=p.z-b.z,l=hyp(dx,dz)||1,m=this.meet(p,r?.low&&p===this.ctl?.95:1.9);if(r?.space||b.y>1||v<1)return{x:m[0],z:m[2],hard:true};
    const along=(dx*b.vx+dz*b.vz)/v,off=Math.abs(dx*b.vz-dz*b.vx)/v;if(along<=0||off>1.3)return{x:m[0],z:m[2],hard:true};
    const T=Math.min(FEEL.LOOK_AHEAD,l/v);return{x:b.x+b.vx*T,z:b.z+b.vz*T,hard:v<FEEL.PASS_ARRIVAL_V*UNIT*1.6&&l>2}}
  /* ---- kicks ---- */
  press(p){let m=9;for(const q of this.teams[1-p.t])if(!q.off)m=Math.min(m,hyp(q.x-p.x,q.z-p.z));return m}
  err(p,k){return (this.user===p.t?1:this.lv.err)*(1.25-p.d[k]/100)}
  mateFor(p,ax,az,through){ // best teammate in the stick direction
    let best=null,bs=-1e9;const d=this.dir[p.t];for(const q of this.teams[p.t]){if(q===p||q.off)continue;const dx=q.x-p.x,dz=q.z-p.z,l=hyp(dx,dz);if(l<2.5||l>48)continue;const c=(dx*ax+dz*az)/l;if(c<.35)continue;let s=c*c*34-Math.abs(l-15)*.45-this.block(p,q)*7;if(through)s+=dx*d*.4;if(q.role==='GK')s-=12;if(s>bs){bs=s;best=q}}return best}
  block(p,q){const dx=q.x-p.x,dz=q.z-p.z,l=hyp(dx,dz);let n=0;for(const o of this.teams[1-p.t]){if(o.off)continue;const t=((o.x-p.x)*dx+(o.z-p.z)*dz)/l;if(t<1||t>l+1)continue;const s=Math.abs((o.x-p.x)*dz-(o.z-p.z)*dx)/l;n+=clamp(1-(s-.4)/(1+t*.1),0,1)}return n}
  /* Where a pass will arrive. The pointer on the grass and the kick both use this, so they always agree. */
  plan(p,q,o={}){
    const b=this.b;let tx=q.x,tz=q.z;const d0=hyp(tx-b.x,tz-b.z),T=o.lob?clamp(.55+d0*.035,.8,2.1):passTime(d0,lerp(FEEL.PASS_ARRIVAL_V,FEEL.FIRM_ARRIVAL_V,o.firm||0));tx+=q.vx*T*.45;tz+=q.vz*T*.45;
    if(o.through){const d=this.dir[p.t];tx+=d*clamp(4+d0*.17+(q.run>0||q.ovl>0?2.5:0),4.5,11);tz+=q.vz*T*.3;tx=clamp(tx,-HX+5,HX-5)}
    return{q,x:clamp(tx,-HX+1,HX-1),z:clamp(tz,-HZ+1,HZ-1)}}
  /* ground speed that lands a ball l away after about T seconds, drag included */
  loft(l,T){const k=FEEL.AIR_DRAG/UNIT;return(Math.exp(Math.min(1.2,k*l))-1)/(k*T)}
  pass(p,q,o={}){this.passTo(p,this.plan(p,q,o),o)}
  passTo(p,g,o={}){
    const b=this.b,q=g.q,hum=p.t===this.user,e=hum?0:this.err(p,'pas')*(o.lob?.085:.05)*(this.press(p)<1.6?1.5:1),a=Math.atan2(g.x-b.x,g.z-b.z)+rnd(-e,e),l=hyp(g.x-b.x,g.z-b.z);
    if(o.lob){const T=clamp(.55+l*.035,.8,2.1),v=this.loft(l,T);this.act(p,'lob',.5);this.kick(p,Math.sin(a)*v,G9*T/2,Math.cos(a)*v)}
    else{const v=passSpeed(l,lerp(FEEL.PASS_ARRIVAL_V,FEEL.FIRM_ARRIVAL_V,o.firm||0));this.act(p,'pass',.42);this.kick(p,Math.sin(a)*v,0,Math.cos(a)*v)}
    p.aim=a;p.aimT=.26;q.run=0;this.rcv={p:q,t:3.6,low:!!o.lob&&rnd()<.5,space:!!(o.through||g.space),x:this.in.x,z:this.in.z,m:this.in.m};this.st[p.t].pass++;if(hum)this.ctl=q;if(p.role!=='GK'){p.pg=rnd(...FEEL.PASS_AND_GO);const w=z=>this.live(1-p.t).reduce((n,e)=>Math.min(n,hyp(e.x-p.x-this.dir[p.t]*6,e.z-z)),30);p.pgz=w(p.z+6)>w(p.z-6)?6:-6;p.pgx=p.x+this.dir[p.t]*8;p.pgz=clamp(p.z+p.pgz,-HZ+3,HZ-3)}}
  /* User passes: a team-mate close to the pointed direction, otherwise the space being pointed at */
  aimPlan(p,ax,az,o={}){
    let best=null,bs=-1e9;const lim=FEEL.PASS_CONE*Math.PI/180;for(const q of this.teams[p.t]){if(q===p||q.off)continue;const dx=q.x-p.x,dz=q.z-p.z,l=hyp(dx,dz);if(l<2.5||l>(o.lob?52:PASS_REACH))continue;const a=Math.acos(clamp((dx*ax+dz*az)/l,-1,1));if(a>lim||q.role==='GK'&&a>.3)continue;
      const d=this.dir[p.t],ideal=(o.lob?27:o.firm?16+10*o.firm:12)*UNIT,near=clamp(1-Math.abs(l-ideal)/(o.firm||o.lob?30:24),0,1),open=o.lob?clamp(this.press(q)/6,0,1):1-clamp(this.block(p,q),0,1),on=clamp((q.vx*d)/6,0,1),
        smart=o.through?.25*near+.25*open+.3*on+.2*clamp(dx*d/18+.3,0,1):.4*near+.4*open+.2*on,A=1-a/(50*Math.PI/180),s=(1-FEEL.PASS_ASSIST)*A+FEEL.PASS_ASSIST*smart+(q===p.aimQ?.07:0)-(q.role==='GK'?.2:0)-(p.t===this.user&&this.isOff(q)?.12:0);if(s>bs){bs=s;best=q}}
    p.aimQ=best;if(best)return this.plan(p,best,o);
    const L=o.lob?24:o.through?20:13,x=clamp(p.x+ax*L,-HX+2,HX-2),z=clamp(p.z+az*L,-HZ+1.5,HZ-1.5);return{q:this.nearest(p.t,x,z,p),x,z,space:true}}
  aimPass(p,ax,az,o={}){this.passTo(p,this.aimPlan(p,ax,az,o),o)}
  /* what the pointer should show right now; held is {A,B,C} seconds */
  pointer(held){
    const p=this.ctl,i=this.in,b=this.b;if(!p||b.own!==p||!['play','set'].includes(this.phase)||p.stun>0)return null;const k=this.restart?.kind;if(k==='kickoff'&&i.m<=FEEL.STICK_DEAD)return null;
    const[ax,az]=this.aimDir(p);if(held.A&&k!=='throw'){const gx=this.goalX(p.t);if(hyp(gx-p.x,p.z)<FEEL.SHOT_RANGE*UNIT)return{x:gx,z:this.aimZ(p)*(GW-.42),shot:true}}
    const cr=held.C>FEEL.HOLD&&!k?this.crossSpot(p):null;if(cr)return{...cr,lob:true};const o=k==='corner'||held.C&&(held.C>FEEL.HOLD||k||p.hands)?{lob:true}:held.C?{through:true}:{firm:this.firm(held.B||0)};return{...this.aimPlan(p,ax,az,o),...o}}
  aimZ(p){const i=this.in;if(i.m<=FEEL.STICK_DEAD)return p.z>0?-.7:.7;return this.postAim(clamp(i.z*1.15,-1,1))}
  /* small stick errors are pulled inside the post they point to; pointing at the middle picks the side the keeper leaves open */
  postAim(z){const k=this.teams[1-this.user]?.find(q=>q.role==='GK'&&!q.off),side=Math.abs(z)>.15?Math.sign(z):k&&Math.abs(k.z)>.2?-Math.sign(k.z):Math.sign(z)||1;return clamp(z*(1-FEEL.SHOT_ASSIST)+side*FEEL.POST*FEEL.SHOT_ASSIST+(Math.abs(z)>.15?0:side*.2),-1,1)}
  /* start direction and rise that make a spinning ball end at x, y, z: try, look where it lands, correct */
  bend(v,x,y,z,spin,goal){const b=this.b;let a=Math.atan2(x-b.x,z-b.z);const L=hyp(x-b.x,z-b.z),k=FEEL.AIR_DRAG/UNIT;let T=goal?(Math.exp(Math.min(1.5,k*L))-1)/(k*v):0,vy=goal?(y-b.y)/T+.5*G9*T:v.vy,vh=goal?v:v.vh;
    for(let n=0;n<9;n++){const q={...b,own:null,vx:Math.sin(a)*vh,vz:Math.cos(a)*vh,vy,spin};let t=0;while(t<4){const y0=q.vy;this.stepBall(q,1/90);t+=1/90;if(goal?(q.x-x)*Math.sign(x-b.x)>=0:t>.2&&y0<0&&q.vy>=0)break}
      a+=clamp(angDiff(Math.atan2(x-b.x,z-b.z),Math.atan2(q.x-b.x,q.z-b.z)),-.4,.4)*.9;if(goal)vy+=clamp((y-q.y)/Math.max(.2,t),-3,3)*.8;else vh*=clamp(L/Math.max(1,hyp(q.x-b.x,q.z-b.z)),.7,1.4)}
    return[Math.sin(a)*vh,vy,Math.cos(a)*vh,a]}
  /* a set piece taken with a swipe: x, z is its direction on the pitch, fast 0 to 1, curve -1 to 1 */
  swipeKick(x,z,fast,curve){
    const p=this.taker,b=this.b,k=this.restart?.kind;if(this.phase!=='set'||!p||p.t!==this.user||!['free','corner','penalty'].includes(k))return false;
    const d=this.dir[p.t],gx=this.goalX(p.t),spin=clamp(curve,-1,1)*FEEL.SWIPE_SPIN,L=hyp(gx-b.x,b.z),l=hyp(x,z)||1;x/=l;z/=l;fast=clamp(fast,0,1);
    if(k==='penalty'||k==='free'&&L<FEEL.SHOT_RANGE*UNIT&&x*d>.3){
      const e=this.err(p,'sho')*(.5+L*.03),tz=this.postAim(clamp(z*(k==='penalty'?1.6:1.5),-1,1))*(GW-.42)+rnd(-e,e),ty=clamp(lerp(.5,2.15,fast)+rnd(-e,e)*.3,.2,2.7),v=lerp(FEEL.SHOT_MIN*1.25,FEEL.SHOT_MAX+(p.d.sho-80)*FEEL.SHOT_SKILL,fast)*UNIT,A=k==='free'?this.overWall(v,gx,ty,tz,spin):this.bend(v,gx,ty,tz,spin,true),[vx,vy,vz,a]=A;
      this.act(p,'shot',.6);p.aim=a;p.aimT=.26;this.kick(p,vx,vy,vz,spin);if(k==='penalty')this.penDive(1-p.t);this.shot={p,t:0};this.rcv=null;this.st[p.t].shots++;this.excite=1;this.ev('shot',p);return true}
    // corner or a deeper free kick: a whipped ball to the team-mate nearest the spot
    const R=lerp(16,46,fast)*UNIT;let tx=clamp(b.x+x*R,-HX+3,HX-3),tz=clamp(b.z+z*R,-HZ+3,HZ-3);if(k==='corner'){tx=d*(HX-clamp(Math.abs(b.x+x*R-gx),4,15));tz=clamp(b.z+z*R,-14,14)}
    const q=this.nearest(p.t,tx,tz,p),g={q,x:lerp(tx,q.x,.55),z:lerp(tz,q.z,.55)};this.lobTo(p,g,spin,.86);return true}
  /* eased off until the ball passes over or around the wall; if nothing clears it, the player's own power stands */
  overWall(v,x,y,z,spin){const b=this.b,O=this.live(1-this.taker.t).filter(q=>q.role!=='GK'&&hyp(q.x-b.x,q.z-b.z)<13),first=this.bend(v,x,y,z,spin,true);let A=first;
    for(let n=0;n<8;n++){const q={...b,own:null,vx:A[0],vy:A[1],vz:A[2],spin};let hit=false;for(let i=0;i<90&&!hit&&hyp(q.x-b.x,q.z-b.z)<14;i++){this.stepBall(q,1/90);hit=q.y<2.25&&O.some(o=>hyp(o.x-q.x,o.z-q.z)<.75)}
      if(!hit)return A;v*=.93;y=Math.min(2.1,y+.12);A=this.bend(v,x,y,z,spin,true)}return first}
  lobTo(p,g,spin=0,quick=1){const b=this.b,l=hyp(g.x-b.x,g.z-b.z),T=clamp(.55+l*.035,.8,2.1)*quick,[vx,vy,vz,a]=this.bend({vy:G9*T/2,vh:this.loft(l,T)},g.x,0,g.z,spin,false);this.act(p,'lob',.5);p.aim=a;p.aimT=.26;this.kick(p,vx,vy,vz,spin);this.st[p.t].pass++;
    this.rcv={p:g.q,t:3.6,low:rnd()<.5,space:true,x:this.in.x,z:this.in.z,m:this.in.m};if(p.t===this.user)this.ctl=g.q}
  /* C held near the wing: whipped into the box whatever the stick says */
  crossSpot(p){const d=this.dir[p.t];if(p.x*d<HX-27*UNIT||Math.abs(p.z)<12*UNIT)return null;const i=this.in,want=i.m>FEEL.STICK_DEAD?clamp(i.z*12,-9,9):-Math.sign(p.z)*3;let r=null,m=1e9;for(const q of this.live(p.t)){if(q===p||q.role==='GK'||q.x*d<HX-19||Math.abs(q.z)>13)continue;const s=Math.abs(q.z-want)+(p.t===this.user?0:rnd(4))-Math.min(this.press(q),4);if(s<m){m=s;r=q}}
    if(!r){r=this.nearest(p.t,d*(HX-10),0,p);return{q:r,x:d*(HX-10),z:0}}const T=1.3;return{q:r,x:clamp(r.x+r.vx*T*.5,-HX+3,HX-3)*1,z:clamp(r.z+r.vz*T*.5,-12,12)}}
  aimDir(p){const i=this.in,k=this.restart?.kind,d=this.dir[p.t];let ax=i.m>FEEL.STICK_DEAD?i.x/hyp(i.x,i.z):Math.sin(p.dir),az=i.m>FEEL.STICK_DEAD?i.z/hyp(i.x,i.z):Math.cos(p.dir);
    if(k==='throw'){az=-Math.sign(p.z)*Math.max(.15,Math.abs(az));const l=hyp(ax,az);ax/=l;az/=l}if(k==='corner'&&i.m<=FEEL.STICK_DEAD){ax=d*-.12;az=-Math.sign(p.z)*.99}return[ax,az]}
  shoot(p,az,pw){ // az -1..1 across the goal, pw 0..1
    const b=this.b,gx=this.goalX(p.t),dx=gx-b.x,l=hyp(dx,b.z),e=this.err(p,'sho')*(.95+l*.085+Math.max(0,pw-.72)*4.2+(this.press(p)<1.3?.5:0));
    const tz=clamp(az,-1,1)*(GW-.42)+rnd(-e,e),ty=clamp(.25+pw*2.0,.2,2.6)+rnd(-e,e)*.35+Math.max(0,pw-.85)*4;
    const v=lerp(FEEL.SHOT_MIN,FEEL.SHOT_MAX+(p.d.sho-80)*FEEL.SHOT_SKILL,clamp(pw,0,1))*UNIT,L=hyp(dx,tz-b.z),kd=FEEL.AIR_DRAG/UNIT,T=(Math.exp(kd*L)-1)/(kd*v);const a=Math.atan2(dx,tz-b.z),sp=l>18?rnd(-3.5,3.5):0;this.act(p,'shot',.6);p.aim=a;p.aimT=.26;
    const pen=this.restart?.kind==='penalty';this.kick(p,Math.sin(a)*v,Math.max(0,(ty-b.y)/T+.5*G9*T),Math.cos(a)*v,pen?0:sp);if(pen)this.penDive(1-p.t);this.shot={p,t:0};this.rcv=null;this.st[p.t].shots++;this.excite=1;this.ev('shot',p)}
  /* the keeper commits to a side before the kick and can only save on that side */
  pickSide(z){if(this.phase==='set'&&this.restart?.kind==='penalty'&&this.taker.t!==this.user&&!this.penPick)this.penPick=Math.sign(z)}
  penDive(t){
    const k=this.teams[t].find(q=>q.role==='GK'&&!q.off),b=this.b,side=t===this.user&&this.penPick||(rnd()<.5?-1:1);this.penPick=0;this.penT=0;if(!k)return;
    const gx=-this.dir[t]*HX,q={...b};let T=0;while(T<1.5&&Math.abs(q.x-gx)>.5){this.stepBall(q,1/120);T+=1/120}
    const on=Math.abs(q.z)<GW+.1&&q.y<GH,right=on&&Math.sign(q.z)===side,ok=right&&rnd()<FEEL.PEN_SAVE;if(on)this.st[1-t].on++;k.seen=b.kick;k.z=0;k.x=-this.dir[t]*(HX-.3);
    const reach=ok?clamp(Math.abs(q.z)-.35,.5,3):2.6;k.plan={ok,z:q.z,y:q.y,t:T,need:reach,soft:false,pen:true};k.wait=0;k.dv=side*reach/Math.max(.28,Math.min(T,.5))}
  /* the ball is in the air and A or B was pressed: head it when it is high, volley it when it is lower */
  aerial(p,btn,fancy){
    const b=this.b,high=b.y>1.25,d=this.dir[p.t],gx=this.goalX(p.t),[ax,az]=this.aimDir(p),l=hyp(gx-b.x,b.z),stick=this.in.m>FEEL.STICK_DEAD,facing=((gx-b.x)*ax-b.z*az)/(l||1);
    const bike=fancy&&high;this.act(p,fancy?(bike?'bike':'scissor'):high?'head':'volley',fancy?1:high?.6:.55);p.cool=.4;const V=(fancy?FEEL.SKILL_SHOT_V:high?FEEL.HEADER_V:FEEL.VOLLEY_V)*UNIT;
    if(fancy){p.stun=bike?.95:.7;p.vx*=.5;p.vz*=.5;this.ev('trick',{p,n:bike?'bike':'scissor'})}
    if(btn==='A'&&!fancy&&this.ownBox(p)){this.clear(p);return}
    if(btn==='A'){
      const e=this.err(p,'sho')*(fancy?2.2:high?1.1:1.5)*(.6+l*.05);let a,vy;
      if(fancy||l<FEEL.SHOT_RANGE*UNIT*(high?.55:.85)&&(!stick||facing>.45)){const tz=this.aimZ(p)*(GW-.6)+rnd(-e,e),L=hyp(gx-b.x,tz-b.z),k=FEEL.AIR_DRAG/UNIT,T=(Math.exp(k*L)-1)/(k*V);a=Math.atan2(gx-b.x,tz-b.z);vy=(rnd(.4,1.7)+rnd(-e,e)*.3-b.y)/T+.5*G9*T;this.kick(p,Math.sin(a)*V,vy,Math.cos(a)*V);this.shot={p,t:0};this.st[p.t].shots++;this.excite=1;this.ev('shot',p)}
      else{a=Math.atan2(ax,az);this.kick(p,Math.sin(a)*V,high?3.5:4.5,Math.cos(a)*V)}
      p.aim=bike?a+Math.PI:a;p.aimT=.25;if(bike)p.dir=a+Math.PI;this.rcv=null}
    else{const g=this.aimPlan(p,ax,az),L=hyp(g.x-b.x,g.z-b.z),a=Math.atan2(g.x-b.x,g.z-b.z),T=clamp(L/(V*.8),.35,1.2),v=Math.min(V,this.loft(Math.min(L,22),T));
      this.kick(p,Math.sin(a)*v,Math.max(-2,.5*G9*T-b.y/T),Math.cos(a)*v);p.aim=a;p.aimT=.25;this.rcv={p:g.q,t:3,space:!!g.space,x:this.in.x,z:this.in.z,m:this.in.m};this.st[p.t].pass++;if(p.t===this.user)this.ctl=g.q}}
  header(p){const b=this.b,d=this.dir[p.t],gx=this.goalX(p.t),l=hyp(gx-b.x,b.z);this.act(p,'head',.6);p.stun=.35;
    if(l<17&&Math.sign(b.x)===d||l<11){const e=this.err(p,'sho')*2.3,tz=rnd(-1,1)*2.7+rnd(-e,e),v=15.5,a=Math.atan2(gx-b.x,tz-b.z);this.kick(p,Math.sin(a)*v,rnd(-1.5,2.2),Math.cos(a)*v);this.shot={p,t:0};this.st[p.t].shots++;this.excite=1;this.ev('shot',p)}
    else if(b.x*d<-HX*.45){const a=d*rnd(.7,2.4);this.kick(p,Math.sin(a)*14,6,Math.cos(a)*14)}
    else{const q=this.mateFor(p,d,rnd(-.5,.5))||this.nearest(p.t,p.x,p.z,p);const a=Math.atan2(q.x-p.x,q.z-p.z),v=clamp(6+hyp(q.x-p.x,q.z-p.z)*.5,7,14);this.kick(p,Math.sin(a)*v,2,Math.cos(a)*v);this.rcv={p:q,t:2}}}
  take(p){if(this.offside(p))return;const b=this.b,prev=b.last;b.own=p;if(hyp(b.x-p.x,b.z-p.z)>FEEL.CONTROL*UNIT){b.x=p.x+Math.sin(p.dir)*FEEL.FOOT*UNIT;b.z=p.z+Math.cos(p.dir)*FEEL.FOOT*UNIT}{const i=this.in,me=p.t===this.user&&i.m>FEEL.STICK_DEAD,l=hyp(i.x,i.z)||1,t=FEEL.FIRST_TOUCH*UNIT*(me?1:0);b.vx=p.vx+(me?i.x/l*t:0);b.vz=p.vz+(me?i.z/l*t:0);b.vy=0;p.tcd=.12}b.spin=0;b.last=p;this.shot=null;if(this.rcv)this.rcv=null;p.trap=FEEL.TRAP_TIME;p.pg=0;p.think=this.user===p.t?0:rnd(.1,this.lv.think);p.hold=0;
    if(p.t===this.user){this.ctl=p}else if(prev&&prev.t===this.user)this.autoSwitch(true);
    if(p.role==='GK'){p.hands=Math.abs(p.x)>HX-16.5&&Math.abs(p.z)<20.1&&!(prev&&prev.t===p.t);if(p.hands)this.act(p,'hold',9)}}
  /* seconds until this player can be on the ball's path, a little worse when the ball runs away from him */
  reach(p){const b=this.b;if(b.own){const o=b.own,d=this.dir[p.t],l=hyp(o.x+o.vx*.4-p.x,o.z+o.vz*.4-p.z);return l/this.top(p,true)+((p.x-o.x)*d>1?.55:0)}const P=this.path;if(!P)return hyp(b.x-p.x,b.z-p.z)/this.top(p,true);for(const q of P){if(q[1]>1.9)continue;const s=hyp(q[0]-p.x,q[2]-p.z)/this.top(p,true);if(s<=q[3])return q[3]}const q=P[15];return hyp(q[0]-p.x,q[2]-p.z)/this.top(p,true)+.4}
  /* the defender who gets there first. Never twice in a row within SWITCH_WAIT, and only for a clear gain */
  autoSwitch(force){const c=this.ctl;if(this.user<0||!force&&this.t-(this.ctlAt||0)<FEEL.SWITCH_WAIT)return;let n=null,m=1e9;for(const q of this.teams[this.user]){if(q.off||q.role==='GK'||q.stun>.3)continue;const s=this.reach(q);if(s<m){m=s;n=q}}
    if(!n)n=this.live(this.user)[0];if(n===c)return;const bad=!c||c.off||c.role==='GK'||c.t!==this.user;if(bad||m+(force?.12:FEEL.SWITCH_GAIN)<this.reach(c)){this.ctl=n;this.ctlAt=this.t;this.swN=(this.swN||0)+1}}
  /* how open the ball is to this tackler: a body in between hides it, a long touch gives it away */
  shield(p,o){const b=this.b,l=hyp(o.x-p.x,o.z-p.z)||1,bx=b.x-o.x,bz=b.z-o.z,m=hyp(bx,bz)||1,beh=((o.x-p.x)*bx+(o.z-p.z)*bz)/(l*m);return(beh>.35?FEEL.SHIELD:1)*(m>1.1?1.5:1)*clamp(1+(this.strength(p)-this.strength(o))*1.5,.6,1.5)}
  tackle(p,own,slide){if((own.trap>0||own.sk>0)&&!slide)return;if(!slide&&this.close(own)&&rnd()<FEEL.CLOSE_SAFE){p.cool=Math.max(p.cool,.6);return} // returns true when the ball is won
    const b=this.b;own.stun=slide?.7:.45;own.cool=.55;if(slide)this.act(own,'fall',1.0);else{this.act(own,'stumble',.55);this.act(p,'poke',.42)}const a=Math.atan2(b.x-p.x,b.z-p.z)+rnd(-.5,.5),v=slide?rnd(5,8):rnd(2.2,4);b.own=null;this.ofs=null;b.vx=Math.sin(a)*v;b.vz=Math.cos(a)*v;b.vy=0;b.last=p;b.kick++;p.cool=0;this.ev('tackle',p);if(own.t===this.user)this.autoSwitch(true)}
  /* pace is how fast the tackler came in, 0 to 1. A man brought down when through on goal is a red, reckless ones from behind a yellow, a second yellow a red */
  foul(p,v,behind,pace=.5){
    this.st[p.t].fouls++;this.act(v,'fall',1.5);v.stun=1.2;const d=this.dir[v.t],pen=v.x*d>HX-16.5*UNIT&&Math.abs(v.z)<20.15*UNIT,l=hyp(d*HX-v.x,v.z),last=l<30*UNIT&&Math.abs(v.z)<14&&!this.live(p.t).some(q=>q!==p&&q.role!=='GK'&&(q.x-v.x)*d>0&&Math.abs(q.z-v.z)<9);
    let red=false,card=false;if(!this.o.drill){red=last&&behind&&rnd()<FEEL.RED_LAST||behind&&pace>.92&&rnd()<.06;card=red||rnd()<(behind?FEEL.YELLOW_BEHIND*lerp(.5,1.3,pace):FEEL.YELLOW_FRONT)}
    if(card){let two=false;if(!red){p.y1++;two=p.y1>1}red=red||two;if(red&&this.live(p.t).length<=8)red=false;this.cards.push({p,red,two,m:this.minute()});if(red){p.off=true;p.act='';if(this.ctl===p)this.autoSwitch(true)}}
    this.lost+=card?6:3;this.ev('foul',{p,v,pen,card,red});this.setpiece(pen?'penalty':'free',v.t,clamp(v.x,-HX+1,HX-1),clamp(v.z,-HZ+1,HZ-1))}
  minute(){if(this.so)return'Pens';const h=this.half*45,m=Math.floor((this.half-1)*45+this.clock/this.o.half*45)+1;return m>h?h+'+'+(m-h):m}
  /* the referee adds time for goals, fouls and cards: 1 to 5 minutes on the match clock */
  stoppage(){return clamp(Math.round(.6+this.lost/9+this.goals.filter(g=>g.h===this.half).length*.6),1,5)}
  /* ---- AI ---- */
  aiBall(p){
    const d=this.dir[p.t],gx=this.goalX(p.t),dg=hyp(gx-p.x,p.z),pr=this.press(p),L=this.lv,hum=this.user===p.t;p.hold=(p.hold||0)+DT;p.think-=DT;
    if(p.role==='GK'){ // out quickly: rolled to a free defender, otherwise a long drop-kick up the field
      const h=p.hands;if(p.gw===undefined||p.hold<=DT)p.gw=rnd(...FEEL.GK_WAIT);this.steer(p,h?d*.5:0,-Math.sign(p.z)*(h?.2:0),h&&p.x*d<-(HX-12)?2.2:0);this.face(p,d>0?Math.PI/2:-Math.PI/2,5);if(p.hold<p.gw)return;
      let m=null,ms=-1e9,far=null,fs=-1e9;for(const q of this.live(p.t)){if(q===p||this.isOff(q))continue;const l=hyp(q.x-p.x,q.z-p.z),sp=this.press(q);if(l>6&&l<27){const s=Math.min(sp,9)-this.block(p,q)*9-Math.abs(l-15)*.12;if(s>ms){ms=s;m=q}}if(l>=24&&l<58){const s=Math.min(sp,7)*.8+(q.x-p.x)*d*.08+rnd(2);if(s>fs){fs=s;far=q}}}
      p.act='';const roll=m&&ms>4.2;p.hands=false;if(roll||!far){const q=m||this.nearest(p.t,p.x,p.z,p);this.pass(p,q,{});if(h)this.act(p,'roll',.6)}else{this.lobTo(p,this.plan(p,far,{lob:true}),0,1);if(h)this.act(p,'punt',.7)}return}
    if(p.think<=0&&hyp(this.b.x-p.x,this.b.z-p.z)<1.15){p.think=L.think*rnd(.7,1.3);
      const ang=Math.abs(Math.atan2(GW-p.z,Math.abs(gx-p.x))-Math.atan2(-GW-p.z,Math.abs(gx-p.x)));
      const sc=(ang>.24?1:ang>.15?.5:ang>.1?.12:0)*(dg<17?1:dg<24?.75:dg<30?.2:0)*(pr<1?.8:1);
      if(rnd()<sc){const gk=this.teams[1-p.t].find(q=>q.role==='GK'&&!q.off);const side=gk&&Math.abs(gk.z)>.35?-Math.sign(gk.z):(rnd()<.5?-1:1);this.shoot(p,side*rnd(.5,1),clamp(rnd(.2,.62)+dg*.006,.2,.8));return}
      if(Math.abs(p.z)>18&&p.x*d>HX-17&&rnd()<.5){const q=this.teams[p.t].filter(q=>q!==p&&!q.off&&q.x*d>HX-19&&Math.abs(q.z)<12)[0];if(q){this.pass(p,q,{lob:rnd()<.7});return}}
      let best=null,bs=(pr<2.2?-1:pr<4?5:9)+(p.x*d>HX*.35?2.5:0);for(const q of this.teams[p.t]){if(q===p||q.off)continue;const dx=q.x-p.x,l=hyp(dx,q.z-p.z);if(l<4||l>36)continue;const s=dx*d*FEEL.AI_FORWARD-Math.abs(l-13)*.22-this.block(p,q)*13+Math.min(this.press(q),7)*1.2-(q.role==='GK'?9:0)-(this.isOff(q)?hum?30:7/L.err:0)+(q.ovl>0||q.run>0?2.5:0)+rnd(-2,2)*L.err;if(s>bs){bs=s;best=q}}
      if(best){const l=hyp(best.x-p.x,best.z-p.z),th=(best.hx>.2||best.ovl>0)&&(best.x-p.x)*d>4&&best.x*d<HX-14&&rnd()<FEEL.AI_THROUGH;this.pass(p,best,{through:th,firm:clamp((l-7)/14,0,.8)*FEEL.AI_FIRM,lob:l>25&&this.block(p,best)>.4});return}
      // dribble: head for goal, bend away from the closest marker
      let ax=gx-p.x,az=(Math.abs(p.z)>14&&p.x*d<HX-15?p.z*.96:0)-p.z,l=hyp(ax,az)||1;ax/=l;az/=l;for(const o of this.teams[1-p.t]){if(o.off)continue;const ox=o.x-p.x,oz=o.z-p.z,q=hyp(ox,oz);if(q<6&&ox*ax+oz*az>-1){const k=(6-q)/6*1.1;ax-=ox/q*k*.6;az-=oz/q*k}}
      if(Math.abs(p.z)>HZ-3)az-=Math.sign(p.z)*.8;l=hyp(ax,az)||1;p.ux=ax/l;p.uz=az/l}
    this.steer(p,p.ux||d,p.uz||0,this.top(p,p.hx>-.3)*(hum?1:L.sp)*(p.hx>.1?.98:.9),pr<5)}
  /* the spot a player holds moves smoothly even when roles change */
  glide(p){if(p.gx===undefined||this.t-p.gt>.3){p.gx=p.tx;p.gz=p.tz}p.gt=this.t;p.tx=p.gx=damp(p.gx,p.tx,3.5,DT);p.tz=p.gz=damp(p.gz,p.tz,3.5,DT)}
  aiOff(p,att,rank){
    const b=this.b,L=p.t===this.user?{sp:.97,press:.62}:this.lv,own=b.own;
    if(p.role==='GK'){this.keeper(p,att);return}p.ovl=Math.max(0,(p.ovl||0)-DT);
    if(this.rcv&&this.rcv.p===p&&!own){const q=this.intercept(p);this.go(p,q.x,q.z,1,q.hard,.1);return}
    if(!own){if(rank<(this.rcv?.p.t===p.t?0:2)){const q=this.meet(p);this.go(p,q[0],q[2],L.sp,true,.1);return}}
    else if(own.t!==p.t){
      const d=hyp(own.x-p.x,own.z-p.z);
      if(rank===0&&own.role!=='GK'){const gx=-this.dir[p.t]*HX,l=hyp(gx-own.x,own.z)||1,k=clamp(d*.28,.55,3);const mx=own.x+(gx-own.x)/l*k+own.vx*.22,mz=own.z-own.z/l*k+own.vz*.22;this.go(p,mx,mz,L.sp*1.02,d<14,.1);
        if(d<1.5&&p.cool<=0&&!own.stun&&rnd()<(1.15+(p.d.def-own.d.pac*.45-35)*.016)*L.press*DT*1.25*this.shield(p,own)){this.tackle(p,own)}
        else if(d<2.6&&d>1.4&&p.t!==this.user&&p.cool<=0&&rnd()<(Math.cos(angDiff(Math.atan2(own.x-p.x,own.z-p.z),own.dir))>.45?.12:.5)*DT*L.press){p.dir=Math.atan2(b.x+own.vx*.2-p.x,b.z+own.vz*.2-p.z);this.slide(p)}return}
      if(rank===1&&own.role!=='GK'&&own.x*this.dir[p.t]<HX*.1&&p.t===this.user){this.go(p,own.x-this.dir[p.t]*1.1,own.z*.95,1.02,true,.1);if(d<1.45&&p.cool<=0&&!own.stun&&rnd()<this.lv.help*DT)this.tackle(p,own);return}
      if(rank===1){const gx=-this.dir[p.t]*HX;this.shape(p,att);p.tx=lerp(p.tx,own.x+(gx-own.x)*.25,.55);p.tz=lerp(p.tz,own.z*.75,.55);this.glide(p);this.go(p,p.tx,p.tz,L.sp,false);return}
      this.shape(p,att);this.marks(p.t);if(p.mk&&!p.mk.off){const q=p.mk,g=-this.dir[p.t]*HX,l=hyp(g-q.x,q.z)||1,w=FEEL.TRACK_ON;p.tx=lerp(p.tx,q.x+q.vx*.25+(g-q.x)/l*1.3,w);p.tz=lerp(p.tz,q.z+q.vz*.25-q.z/l*1.3,w)}
      else if(p.hx<-.3){let m=null,ms=8;for(const q of this.teams[1-p.t]){if(q.off||q===own)continue;const s=Math.abs(q.z-p.tz)+Math.abs(q.x-p.tx)*.35;if(s<ms){ms=s;m=q}}if(m)p.tz=lerp(p.tz,m.z*.95,.5)} // zone: shift across to the nearest man, keep the line
      this.glide(p);{const far=hyp(p.tx-p.x,p.tz-p.z),lim=p.x*this.dir[p.t]>b.x*this.dir[p.t]?4:9;p.dash=far>(p.dash?lim*.5:lim);this.go(p,p.tx,p.tz,L.sp*(p.mk?1.03:.97),p.dash||!!p.mk&&far>1.5,.6)}return}
    const d=this.dir[p.t],lim=this.ofl[p.t]*HX-FEEL.ONSIDE*UNIT;if(att===p.t){
      if(p.x*d>lim+.6+(p.run>0?p.early||0:0)&&(own||!this.rcv)){this.go(p,(lim-1)*d,p.z,.95,true,.1);return} // caught beyond the line: straight back
      if(p.ovl>0&&own&&own!==p){const x=Math.min(own.x*d+FEEL.OVERLAP_AHEAD*UNIT,lim,HX-5)*d;this.go(p,x,Math.sign(own.z)*(HZ-2.6),1,true,.5);if(own.x*d<-HX*.4)p.ovl=0;return}
      if(p.hx>0&&p.run<=0&&own&&rnd()<FEEL.RUN_OFTEN*DT){p.run=rnd(1.4,2.6);p.rz=this.gapZ(p);p.early=rnd()<FEEL.EARLY?rnd(.6,2.2):0}
      if(p.run>0&&own&&p.rz!==undefined&&p.x*d>lim-16){const lim=this.ofl[p.t]*HX-FEEL.ONSIDE*UNIT+(p.early||0); // slides along the line toward the gap, bends forward, and is at full speed when the ball is played
        const near=lim-p.x*d,x=Math.min(lim,p.x*d+3+Math.abs(p.rz-p.z)*.25)*d;this.go(p,near<1.2?lim*d:x,p.z+clamp(p.rz-p.z,-7,7),1,true,.2);return}}
    if(p.pg>0&&att===p.t){this.go(p,Math.min(clamp(p.pgx,-HX+4,HX-4)*d,lim)*d,p.pgz,.95,false,.6);return}
    if(att===p.t&&own&&p.sup!==undefined&&p.spx!==undefined){const l=hyp(p.spx-p.x,p.spz-p.z);this.go(p,p.spx,p.spz,lerp(.7,1,sm(2,8,l))*L.sp,l>8,.6);if(p.sp<=.6)this.face(p,Math.atan2(b.x-p.x,b.z-p.z),5);return}
    this.shape(p,att);this.glide(p);const far=hyp(p.tx-p.x,p.tz-p.z);p.dash=p.run>0||far>(p.dash?4:att===p.t&&p.hx>.3?7:13);this.go(p,p.tx,p.tz,(p.dash?.97:lerp(FEEL.JOG/FEEL.RUN,1,sm(2,9,far)))*L.sp,p.dash,.7);
    if(p.sp<=.6)this.face(p,Math.atan2(b.x-p.x,b.z-p.z),5)}
  /* the widest gap between defenders on this runner's side */
  gapZ(p){const Z=this.live(1-p.t).filter(q=>q.role!=='GK'&&q.hx<-.2).map(q=>q.z).concat([-HZ+4,HZ-4]).sort((a,b)=>a-b);let best=p.z,bs=-9;for(let i=1;i<Z.length;i++){const m=(Z[i]+Z[i-1])/2,s=Math.min(Z[i]-Z[i-1],14)*.7-Math.abs(m-p.z)*.45-Math.abs(m)*.12;if(s>bs){bs=s;best=m}}return best}
  slide(p){if(p.act==='slide'||p.stun>0)return;this.act(p,'slide',.85);p.cool=1.25;p.slid=false;this.ev('slide',p)}
  keeper(p,att){
    const b=this.b,d=this.dir[p.t],gx=-d*HX;if(p.act==='dive'){return}
    // has a live ball been struck at this goal? decide once per kick
    if(!b.own&&b.vx*d<-7&&p.seen!==b.kick&&b.last!==p){const q={...b};let t=0,at=null;while(t<1.5&&(q.x-gx)*d>.55){this.stepBall(q,1/90);t+=1/90;if(!at&&(q.x-p.x)*d<=.35&&q.y<2.4)at={t,z:q.z,y:q.y,x:q.x}}
      if((q.x-gx)*d<=.6&&Math.abs(q.z)<GW+.7&&q.y<GH+.5){if(t<.95){at=at||{t,z:q.z,y:q.y,x:q.x};p.seen=b.kick;p.dh=at.y; // he covers the point where the shot passes him, so standing further out covers more of the goal
          const need=hyp(at.z-p.z,Math.max(0,(p.x-at.x)*d)*.6),v=hyp(b.vx,b.vz),big=p.out||this.rush&&p.t===this.user,can=(big?1.6:.95)+Math.max(0,at.t-.17)*(6.4+p.d.gk*.028),top=at.y>1.75?.82:1,sk=clamp(.6+(p.d.gk-70)*.011+(p.t===this.user?.04*this.lv.help:this.lv.gk)-Math.max(0,v-24)*.02-(need>2.2?.16:0)-(at.t<.3&&!big?.12:0),.15,.95);
          p.plan={ok:need<can*top&&at.y<2.9&&rnd()<sk,z:at.z,y:at.y,gz:q.z,gy:q.y,t:at.t,need,v};if(Math.abs(q.z)<GW+.1&&q.y<GH)this.st[1-p.t].on+=this.shot?1:0;t=at.t;
          if(need>.75){const reach=Math.min(need-.35,3),tt=Math.max(.28,t);p.wait=Math.max(0,t-.5);p.dv=Math.sign(at.z-p.z)*reach/Math.min(tt,.5)}else p.wait=9}
        }}
    if(p.plan){if(p.seen!==b.kick||p.plan.t<-.4){p.plan=null}else{p.wait-=DT;if(p.wait<=0&&p.act!=='dive'){this.act(p,'dive',1.25);p.dside=Math.sign(p.dv)*(d>0?-1:1);p.stun=.9;return}if(p.wait>5)this.go(p,p.x,p.plan.z,1,true,.05);else this.steer(p,0,0,0);this.face(p,Math.atan2(b.x-p.x,b.z-p.z),14);return}}
    const lone=this.loner(p.t);if((this.rush&&p.t===this.user||lone)&&p.stun<=0){const o=b.own,l=hyp(b.x-p.x,b.z-p.z);this.go(p,b.x+b.vx*.12,b.z+b.vz*.12,1.12,true,.05);if(o&&l<1.9&&Math.abs(p.x)>HX-30&&rnd()<(this.rush&&p.t===this.user?FEEL.SMOTHER:FEEL.GK_SMOTHER*(1+(p.t===this.user?.15*this.lv.help:this.lv.gk)))*(hyp(b.x-o.x,b.z-o.z)>1?1.6:1)*DT){o.stun=.6;o.cool=.9;this.take(p);this.ev('save',p);this.rush=false}return}
    // come out for loose balls and one-on-ones inside the box
    const inBox=b.x*d<-(HX-14)&&Math.abs(b.z)<15;if(!b.own&&inBox&&!this.shot){const q=this.meet(p),me=hyp(q[0]-p.x,q[2]-p.z),n=this.nearest(1-p.t,q[0],q[2]);if(Math.abs(q[2])<17&&q[0]*d<-(HX-16)&&me<hyp(n.x-q[0],n.z-q[2])+1){this.go(p,q[0],q[2],1.05,true,.1);return}}
    this.shape(p,att);
    this.go(p,p.tx,p.tz,1.05,false,.15);if(p.sp<2.5)this.face(p,Math.atan2(b.x-p.x,b.z-p.z),10)}
  /* an attacker through on this keeper with no defender able to catch him; once out the keeper does not turn back at once */
  loner(t){const o=this.b.own,k=this.live(t).find(q=>q.role==='GK');if(!k)return false;if(!o||o.t===t||o.role==='GK'||this.phase!=='play'){k.out=false;return false}const d=this.dir[t],g=-d*HX,l=hyp(o.x-g,o.z);if(l>FEEL.GK_RUSH*UNIT*(k.out?1.25:1)||Math.abs(o.z)>15){k.out=false;return false}
    const cover=this.live(t).some(q=>q!==k&&(hyp(q.x-o.x,q.z-o.z)<1.9||(o.x-q.x)*d>.4&&Math.abs(q.z-o.z*(1-(o.x-q.x)*d/Math.max(4,l)))<4));return k.out=!cover&&(k.out||l>7)}
  /* ---- user ---- */
  userDrive(p){
    const i=this.in,b=this.b,own=b.own===p,d=this.dir[p.t];
    if(p.stun>0||['slide','fall','dive'].includes(p.act)){return}
    if(own&&p.role==='GK'&&p.hands){this.steer(p,0,0,0);if(i.m>FEEL.STICK_DEAD)this.face(p,Math.atan2(i.x,i.z),7);p.hold=(p.hold||0)+DT;if(p.hold>6){p.hands=false;this.aiBall(p)}return}
    if(p.lunge>0){const o=b.own;if(o&&o.t!==p.t&&o.role!=='GK'){this.go(p,b.x+o.vx*.12,b.z+o.vz*.12,1,true,.05);if(Math.min(hyp(b.x-p.x,b.z-p.z),hyp(o.x-p.x,o.z-p.z)+.25)<1.25)this.steal(p,o);return}p.lunge=0}
    if(own&&p.burst>0&&i.m<=FEEL.STICK_DEAD){this.steer(p,p.bx,p.bz,this.top(p,true),true);return}
    const r=this.rcv,D=FEEL.STICK_DEAD,want=()=>i.sprint||p.burst>0?this.top(p,true):p.spd*lerp(FEEL.JOG/FEEL.RUN*.6,1,clamp((i.m-D)/.65,0,1));
    if(!own&&r?.p===p){ // RECEIVE_BALL
      // the direction still held from aiming the pass is not a run order; a new direction is
      if(r.m!==undefined&&!r.free){if(i.m<=D)r.m=0;else if(r.m<=D||(i.x*r.x+i.z*r.z)/((i.m*r.m)||1)<.5){r.wait=(r.wait||0)+DT;if(r.wait>.12&&r.t<3.35)r.free=true}else r.wait=0} // locked on the ball for at least .25 s
      const q=this.intercept(p);if(i.m<=D||this.buf||i.H&&!r.knock&&b.y>.6||r.m!==undefined&&!r.free){ // with A or B already pressed the stick is aim, not running
        this.go(p,q.x,q.z,1.04,q.hard,.1);return}
      const l=hyp(q.x-p.x,q.z-p.z)||1,m=hyp(i.x,i.z)||1,S=(r.knock?.2:b.y>.6?.35:FEEL.STICK_SHARE)*(r.w=damp(r.w||0,1,9,DT)),x=i.x/m*S+(q.x-p.x)/l*(1-S),z=i.z/m*S+(q.z-p.z)/l*(1-S),k=hyp(x,z)||1;this.steer(p,x/k,z/k,want()*Math.max(.5,k),i.sprint)}
    else if(i.m>D){const m=hyp(i.x,i.z)||1;this.steer(p,i.x/m,i.z/m,want(),i.sprint)}
    else if(!own&&!b.own&&hyp(b.x-p.x,b.z-p.z)<9){const q=this.meet(p);this.go(p,q[0],q[2],.95,false,.1)}
    else this.steer(p,0,0,0);
    if(!own&&b.own&&b.own.t!==p.t&&p.cool<=0&&b.own.role!=='GK'){const o=b.own,l=hyp(b.x-p.x,b.z-p.z);if(l<1.45&&rnd()<this.shield(p,o)*DT)this.tackle(p,o)}}
  /* stick forward and B near an opponent: go in and take the ball; further away: a quick run at it */
  dash(){
    const p=this.ctl,b=this.b,o=b.own;if(this.user<0||this.phase!=='play'||!p||p.stun>0||['slide','fall','dive'].includes(p.act))return;
    if(o&&o.t!==p.t&&o.role!=='GK'&&p.cool<=0&&hyp(o.x-p.x,o.z-p.z)<FEEL.STEAL_REACH){p.lunge=.5;p.burst=.5;return}
    if(this.busy(p)||p.cool>0&&o&&hyp(o.x-p.x,o.z-p.z)<FEEL.STEAL_REACH){this.late={btn:'A',t:FEEL.INPUT_BUFFER};return}
    if(p.bwait<=0){p.burst=.8;p.bwait=2.2}}
  /* called when B goes down. A second quick tap turns the waiting pass into a sprint, and every further tap keeps it going */
  down(btn){
    const p=this.ctl,o=this.b.own;if(this.used)delete this.used[btn];if(this.user<0||!p||this.phase!=='play')return;
    if(o&&o.t!==this.user){ // defending
      if(btn==='B')this.help=FEEL.PRESS_TAP;
      if(btn==='A'){this.spent('A');this.dash()}
      if(btn==='C'){this.spent('C');if(this.alone())this.rush=true;else if(this.busy(p))this.late={btn,t:FEEL.INPUT_BUFFER};else this.slideTo(p)}
      return}
    if(btn!=='B'||o!==p)return;
    if(this.pend?.p===p||p.tapT!==undefined&&p.burst>0&&this.t-p.tapT<.35){this.pend=null;p.tapping=true;p.burst=FEEL.TAP_BURST;p.bx=Math.sin(p.dir);p.bz=Math.cos(p.dir)}}
  slideTo(p){const i=this.in;if(p.cool>0&&p.act!=='')return;if(i.m>FEEL.STICK_DEAD)p.dir=Math.atan2(i.x,i.z);this.slide(p)}
  /* change to the player with the pale marker */
  swap(){const q=this.nextUp();if(this.phase!=='play'||!q)return false;this.ctl=q;this.ctlAt=this.t;return true}
  /* ---- skills on the right side of the screen ---- */
  close(p){return this.in.H>0&&p===this.ctl&&this.b.own===p&&!p.hands&&this.phase==='play'}
  /* kind: tap, up, down, side; sx and sz is the swipe on the pitch */
  gesture(kind,sx=0,sz=0){
    const p=this.ctl,b=this.b;if(this.user<0||this.phase!=='play'||!p||b.own!==p||p.hands||p.stun>0||p.tkW>0||['slide','fall','dive','rainbow'].includes(p.act))return false;
    this.pend=null;const i=this.in,l=hyp(i.x,i.z),fx=i.m>FEEL.STICK_DEAD&&l?i.x/l:Math.sin(p.dir),fz=i.m>FEEL.STICK_DEAD&&l?i.z/l:Math.cos(p.dir);
    let o=null,m=(kind==='tap'?7:FEEL.TRICK_NEAR)*UNIT;for(const q of this.teams[1-p.t]){if(q.off||q.role==='GK')continue;const dx=q.x-p.x,dz=q.z-p.z,d=hyp(dx,dz);if(d<m&&(dx*fx+dz*fz)/(d||1)>-.2){m=d;o=q}}
    const again=this.t-(p.tkT??-9)<3?FEEL.TRICK_REPEAT:0;p.tkW=FEEL.TRICK_WAIT;p.tkT=this.t;p.skW=FEEL.SKILL_WAIT;
    if(kind==='tap'){const v=lerp(FEEL.KNOCK_MIN,FEEL.KNOCK_MAX,clamp(p.sp/(FEEL.SPRINT*UNIT*.85),0,1))*UNIT;let gx=fx,gz=fz;if(o){const dx=o.x-p.x,dz=o.z-p.z,d=hyp(dx,dz)||1,off=dx*fz-dz*fx;if(dx*fx+dz*fz>0&&Math.abs(off)<1.6){let s=off>0?-1:1;if(Math.abs(p.z-fx*s*4)>HZ-1)s=-s;const a=Math.atan2(fx,fz)+s*Math.min(.85,2.5/d);gx=Math.sin(a);gz=Math.cos(a);if(rnd()<FEEL.TRICK_CHANCE-again-.1)o.stun=Math.max(o.stun,.5)}} // past a defender in the way, not into him
      p.dir=Math.atan2(gx,gz);this.act(p,'push',.32);this.kick(p,gx*v,0,gz*v);p.cool=.22;p.burst=FEEL.KNOCK_RUN;p.bx=gx;p.bz=gz;this.rcv={p,t:2.2,space:true,knock:true};this.ev('trick',{p,n:'knock'});return true}
    if(kind==='up'){this.act(p,'rainbow',.8);p.flk={o,fx,fz,c:FEEL.TRICK_CHANCE-again};this.ev('trick',{p,n:'rainbow'});return true}
    if(kind==='double'){ // the stick chooses: across the run a roulette, straight at a close defender a rainbow, otherwise a step-over
      const off=i.m>FEEL.STICK_DEAD?angDiff(Math.atan2(i.x,i.z),p.sp>1?Math.atan2(p.vx,p.vz):p.dir):0;if(Math.abs(off)>.6){kind='down';sx=i.x;sz=i.z}else kind=o&&m<2.2*UNIT&&p.sp>5*UNIT?'up':'side';
      if(kind==='up'){p.tkW=0;return this.gesture('up')}
      if(kind==='down'){const vx=p.sp>1?p.vx/p.sp:Math.sin(p.dir),vz=p.sp>1?p.vz/p.sp:Math.cos(p.dir),side=Math.sign(sx*vz-sz*vx)||1;this.trick(p,o,'turn',side,vx,vz,FEEL.TRICK_CHANCE-again);this.ev('trick',{p,n:'roulette'});return true}}
    const cross=sx*fz-sz*fx; // which side of the run the swipe points to
    let side=kind==='side'&&Math.abs(cross)>.5?Math.sign(cross):o?((o.x-p.x)*fz-(o.z-p.z)*fx>0?-1:1):rnd()<.5?-1:1;
    this.trick(p,o,kind==='down'?'turn':'step',side,fx,fz,FEEL.TRICK_CHANCE-again);this.ev('trick',{p,n:kind==='down'?'roulette':'stepover'});return true}
  /* the move itself: a sidestep that leaves the defender standing */
  trick(p,o,act,side,ux,uz,c){
    let sx=uz*side,sz=-ux*side;if(Math.abs(p.z+sz*2)>HZ-1){sx=-sx;sz=-sz;side=-side}
    p.skx=sx;p.skz=sz;p.sk=.34;this.act(p,act,act==='turn'?.5:.42);p.side=side;if(o&&rnd()<c+(p.d.pac+p.d.pas-o.d.def*2)*.004){o.stun=Math.max(o.stun,.7);o.cool=Math.max(o.cool,1.1)}if(p.t===this.user){p.burst=Math.max(p.burst||0,FEEL.TRICK_BURST);p.bx=Math.sin(p.dir);p.bz=Math.cos(p.dir)}this.ev('skill',p)}
  /* rainbow: rolled up the back leg, then over the head */
  rainbow(p){
    const b=this.b,f=p.flk;if(p.at<.26){const k=sm(0,.26,p.at);b.x=p.x+Math.sin(p.dir)*lerp(.4,-.34,k);b.z=p.z+Math.cos(p.dir)*lerp(.4,-.34,k);b.y=lerp(.15,.62,k*k);b.vx=p.vx;b.vz=p.vz;return}
    p.flk=null;const v=Math.max(p.sp,2.2)+FEEL.RAINBOW_ON*UNIT,at=p.at;this.kick(p,f.fx*v,FEEL.RAINBOW_UP,f.fz*v);p.cool=.6;p.at=at;this.rcv={p,t:2.4,space:true,knock:true};
    const o=f.o;if(o&&rnd()<f.c+(p.d.pac+p.d.pas-o.d.def*2)*.004){o.stun=Math.max(o.stun,.9);o.cool=Math.max(o.cool,1.3)}}
  /* automatic: a defender closing in from the front is met with a step-over or a turn */
  skill(p){
    if((p.skW=Math.max(0,(p.skW||0)-DT))>0||p.act&&p.act!=='trap'||p.stun>0||p.trap>.1||p.sp<2.2||p.role==='GK'||this.close(p))return;const hum=p.t===this.user;if(!hum&&(this.o.level??1)<1)return;let o=null,m=FEEL.SKILL_NEAR*UNIT;
    for(const q of this.teams[1-p.t]){if(q.off||q.stun>0||q.lunge>0||q.role==='GK')continue;const dx=q.x-p.x,dz=q.z-p.z,l=hyp(dx,dz);if(l<m&&(dx*p.vx+dz*p.vz)/(l*p.sp||1)>.45){m=l;o=q}}if(!o)return;
    p.skW=FEEL.SKILL_WAIT*(hum?1:1.8);const ux=p.vx/p.sp,uz=p.vz/p.sp,side=((o.x-p.x)*uz-(o.z-p.z)*ux)>0?-1:1; // away from the defender
    let sx=uz*side,sz=-ux*side;if(Math.abs(p.z+sz*2)>HZ-1){sx=-sx;sz=-sz}
    p.skx=sx;p.skz=sz;p.sk=.34;const turn=rnd()<.35;this.act(p,turn?'turn':'step',turn?.5:.42);p.side=side;const c=FEEL.SKILL_CHANCE+(p.d.pac+p.d.pas-o.d.def*2)*.004-(hum?0:.3);if(rnd()<c){o.stun=Math.max(o.stun,.7);o.cool=Math.max(o.cool,1.1)}this.ev('skill',p)}
  steal(p,o){const b=this.b;p.lunge=0;p.burst=0;this.act(p,'poke',.42);if(rnd()>FEEL.STEAL_CHANCE*(this.shield(p,o)<.6?.7:1)){p.cool=.6;if(Math.cos(angDiff(p.dir,o.dir))>.6&&rnd()<FEEL.FOUL_STAND)this.foul(p,o,true,.3);return}o.stun=.45;o.cool=.8;o.trap=0;this.act(o,'stumble',.55);this.take(p);p.trap=.15;b.kick++;this.ev('tackle',p)}
  release(btn,held){ // called by the UI when A, B or C is let go; held is seconds
    if(this.user<0||!['play','set'].includes(this.phase))return;const p=this.ctl;if(!p)return;const own=this.b.own===p;
    if(btn==='B'&&p.tapping){p.tapping=false;p.tapT=this.t;p.burst=Math.max(p.burst,FEEL.TAP_BURST*.8);return}
    if(this.used&&this.used[btn]!==undefined){delete this.used[btn];return}
    const keep=t=>{this.buf={btn,held,t}};
    if(own){
      if(this.phase==='play'&&this.busy(p)){keep(FEEL.INPUT_BUFFER);return}
      if(btn==='B'&&held<FEEL.FIRM_PRESS&&this.phase==='play'&&this.in.m>FEEL.STICK_DEAD&&!p.hands){this.pend={p,held,t:FEEL.TAP_WAIT,i:{...this.in}};p.tapT=this.t;return}
      this.pend=null;if(this.phase==='play'&&!p.hands&&hyp(this.b.x-p.x,this.b.z-p.z)>1.05){keep(FEEL.INPUT_BUFFER);return}this.fire(p,btn,held);return}
    if(this.b.own){if(this.b.own.t!==this.user&&held<=FEEL.INPUT_BUFFER)keep(FEEL.INPUT_BUFFER-held*.5);return}
    keep(this.b.y>.6||this.rcv?.low?FEEL.AIR_BUFFER:FEEL.INPUT_BUFFER)}
  ownBox(p){return p.role!=='GK'&&p.x*this.dir[p.t]<-(HX-16.5*UNIT)&&Math.abs(p.z)<20.2*UNIT}
  /* get it out: high and long, up the field and toward the nearer side */
  clear(p){const b=this.b,d=this.dir[p.t],i=this.in,z=i.m>FEEL.STICK_DEAD&&i.x*d>-.2?i.z/(hyp(i.x,i.z)||1):Math.sign(p.z||rnd(-1,1))*.35,a=Math.atan2(d*Math.max(.55,Math.sqrt(Math.max(0,1-z*z))),z),v=FEEL.LONG_KICK*.92*UNIT;this.act(p,b.y>1.25?'head':'lob',.5);p.aim=a;p.aimT=.26;const h=b.y>1.25?.62:1;this.kick(p,Math.sin(a)*v*.8*h,v*.55*h,Math.cos(a)*v*.8*h);this.rcv=null}
  fire(p,btn,held){
    const kind=this.restart?.kind;if(kind==='throw'){if(p.act!=='throw')return;p.act=''}
    if(kind==='kickoff'&&btn!=='A'&&this.in.m<=FEEL.STICK_DEAD){this.pass(p,this.nearest(p.t,p.x,p.z,p),{lob:btn==='C'});return}
    const d=this.dir[p.t],[ax,az]=this.aimDir(p);
    const wasHeld=p.hands;if(p.hands){p.hands=false;p.act=''}
    if(btn==='A'&&!kind&&this.ownBox(p)){this.clear(p);return}
    if(btn==='A'&&kind!=='throw'){const gx=this.goalX(p.t),far=hyp(gx-p.x,p.z);if(far>FEEL.SHOT_RANGE*UNIT){const a=Math.atan2(ax,az),v=lerp(12,FEEL.LONG_KICK,clamp(held/.75,0,1))*UNIT;this.act(p,'lob',.5);p.aim=a;p.aimT=.26;this.kick(p,Math.sin(a)*v*.8,v*.6,Math.cos(a)*v*.8);return}
      this.shoot(p,this.aimZ(p),clamp(held/.75,.12,1))}
    else if(btn==='C'){const cr=held>FEEL.HOLD&&!kind?this.crossSpot(p):null;if(cr)this.lobTo(p,cr,Math.sign(p.z)*this.dir[p.t]*-9,.9);else this.aimPass(p,ax,az,held>FEEL.HOLD||kind||wasHeld?{lob:true}:{through:true})}
    else this.aimPass(p,ax,az,{firm:kind==='throw'?0:this.firm(held)})}
  firm(h){return h<=FEEL.HOLD?0:clamp(.35+.65*(h-FEEL.HOLD)/(FEEL.HOLD_FULL-FEEL.HOLD),0,1)}
  busy(p){return p.stun>0||['step','turn','rainbow','slide','fall','bike','scissor','head','volley'].includes(p.act)}
  /* only the keeper left to beat: nobody of ours between the ball and the goal */
  alone(){const o=this.b.own;if(this.user<0||!o||o.t===this.user||o.role==='GK')return false;const d=this.dir[this.user],g=-d*HX;if(hyp(o.x-g,o.z)>FEEL.RUSH_RANGE*UNIT)return false;return !this.live(this.user).some(q=>q.role!=='GK'&&(o.x-q.x)*d>.6&&Math.abs(q.z-o.z)<9)}
  /* the button did its job when it went down */
  spent(btn){(this.used||(this.used={}))[btn]=this.t}
  /* ---- step ---- */
  step(){
    this.t+=DT;this.pt+=DT;const b=this.b;this.refStep();this.excite=Math.max(.15,this.excite-DT*.28);this.lines();this.touched();
    if(this.phase==='dead'){for(const p of this.all)if(!p.off){this.steer(p,0,0,0);this.move(p)}this.stepBall(b,DT);if(this.so)this.netBox(b);if(this.pt>(this.restart.kind==='penalty'||this.restart.kind==='free'?1.7:.95))this.arrange();this.snap();return}
    if(this.phase==='goal'){this.celebrate();this.stepBall(b,DT);this.netBox(b);this.snap();return}
    if(this.phase==='over')return;
    const att=b.own?b.own.t:this.rcv?this.rcv.p.t:b.last?b.last.t:0;
    if(this.phase==='play'&&this.so){if((this.so.t+=DT)>3.2){this.penDone(false);this.snap();return}}else if(this.phase==='play'){this.clock+=DT;if(b.own)this.st[b.own.t].poss+=DT;else if(b.last)this.st[b.last.t].poss+=DT;
      if(!this.added&&this.clock>=this.o.half){this.added=this.stoppage();this.ev('added',this.added)}const end=this.o.half*(1+this.added/45),calm=Math.abs(b.x)<HX-22||b.own&&b.own.x*this.dir[b.own.t]<0;if(this.added&&this.clock>=end&&(calm&&!this.shot||this.clock>end+5)){if(this.half===2&&this.o.ko&&this.score[0]===this.score[1]){this.shootout();this.snap();return}this.phase='over';this.ev(this.half===1?'half':'full');return}}
    if(!b.own)this.predict();if(this.rcv&&((this.rcv.t-=DT)<0||hyp(b.x-this.rcv.p.x,b.z-this.rcv.p.z)>FEEL.ASSIST_RADIUS*UNIT))this.rcv=null;if(this.buf&&(this.buf.t-=DT)<0)this.buf=null;this.help=Math.max(0,(this.help||0)-DT);
    if(this.rush&&(!this.in.C||b.own&&b.own.t===this.user))this.rush=false;
    if(this.late){const c=this.ctl,q=this.late;if((q.t-=DT)<0||!b.own||b.own.t===this.user)this.late=null;else if(c&&!this.busy(c)&&c.cool<=0){this.late=null;q.btn==='A'?this.dash():this.slideTo(c)}}
    if(this.pend){const q=this.pend;if(b.own!==q.p||this.phase!=='play')this.pend=null;else if((q.t-=DT)<=0){this.pend=null;const now=this.in;if(now.m<=FEEL.STICK_DEAD)this.in=q.i;this.fire(q.p,'B',q.held);this.in=now}}
    if(this.phase==='set'){this.setStep(att);this.snap();return}
    if(this.user>=0&&(!b.own||b.own.t!==this.user)&&!(this.rcv&&this.rcv.p.t===this.user)){if(!this.ctl||this.ctl.off||this.ctl.role==='GK')this.autoSwitch(true);else if((this.t*4|0)!==((this.t-DT)*4|0)&&(!b.own||hyp(this.ctl.x-b.x,this.ctl.z-b.z)>13&&!this.in.B&&!(this.ctl.lunge>0)))this.autoSwitch()}
    this.support();if(b.own)for(const p of this.teams[1-b.own.t]){p.sup=undefined;p.ovl=0;p.run=0}
    for(const t of[0,1]){const ref=b.own?[b.own.x,0,b.own.z]:this.path?this.path[3]:[b.x,0,b.z];const L=this.live(t).filter(p=>p.role!=='GK').map(p=>[hyp(p.x-ref[0],p.z-ref[2])-(p.rk===0?1.8:p.rk===1?.9:0),p]).sort((a,b)=>a[0]-b[0]).map((q,i)=>(q[1].rk=i,q[1]));for(const p of this.live(t)){if(p===this.ctl)continue;const busy=p.stun>0||['slide','fall','dive'].includes(p.act);if(busy){if(!['slide','dive'].includes(p.act))this.steer(p,0,0,0);continue}if(b.own===p){this.aiBall(p);continue}if(t===this.user&&(this.in.H||this.in.B||this.help>0)&&b.own&&b.own.t!==t&&p===L.find(q=>q!==this.ctl)){this.aiOff(p,att,0);continue}let r=L.indexOf(p);if(t===this.user&&this.ctl&&L.indexOf(this.ctl)<r)r-=1,r=Math.max(r,1);if(t===this.user&&r===0&&b.own)r=1;this.aiOff(p,att,r)}}
    if(this.ctl)this.userDrive(this.ctl);if(b.own)this.skill(b.own);
    for(const p of this.all)if(!p.off)this.move(p);this.separate();this.slides();this.ballStep();this.snap()}
  setStep(att){
    const p=this.taker,b=this.b,k=this.restart.kind;for(const q of this.all)if(!q.off&&q!==p){if(q.role==='GK'){if(k!=='penalty')this.keeper(q,att);else this.steer(q,0,0,0)}else if(k==='penalty'||(k==='free'&&q.t!==p.t&&hyp(q.x-b.x,q.z-b.z)<11)||k==='kickoff')this.steer(q,0,0,0);else{this.shape(q,att);if(k!=='corner')this.go(q,q.tx,q.tz,.45,false,1);else{this.steer(q,Math.sin(this.t*2+q.wob),Math.cos(this.t*1.7+q.wob),1.2)}if(q.t!==p.t&&hyp(q.x-b.x,q.z-b.z)<7)this.steer(q,(q.x-b.x)/7,(q.z-b.z)/7,3)}this.move(q);if(q.sp<1)this.face(q,Math.atan2(b.x-q.x,b.z-q.z),6)}
    p.vx=p.vz=0;p.sp=0;p.ph+=1.9*DT;if(p.act==='throw'){p.at=.0;b.x=p.x+Math.sin(p.dir)*.1;b.z=p.z+Math.cos(p.dir)*.1;b.y=2.05}
    const human=p.t===this.user;if(human){this.ctl=p;const i=this.in;if(i.m>FEEL.STICK_DEAD&&k!=='kickoff'){let a=Math.atan2(i.x,i.z);this.face(p,a,5);if(k!=='throw'){p.x=b.x-Math.sin(p.dir)*.6;p.z=b.z-Math.cos(p.dir)*.6}}}
    if((!human&&this.pt>(k==='kickoff'?.7:1.35))||(human&&this.pt>9)){const d=this.dir[p.t],l=hyp(this.goalX(p.t)-b.x,b.z);if(k==='penalty'&&!human&&this.user>=0){if(!this.penPick)return;this.penT=(this.penT||0)+DT;if(this.penT<.7)return}if(p.act==='throw')p.act='';
      if(k==='penalty')this.shoot(p,rnd()<.5?-rnd(.5,1):rnd(.5,1),rnd(.25,.6));
      else if(k==='free'&&l<27&&rnd()<.75)this.shoot(p,rnd(-1,1),rnd(.4,.68));
      else if(k==='corner'){const m=this.live(p.t).filter(q=>q!==p&&q.x*d>HX-16);this.pass(p,m[rnd(m.length)|0]||this.nearest(p.t,p.x,p.z,p),{lob:true})}
      else{let bst=null,s0=-99;for(const q of this.live(p.t)){if(q===p||q.role==='GK')continue;const l=hyp(q.x-p.x,q.z-p.z);if(l<3)continue;const s=-Math.abs(l-(k==='goalkick'?32:11))*.5-this.block(p,q)*8+rnd(3);if(s>s0){s0=s;bst=q}}this.pass(p,bst,{lob:k==='goalkick'})}}
    if(b.own===p&&p.act!=='throw'){b.y=.15}}
  slides(){const b=this.b;for(const p of this.all){if(p.off||p.act!=='slide'||p.slid||p.at>.6)continue;const fx=p.x+Math.sin(p.dir)*.75,fz=p.z+Math.cos(p.dir)*.75,o=b.own;if(o&&o.t!==p.t&&o.role!=='GK'){const db=hyp(b.x-fx,b.z-fz),dp=hyp(o.x-fx,o.z-fz),behind=Math.cos(angDiff(p.dir,o.dir))>.45,pace=clamp(p.sp/(FEEL.SPRINT*UNIT),0,1);if(dp<.76&&(db>dp||behind)){p.slid=true;if(!behind||rnd()<FEEL.FOUL_BEHIND){this.foul(p,o,behind,pace);return}this.tackle(p,o,true)}else if(db<.75){p.slid=true;this.tackle(p,o,true)}} // the man first, or from behind: a foul. The ball first: clean
    if(!o&&b.y<.7&&hyp(b.x-fx,b.z-fz)<.8){p.slid=true;if(this.ofs&&this.ofs.t!==p.t)this.ofs=null;const v=9;b.vx=Math.sin(p.dir)*v;b.vz=Math.cos(p.dir)*v;b.last=p;b.kick++;this.ev('kick',9)}}}
  ballStep(){
    const b=this.b,o=b.own;if(o&&o.flk){if(o.act==='rainbow'){this.rainbow(o);if(b.own)this.outs();return}o.flk=null}
    if(o){
      if(o.hands){b.x=o.x+Math.sin(o.dir)*.36;b.z=o.z+Math.cos(o.dir)*.36;b.y=1.12;b.vx=o.vx;b.vz=o.vz;if(o.act!=='hold')this.act(o,'hold',9)}else this.dribble(o);
      if(b.own!==o)return;const q=this.buf; // a kept button is played when the move is over and the ball is at the foot
      if(q&&o===this.ctl&&!this.busy(o)&&(o.hands||q.t<=DT*1.5||hyp(b.x-o.x,b.z-o.z)<1.05)){this.buf=null;this.fire(o,q.btn,q.held)}
      if(!o.hands&&b.own)this.outs();return}
    {const r=this.rcv;if(r&&r.p.t===this.user&&!r.space&&b.y<.6){ // a pass to feet follows the receiver
      const v=hyp(b.vx,b.vz),l=hyp(r.p.x-b.x,r.p.z-b.z);if(v>2&&l>.6){const T=Math.min(l/v,.8),want=Math.atan2(r.p.x+r.p.vx*T*.6-b.x,r.p.z+r.p.vz*T*.6-b.z),a=Math.atan2(b.vx,b.vz),d=angDiff(want,a);if(Math.abs(d)<1.4){const n=a+clamp(d,-FEEL.PASS_HOMING*DT,FEEL.PASS_HOMING*DT);b.vx=Math.sin(n)*v;b.vz=Math.cos(n)*v}}}}
    const px=b.x;this.stepBall(b,DT);if(this.shot&&(this.shot.t+=DT)>2)this.shot=null;
    // woodwork
    for(const s of[-1,1]){if((px-s*HX)*(b.x-s*HX)<=0||Math.abs(b.x-s*HX)<.12){const pz=Math.abs(Math.abs(b.z)-GW);if((pz<.17&&b.y<GH+.1)||(Math.abs(b.y-GH)<.16&&Math.abs(b.z)<GW)){if(!this.post||this.t-this.post>.4){this.post=this.t;b.vx*=-.62;b.x=s*(HX-.2);if(pz<.17)b.vz+=rnd(-3,3);else b.vy=rnd(-3,3);b.kick++;this.ev('post');this.excite=1}}}}
    // players meet the ball
    const hot=this.ctl&&(this.buf&&this.buf.btn!=='C'?1:this.in.H&&this.rcv?.p===this.ctl&&!this.close(this.ctl)&&hyp(this.goalX(this.user)-b.x,b.z)<FEEL.SHOT_RANGE*UNIT*.85?2:0);
    const v=hyp(b.vx,b.vz);let best=null,bd=9;for(const p of this.all){if(p.off||p.cool>0||p.act==='fall')continue;const gk=p.role==='GK'&&Math.abs(p.x)>HX-17;if(p===this.ctl&&(this.buf||hot)&&this.rcv?.low&&b.y>1.25&&b.vy<0)continue; // let this one drop for a volley
      const l=hyp(b.x-p.x,b.z-p.z);
      if(gk&&p.plan){const gx=Math.sign(p.x)*HX;p.plan.t-=DT;if(p.plan.ok&&(p.plan.t<=.02||Math.abs(b.x-gx)<.75)&&b.vx*Math.sign(gx)>0){this.save(p);return}continue}
      const R=gk?1.15:p.act==='slide'?0:p===this.ctl&&(this.buf||hot)&&b.y>.35?FEEL.AIR_REACH:.82;if(l<R&&l<bd&&b.y<(gk?2.5:2.35)){bd=l;best=p}}
    if(best&&this.ofs&&best.t===this.ofs.t&&this.offside(best))return;
    if(best){const p=best,own=this.rcv?.p===p||b.last&&b.last.t===p.t;
      if(p.role==='GK'&&Math.abs(p.x)>HX-17){if(v<19||rnd()<.5){this.take(p);this.ev('catch',p)}else{p.cool=.4}}
      else if(p===this.ctl&&hot&&b.y>.35&&p.stun<=0){const q=hot===1?this.buf.btn:'A';this.buf=null;this.aerial(p,q,hot===2)}
      else if(p===this.ctl&&b.y>1.25){if(b.y<1.8&&p.stun<=0&&v<17){this.take(p);if(b.own===p)this.act(p,'chest',.36);this.ev('touch',v)}} // no button: bring it down
      else if(b.y>1.25){if(p.stun<=0)this.header(p)}
      else if(v>17.5&&!own){p.cool=.35;if(rnd()<.5){const a=Math.atan2(-b.vx,-b.vz)+rnd(-1.1,1.1);b.vx=Math.sin(a)*v*.35;b.vz=Math.cos(a)*v*.35;b.vy=rnd(0,3);b.last=p;b.kick++;this.shot=null;this.ev('block',p)}}
      else if(p.stun<=0){const y=b.y;this.take(p);if(b.own===p&&!p.act&&p.role!=='GK')this.act(p,y>.75?'chest':'trap',y>.75?.36:.26);this.ev('touch',v)}}
    this.outs()}
  save(p){const b=this.b,s=p.plan,d=this.dir[p.t],U=UNIT;p.plan=null;this.lastSave='';
    if(s.v<FEEL.GK_CATCH*U&&s.need<1.5&&s.y<2.2&&rnd()<.92){this.lastSave='catch';if(p.act==='dive')p.stun=.5;p.act='';this.take(p);p.hands=true;this.act(p,'hold',9);p.hold=0}
    else{const side=Math.sign(s.gz-p.z)||Math.sign(b.z)||1;b.spin=0;if(s.gy>1.85&&Math.abs(s.gz)<GW-.5){this.lastSave='over';b.y=Math.max(b.y,2.15);b.vx=-d*rnd(7,10);b.vz*=.3;b.vy=rnd(5.5,7);if(Math.abs(b.x)>HX-1.6)b.x=-d*(HX-1.6)} // tipped over the bar
      else if(Math.abs(s.gz)>GW-1.3&&rnd()<.75){this.lastSave='post';const sd=Math.sign(s.gz);b.z=sd*Math.max(Math.abs(b.z),GW-.5);b.vz=sd*rnd(9,13);b.vx=-d*rnd(1.5,3.5);b.vy=rnd(1,3)} // round the post
      else{this.lastSave='wide';let sd=side;const near=z=>Math.min(...this.live(1-p.t).map(q=>hyp(q.x+d*(HX-8),q.z-z)));if(Math.abs(s.gz)<1.2)sd=near(10)>near(-10)?1:-1;b.x=Math.sign(b.x)*Math.min(Math.abs(b.x),HX-.7);b.vx=d*rnd(4,8);b.vz=sd*rnd(9,14);b.vy=rnd(1,3.5)} // pushed wide, away from the middle and the nearest attacker
      if(p.act!=='dive')this.act(p,'parry',.5);b.last=p;b.kick++;p.cool=.7}this.shot=null;this.excite=1;this.ev('save',p);if(this.so)this.penDone(false);return}
  netBox(b){const s=Math.sign(b.x);if(Math.abs(b.x)>HX+1.75){if(b.vx*s>1&&!this.netted){this.netted=true;this.ev('net',{s,y:b.y,z:b.z,v:Math.abs(b.vx)})}b.x=s*(HX+1.75);b.vx*=-.12;b.vz*=.3}if(Math.abs(b.z)>GW-.15){b.z=Math.sign(b.z)*(GW-.15);b.vz*=-.2}if(b.y>GH-.2){b.y=GH-.2;b.vy=0}if(Math.abs(b.x)<HX+.25&&b.vx*s<0)b.vx=0}
  outs(){
    const b=this.b;if(Math.abs(b.x)>HX+.12){const s=Math.sign(b.x),t=this.dir[0]===s?0:1;if(Math.abs(b.z)<GW&&b.y<GH&&!b.own){this.goal(t);return}
      if(this.so){this.penDone(false);return}const l=(b.own||b.last)?.t??t;if(l===t)this.setpiece('goalkick',1-t,b.x,b.z);else this.setpiece('corner',t,b.x,b.z);return}
    if(Math.abs(b.z)>HZ+.12){const l=(b.own||b.last)?.t??0;this.setpiece('throw',1-l,clamp(b.x,-HX+1,HX-1),b.z)}}
  /* who touched it before the scorer: an assist if it was a team-mate with nobody of the other side in between */
  touched(){const p=this.b.last;if(p&&p!==this.tl){this.ap=this.tl&&this.tl.t===p.t?this.tl:null;this.tl=p}}
  /* a cup match cannot end level: five penalties each, then one each until somebody misses */
  shootout(){this.so={s:[0,0],k:[0,0],log:[[],[]],turn:rnd()<.5?0:1,t:0};for(const p of this.all)p.act='';this.ev('pens');this.penNext()}
  penNext(){const t=this.so.turn;this.so.t=0;this.penPick=0;this.penT=0;this.shot=null;this.rcv=null;this.setpiece('penalty',t,this.dir[t]*(HX-11*UNIT),0)}
  penDone(ok){const o=this.so,t=o.turn;o.k[t]++;if(ok)o.s[t]++;o.log[t].push(ok?1:0);const[a,b]=o.s,[m,n]=o.k,L=q=>Math.max(0,5-q),end=Math.max(m,n)>5?m===n&&a!==b:a>b+L(n)||b>a+L(m);this.ev('pen',{t,ok});if(end){this.pens=o.s.slice();this.phase='over';this.ev('full')}else{o.turn=1-t;this.penNext()}}
  goal(t){if(this.so){this.penDone(t===this.so.turn);return}this.touched();this.score[t]++;let p=this.b.last;const og=p.t!==t&&p.role!=='GK';if(p.t!==t&&!og)p=this.shot?.p||this.lastShot||this.nearest(t,this.b.x,this.b.z);this.ofs=null;const g={t,p,og,m:this.minute(),h:this.half};if(!og&&this.ap&&this.tl===p&&this.ap!==p)g.a=this.ap;this.tl=this.ap=null;this.goals.push(g);this.scorer=og?this.nearest(t,this.b.x,this.b.z):p;this.phase='goal';this.pt=0;this.netted=false;this.buf=null;this.rcv=null;this.excite=2;this.joy=rnd()<.5?'fly':'joy';this.ev('goal',g)}
  celebrate(){const s=this.scorer,d=this.dir[s.t],cx=d*(HX-5),cz=(s.z>=0?1:-1)*(HZ-6);for(const p of this.all){if(p.off)continue;if(p===s){const l=hyp(cx-p.x,cz-p.z);if(l>1.5&&this.pt<3.6){this.go(p,cx,cz,.95);if(p.act!=='fly'&&this.pt>.5)this.act(p,'fly',9)}else{this.steer(p,0,0,0);if(p.act!=='namaste')this.act(p,'namaste',9);this.face(p,0,6)}}else if(p.t===s.t&&p.role!=='GK'){const a=p.i*1.3;this.go(p,s.x+Math.sin(a)*2.2,s.z+Math.cos(a)*1.7,.9,false,.7);if(hyp(p.x-s.x,p.z-s.z)<4&&p.act!=='joy')this.act(p,'joy',9)}else{this.steer(p,0,0,0);if(p.act!=='sad')this.act(p,'sad',9)}this.move(p)}this.separate()}
  afterGoal(){for(const p of this.all)p.act='';this.kickoff(1-this.goals[this.goals.length-1].t)}
  second(){this.half=2;this.clock=0;this.lost=0;this.added=0;this.ofs=null;this.back=[0,0];this.dir.reverse();for(const p of this.all){p.stam=1;p.act=''}this.kickoff(1)}
  /* the referee: keeps about 9 m from play on the diagonal, out of the passing lane */
  refStep(){const b=this.b,r=this.rf||(this.rf={t:-1,i:99,d:{},role:'REF',x:0,z:-11,y:0,vx:0,vz:0,dir:0,ph:1,sp:0,act:'',at:0,ad:1,side:1,cool:0,stun:0,stam:1,run:0,trap:0,pg:0,wob:1,spd:FEEL.RUN*UNIT*1.05,off:!!this.o.drill});if(r.off)return;
    const s=Math.abs(b.z)<3?(this.rs||(this.rs=1)):(this.rs=b.z>0?-1:1),x=clamp(b.x*.86-Math.sign(b.x||1)*3,-HX+12,HX-12),z=clamp(b.z+s*9,-HZ+5,HZ-5);r.tx=x;r.tz=z;if(hyp(r.x-x,r.z-z)>45)this.place(r,x,z);this.glide(r);const l=hyp(r.tx-r.x,r.tz-r.z);r.dash=l>(r.dash?5:11);r.stam=1;this.go(r,r.tx,r.tz,r.dash?.98:lerp(.55,.95,sm(2,9,l)),r.dash,1);this.move(r);if(r.sp<.8)this.face(r,Math.atan2(b.x-r.x,b.z-r.z),5)}
  cast(){const a=this.all.map(p=>this.poseOf(p));if(this.rf)a.push(this.poseOf(this.rf));return a}
  /* who C would switch to, and who comes to help when the screen is held */
  nextUp(){const b=this.b,c=this.ctl;if(this.user<0||!c||!b.own||b.own.t===this.user)return null;let r=null,m=1e9;for(const q of this.teams[this.user]){if(q.off||q.role==='GK'||q===c)continue;const d=hyp(q.x-b.x,q.z-b.z)-(q===this.nx?1.5:0);if(d<m){m=d;r=q}}return this.nx=r}
  /* where a ball in the air comes down, or where a shot crosses the goal line */
  landing(){const b=this.b;if(b.own||this.phase!=='play')return null;if(this.ld&&this.ld.k===b.kick)return this.ld.p;let p=null,top=b.y;const q={...b};
    for(let i=0;i<260;i++){this.stepBall(q,1/60);top=Math.max(top,q.y);if(Math.abs(q.x)>HX){if(this.shot&&Math.abs(q.z)<GW&&q.y<GH)p={x:Math.sign(q.x)*(HX+.35),z:q.z};break}if(q.y<=.16){if(top>1.1&&i>18&&Math.abs(q.z)<HZ+1)p={x:q.x,z:q.z};if(!this.shot)break}}
    this.ld={k:b.kick,p};return p}
  /* ---- pose snapshot for drawing and replays ---- */
  poseOf(p){return{x:p.x,y:0,z:p.z,dir:p.act==='dive'?(this.dir[p.t]>0?Math.PI/2:-Math.PI/2):p.act==='turn'?p.dir+p.side*Math.PI*2*sm(0,1,p.at/p.ad):p.dir,ph:p.ph,bt:this.t*1.9+p.wob,sp:p.act==='dive'?0:p.sp,act:p.act||(p.role==='GK'&&this.b.own!==p&&p.sp<1.5&&Math.abs(this.b.x-p.x)<32?'ready':''),t:p.act?(p.act==='namaste'||p.act==='joy'?p.at:clamp(p.at/p.ad,0,1)):0,side:p.act==='dive'?p.dside:p.side,lean:p.lean||0,ac:p.ac||0,lk:p.lk||0,jk:p.jk||0,jo:p.jo||0,h:p.dh||0,hd:this.b.own===p&&!p.hands?1:0,off:p.off}}
  snap(){if(this.phase==='set')return;const b=this.b;this.rec.push({b:[b.x,b.y,b.z],p:this.cast(),ph:this.phase});if(this.rec.length>420)this.rec.shift();if(this.shot)this.lastShot=this.shot.p}
}
if(typeof module!=='undefined')module.exports={Match};
