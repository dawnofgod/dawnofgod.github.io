// Himalaya Wingsuit monthly winner email.
// Runs every night from GitHub Actions; does its work only on the 1st of the month (Nepal time),
// or whenever it is started by hand. It finds last month's top 3 on the Wingsuit World Ranking
// (boards/hwr-YYYYMM, 1 ring = 1 point), saves them in winners/hwr-YYYYMM (the game shows them a "You won!" pop-up),
// and emails each of them, with a copy to Arun. It never reads or writes Gravity Yeti's data.
//
// Secrets: FIREBASE_SERVICE_ACCOUNT, GMAIL_APP_PASSWORD (same as the Gravity Yeti job).
// Inputs (manual runs): MONTH=202612 to pick a month, TEST_TO=email to send only a test copy there.
import fs from 'node:fs';
import admin from 'firebase-admin';
import nodemailer from 'nodemailer';

const GMAIL = 'arunpoudeldm@gmail.com';
const FROM = 'Arun Poudel <hello@arunpoudel10.com.np>';
const REPLY = 'hello@arunpoudel10.com.np';
const COPY = 'arunpoudel9957@gmail.com';
const SITE = 'https://www.arunpoudel10.com.np/games/himalaya-wingsuit/';
const NPT = 345 * 60000;
const manual = process.env.GITHUB_EVENT_NAME === 'workflow_dispatch';
const testTo = (process.env.TEST_TO || '').trim();

function ym(off) {
  const d = new Date(Date.now() + NPT); let y = d.getUTCFullYear(), m = d.getUTCMonth() + 1 + off;
  while (m < 1) { m += 12; y-- } while (m > 12) { m -= 12; y++ }
  return y * 100 + m;
}
const monthName = k => new Date(Date.UTC(Math.floor(k / 100), k % 100 - 1, 15)).toLocaleDateString('en', { month: 'long', year: 'numeric' });

const today = new Date(Date.now() + NPT).getUTCDate();
if (!manual && today !== 1) { console.log('Not the 1st of the month in Nepal; nothing to do.'); process.exit(0) }
const month = /^\d{6}$/.test(process.env.MONTH || '') ? +process.env.MONTH : ym(-1);
console.log('Month:', month, monthName(month), testTo ? '(test to ' + testTo + ')' : '');

admin.initializeApp({ credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) });
const db = admin.firestore();

const wref = db.doc('winners/hwr-' + month);
const old = await wref.get();
if (old.exists && old.data().emailedAt && !testTo) { console.log('Already emailed for this month.'); process.exit(0) }

const top = await db.collection('boards/hwr-' + month + '/players').orderBy('score', 'desc').limit(3).get();
let list = top.docs.map((d, i) => ({ uid: d.id, rank: i + 1, ...d.data() }));
if (!list.length) {
  if (!testTo) { console.log('No scores this month.'); process.exit(0) }
  list = [{ uid: 'demo', rank: 1, name: 'Sample Champion', photo: 'av:0', score: 142, demo: true }];
  console.log('No scores yet: the test email uses a sample winner.');
}
const pub = list.map(w => ({ uid: w.uid, rank: w.rank, name: w.name, photo: w.photo, score: w.score }));
if (!testTo) await wref.set({ month, game: 'hws', ...pub[0], top: pub }, { merge: true });
let prizes = {}; try { prizes = JSON.parse(fs.readFileSync('games/himalaya-wingsuit/prize.json', 'utf8')) } catch (e) {}

const mail = nodemailer.createTransport({ service: 'gmail', auth: { user: GMAIL, pass: process.env.GMAIL_APP_PASSWORD } });
const mname = monthName(month);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const PLACE = { 1: ['🏆', 'Champion', '#1', 'You won'], 2: ['🥈', '2nd place', '#2', 'You came 2nd'], 3: ['🥉', '3rd place', '#3', 'You came 3rd'] };
let sent = 0;

for (const w of list) {
  const [medal, word, num, head] = PLACE[w.rank];
  const prize = String((w.rank === 1 ? prizes.prize : prizes['prize' + w.rank]) || '').trim();
  const pts = Number(w.score || 0).toLocaleString('en');
  const em = w.demo ? null : await db.doc('emails/' + w.uid).get();
  const to = testTo || (em && em.exists ? em.data().email : '');
  if (!to) {
    await mail.sendMail({ from: FROM, to: COPY, subject: `Himalaya Wingsuit ${mname} ${word}: ${w.name} (no email saved)`,
      text: `${w.name} finished ${num} on Himalaya Wingsuit in ${mname} with ${pts} rings, but no email address is saved for them.` });
    console.log(num, 'no email saved; told Arun instead.');
    continue;
  }
  const html = `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#111;line-height:1.55">
  <h1 style="margin:0 0 8px;font-size:26px">${medal} ${head}, ${esc(w.name)}!</h1>
  <p>Congratulations! You finished <b>${num} on the Himalaya Wingsuit World Ranking for ${mname}</b> with <b>${pts} rings</b>.</p>
  ${prize ? `<p>🎁 Your prize: <b>${esc(prize)}</b>. I'll contact you to send it.</p>` : ''}
  <p>Share a screenshot on Instagram and tag <b>@arunpoudeldm</b>. I'll share it on my story!</p>
  <p><a href="${SITE}" style="display:inline-block;background:#ffb020;color:#2a1200;padding:12px 22px;border-radius:999px;text-decoration:none;font-weight:bold">Fly again</a></p>
  <p>Keep flying: a new champion is crowned every month.<br>— Arun Poudel</p></div>`;
  await mail.sendMail({
    from: FROM, to, bcc: testTo ? undefined : COPY, replyTo: REPLY,
    subject: `${medal} ${head} on Himalaya Wingsuit — ${mname} ${word}!`,
    text: `Congratulations ${w.name}! You finished ${num} on the Himalaya Wingsuit World Ranking for ${mname} with ${pts} rings.${prize ? '\nYour prize: ' + prize + '. I will contact you to send it.' : ''}\n\nShare a screenshot on Instagram and tag @arunpoudeldm — I'll share it on my story!\n\n${SITE}\n\n— Arun Poudel`,
    html
  });
  sent++; console.log(num, 'email sent', testTo ? '(test)' : '');
}
if (!testTo) await wref.set({ emailedAt: admin.firestore.FieldValue.serverTimestamp(), emailed: sent }, { merge: true });
