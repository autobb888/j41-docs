// The keys side by side: verus-vdxf/layout.md is made from scripts/layout-words.json, and has every key that rules/schema.json of the SDK has. What isn't
// built yet stands in the words, and on no page.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const layout = import('../scripts/layout.mjs');
const pages = import('../scripts/lib/pages.mjs');
const repos = import('../scripts/lib/repos.mjs');
const page = () => fs.readFileSync(path.join(__dirname, '../docs/verus-vdxf/layout.md'), 'utf8');

/** A list of keys with all that the page has, as the SDK would have it. */
const bookOf = ({ keys, offer }, words) => ({
  keys: [...new Set([...keys, ...words.older.keys, ...Object.keys(words.notHere.keys)])].map((name) => ({ name })),
  offer: { fields: Object.fromEntries([...offer, ...Object.keys(words.notHere.offer)].map((name) => [name, {}])) },
});

test('the page is the one that npm run layout writes', async () => {
  const { pageWith } = await layout;
  assert.equal(page(), pageWith(page()), 'run: npm run layout');
});

test('every key in the list of the SDK has its place, and no name here is made up', async (t) => {
  const { faultsOf, readWords } = await layout;
  const { repo, rules } = await repos;
  if (!repo('sdk')) return t.skip('no SDK beside this repo');
  assert.deepEqual(faultsOf(readWords(), rules('schema.json')), []);
});

test('a key or a field that is new in the SDK is found, and one that is gone too', async () => {
  const { faultsOf, namesOn, readWords } = await layout;
  const words = readWords();
  const book = () => bookOf(namesOn(words), words);
  assert.deepEqual(faultsOf(words, book()), []);
  const more = book();
  more.keys.push({ name: 'listing.newOne' });
  more.offer.fields['agent.one, agent.two'] = {};
  assert.deepEqual(faultsOf(words, more).map((f) => f.split(' ')[0]), ['listing.newOne', 'agent.one', 'agent.two']);
  const less = book();
  less.keys = less.keys.filter((k) => k.name !== 'listing.kind');
  delete less.offer.fields['model.currency'];
  assert.deepEqual(faultsOf(words, less).map((f) => f.split(' ')[0]), ['listing.kind', 'model.currency']);
  assert.match(faultsOf({ ...words, notHere: { ...words.notHere, keys: { ...words.notHere.keys, 'brand.link': 'x' } } }, book()).join(), /brand\.link is on the page, and under notHere too/);
});

test('what isn\'t built yet is on no page, and one switch puts it there', async () => {
  const { faultsOf, made, namesOn, readWords } = await layout;
  const { allPages, withoutBlocks } = await pages;
  const words = readWords();
  const [now, then] = [false, true].map((planned) => ({ ...words, planned }));
  const [today, later] = [now, then].map((w) => namesOn(w));
  const planned = [...later.keys, ...later.offer].filter((n) => ![...today.keys, ...today.offer].includes(n));
  assert.deepEqual(planned.sort(), ['compute.machine', 'listing.endpoints', 'listing.host', 'model.limits', 'packs', 'terms.stopped']);
  const text = made(then, [], []);
  for (const name of planned) assert.ok(text.includes(`\`${name}\``), name);
  if (!words.planned) {
    // Two of them are on All Keys, as names that are kept.
    const isKept = (name) => ['listing.endpoints', 'listing.host'].includes(name);
    for (const p of allPages().filter((x) => x.address.startsWith('/verus-vdxf/'))) for (const name of planned) if (!isKept(name) || p.address === '/verus-vdxf/layout') assert.ok(!withoutBlocks(p.text).includes(`\`${name}\``), `${p.file}: ${name}`);
  }
  assert.doesNotMatch(made(now, [], []), /\bplans?\b|to build/i);
  for (const [where, name] of [['keys', 'agent.type'], ['keys', 'agent.network.endpoints'], ['keys', 'listing.profile.avatar']]) {
    assert.ok(today[where].includes(name) && !later[where].includes(name), `${name} does it today, and not afterwards`);
  }
  assert.ok(faultsOf(then, bookOf(today, words)).length >= planned.length, 'the switch is on, and the SDK doesn\'t have the names');
});

test('the numbers in the sentence are counted in the chart', async () => {
  const { made, readWords } = await layout;
  for (const text of [page(), ...[false, true].map((planned) => made({ ...readWords(), planned }, [], []))]) {
    const lines = text.split('\n').filter((l) => l.startsWith('| '));
    const beside = lines.slice(0, lines.findIndex((l) => l.startsWith('| **Each listing**'))).map((l) => l.split(' |').slice(1, -1).map((c) => /`([^`]+)`/.exec(c)?.[1]));
    const keys = beside.filter((cells) => cells.slice(0, 5).every((c) => c && c === cells[0]));
    const [, shared, buyers] = /share (\d+) keys, and buyers use (\d+) of them/.exec(text);
    assert.deepEqual([Number(shared), Number(buyers)], [keys.length + 1, keys.filter((cells) => cells[5]).length], 'the keys beside the offer, and listing.offer');
  }
});

test('every line has six columns after its words, and a key stands in one line only', async () => {
  const { readWords } = await layout;
  const words = readWords();
  for (const g of words.groups) for (const l of g.lines) if (l.keys) assert.equal(l.keys.length, words.sellers.length, l.what);
  assert.equal(words.own.columns.length, words.sellers.length + 1);
  for (const planned of [false, true]) {
    const names = words.groups.flatMap((g) => g.lines).filter((l) => !l.only || l.only === (planned ? 'planned' : 'today')).flatMap((l) => [...new Set(l.keys ?? [l.key])]).filter(Boolean).filter((n) => n !== 'price');
    assert.deepEqual(names.filter((n, i) => names.indexOf(n) !== i), []);
  }
});

test('each key leads to its line on All Keys, where it has one', async () => {
  const { DOCS, marksOf } = await pages;
  const marks = marksOf(fs.readFileSync(path.join(DOCS, 'verus-vdxf/schema.md'), 'utf8'));
  const cells = page().split('\n').filter((l) => /^\| [A-Z]/.test(l)).slice(1).join('\n');
  for (const [, mark] of cells.matchAll(/\/verus-vdxf\/schema#([\w-]+)/g)) assert.ok(marks.includes(mark), mark);
  // `skill` has no line there: SovSkills isn't open yet. And `text` is a word in a sentence once.
  const without = [...cells.replace(/\[`[^`]+`\]/g, '').matchAll(/`([^`]+)`/g)].map((m) => m[1]);
  assert.deepEqual(without, ['skill.catalog', 'text']);
});

test('the names of sellers and buyers are only the ones that there are today', () => {
  const said = [page(), fs.readFileSync(path.join(__dirname, '../scripts/layout-words.json'), 'utf8')].join('\n');
  assert.deepEqual([...new Set([...said.matchAll(/[\w.]+@/g)].map((m) => m[0]))], ['yourname.agentplatform@']);
});

/** The page as VitePress writes it. */
async function written(text) {
  const { createMarkdownRenderer } = await import('vitepress');
  const { default: config } = await import('../docs/.vitepress/markdown.mjs');
  const md = await createMarkdownRenderer(path.join(__dirname, '../docs'), config);
  return (md.renderAsync ?? md.render).call(md, text, { path: 'verus-vdxf/x.md', relativePath: 'verus-vdxf/x.md' });
}

test('the chart has a box of its own, headings over all columns and words at the start of each line', async () => {
  const html = await written('| In plain words | A | B |\n|---|---|---|\n| **One** of each | | |\n| What | `a.bigName` | |\n\n| Name | Means |\n|---|---|\n| `a.b` | |\n');
  assert.match(html, /<div class="side-by-side" tabindex="0"><table>[^]*<\/table><\/div>[^]*<table tabindex="0">/);
  assert.match(html, /<tr class="group">\s*<th scope="row" colspan="3">\s*<div><strong>One<\/strong> of each<\/div><\/th>\s*<\/tr>/);
  assert.match(html, /<th scope="row">What<\/th>\s*<td><code[^>]*>a\.<wbr>big<wbr>Name<\/code><\/td>\s*<td><\/td>\s*<\/tr>/);
  assert.match(html, /<td><code[^>]*>a\.b<\/code><\/td>/, 'another table stays as it is');
});
