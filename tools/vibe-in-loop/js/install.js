// Website only: installs Vibe in Loop as a web app. The Tools page's "Install app" button opens ?install=1
{
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const track = name => { try { gtag('event', name); } catch {} };
  let ask = null, ready = () => {};
  addEventListener('beforeinstallprompt', e => { ask = e; ready(); });

  if (new URLSearchParams(location.search).has('install')) {
    history.replaceState(null, '', location.pathname); // a reload or bookmark opens the player itself
    if (!standalone) panel();
  }

  function panel() {
    document.getElementById('intro')?.click(); // skip the opening animation
    const ua = navigator.userAgent, android = /Android/i.test(ua);
    const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    const inApp = /FBAN|FBAV|FB_IAB|Instagram|TikTok|musical_ly/i.test(ua);
    const box = document.createElement('div');
    box.id = 'install';
    box.innerHTML = `<div role="dialog" aria-modal="true" aria-labelledby="insTitle"><img src="/assets/img/apps/vibe-in-loop-icon-192.png" alt=""><h2 id="insTitle">Install Vibe in Loop</h2><p role="status"></p><button class="go" type="button">Install</button><button class="later" type="button">Not now</button></div>`;
    document.body.append(box);
    const text = box.querySelector('p'), go = box.querySelector('.go'), later = box.querySelector('.later'), app = document.getElementById('app');
    const esc = e => { if (e.key === 'Escape') close(); };
    const close = () => { box.remove(); app.inert = false; removeEventListener('keydown', esc); };
    app.inert = true; addEventListener('keydown', esc);
    later.onclick = close;

    const steps = () => { // no install prompt from this browser: say where its own menu has it
      go.hidden = true; later.textContent = 'Use it in the browser';
      text.textContent = ios ? 'Tap the Share button, then "Add to Home Screen".'
        : android ? 'Open the browser menu (⋮), then tap "Add to Home screen" or "Install app". Already installed? Open it from your home screen.'
        : 'Use the install icon in the address bar of Chrome or Edge. Already installed? Open it from your apps.';
    };
    if (inApp && android) {
      text.textContent = 'Open this page in Chrome to install it.';
      const a = document.createElement('a');
      a.className = 'go'; a.textContent = 'Open in Chrome';
      a.href = `intent://${location.host}${location.pathname}?install=1#Intent;scheme=https;package=com.android.chrome;end`;
      go.replaceWith(a); a.focus();
      return;
    }
    if (inApp && ios) { steps(); text.textContent = 'Open this page in Safari, tap the Share button, then "Add to Home Screen".'; return; }
    if (ios) { steps(); return; }

    text.textContent = 'Getting ready…'; go.disabled = true; go.style.opacity = .5;
    const timer = setTimeout(steps, 6000);
    ready = () => {
      clearTimeout(timer);
      text.textContent = 'Add it to your home screen and open it like an app.';
      go.hidden = go.disabled = false; go.style.opacity = ''; later.textContent = 'Not now'; go.focus();
    };
    go.onclick = async () => {
      if (!ask) return;
      const e = ask; ask = null; // a prompt can be shown only once
      e.prompt();
      const { outcome } = await e.userChoice;
      if (outcome === 'accepted') { track('vibe_in_loop_installed'); close(); } else steps();
    };
    if (ask) ready();
  }
}
