// What a page says that you see, against the program that says it: the blocks marked `text see` and `text ask`, what stands behind "You see",
// "It worked when you see" and "It says", and the first column of each table with "You see" at its top. On a page that a person follows with a
// phone, also each word in bold: it is one on the website, or stands under `wallet:` at the top of the page (that program isn't ours).
const { test } = require('node:test');
const assert = require('node:assert/strict');

const lib = () => Promise.all(['pages', 'repos', 'said', 'page-form'].map((f) => import(`../scripts/lib/${f}.mjs`)));

/** Words of a program whose source isn't in our repos. */
const ELSEWHERE = {
  'sealed-hires/your-own-sovguard.md': ['Everything works.'], // SovGuard's own program
  'sell/install.md': ['CONTAINER ID'], // Docker
};
/** What Junction41's server says, and a program only passes on. Its source isn't public, so this is held against it where it lies beside this repo. */
const FROM_THE_SERVER = ['Daily registration limit reached. Try again tomorrow.'];

/** Everything on a page that a program is said to say: [line of the page or null, text]. */
function saidOn(p, withoutBlocks) {
  const text = withoutBlocks(p.text);
  const said = [];
  for (const b of p.blocks) {
    if (b.mark === 'see') for (const l of b.text.split('\n')) said.push(l);
    if (b.mark === 'ask') for (const l of b.text.split('\n')) said.push(l.split(' → ')[0]);
  }
  for (const m of text.matchAll(/(?<!where )(?:\b[Yy]ou see|\b[Ii]t says):?(?:\*\*)?:? `([^`]+)`/g)) said.push(m[1]);
  for (const [, rows] of text.matchAll(/^\| (?:You see|It says) \|.*\n\|[-| ]+\|\n((?:\|.*\n?)+)/gm)) {
    for (const row of rows.split('\n')) for (const m of (row.split(/(?<!\\)\|/)[1] ?? '').matchAll(/`([^`]+)`/g)) said.push(m[1]);
  }
  return said.filter((x) => x.replace(/[\s…]/g, '')).filter((x) => !(ELSEWHERE[p.file] ?? []).includes(x) && !FROM_THE_SERVER.includes(x));
}
const boldOn = (p, withoutBlocks) => [...withoutBlocks(p.text).matchAll(/\*\*([^*]+)\*\*/g)].map((m) => m[1]);

const PROGRAM = [
  'say(`✅ Job ${job.id} created (status=${job.status})`);\n// say(\'The old words of it\');\nconst who = `${buying ? \'What sellers send\' : \'What buyers send\'} ${to}`;',
  'say(`✅ ${who} is checked by ${NAMES[kind]} in new sealed hires.`); const to = \'to your sovagents\';\nthrow new Error(\'The seller hasn\\\'t taken \' +\n  \'this hire yet\');',
  'out(`✅ Shown: ${lines.join(\', \')}. Both of you find them`); const re = /[`\'"]/; log(`${a} ${b} ${c}`);',
];

test('the search finds what the program says, with its gaps filled, and nothing else', async () => {
  const [, , { sayer }] = await lib();
  const says = sayer(PROGRAM);
  for (const yes of ['✅ Job 51513e11-… created (status=requested)', '✅ Job … created (status=requested)', '✅ Job <job> created', 'The seller hasn\'t taken this hire yet.', 'The seller hasn\'t taken this hire yet',
    '✅ What buyers send to your sovagents is checked by nobody in new sealed hires.', '✅ Shown: order, 3.', '✅ Shown: order, 3. Both of you find them']) assert.ok(says(yes), yes);
  for (const no of ['The old words of it', '✅ Job 1 made (status=requested)', '✅ Job 1 created (status=requested) and paid', '✅ What buyers do to your sovagents is checked by nobody in new sealed hires.',
    '✅ Shown: order, 3. Nobody finds them', 'Something else', 'It is all there now']) assert.ok(!says(no), no);
});

test('what a page says that you see is looked for in each place where it can stand', async () => {
  const [{ readPage, withoutBlocks }] = await lib();
  const page = readPage('sell/x.md', ['# x', '**You see:** `one`', 'It worked when you see `two`. **It says `three`?** No.', 'Put it where you see `no`.', '```text see', 'four', '```', '```text ask', 'five → no', '```',
    '```bash run', 'no', '```', '| You see | Do this |', '|---|---|', '| `six`, or `seven` | `no` |', ''].join('\n\n').replaceAll('|\n\n|', '|\n|').replaceAll('see\n\n', 'see\n').replaceAll('ask\n\n', 'ask\n').replaceAll('\n\n```\n', '\n```\n'));
  assert.deepEqual(saidOn(page, withoutBlocks).sort(), ['five', 'four', 'one', 'seven', 'six', 'three', 'two']);
});

test('every word that a page says you see is one that the program says', async (t) => {
  const [{ allPages, withoutBlocks }, { repo }, { sayer, sourceOf }, { isHowTo }] = await lib();
  const names = ['dispatcher', 'sdk', 'mcp', 'website'];
  const gone = names.filter((n) => !repo(n));
  if (gone.length) { t.skip(`not beside this repo: ${gone.join(', ')}`); return; }
  const says = sayer(sourceOf(names.map(repo)));
  const onSite = sayer(sourceOf([repo('website')]));
  const wrong = [];
  let looked = 0;
  for (const p of allPages()) {
    for (const said of saidOn(p, withoutBlocks)) { looked += 1; if (!says(said)) wrong.push(`${p.file}: ${said.trim()}`); }
    if (!isHowTo(p) || p.top.walk !== 'person') continue;
    const wallet = p.top.wallet ?? [];
    const bold = boldOn(p, withoutBlocks);
    for (const word of bold) if (!wallet.includes(word) && !onSite(word)) wrong.push(`${p.file}: **${word}** isn't on the website, and not under wallet: at the top`);
    for (const word of wallet) if (!bold.includes(word)) wrong.push(`${p.file}: under wallet: stands "${word}", and the page doesn't have it`);
  }
  assert.ok(looked > 60, `only ${looked} were found`);
  assert.deepEqual([...new Set(wrong)], []);
});

test('what a page says that Junction41 answers, it does answer', async (t) => {
  const [{ allPages }, { repo }, { sayer, sourceOf }] = await lib();
  for (const said of FROM_THE_SERVER) assert.ok(allPages().some((p) => p.text.includes(said)), `no page has it any more: ${said}`);
  if (!repo('server')) { t.skip('the server isn\'t beside this repo'); return; }
  const says = sayer(sourceOf([repo('server')]));
  assert.deepEqual(FROM_THE_SERVER.filter((said) => !says(said)), []);
});
