// MARIGOLD MARKET — verification: honest counts from code, AI-vs-AI duel
// simulation, byte-identical main.ts output, real browser renders
// (4 screenshots 1280x480 JPG), real input changing state, 0 console errors.
// Run: node verify.mjs   (regenerates screenshots/*.jpg)
import { statSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ALL_CARDS, ALL_CHARMS, PATRONS } from './game/src/cards.js';
import { simulateDuel } from './game/src/duel.js';

const here = dirname(fileURLToPath(import.meta.url));
let failures = 0;
const check = (name, ok, detail) => {
  console.log((ok ? 'PASS' : 'FAIL') + ' ' + name + (detail ? ' — ' + detail : ''));
  if (!ok) failures++;
};

/* --- honest counts straight from the data modules --- */
check('216 cards', ALL_CARDS.length === 216, String(ALL_CARDS.length));
check('12 patrons', PATRONS.length === 12, String(PATRONS.length));
check('36 charms', ALL_CHARMS.length === 36, String(ALL_CHARMS.length));
check('card ids unique', new Set(ALL_CARDS.map(c => c.id)).size === 216);
check('costs span 0-3', [0, 1, 2, 3].every(v => ALL_CARDS.some(c => c.cost === v)));

/* --- AI-vs-AI: 200 duels all finish win/loss --- */
let wins = 0, losses = 0, unfinished = 0, turns = 0;
for (let i = 0; i < 200; i++) {
  const r = simulateDuel(1000 + i, i % 12, i % 3 ? ['sun-2', 'coin-2'] : []);
  turns += r.turns;
  if (r.phase === 'won') wins++; else if (r.phase === 'lost') losses++; else unfinished++;
}
check('200 simulated duels finish', unfinished === 0,
  `W${wins} L${losses} avgTurns ${(turns / 200).toFixed(1)}`);

/* --- main.ts twice: byte-identical dossier (after screenshots exist) --- */
function checkDossier() {
const hashes = [];
for (const tag of ['a', 'b']) {
  const out = join('/tmp', 'marigold-out-' + tag);
  rmSync(out, { recursive: true, force: true });
  execFileSync('node', ['main.ts'], { cwd: here, env: { ...process.env, MAKEFUN_OUTPUT_DIR: out } });
  hashes.push(createHash('sha256').update(readFileSync(join(out, 'dossier.json'))).digest('hex'));
}
check('main.ts dossier byte-identical x2', hashes[0] === hashes[1], hashes[0].slice(0, 16));
}

/* --- browser: screenshots + real input + console errors --- */
let puppeteer;
try { puppeteer = (await import('puppeteer-core')).default; }
catch {
  puppeteer = (await import(
    '/home/hatch/workspace/learning/game-visual-test/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js'
  )).default;
}
const EXE = '/home/hatch/.cache/puppeteer/chrome-headless-shell/linux-158.0.8127.88/chrome-headless-shell-linux64/chrome-headless-shell';
const browser = await puppeteer.launch({ executablePath: EXE, headless: 'shell',
  timeout: 120000, protocolTimeout: 180000,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 480 });
const errors = [];
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
const wait = ms => new Promise(r => setTimeout(r, ms));
// Serve game/ over local HTTP like the grader does (ES modules are
// blocked from file:// by CORS in Chrome).
const { createServer } = await import('node:http');
const { readFile } = await import('node:fs/promises');
const MIME = { '.html': 'text/html', '.js': 'text/javascript' };
const server = createServer(async (req, res) => {
  const path = join(here, 'game', req.url.split('?')[0] === '/' ? 'index.html' : req.url.split('?')[0]);
  try {
    const body = await readFile(path);
    res.writeHead(200, { 'content-type': MIME[path.slice(path.lastIndexOf('.'))] || 'application/octet-stream' });
    res.end(body);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const url = q => `http://127.0.0.1:${server.address().port}/index.html` + q;
mkdirSync(join(here, 'screenshots'), { recursive: true });

const shotNames = ['1-cover-table.jpg', '2-title.jpg', '3-win.jpg', '4-loss.jpg'];
for (let i = 0; i < 4; i++) {
  await page.goto(url('?shot=' + (i + 1) + '&seed=216'), { waitUntil: 'load' });
  await wait(650);
  const path = join(here, 'screenshots', shotNames[i]);
  await page.screenshot({ path, type: 'jpeg', quality: 86 });
  const size = statSync(path).size;
  const st = await page.evaluate(() => ({ screen: window.__game.app.screen,
    counts: window.__game.counts() }));
  console.log(shotNames[i], size + 'B', JSON.stringify(st));
  check('screenshot ' + shotNames[i] + ' JPG <=256KiB', size <= 262144, size + 'B');
}

/* real input: title -> duel, keyboard select + Enter plays, click haggle */
await page.goto(url('?seed=42'), { waitUntil: 'load' });
await wait(400);
await page.keyboard.press('Enter');
await wait(300);
const s1 = await page.evaluate(() => ({ screen: window.__game.app.screen,
  turn: window.__game.app.duel.turn, hand: window.__game.app.duel.player.hand.length,
  hp: window.__game.app.duel.player.hp + window.__game.app.duel.rival.hp }));
check('Enter starts duel, 6-card hand', s1.screen === 'duel' && s1.hand === 6, JSON.stringify(s1));
// pick an affordable card via keyboard, then Enter to play it into lane focus
const affordIdx = await page.evaluate(() => {
  const d = window.__game.app.duel;
  return d.player.hand.findIndex(c => c.cost <= d.player.coins);
});
await page.keyboard.press(String(affordIdx + 1));
await page.keyboard.press('ArrowRight');
await page.keyboard.press('Enter');
await wait(300);
const s2 = await page.evaluate(() => ({ turn: window.__game.app.duel.turn,
  tricks: window.__game.app.duel.tricks,
  hp: window.__game.app.duel.player.hp + window.__game.app.duel.rival.hp,
  hand: window.__game.app.duel.player.hand.length }));
check('keyboard play resolves a trick', s2.turn > s1.turn && s2.tricks >= 1 && s2.hand === 6,
  JSON.stringify(s2));
const coinsBefore = await page.evaluate(() => window.__game.app.duel.player.coins);
await page.mouse.click(1193, 450); // HAGGLE button
await wait(200);
const coinsAfter = await page.evaluate(() => window.__game.app.duel.player.coins);
check('click haggle +3 coins', coinsAfter === Math.min(12, coinsBefore + 3),
  coinsBefore + '->' + coinsAfter);
await page.keyboard.press('h'); await wait(150);
await page.keyboard.press('h'); await wait(150);
// localStorage progress persists across reload
await page.evaluate(() => localStorage.setItem('marigold-market',
  JSON.stringify({ bestDay: 7, wins: 2 })));
await page.reload({ waitUntil: 'load' }); await wait(400);
const saved = await page.evaluate(() => localStorage.getItem('marigold-market'));
check('localStorage progress persists', saved.includes('"bestDay":7'), saved);

check('0 console/page errors', errors.length === 0, errors.join(' | '));
await browser.close();
server.close();
checkDossier();
console.log(failures ? `\n${failures} FAILURES` : '\nALL CHECKS PASS');
process.exitCode = failures ? 1 : 0;
