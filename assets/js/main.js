(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.add('js');
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

  /* Year */
  $$('#year, .year').forEach(function (y) { y.textContent = new Date().getFullYear(); });

  /* Sticky nav state */
  var nav = $('.nav');
  function onScroll() { nav.classList.toggle('scrolled', window.scrollY > 20); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* Mobile menu */
  var burger = $('#burger'), menu = $('#menu');
  function closeMenu() { menu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }
  burger.addEventListener('click', function () {
    var open = menu.classList.toggle('open');
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  $$('#menu a').forEach(function (a) { a.addEventListener('click', closeMenu); });

  /* Active link while scrolling */
  var links = $$('#menu a[href^="#"]');
  var sections = links.map(function (a) { return $(a.getAttribute('href')); }).filter(Boolean);
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id); });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* Dark / light mode (variation from the original site) */
  var themeBtn = $('#themeToggle');
  function setThemeIcon() {
    themeBtn.querySelector('use').setAttribute('href', root.classList.contains('light') ? '#i-moon' : '#i-sun');
  }
  themeBtn.addEventListener('click', function () {
    root.classList.toggle('light');
    store('ap-theme', root.classList.contains('light') ? 'light' : 'dark');
    setThemeIcon();
  });
  setThemeIcon();

  /* Yellow accent switcher (5 shades from the original site) */
  var sw = $('#switcher'), swToggle = $('#switcherToggle');
  swToggle.addEventListener('click', function () {
    var open = sw.classList.toggle('open');
    swToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  window.addEventListener('scroll', function () { sw.classList.remove('open'); }, { passive: true });
  var saved = read('ap-accent');
  $$('.swatches button').forEach(function (b) {
    if (saved) b.classList.toggle('active', b.dataset.color === saved);
    b.addEventListener('click', function () {
      root.style.setProperty('--y', b.dataset.color);
      store('ap-accent', b.dataset.color);
      $$('.swatches button').forEach(function (x) { x.classList.toggle('active', x === b); });
    });
  });

  /* WhatsApp chat widget (same style as Padma Hostel site) */
  (function () {
    var NUMBER = '9779761119707';
    var MSGS = [
      ['🎯', 'Get a free audit', 'Hi Arun! I would like a free digital marketing audit for my business.'],
      ['📈', 'Facebook & Instagram ads', 'Hi Arun! I want to run Facebook & Instagram ads for my business.'],
      ['🔍', 'SEO / rank on Google', 'Hi Arun! I want my business to rank higher on Google.'],
      ['🌐', 'Website design', 'Hi Arun! I need a website for my business.'],
      ['🎬', 'Reels & video editing', 'Hi Arun! I need reels / video editing for my brand.'],
      ['💬', 'Something else', 'Hi Arun! ']
    ];
    var root = document.createElement('div');
    root.className = 'wa-widget';
    root.innerHTML =
      '<div class="wa-box" id="waBox" role="dialog" aria-label="Chat with Arun on WhatsApp" hidden>' +
        '<div class="wa-head">' +
          '<img class="wa-avatar" src="/assets/img/logo-96.png" alt="" width="40" height="40">' +
          '<span><strong>Arun Poudel</strong><small>Usually replies within an hour</small></span>' +
          '<button type="button" class="wa-x" aria-label="Close">&times;</button>' +
        '</div>' +
        '<div class="wa-body">' +
          '<p class="wa-bubble">Namaste! 🙏 How can I help your business grow? Pick a topic and it opens in WhatsApp.</p>' +
          '<div class="wa-options"></div>' +
        '</div>' +
      '</div>' +
      '<button type="button" class="wa-fab" aria-label="Chat on WhatsApp" aria-expanded="false" aria-controls="waBox">' +
        '<svg class="ic"><use href="#i-wa"/></svg><span class="wa-fab-label">Chat with me</span>' +
      '</button>';
    document.body.appendChild(root);
    var box = root.querySelector('.wa-box'), fab = root.querySelector('.wa-fab'), opts = root.querySelector('.wa-options');
    MSGS.forEach(function (m) {
      var a = document.createElement('a');
      a.className = 'wa-opt'; a.target = '_blank'; a.rel = 'noopener';
      a.href = 'https://wa.me/' + NUMBER + '?text=' + encodeURIComponent(m[2]);
      a.innerHTML = '<span class="wa-emo">' + m[0] + '</span><span></span>';
      a.lastChild.textContent = m[1];
      opts.appendChild(a);
    });
    function open() { box.hidden = false; requestAnimationFrame(function () { box.classList.add('open'); }); fab.setAttribute('aria-expanded', 'true'); }
    function close() { box.classList.remove('open'); fab.setAttribute('aria-expanded', 'false'); setTimeout(function () { if (!box.classList.contains('open')) box.hidden = true; }, 200); }
    fab.addEventListener('click', function () { box.classList.contains('open') ? close() : open(); });
    root.querySelector('.wa-x').addEventListener('click', close);
    opts.addEventListener('click', function (e) { if (e.target.closest('.wa-opt')) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    document.addEventListener('click', function (e) { if (box.classList.contains('open') && !root.contains(e.target)) close(); });
  })();

  /* Typing roles (variation from the original site) */
  var el = $('#typing');
  var roles = ['Digital Marketer', 'SEO Specialist', 'Meta Ads Expert', 'Video Editor', 'Graphic Designer', 'Website Designer'];
  var ri = 0, ci = roles[0].length, del = true;
  function tick() {
    var r = roles[ri];
    el.textContent = r.slice(0, ci);
    if (!del && ci < r.length) { ci++; return setTimeout(tick, 85); }
    if (!del) { del = true; return setTimeout(tick, 1500); }
    if (ci > 0) { ci--; return setTimeout(tick, 45); }
    del = false; ri = (ri + 1) % roles.length; setTimeout(tick, 250);
  }
  if (el) setTimeout(tick, 1800);


  /* Phone: "Swipe" hint above each slider */
  $$('.cards, .work-grid, .tl-grid, .steps, .app-grid').forEach(function (g) {
    var h = document.createElement('p'); h.className = 'swipe-hint'; h.setAttribute('aria-hidden', 'true');
    h.innerHTML = 'Swipe <svg class="ic"><use href="#i-arrow"/></svg>';
    g.parentNode.insertBefore(h, g);
  });


  /* App page: English / Nepali description switch */
  $$('.lang-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      var lang = b.dataset.lang;
      $$('.lang-btn').forEach(function (x) { var on = x === b; x.classList.toggle('active', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      $$('[data-lang-panel]').forEach(function (p) { p.hidden = p.dataset.langPanel !== lang; });
      try { localStorage.setItem('ap-app-lang', lang); } catch (e) {}
    });
  });
  try { var savedLang = localStorage.getItem('ap-app-lang'); if (savedLang) { var lb = $('.lang-btn[data-lang="' + savedLang + '"]'); if (lb) lb.click(); } } catch (e) {}

  /* App page: reviews that mention the app */
  var dmBox = $('#dmReviews');
  if (dmBox && window.fetch) {
    fetch('/assets/data/dosemate-reviews.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (list) {
      list = (list || []).filter(function (r) { return /dose\s*mate|डोजमेट/i.test(r.text || ''); });
      if (!list.length) return;
      dmBox.innerHTML = '';
      list.forEach(function (r) {
        var f = document.createElement('figure'); f.className = 'app-review';
        var st = document.createElement('div'); st.className = 'app-review-stars'; st.textContent = '★★★★★'.slice(0, Math.max(1, Math.min(5, r.rating || 5)));
        var q = document.createElement('blockquote'); q.textContent = r.text;
        var c = document.createElement('figcaption'); c.textContent = r.name || 'Google user';
        if (r.date) { var d = document.createElement('small'); d.textContent = r.date; c.appendChild(d); }
        f.appendChild(st); f.appendChild(q); f.appendChild(c); dmBox.appendChild(f);
      });
    }).catch(function () {});
  }




  /* Christmas mode: on until the end of 25 Dec 2026 (Nepal time), then switches itself off */
  (function () {
    var START = new Date('2026-12-20T00:00:00+05:45').getTime();
    var END = new Date('2026-12-26T00:00:00+05:45').getTime();
    var now = Date.now();
    if (/[?&]xmas=1/.test(location.search)) { now = START + 1; }
    if (now < START || now >= END) return;
    root.classList.add('xmas');

    // Santa hat on the header logo
    var logo = $('.nav .logo');
    if (logo) {
      var hat = document.createElement('span'); hat.className = 'xmas-hat'; hat.setAttribute('aria-hidden', 'true');
      hat.innerHTML = '<svg viewBox="0 0 64 52"><path d="M6 40 C14 14 34 2 50 8 C58 11 60 20 56 26 C52 18 44 16 38 20 C30 26 30 34 32 40 Z" fill="#d62828"/><path d="M50 8 C58 11 60 20 56 26" fill="none" stroke="#a61e1e" stroke-width="2"/><rect x="2" y="36" width="36" height="12" rx="6" fill="#fff"/><circle cx="57" cy="28" r="6.5" fill="#fff"/></svg>';
      logo.appendChild(hat);
    }

    // Twinkling lights under the menu bar
    var nav = $('.nav');
    if (nav) {
      var lights = document.createElement('div'); lights.className = 'xmas-lights'; lights.setAttribute('aria-hidden', 'true');
      var html = ''; for (var i = 0; i < 40; i++) html += '<i></i>';
      lights.innerHTML = html; nav.appendChild(lights);
    }

    // Greeting above the main heading
    var spot = $('.hero-copy h1') || $('.page-hero h1');
    if (spot) {
      var g = document.createElement('p'); g.className = 'xmas-greet';
      g.innerHTML = '<span aria-hidden="true">🎄</span> Merry Christmas & Happy New Year!';
      spot.parentNode.insertBefore(g, spot);
    }


    // Tools page: every app and game becomes a Christmas gift
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var colors = ['#d62828', '#1f8a4c', '#2b59c3', '#7b2cbf', '#0f9d9a', '#e0457b', '#c0392b'];
    $$('.app-card').forEach(function (card, i) {
      if (card.classList.contains('app-soon')) return;
      var top = card.querySelector('.app-card-top');
      var main = card.querySelector('.app-btns .btn-y');
      if (!top || !main) return;
      var icon = top.querySelector('picture') || top.querySelector('img');
      if (!icon) return;
      var href = main.getAttribute('href'), newTab = card.hasAttribute('data-newtab');
      var gift = document.createElement('span'); gift.className = 'gift';
      gift.style.setProperty('--gift', colors[i % colors.length]);
      gift.setAttribute('aria-hidden', 'true');
      var logo = document.createElement('span'); logo.className = 'gift-logo';
      icon.parentNode.insertBefore(gift, icon); logo.appendChild(icon);
      gift.innerHTML = '<span class="gift-spark"></span><span class="gift-box"></span><span class="gift-lid"></span>';
      gift.insertBefore(logo, gift.firstChild);
      var tip = document.createElement('small'); tip.className = 'gift-tip'; tip.textContent = '🎁 Tap to open';
      var txt = top.lastElementChild; if (txt && !txt.classList.contains('gift')) txt.appendChild(tip);
      function openGift(e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
        if (newTab) { // the link itself opens the new tab; the gift opens here meanwhile
          card.classList.add('opening');
          setTimeout(function () { card.classList.remove('opening'); }, 1300);
          return;
        }
        e.preventDefault();
        if (card.classList.contains('opening')) return;
        if (reduce) { location.href = href; return; }
        card.classList.add('opening');
        setTimeout(function () { location.href = href; }, 1300);
      }
      top.addEventListener('click', openGift);
      main.addEventListener('click', openGift);
      if (!newTab) { top.removeAttribute('target'); main.removeAttribute('target'); }
    });

    // Gentle snowfall, the same on phones and computers.
    // The falling snow and the pile at the bottom are two layers: the pile layer is pinned to the bottom
    // of the screen, so it stays there while the phone's address bar shows and hides during scrolling.
    var cv = document.createElement('canvas'); cv.className = 'xmas-snow'; cv.setAttribute('aria-hidden', 'true');
    var pc = document.createElement('canvas'); pc.className = 'xmas-pile'; pc.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cv); document.body.appendChild(pc);
    var ctx = cv.getContext('2d'), pctx = pc.getContext('2d'), W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), flakes = [];
    var phone = innerWidth < 700, N = phone ? 110 : 190, COL = 4, MAXH = phone ? 16 : 26, PH = MAXH + 10, pile = [];
    // the falling layer is sized to the tallest screen height and only re-made when the width changes,
    // so scrolling on a phone never rebuilds it
    function size() {
      var w = innerWidth, h = Math.max(innerHeight, document.documentElement.clientHeight, screen.height || 0);
      if (w === W && h <= H) return;
      W = w; H = Math.max(H, h);
      cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + 'px'; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pc.width = W * dpr; pc.height = PH * dpr; pc.style.height = PH + 'px'; pctx.setTransform(dpr, 0, 0, dpr, 0, 0); pileDirty = true;
      var n = Math.ceil(W / COL) + 2, ph = Math.random() * 6;
      while (pile.length < n) { var i = pile.length; pile.push(MAXH * (.35 + .12 * Math.sin(i * .09 + ph) + .08 * Math.sin(i * .23 + ph * 2))); }
      pile.length = n;
    }
    size(); addEventListener('resize', size);
    function flake(top) {
      var big = Math.random() < .12;
      return { x: Math.random() * W, y: top ? -4 - Math.random() * 40 : Math.random() * innerHeight,
        r: big ? 1.8 + Math.random() * .9 : .6 + Math.random() * 1.1, s: .18 + Math.random() * .45,
        d: Math.random() * 6.28, o: .35 + Math.random() * .6, tw: Math.random() * 6.28 };
    }
    for (var k = 0; k < N; k++) flakes.push(flake(false));
    function settle(x, r) {
      var c = Math.max(0, Math.min(pile.length - 1, Math.round(x / COL))), add = r * 1.6;
      for (var j = -3; j <= 3; j++) {
        var q = c + j; if (q < 0 || q >= pile.length) continue;
        pile[q] = Math.min(MAXH, pile[q] + add * (1 - Math.abs(j) / 4));
      }
      // let steep spots slide down so the pile stays soft and rounded
      for (var m = 1; m < pile.length; m++) {
        var diff = pile[m] - pile[m - 1];
        if (Math.abs(diff) > 1.4) { var mv = diff * .25; pile[m] -= mv; pile[m - 1] += mv; }
      }
    }
    var running = true, last = 0, pileDirty = true, wasLight = null;
    function drawPile(light) {
      pctx.clearRect(0, 0, W, PH);
      pctx.globalAlpha = light ? .95 : .9;
      pctx.beginPath(); pctx.moveTo(0, PH);
      for (var c = 0; c < pile.length; c++) {
        var x = c * COL, y = PH - pile[c];
        if (c === 0) pctx.lineTo(x, y); else { var px = (c - 1) * COL, py = PH - pile[c - 1]; pctx.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2); }
      }
      pctx.lineTo(W, PH); pctx.closePath();
      var g = pctx.createLinearGradient(0, PH - MAXH, 0, PH);
      g.addColorStop(0, '#ffffff'); g.addColorStop(1, light ? '#dbe7f3' : '#cfe0f0');
      pctx.fillStyle = g; pctx.shadowColor = light ? 'rgba(80,110,140,.35)' : 'rgba(180,210,255,.5)'; pctx.shadowBlur = 6;
      pctx.fill(); pctx.shadowBlur = 0; pctx.globalAlpha = 1;
    }
    function draw(t) {
      if (!running) return;
      var dt = Math.min(50, t - (last || t)); last = t;
      var light = root.classList.contains('light'), vh = innerHeight;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = light ? '#9db4cc' : '#fff';
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.y += f.s * dt * .06; f.d += dt * .0009; f.x += Math.sin(f.d) * .22; f.tw += dt * .003;
        if (f.x > W + 5) f.x = -5; else if (f.x < -5) f.x = W + 5;
        // land on the pile at the bottom of what is visible right now
        var ground = vh - (pile[Math.max(0, Math.min(pile.length - 1, Math.round(f.x / COL)))] || 0);
        if (f.y >= ground) { settle(f.x, f.r); pileDirty = true; flakes[i] = flake(true); continue; }
        ctx.globalAlpha = f.o * (.7 + .3 * Math.sin(f.tw));
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.2832); ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (pileDirty || light !== wasLight) { drawPile(light); pileDirty = false; wasLight = light }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
    document.addEventListener('visibilitychange', function () {
      running = !document.hidden; if (running) { last = 0; requestAnimationFrame(draw); }
    });
  })();

  /* Gravity Yeti promo pop-up (runs until 5 Jan 2027, shows at most once a day).
     During Christmas it starts as a gift to open; after Christmas it shows the game straight away. */
  (function () {
    var END = new Date('2027-01-05T00:00:00+05:45').getTime();
    var GAP = 24 * 60 * 60 * 1000;
    var KEY = 'yeti-promo';
    if (Date.now() > END || /\/games\//.test(location.pathname)) return;
    var last = 0; try { last = +localStorage.getItem(KEY) || 0; } catch (e) {}
    if (Date.now() - last < GAP) return;
    var xmas = root.classList.contains('xmas');
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var GAME = '/games/gravity-yeti/';
    var ICON = '/games/gravity-yeti/icon-192.png';
    var wrap = document.createElement('div');
    wrap.className = 'promo'; wrap.hidden = true;
    wrap.setAttribute('role', 'dialog'); wrap.setAttribute('aria-modal', 'true'); wrap.setAttribute('aria-labelledby', 'promoTitle');
    wrap.innerHTML =
      '<div class="promo-card' + (xmas ? ' promo-giftmode' : '') + '">' +
        '<button type="button" class="promo-x" aria-label="Close">&times;</button>' +
        '<div class="promo-stage promo-gift-stage">' +
          '<span class="promo-badge">🎄 A gift for you</span>' +
          '<button type="button" class="promo-giftbtn" aria-label="Open the gift">' +
            '<span class="gift" style="--gift:#d62828"><span class="gift-logo"><img src="' + ICON + '" alt=""></span><span class="gift-spark"></span><span class="gift-box"></span><span class="gift-lid"></span></span>' +
          '</button>' +
          '<h2 id="promoTitle">Merry Christmas!</h2>' +
          '<p class="promo-text">Something fun is waiting inside. Tap the gift to open it.</p>' +
          '<button type="button" class="btn btn-y promo-dl promo-opengift">🎁 Open gift</button>' +
        '</div>' +
        '<div class="promo-stage promo-reveal"' + (xmas ? ' hidden' : '') + '>' +
          '<span class="promo-badge">New game</span>' +
          '<img class="promo-icon" src="' + ICON + '" width="96" height="96" alt="Gravity Yeti game icon">' +
          '<h2' + (xmas ? '' : ' id="promoTitle"') + '>Gravity Yeti</h2>' +
          '<p class="promo-tag">Flip gravity. Outrun the avalanche.</p>' +
          '<p class="promo-text">Run on the floor or ceiling of Himalayan ice caves and escape the avalanche. Free to play on your phone or computer.</p>' +
          '<a class="btn btn-y promo-dl promo-play" href="' + GAME + '" data-track="game_play_gravity_yeti_popup">▶ Play now</a>' +
          '<a class="promo-more" href="/tools/#games">See all games</a>' +
        '</div>' +
      '</div>';
    if (!xmas) wrap.querySelector('.promo-gift-stage').remove();
    document.body.appendChild(wrap);
    var card = wrap.querySelector('.promo-card');
    function close() {
      wrap.classList.remove('show'); root.classList.remove('promo-open');
      setTimeout(function () { wrap.hidden = true; }, 250);
    }
    function reveal() {
      var g = wrap.querySelector('.promo-gift-stage'), r = wrap.querySelector('.promo-reveal');
      if (g) g.hidden = true; r.hidden = false; card.classList.add('revealed');
      var p = wrap.querySelector('.promo-play'); if (p) p.focus({ preventScroll: true });
    }
    function openGift() {
      if (card.classList.contains('opening')) return;
      try { if (window.gtag) gtag('event', 'yeti_gift_open'); } catch (e) {}
      if (reduce) { reveal(); return; }
      card.classList.add('opening');
      setTimeout(reveal, 1200);
    }
    $$('.promo-giftbtn, .promo-opengift', wrap).forEach(function (b) { b.addEventListener('click', openGift); });
    wrap.querySelector('.promo-x').addEventListener('click', function () { try { if (window.gtag) gtag('event', 'yeti_popup_close'); } catch (e) {} close(); });
    wrap.addEventListener('click', function (e) { if (e.target === wrap) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !wrap.hidden) close(); });
    setTimeout(function () {
      wrap.hidden = false; try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {}
      requestAnimationFrame(function () { wrap.classList.add('show'); root.classList.add('promo-open'); });
      try { if (window.gtag) gtag('event', 'yeti_popup_view'); } catch (e) {}
      var f = wrap.querySelector(xmas ? '.promo-opengift' : '.promo-play'); if (f) f.focus({ preventScroll: true });
    }, 1500);
  })();

  /* DoseMate: download tracking (Google Analytics) + public download counter */
  var COUNTER = 'https://abacus.jasoncameron.dev';
  var CKEY = 'arunpoudel10/dosemate-users'; /* counted inside the DoseMate app, once per user */
  function fmt(n) { return n >= 1000000 ? (Math.floor(n / 100000) / 10) + 'M+' : n >= 1000 ? (Math.floor(n / 100) / 10) + 'K+' : String(n); }
  function showCount(n) {
    if (typeof n !== 'number' || n < 1) return;
    $$('[data-dl-count]').forEach(function (el) {
      el.hidden = false;
      $$('[data-dl-num]', el).forEach(function (b) { b.textContent = fmt(n); });
      var w = el.querySelector('span:not([data-dl-num])'); if (w && !el.classList.contains('dl-inline')) w.textContent = n === 1 ? 'download' : 'downloads';
    });
  }
  if ($('[data-dl-count]') && window.fetch) {
    fetch(COUNTER + '/get/' + CKEY).then(function (r) { return r.json(); }).then(function (d) { showCount(d.value); }).catch(function () {});
  }
  $$('[data-track]').forEach(function (a) {
    a.addEventListener('click', function () {
      var ev = a.dataset.track;
      try { if (window.gtag) gtag('event', ev, { link_url: a.href, page_path: location.pathname }); } catch (e) {}
    });
  });

  /* Reveal on scroll + skill bars */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    reveals.forEach(function (r) { io.observe(r); });
  } else { reveals.forEach(function (r) { r.classList.add('in'); }); }

  /* Portfolio filter */
  $$('.filter').forEach(function (f) {
    f.addEventListener('click', function () {
      $$('.filter').forEach(function (x) { x.classList.toggle('active', x === f); });
      var cat = f.dataset.filter;
      $$('.work').forEach(function (w) {
        var show = cat === 'all' || w.dataset.cat.split(' ').indexOf(cat) > -1;
        w.classList.toggle('hide', !show);
        if (show) w.classList.add('in');
      });
    });
  });

  /* Reviews carousel (variation from the original site) */
  var track = $('#reviewTrack'), dotsWrap = $('#reviewDots');
  if (track) {
    var cards = $$('.review', track), idx = 0, timer;
    function perView() { return window.innerWidth <= 600 ? 1 : window.innerWidth <= 1080 ? 2 : 3; }
    function pages() { return Math.max(1, cards.length - perView() + 1); }
    function buildDots() {
      dotsWrap.innerHTML = '';
      for (var i = 0; i < pages(); i++) {
        (function (n) {
          var d = document.createElement('button'); d.type = 'button'; d.setAttribute('aria-label', 'Show review ' + (n + 1));
          d.addEventListener('click', function () { go(n); restart(); });
          dotsWrap.appendChild(d);
        })(i);
      }
    }
    function go(n) {
      idx = (n + pages()) % pages();
      track.style.transform = 'translateX(-' + (idx * 100 / perView()) + '%)';
      $$('button', dotsWrap).forEach(function (d, i) { d.classList.toggle('active', i === idx); });
    }
    function restart() { clearInterval(timer); timer = setInterval(function () { go(idx + 1); }, 5000); }
    $('.car-btn.prev').addEventListener('click', function () { go(idx - 1); restart(); });
    $('.car-btn.next').addEventListener('click', function () { go(idx + 1); restart(); });
    track.addEventListener('mouseenter', function () { clearInterval(timer); });
    track.addEventListener('mouseleave', restart);
    var sx = null;
    track.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', function (e) {
      if (sx === null) return; var dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 40) { go(idx + (dx < 0 ? 1 : -1)); restart(); } sx = null;
    });
    var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { buildDots(); go(Math.min(idx, pages() - 1)); }, 150); });
    buildDots(); go(0); restart();
  }

  /* Toast */
  var toast = $('#toast'), tt;
  function showToast(msg) { toast.textContent = msg; toast.classList.add('show'); clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove('show'); }, 4000); }

  /* Contact form -> WhatsApp (variation from the original site) */
  var form = $('#contactForm');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      $$('[required]', form).forEach(function (f) { var bad = !f.value.trim(); f.classList.toggle('invalid', bad); if (bad) ok = false; });
      if (!ok) { showToast('Please fill in the required fields.'); return; }
      var d = new FormData(form);
      var msg = '*New enquiry from arunpoudel10.com.np*\n\n' +
        '*Name:* ' + d.get('name') + '\n' +
        '*Contact:* ' + d.get('contact') + '\n' +
        '*Business:* ' + (d.get('company') || '-') + '\n' +
        '*Service:* ' + (d.get('service') || '-') + '\n' +
        '*Budget:* ' + (d.get('budget') || '-') + '\n\n' +
        '*Details:*\n' + d.get('message');
      window.open('https://wa.me/9779761119707?text=' + encodeURIComponent(msg), '_blank', 'noopener');
      showToast("Opening WhatsApp… I'll reply within 24 hours.");
      form.reset();
    });
  }
})();
