{
const $ = id => document.getElementById(id);
const audio = $('audio'), list = $('list'), seek = $('seek');
let songs = [];        // {id, name, dur, blob, bad} in play order
let cur = null;        // id of the current song
let url = null, want = false, seeking = false, resumeAt = 0;

/* ---------- saving: songs stay in this browser (IndexedDB) ---------- */
const dbp = new Promise((ok, no) => {
  const r = indexedDB.open('maala', 1) /* old name kept so saved songs stay */;
  r.onupgradeneeded = () => { r.result.createObjectStore('songs', {keyPath: 'id'}); r.result.createObjectStore('meta'); };
  r.onsuccess = () => ok(r.result);
  r.onerror = () => no(r.error);
}).catch(() => null);
async function store(name, mode, fn) {
  const db = await dbp;
  if (!db) throw new Error('no storage');
  return new Promise((ok, no) => {
    const t = db.transaction(name, mode), q = fn(t.objectStore(name));
    t.oncomplete = () => ok(q.result);
    t.onerror = t.onabort = () => no(t.error);
  });
}
const putSong = s => store('songs', 'readwrite', o => o.put({id: s.id, name: s.name, dur: s.dur, blob: s.blob}));
const saveOrder = () => store('meta', 'readwrite', o => o.put(songs.map(s => s.id), 'order')).catch(() => {});
const savePlace = () => { try { localStorage.maalaPlace = JSON.stringify({cur, t: audio.currentTime || resumeAt}); } catch {} };

/* ---------- helpers ---------- */
const count = n => n + (n === 1 ? ' song' : ' songs');
const idx = () => songs.findIndex(s => s.id === cur);
const time = s => { s = Math.floor(s || 0); const m = Math.floor(s / 60); return m + ':' + String(s % 60).padStart(2, '0'); };
let toastTimer, undo;
function toast(text, back) {
  const t = $('toast'), b = t.querySelector('button');
  t.querySelector('span').textContent = text;
  undo = back; b.hidden = !back; t.hidden = false;
  t.style.paddingRight = back ? '' : '18px';
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.hidden = true, 6000);
}
$('toast').querySelector('button').onclick = () => { $('toast').hidden = true; undo?.(); };

/* ---------- cassette ---------- */
const NOTES = [ // one beam pair, one single note
  '<path d="M9 17.5V5l11-2.5V15" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/><ellipse cx="6" cy="18" rx="4" ry="3.1" fill="currentColor"/><ellipse cx="17" cy="15.5" rx="4" ry="3.1" fill="currentColor"/>',
  '<path d="M11 18V3c1 4 6 4 6 9" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="8" cy="18.5" rx="4" ry="3.1" fill="currentColor"/>'];
// [start %, drift x, drift y (in % of the cassette's width), seconds per round, wait]
$('notes').innerHTML = [[35, -38, -48, 6.1, 0], [65, 34, -52, 7.3, .9], [35, -52, -14, 8.2, 2.1], [65, 53, -20, 6.7, 3], [50, 4, -58, 7.9, 3.9], [35, -46, 22, 9.1, 4.6], [65, 47, 20, 8.6, 1.6]].map(([l, x, y, t, w], i) =>
  `<svg viewBox="0 0 24 24" style="left:${l}%;--x:${x}cqw;--y:${y}cqw;--t:${t}s;--w:${w}s"><g color="#20222b" stroke="#20222b" stroke-width="3.4" stroke-linejoin="round">${NOTES[i % 2].replaceAll('stroke-width="2.6"', 'stroke-width="6"')}</g><g color="${['#ffd23f', '#ffffff', '#7fe0ff'][i % 3]}">${NOTES[i % 2]}</g></svg>`).join('');
{ // opening: the cassette lands, its name is written, then the credit, then the app
  const art = document.querySelector('#tape>svg').cloneNode(true), intro = $('intro');
  art.querySelector('defs').remove(); // shares the first drawing's definitions
  art.querySelectorAll('[id]').forEach(e => e.removeAttribute('id'));
  $('logo').prepend(art);
  const close = () => { intro.remove(); removeEventListener('keydown', close); };
  intro.onclick = close; addEventListener('keydown', close);
  setTimeout(close, 3850);
}
function wind() { // tape moves from the left reel to the right as the song plays
  const d = audio.duration, p = d > 0 && isFinite(d) ? audio.currentTime / d : 0;
  const r = x => Math.sqrt(34 ** 2 + x * (74 ** 2 - 34 ** 2)).toFixed(1);
  for (const [pack, shine, x, v] of [['left', 'shineL', 168, r(1 - p)], ['right', 'shineR', 312, r(p)]]) {
    $(pack).setAttribute('r', v); $(shine).setAttribute('transform', `translate(${x} 162) scale(${v / 74})`);
  }
}

/* ---------- drawing the queue ---------- */
const GRIP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M5 8h14M5 12h14M5 16h14"/></svg>';
const CROSS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>';
function render() {
  cancelDrag();
  list.replaceChildren(...songs.map(s => {
    const li = document.createElement('li');
    li.dataset.id = s.id;
    li.innerHTML = `<button class="grip" type="button">${GRIP}</button><button class="song" type="button"><b></b><i></i></button><button class="del" type="button">${CROSS}</button>`;
    const [g, p, d] = li.children;
    p.firstChild.textContent = s.name;
    g.setAttribute('aria-label', 'Move ' + s.name + ': press the up or down arrow key');
    d.setAttribute('aria-label', 'Remove ' + s.name);
    return li;
  }));
  mark();
}
function mark() { // everything that follows the current song and its details
  const i = idx(), n = songs.length, s = songs[i];
  [...list.children].forEach((li, k) => {
    if (!songs[k]) return; // row about to be redrawn
    li.className = (k === i ? 'on ' : '') + (songs[k].bad ? 'bad' : '');
    li.children[1].toggleAttribute('aria-current', k === i);
    li.children[1].lastChild.textContent = songs[k].bad ? "Can't play" : songs[k].dur ? time(songs[k].dur) : '';
  });
  const has = n > 0;
  $('none').hidden = has; $('bar').hidden = !has; $('big').hidden = has; $('more').hidden = !has;
  $('title').hidden = !s; $('next').hidden = !s; list.hidden = !has;
  $('sum').textContent = has ? `${count(n)}, ${time(songs.reduce((a, x) => a + (x.dur || 0), 0))} total` : 'No songs yet';
  if (s) {
    const nextUp = [...songs.slice(i + 1), ...songs.slice(0, i + 1)].find(x => !x.bad) || s;
    $('title').textContent = s.name;
    $('next').textContent = nextUp !== s ? 'Next: ' + nextUp.name : 'This song repeats';
  }
  if ('mediaSession' in navigator && window.MediaMetadata) navigator.mediaSession.metadata = s ? new MediaMetadata({title: s.name, artist: 'Vibe in Loop'}) : null;
}
function tick() {
  const d = isFinite(audio.duration) && audio.duration || songs[idx()]?.dur || 0;
  const t = seeking ? seek.value / 1000 * d : audio.readyState ? audio.currentTime : resumeAt;
  if (!seeking) seek.value = d ? t / d * 1000 : 0;
  seek.style.setProperty('--p', seek.value / 10 + '%');
  seek.setAttribute('aria-valuetext', time(t) + ' / ' + time(d));
  $('cur').textContent = time(t); $('dur').textContent = time(d);
  wind();
}
function showPlay() {
  $('app').classList.toggle('playing', want);
  $('play').querySelector('path').setAttribute('d', want ? 'M6 5h4.5v14H6zM13.5 5H18v14h-4.5z' : 'M7 4.5v15l13-7.5z');
  $('play').setAttribute('aria-label', want ? 'Pause' : 'Play');
  if ('mediaSession' in navigator) navigator.mediaSession.playbackState = want ? 'playing' : 'paused';
}

/* ---------- playing ---------- */
function load(id, at = 0) {
  cur = id; resumeAt = at;
  const s = songs[idx()], old = url;
  url = null;
  if (s) { url = URL.createObjectURL(s.blob); audio.src = url; }
  else { want = false; audio.removeAttribute('src'); audio.load(); }
  if (old) URL.revokeObjectURL(old);
  mark(); tick(); showPlay(); savePlace();
}
function go() {
  want = true; showPlay();
  audio.play().catch(e => { if (e.name === 'NotAllowedError') { want = false; showPlay(); } });
}
function playId(id) { if (id !== cur) load(id); else if (audio.ended) audio.currentTime = 0; go(); }
function step(dir) { // next or previous, round and round, past files that cannot play
  const n = songs.length; let i = idx();
  for (let k = 0; k < n; k++) {
    i = (i + dir + n) % n;
    if (songs[i].bad) continue;
    if (songs[i].id === cur) { resumeAt = 0; audio.currentTime = 0; } else load(songs[i].id);
    if (want) go();
    tick(); return;
  }
  want = false; showPlay();
}
const back = () => audio.currentTime > 4 ? (audio.currentTime = 0, tick()) : step(-1);
const toggle = () => { if (!cur) return; if (want) { want = false; audio.pause(); showPlay(); savePlace(); } else go(); };
$('play').onclick = toggle; $('skip').onclick = () => step(1); $('prev').onclick = back;
audio.onended = () => { want = true; step(1); };
audio.onloadedmetadata = () => {
  if (resumeAt && resumeAt < audio.duration) audio.currentTime = resumeAt;
  resumeAt = 0;
  const s = songs[idx()];
  if (s && !s.dur && isFinite(audio.duration)) { s.dur = audio.duration; putSong(s).catch(() => {}); mark(); }
  tick();
};
audio.ontimeupdate = tick;
audio.onplay = () => { want = true; showPlay(); };
audio.onpause = () => { // paused by the phone (a call, headphones out)
  if (!audio.ended && audio.readyState && !audio.error) { want = false; showPlay(); }
};
audio.onerror = () => {
  const s = songs[idx()];
  if (!s || !audio.getAttribute('src')) return;
  s.bad = true; mark(); toast(`This browser can't play "${s.name}"`);
  step(1);
};
seek.oninput = () => { seeking = true; tick(); };
seek.onchange = () => {
  seeking = false;
  if (audio.readyState && isFinite(audio.duration)) audio.currentTime = seek.value / 1000 * audio.duration;
  tick(); savePlace();
};
setInterval(() => want && savePlace(), 3000);
addEventListener('pagehide', savePlace);
if ('mediaSession' in navigator) for (const [k, f] of [['play', go], ['pause', () => want && toggle()], ['nexttrack', () => step(1)], ['previoustrack', back], ['seekto', d => { audio.currentTime = d.seekTime; }]])
  try { navigator.mediaSession.setActionHandler(k, f); } catch {}
addEventListener('keydown', e => {
  if (e.key === ' ' && !e.target.closest('button,input') && cur) { e.preventDefault(); toggle(); }
});

/* ---------- adding and removing ---------- */
const probe = blob => new Promise(ok => { // read the length
  const a = new Audio(), u = URL.createObjectURL(blob);
  const end = d => { clearTimeout(t); a.onloadedmetadata = a.onerror = null; a.removeAttribute('src'); URL.revokeObjectURL(u); ok(d); };
  const t = setTimeout(() => end(0), 8000);
  a.preload = 'metadata'; a.onloadedmetadata = () => end(isFinite(a.duration) ? a.duration : 0); a.onerror = () => end(-1); a.src = u;
});
async function add(files) {
  const all = [...files], ok = all.filter(f => /^audio\//.test(f.type) || /\.(mp3|m4a|aac|wav|ogg|oga|opus|flac|weba)$/i.test(f.name));
  if (!ok.length) { if (all.length) toast('That isn\'t a song file. Choose an MP3, M4A or WAV file.'); return; }
  const fresh = ok.map((f, i) => ({
    id: Date.now().toString(36) + i + Math.random().toString(36).slice(2, 7),
    name: f.name.replace(/\.[^.]+$/, '').replace(/_+/g, ' ').trim() || 'Song', dur: 0, blob: f}));
  songs.push(...fresh);
  if (!cur) load(fresh[0].id);
  render();
  toast(all.length > ok.length ? `${count(ok.length)} added, ${all.length - ok.length} skipped (not a song file)` : `${count(ok.length)} added`);
  navigator.storage?.persist?.().catch(() => {});
  let lost = 0;
  for (const s of fresh) {
    const d = await probe(s.blob);
    if (d < 0) s.bad = true; else s.dur = s.dur || d;
    if (!songs.includes(s)) continue; // removed meanwhile
    mark(); tick();
    try { await putSong(s); } catch { lost++; }
  }
  await saveOrder();
  if (lost) toast(`${count(lost)} could not be saved. You can play now, but will need to add again after closing the page.`);
}
function remove(id) {
  const i = songs.findIndex(s => s.id === id), [s] = songs.splice(i, 1), was = want, now = id === cur;
  if (now) { load(songs.length ? songs[i % songs.length].id : null); if (was && songs.length) go(); }
  render(); tick(); saveOrder();
  store('songs', 'readwrite', o => o.delete(id)).catch(() => {});
  list.children[Math.min(i, songs.length - 1)]?.children[2].focus({preventScroll: true});
  toast(`"${s.name}" removed`, () => {
    songs.splice(Math.min(i, songs.length), 0, s);
    if (!cur) load(s.id);
    render(); tick(); putSong(s).catch(() => {}); saveOrder();
  });
}
$('big').onclick = $('more').onclick = () => $('file').click();
$('file').onchange = e => { const f = [...e.target.files]; e.target.value = ''; add(f); };
let depth = 0;
const hasFiles = e => e.dataTransfer?.types.includes('Files');
addEventListener('dragenter', e => { if (hasFiles(e)) { depth++; $('drop').hidden = false; } });
addEventListener('dragleave', e => { if (hasFiles(e) && --depth <= 0) { depth = 0; $('drop').hidden = true; } });
addEventListener('dragover', e => { if (hasFiles(e)) e.preventDefault(); });
addEventListener('drop', e => { if (hasFiles(e)) { e.preventDefault(); depth = 0; $('drop').hidden = true; add(e.dataTransfer.files); } });

/* ---------- ordering: drag the handle (or, with a mouse, the whole row) ---------- */
let drag = null, justDragged = false;
const scroller = () => getComputedStyle(list).overflowY === 'auto' ? list : document.scrollingElement;
function move(from, to) {
  if (from === to) return;
  songs.splice(to, 0, ...songs.splice(from, 1));
  render(); tick(); saveOrder();
  $('say').textContent = `${songs[to].name} is now number ${to + 1}`;
}
list.addEventListener('pointerdown', e => {
  justDragged = false;
  const li = e.target.closest('li');
  if (!li || drag || e.button || e.target.closest('.del')) return;
  const grip = e.target.closest('.grip');
  if (!grip && e.pointerType !== 'mouse') return;
  const box = scroller();
  drag = {li, id: e.pointerId, from: [...list.children].indexOf(li), y0: e.clientY, y: e.clientY, box, s0: box.scrollTop, h: li.offsetHeight, live: false};
  drag.to = drag.from;
});
addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;
  drag.y = e.clientY;
  if (!drag.live) {
    if (Math.abs(drag.y - drag.y0) < 5) return;
    drag.live = true; list.classList.add('drag'); drag.li.classList.add('held');
    try { drag.li.setPointerCapture(e.pointerId); } catch {}
    drag.raf = requestAnimationFrame(edge);
  }
  place();
});
function place() {
  const d = drag, last = list.children.length - 1;
  const dy = Math.max(-d.from * d.h, Math.min((last - d.from) * d.h, d.y - d.y0 + d.box.scrollTop - d.s0));
  d.to = Math.round(d.from + dy / d.h);
  d.li.style.transform = `translateY(${dy}px)`;
  [...list.children].forEach((li, i) => {
    if (li !== d.li) li.style.transform = i > d.from && i <= d.to ? `translateY(${-d.h}px)` : i < d.from && i >= d.to ? `translateY(${d.h}px)` : '';
  });
}
function edge() { // scroll when held near the top or bottom
  if (!drag) return;
  const inner = drag.box === list, r = list.getBoundingClientRect();
  const top = inner ? r.top : 0, bottom = inner ? r.bottom : $('bar').getBoundingClientRect().top;
  const up = top + 56 - drag.y, down = drag.y - bottom + 56;
  if (up > 0 && drag.to > 0) drag.box.scrollTop -= Math.min(14, up / 4);
  else if (down > 0 && drag.to < songs.length - 1) drag.box.scrollTop += Math.min(14, down / 4);
  place();
  drag.raf = requestAnimationFrame(edge);
}
function cancelDrag() {
  if (!drag) return;
  cancelAnimationFrame(drag.raf); list.classList.remove('drag');
  for (const li of list.children) { li.style.transform = ''; li.classList.remove('held'); }
  drag = null;
}
addEventListener('pointerup', e => {
  if (!drag || e.pointerId !== drag.id) return;
  const {live, from, to} = drag;
  cancelDrag();
  if (live) { justDragged = true; setTimeout(() => justDragged = false, 50); move(from, to); }
});
addEventListener('pointercancel', e => { if (drag?.id === e.pointerId) cancelDrag(); });
list.addEventListener('click', e => {
  const li = e.target.closest('li');
  if (!li || justDragged) return;
  if (e.target.closest('.del')) remove(li.dataset.id);
  else if (e.target.closest('.song')) li.dataset.id === cur && want ? toggle() : playId(li.dataset.id);
});
list.addEventListener('keydown', e => {
  if (!e.target.closest('.grip') || !/^Arrow(Up|Down)$/.test(e.key)) return;
  e.preventDefault();
  const i = [...list.children].indexOf(e.target.closest('li')), to = i + (e.key === 'ArrowUp' ? -1 : 1);
  if (to < 0 || to >= songs.length) return;
  move(i, to); list.children[to].firstChild.focus();
});

/* ---------- start: bring back the saved queue ---------- */
render(); showPlay();
(async () => {
  let saved = [], order = [], at = {};
  try { saved = await store('songs', 'readonly', o => o.getAll()); order = await store('meta', 'readonly', o => o.get('order')) || []; } catch {}
  try { at = JSON.parse(localStorage.maalaPlace || '{}'); } catch {}
  if (!saved.length) return;
  const pos = id => { const i = order.indexOf(id); return i < 0 ? 1e9 : i; };
  saved.sort((a, b) => pos(a.id) - pos(b.id));
  songs = [...saved, ...songs];
  if (!cur) { const known = songs.some(s => s.id === at.cur); load(known ? at.cur : songs[0].id, known ? at.t || 0 : 0); }
  render(); tick();
})();
}
