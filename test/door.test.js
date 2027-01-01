// The words of the local door are said in one place: rules/door.json of the SDK. The tables on dispatcher/local-door.md are made from it.
// Its calls, and the fields of its answers, are the dispatcher's.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { execFile } = require('node:child_process');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { promisify } = require('node:util');

const door = import('../scripts/door.mjs');
const repos = import('../scripts/lib/repos.mjs');

const BOOK = {
  states: { placed: { isOver: false, what: 'It is being ordered.' }, delivered: { isOver: false, what: 'It is here.', whatRented: 'It is ready.' }, completed: { isOver: true, what: 'Done.' } },
  reasons: { no_rule: 'No rule | allows it.' }, causes: { no_time: 'They have no time.' }, callCodes: { bad_json: { status: 400, what: 'The body isn\'t JSON.' } },
  reviews: { waiting: { isOver: false, what: 'It waits for the owner\'s yes.' } }, events: { 'purchase.<state>': 'It is in this state now.' }, numbers: { wait: { value: 25, unit: 'seconds', what: 'So long at most.' }, 'rows-size': { value: 1, unit: 'MB', what: 'So much.' } },
  site: { codes: { SITE_OFF: { status: 404, what: 'Not on.' } } },
};

test('each word has its line, and an end says that it is one', async () => {
  const { made } = await door;
  assert.match(made('states', BOOK), /^\| `placed` \| It is being ordered\. \| \|$/m);
  assert.match(made('states', BOOK), /^\| `completed` \| Done\. \| yes \|$/m);
  assert.match(made('states', BOOK), /^\| `delivered` \| It is here\. \| \|\n\| `delivered`, of a computer or a model \| It is ready\. \| \|$/m);
  assert.match(made('reasons', BOOK), /^\| `no_rule` \| No rule \\\| allows it\. \|$/m);
  assert.match(made('causes', BOOK), /^\| `no_time` \| They have no time\. \|$/m);
  assert.match(made('codes', BOOK), /^\| `bad_json` \| 400 \| The body isn't JSON\. \|$/m);
  assert.match(made('reviews', BOOK), /^\| `waiting` \| It waits for the owner's yes\. \|$/m);
  assert.match(made('events', BOOK), /^\| `purchase\.<state>` \| It is in this state now\. \|$/m);
  assert.match(made('numbers', BOOK), /^\| 25 seconds \| So long at most\. \|$/m);
});

test('the chat on a website is in the same file, and isn\'t open yet', async () => {
  const { PARTS, made } = await door;
  assert.ok(PARTS.every((part) => !made(part, BOOK).includes('SITE_OFF')));
});

test('the page says what the rulebook in the SDK says', async (t) => {
  const { repo, rules } = await repos;
  if (!repo('sdk')) return t.skip('no SDK beside this repo');
  const { PAGE, pageWith } = await door;
  const text = fs.readFileSync(PAGE, 'utf8');
  assert.equal(text, pageWith(text, rules('door.json')), 'run: npm run door');
});

/** The names in an answer, with those inside it: `terms.lines`, `asks[]`. */
const namesOf = (x, at = '') => (Array.isArray(x) ? x.slice(0, 1).flatMap((y) => namesOf(y, `${at}[]`)) : x && typeof x === 'object' ? Object.entries(x).flatMap(([k, v]) => [`${at}.${k}`, ...namesOf(v, `${at}.${k}`)]) : []);
/** One block can have several, each from the start of a line. */
const answersIn = (text) => [...text.matchAll(/```json[^\n]*\n(\{"data": [^]*?)\n```/g)].flatMap(([, block]) => block.split(/\n(?=\{"data": )/)).map((json) => namesOf(JSON.parse(json)).sort());

test('its calls and the fields of its answers are those of the dispatcher', async (t) => {
  const dispatcher = (await repos).repo('dispatcher');
  if (!dispatcher) return t.skip('no dispatcher beside this repo');
  const page = fs.readFileSync((await door).PAGE, 'utf8');
  const code = ['src/door/routes.js', 'src/harness-api.js', 'src/harness-events.js'].map((f) => fs.readFileSync(path.join(dispatcher, f), 'utf8')).join('\n');
  const served = [...code.matchAll(/method: '(GET|POST)', path: '\/v1\/harness\/((?:about|catalog|purchases|events)[^']*)'/g)].map(([, method, at]) => `${method} ${at.replace(/:\w+/g, ':')}`);
  const said = [...page.matchAll(/^\| `(GET|POST) ([^`?]+)[^`]*`/gm)].map(([, method, at]) => `${method} ${at.replace(/:\w+/g, ':')}`);
  assert.deepEqual([...new Set(said)].sort(), [...new Set(served)].sort());

  const own = answersIn(fs.readFileSync(path.join(dispatcher, 'docs/local-door.md'), 'utf8')); // its own test holds them to what the door answers
  assert.equal(own.length, 4);
  assert.deepEqual(answersIn(page), own);
});

test('a review that a program writes goes out with its owner\'s yes, and every page that names one says so', async (t) => {
  const { rules, repo } = await repos;
  if (!repo('sdk')) return t.skip('no SDK beside this repo');
  const { value, others } = rules('door.json').settings.reviews;
  assert.deepEqual([value, others], ['ask', ['send']]);
  const page = (name) => fs.readFileSync(path.join(__dirname, '../docs', name), 'utf8');
  for (const [name, says] of [['dispatcher/local-door.md', `reviews = "${others[0]}"`], ['dispatcher/local-door.md', 'waits for your owner\'s yes: see [Reviews](#reviews)'],
    ['mcp-server/tools.md', 'A review waits for your yes in the dispatcher'], ['hire/your-ai.md', 'A review that it writes waits for your yes too']]) assert.ok(page(name).includes(says), `${name}: ${says}`);
});

test('the program on hire/program.md buys, waits and saves, and asks for the same purchase when it is started again', async (t) => {
  const { allPages } = await import('../scripts/lib/pages.mjs');
  const block = allPages().find((p) => p.address === '/hire/program').blocks.find((b) => b.rest?.[0] === 'buy.mjs');
  const calls = [];
  const states = ['placed', 'working', 'delivered'];
  const purchase = (state) => ({ data: { id: 'pur_1', state, reason: null, version: states.indexOf(state) + 1, files: state === 'delivered' ? [{ no: 1, name: '../letter', safeName: 'letter.txt' }] : [] } });
  const server = http.createServer(async (req, res) => {
    let body = '';
    for await (const part of req) body += part;
    calls.push({ call: `${req.method} ${req.url}`, token: req.headers.authorization, body: body && JSON.parse(body) });
    const since = /since=(\d)/.exec(req.url)?.[1];
    if (req.url.includes('/files/')) return res.end('Dag Marta');
    return res.end(JSON.stringify(purchase(since ? states[Number(since)] : 'placed')));
  });
  await new Promise((go) => { server.listen(0, '127.0.0.1', go); });
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'j41-docs-buy-'));
  t.after(() => { server.close(); fs.rmSync(dir, { recursive: true }); });
  const ours = '127.0.0.1:9843';
  assert.ok(block.text.includes(ours));
  fs.writeFileSync(path.join(dir, 'buy.mjs'), block.text.replace(ours, `127.0.0.1:${server.address().port}`));
  fs.writeFileSync(path.join(dir, 'my-token.txt'), 'a-token\n');
  const run = () => promisify(execFile)(process.execPath, ['buy.mjs', 'order', 'i-seller', 'a-listing', 'Translate this.'], { cwd: dir });
  const { stdout } = await run();
  assert.match(stdout, /placed[^]*working[^]*delivered[^]*Saved: pur_1\/letter\.txt/);
  assert.equal(fs.readFileSync(path.join(dir, 'pur_1/letter.txt'), 'utf8'), 'Dag Marta');
  await run();
  const orders = calls.filter((c) => c.call.startsWith('POST')).map((c) => c.body);
  assert.equal(orders.length, 2);
  assert.deepEqual(orders[0], orders[1]);
  assert.deepEqual({ ...orders[0], idempotencyKey: undefined }, { idempotencyKey: undefined, kind: 'agent', seller: 'i-seller', listingId: 'a-listing', text: 'Translate this.', maxTotal: '2' });
  assert.ok(calls.every((c) => c.token === 'Bearer a-token'));
});
