/* The promo film behind the play button on the home screen.
   PROMO can be the video file or any YouTube link: to move to YouTube, replace this one value. */
const PROMO='promo.mp4';
const Film={
  on:false,
  yt:(PROMO.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})/)||[])[1],
  open(){
    if(this.on)return;this.on=true; // the menu music and the 3D scene rest meanwhile
    const d=this.el=document.createElement('div');d.id='film';d.setAttribute('role','dialog');d.setAttribute('aria-label','Promo video');
    d.innerHTML=(this.yt?`<iframe src="https://www.youtube-nocookie.com/embed/${this.yt}?autoplay=1&playsinline=1&rel=0" title="Bhakundo Nepal promo" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`
      :`<video src="${PROMO}" poster="promo.jpg" controls autoplay playsinline controlslist="nodownload"></video><p role="status"></p>`)+'<button class="btn" aria-label="Close the promo">Close</button>';
    const v=d.querySelector('video'),say=t=>{if(v)d.querySelector('p').textContent=t};
    d.querySelector('button').onclick=()=>this.close();
    if(v){v.onended=()=>this.close();v.onerror=()=>say('The promo could not load. Check your internet and try again.');v.onplaying=()=>say('')}
    document.body.append(d);d.querySelector('button').focus({preventScroll:true});
    if(v)v.play().catch(()=>{}); // if the browser wants another tap, the controls are there
  },
  close(){const v=this.el?.querySelector('video');if(v){v.onerror=v.onended=null;v.pause();v.removeAttribute('src');v.load()}this.el?.remove();this.el=null;this.on=false;$('[data-a="film"]')?.focus({preventScroll:true})}
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)Film.el?.querySelector('video')?.pause()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&Film.on)Film.close()});
