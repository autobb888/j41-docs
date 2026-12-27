// The numbers: facts.json has each one once, made from rules/defaults.json of the SDK (held against it where the SDK lies beside this repo). The table on
// platform/numbers.md is made from it, and a page that names one says the same.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const facts = import('../scripts/facts.mjs');
const pages = import('../scripts/lib/pages.mjs');

test('every number has a name of its own, a value, a unit and words', async () => {
  const { factsOf } = await facts;
  const seen = new Set();
  for (const f of factsOf()) {
    assert.ok(!seen.has(f.id), `${f.id} is there twice`);
    seen.add(f.id);
    assert.ok(Number.isFinite(f.value) && f.value > 0 && f.unit && f.what, `${f.id} isn't complete`);
  }
});

test('the table on platform/numbers.md is the one that npm run facts writes', async () => {
  const { NUMBERS, pageWith } = await facts;
  assert.ok(fs.existsSync(NUMBERS), 'docs/platform/numbers.md is not there');
  const text = fs.readFileSync(NUMBERS, 'utf8');
  assert.equal(text, pageWith(text), 'run: npm run facts');
});

test('a page that names one of the numbers says the same', async () => {
  const { factsOf, SAID } = await facts;
  const { allPages, DOCS } = await pages;
  const value = new Map(factsOf().map((f) => [f.id, f.value]));
  const texts = allPages().map((p) => [p.file ?? p, fs.readFileSync(path.join(DOCS, p.file ?? p), 'utf8').replace(/\s+/g, ' ')]);
  const wrong = [];
  for (const [id, ways] of Object.entries(SAID)) {
    assert.ok(value.has(id), `SAID has ${id}, facts.json doesn't`);
    for (const [way, turn = (n) => n] of ways.map((w) => [w].flat())) {
      let found = 0;
      for (const [file, text] of texts) {
        for (const m of text.matchAll(way)) {
          found += 1;
          if (turn(Number(m[1].replaceAll(',', ''))) !== value.get(id)) wrong.push(`${file}: "${m[0]}", but ${id} is ${value.get(id)}`);
        }
      }
      if (!found) wrong.push(`no page says ${id} this way any more: ${way}`);
    }
  }
  assert.deepEqual(wrong, []);
});

test('the numbers are those of the rulebook in the SDK', async (t) => {
  const { FACTS, asText, makeFacts } = await facts;
  const { repo, rules } = await import('../scripts/lib/repos.mjs');
  if (!repo('sdk')) return t.skip('no SDK beside this repo');
  const book = rules('defaults.json');
  assert.equal(fs.readFileSync(FACTS, 'utf8'), asText(makeFacts(book)), 'run: npm run facts');
  const { terms, other } = book.editions.find((e) => e.id === book.inForce);
  assert.ok(terms.complainHours >= other.complainHoursAfterTimeRanOut, 'a hire that Junction41 had to end has a longer time of its own again: the pages say one time for both');
});

test('a number that the seller can change comes from the edition that is in force, and one that is gone is named', async () => {
  const { makeFacts } = await facts;
  const book = (inForce) => ({ inForce, junction41: { fee: { value: 5, unit: '%' } }, termRules: { look: { unit: 'hours' } },
    editions: [{ id: '0', terms: { look: 1 } }, { id: '2027-01-08', terms: { look: 168 } }] });
  const words = { groups: [{ id: 'g', title: 'G', facts: [{ id: 'fee', what: 'the fee' }, { id: 'look', what: 'to look', from: 'terms.look' }] }] };
  const made = (inForce, w = words) => makeFacts(book(inForce), w).groups[0].facts.map((f) => [f.value, f.unit]);
  assert.deepEqual(made('0'), [[5, '%'], [1, 'hours']]);
  assert.deepEqual(made('2027-01-08'), [[5, '%'], [7, 'days']]);
  assert.throws(() => made('0', { groups: [{ facts: [{ id: 'gone', what: 'x' }] }] }), /has no junction41\.gone/);
});
