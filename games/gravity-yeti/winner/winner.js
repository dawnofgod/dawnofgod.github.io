/* Gravity Yeti Monthly Champion: draws the winner post (1080x1350) and story (1080x1920).
   ?m=202612 picks the month (default: last month, Nepal time). ?demo=1 uses sample data.
   The monthly email job opens this page and saves both pictures (window.__ready / window.__png). */
const $ = id => document.getElementById(id);
const q = new URLSearchParams(location.search);
const NPT = 345 * 60000;
const AV = [['🐻‍❄️', '#2b6cb0'], ['🦊', '#c05621'], ['🐼', '#4a5568'], ['🐯', '#b7791f'], ['🐧', '#2c5282'], ['🦁', '#975a16'], ['🐸', '#2f855a'], ['🐵', '#6b46c1']];
const SITE = 'arunpoudel10.com.np/games/gravity-yeti';
const TAG = '@arunpoudeldm';

function ym(off = 0) {
  const d = new Date(Date.now() + NPT); let y = d.getUTCFullYear(), m = d.getUTCMonth() + 1 + off;
  while (m < 1) { m += 12; y-- } while (m > 12) { m -= 12; y++ }
  return y * 100 + m;
}
const month = /^\d{6}$/.test(q.get('m') || '') ? +q.get('m') : ym(-1);
const rank = [1, 2, 3].includes(+q.get('rank')) ? +q.get('rank') : 1;
// gold, silver and bronze looks
const RK = {
  1: { hi: '#fff1a6', mid: '#ffd84a', lo: '#d99a00', dark: '#2a1600', label: 'MONTHLY CHAMPION', word: 'champion', medal: '🏆' },
  2: { hi: '#ffffff', mid: '#cfd8e3', lo: '#8796a8', dark: '#18212c', label: '2ND PLACE', word: '2nd place', medal: '🥈' },
  3: { hi: '#ffd6ad', mid: '#e8924f', lo: '#9a5223', dark: '#2a1200', label: '3RD PLACE', word: '3rd place', medal: '🥉' }
}[rank];
const monthName = k => new Date(Date.UTC(Math.floor(k / 100), k % 100 - 1, 15)).toLocaleDateString('en', { month: 'long', year: 'numeric' });

async function getWinner() {
  if (q.get('template')) return { rank, blank: true, name: '', score: '', photo: '' };
  if (q.get('demo')) return { rank, name: q.get('name') || 'Arun Poudel', score: +(q.get('score') || 412), photo: q.get('photo') || 'av:0' };
  const { initializeApp } = await import('https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js');
  const { getFirestore, doc, getDoc, collection, query, orderBy, limit, getDocs } = await import('https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js');
  const app = initializeApp({
    apiKey: 'AIzaSyCoOp-7gW3I783HU67qrBX2zrfdg0qb6Y0', authDomain: 'arun-poudel-games.firebaseapp.com',
    projectId: 'arun-poudel-games', appId: '1:373329925469:web:98a1010986b6a30bd4c4b4'
  });
  const db = getFirestore(app);
  try { const w = await getDoc(doc(db, 'winners', String(month))); if (w.exists() && w.data().top && w.data().top[rank - 1]) return w.data().top[rank - 1] } catch (e) {}
  const s = await getDocs(query(collection(db, 'boards', 'gy-' + month, 'players'), orderBy('score', 'desc'), limit(3)));
  const all = []; s.forEach(d => all.push(d.data())); return all[rank - 1] || null;
}
async function getPrize() { try { const r = await fetch('../prize.json', { cache: 'no-store' }), j = await r.json(); return ((rank === 1 ? j.prize : j['prize' + rank]) || '').trim() } catch (e) { return '' } }

/* ---------- drawing ---------- */
const load = src => new Promise(res => { const i = new Image(); if (/^https?:/.test(src)) i.crossOrigin = 'anonymous'; i.onload = () => res(i); i.onerror = () => res(null); i.src = src });
function rand(seed) { return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646 } }
function fit(ctx, text, font, size, max) { let s = size; ctx.font = font.replace('#', s); while (ctx.measureText(text).width > max && s > 20) { s -= 2; ctx.font = font.replace('#', s) } return s }
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath() }
function star(ctx, x, y, r, c) { ctx.save(); ctx.fillStyle = c; ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, l = i % 2 ? r * .28 : r; ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l) } ctx.closePath(); ctx.fill(); ctx.restore() }
function crown(ctx, cx, cy, w) {
  const h = w * .62; ctx.save(); ctx.translate(cx - w / 2, cy - h);
  const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, RK.hi); g.addColorStop(.5, RK.mid); g.addColorStop(1, RK.lo);
  ctx.fillStyle = g; ctx.shadowColor = RK.mid; ctx.shadowBlur = 30;
  ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(0, h * .25); ctx.lineTo(w * .27, h * .58); ctx.lineTo(w * .5, 0); ctx.lineTo(w * .73, h * .58); ctx.lineTo(w, h * .25); ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
  ctx.shadowBlur = 0; ctx.fillStyle = '#ff4d6d'; [[.5, .62], [.2, .78], [.8, .78]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(w * x, h * y, w * .055, 0, 7); ctx.fill() });
  ctx.restore();
}
function medal(ctx, cx, cy, r) {
  ctx.save();
  // ribbon
  ctx.fillStyle = '#c0394f'; ctx.beginPath(); ctx.moveTo(cx - r * .9, cy - r * 1.55); ctx.lineTo(cx - r * .15, cy - r * .4); ctx.lineTo(cx + r * .35, cy - r * .9); ctx.lineTo(cx - r * .3, cy - r * 1.55); ctx.fill();
  ctx.fillStyle = '#2f6fd1'; ctx.beginPath(); ctx.moveTo(cx + r * .9, cy - r * 1.55); ctx.lineTo(cx + r * .15, cy - r * .4); ctx.lineTo(cx - r * .35, cy - r * .9); ctx.lineTo(cx + r * .3, cy - r * 1.55); ctx.fill();
  const g = ctx.createLinearGradient(0, cy - r, 0, cy + r); g.addColorStop(0, RK.hi); g.addColorStop(.5, RK.mid); g.addColorStop(1, RK.lo);
  ctx.fillStyle = g; ctx.shadowColor = RK.mid; ctx.shadowBlur = 28; ctx.beginPath(); ctx.arc(cx, cy - r * .2, r, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
  ctx.strokeStyle = RK.lo; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx, cy - r * .2, r * .74, 0, 7); ctx.stroke();
  ctx.fillStyle = RK.dark; ctx.font = `400 ${Math.round(r * 1.1)}px Anton`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(rank), cx, cy - r * .16);
  ctx.restore();
}
function cave(ctx, W, H, rnd) {
  const bg = ctx.createRadialGradient(W / 2, H * .3, 50, W / 2, H * .45, H * .85);
  bg.addColorStop(0, '#14508a'); bg.addColorStop(.45, '#0a2a52'); bg.addColorStop(1, '#030814');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  // icicles on top, ice spikes at the bottom
  ctx.fillStyle = '#07203f';
  ctx.beginPath(); ctx.moveTo(0, 0); for (let x = 0; x <= W; x += 60) { ctx.lineTo(x + 30, 40 + rnd() * 90); ctx.lineTo(x + 60, 10) } ctx.lineTo(W, 0); ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W; x += 70) { ctx.lineTo(x + 35, H - 50 - rnd() * 110); ctx.lineTo(x + 70, H - 12) } ctx.lineTo(W, H); ctx.fill();
  ctx.strokeStyle = '#7fe7ff55'; ctx.lineWidth = 3;
  ctx.beginPath(); for (let x = 0; x <= W; x += 70) { ctx.moveTo(x + 35, H - 60 - rnd() * 60); ctx.lineTo(x + 35, H - 15) } ctx.stroke();
  // snow
  for (let i = 0; i < 140; i++) { ctx.globalAlpha = .25 + rnd() * .6; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(rnd() * W, rnd() * H, .8 + rnd() * 3, 0, 7); ctx.fill() }
  ctx.globalAlpha = 1;
}
async function draw(cv, d, prize, icon, photo) {
  const ctx = cv.getContext('2d'), W = cv.width, H = cv.height, story = H > 1600, rnd = rand(month * 7 + (story ? 3 : 1));
  cave(ctx, W, H, rnd);
  const y0 = story ? 250 : 95, ph = story ? 270 : 205, py = story ? 880 : 610;
  // header: game logo + name
  if (icon) { ctx.save(); rr(ctx, W / 2 - 230, y0, 84, 84, 22); ctx.clip(); ctx.drawImage(icon, W / 2 - 230, y0, 84, 84); ctx.restore() }
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '400 72px Anton';
  ctx.fillText('GRAVITY', W / 2 - 126, y0 + 44); const gw = ctx.measureText('GRAVITY ').width;
  ctx.fillStyle = '#7fe7ff'; ctx.fillText('YETI', W / 2 - 126 + gw, y0 + 44);
  ctx.textAlign = 'center';
  ctx.font = '800 40px Poppins'; ctx.fillStyle = RK.mid; ctx.letterSpacing = '8px'; ctx.fillText(RK.label, W / 2 + 4, y0 + (story ? 150 : 140)); ctx.letterSpacing = '0px';
  ctx.font = '600 34px Poppins'; ctx.fillStyle = '#9fefff'; ctx.fillText(monthName(month).toUpperCase(), W / 2, y0 + (story ? 205 : 190));
  // photo with gold ring and glow
  const glow = ctx.createRadialGradient(W / 2, py, ph * .6, W / 2, py, ph * 1.7); glow.addColorStop(0, RK.mid + '66'); glow.addColorStop(1, RK.mid + '00');
  ctx.fillStyle = glow; ctx.fillRect(0, py - ph * 2, W, ph * 4);
  ctx.save(); ctx.beginPath(); ctx.arc(W / 2, py, ph, 0, 7); ctx.clip();
  if (d.blank) { ctx.fillStyle = '#0a2142'; ctx.fillRect(W / 2 - ph, py - ph, ph * 2, ph * 2) }  // template: empty photo
  else if (photo) { const s = Math.max(ph * 2 / photo.width, ph * 2 / photo.height); ctx.drawImage(photo, W / 2 - photo.width * s / 2, py - photo.height * s / 2, photo.width * s, photo.height * s) }
  else { const a = AV[(+String(d.photo || 'av:0').split(':')[1] || 0) % AV.length]; ctx.fillStyle = a[1]; ctx.fillRect(W / 2 - ph, py - ph, ph * 2, ph * 2); ctx.font = `${Math.round(ph * 1.15)}px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif`; ctx.fillText(a[0], W / 2, py + ph * .08) }
  ctx.restore();
  const ring = ctx.createLinearGradient(0, py - ph, 0, py + ph); ring.addColorStop(0, RK.hi); ring.addColorStop(.5, RK.mid); ring.addColorStop(1, RK.lo);
  ctx.strokeStyle = ring; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(W / 2, py, ph + 8, 0, 7); ctx.stroke();
  if (rank === 1) crown(ctx, W / 2, py - ph - 6, story ? 190 : 150);
  [[-1.25, -.55, 26], [1.3, -.35, 20], [-1.2, .7, 18], [1.25, .75, 28], [1.05, -1.0, 14], [-1.0, -1.05, 16]].forEach(([x, y, r]) => star(ctx, W / 2 + x * ph, py + y * ph, r, RK.hi));
  // gold, silver or bronze medal at the side of the picture (1st also keeps the crown on top)
  medal(ctx, W / 2 + ph * .72, py + ph * .72 + (story ? 14 : 12), story ? 62 : 52);
  // name and score
  const ny = py + ph + (story ? 150 : 120);
  if (d.blank) {
    // template: empty name line
    ctx.strokeStyle = '#ffffff66'; ctx.lineWidth = 4; ctx.setLineDash([18, 14]); ctx.beginPath(); ctx.moveTo(W / 2 - 300, ny + 34); ctx.lineTo(W / 2 + 300, ny + 34); ctx.stroke(); ctx.setLineDash([]);
  } else {
    fit(ctx, d.name.toUpperCase(), '400 #px Anton', story ? 128 : 104, W - 140);
    ctx.fillStyle = '#fff'; ctx.shadowColor = '#000a'; ctx.shadowBlur = 20; ctx.fillText(d.name.toUpperCase(), W / 2, ny); ctx.shadowBlur = 0;
  }
  const st = (d.blank ? '        ' : d.score) + ' POINTS'; ctx.font = `400 ${story ? 66 : 56}px Anton`; const sw = ctx.measureText(st).width + 90, sh = story ? 104 : 90, sy = ny + (story ? 95 : 78);
  rr(ctx, W / 2 - sw / 2, sy, sw, sh, sh / 2); ctx.fillStyle = RK.mid; ctx.fill();
  ctx.fillStyle = RK.dark; ctx.fillText(st, W / 2, sy + sh / 2 + 3);
  let by = sy + sh + (story ? 70 : 52);
  if (prize) { fit(ctx, 'PRIZE: ' + prize.toUpperCase(), '800 #px Poppins', 34, W - 160); ctx.fillStyle = '#fff'; ctx.fillText('🎁 PRIZE: ' + prize.toUpperCase(), W / 2, by) }
  // footer
  const fy = story ? H - 280 : H - 125;
  ctx.font = '600 30px Poppins'; ctx.fillStyle = '#ffffffcc'; ctx.fillText('Play free → ' + SITE, W / 2, fy);
  ctx.font = '800 36px Poppins'; ctx.fillStyle = '#7fe7ff'; ctx.fillText('Made by Arun Poudel · ' + TAG, W / 2, fy + 56);
}

/* ---------- page ---------- */
let kind = 'post', data = null;
async function main() {
  const [d, prize] = await Promise.all([getWinner(), getPrize()]);
  document.title = 'Gravity Yeti ' + (rank === 1 ? 'Monthly Champion' : RK.word); $('ttl').textContent = rank === 1 ? 'Monthly Champion' : RK.word.replace(/^./, c => c.toUpperCase());
  [1, 2, 3].forEach(n => { const a = $('r' + n); a.href = '?m=' + month + '&rank=' + n + (q.get('demo') ? '&demo=1' : ''); if (n === rank) a.setAttribute('aria-current', 'page') });
  if (!d) { $('lead').textContent = 'No ' + RK.word + ' for ' + monthName(month) + ' yet.'; window.__ready = false; return false }
  data = d;
  if (d.blank) { $('lead').textContent = 'Template: the photo, name and points fill in by themselves at the end of the month.' }
  await document.fonts.load('400 72px Anton'); await document.fonts.load('800 40px Poppins'); await document.fonts.load('600 30px Poppins');
  const icon = await load('../icon-512.png');
  const photo = d.photo && /^(https:|data:image\/)/.test(d.photo) ? await load(d.photo) : null;
  await draw($('post'), d, prize, icon, photo); await draw($('story'), d, prize, icon, photo);
  if (!d.blank) $('lead').textContent = rank === 1 ? d.name + ' is the ' + monthName(month) + ' champion with ' + d.score + ' points!' : d.name + ' finished ' + RK.word + ' in ' + monthName(month) + ' with ' + d.score + ' points!';
  $('caption').textContent = `${rank === 1 ? "I'm the Gravity Yeti Monthly Champion" : 'I finished ' + RK.word + ' on Gravity Yeti'} for ${monthName(month)} ${RK.medal}❄️\n${d.score} points!\n\nPlay free: ${SITE}\n${TAG} #GravityYeti`;
  return true;
}
const show = k => { kind = k; $('post').hidden = k !== 'post'; $('story').hidden = k !== 'story'; $('tPost').setAttribute('aria-pressed', String(k === 'post')); $('tStory').setAttribute('aria-pressed', String(k === 'story')) };
$('tPost').onclick = () => show('post'); $('tStory').onclick = () => show('story');
const blob = k => new Promise(r => $(k).toBlob(r, 'image/png'));
const fname = k => `gravity-yeti-${rank === 1 ? 'champion' : 'rank' + rank}-${month}-${k}.png`;
$('dl').onclick = async () => { const b = await blob(kind); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = fname(kind); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000) };
$('share').onclick = async () => {
  try {
    const f = new File([await blob(kind)], fname(kind), { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], text: $('caption').textContent }); return }
  } catch (e) { if (e && e.name === 'AbortError') return }
  $('dl').click(); $('err').textContent = 'Saved the picture. Open Instagram and share it from your gallery.';
};
$('copy').onclick = async () => { try { await navigator.clipboard.writeText($('caption').textContent); $('copy').textContent = 'Copied!' } catch (e) { $('copy').textContent = 'Select the text to copy' } };
window.__ready = main().catch(e => { $('err').textContent = 'Could not load the champion. Check your internet.'; return false });
window.__png = k => $(k).toDataURL('image/png');
