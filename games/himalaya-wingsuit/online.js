/* Himalaya Wingsuit online: Google sign-in, player card (shared with Arun's other games), World Ranking (monthly, Nepal time).
   Uses its own boards (hwr-YYYYMM, hwr-all), its own run timer (hwsRuns) and its own winners (winners/hwr-YYYYMM),
   so Gravity Yeti's boards and records are never touched. */
import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js';
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, onAuthStateChanged, signOut }
  from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js';
import { getFirestore, doc, getDoc, setDoc, updateDoc, deleteDoc, writeBatch, collection, query, orderBy, limit, getDocs, where,
  getCountFromServer, serverTimestamp } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';

const app = initializeApp({
  apiKey: 'AIzaSyCoOp-7gW3I783HU67qrBX2zrfdg0qb6Y0',
  authDomain: 'arun-poudel-games.firebaseapp.com',
  projectId: 'arun-poudel-games',
  storageBucket: 'arun-poudel-games.firebasestorage.app',
  messagingSenderId: '373329925469',
  appId: '1:373329925469:web:98a1010986b6a30bd4c4b4'
});
const auth = getAuth(app), db = getFirestore(app), prov = new GoogleAuthProvider();
prov.setCustomParameters({ prompt: 'select_account' });

const $ = id => document.getElementById(id);
const ADMIN = 'arunpoudel9957@gmail.com';
const AV = [['🐻‍❄️', '#2b6cb0'], ['🦊', '#c05621'], ['🐼', '#4a5568'], ['🐯', '#b7791f'], ['🐧', '#2c5282'], ['🦁', '#975a16'], ['🐸', '#2f855a'], ['🐵', '#6b46c1']];
const NPT = 345 * 60000;
const store = { get: k => { try { return sessionStorage.getItem(k) } catch (e) { return null } }, set: (k, v) => { try { sessionStorage.setItem(k, v) } catch (e) {} } };

let user = null, prof = null, my = { m: 0, a: 0, rank: 0, k: 0 }, runP = null, authKnown = false, pending = null;

/* ---------- months (Nepal time) ---------- */
function ym(off = 0) {
  const d = new Date(Date.now() + NPT); let y = d.getUTCFullYear(), m = d.getUTCMonth() + 1 + off;
  while (m < 1) { m += 12; y-- } while (m > 12) { m -= 12; y++ }
  return y * 100 + m;
}
// ring scoring (1 ring = 1 point) uses new boards; the old distance boards hws-YYYYMM / hws-all stay saved untouched
const board = k => 'hwr-' + k, ALL = 'hwr-all';
const players = b => collection(db, 'boards', b, 'players');
const monthName = k => new Date(Date.UTC(Math.floor(k / 100), k % 100 - 1, 15)).toLocaleDateString('en', { month: 'long', year: 'numeric' });
function endsIn() {
  const d = new Date(Date.now() + NPT), end = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1) - NPT;
  const ms = Math.max(0, end - Date.now()), days = Math.floor(ms / 864e5), hrs = Math.floor(ms % 864e5 / 36e5);
  return days > 0 ? days + 'd ' + hrs + 'h' : hrs + 'h ' + Math.floor(ms % 36e5 / 6e4) + 'm';
}

/* ---------- little helpers ---------- */
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e };
function avEl(photo, big) {
  const s = el('span', 'av' + (big ? ' lg' : ''));
  if (photo && (photo.startsWith('https://') || photo.startsWith('data:image/'))) {
    const i = new Image(); i.alt = ''; i.referrerPolicy = 'no-referrer'; i.decoding = 'async'; i.src = photo;
    i.onerror = () => { i.remove(); s.textContent = '🙂' }; s.append(i);
  } else { const a = AV[(+String(photo || 'av:0').split(':')[1] || 0) % AV.length]; s.textContent = a[0]; s.style.background = a[1] }
  return s;
}
const cleanName = n => String(n || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 20);
const gPhoto = () => user && user.photoURL && user.photoURL.length <= 400 ? user.photoURL : '';
const myName = () => (prof && prof.name) || cleanName(user && user.displayName) || 'Wingsuit Flyer';
const myPhoto = () => (prof && prof.photo) || gPhoto() || 'av:' + (Math.abs([...(user ? user.uid : 'x')].reduce((a, c) => a + c.charCodeAt(0), 0)) % AV.length);
const isAdmin = () => !!(user && user.email === ADMIN && user.emailVerified);
const ga = (n, p) => { try { if (window.gtag) gtag('event', n, p || {}) } catch (e) {} };

/* ---------- sign in / out ---------- */
async function signIn() {
  try { await signInWithPopup(auth, prov); ga('hws_sign_in'); return true }
  catch (e) {
    if (e && (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment')) { await signInWithRedirect(auth, prov); return false }
    if (e && e.code !== 'auth/popup-closed-by-user' && e.code !== 'auth/cancelled-popup-request') alert('Sign-in did not work. Please try again.');
    return false;
  }
}
getRedirectResult(auth).catch(() => {});

async function loadMine() {
  if (!user) { my = { m: 0, a: 0, rank: 0, k: 0 }; return }
  my.k = ym();
  try {
    const [m, a] = await Promise.all([getDoc(doc(db, 'boards', board(ym()), 'players', user.uid)), getDoc(doc(db, 'boards', ALL, 'players', user.uid))]);
    my.m = m.exists() ? m.data().score : 0; my.a = a.exists() ? a.data().score : 0;
    my.rank = my.m ? (await getCountFromServer(query(players(board(ym())), where('score', '>', my.m)))).data().count + 1 : 0;
  } catch (e) {}
}

onAuthStateChanged(auth, async u => {
  // an account that was deleted (e.g. after a reset) is signed out on this device
  if (u) { try { await u.reload() } catch (e) { if (e && (e.code === 'auth/user-not-found' || e.code === 'auth/user-disabled' || e.code === 'auth/user-token-expired')) { await signOut(auth); return } } }
  user = u; authKnown = true; prof = null;
  if (u) {
    try { const s = await getDoc(doc(db, 'profiles', u.uid)); prof = s.exists() ? s.data() : null } catch (e) {}
    renderMe();
    if (!prof) openProfile(true);
    else if (pending) { const go = pending; pending = null; go() }
    saveEmail(u);
    await loadMine();
    checkWin(u);
  } else my = { m: 0, a: 0, rank: 0, k: 0 };
  renderMe();
  if (!$('lb').hidden) { if ($('pw').hidden) HWO.loadMine(); else HWO.loadWorld() }
});

/* ---------- winner email (private: only the monthly email job can read it) ---------- */
function saveEmail(u) {
  if (!u.email) return;
  try { if (localStorage.getItem('hws_em') === u.uid + u.email) return } catch (e) {}
  setDoc(doc(db, 'emails', u.uid), { email: u.email, at: serverTimestamp() })
    .then(() => { try { localStorage.setItem('hws_em', u.uid + u.email) } catch (e) {} }).catch(() => {});
}

/* ---------- "You won!" for last month's champion ---------- */
async function checkWin(u) {
  const k = ym(-1), seen = 'hws_won_' + k;
  try { if (localStorage.getItem(seen)) return } catch (e) {}
  let w = null; try { const s = await getDoc(doc(db, 'winners', 'hwr-' + k)); w = s.exists() ? s.data() : null } catch (e) {}
  const me = w && (w.top || [w]).find(x => x.uid === u.uid);
  if (!me) return;
  const r = me.rank || 1;
  const ov = el('div', 'ov'); ov.id = 'won'; ov.style.zIndex = 5;
  const c = el('div', 'card');
  const t = el('h2', '', r === 1 ? '👑 You won!' : r === 2 ? '🥈 You came 2nd!' : '🥉 You came 3rd!');
  const p = el('p', '', (r === 1 ? 'You are the Himalaya Wingsuit champion' : 'You finished #' + r + ' on Himalaya Wingsuit') + ' for ' + monthName(k) + ' with ' + me.score.toLocaleString() + ' rings. Check your email: Arun will contact you about your prize. Share it on Instagram and tag @arunpoudeldm.');
  const go = el('button', 'go', 'Awesome!'); go.type = 'button';
  const done = () => { try { localStorage.setItem(seen, '1') } catch (e) {} ov.remove() };
  go.onclick = done;
  c.append(t, p, go); ov.append(c); document.body.append(ov); ga('hws_winner_popup');
}

/* ---------- menu chip ---------- */
function renderMe() {
  const b = $('me'); b.textContent = ''; b.hidden = false;
  if (user) { b.classList.remove('out'); b.append(avEl(myPhoto()), el('span', 'nm', myName())); b.setAttribute('aria-label', 'Your player card: ' + myName()) }
  else { b.classList.add('out'); b.textContent = 'Sign in'; b.setAttribute('aria-label', 'Sign in with Google') }
}
$('me').onclick = () => { if (user) openProfile(false); else signIn() };

/* ---------- sign-in offer before the first run ---------- */
$('gsign').onclick = async () => {
  // after sign-in, a new player fills in the player card first ("Save & play"); others start right away
  if (await signIn()) $('acct').hidden = true;
};
$('guest').onclick = () => { store.set('hws_guest', '1'); $('acct').hidden = true; ga('hws_guest'); if (pending) { const go = pending; pending = null; go() } };

/* ---------- player card ---------- */
let pick = '';
function openProfile(first) {
  if (!user) return;
  $('pname').value = myName(); pick = myPhoto(); $('perr').textContent = '';
  $('pcancel').hidden = !!first; $('pout').hidden = !!first;
  $('psave').textContent = first && pending ? 'Save & play' : 'Save';
  const pics = $('pics'); pics.textContent = '';
  const cur = myPhoto().startsWith('data:') ? [myPhoto()] : [];
  const opts = cur.concat(gPhoto() ? [gPhoto()] : [], AV.map((_, i) => 'av:' + i));
  // upload from phone / computer
  const up = el('button'); up.type = 'button'; up.className = 'upl'; up.setAttribute('aria-label', 'Choose a photo from your phone');
  const us = el('span', 'av', '📷'); us.style.background = '#0f3d6b'; up.append(us);
  up.onclick = () => $('pfile').click();
  pics.append(up);
  opts.forEach(o => addPic(o));
  prev(); $('prof').hidden = false;
  setTimeout(() => $('pname').focus({ preventScroll: true }), 50);
}
function addPic(o, first) {
  const pics = $('pics');
  {
    const b = el('button'); b.type = 'button'; b.setAttribute('aria-label', o.startsWith('av:') ? 'Avatar ' + (+o.slice(3) + 1) : o.startsWith('data:') ? 'Your photo' : 'Google photo');
    b.setAttribute('aria-pressed', String(o === pick)); b.append(avEl(o));
    b.onclick = () => { pick = o; [...pics.children].forEach(c => c.setAttribute('aria-pressed', String(c === b))); prev() };
    if (first) pics.children[0].after(b); else pics.append(b);
    return b;
  }
}
// shrink a photo to a small square picture (a few KB) so it can be saved with the player card
$('pfile').onchange = e => {
  const f = e.target.files && e.target.files[0]; e.target.value = '';
  if (!f) return;
  if (!/^image\//.test(f.type)) { $('perr').textContent = 'Please choose a photo.'; return }
  const url = URL.createObjectURL(f), img = new Image();
  img.onload = () => {
    const S = 128, c = document.createElement('canvas'); c.width = c.height = S;
    const x = c.getContext('2d'), m = Math.min(img.naturalWidth, img.naturalHeight);
    x.drawImage(img, (img.naturalWidth - m) / 2, (img.naturalHeight - m) / 2, m, m, 0, 0, S, S);
    URL.revokeObjectURL(url);
    let q = .8, d = c.toDataURL('image/jpeg', q);
    while (d.length > 7500 && q > .3) { q -= .1; d = c.toDataURL('image/jpeg', q) }
    if (d.length > 7500) { $('perr').textContent = 'That photo could not be used. Try another one.'; return }
    $('perr').textContent = '';
    const b = addPic(d, true); b.click();
  };
  img.onerror = () => { URL.revokeObjectURL(url); $('perr').textContent = 'That photo could not be opened. Try another one.' };
  img.src = url;
};
function prev() { const v = $('pvav'); v.textContent = ''; v.append(avEl(pick, true)) }
$('pname').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('psave').click() } });
$('psave').onclick = async () => {
  const name = cleanName($('pname').value);
  if (name.length < 2) { $('perr').textContent = 'Please use at least 2 letters.'; return }
  $('psave').disabled = true; $('perr').textContent = '';
  try {
    await setDoc(doc(db, 'profiles', user.uid), { name, photo: pick, at: serverTimestamp() });
    prof = { name, photo: pick };
    // keep the name and picture on the leaderboards up to date
    for (const b of [board(ym()), ALL]) { try { await updateDoc(doc(db, 'boards', b, 'players', user.uid), { name, photo: pick, at: serverTimestamp() }) } catch (e) {} }
    $('prof').hidden = true; renderMe(); ga('hws_profile_save');
    if (!$('lb').hidden) HWO.loadMine();
    if (pending) { const go = pending; pending = null; go() }
  } catch (e) { $('perr').textContent = 'Could not save. Check your internet and try again.' }
  $('psave').disabled = false;
};
$('pcancel').onclick = () => { $('prof').hidden = true };
$('pout').onclick = async () => { await signOut(auth); $('prof').hidden = true; ga('hws_sign_out') };

/* ---------- World Ranking ---------- */
// player name with the score right beside it
function who(name, score) { const w = el('span', 'pn'); w.append(el('span', 'nm', name), el('span', 'pts', Number(score || 0).toLocaleString() + (score === 1 ? ' ring' : ' rings'))); return w }
async function worldList(target) {
  const k = ym(), wl = $('wl'); wl.textContent = '';
  const head = el('li', 'note', 'Loading…'); wl.append(head);
  try {
    const snap = await getDocs(query(players(board(k)), orderBy('score', 'desc'), limit(50)));
    wl.textContent = '';
    let i = 0, meIn = false;
    snap.forEach(d => {
      const r = d.data(), li = el('li', (i === 0 ? 'top1' : '') + (user && d.id === user.uid ? ' mine' : '')); i++;
      if (user && d.id === user.uid) meIn = true;
      li.append(el('span', 'rk', i === 1 ? '🥇' : i === 2 ? '🥈' : i === 3 ? '🥉' : String(i)), avEl(r.photo), who(r.name || 'Player', r.score));
      if (isAdmin()) {
        const x = el('button', 'del', 'Remove'); x.type = 'button';
        x.onclick = async () => {
          if (x.dataset.sure !== '1') { x.dataset.sure = '1'; x.textContent = 'Sure?'; setTimeout(() => { x.dataset.sure = ''; x.textContent = 'Remove' }, 3000); return }
          x.disabled = true;
          try { await deleteDoc(doc(db, 'boards', board(k), 'players', d.id)); await deleteDoc(doc(db, 'boards', ALL, 'players', d.id)); li.remove() } catch (e) { x.textContent = 'Error' }
        };
        li.append(x);
      }
      wl.append(li);
    });
    if (!i) wl.append(el('li', 'note', 'No scores yet this month. Be the first!'));
    if (user && !meIn && my.m) { const li = el('li', 'mine'); li.append(el('span', 'rk', String(my.rank || '–')), avEl(myPhoto()), who('You', my.m)); wl.append(li) }
    if (!user) {
      const li = el('li', 'note'), b = el('button', 'lnk', 'Sign in with Google to join');
      b.type = 'button'; b.onclick = async () => { await signIn() }; li.append(b); wl.append(li);
    }
  } catch (e) { wl.textContent = ''; wl.append(el('li', 'note', 'Can’t load the World Ranking right now. Check your internet.')) }
}
async function worldHead() {
  const pw = $('pw'); [...pw.querySelectorAll('.prize,.champ')].forEach(n => n.remove());
  const pz = el('div', 'prize', '🏆 Top 3 of ' + monthName(ym()) + ' win: 🥇 Rs 1500 · 🥈 Rs 1000 · 🥉 Rs 500');
  pz.append(el('small', '', 'Ends in ' + endsIn() + ' (Nepal time) · resets every month'));
  pw.prepend(pz);
  try {
    const s = await getDocs(query(players(board(ym(-1))), orderBy('score', 'desc'), limit(1)));
    s.forEach(d => {
      const r = d.data(), c = el('div', 'champ'), t = el('span', 't');
      t.append(el('span', '', monthName(ym(-1)) + ' champion: '), el('b', '', (r.name || 'Player') + ' · ' + Number(r.score || 0).toLocaleString()));
      c.append(el('span', '', '👑'), avEl(r.photo), t); pz.after(c);
    });
  } catch (e) {}
}

/* ---------- My Best ---------- */
function mineView() {
  const m = $('mine'); m.textContent = '';
  if (!user) {
    const j = el('div', 'join'); j.append(el('span', '', 'Sign in to save your best score, see your world rank and win the monthly prize.'));
    const b = el('button', 'gbtn'); b.type = 'button'; b.innerHTML = $('gsign').innerHTML; b.onclick = () => signIn(); j.append(b); m.append(j); return;
  }
  const w = el('div', 'who'), e = el('button', 'go2', 'Edit'); e.type = 'button'; e.onclick = () => openProfile(false);
  w.append(avEl(myPhoto()), el('span', 'nm', myName()), e);
  const st = el('div', 'stats3');
  [[my.m.toLocaleString(), 'This month'], [my.rank ? '#' + my.rank : '–', 'World rank'], [my.a.toLocaleString(), 'All-time']].forEach(([v, l]) => { const d = el('div'); d.append(el('b', '', String(v)), document.createTextNode(l)); st.append(d) });
  m.append(w, st);
}

/* ---------- hooks used by the game ---------- */
window.HWO = {
  beforePlay(start) {
    if (!authKnown || user || store.get('hws_guest')) return false;
    pending = start; $('acct').hidden = false; ga('hws_signin_offer');
    setTimeout(() => $('gsign').focus({ preventScroll: true }), 50);
    return true;
  },
  runStart() {
    runP = null;
    if (user) runP = setDoc(doc(db, 'hwsRuns', user.uid), { start: serverTimestamp(), game: 'hws' }).catch(() => null);
  },
  async runEnd(r) {
    const o = $('onl'); o.textContent = '';
    if (!user) {
      if (!r.score) return;
      const b = el('button', 'lnk', 'Sign in'); b.type = 'button'; b.onclick = () => signIn();
      o.append(b, document.createTextNode(' to put your next scores on the World Ranking.'));
      return;
    }
    if (!r.score) return;
    if (my.k !== ym()) { my.k = ym(); my.m = 0; my.rank = 0 }  // a new month has started
    if (r.score <= my.m) { o.append(document.createTextNode('Your best this month: '), el('b', '', my.m.toLocaleString()), document.createTextNode(my.rank ? ' · #' + my.rank + ' in the world' : '')); return }
    o.textContent = 'Saving to World Ranking…';
    try {
      await runP;
      const data = { name: myName(), photo: myPhoto(), score: r.score, dist: r.dist, closes: r.closes, at: serverTimestamp() };
      const b = writeBatch(db);
      b.set(doc(db, 'boards', board(ym()), 'players', user.uid), data);
      if (r.score > my.a) b.set(doc(db, 'boards', ALL, 'players', user.uid), data);
      await b.commit();
      my.m = r.score; my.a = Math.max(my.a, r.score);
      try { my.rank = (await getCountFromServer(query(players(board(ym())), where('score', '>', r.score)))).data().count + 1 } catch (e) { my.rank = 0 }
      o.textContent = '';
      o.append(document.createTextNode('🏆 New best this month! '), el('b', '', my.rank ? '#' + my.rank + ' in the world' : 'Saved'));
      ga('hws_score_saved', { score: r.score, rank: my.rank });
    } catch (e) { o.textContent = 'Couldn’t save this score to the World Ranking.' + (e && e.code ? ' (' + e.code + ')' : '') }
  },
  loadWorld() { worldHead(); worldList() },
  loadMine() { mineView(); if (user) loadMine().then(() => { if (!$('pmy').hidden) mineView() }) }
};
renderMe();
