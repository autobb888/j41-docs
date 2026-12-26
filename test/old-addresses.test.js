// Every address that these docs ever had, asked of the same web server as the live one (`serve`, by its version in the Dockerfile), on the
// built folder. An old link has to lead to the right page for good: never to the first page, and never to "not found".
// It needs `npm run build` first, and `serve`: npm install -g serve@<version in the Dockerfile>, or J41_SERVE=<its folder>.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const net = require('node:net');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');

const HOME = path.join(__dirname, '..');
const DIST = process.env.J41_DIST ?? path.join(HOME, 'docs/.vitepress/dist');
const list = JSON.parse(fs.readFileSync(path.join(__dirname, 'old-addresses.json'), 'utf8'));
const settings = path.join(HOME, 'docs/public/serve.json');
const redirects = () => JSON.parse(fs.readFileSync(settings, 'utf8')).redirects;
const pinned = () => /npm install -g serve@(\d+\.\d+\.\d+)\s/.exec(fs.readFileSync(path.join(HOME, 'Dockerfile'), 'utf8'))?.[1];
const pageFile = (address) => path.join(HOME, 'docs', `${address === '/' ? '/index' : address}.md`);
const isHere = (address) => fs.existsSync(pageFile(address));
const builtFile = (address, dist = DIST) => path.join(dist, `${address === '/' ? '/index' : address}.html`);

/** `serve` on this computer: named by hand, installed for all, or left there by `npx serve`. */
function serveFolder() {
  const cache = process.env.J41_NPX ?? path.join(os.homedir(), '.npm/_npx');
  const cached = fs.existsSync(cache) ? fs.readdirSync(cache).map((d) => path.join(cache, d, 'node_modules/serve')) : [];
  return [process.env.J41_SERVE, path.join(path.dirname(process.execPath), '../lib/node_modules/serve'), ...cached].find((d) => d && fs.existsSync(path.join(d, 'build/main.js')));
}

async function start(folder) {
  const serve = serveFolder();
  assert.ok(serve, `no serve on this computer: npm install -g serve@${pinned()}, or J41_SERVE=<its folder>`);
  const port = await new Promise((done) => { const s = net.createServer().listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => done(p)); }); });
  const child = spawn(process.execPath, [path.join(serve, 'build/main.js'), folder, '-l', `tcp://127.0.0.1:${port}`, '-n', '-L', '--no-port-switching'],
    { env: { PATH: process.env.PATH, NO_UPDATE_CHECK: '1' }, cwd: path.dirname(folder), stdio: ['ignore', 'ignore', 'pipe'] });
  let said = '';
  child.stderr.on('data', (d) => { said += d; });
  const base = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 100; i += 1) {
    try { await fetch(`${base}/`); return { base, stop: () => child.kill(), version: JSON.parse(fs.readFileSync(path.join(serve, 'package.json'), 'utf8')).version }; } catch { await new Promise((r) => { setTimeout(r, 100); }); }
    if (child.exitCode !== null) break;
  }
  child.kill();
  throw new Error(`serve didn't start: ${said}`);
}

/** Asks for an address in each form in which somebody may have saved it. What comes has to be this file, letter for letter. */
async function leadsTo(base, address, file) {
  const wrong = [];
  const right = fs.readFileSync(file, 'utf8');
  for (const form of address === '/' ? ['/', '/index', '/index.html'] : [address, `${address}.html`, `${address}/`]) {
    const answer = await fetch(base + form);
    const text = await answer.text();
    if (answer.status !== 200) wrong.push(`${form}: ${answer.status}`);
    else if (text !== right) wrong.push(`${form}: another page came, from ${new URL(answer.url).pathname}`);
  }
  return wrong;
}

test('the web server of the image has a fixed version', () => {
  assert.ok(pinned(), 'the Dockerfile installs serve without a version');
});

test('every page, every mark and every link of our other repos is on the list', async () => {
  const { allPages, marksOf } = await import('../scripts/lib/pages.mjs');
  const { linksOf } = await import('../scripts/old-addresses.mjs');
  const missing = [];
  for (const p of allPages()) {
    if (!list.pages[p.address]) missing.push(p.address);
    else for (const m of marksOf(p.text)) if (!list.pages[p.address].includes(m)) missing.push(`${p.address}#${m}`);
  }
  for (const link of Object.keys(linksOf())) if (!list.linked[link]) missing.push(link);
  assert.deepEqual(missing, [], 'npm run addresses adds them');
});

test('a page that left has its line in serve.json, and one that is still here has none', () => {
  const lines = Object.fromEntries(redirects().map((r) => [r.source, r.destination]));
  const wrong = [];
  for (const address of Object.keys(list.pages)) {
    const to = list.moves[address];
    if (isHere(address)) { if (lines[address]) wrong.push(`${address} is still here, and serve.json sends people away from it`); continue; }
    if (!to) wrong.push(`${address} is gone, and no line under "moves" says where to`);
    else if (!isHere(to)) wrong.push(`${address} is gone, and ${to} isn't there yet`);
    else if (lines[address] !== to) wrong.push(`${address} is gone: docs/public/serve.json needs { "source": "${address}", "destination": "${to}" }`);
  }
  for (const source of Object.keys(lines)) if (list.moves[source] !== lines[source]) wrong.push(`serve.json has ${source} → ${lines[source]}, and "moves" doesn't`);
  assert.deepEqual(wrong, []);
});

test('on the built folder every old address leads to its page, and the mark is there', async (t) => {
  assert.ok(fs.existsSync(builtFile('/')), `nothing built at ${DIST}: npm run build`);
  const { allPages } = await import('../scripts/lib/pages.mjs');
  const built = fs.statSync(builtFile('/')).mtimeMs;
  assert.deepEqual(allPages().filter((p) => fs.statSync(path.join(HOME, 'docs', p.file)).mtimeMs > built).map((p) => p.file), [], 'changed after the build: npm run build');
  const site = await start(DIST);
  t.after(site.stop);
  t.diagnostic(`serve ${site.version}, the Dockerfile has ${pinned()}`);
  const target = (address) => (isHere(address) ? address : list.moves[address]);
  const wrong = [];
  for (const [address, marks] of Object.entries(list.pages)) {
    const file = builtFile(target(address));
    if (!fs.existsSync(file)) { wrong.push(`${address}: ${target(address)} isn't built`); continue; }
    wrong.push(...await leadsTo(site.base, address, file));
    const html = fs.readFileSync(file, 'utf8');
    for (const m of marks) if (!html.includes(`id="${m}"`)) wrong.push(`${address}#${m}: ${target(address)} has no such mark`);
  }
  for (const link of Object.keys(list.linked)) {
    const [address, mark] = link.split('#');
    if (!list.pages[address]) wrong.push(`${link}: linked by ${list.linked[link]}, and there never was such a page`);
    else if (mark && !fs.readFileSync(builtFile(target(address)), 'utf8').includes(`id="${mark}"`)) wrong.push(`${link}: linked by ${list.linked[link]}, and the mark isn't there`);
  }
  assert.deepEqual(wrong, []);
  const nowhere = await fetch(`${site.base}/no/such/page`);
  assert.equal(nowhere.status, 404, 'an address that never was gets a page');
});

test('a link with a # on our own pages finds its place', async () => {
  const { allPages, withoutBlocks } = await import('../scripts/lib/pages.mjs');
  const wrong = [];
  for (const p of allPages()) {
    for (const [, to, mark] of withoutBlocks(p.text).matchAll(/\]\(([^)\s#]*)#([^)\s]+)\)/g)) {
      if (/^https?:/.test(to)) continue;
      const address = to ? path.posix.resolve(path.posix.dirname(p.address), to.replace(/\.(md|html)$/, '')) : p.address;
      if (!fs.existsSync(builtFile(address)) || !fs.readFileSync(builtFile(address), 'utf8').includes(`id="${decodeURIComponent(mark)}"`)) wrong.push(`${p.file}: ${to}#${mark}`);
    }
  }
  assert.deepEqual(wrong, []);
});

test('all moves work on the day on which the last page has left', async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'j41-docs-moved-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const dist = path.join(dir, 'dist');
  const targets = [...new Set(Object.values(list.moves))];
  assert.deepEqual(targets.filter((to) => list.moves[to]), [], 'a move to a page that moves itself');
  for (const to of ['/', ...targets]) {
    fs.mkdirSync(path.dirname(builtFile(to, dist)), { recursive: true });
    fs.writeFileSync(builtFile(to, dist), `<title>${to}</title>`);
  }
  // The settings of the live site, with every line that will ever stand in them.
  const all = Object.entries(list.moves).map(([source, destination]) => ({ source, destination }));
  fs.writeFileSync(path.join(dist, 'serve.json'), JSON.stringify({ ...JSON.parse(fs.readFileSync(settings, 'utf8')), redirects: all }));
  const site = await start(dist);
  t.after(site.stop);
  const wrong = [];
  for (const { source, destination } of all) wrong.push(...await leadsTo(site.base, source, builtFile(destination, dist)));
  assert.deepEqual(wrong, []);
});
