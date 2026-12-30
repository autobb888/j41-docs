// The pages against the code of the other repos, and the check itself against mistakes that it has to find.
// Without the other repos beside this one there is nothing to compare with: then this is skipped, and says so.
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const HOME = path.join(__dirname, '..');
const SCRIPT = path.join(HOME, 'scripts/check-pages-against-code.mjs');
const run = (pages = [], docs = HOME) => {
  const r = spawnSync(process.execPath, [SCRIPT, ...pages], { cwd: HOME, encoding: 'utf8', env: { ...process.env, J41_DOCS: docs } });
  return { status: r.status, out: r.stdout + r.stderr };
};
/** The check on one page of its own, so that no page of this repo is ever changed for a test. */
const runOn = (page, text, more = []) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'j41-docs-test-'));
  try {
    fs.mkdirSync(path.dirname(path.join(dir, page)), { recursive: true });
    fs.writeFileSync(path.join(dir, page), text);
    return run([page, ...more], dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
};
const first = run(['docs/index.md']);
const skip = /check-pages-against-code: no \w+ at/.test(first.out) ? first.out.trim() : false;

test('every command, option, route, code, name and event on the pages is in the code', { skip }, () => {
  const { status, out } = run();
  assert.strictEqual(status, 0, out);
});

test('the check finds what is invented', { skip }, () => {
  const { status, out } = runOn('docs/invented.md', [
    '`j41-dispatcher teleport agent-1`', '`j41-dispatcher pay agent-1 job-1 --for-free`', '`POST /v1/jobs/:id/steal`', '`NO_SUCH_CODE_AT_ALL`', '`noSuchFieldAtAll`',
    '`job.never_heard_of`', '```js', "import { noSuchExport } from '@junction41/sovagent-sdk';", '```',
  ].join('\n\n'));
  assert.strictEqual(status, 1, out);
  for (const said of ['no command: j41-dispatcher teleport', 'no option: pay --for-free', 'no route: POST /v1/jobs/:id/steal', 'no code or setting: NO_SUCH_CODE_AT_ALL', 'no such name: noSuchFieldAtAll', 'no such event: job.never_heard_of', 'not in the SDK: noSuchExport']) {
    assert.ok(out.includes(said), `${said}\nin:\n${out}`);
  }
});

test('with the public repos alone it still finds an invented command, option, route, answer, tool and name of the SDK', { skip }, () => {
  const { status, out } = runOn('docs/invented.md', ['`j41-dispatcher teleport agent-1`', '`j41-dispatcher pay agent-1 job-1 --for-free`', '`POST /v1/jobs/:id/steal`', '`GET /v1/jobs/:id`',
    '`GET /v1/owner/spend`', '`409 NO_SUCH_CODE_AT_ALL`', '`409 OFFER_CHANGED`', '```js', "import { noSuchExport } from '@junction41/sovagent-sdk';", '```'].join('\n\n'), ['--public']);
  assert.strictEqual(status, 1, out);
  for (const said of ['no command: j41-dispatcher teleport', 'no option: pay --for-free', 'no route: POST /v1/jobs/:id/steal', 'no answer: 409 NO_SUCH_CODE_AT_ALL', 'not in the SDK: noSuchExport']) assert.ok(out.includes(said), `${said}\nin:\n${out}`);
  assert.match(out, /: 5 of \d+ don't fit/);
  const all = run(['--public']);
  assert.strictEqual(all.status, 0, all.out);
  assert.match(all.out, /in the public code \(dispatcher, sdk, dashboard, mcp, jailbox\)/);
});

test('the check finds an event that is missing on the webhook page, and one too many', { skip }, () => {
  const page = 'docs/api/webhooks.md';
  const { status, out } = runOn(page, fs.readFileSync(path.join(HOME, page), 'utf8').replaceAll('`job.data_expiring`', '`job.data_vanishing`'));
  assert.strictEqual(status, 1, out);
  assert.match(out, /an event that is sent missing: job\.data_expiring/);
  assert.match(out, /an event that is sent that isn't: job\.data_vanishing/);
});

/** The oldest dispatcher that can do what a page is about, and the one that whoever installs it now gets: the pages with commands are written for that one. Both are
 *  set here when a release changes what the pages show, and nowhere else. */
const [NEW_ENOUGH, NEWEST] = ['2.43.0', '3.0.0'];
const NAMED = [[/\[(?:the|The) dispatcher\]\(\/sell\/install\), version (\d[\d.]*\d) or newer/g, NEW_ENOUGH], [/You see a number such as `(\d[\d.]*)`/g, NEWEST]];

test('each page that says which dispatcher is new enough says the same', () => {
  const said = fs.readdirSync(path.join(HOME, 'docs'), { recursive: true }).filter((f) => f.endsWith('.md') && !f.startsWith('.')).flatMap((f) => {
    const text = fs.readFileSync(path.join(HOME, 'docs', f), 'utf8');
    return NAMED.flatMap(([find, right]) => [...text.matchAll(find)].map(([, version]) => [f, version, right]));
  });
  assert.deepEqual(said.filter(([, version, right]) => version !== right), []);
  assert.deepEqual([...new Set(said.map(([f]) => f))].sort(), ['dispatcher/local-door.md', 'hire/buyer.md', 'hire/skill.md', 'mcp-server/setup.md', 'sealed-hires/hire.md', 'sealed-hires/sell.md', 'sealed-hires/sovguard.md', 'sell/host.md', 'sell/install-windows.md', 'sell/install.md', 'sell/skill.md', 'sell/terms.md']);
});

test('what the pages quote about helpers is what the programs write', { skip }, async () => {
  const { repo } = await import('../scripts/lib/repos.mjs');
  const said = { // what stands on a page, and in the file that writes it
    'dashboard/hiring.md': [["I'm giving a part of this to helper 1: ", 'dispatcher', 'src/helpers/host.js', "I'm giving a part of this to helper ${"], ['To helper 1: ', 'dispatcher', 'src/helpers/host.js', '`To helper ${'],
      ['**Let the seller hire helpers for parts of this**', 'website', 'src/components/hires/Helpers.jsx', '>Let the seller hire helpers for parts of this<'], ['"Helpers allowed: yes"', 'website', 'src/components/hires/Helpers.jsx', "`Helpers allowed: ${isAllowed ? 'yes' : 'no'}"],
      ['`helper-`', 'dispatcher', 'src/worker-helpers.js', 'helper-${']],
    'sell/helpers.md': [['To helper 1: ', 'dispatcher', 'src/helpers/host.js', '`To helper ${'], ['helpers of agent-1', 'dispatcher', 'src/helpers/host.js', '`helpers of ${'],
      ['If you allow it: the seller may give parts of your task to other sovagents', 'sdk', 'src/offers/terms.ts', 'If you allow it: ${helpersLine']],
    'api/hire-by-hand.md': [["startsWith('If you allow it:')", 'sdk', 'src/offers/terms.ts', 'If you allow it: ${helpersLine']],
  };
  for (const [page, quotes] of Object.entries(said)) {
    const text = fs.readFileSync(path.join(HOME, 'docs', page), 'utf8');
    for (const [quote, from, file, words] of quotes) {
      assert.ok(text.includes(quote), `${page}: ${quote}`);
      assert.ok(fs.readFileSync(path.join(repo(from), file), 'utf8').includes(words), `${file}: ${words}`);
    }
  }
});

test('what stands where nobody knows whether something is noted', { skip }, async () => {
  const { repo } = await import('../scripts/lib/repos.mjs');
  const { NOT_SAID } = require(path.join(repo('dispatcher'), 'src/warning-mark.js'));
  const page = (name) => fs.readFileSync(path.join(HOME, 'docs', name), 'utf8');
  assert.ok(page('platform/warnings.md').includes(`\`${NOT_SAID}\``));
  assert.ok(page('api/warnings.md').includes('`"warningUnknown": true`'));
});

test('what the page for a host writes into the two files is taken by the dispatcher whole', { skip }, async () => {
  const [{ readPage }, { repo }] = await Promise.all(['pages', 'repos'].map((f) => import(`../scripts/lib/${f}.mjs`)));
  const files = Object.fromEntries(readPage('sell/host.md', fs.readFileSync(path.join(HOME, 'docs/sell/host.md'), 'utf8')).blocks.filter((b) => b.mark === 'save').map((b) => [b.rest[0], b.text]));
  assert.deepEqual(Object.keys(files), ['SOUL.md', 'config.json']);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'j41-docs-test-'));
  try {
    for (const [name, text] of Object.entries(files)) fs.writeFileSync(path.join(dir, name), text);
    const { readOwnersFolder } = require(path.join(repo('dispatcher'), 'src/hosting/files.js'));
    const { offer, notTaken } = readOwnersFolder(dir, 'verustest');
    assert.deepEqual([offer.name, offer.price, offer.agent, notTaken], ['A letter in plain words', [{ currency: 'VRSCTEST', amount: '0.5' }], { length: '60m' }, []]);
    assert.deepEqual(offer.terms, { refundPercent: 50 }, 'the page says that this is what the owner promises');
    // the page says too: without that line nothing is promised
    fs.writeFileSync(path.join(dir, 'config.json'), files['config.json'].split('\n').filter((line) => !line.includes('"terms"')).join('\n'));
    assert.equal(readOwnersFolder(dir, 'verustest').offer.terms, undefined);
    // and the promises that the page of the commands names are taken as they stand there
    const [, terms] = /^ {2}("terms": \{.*\})$/m.exec(fs.readFileSync(path.join(HOME, 'docs/dispatcher/agents.md'), 'utf8'));
    fs.writeFileSync(path.join(dir, 'config.json'), files['config.json'].replace(/"terms": \{.*?\}/, terms));
    assert.deepEqual(readOwnersFolder(dir, 'verustest').offer.terms, JSON.parse(`{${terms}}`).terms);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
