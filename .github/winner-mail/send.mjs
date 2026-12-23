// Gravity Yeti monthly winner email.
// Runs every night from GitHub Actions; does its work only on the 1st of the month (Nepal time),
// or whenever it is started by hand. It finds last month's #1 player, saves them in winners/{month},
// renders their post and story on the live winner page, and emails both pictures to the winner.
//
// Secrets: FIREBASE_SERVICE_ACCOUNT (service account JSON), GMAIL_APP_PASSWORD.
// Inputs (manual runs): MONTH=202612 to pick a month, TEST_TO=email to send only a test copy there.
import fs from 'node:fs';
import admin from 'firebase-admin';
import nodemailer from 'nodemailer';
import { chromium } from 'playwright';

const GMAIL = 'arunpoudel9957@gmail.com';
const SITE = 'https://www.arunpoudel10.com.np/games/gravity-yeti';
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

const wref = db.doc('winners/' + month);
const old = await wref.get();
if (old.exists && old.data().emailedAt && !testTo) { console.log('Already emailed for this month.'); process.exit(0) }

const top = await db.collection('boards/gy-' + month + '/players').orderBy('score', 'desc').limit(1).get();
let demo = false;
if (top.empty) {
  if (!testTo) { console.log('No scores this month.'); process.exit(0) }
  demo = true; console.log('No scores yet: the test email uses a sample winner.');
}
const p = demo ? { id: 'demo', data: () => ({ name: 'Sample Champion', photo: 'av:0', score: 412 }) } : top.docs[0], w = p.data();
const winner = { uid: p.id, name: w.name, photo: w.photo, score: w.score, month };
if (!testTo) await wref.set(winner, { merge: true });
console.log('Winner:', w.name, w.score);

const em = demo ? null : await db.doc('emails/' + p.id).get();
const to = testTo || (em && em.exists ? em.data().email : '');
let prize = ''; try { prize = (JSON.parse(fs.readFileSync('games/gravity-yeti/prize.json', 'utf8')).prize || '').trim() } catch (e) {}

// render the post and story on the live winner page
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(SITE + '/winner/?m=' + month + (demo ? '&demo=1&name=' + encodeURIComponent(w.name) + '&score=' + w.score : ''), { waitUntil: 'networkidle' });
const ok = await page.evaluate(() => window.__ready);
if (!ok) throw new Error('Winner page could not draw the pictures');
const png = async k => Buffer.from((await page.evaluate(k => window.__png(k), k)).split(',')[1], 'base64');
const post = await png('post'), story = await png('story');
await browser.close();

const mail = nodemailer.createTransport({ service: 'gmail', auth: { user: GMAIL, pass: process.env.GMAIL_APP_PASSWORD } });
const mname = monthName(month), link = SITE + '/winner/?m=' + month;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

if (!to) {
  await mail.sendMail({ from: `Arun Poudel <${GMAIL}>`, to: GMAIL, subject: `Gravity Yeti ${mname} winner: ${w.name} (no email saved)`,
    text: `${w.name} won ${mname} with ${w.score} points, but no email address is saved for them.\nWinner page: ${link}`,
    attachments: [{ filename: 'winner-post.png', content: post }, { filename: 'winner-story.png', content: story }] });
  console.log('No winner email saved; sent the pictures to Arun instead.');
} else {
  const html = `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#111;line-height:1.55">
  <h1 style="margin:0 0 8px;font-size:26px">🏆 You won, ${esc(w.name)}!</h1>
  <p>Congratulations! You finished <b>#1 on the Gravity Yeti World Ranking for ${mname}</b> with <b>${w.score} points</b>.</p>
  ${prize ? `<p>🎁 Your prize: <b>${esc(prize)}</b>. I'll contact you to send it.</p>` : ''}
  <p>Your winner post and story are attached. Please:</p>
  <ol><li>Share the post or story on Instagram.</li><li>Tag <b>@arunpoudeldm</b>.</li><li>I'll share it on my story!</li></ol>
  <p><a href="${link}" style="display:inline-block;background:#ffd84a;color:#2a1600;padding:12px 22px;border-radius:999px;text-decoration:none;font-weight:bold">Open my winner post</a></p>
  <p>Keep playing: a new champion is crowned every month.<br>— Arun Poudel</p></div>`;
  await mail.sendMail({
    from: `Arun Poudel <${GMAIL}>`, to, bcc: testTo ? undefined : GMAIL, replyTo: GMAIL,
    subject: `🏆 You won Gravity Yeti — ${mname} Champion!`,
    text: `Congratulations ${w.name}! You finished #1 on the Gravity Yeti World Ranking for ${mname} with ${w.score} points.${prize ? '\nYour prize: ' + prize + '. I will contact you to send it.' : ''}\n\nYour winner post and story are attached. Share them on Instagram and tag @arunpoudeldm — I'll share it on my story!\n\n${link}\n\n— Arun Poudel`,
    html,
    attachments: [{ filename: `gravity-yeti-champion-${month}-post.png`, content: post }, { filename: `gravity-yeti-champion-${month}-story.png`, content: story }]
  });
  console.log('Email sent to', testTo ? 'test address' : 'winner');
}
if (!testTo) await wref.set({ emailedAt: admin.firestore.FieldValue.serverTimestamp(), emailed: !!to }, { merge: true });
